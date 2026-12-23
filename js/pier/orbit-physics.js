// All coordinates are in the 480 × 660 playfield. Capsules give both rails and
// moving flippers round ends, so an edge hit can still save a draining ball.
const STEP = 1 / 240;
export const RADIUS = 9.8;
export const rails = [
    [18, 128, 18, 467],
    [18, 467, 115, 544],
    [319, 544, 416, 467],
    [416, 467, 416, 116],
    [416, 467, 416, 632],
    [462, 122, 462, 625],
    [124, 16, 356, 16],
];
for (const [x, side] of [
    [124, -1],
    [356, 1],
]) {
    const point = (i) => [x + side * 106 * Math.cos((i * Math.PI) / 28), 122 - 106 * Math.sin((i * Math.PI) / 28)];
    for (let i = 0; i < 14; i++) rails.push([...point(i), ...point(i + 1)]);
}
// Slingshot banks just above the inlanes.
export const banks = [
    [71, 396, 137, 502],
    [71, 396, 71, 447],
    [71, 447, 137, 502],
];
for (const [x, y, u, v] of banks.slice()) banks.push([434 - x, y, 434 - u, v]);
export const bumpers = [
    [139, 173],
    [295, 173],
    [217, 265],
];
export const pegs = [
    [93, 293],
    [341, 293],
    [164, 346],
    [270, 346],
    [215, 106],
];
export function newTable() {
    return {
        score: 0,
        number: 1,
        phase: "ready",
        carry: 0,
        delay: 0,
        time: 0,
        slow: 0,
        lit: 0,
        hits: [],
        ball: { x: 439, y: 579, vx: 0, vy: 0 },
        bats: [1, -1].map((s) => ({ x: 217 - s * 102, y: 544, angle: 0.39, side: s, held: false })),
    };
}
export function fire(table) {
    if (table.phase !== "ready") return;
    table.phase = "moving";
    table.time = 0;
    table.ball.vy = -[1060, 1075, 1120][table.number - 1];
}
export function tip(bat) {
    return [bat.x + bat.side * 83 * Math.cos(bat.angle), bat.y + 83 * Math.sin(bat.angle)];
}
function reflect(b, x, y, u, v, r, bounce, kick = 0, spin = 0) {
    const dx = u - x,
        dy = v - y;
    const f = Math.min(1, Math.max(0, ((b.x - x) * dx + (b.y - y) * dy) / (dx * dx + dy * dy || 1)));
    const px = b.x - x - f * dx,
        py = b.y - y - f * dy;
    const d = Math.hypot(px, py);
    const overlap = RADIUS + r - d;
    if (overlap <= 0 || d === 0) return false;
    const nx = px / d,
        ny = py / d;
    b.x += nx * overlap;
    b.y += ny * overlap;
    // Relative to the velocity of the exact point of contact on a rotating bat.
    const vn = (b.vx + spin * dy * f) * nx + (b.vy - spin * dx * f) * ny;
    if (vn >= 0) return false;
    const impulse = -(1 + bounce) * vn + kick;
    b.vx += nx * impulse;
    b.vy += ny * impulse;
    return vn < -15 || kick > 0;
}
function step(t, sound) {
    const b = t.ball;
    for (const hit of t.hits) hit.life -= STEP;
    while (t.hits[0]?.life <= 0) t.hits.shift();
    const motion = t.bats.map((bat) => {
        const delta = Math.max(-STEP * 14, Math.min(STEP * 8, (bat.held ? -0.53 : 0.39) - bat.angle));
        bat.angle += delta;
        return (bat.side * delta) / STEP;
    });
    if (t.phase === "drain") {
        t.delay -= STEP;
        if (t.delay > 0) return;
        if (t.number === 3) {
            t.phase = "over";
            return;
        }
        t.number++;
        t.phase = "ready";
        Object.assign(b, { x: 439, y: 579, vx: 0, vy: 0 });
        return;
    }
    if (t.phase !== "moving") return;
    t.time += STEP;
    b.vy += 677 * STEP;
    b.x += b.vx * STEP;
    b.y += b.vy * STEP;
    for (const r of rails) reflect(b, ...r, 4, 0.76);
    // The one-way launch gate swings shut once the ball reaches the crown.
    if (b.x > 406 && b.vy > 0 && b.y < 155) reflect(b, 416, 110, 462, 139, 3, 0.73);
    for (let i = 0; i < 2; i++) {
        const bat = t.bats[i];
        reflect(b, bat.x, bat.y, ...tip(bat), 10, 0.69, 0, motion[i]);
    }
    function score(points, x, y) {
        t.score += points;
        t.hits.push({ x, y, points, life: 0.41 });
        sound("bumper");
    }
    for (let i = 0; i < 3; i++) {
        const [x, y] = bumpers[i];
        if (reflect(b, x, y, x, y, 30, 0.89, 180)) {
            t.lit |= 1 << i;
            score(t.lit === 7 ? 400 : 100, x, y);
            if (t.lit === 7) {
                t.lit = 0;
                sound("score");
            }
        }
    }
    for (const [x, y] of pegs) if (reflect(b, x, y, x, y, 10, 0.92, 56)) score(25, x, y);
    for (const edge of banks) if (reflect(b, ...edge, 4, 0.84, 67)) score(10, edge[0], edge[1]);
    const velocity = Math.hypot(b.vx, b.vy);
    if (velocity > 1170) {
        b.vx *= 1170 / velocity;
        b.vy *= 1170 / velocity;
    }
    // A nudge frees a ball that has come to rest on a raised bat or post.
    t.slow = velocity < 27 ? t.slow + STEP : 0;
    if (t.slow > 0.78) {
        b.vx = b.x > 217 ? -115 : 115;
        b.vy = -275;
        t.slow = 0;
    }
    if (b.y > 650) {
        t.phase = "drain";
        t.delay = 0.7;
        t.slow = 0;
        sound("drain");
    }
}
export function advance(t, dt, sound = () => {}) {
    t.carry += dt;
    while (t.carry >= STEP && t.phase !== "over") {
        step(t, sound);
        t.carry -= STEP;
    }
}
