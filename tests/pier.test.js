import assert from "node:assert/strict";
import { award, normalizePier, redeem, themes } from "../js/pier/tickets.js";
import { pierSeats, stops, targets } from "../js/pier/layout.js";
import { buildColliders, getFloorY, getZone, isOutside } from "../js/zones.js";
import { blockedSegment, selectInteraction } from "../js/interactions.js";
import { resolveMovement } from "../js/collision.js";
import { normalizeCommerce } from "../js/commerce.js";
import { loadProgress, saveProgress, touchVisit } from "../js/progress.js";
import { readBackup, writeBackup } from "../js/save-backup.js";

// A pre-pier save starts on the house palette. Imported data cannot select
// an unowned prize, grant it via a truthy string, or mint fractional tickets.
const empty = { tickets: 0, wheel: 0, coaster: 0, orbit: 0, roll: 0, owned: [true, false, false, false], theme: 0 };
assert.deepEqual(normalizeCommerce().pier, empty);
assert.deepEqual(
    normalizePier({
        tickets: -8,
        wheel: NaN,
        coaster: "8",
        orbit: 1.5,
        roll: Infinity,
        theme: 1,
        owned: [false, "true"],
    }),
    empty,
);
assert.deepEqual(normalizePier({ theme: 3 }).theme, 0);
assert.deepEqual(award(empty, "unknown", 17), { state: empty, tickets: 0 });
assert.deepEqual(redeem(empty, -1), empty);
assert.deepEqual(redeem(empty, 1), empty);

const nearlyFull = normalizePier({ tickets: 9_999_997, wheel: 9_999_999 });
const capped = award(nearlyFull, "wheel");
assert.equal(capped.tickets, 2);
assert.deepEqual(capped.state, normalizePier(capped.state), "reloading preserves a full ticket balance and ride counter");
assert.equal(award(capped.state, "coaster").tickets, 0);

let pier = normalizePier();
function play(event, points, expected) {
    const before = structuredClone(pier);
    const result = award(pier, event, points);
    assert.deepEqual(pier, before, "awards leave the previous save untouched");
    assert.equal(result.tickets, expected, event + " ticket award");
    assert.equal(result.state.tickets, before.tickets + expected);
    pier = result.state;
}
for (const ride of ["wheel", "coaster"]) {
    play(ride, 0, 8);
    play(ride, 0, 3);
    assert.equal(pier[ride], 2);
}
play("roll", 0, 0);
play("roll", 151, 11);
play("roll", 15, 1);
play("orbit", 1600, 10);
play("orbit", 9999, 30);
play("orbit", 160, 1);
assert.equal(pier.roll, 151);
assert.equal(pier.orbit, 9999);

for (const [id, prize] of themes.entries()) {
    assert.equal(prize.colors.length, 3);
    assert.deepEqual(redeem({ tickets: prize.cost - 1 }, id), normalizePier({ tickets: prize.cost - 1 }));
    const next = redeem(pier, id);
    assert.equal(next.tickets, pier.tickets - prize.cost);
    assert.equal(next.owned[id], true);
    assert.equal(next.theme, id);
    assert.deepEqual(redeem(redeem(next, 0), id), next, "reactivating an owned prize costs nothing");
    pier = next;
}

const entries = new Map();
const storage = { getItem: (key) => entries.get(key), setItem: (key, value) => entries.set(key, value) };
const tonight = touchVisit(loadProgress(storage), "2026-12-22");
tonight.night.commerce.pier = pier;
tonight.night.commerce.starlight.best = 19;
tonight.night.elapsed = 423;
saveProgress(tonight, storage);
const imported = readBackup(writeBackup(loadProgress(storage))).progress;
assert.deepEqual(imported.night.commerce.pier, pier);
const nextNight = touchVisit(imported, "2026-12-23");
assert.equal(nextNight.night.elapsed, 0);
assert.deepEqual(nextNight.night.commerce.pier, pier);
assert.equal(nextNight.night.commerce.starlight.best, 19);
assert.equal(award(nextNight.night.commerce.pier, "wheel").tickets, 3);

