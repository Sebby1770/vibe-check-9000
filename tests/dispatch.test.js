import assert from "node:assert/strict";
import {
  CALLS, PHONES, DIGITS, normalizeDispatch, startDispatch, dial, chooseLine, exchange, choosing, stopFor, digitFor, dispatchScore,
} from "../js/dispatch.js";
import { buildColliders, isOutside } from "../js/zones.js";
import { blockedSegment } from "../js/interactions.js";
import { onRoad, routeLength } from "../js/heat.js";
import { normalizeCommerce } from "../js/commerce.js";
import { loadProgress, touchVisit } from "../js/progress.js";
import { writeBackup, readBackup } from "../js/save-backup.js";

const boxes = buildColliders().boxes;
for (const [id, p] of Object.entries(PHONES)) {
  assert.ok(isOutside(p.x, p.z, 1.7), id + " outside");
  assert.ok(!onRoad(p.x, p.z, 0.8), id + " off the road");
  assert.ok(!boxes.some((b) => b.minY < 2.45 && b.maxY > 0 &&
    p.x > b.minX - 0.6 && p.x < b.maxX + 0.6 && p.z > b.minZ - 0.6 && p.z < b.maxZ + 0.6), id + " clear");
  const stand = { x: p.x + 1.6 * Math.sin(p.yaw), y: 1.7, z: p.z + 1.6 * Math.cos(p.yaw) };
  assert.ok(!blockedSegment(stand, { ...p, y: 1.5 }, boxes), id + " reachable");
}

const empty = normalizeDispatch();
assert.deepEqual(empty, { log: {}, call: null });
assert.equal(startDispatch(empty, "unknown", 0), empty);
assert.equal(dial(empty, 5).record, empty);
assert.equal(chooseLine(empty, 0), empty);
assert.equal(digitFor("S"), 7);
assert.equal(digitFor("Q"), -1);
assert.equal(digitFor("Y"), 9);

function solve(record) {
  const word = exchange(record.call);
  let r;
  for (let i = record.call.cursor; i < word.length; i++) {
    const number = DIGITS.findIndex((v, n) => n > 1 && v.includes(word[i]));
    assert.ok(number >= 2);
    r = dial(record, number);
    if (i < word.length - 1) assert.equal(r.event, "digit");
    record = r.record;
    assert.deepEqual(normalizeDispatch(record), record);
  }
  return r;
}

for (let stage = 0; stage < 3; stage++) {
  const names = new Set();
  for (let seed = 0; seed < 512; seed++) {
    const word = exchange({ stage, seed });
    names.add(word);
    assert.equal(word.length, 3 + stage);
    assert.ok([...word].every((l) => digitFor(l) >= 2), word + " dialable");
  }
  assert.equal(names.size, 8);
}

let record = empty;
for (const job of CALLS) {
  const first = startDispatch(record, job.id, 88);
  assert.deepEqual(first, startDispatch(record, job.id, 88), "stable exchanges on reload");
  for (const branch of [0, 1]) {
    const via = PHONES[job.via], end = job.endings[branch], last = PHONES[end.to], rivoli = PHONES.rivoli;
    const distance = routeLength(rivoli.x, rivoli.z, via.x, via.z) + routeLength(via.x, via.z, last.x, last.z);
    assert.ok(distance > end.par * 1.9 && distance < end.par * 4, "reachable on foot, " + end.to);
    const start = startDispatch(record, job.id, 88);
    assert.equal(startDispatch(start, "fog", 29), start, "never interrupt a call");
    assert.equal(chooseLine(start, 0), start, "no early choice");
    assert.equal(stopFor(start.call), rivoli);
    if (branch === 1) assert.notEqual(exchange(start.call), exchange(first.call), "fresh replay");
    const step = solve(start);
    assert.equal(step.event, "connect");
    assert.equal(stopFor(step.record.call), via);
    const fork = solve(step.record);
    assert.equal(fork.event, "choose");
    assert.ok(choosing(fork.record.call));
    assert.equal(dial(fork.record, 8).record, fork.record, "no extra digit during a choice");
    assert.equal(chooseLine(fork.record, 2), fork.record);
    const out = chooseLine(fork.record, branch);
    assert.equal(stopFor(out.call), last);
    assert.equal(chooseLine(out, 1 - branch), out, "no double choice");
    out.call.elapsed = end.par;
    const complete = solve(out);
    assert.equal(complete.event, "complete");
    assert.equal(complete.result.reward, job.fee + 20);
    assert.equal(complete.result.fresh, true);
    assert.equal(complete.record.call, null);
    assert.equal(dial(complete.record, 3).result, undefined, "cannot pay twice");
    record = complete.record;
    assert.deepEqual(normalizeCommerce({ games: { dispatch: record } }).games.dispatch, record);
    const slow = dispatchScore({ ...out.call, misses: 5, elapsed: end.par * 2 });
    assert.equal(slow.reward, job.fee, "mistakes and delay never lose the fee");
    assert.ok(slow.score < complete.result.score);
  }
  assert.deepEqual(record.log[job.id].endings, [0, 1]);
  const replay = solve(chooseLine(solve(solve(startDispatch(record, job.id, 6)).record).record, 0));
  assert.equal(replay.result.fresh, false);
  assert.equal(replay.record.log[job.id].count, 3);
}

const started = startDispatch(record, "take", 1);
const good = dial(started, digitFor(exchange(started.call)[0]));
const wrong = dial(good.record, 1);
assert.equal(wrong.event, "miss");
assert.equal(wrong.record.call.misses, 1);
assert.equal(wrong.record.call.cursor, 1);
assert.equal(good.record.call.misses, 0, "actions never mutate old saves");
assert.equal(dial(wrong.record, -1).record, wrong.record);
const bad = { id: "fog", stage: 2, branch: 10, elapsed: Infinity, cursor: -2 };
assert.equal(normalizeDispatch({ call: bad }).call, null);
assert.equal(normalizeDispatch({ call: { ...bad, stage: 4 } }).call, null);
assert.deepEqual(normalizeDispatch({ log: { fog: { endings: [0, -1, 0, 1], count: -2, best: 45678 } } }).log,
  { fog: { endings: [0, 1], count: 2, best: 1000 } });
assert.deepEqual(normalizeDispatch({ call: { ...bad, branch: 0 } }).call,
  { id: "fog", stage: 2, branch: 0, seed: 0, elapsed: 0, cursor: 0, misses: 0 });

const progress = touchVisit(loadProgress(), "2026-12-17");
progress.night.commerce.games.dispatch = wrong.record;
const restored = readBackup(writeBackup(progress)).progress;
assert.deepEqual(restored.night.commerce.games.dispatch, wrong.record);
assert.deepEqual(touchVisit(restored, "2026-12-18").night.commerce.games.dispatch, wrong.record);
console.log("ok  Midnight Dispatch · ten phones, 24 exchanges, six endings, rewards, replays and save round trip");
