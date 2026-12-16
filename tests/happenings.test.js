import assert from "node:assert/strict";
import {
  OWNERS, SCOOPS, RUSHES, DROP, KINDS, FIRST_WAIT, OFFER_TIME, SCOOP_TIME, DOG_TIME, DOG_PAY, KNOCK, SMASH, SHOT_RANGE,
  createHappenings, stepHappenings, offerNow, makeJob, jobTarget, jobPins, jobLine, stepDog, frameSubject, scoopPay, rushPay, shootScoop,
  TOURISTS, LANDMARKS, TOURIST_PAY, TOURIST_TIP, LAG_FAIL, LAG_TIME, THIEF_PAY, THIEF_ESCAPE, THIEF_ESCAPE_TIME, COLLAR, streakBonus, fleePath, thiefStart,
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
for (let i = 0; i < KINDS.length; i++) { s2 = { ...s2, wait: 0 }; const rr = stepHappenings(s2, { dt: 0.1, ...idle }); kinds.push(rr.state.job.kind); s2 = { ...rr.state, job: null, n: rr.state.n + 1 }; }
assert.deepEqual([...kinds].sort(), [...KINDS].sort(), `${KINDS.length} offers, one of each`);
// The thief only strikes when you're out on the street on foot; otherwise the next kind comes instead.
{
  let st = createHappenings(99);
  st = { ...st, wait: 0, n: st.order.indexOf("thief") };
  const inCar = stepHappenings(st, { dt: 0.1, player: { x: 0, z: 22.8, floorY: 0, driving: true } });
  assert.notEqual(inCar.state.job.kind, "thief", "not while you're driving");
  const indoors = stepHappenings(st, { dt: 0.1, player: { x: 0, z: 0, floorY: 0, outdoors: false } });
  assert.notEqual(indoors.state.job.kind, "thief", "not while you're inside");
  const street = stepHappenings(st, { dt: 0.1, player: { x: 0, z: 22.8, floorY: 0, outdoors: true } });
  assert.equal(street.state.job.kind, "thief");
}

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
assert.equal(makeJob(createHappenings(3), "tourists", "hendersons:mercer").to, "mercer", "the inspector can choose where they're going");

// --- Lost tourists: the visitors and their landmarks stand on the pavement, a fair walk apart.
for (const l of LANDMARKS) assert.ok(pavement(l.x, l.z), `${l.name} at ${l.x},${l.z} is out in the open`);
for (const v of TOURISTS) {
  assert.ok(pavement(v.x, v.z), `${v.who} stand on the pavement at ${v.x},${v.z}`);
  for (const id of v.to) {
    const l = LANDMARKS.find((q) => q.id === id), len = routeLength(v.x, v.z, l.x, l.z);
    assert.ok(len > 100 && len < 360, `${v.who} to ${l.name}: ${len.toFixed(0)} m by the streets`);
  }
}
// Ask them, then walk them there: they follow your footsteps, a little behind.
const hen = TOURISTS[0];
h = offerNow(createHappenings(5), "tourists", "hendersons").state;
assert.equal(jobTarget(h.job).x, hen.x);
assert.match(jobLine(h.job).line, /The Hendersons, from Dayton, Ohio, are lost on 47th Street/);
r = run(h, 2, () => ({ player: { x: hen.x + 1, z: hen.z, floorY: 0, driving: true } }));
assert.equal(r.state.job.phase, "offer", "you ask them on foot");
r = run(r.state, 2, () => ({ player: { x: hen.x + 1, z: hen.z, floorY: 0 } }));
assert.deepEqual(r.events.map((e) => e.type), ["start"]);
const dest = LANDMARKS.find((l) => l.id === r.state.job.to);
assert.equal(jobTarget(r.state.job).name, `${dest.name} with The Hendersons`);
// An L-shaped walk (east 20 m, then 20 m up): the visitors take the corner too, never cutting it.
const path = (k) => (k <= 20 ? [hen.x + 1 + k, hen.z] : [hen.x + 21, hen.z + (k - 20)]);
let cut = 0, k = 0, at = path(0);
r = run(r.state, 520, () => { k = Math.min(40, k + 2.6 / 30); at = path(k); return { player: { x: at[0], z: at[1], floorY: 0 } }; });
for (const f of r.state.job.group) if (f.x > hen.x + 2 && f.x < hen.x + 20 && f.z > hen.z + 1) cut++;
const lead = r.state.job.group[0], [ex, ez] = at;
assert.equal(cut, 0, "they walk round the corner you walked");
assert.ok(Math.hypot(lead.x - ex, lead.z - ez) < 2.5 && Math.hypot(lead.x - ex, lead.z - ez) > 1.2, "and stop a pace behind you");
assert.ok(Math.hypot(r.state.job.group[1].x - lead.x, r.state.job.group[1].z - lead.z) > 0.8, "the second a pace behind the first");
// Walk off at a sprint and they fall behind: a warning, then they give up on you.
let sx = ex;
r = run(r.state, 150, () => { sx += 5.8 / 30; return { player: { x: sx, z: ez, floorY: 0 } }; });
assert.ok(r.events.some((e) => e.type === "lag"), "wait up!");
assert.match(jobLine(r.state.job).line, /Wait up!/);
const gone = run(r.state, Math.round((LAG_TIME + 12) * 30), () => { sx += 5.8 / 30; return { player: { x: sx, z: ez, floorY: 0 } }; });
assert.equal(gone.events.at(-1).type, "fail");
assert.equal(gone.events.at(-1).why, "lost");
// Into a car: they wait (no failing while you're gone); back on foot beside them, they come along again.
let c = run(r.state, 2, () => ({ player: { x: sx, z: ez, floorY: 0, driving: true } }));
assert.deepEqual(c.events.map((e) => e.type), ["wait"]);
c = run(c.state, 30 * 30, () => ({ player: { x: sx + 300, z: ez, floorY: 0, driving: true } }));
assert.equal(c.state.job.kind, "tourists", "they wait patiently while you drive about");
const wl = c.state.job.group[0];
c = run(c.state, 2, () => ({ player: { x: wl.x + 2, z: wl.z, floorY: 0 } }));
assert.deepEqual(c.events.map((e) => e.type), ["rejoin"]);
// Straight to the landmark (teleport-walk) and they arrive with you: paid with a tip for being quick.
{
  let t2 = offerNow(createHappenings(5), "tourists", "hendersons").state;
  t2 = run(t2, 1, () => ({ player: { x: hen.x, z: hen.z + 1, floorY: 0 } })).state;
  const l = LANDMARKS.find((q) => q.id === t2.job.to), done = [];
  let wx = hen.x, wz = hen.z + 1;
  for (let i = 0; i < 30 * 400 && t2.job; i++) {
    const d = Math.hypot(l.x - wx, l.z - wz);
    if (d > 1) { wx += ((l.x - wx) / d) * (2.8 / 30); wz += ((l.z - wz) / d) * (2.8 / 30); }
    const rr = stepHappenings(t2, { dt: 1 / 30, player: { x: wx, z: wz, floorY: 0 } });
    t2 = rr.state; done.push(...rr.events);
  }
  const ev = done.find((e) => e.type === "done");
  assert.ok(ev, "they got there");
  assert.equal(ev.reward, TOURIST_PAY + ev.tip);
  assert.ok(ev.tip === TOURIST_TIP, `a $${ev.tip} tip for walking them straight there`);
}

// --- Stop, thief: he runs the streets away from you, tires, and is collared on foot.
const you = { x: 0, z: 22.8, floorY: 0, outdoors: true, heading: { x: 1, z: 0 } };
let th = offerNow(createHappenings(5), "thief", null, you).state;
assert.equal(th.job.phase, "live");
const g0 = Math.hypot(th.job.thief.x - you.x, th.job.thief.z - you.z);
assert.ok(g0 > 12 && g0 < 46, `he snatches it ${g0.toFixed(0)} m from you`);
assert.ok(th.job.thief.path.length > 0, "and has somewhere to run");
for (const [x, z] of [th.job.thief, ...th.job.thief.path].map((p) => Array.isArray(p) ? p : [p.x, p.z])) assert.ok(onRoad(x, z, 1), `his run stays on the streets (${x.toFixed(0)},${z.toFixed(0)})`);
// Stand still: he gets 75 m clear and is gone.
r = run(th, Math.round(40 * 30), () => ({ player: you }));
assert.equal(r.events.at(-1).type, "fail");
assert.equal(r.events.at(-1).why, "escaped");
// Sprint after him (5.8 m/s): he starts at 5, tires to 4.2, and you collar him.
{
  let p = { ...you }, st = th, evs = [], tmax = 0;
  for (let i = 0; i < 30 * 90 && st.job; i++) {
    const t = st.job.thief, d = Math.hypot(t.x - p.x, t.z - p.z);
    if (d > 0.5) { p = { ...p, x: p.x + ((t.x - p.x) / d) * (5.8 / 30), z: p.z + ((t.z - p.z) / d) * (5.8 / 30) }; }
    const rr = stepHappenings(st, { dt: 1 / 30, player: p });
    st = rr.state; evs.push(...rr.events); tmax = i / 30;
  }
  const ev = evs.find((e) => e.type === "done");
  assert.ok(ev, "collared him");
  assert.equal(ev.reward, THIEF_PAY);
  assert.ok(tmax > 8 && tmax < 60, `in ${tmax.toFixed(0)} s`);
}
// In a car you can keep up, but you have to get out and grab him.
{
  const t = th.job.thief, rr = stepHappenings(th, { dt: 1 / 30, player: { ...you, x: t.x + 1, z: t.z, driving: true } });
  assert.equal(rr.state.job?.kind, "thief", "no collar from behind the wheel");
}
assert.ok(fleePath({ x: 0, z: 22.8 }, { x: 0, z: 30 }).length > 0);
// He strikes on your own street, about 28 m along it and ahead of you (never round the back of a building).
for (const [x, z, hx, expect] of [[-20, 28.5, 1, [8, 22.8]], [-20, 28.5, -1, [-48, 22.8]]]) {
  const st = thiefStart({ x, z, heading: { x: hx, z: 0 } });
  assert.ok(Math.abs(st.x - expect[0]) < 0.5 && Math.abs(st.z - expect[1]) < 0.5, `facing ${hx > 0 ? "east" : "west"} on 47th: he's at ${st.x.toFixed(1)},${st.z.toFixed(1)}`);
}

// --- On a roll: each done job in a row pays $5 more (up to $15); a miss starts you again.
assert.deepEqual([0, 1, 2, 3, 5].map(streakBonus), [0, 5, 10, 15, 15]);
{
  let st = createHappenings(5), pays = [];
  for (let i = 0; i < 4; i++) {
    st = offerNow(st, "scoop", "star").state;
    const rr = shootScoop(st, { inFrame: true, quality: 0 });
    st = rr.state; pays.push(rr.events[0].reward);
  }
  assert.deepEqual(pays, [25, 30, 35, 40], "on a roll");
  assert.equal(st.streak, 4);
  assert.match(jobLine(offerNow(st, "scoop", "fire").state.job, st.streak).title, /ON A ROLL ×5/);
  st = offerNow(st, "scoop", "star").state;
  st = run(st, Math.round(SCOOP_TIME * 30) + 5, () => idle).state;
  assert.equal(st.streak, 0, "a miss ends the run");
}

console.log(`happenings: ${OWNERS.length} lost dogs with ${OWNERS.reduce((n, o) => n + o.hides.length, 0)} hiding places, ${SCOOPS.length} scoops with a clear shot, ${RUSHES.length} rush deliveries with fair par times, ${TOURISTS.length} lost tourists and ${LANDMARKS.length} landmarks, a thief on the streets; schedule, follow, trails, framing, pay, streaks and failure`);
