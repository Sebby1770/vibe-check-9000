/* Street Happenings: small jobs that turn up around the city through the night, one at a time, each with a pin on
   the map and a clock.
   - LOST DOG: someone's dog has slipped her lead. Meet the owner, search the circle on the map (listen for the
     barking), and walk the dog home. She follows you on foot and waits where you left her if you drive off.
   - THE SCOOP: the Gazette's night desk phones a tip. Get there and photograph it (C) before the other papers do:
     the closer and more central, the more they pay.
   - RUSH DELIVERY: Sid needs a crate of records at the club's back door before his next set. Stop at the pickup
     in any car to load it, then beat the par time; every hard knock costs you, and three smash the records.
   - LOST TOURISTS: a visiting couple can't find Times Square (or Belmont Park, or the pier). Walk them there. They
     follow your own footsteps (a breadcrumb trail, so never through a wall), slower than you walk; leave them too
     far behind for too long and they ask a policeman instead.
   - STOP, THIEF!: a pickpocket snatches a purse near you and runs for it along the streets. Run him down on foot
     (he starts fast and tires); let him get 75 m clear for eight seconds and he's gone.
   Done jobs in a row put you ON A ROLL: $5 more for each one before (up to $15), lost on the first miss.
   Pure: happenings-world.js draws the dog, the owner, the scenes and the crate; main.js runs the rest. */
import { roadGraph, route } from "./heat.js";

export const FIRST_WAIT = 40, NEXT_WAIT = [75, 120], OFFER_TIME = 150, SCOOP_TIME = 180, DOG_TIME = 240;
export const DOG_PAY = 30, SCOOP_PAY = 25, SCOOP_BONUS = 15, RUSH_PAY = 20, RUSH_BONUS = 25, RUSH_LATE = 10, KNOCK_COST = 5;
export const MEET_RANGE = 3, FIND_RANGE = 2.4, HOME_RANGE = 3.2, LOAD_RANGE = 6, DROP_RANGE = 7, STOP_SPEED = 4;
export const KNOCK = 6, SMASH = 3, SHOT_RANGE = 45, SEARCH_RADIUS = 20, DOG_SNAP = 16;
export const TOURIST_PAY = 20, TOURIST_TIP = 15, THIEF_PAY = 25, STREAK_STEP = 5, STREAK_MAX = 15;
export const WALK = 2.9, TRAIL_STEP = 0.6, LAG_WARN = 14, LAG_FAIL = 40, LAG_TIME = 10, ARRIVE = 9, REJOIN = 6;
export const THIEF_FAST = 5.0, THIEF_SLOW = 4.2, THIEF_TIRE = 10, COLLAR = 1.9, THIEF_ESCAPE = 75, THIEF_ESCAPE_TIME = 8, THIEF_TIME = 100;
export const KINDS = ["dog", "scoop", "rush", "tourists", "thief"];
export const KIND_NAME = { dog: "LOST DOG", scoop: "THE SCOOP", rush: "RUSH DELIVERY", tourists: "LOST TOURISTS", thief: "STOP, THIEF!" };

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

// Landmarks visitors ask for (each spot is out in the open, off the asphalt), and the visitors.
export const LANDMARKS = [
  { id: "times", name: "Times Square", x: -241.3, z: 41.9 },
  { id: "mercer", name: "Mercer Garden", x: 69, z: 2 },
  { id: "hawthorne", name: "Hawthorne Park", x: 132, z: 2 },
  { id: "belmont", name: "Belmont Park", x: 60, z: 212 },
  { id: "pier", name: "the end of Pier 47 Road", x: 332, z: 28.6 },
];
export const TOURISTS = [
  { id: "hendersons", who: "The Hendersons", from: "Dayton, Ohio", x: 42, z: 28.5, where: "47th Street", to: ["times", "belmont", "pier"] },
  { id: "kowalskis", who: "The Kowalskis", from: "Chicago", x: 150, z: 101.6, where: "49th Street", to: ["mercer", "hawthorne", "belmont", "pier"] },
  { id: "pruitts", who: "The Pruitts", from: "Atlanta", x: -133, z: 28.5, where: "47th Street", to: ["mercer", "hawthorne"] },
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
  return { seed: seed >>> 0, n: 0, wait: FIRST_WAIT, order, job: null, done: 0, streak: 0 };
}

// --- The thief's streets: a junction a little way from you to snatch at, and somewhere far away to run to.
/** Where he strikes: on your own street (the stretch of road nearest you), about 28 m along it, ahead of you if
    there's room that way. */
