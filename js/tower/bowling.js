// A short house game. Two balls per frame, no bonus balls, one point per pin.
// Planar impulses carry through the rack. A tipping pin stays in play until it
// loses momentum. Rendering, audio and frame rate never affect the result.
const R = 0.177,
    P = 0.105,
    STEP = 1 / 180;
export function rack() {
    const pins = [];
    for (let row = 0; row < 4; row++)
        for (let col = 0; col <= row; col++)
            pins.push({
                index: pins.length,
                x: (col - row / 2) * 0.35,
                z: -10.8 - row * 0.3031,
                r: P,
                mass: 1.48,
                vx: 0,
                vz: 0,
                tip: 0,
                angle: 0,
                down: false,
            });
    return pins;
}
export function newGame() {
    return { scores: [], second: false, pins: rack(), shot: null, total: 0, done: false };
}
export function aimLine(aim, hook, u) {
    return aim * 1.15 * u + hook * 0.44 * u * u * u;
}
export function bowl(game, aim, hook, power) {
    if (game.shot || game.done || ![aim, hook, power].every(Number.isFinite) || power < 7 || power > 15) return false;
    const ball = { x: 0, z: 4.9, r: R, mass: 6.4, vx: 0, vz: -power };
    game.shot = { ball, aim, hook, power, t: 0, left: 0, contact: false, gutter: false };
    return true;
}
function collide(a, b) {
    const dx = b.x - a.x,
        dz = b.z - a.z,
        d = Math.hypot(dx, dz),
        overlap = a.r + b.r - d;
    if (overlap <= 0 || !d) return false;
    const nx = dx / d,
        nz = dz / d,
        k = 1 / a.mass + 1 / b.mass;
    const impulse = Math.max(0, (1.52 * ((a.vx - b.vx) * nx + (a.vz - b.vz) * nz)) / k);
    for (const [body, dir] of [
        [a, -1],
        [b, 1],
    ]) {
        const scale = dir / body.mass;
        body.x += (nx * overlap * scale) / k;
        body.z += (nz * overlap * scale) / k;
        body.vx += nx * impulse * scale;
        body.vz += nz * impulse * scale;
        if (body.index != null && !body.down && Math.hypot(body.vx, body.vz) > 0.61) {
            body.down = true;
            body.angle = Math.atan2(body.vx, body.vz);
        }
    }
    return impulse > 0.4;
}
function step({ shot: s, pins }) {
    const a = s.ball;
    s.t += STEP;
    a.z += a.vz * STEP;
    if (!s.contact && !s.gutter) {
        a.x = aimLine(s.aim, s.hook, (4.9 - a.z) / 15.7);
        if (Math.abs(a.x) > 0.91) {
            s.gutter = true;
            a.x = Math.sign(a.x) * 1.04;
        }
    } else a.x += a.vx * STEP;
    for (let i = 0; i < pins.length; i++) {
        const p = pins[i];
        if (!s.gutter && collide(a, p)) s.contact = true;
        for (let j = i + 1; j < pins.length; j++) collide(p, pins[j]);
        p.x += p.vx * STEP;
        p.z += p.vz * STEP;
        const damping = Math.exp(-(p.down ? 3.4 : 12) * STEP);
        p.vx *= damping;
        p.vz *= damping;
        if (p.down) p.tip = Math.min(1, p.tip + STEP * 3.8);
    }
}
export function advance(game, dt) {
    const s = game.shot;
    if (!s) return null;
    s.left += dt;
    while (s.left >= STEP) {
        s.left -= STEP;
        step(game);
    }
    if (s.t < 15.7 / s.power + 1.25) return null;
    const left = game.pins.filter((p) => !p.down),
        hit = game.pins.length - left.length;
    const previous = game.second ? game.scores.pop() : 0;
    game.total += hit;
    game.scores.push(previous + hit);
    const result = { hit, label: !left.length ? (game.second ? "Spare!" : "Strike!") : s.gutter ? "Gutter ball" : hit + " down" };
    game.second = !game.second && left.length > 0;
    game.done = game.scores.length === 3 && !game.second;
    game.pins = game.second ? left : rack();
    game.shot = null;
    return result;
}
