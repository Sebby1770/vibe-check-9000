/* Street Happenings: small jobs that turn up around the city through the night, one at a time, each with a pin on
   the map and a clock.
   - LOST DOG: someone's dog has slipped her lead. Meet the owner, search the circle on the map (listen for the
     barking), and walk the dog home. She follows you on foot and waits where you left her if you drive off.
   - THE SCOOP: the Gazette's night desk phones a tip. Get there and photograph it (C) before the other papers do:
     the closer and more central, the more they pay.
   - RUSH DELIVERY: Sid needs a crate of records at the club's back door before his next set. Stop at the pickup
     in any car to load it, then beat the par time; every hard knock costs you, and three smash the records.
   Pure: happenings-world.js draws the dog, the owner, the scenes and the crate; main.js runs the rest. */

export const FIRST_WAIT = 40, NEXT_WAIT = [75, 120], OFFER_TIME = 150, SCOOP_TIME = 180, DOG_TIME = 240;
export const DOG_PAY = 30, SCOOP_PAY = 25, SCOOP_BONUS = 15, RUSH_PAY = 20, RUSH_BONUS = 25, RUSH_LATE = 10, KNOCK_COST = 5;
export const MEET_RANGE = 3, FIND_RANGE = 2.4, HOME_RANGE = 3.2, LOAD_RANGE = 6, DROP_RANGE = 7, STOP_SPEED = 4;
export const KNOCK = 6, SMASH = 3, SHOT_RANGE = 45, SEARCH_RADIUS = 20, DOG_SNAP = 16;
export const KINDS = ["dog", "scoop", "rush"];
export const KIND_NAME = { dog: "LOST DOG", scoop: "THE SCOOP", rush: "RUSH DELIVERY" };

// Owners stand on a stoop; each dog hides somewhere 35–70 m off, round a corner. Every spot is outdoors, clear of
// walls and off the asphalt (tests/happenings.test.js).
export const OWNERS = [
  { id: "kaplan", owner: "Mrs. Kaplan", dog: "Biscuit", x: -92.4, z: 117, where: "West Avenue", hides: [[-61, 143.9], [-115, 90.4], [-92.4, 69], [-37, 143.9]] },
  { id: "okafor", owner: "Mr. Okafor", dog: "Duchess", x: 126, z: 90.4, where: "49th Street", hides: [[162, 90.4], [180.4, 63], [78, 101.6], [96, 28.5]] },
  { id: "delgado", owner: "Mrs. Delgado", dog: "Pepper", x: -271, z: 90.4, where: "49th Street", hides: [[-307, 143.9], [-229, 143.9], [-319, 101.6], [-223, 90.4]] },
];

// What the Gazette wants photographed: the subject point (aim) and where its pieces stand (world draws them).
export const SCOOPS = [
  { id: "fire", title: "FIRE ENGINES ON 45TH STREET", line: "Smoke over the Garment District.", x: -40, z: -114.2, aim: { x: -40, y: 2.2, z: -116 }, where: "45th Street" },
  { id: "star", title: "A FILM STAR AT THE ASTORIA", line: "Flashbulbs on the red carpet.", x: 27.6, z: 15.8, aim: { x: 27.6, y: 1.5, z: 15.8 }, where: "the Astoria" },
  { id: "piano", title: "A PIANO ON 50TH STREET", line: "The rope gave out on the fourth floor.", x: -31, z: 142.6, aim: { x: -31, y: 0.9, z: 142.6 }, where: "50th Street" },
];

// Sid's crates: pick up on the street, deliver to the club's back door in Arcade Passage.
export const DROP = { x: 0, z: -28, name: "the club's back door", where: "Arcade Passage" };
export const RUSHES = [
  { id: "pier", x: 360, z: 22.8, name: "the end of Pier 47 Road", par: 50 },
  { id: "garment", x: -180, z: -110, name: "the loading dock on 45th Street", par: 35 },
  { id: "belmont", x: 150, z: 200, name: "Park Drive, by Belmont Park", par: 45 },
];

// --- Seeded choices (the same night always offers the same jobs in the same places).
function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; s ^= s >>> 13; return (s >>> 0) / 4294967296; };
}
const pick = (list, r) => list[Math.floor(r() * list.length) % list.length];

