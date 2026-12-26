import assert from "node:assert/strict";
import { register } from "node:module";
import {
    awardHarbor,
    bearing,
    bounds,
    clear,
    courses,
    drive,
    flags,
    makeRace,
    newLaunch,
    normalizeHarbor,
    raceTick,
    safeArm,
    timeLabel,
} from "../js/harbor/navigation.js";
import { clubSeats } from "../js/harbor/club-layout.js";
import { resolveMovement } from "../js/collision.js";
import { normalizeCommerce } from "../js/commerce.js";
import { searchMap } from "../js/map/map-search.js";
import { loadProgress, saveProgress, touchVisit } from "../js/progress.js";
import { readBackup, writeBackup } from "../js/save-backup.js";
import { buildColliders, getZone } from "../js/zones.js";

// Match the browser import map to sample the same spline and steering as the scenic tour.
const vendor = new URL("../vendor/three/", import.meta.url).href;
const hook = `export async function resolve(name, ctx, next) {
    const path = name === "three" ? "build/three.module.js" : name.startsWith("three/addons/") ? name.replace("three/addons/", "examples/jsm/") : "";
    return path ? { url: ${JSON.stringify(vendor)} + path, shortCircuit: true } : next(name, ctx);
}`;
register("data:text/javascript," + encodeURIComponent(hook));
const { cruisePath, tourStep } = await import("../js/harbor/voyage.js");
const curve = cruisePath();
const passenger = newLaunch();
assert.equal(curve.arcLengthDivisions, 900);
for (let i = 0; i <= 2800; i++) {
    const u = tourStep(curve, passenger, curve.getLength() * (i / 2800));
    assert.ok(clear(passenger.x, passenger.z, 8), "tour clearance at sample " + i);
    assert.ok(Number.isFinite(passenger.yaw) && passenger.speed > 0);
    assert.equal(u >= 1, i === 2800);
}
assert.ok(Math.hypot(passenger.x - newLaunch().x, passenger.z - newLaunch().z) < 0.01, "tour returns to launch");

// Simulate steering and throttle keys without teleporting or skipping any gates.
assert.deepEqual(
    courses.map((course) => course.points.length),
    [9, 13, 19],
);
for (const [index, course] of courses.entries()) {
    for (const fps of [20, 60, 120]) {
        const boat = newLaunch(),
            race = makeRace(index),
            dt = 1 / fps;
        const label = course.name + " at " + fps + " fps";
        assert.equal(raceTick(race, boat, 0, dt), false);
        assert.equal(race.elapsed, 0, "clock waits for throttle");
        let gates = 0;
        for (let n = 0; n < fps * (course.gold + 20) && !race.done; n++) {
            const angle = bearing(boat, course.points[race.next]);
            const power = Math.abs(angle) < 0.68 ? 1 : 0;
            const turn = angle > 0.072 ? 1 : angle < -0.072 ? -1 : 0;
            assert.equal(drive(boat, dt, power, turn), false, label + " impact");
            if (raceTick(race, boat, power, dt)) gates++;
        }
        assert.equal(gates, course.points.length, label);
        assert.ok(race.done && race.elapsed > 0 && race.elapsed <= course.gold, label + " gold");
        const finish = race.elapsed;
        assert.equal(raceTick(race, boat, 1, dt), false);
        assert.equal(race.elapsed, finish, "finish stops the clock");
    }
}

const wall = { ...newLaunch(), x: bounds[1] - 4, yaw: Math.PI / 2, speed: 20 };
assert.ok(safeArm(wall, 9, 0) < 1, "camera boom stops at the quay");
assert.equal(safeArm(wall, -9, 0), 1);
assert.equal(drive(wall, 0.05, 1, 0), true);
assert.ok(clear(wall.x, wall.z));
const edge = wall.x;
for (let i = 0; i < 80; i++) drive(wall, 0.05, -1, 0);
assert.ok(wall.speed < 0 && wall.x < edge - 5, "reverse away from the quay");
assert.equal(timeLabel(59.999), "1:00.00");
assert.equal(timeLabel(0), "—");