const colliders = buildColliders();
const { boxes } = colliders;
const eye = (x, z) => ({ x, y: 1.7, z });
const candidates = [...targets, ...pierSeats.map((s) => ({ ...s, aimY: 0.62, reach: 2.15 }))];
function aim(position, target, touch = false) {
    const dx = target.x - position.x,
        dy = target.y - position.y,
        dz = target.z - position.z;
    const d = Math.hypot(dx, dy, dz);
    const forward = { x: dx / d, y: dy / d, z: dz / d };
    return selectInteraction({ position, forward, candidates, boxes, touch });
}
const expectedZones = {
    gate: "comet",
    wheel: "comet",
    coaster: "comet",
    orbit: "palace",
    roll: "palace",
    prizes: "palace",
    club: "boatclub",
    marigold: "pier",
    exit: "pier",
};
assert.deepEqual(stops.map((s) => s.id).sort(), Object.keys(expectedZones).sort());
for (const { id, x, z, lookX, lookY, lookZ } of stops) {
    assert.equal(getZone(x, z, 0), expectedZones[id], id);
    assert.equal(isOutside(x, z, 1.7), !["palace","boatclub"].includes(expectedZones[id]));
    assert.equal(getFloorY(x, z, 0), 0);
    const p = eye(x, z);
    assert.deepEqual(resolveMovement({ ...p }, p, colliders), p, id + " landing is clear");
    if (id !== "gate" && id !== "exit") {
        for (const touch of [false, true]) {
            assert.equal(aim(p, { x: lookX, y: lookY, z: lookZ }, touch)?.action, id, id + " from guide arrival");
        }
    }
}

// Traverse complete axis-aligned segments to exercise wall collisions between
// the endpoints. A closed doorway must fail even if both endpoints are clear.
function walk(...route) {
    for (let i = 1; i < route.length; i++) {
        const previous = eye(...route[i - 1]),
            next = eye(...route[i]);
        assert.ok(previous.x === next.x || previous.z === next.z);
        assert.deepEqual(resolveMovement({ ...next }, previous, colliders), next, route[i - 1] + " to " + route[i]);
    }
}
walk([300, 22.8], [389, 22.8], [456, 22.8], [456, 14], [456, -64.2], [456, 14]);
walk([456, -34], [488, -34], [456, -34]);
walk([456, -23], [421, -23], [421, -50], [421, -45], [456, -45]); // enter front, leave east
walk([456, -45], [412, -45], [412, -44.7], [430, -44.7], [430, -45.4]);
assert.equal(blockedSegment(eye(421, -30), eye(421, -36), boxes), false);
assert.equal(blockedSegment(eye(426, -30), eye(426, -36), boxes), true);
assert.equal(blockedSegment(eye(440, -45), eye(436, -45), boxes), false);
assert.equal(blockedSegment(eye(440, -51), eye(436, -51), boxes), true);

// Every individual machine, booth, counter and ride must still respond when
// the player walks right up against its collider, including with level aim.
for (const target of targets) {
    const { x, z, action } = target;
    const start = action === "marigold" ? eye(x, z - 3.6) : action === "club" ? eye(x - 3.5, z) : action === "coaster" ? eye(x - 4, z) : eye(x, z + 3.6);
    const end = eye(x, z);
    const edge = resolveMovement({ ...end }, start, colliders);
    assert.notDeepEqual(edge, end, "solid " + action);
    assert.equal(aim(start, end), target, "approaching " + action);
    assert.equal(aim(edge, end), target, "at " + action + " counter");
}
for (const { x, z, id } of pierSeats) {
    const start = eye(x + Math.sign(456 - x) * 1.6, z);
    assert.equal(aim(start, eye(x, z))?.id, id);
}
for (const [start, end] of [
    [
        [390, 15],
        [390, 0],
    ],
    [
        [510, 15],
        [510, 0],
    ],
    [
        [455, 14],
        [455, 44],
    ],
    [
        [514, 22],
        [529, 22],
    ],
    [
        [405, -11],
        [388, -11],
    ],
    [
        [490, -12],
        [499, -12],
    ],
    [
        [418, -80],
        [418, -95],
    ],
]) {
    const p = eye(...end);
    assert.notDeepEqual(resolveMovement({ ...p }, eye(...start), colliders), p, "keep pedestrians on the pier");
}
console.log("Comet Pier paths, thresholds, boarding, games, tickets, prizes, backups and next-night saves passed.");