export function createHappenings(seed = 1) {
  const r = rng(seed), order = [...KINDS];
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { seed: seed >>> 0, n: 0, wait: FIRST_WAIT, order, job: null, done: 0 };
}

/** The job for the n-th happening of the night (or a given kind and place, for the inspector). */
export function makeJob(state, kind = state.order[state.n % state.order.length], placeId = null) {
  const r = rng(state.seed + 7919 * (state.n + 1));
  if (kind === "dog") {
    const o = OWNERS.find((p) => p.id === placeId) || pick(OWNERS, r), [hx, hz] = pick(o.hides, r);
    const a = r() * Math.PI * 2, off = r() * (SEARCH_RADIUS - 6);
    return { kind, id: o.id, phase: "offer", t: 0, limit: OFFER_TIME, dog: { x: hx, z: hz, yaw: r() * 6.28, v: 0, with: false }, zone: { x: hx + Math.cos(a) * off, z: hz + Math.sin(a) * off, r: SEARCH_RADIUS } };
  }
  if (kind === "scoop") {
    const s = SCOOPS.find((p) => p.id === placeId) || pick(SCOOPS, r);
    return { kind, id: s.id, phase: "live", t: 0, limit: SCOOP_TIME };
  }
  const p = RUSHES.find((q) => q.id === placeId) || pick(RUSHES, r);
  return { kind: "rush", id: p.id, phase: "offer", t: 0, limit: OFFER_TIME, knocks: 0 };
}

export const ownerOf = (job) => OWNERS.find((o) => o.id === job.id);
export const scoopOf = (job) => SCOOPS.find((s) => s.id === job.id);
export const rushOf = (job) => RUSHES.find((s) => s.id === job.id);

/** Where to go now: {x, z, name}. A lost dog's spot isn't given away: you get the middle of the search circle. */
export function jobTarget(job) {
  if (!job) return null;
  if (job.kind === "dog") {
    const o = ownerOf(job);
    if (job.phase === "offer" || job.dog.with) return { x: o.x, z: o.z, name: job.phase === "offer" ? `${o.owner} · ${o.where}` : `${o.dog} home to ${o.owner}` };
    if (job.dog.waiting) return { x: job.dog.x, z: job.dog.z, name: `${o.dog} (waiting)` };
    return { x: job.zone.x, z: job.zone.z, name: `Search for ${o.dog}` };
  }
  if (job.kind === "scoop") { const s = scoopOf(job); return { x: s.x, z: s.z, name: `The scoop · ${s.where}` }; }
  const p = rushOf(job);
  return job.phase === "offer" ? { x: p.x, z: p.z, name: `Sid's crate · ${p.name}` } : { x: DROP.x, z: DROP.z, name: `Sid's crate → ${DROP.name}` };
}

/** Map pins: a marker at the target, and the search circle while a dog is still lost. */
export function jobPins(job) {
  const t = jobTarget(job);
  if (!t) return [];
  const pins = [];
  if (job.kind === "dog" && job.phase === "live" && !job.dog.with && !job.dog.waiting) pins.push({ kind: "jobzone", x: job.zone.x, z: job.zone.z, r: job.zone.r, name: ownerOf(job).dog.toUpperCase() + "?" });
  else pins.push({ kind: "job", x: t.x, z: t.z, name: KIND_NAME[job.kind] });
  return pins;
}

const clockText = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
/** The line under the job bar's title, and how long is left. */
export function jobLine(job) {
  if (!job) return null;
  const left = clockText(job.limit - job.t);
  if (job.kind === "dog") {
    const o = ownerOf(job);
    if (job.phase === "offer") return { title: `${KIND_NAME.dog} · ${o.dog.toUpperCase()}`, line: `${o.owner} is calling for ${o.dog} on ${o.where}. Go and ask her, on foot.`, left };
    if (job.dog.with) return { title: `${KIND_NAME.dog} · ${o.dog.toUpperCase()}`, line: `${o.dog} is with you. Walk her home to ${o.owner}.`, left };
    if (job.dog.waiting) return { title: `${KIND_NAME.dog} · ${o.dog.toUpperCase()}`, line: `${o.dog} is waiting where you left her. Come back for her on foot.`, left };
    return { title: `${KIND_NAME.dog} · ${o.dog.toUpperCase()}`, line: `Search the circle on the map. Listen for barking.`, left };
  }
  if (job.kind === "scoop") { const s = scoopOf(job); return { title: `${KIND_NAME.scoop} · ${s.title}`, line: `${s.line} Get close and photograph it (C).`, left }; }
  const p = rushOf(job);
  if (job.phase === "offer") return { title: `${KIND_NAME.rush} · SID'S CRATE`, line: `Stop at ${p.name} in any car to load it.`, left };
  return { title: `${KIND_NAME.rush} · PAR ${clockText(p.par)}`, line: `${clockText(job.t)} gone. ${job.knocks ? `${job.knocks} ${job.knocks === 1 ? "knock" : "knocks"} so far. ` : ""}Easy on the crate.`, left };
}

