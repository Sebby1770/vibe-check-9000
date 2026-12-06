import assert from "node:assert/strict";
import {
  OWNERS, SCOOPS, RUSHES, DROP, KINDS, FIRST_WAIT, OFFER_TIME, SCOOP_TIME, DOG_TIME, DOG_PAY, KNOCK, SMASH, SHOT_RANGE,
  createHappenings, stepHappenings, offerNow, makeJob, jobTarget, jobPins, jobLine, stepDog, frameSubject, scoopPay, rushPay, shootScoop,
} from "../js/happenings.js";
import { buildColliders, isOutside } from "../js/zones.js";
import { blockedSegment } from "../js/interactions.js";
import { resolveMovement } from "../js/collision.js";
import { onRoad, routeLength } from "../js/heat.js";
import { OW_ROADS } from "../js/openworld/layout.js";
import { BLOCK_ROADS } from "../js/district-layout.js";

const roads = [...OW_ROADS, ...BLOCK_ROADS];
const seg = (px, pz, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(px - ax - t * dx, pz - az - t * dz); };
const world = buildColliders([]);
const solid = world.boxes.filter((b) => b.minY < 1.7 && b.maxY > 0.3);
const clear = (x, z, m = 0.6) => !solid.some((b) => x > b.minX - m && x < b.maxX + m && z > b.minZ - m && z < b.maxZ + m);
const pavement = (x, z) => clear(x, z) && isOutside(x, z, 1.7) && roads.every((r) => seg(x, z, r.a, r.b) > r.width / 2 + 0.6);
const run = (state, frames, input) => { const events = []; for (let i = 0; i < frames; i++) { const r = stepHappenings(state, { dt: 1 / 30, ...input(i, state) }); state = r.state; events.push(...r.events); } return { state, events }; };

// --- Places: owners and their dogs on the pavement, round a corner but not far.
for (const o of OWNERS) {
  assert.ok(pavement(o.x, o.z), `${o.owner} stands on the pavement at ${o.x},${o.z}`);
  for (const [x, z] of o.hides) {
    assert.ok(pavement(x, z), `${o.dog} can hide at ${x},${z}`);
    const d = Math.hypot(x - o.x, z - o.z);
    assert.ok(d > 30 && d < 75, `${o.dog} hides ${d.toFixed(0)} m from home`);
  }
}
// The scoops: each subject stands clear, and somewhere on the street within 25 m has a clear shot of it.
const eyeSpots = [];
for (const r of roads) { const [ax, az] = r.a, [bx, bz] = r.b, d = Math.hypot(bx - ax, bz - az); for (let s = 0; s <= d; s += 2) for (const o of [-r.width / 2 - 1.6, 0, r.width / 2 + 1.6]) eyeSpots.push({ x: ax + ((bx - ax) * s) / d + (-(bz - az) / d) * o, z: az + ((bz - az) * s) / d + ((bx - ax) / d) * o }); }
for (const s of SCOOPS) {
  assert.ok(clear(s.aim.x, s.aim.z, 0.2), `${s.id}: the subject at ${s.aim.x},${s.aim.z} is clear of walls`);
  const view = eyeSpots.filter((p) => clear(p.x, p.z, 0.3) && Math.hypot(p.x - s.aim.x, p.z - s.aim.z) < 25 && Math.hypot(p.x - s.aim.x, p.z - s.aim.z) > 6)
    .find((p) => !blockedSegment({ x: p.x, y: 1.7, z: p.z }, s.aim, world.boxes));
  assert.ok(view, `${s.id}: there's a clear shot from the street`);
}
assert.ok(onRoad(SCOOPS[0].x, SCOOPS[0].z, 1.5) && !onRoad(SCOOPS[0].x, SCOOPS[0].z), "the fire engine parks at the kerb, out of the traffic");
// Sid's crates: picked up on the street, delivered to the back door, and par is fair for the drive.
assert.ok(onRoad(DROP.x, DROP.z), "the back door is on Arcade Passage");
for (const p of RUSHES) {
  assert.ok(onRoad(p.x, p.z), `${p.id}: the pickup is on a street`);
  const len = routeLength(p.x, p.z, DROP.x, DROP.z);
  assert.ok(p.par >= len / 14 + 5 && p.par <= len / 9 + 15, `${p.id}: par ${p.par} s for ${len.toFixed(0)} m`);
}