const empty = { best: [0, 0, 0], stamps: Array(6).fill(false), paint: 0 };
assert.deepEqual(normalizeCommerce().harbor, empty);
assert.deepEqual(normalizeHarbor({ best: ["18000", 1, Infinity], stamps: ["true", 1], paint: 1 }), empty);
assert.deepEqual(normalizeHarbor({ paint: 2 }), empty);
for (const args of [
    ["stamp", 6],
    ["stamp", -1],
    ["stamp", 0.5],
    ["finish", 3, 21],
    ["finish", 0, NaN],
    ["finish", 0, 0],
]) {
    assert.deepEqual(awardHarbor(empty, ...args), { state: empty, tickets: 0 });
}

const first = awardHarbor(empty, "finish", 0, courses[0].gold + 1);
assert.equal(first.tickets, 12);
assert.equal(first.gold, false);
assert.equal(normalizeHarbor({ ...first.state, paint: 1 }).paint, 1);
const record = awardHarbor(first.state, "finish", 0, courses[0].gold);
assert.ok(record.gold && record.record);
assert.equal(record.tickets, 9);
assert.equal(record.state.best[0], courses[0].gold * 1000);
assert.equal(first.state.best[0], (courses[0].gold + 1) * 1000, "previous record stays immutable");
const replay = awardHarbor(record.state, "finish", 0, courses[0].gold + 2);
assert.equal(replay.tickets, 3);
assert.equal(replay.record, false);
assert.deepEqual(replay.state, record.state);

let harbor = record.state;
let tickets = first.tickets + record.tickets + replay.tickets;
for (const [i, [x, z, name]] of flags.entries()) {
    assert.ok(clear(x, z, 7.6), name + " stamp is reachable");
    assert.equal(normalizeHarbor({ ...harbor, paint: 2 }).paint, 0, "Midnight requires all stamps");
    const stamp = awardHarbor(harbor, "stamp", i);
    assert.equal(stamp.tickets, i === flags.length - 1 ? 15 : 3);
    assert.equal(harbor.stamps[i], false);
    harbor = stamp.state;
    tickets += stamp.tickets;
    assert.deepEqual(awardHarbor(harbor, "stamp", i), { state: harbor, tickets: 0 });
}
assert.equal(tickets, 54);
harbor = normalizeHarbor({ ...harbor, paint: 2 });
assert.equal(harbor.paint, 2);
const entries = new Map();
const storage = { getItem: (key) => entries.get(key), setItem: (key, value) => entries.set(key, value) };
const tonight = touchVisit(loadProgress(storage), "2026-12-26");
tonight.night.commerce.harbor = harbor;
tonight.night.commerce.pier.tickets = tickets;
saveProgress(tonight, storage);
const imported = readBackup(writeBackup(loadProgress(storage))).progress;
assert.deepEqual(imported.night.commerce.harbor, harbor);
const tomorrow = touchVisit(imported, "2026-12-27");
assert.deepEqual(tomorrow.night.commerce.harbor, harbor);
assert.equal(tomorrow.night.commerce.pier.tickets, tickets);

// Walk from the map pin through the marquee and the rear door to the jetty.
const player = { x: 0, z: 15 };
const club = searchMap("North River Boat Club", player)[0].item;
assert.equal(club.id, "harbor");
for (const name of ["Bluebird", "speedboat", "regatta", "scenic tour"]) {
    assert.equal(searchMap(name, player)[0].item.id, club.id, name);
}
const colliders = buildColliders();
let position = { x: club.x, y: 1.7, z: club.z };
for (const [x, z] of [
    [503, 23],
    [503, 28.5],
    [516.4, 28.5],
]) {
    const destination = { x, y: 1.7, z };
    assert.deepEqual(resolveMovement({ ...destination }, position, colliders), destination, "club walkway");
    position = destination;
}
for (const seat of clubSeats) {
    assert.equal(getZone(seat.x, seat.z, seat.y), "boatclub");
    const approach = { x: seat.x, y: 1.7, z: seat.z + 1.7 };
    assert.deepEqual(resolveMovement({ ...approach }, { ...approach, z: 23 }, colliders), approach, seat.id);
}
console.log("North River tour, time trials, hull colors, stamps, ticket rewards, save carry and Boat Club access passed.");