// --- The dog: trots after you on foot, a little behind; snaps back round a corner if she's been left far behind.
export function stepDog(dog, { player, dt, collide = null }) {
  const d = Math.hypot(player.x - dog.x, player.z - dog.z);
  if (d > DOG_SNAP) {
    const h = player.heading || { x: 1, z: 0 }, hl = Math.hypot(h.x, h.z) || 1;
    return { ...dog, x: player.x - (h.x / hl) * 1.8, z: player.z - (h.z / hl) * 1.8, v: 0, yaw: Math.atan2(h.z, h.x) };
  }
  const want = d < 1.8 ? 0 : Math.min(6.5, (d - 1.6) * 2.5);
  const v = dog.v + Math.max(-14 * dt, Math.min(9 * dt, want - dog.v));
  if (d < 0.01 || v <= 0.001) return { ...dog, v: Math.max(0, v) };
  const ux = (player.x - dog.x) / d, uz = (player.z - dog.z) / d;
  let nx = dog.x + ux * v * dt, nz = dog.z + uz * v * dt;
  if (collide) { const p = collide({ x: nx, z: nz }, { x: dog.x, z: dog.z }); nx = p.x; nz = p.z; }
  return { ...dog, x: nx, z: nz, v, yaw: Math.atan2(uz, ux) };
}

/** How a photograph frames a subject. cam {x, y, z, forward {x,y,z} (unit), fov (degrees, vertical), aspect}.
    Returns {inFrame, quality 0–1, dist}. blocked: the caller's line-of-sight test said a wall is in the way. */
export function frameSubject(cam, aim, { blocked = false } = {}) {
  const vx = aim.x - cam.x, vy = aim.y - cam.y, vz = aim.z - cam.z, dist = Math.hypot(vx, vy, vz);
  const f = cam.forward, fl = Math.hypot(f.x, f.y, f.z) || 1, fx = f.x / fl, fy = f.y / fl, fz = f.z / fl;
  // Right = forward × up, up' = right × forward.
  let rx = -fz, rz = fx;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl; rz /= rl;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const depth = vx * fx + vy * fy + vz * fz;
  if (depth <= 0.3 || dist > SHOT_RANGE || blocked) return { inFrame: false, quality: 0, dist };
  const tan = Math.tan(((cam.fov || 60) * Math.PI) / 360);
  const nx = (vx * rx + vz * rz) / (depth * tan * (cam.aspect || 16 / 9)), ny = (vx * ux + vy * uy + vz * uz) / (depth * tan);
  const off = Math.max(Math.abs(nx), Math.abs(ny));
  if (off > 0.85) return { inFrame: false, quality: 0, dist };
  const centre = 1 - off / 0.85, near = 1 - Math.max(0, dist - 6) / (SHOT_RANGE - 6);
  return { inFrame: true, quality: Math.max(0, Math.min(1, 0.55 * centre + 0.45 * near)), dist };
}

/** The scoop's pay for a photograph of a given quality. */
export const scoopPay = (quality) => SCOOP_PAY + Math.round(SCOOP_BONUS * Math.max(0, Math.min(1, quality)));

/** Sid's pay for a delivery: under par earns a dollar a second (up to $25), late earns a little; knocks cost. */
export function rushPay(time, par, knocks = 0) {
  const base = time <= par ? RUSH_PAY + Math.min(RUSH_BONUS, Math.floor(par - time)) : RUSH_LATE;
  return Math.max(5, base - KNOCK_COST * knocks);
}

function finish(state, events, ev) {
  events.push(ev);
  const r = rng(state.seed + 104729 * (state.n + 1));
  return { ...state, job: null, n: state.n + 1, done: state.done + (ev.type === "done" ? 1 : 0), wait: NEXT_WAIT[0] + r() * (NEXT_WAIT[1] - NEXT_WAIT[0]) };
}