// --- The night's schedule: the first offer after FIRST_WAIT, nothing while you're busy, each kind in turn.
let h = createHappenings(1234);
assert.deepEqual([...h.order].sort(), [...KINDS].sort());
assert.deepEqual(createHappenings(1234).order, h.order, "the same night offers the same jobs");
assert.ok(new Set(Array.from({ length: 12 }, (_, i) => createHappenings(i * 7 + 1).order.join())).size > 2, "different nights, different orders");
const idle = { player: { x: 0, z: 22.8, floorY: 0 } };
let r = run(h, Math.round((FIRST_WAIT - 1) * 30), () => idle);
assert.equal(r.events.length, 0);
r = run(r.state, 120, () => ({ ...idle, busy: true }));
assert.equal(r.events.length, 0, "no offers during a run, Fever or a chase");
r = run(r.state, 60, () => idle);
assert.deepEqual(r.events.map((e) => e.type), ["offer"]);
assert.equal(r.state.job.kind, h.order[0]);
// Left alone, an offer expires; the next kind comes after a pause.
r = run(r.state, Math.round((OFFER_TIME + SCOOP_TIME) * 30) + 10, () => idle);
assert.equal(r.events.filter((e) => e.type === "expire" || e.type === "fail")[0].kind, h.order[0]);
const kinds = [];
let s2 = createHappenings(99);
for (let i = 0; i < 3; i++) { s2 = { ...s2, wait: 0 }; const rr = stepHappenings(s2, { dt: 0.1, ...idle }); kinds.push(rr.state.job.kind); s2 = { ...rr.state, job: null, n: rr.state.n + 1 }; }
assert.deepEqual([...kinds].sort(), [...KINDS].sort(), "three offers, one of each");

// --- Lost dog: ask the owner, find the dog, walk her home.
const kap = OWNERS[0];
h = offerNow(createHappenings(5), "dog", "kaplan").state;
assert.equal(jobTarget(h.job).x, kap.x);
assert.equal(jobPins(h.job)[0].kind, "job");
assert.match(jobLine(h.job).line, /Mrs\. Kaplan is calling for Biscuit/);
r = run(h, 10, () => ({ player: { x: kap.x + 1, z: kap.z, driving: true, floorY: 0 } }));
assert.equal(r.state.job.phase, "offer", "you have to get out and ask");
r = run(r.state, 2, () => ({ player: { x: kap.x + 1, z: kap.z, floorY: 0 } }));
assert.deepEqual(r.events.map((e) => e.type), ["start"]);
h = r.state;
const pin = jobPins(h.job)[0], dog0 = h.job.dog;
assert.equal(pin.kind, "jobzone");
assert.ok(Math.hypot(pin.x - dog0.x, pin.z - dog0.z) < pin.r, "she's somewhere in the circle");
assert.ok(Math.hypot(jobTarget(h.job).x - dog0.x, jobTarget(h.job).z - dog0.z) > 0 || pin.r > 0);
r = run(h, 2, () => ({ player: { x: dog0.x + 1.5, z: dog0.z, floorY: 0 } }));
assert.deepEqual(r.events.map((e) => e.type), ["found"]);
assert.equal(r.state.job.dog.with, true);
// She follows: walk 20 m and she's a little behind you.
let px = dog0.x + 1.5;
r = run(r.state, 150, (i) => { px = dog0.x + 1.5 + Math.min(20, i * 0.15); return { player: { x: px, z: dog0.z, floorY: 0, heading: { x: 1, z: 0 } } }; });
const gap = Math.hypot(r.state.job.dog.x - px, r.state.job.dog.z - dog0.z);
assert.ok(gap > 1 && gap < 3, `she trots ${gap.toFixed(1)} m behind`);
// Into a car: she waits. Out again and back to her: she comes.
r = run(r.state, 2, () => ({ player: { x: px, z: dog0.z, floorY: 0, driving: true } }));
assert.deepEqual(r.events.map((e) => e.type), ["wait"]);
assert.match(jobLine(r.state.job).line, /waiting where you left her/);
{
  const w = r.state.job.dog, t = jobTarget(r.state.job), pins = jobPins(r.state.job);
  assert.deepEqual([t.x, t.z, t.name], [w.x, w.z, "Biscuit (waiting)"], "the wayfinder points at her where she waits");
  assert.deepEqual([pins[0].kind, pins[0].x, pins[0].z], ["job", w.x, w.z], "and so does the map, not the old search circle");
}
const left = r.state.job.dog;
r = run(r.state, 2, () => ({ player: { x: left.x + 1, z: left.z, floorY: 0 } }));
assert.deepEqual(r.events.map((e) => e.type), ["rejoin"]);
// Home: done, and paid.
r = run(r.state, 2, () => ({ player: { x: kap.x + 2, z: kap.z, floorY: 0, heading: { x: 1, z: 0 } } }));
const done = r.events.find((e) => e.type === "done");
assert.equal(done?.reward, DOG_PAY);
assert.equal(r.state.job, null);
assert.equal(r.state.done, 1);
assert.ok(r.state.wait >= 75 && r.state.wait <= 120);
// Too slow: the dog finds her own way home.
h = offerNow(createHappenings(5), "dog", "okafor").state;
r = run(h, 2, () => ({ player: { x: OWNERS[1].x, z: OWNERS[1].z, floorY: 0 } }));
r = run(r.state, Math.round(DOG_TIME * 30) + 5, () => ({ player: { x: 0, z: 0, floorY: 0 } }));
assert.equal(r.events.at(-1).type, "fail");

