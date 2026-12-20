import assert from "node:assert/strict";
import {
    FLOORS, PRIZE, STAR_MAPS, activeStep, chartStep, countStamps, normalizePass,
    pattern, playable, presets, record, stamps,
} from "../js/tower/pass.js";
import { aimLine, advance, bowl, newGame, rack } from "../js/tower/bowling.js";
import { renderRecord } from "../js/tower/sound.js";
import { arrival, floorBounds, towerFloor, towerTargets } from "../js/tower/layout.js";
import { getFloorY, getZone, isOutside } from "../js/zones.js";
import { normalizeCommerce } from "../js/commerce.js";
import { loadProgress, saveProgress, touchVisit } from "../js/progress.js";
import { readBackup, writeBackup } from "../js/save-backup.js";

// Progress from older saves, and out-of-range data in an imported pass.
const empty = { best: 0, charts: 0, song: null, paid: false };
assert.deepEqual(normalizeCommerce().starlight, empty);
for (const raw of [undefined, null, { best: 31, charts: 4, paid: true },
    { best: -1, charts: 1.5, song: { rows: [1, 0, 0, -1] } }]) {
    assert.deepEqual(normalizePass(raw), empty);
}
assert.deepEqual(pattern({ bpm: 161, rows: [-1, 3, 65536, 1.3, "2", 65535, 123] }),
    { bpm: 108, rows: [0, 3, 0, 0, 0, 65535] });
assert.equal(activeStep(0x8001, 0), true);
assert.equal(activeStep(0x8001, 1), false);
assert.equal(activeStep(0x8001, 15), true);
for (const song of presets) assert.ok(playable(pattern(song)), song.name);

// WAV export works without a live audio context. Check both the header and the mix.
const wav = await renderRecord(presets[0]);
assert.equal(wav.type, "audio/wav");
const audioBytes = Buffer.from(await wav.arrayBuffer());
assert.equal(audioBytes.toString("ascii", 0, 4), "RIFF");
assert.equal(audioBytes.toString("ascii", 8, 16), "WAVEfmt ");
assert.equal(audioBytes.readUInt32LE(4), audioBytes.length - 8);
assert.equal(audioBytes.readUInt16LE(22), 2);
assert.equal(audioBytes.readUInt32LE(24), 44100);
assert.equal(audioBytes.readUInt16LE(34), 16);
assert.equal(audioBytes.readUInt32LE(40), audioBytes.length - 44);
let stereo = false, peak = 0;
for (let i = 44; i < audioBytes.length; i += 4) {
    const left = audioBytes.readInt16LE(i), right = audioBytes.readInt16LE(i + 2);
    stereo ||= left !== right;
    peak = Math.max(peak, Math.abs(left), Math.abs(right));
}
assert.ok(stereo && peak > 0 && peak < 32767, "non-silent stereo mix with room below clipping");
for (const rows of [[1], [0, 0, 0, 1], []]) assert.equal(playable(pattern({ rows })), false);

let pass = normalizePass();
const finale = { type: "finale" };
assert.equal(record(pass, finale).pay, 0);
assert.equal(countStamps(record(pass, { type: "bowl", score: 11 }).pass), 0);
pass = record(pass, { type: "bowl", score: 12 }).pass;
assert.deepEqual(stamps(pass), { lanes: true, studio: false, roof: false });
const edit = pattern(presets[1]);
pass = record(pass, { type: "publish", song: edit }).pass;
edit.rows.fill(0);
assert.deepEqual(pass.song, pattern(presets[1]), "published rows are separate from the editor");
assert.deepEqual(record(pass, { type: "publish", song: edit }).pass, pass, "keep the last playable record");
assert.equal(countStamps(pass), 2);

// Repeated stars close the shapes. A wrong tap must leave every prior step intact.
const paths = [
    [0, 1, 2, 3, 4, 5],
    [0, 1, 2, 3, 4, 2, 5, 2, 6],
    [0, 1, 2, 3, 4, 5, 6, 3],
];
assert.equal(STAR_MAPS.length, paths.length);
for (const [index, expected] of paths.entries()) {
    let path = [];
    for (const [step, star] of expected.entries()) {
        assert.ok(STAR_MAPS[index].points[star]);
        const wrong = (star + 1) % STAR_MAPS[index].points.length;
        assert.deepEqual(chartStep(index, path, wrong), { path, miss: true });
        const result = chartStep(index, path, star);
        assert.deepEqual(result.path, expected.slice(0, step + 1));
        assert.equal(result.done, step === expected.length - 1);
        path = result.path;
    }
    assert.equal(record(pass, finale).pay, 0);
    assert.deepEqual(record(pass, { type: "chart", index: index + 1 }).pass, pass, "cannot skip a chart");
    pass = record(pass, { type: "chart", index }).pass;
    assert.equal(pass.charts, index + 1);
    assert.deepEqual(record(pass, { type: "chart", index }).pass, pass, "cannot repeat a chart for credit");
}
assert.equal(countStamps(pass), 3);
const payout = record(pass, finale);
assert.equal(pass.paid, false);
assert.equal(payout.pay, PRIZE);
assert.equal(PRIZE, 150);
assert.equal(payout.pass.paid, true);
assert.equal(record(payout.pass, finale).pay, 0);