/** One frame. player {x, z, floorY, driving, speed, heading {x, z}}; busy: a run, Fever or a chase is on (no new
    offers); impact: the hardest crash this frame (m/s); collide: walking collision for the dog.
    Returns {state, events}: offer, start, found, wait, knock, done, fail, expire. */
export function stepHappenings(state, { dt = 0, player, busy = false, impact = 0, collide = null }) {
  const events = [];
  if (!(dt > 0) || !player) return { state, events };
  let s = state;
  if (!s.job) {
    if (busy) return { state: s, events };
    const wait = s.wait - dt;
    if (wait > 0) return { state: { ...s, wait }, events };
    const job = makeJob(s);
    events.push({ type: "offer", job });
    return { state: { ...s, wait: 0, job }, events };
  }
  let job = { ...s.job, t: s.job.t + dt };
  const onFoot = !player.driving && Math.abs(player.floorY || 0) < 0.6;
  if (job.kind === "dog") {
    const o = ownerOf(job), toOwner = Math.hypot(player.x - o.x, player.z - o.z);
    if (job.phase === "offer") {
      if (onFoot && toOwner < MEET_RANGE) { job = { ...job, phase: "live", t: 0, limit: DOG_TIME }; events.push({ type: "start", job }); }
    } else {
      let dog = job.dog;
      const toDog = Math.hypot(player.x - dog.x, player.z - dog.z);
      if (!dog.with && onFoot && toDog < FIND_RANGE) { events.push({ type: dog.found ? "rejoin" : "found", job }); dog = { ...dog, with: true, waiting: false, found: true }; }
      else if (dog.with && !onFoot) { dog = { ...dog, with: false, waiting: true, v: 0 }; events.push({ type: "wait", job, why: player.driving ? "car" : "stairs" }); }
      if (dog.with) dog = stepDog(dog, { player, dt, collide });
      job = { ...job, dog };
      if (dog.with && toOwner < HOME_RANGE) return { state: finish(s, events, { type: "done", kind: "dog", job, reward: DOG_PAY }), events };
    }
  } else if (job.kind === "rush") {
    const p = rushOf(job);
    if (job.phase === "offer") {
      if (player.driving && Math.hypot(player.x - p.x, player.z - p.z) < LOAD_RANGE && Math.abs(player.speed || 0) < STOP_SPEED) {
        job = { ...job, phase: "live", t: 0, limit: p.par * 2, knocks: 0 };
        events.push({ type: "start", job });
      }
    } else {
      if (!player.driving) { /* the crate rides in the car you loaded it into; the clock keeps running */ }
      if (impact >= KNOCK) {
        job = { ...job, knocks: job.knocks + 1 };
        if (job.knocks >= SMASH) return { state: finish(s, events, { type: "fail", kind: "rush", job, why: "smashed" }), events };
        events.push({ type: "knock", job, knocks: job.knocks });
      }
      if (player.driving && Math.hypot(player.x - DROP.x, player.z - DROP.z) < DROP_RANGE && Math.abs(player.speed || 0) < STOP_SPEED) {
        return { state: finish(s, events, { type: "done", kind: "rush", job, time: job.t, par: p.par, reward: rushPay(job.t, p.par, job.knocks) }), events };
      }
    }
  }
  if (job.t >= job.limit) {
    const ev = job.phase === "offer" ? { type: "expire", kind: job.kind, job } : { type: "fail", kind: job.kind, job, why: "time" };
    return { state: finish(s, events, ev), events };
  }
  return { state: { ...s, job }, events };
}

/** A photograph taken while the scoop is on: pays if it frames the subject. frame: frameSubject's result. */
export function shootScoop(state, frame) {
  const job = state.job, events = [];
  if (!job || job.kind !== "scoop" || !frame?.inFrame) return { state, events };
  return { state: finish(state, events, { type: "done", kind: "scoop", job, quality: frame.quality, reward: scoopPay(frame.quality) }), events };
}

/** Forces the next happening (the inspector, and tests): kind and place. */
export function offerNow(state, kind, placeId = null) {
  const job = makeJob(state, kind, placeId);
  return { state: { ...state, wait: 0, job }, events: [{ type: "offer", job }] };
}