// The dog doesn't walk through walls (the caller's collision), and snaps back if left far behind.
const wall = { bounds: { minX: -1e3, maxX: 1e3, minZ: -1e3, maxZ: 1e3 }, boxes: [{ minX: 4, maxX: 5, minZ: -10, maxZ: 10, minY: -1, maxY: 3 }] };
const collide = (p, prev) => resolveMovement({ x: p.x, y: 0.4, z: p.z }, { x: prev.x, y: 0.4, z: prev.z }, wall);
let dog = { x: 0, z: 0, yaw: 0, v: 0, with: true };
for (let i = 0; i < 300; i++) dog = stepDog(dog, { player: { x: 10, z: 0 }, dt: 1 / 30, collide });
assert.ok(dog.x <= 4, `stopped at the wall (x ${dog.x.toFixed(2)})`);
dog = stepDog({ x: 0, z: 0, yaw: 0, v: 0 }, { player: { x: 40, z: 0, heading: { x: 1, z: 0 } }, dt: 1 / 30 });
assert.ok(Math.abs(dog.x - 38.2) < 0.01, "and catches up round the corner when left far behind");

// --- The scoop: photographing it.
const star = SCOOPS[1];
const camAt = (x, y, z, tx, ty, tz) => { const d = Math.hypot(tx - x, ty - y, tz - z); return { x, y, z, forward: { x: (tx - x) / d, y: (ty - y) / d, z: (tz - z) / d }, fov: 60, aspect: 16 / 9 }; };
const close = frameSubject(camAt(27.6, 1.7, 25, star.aim.x, star.aim.y, star.aim.z), star.aim);
assert.ok(close.inFrame && close.quality > 0.8, `centred and close: quality ${close.quality.toFixed(2)}`);
const far = frameSubject(camAt(27.6, 1.7, 15.8 + 40, star.aim.x, star.aim.y, star.aim.z), star.aim);
assert.ok(far.inFrame && far.quality < close.quality, "further off is worth less");
assert.equal(frameSubject(camAt(27.6, 1.7, 15.8 + 50, star.aim.x, star.aim.y, star.aim.z), star.aim).inFrame, false, "too far");
assert.equal(frameSubject(camAt(27.6, 1.7, 25, 27.6, 1.7, 40), star.aim).inFrame, false, "facing the wrong way");
assert.equal(frameSubject(camAt(27.6, 1.7, 25, 27.6 + 12, 1.5, 15.8), star.aim).inFrame, false, "out of frame to the side");
assert.equal(frameSubject(camAt(27.6, 1.7, 25, star.aim.x, star.aim.y, star.aim.z), star.aim, { blocked: true }).inFrame, false, "a wall in the way");
const edge = frameSubject(camAt(27.6, 1.7, 25, 27.6 + 3.5, 1.5, 15.8), star.aim);
assert.ok(edge.inFrame && edge.quality < close.quality, "off-centre is worth less");
assert.equal(scoopPay(1), 40);
assert.equal(scoopPay(0), 25);
h = offerNow(createHappenings(5), "scoop", "star").state;
assert.equal(h.job.phase, "live");
assert.match(jobLine(h.job).title, /FILM STAR/);
assert.deepEqual(shootScoop(h, { inFrame: false }).events, [], "a miss pays nothing");
r = shootScoop(h, close);
assert.equal(r.events[0].type, "done");
assert.equal(r.events[0].reward, scoopPay(close.quality));
assert.equal(r.state.job, null);
r = run(h, Math.round(SCOOP_TIME * 30) + 5, () => idle);
assert.equal(r.events.at(-1).type, "fail", "the other papers got it");