// Compare scoring for the same shots at different presentation rates.
assert.equal(rack().length, 10);
assert.equal(aimLine(1, 1, 0), 0);
assert.equal(aimLine(0, 1, .5), .055);
assert.equal(aimLine(.3, -.2, .8), -aimLine(-.3, .2, .8));
const approach = newGame();
assert.equal(advance(approach, .1), null);
for (const power of [0, -1, 16, Infinity, NaN]) {
    assert.equal(bowl(approach, 0, 0, power), false);
    assert.equal(approach.shot, null, "reject invalid power before a ball can get stuck");
}
assert.ok(bowl(approach, .15, -.2, 12));
assert.equal(advance(approach, 1 / 360), null);
assert.equal(approach.shot.t, 0, "a partial step is held");
advance(approach, 1 / 360);
assert.equal(approach.shot.t, 1 / 180);
advance(approach, .6);
const ball = approach.shot.ball;
assert.equal(ball.x, aimLine(.15, -.2, (4.9 - ball.z) / 15.7), "the preview predicts the ball before impact");

function roll(game, aim, dt, hook = 0) {
    assert.ok(bowl(game, aim, hook, 12));
    assert.equal(bowl(game, -aim, hook, 12), false, "wait for the rack to settle");
    for (let i = 0; i < Math.ceil(5 / dt); i++) {
        const result = advance(game, dt);
        if (result) return result;
    }
    assert.fail("shot failed to settle within five seconds");
}
for (const dt of [1 / 180, 1 / 60, 1 / 24, .137]) {
    const game = newGame();
    assert.deepEqual(roll(game, .1, dt), { hit: 10, label: "Strike!" });
    assert.equal(game.second, false);
    assert.deepEqual(game.pins, rack());
    const first = roll(game, .3, dt);
    assert.equal(first.hit, 8);
    assert.equal(game.pins.length, 2);
    assert.ok(game.second);
    assert.deepEqual(roll(game, -.1, dt), { hit: 2, label: "Spare!" });
    assert.deepEqual(game.scores, [10, 10]);
    for (const sign of [-1, 1]) {
        assert.deepEqual(roll(game, sign, dt, sign), { hit: 0, label: "Gutter ball" });
    }
    assert.deepEqual(game.scores, [10, 10, 0]);
    assert.equal(game.total, 20);
    assert.ok(game.done);
    assert.equal(bowl(game, 0, 0, 12), false);
}
const perfect = newGame();
for (let frame = 0; frame < 3; frame++) roll(perfect, .1, 1 / 60);
assert.ok(perfect.done);
assert.equal(perfect.total, 30);
const best = record(payout.pass, { type: "bowl", score: perfect.total }).pass;
assert.equal(best.best, 30);
assert.deepEqual(record(best, { type: "bowl", score: 19 }).pass, best);

// Exercise the actual commerce field through save, import, and a new night.
const store = new Map();
const storage = { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) };
const tonight = touchVisit(loadProgress(storage), "2026-12-20");
tonight.night.commerce.starlight = best;
tonight.night.elapsed = 83;
saveProgress(tonight, storage);
const imported = readBackup(writeBackup(loadProgress(storage))).progress;
assert.deepEqual(imported.night.commerce.starlight, best);
const tomorrow = touchVisit(imported, "2026-12-21");
assert.equal(tomorrow.night.elapsed, 0);
assert.deepEqual(tomorrow.night.commerce.starlight, best);
assert.equal(record(tomorrow.night.commerce.starlight, finale).pay, 0);

// A lift landing must be on the correct side of the doors and inside its own floor.
const landings = { plaza: [59.25, 162.5, 0], lanes: [65, 185.6, 18], studio: [65, 185.6, 34], roof: [65, 185.6, 52] };
const bounds = floorBounds();
assert.equal(FLOORS.length, 4);
assert.equal(towerTargets.length, 7);
for (const f of FLOORS) {
    const { x, y, z, lookZ } = arrival(f.id);
    assert.deepEqual([x, z, y], landings[f.id]);
    const door = towerTargets.find(target => target.id === "lift-" + f.id);
    assert.equal(door.y, y);
    assert.ok(Math.hypot(door.x - x, door.z - z) < door.reach);
    assert.ok((door.z - z) * (lookZ - z) < 0, "arrive facing away from the elevator");
    const solid = (px, pz) => bounds.some(box =>
        y >= box.minY && y <= box.maxY && px >= box.minX && px <= box.maxX && pz >= box.minZ && pz <= box.maxZ);
    assert.equal(solid(x, z), false);
    assert.ok(solid(door.x, door.z + (f.y ? 1 : -1)));
    assert.equal(getZone(x, z, y), f.id);
    assert.equal(getFloorY(x, z, y + 1.7), y);
    assert.equal(isOutside(x, z, y + 1.7), f.id === "roof");
    if (!f.y) continue;
    assert.equal(towerFloor(x, z, y).id, f.id);
    const play = towerTargets.find(target => target.floor === f.id);
    assert.equal(getZone(play.x, play.z, play.y), f.id);
    for (const sign of [-1, 1]) {
        assert.ok(solid(65 + sign * 33, 175));
        assert.ok(solid(65, 175 + sign * 15));
        for (const [px, pz] of [[65 + sign * 36, 175], [65, 175 + sign * 18]]) {
            assert.equal(towerFloor(px, pz, y), null);
            assert.equal(getFloorY(px, pz, y), 0, "upper floors end at the building");
        }
    }
}
console.log("Starlight Pass, studio, star charts, bowling, backups and tower landings passed.");