export const SNATCH_AHEAD = 28;
export function thiefStart(player) {
  const { nodes, edges } = roadGraph();
  let best = null, bd = Infinity, bt = 0;
  for (const [i, out] of edges) for (const j of out.keys()) {
    if (j < i) continue;
    const [ax, az] = nodes[i], [bx, bz] = nodes[j], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((player.x - ax) * dx + (player.z - az) * dz) / l2));
    const d = Math.hypot(player.x - ax - t * dx, player.z - az - t * dz);
    if (d < bd) { bd = d; best = [nodes[i], nodes[j]]; bt = t; }
  }
  if (!best) return null;
  const [[ax, az], [bx, bz]] = best, len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len;
  const h = player.heading || { x: 1, z: 0 }, at = bt * len, dir = h.x * ux + h.z * uz >= 0 ? 1 : -1;
  const roomAhead = dir > 0 ? len - at : at, along = roomAhead >= SNATCH_AHEAD ? at + dir * SNATCH_AHEAD : len - at >= at ? Math.min(len, at + SNATCH_AHEAD) : Math.max(0, at - SNATCH_AHEAD);
  return { x: ax + ux * along, z: az + uz * along };
}
/** A run for it: the streets to a junction 160–320 m off, the one most directly away from you. */
export function fleePath(from, player) {
  const { nodes } = roadGraph();
  let ax = from.x - player.x, az = from.z - player.z;
  const al = Math.hypot(ax, az) || 1;
  ax /= al; az /= al;
  let best = null, score = -Infinity;
  for (const [x, z] of nodes) {
    const d = Math.hypot(x - player.x, z - player.z);
    if (d < 160 || d > 320) continue;
    const s = ((x - player.x) * ax + (z - player.z) * az) / d;
    if (s > score) { score = s; best = [x, z]; }
  }
  return best ? route(from.x, from.z, best[0], best[1]) : [];
}
const thiefPos = (job) => job.thief;