// --- Rush delivery: load in a car, drive it over, mind the crate.
const pier = RUSHES[0];
h = offerNow(createHappenings(5), "rush", "pier").state;
r = run(h, 3, () => ({ player: { x: pier.x, z: pier.z, floorY: 0 } }));
assert.equal(r.state.job.phase, "offer", "on foot you can't carry it");
r = run(r.state, 3, () => ({ player: { x: pier.x, z: pier.z, floorY: 0, driving: true, speed: 12 } }));
assert.equal(r.state.job.phase, "offer", "stop to load it");
r = run(r.state, 1, () => ({ player: { x: pier.x + 2, z: pier.z, floorY: 0, driving: true, speed: 1 } }));
assert.deepEqual(r.events.map((e) => e.type), ["start"]);
assert.equal(jobTarget(r.state.job).x, DROP.x);
r = run(r.state, 1, () => ({ player: { x: 200, z: 22.8, driving: true, speed: 20 }, impact: KNOCK + 1 }));
assert.deepEqual(r.events.map((e) => [e.type, e.knocks]), [["knock", 1]]);
r = run(r.state, 1, () => ({ player: { x: 200, z: 22.8, driving: true, speed: 20 }, impact: KNOCK - 1 }));
assert.equal(r.events.length, 0, "a scrape isn't a knock");
const delivered = run(r.state, 1, () => ({ player: { x: DROP.x, z: DROP.z + 1, driving: true, speed: 0.5 } }));
const ev = delivered.events.find((e) => e.type === "done");
assert.equal(ev.reward, rushPay(ev.time, pier.par, 1));
assert.equal(rushPay(30, 50, 0), 40);
assert.equal(rushPay(10, 50, 0), 45, "the bonus tops out at $25");
assert.equal(rushPay(60, 50, 0), 10, "late still pays a little");
assert.equal(rushPay(60, 50, 3), 5, "never less than $5");
// Three knocks smash the records.
r = run(h, 1, () => ({ player: { x: pier.x, z: pier.z, driving: true, speed: 0 } }));
for (let k = 0; k < SMASH; k++) r = run(r.state, 1, () => ({ player: { x: 200, z: 22.8, driving: true, speed: 20 }, impact: 10 }));
assert.equal(r.state.job, null);
assert.equal(r.events.at(-1).why, "smashed");
// Too slow: Sid sends someone else.
r = run(h, 1, () => ({ player: { x: pier.x, z: pier.z, driving: true, speed: 0 } }));
r = run(r.state, Math.round(pier.par * 2 * 30) + 5, () => ({ player: { x: 200, z: 22.8, driving: true, speed: 20 } }));
assert.equal(r.events.at(-1).type, "fail");
assert.ok(makeJob(createHappenings(3), "rush").id);

console.log(`happenings: ${OWNERS.length} lost dogs with ${OWNERS.reduce((n, o) => n + o.hides.length, 0)} hiding places, ${SCOOPS.length} scoops with a clear shot, ${RUSHES.length} rush deliveries with fair par times; schedule, follow, framing, pay and failure`);
