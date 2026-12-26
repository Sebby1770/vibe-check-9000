// Coordinates and distances are in metres. Yaw zero points towards -Z.
export const seaLevel = -1.4;
export const mouth = { x: 538, z: 25, yaw: Math.PI * 0.48 };
export const bounds = [383, 677, -200, 137];
// Keep clear of the continuous timber frame under Riptide, the two
// piers, ship hull, bridge footings and the southern anchorage.
export const obstructions = [
    [380, 525, 7, 40],
    [395, 496, -93, 8],
    [495, 584, -144, 1],
    [389, 521, 44, 65],
    [633, 655, -207, -191],
    ...[-113, 67].map((z) => [632, 656, z - 6.6, z + 6.6]),
    ...[-178, -146, 100, 133].flatMap((z) => [639, 649].map((x) => [x - 2.4, x + 2.4, z - 3.5, z + 3.5])),
];
export const paintNames = ["Lagoon", "Sunburst", "Midnight"];
export const flags = [
    [564, 24, "Departure"],
    [663, 24, "East span"],
    [616, -128, "The narrows"],
    [463, -175, "Crown Quay"],
    [408, 112, "The shipyards"],
    [579, 105, "North light"],
];
export const courses = [
    {
        name: "Channel Dash",
        gold: 21,
        points: [
            [571, 24],
            [619, 21],
            [661, 13],
            [664, -34],
            [633, -59],
            [606, -92],
            [602, -140],
            [580, -172],
            [523, -177],
        ],
    },
    {
        name: "Pier Slalom",
        gold: 38,
        points: [
            [571, 24],
            [605, 37],
            [612, 79],
            [563, 98],
            [516, 82],
            [452, 109],
            [406, 91],
            [408, 125],
            [511, 123],
            [589, 112],
            [602, 68],
            [569, 50],
            [537, 28],
        ],
    },
    {
        name: "Bridge Cup",
        gold: 58,
        points: [
            [571, 24],
            [608, 17],
            [637, -16],
            [662, -55],
            [620, -84],
            [611, -131],
            [574, -174],
            [492, -164],
            [416, -180],
            [428, -126],
            [506, -165],
            [594, -167],
            [609, -109],
            [598, -59],
            [626, -16],
            [660, 17],
            [607, 52],
            [579, 88],
            [532, 91],
        ],
    },
];
// Gentle curves through open water. Only free cruise displays and awards stamps.
export const tour = [
    [538, 25],
    [580, 22],
    [603, 13],
    [611, -26],
    [610, -93],
    [598, -149],
    [565, -167],
    [478, -170],
    [422, -160],
    [453, -130],
    [506, -166],
    [552, -169],
    [604, -148],
    [616, -88],
    [654, -42],
    [664, 12],
    [618, 46],
    [590, 92],
    [528, 108],
    [445, 96],
    [414, 112],
    [501, 121],
    [594, 100],
    [597, 54],
    [565, 29],
    [538, 25],
];
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function timeLabel(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return "—";
    const cs = Math.round(seconds * 100);
    return (
        Math.floor(cs / 6000) +
        ":" +
        String(Math.floor(cs / 100) % 60).padStart(2, "0") +
        "." +
        String(cs % 100).padStart(2, "0")
    );
}
export function normalizeHarbor(raw) {
    const best = courses.map((c, i) => {
        const ms = raw?.best?.[i];
        return Number.isInteger(ms) && ms >= 5000 && ms <= 3600000 ? ms : 0;
    });
    const stamps = flags.map((_, i) => raw?.stamps?.[i] === true);
    const available = [true, best.some(Boolean), stamps.every(Boolean)];
    const paint = Number.isInteger(raw?.paint) && available[raw.paint] ? raw.paint : 0;
    return { stamps, best, paint };
}
export function awardHarbor(previous, type, i, seconds = 0) {
    const state = normalizeHarbor(previous);
    if (!Number.isInteger(i) || i < 0) return { state, tickets: 0 };
    if (type === "stamp" && i < flags.length && !state.stamps[i]) {
        state.stamps[i] = true;
        return { state, tickets: state.stamps.every(Boolean) ? 15 : 3 };
    }
    if (type === "finish" && i < courses.length && Number.isFinite(seconds) && seconds >= 5 && seconds <= 3600) {
        const old = state.best[i],
            ms = Math.round(seconds * 1000);
        const record = !old || ms < old;
        if (record) state.best[i] = ms;
        const gold = ms <= courses[i].gold * 1000;
        return { state, record, gold, tickets: (!old ? 12 : record ? 6 : 3) + (gold ? 3 : 0) };
    }
    return { state, tickets: 0 };
}

export function newLaunch() {
    return { ...mouth, speed: 0, steer: 0, drift: 0 };
}
export function clear(x, z, r = 3.25) {
    return (
        x >= bounds[0] + r &&
        x <= bounds[1] - r &&
        z >= bounds[2] + r &&
        z <= bounds[3] - r &&
        !obstructions.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r)
    );
}
// Limit the chase arm at a wall instead of letting it pass into a warehouse.
export function safeArm(p, dx, dz) {
    let arm = 0;
    for (let i = 1; i <= 18; i++) {
        if (!clear(p.x + (dx * i) / 18, p.z + (dz * i) / 18, 0.94)) break;
        arm = i / 18;
    }
    return arm;
}
export function drive(s, dt, throttle, turn) {
    const previous = s.speed;
    const power = clamp(throttle, -1, 1);
    s.steer += (clamp(turn, -1, 1) - s.steer) * (1 - Math.exp(-9 * dt));
    const accel = power * s.speed < 0 ? 15 : power < 0 ? 5 : 10;
    s.speed = clamp(s.speed + power * accel * dt, -6, 23);
    s.speed *= Math.exp(-dt * (0.112 + 0.011 * Math.abs(s.speed) + 0.145 * Math.abs(s.steer)));
    if (!power) s.speed = Math.sign(s.speed) * Math.max(0, Math.abs(s.speed) - dt * 1.65);
    const yawRate = s.steer * (0.78 + 0.66 * Math.min(1, Math.abs(s.speed) / 7)) * (s.speed < -0.4 ? -1 : 1);
    s.yaw = delta(s.yaw + yawRate * dt);
    s.drift += (yawRate * s.speed * 0.115 - s.drift) * (1 - Math.exp(-6 * dt));
    const x = s.x + (Math.sin(s.yaw) * s.speed - Math.cos(s.yaw) * s.drift) * dt;
    const z = s.z - (Math.cos(s.yaw) * s.speed + Math.sin(s.yaw) * s.drift) * dt;
    if (clear(x, z)) {
        s.x = x;
        s.z = z;
        return false;
    }
    if (clear(x, s.z)) s.x = x;
    if (clear(s.x, z)) s.z = z;
    s.speed *= 0.38;
    s.drift = 0;
    return Math.abs(previous) > 5;
}
export function range(p, target) {
    return Math.hypot(target[0] - p.x, target[1] - p.z);
}
export function bearing(p, target) {
    return delta(Math.atan2(target[0] - p.x, p.z - target[1]) - p.yaw);
}
export function makeRace(index) {
    return { index, next: 0, elapsed: 0, done: false, started: false };
}
export function raceTick(race, boat, power, dt) {
    if (race.done || (!race.started && !power)) return false;
    race.started = true;
    race.elapsed += dt;
    const path = courses[race.index].points;
    if (range(boat, path[race.next]) > 10.2) return false;
    race.done = ++race.next === path.length;
    return true;
}