// --- Visitors on your trail: positions along the breadcrumbs you've walked (trail), by distance (s) along them.
function trailLen(trail) { return trail.cum[trail.cum.length - 1]; }
function trailAt(trail, s, player) {
  const { pts, cum } = trail, end = trailLen(trail);
  if (s >= end) { const [lx, lz] = pts[pts.length - 1], d = Math.hypot(player.x - lx, player.z - lz), k = d > 0 ? Math.min(1, (s - end) / d) : 0; return [lx + (player.x - lx) * k, lz + (player.z - lz) * k]; }
  let i = 1;
  while (i < cum.length && cum[i] < s) i++;
  const a = pts[i - 1], b = pts[i], seg = cum[i] - cum[i - 1] || 1, k = (s - cum[i - 1]) / seg;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
function freshTrail(points) {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { pts: points, cum };
}
export const touristsOf = (job) => TOURISTS.find((t) => t.id === job.id);
export const landmarkOf = (job) => LANDMARKS.find((l) => l.id === job.to);

/** The job for the n-th happening of the night (or a given kind and place, for the inspector). player is needed
    for the thief, who strikes near you. */
export function makeJob(state, kind = state.order[state.n % state.order.length], placeId = null, player = null) {
  const r = rng(state.seed + 7919 * (state.n + 1));
  if (kind === "tourists") {
    // placeId "who" or "who:landmark" (the inspector can pick where they're going).
    const [who, forced] = String(placeId || "").split(":");
    const v = TOURISTS.find((p) => p.id === who) || pick(TOURISTS, r), to = LANDMARKS.some((l) => l.id === forced) ? forced : pick(v.to, r), l = LANDMARKS.find((q) => q.id === to);
    const par = Math.round(Math.hypot(l.x - v.x, l.z - v.z) * 1.25 / WALK + 20);
    return { kind, id: v.id, to, phase: "offer", t: 0, limit: OFFER_TIME, par, lag: 0, lagT: 0, warned: false, waiting: false, trail: null,
      group: [{ s: 0, x: v.x, z: v.z, yaw: 0, v: 0 }, { s: 0, x: v.x + 0.8, z: v.z, yaw: 0, v: 0 }] };
  }
  if (kind === "thief") {
    const p = player || { x: 0, z: 22.8 }, at = thiefStart(p) || { x: p.x + 30, z: p.z };
    return { kind, id: "thief", phase: "live", t: 0, limit: THIEF_TIME, far: 0, victim: { x: at.x, z: at.z }, thief: { x: at.x, z: at.z, yaw: 0, v: THIEF_FAST, path: fleePath(at, p) } };
  }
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
  if (job.kind === "tourists") {
    const v = touristsOf(job), l = landmarkOf(job), lead = job.group[0];
    if (job.phase === "offer") return { x: v.x, z: v.z, name: `${v.who} · ${v.where}` };
    if (job.waiting) return { x: lead.x, z: lead.z, name: `${v.who} (waiting)` };
    return { x: l.x, z: l.z, name: `${l.name} with ${v.who}` };
  }
  if (job.kind === "thief") return { x: job.thief.x, z: job.thief.z, name: "The thief" };
  const p = rushOf(job);
  return job.phase === "offer" ? { x: p.x, z: p.z, name: `Sid's crate · ${p.name}` } : { x: DROP.x, z: DROP.z, name: `Sid's crate → ${DROP.name}` };
}

/** Map pins: a marker at the target, and the search circle while a dog is still lost. */
export function jobPins(job) {
  const t = jobTarget(job);
  if (!t) return [];
  const pins = [];
  if (job.kind === "dog" && job.phase === "live" && !job.dog.with && !job.dog.waiting) pins.push({ kind: "jobzone", x: job.zone.x, z: job.zone.z, r: job.zone.r, name: ownerOf(job).dog.toUpperCase() + "?" });
  else pins.push({ kind: "job", x: t.x, z: t.z, name: job.kind === "thief" ? "THIEF" : KIND_NAME[job.kind] });
  return pins;
}

const clockText = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
/** The line under the job bar's title, and how long is left. streak: done jobs in a row (shown when on a roll). */
export function jobLine(job, streak = 0) {
  if (!job) return null;
  const line = jobLineBare(job);
  return streak > 0 ? { ...line, title: `${line.title} · ON A ROLL ×${streak + 1}` } : line;
}
function jobLineBare(job) {
  const left = clockText(job.limit - job.t);
  if (job.kind === "tourists") {
    const v = touristsOf(job), l = landmarkOf(job), title = `${KIND_NAME.tourists} · ${v.who.toUpperCase()}`;
    if (job.phase === "offer") return { title, line: `${v.who}, from ${v.from}, are lost on ${v.where}. Go and ask them, on foot.`, left };
    if (job.waiting) return { title, line: `${v.who} are waiting where you left them. Come back for them on foot.`, left };
    if (job.warned) return { title, line: `Wait up! ${v.who} are falling behind. They can't walk as fast as you.`, left };
    return { title, line: `${v.who} want ${l.name}. Walk them there, not too fast.`, left };
  }
  if (job.kind === "thief") return { title: KIND_NAME.thief, line: job.t < THIEF_TIRE ? "He's got a lady's purse and he's quick. Run him down (Shift to sprint)." : "He's tiring. Keep after him and grab him.", left };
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

export const streakBonus = (streak) => Math.min(STREAK_MAX, STREAK_STEP * Math.max(0, streak));
function finish(state, events, ev) {
  const ok = ev.type === "done", streak = state.streak || 0;
  if (ok && streak > 0) { ev.bonus = streakBonus(streak); ev.reward += ev.bonus; }
  events.push(ev);
  const r = rng(state.seed + 104729 * (state.n + 1));
  return { ...state, job: null, n: state.n + 1, done: state.done + (ok ? 1 : 0), streak: ok ? streak + 1 : 0, wait: NEXT_WAIT[0] + r() * (NEXT_WAIT[1] - NEXT_WAIT[0]) };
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
    const onStreet = !player.driving && Math.abs(player.floorY || 0) < 0.6 && player.outdoors !== false;
    if (s.order[s.n % s.order.length] === "thief" && !onStreet) s = { ...s, n: s.n + 1 }; // he'll try another night
    const job = makeJob(s, undefined, null, player);
    events.push({ type: "offer", job });
    return { state: { ...s, wait: 0, job }, events };
  }
  let job = { ...s.job, t: s.job.t + dt };
  const onFoot = !player.driving && Math.abs(player.floorY || 0) < 0.6;
  if (job.kind === "tourists") {
    const v = touristsOf(job), l = landmarkOf(job);
    if (job.phase === "offer") {
      if (onFoot && Math.hypot(player.x - v.x, player.z - v.z) < MEET_RANGE) {
        job = { ...job, phase: "live", t: 0, limit: job.par * 2 + 60, trail: freshTrail([[v.x, v.z], [player.x, player.z]]) };
        events.push({ type: "start", job });
      }
    } else {
      let { trail, group, waiting, warned, lagT } = job;
      const lead0 = group[0];
      if (!onFoot && !waiting) { waiting = true; events.push({ type: "wait", job, why: player.driving ? "car" : "stairs" }); }
      else if (waiting && onFoot && Math.hypot(player.x - lead0.x, player.z - lead0.z) < REJOIN) {
        // Back for them: the trail starts again from where they stand.
        waiting = false;
        trail = freshTrail([[group[1].x, group[1].z], [lead0.x, lead0.z], [player.x, player.z]]);
        group = [{ ...lead0, s: trail.cum[1] }, { ...group[1], s: 0 }];
        events.push({ type: "rejoin", job });
      }
      if (!waiting) {
        // Lay a breadcrumb every 0.6 m; the visitors walk along them, the second a pace behind the first.
        const last = trail.pts[trail.pts.length - 1];
        if (Math.hypot(player.x - last[0], player.z - last[1]) >= TRAIL_STEP) {
          trail = { pts: [...trail.pts, [player.x, player.z]], cum: [...trail.cum, trailLen(trail) + Math.hypot(player.x - last[0], player.z - last[1])] };
        }
        const end = trailLen(trail), lastPt = trail.pts[trail.pts.length - 1], total = end + Math.hypot(player.x - lastPt[0], player.z - lastPt[1]);
        const step = (f, target) => {
          const s1 = Math.max(f.s, Math.min(target, f.s + WALK * dt)), [x, z] = trailAt(trail, s1, player);
          const moved = Math.hypot(x - f.x, z - f.z);
          return { s: s1, x, z, v: moved / dt, yaw: moved > 0.001 ? Math.atan2(z - f.z, x - f.x) : f.yaw };
        };
        const lead = step(group[0], total - 1.8), second = step(group[1], lead.s - 1.2);
        group = [lead, second];
        const lag = total - lead.s;
        if (lag > LAG_WARN && !warned) { warned = true; events.push({ type: "lag", job }); }
        else if (lag < LAG_WARN * 0.6) warned = false;
        lagT = lag > LAG_FAIL ? lagT + dt : 0;
        job = { ...job, trail, group, waiting, warned, lagT, lag };
        if (lagT >= LAG_TIME) return { state: finish(s, events, { type: "fail", kind: "tourists", job, why: "lost" }), events };
        if (Math.hypot(lead.x - l.x, lead.z - l.z) < ARRIVE) {
          const tip = job.t <= job.par ? TOURIST_TIP : job.t <= job.par * 1.5 ? Math.round(TOURIST_TIP / 2) : 0;
          return { state: finish(s, events, { type: "done", kind: "tourists", job, tip, reward: TOURIST_PAY + tip }), events };
        }
      } else job = { ...job, trail, group, waiting, warned, lagT };
    }
  } else if (job.kind === "thief") {
    // He runs the streets; when he reaches the end of his run he picks another, away from you.
    let th = { ...job.thief };
    th.v = job.t < THIEF_TIRE ? THIEF_FAST : THIEF_SLOW;
    let budget = th.v * dt;
    while (budget > 0) {
      if (!th.path.length) { th.path = fleePath(th, player); if (!th.path.length) break; }
      const [tx, tz] = th.path[0], d = Math.hypot(tx - th.x, tz - th.z);
      if (d <= budget) { th.x = tx; th.z = tz; th.path = th.path.slice(1); budget -= d; continue; }
      th.yaw = Math.atan2(tz - th.z, tx - th.x);
      th.x += ((tx - th.x) / d) * budget;
      th.z += ((tz - th.z) / d) * budget;
      budget = 0;
    }
    const gap = Math.hypot(player.x - th.x, player.z - th.z);
    const far = gap > THIEF_ESCAPE ? job.far + dt : 0;
    job = { ...job, thief: th, far, gap };
    if (onFoot && gap < COLLAR) return { state: finish(s, events, { type: "done", kind: "thief", job, reward: THIEF_PAY }), events };
    if (far >= THIEF_ESCAPE_TIME) return { state: finish(s, events, { type: "fail", kind: "thief", job, why: "escaped" }), events };
  } else if (job.kind === "dog") {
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

/** Forces the next happening (the inspector, and tests): kind and place (and where you are, for the thief). */
export function offerNow(state, kind, placeId = null, player = null) {
  const job = makeJob(state, kind, placeId, player);
  return { state: { ...state, wait: 0, job }, events: [{ type: "offer", job }] };
}
