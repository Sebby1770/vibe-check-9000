// The backboard leans at 45 degrees. Distances in flight are metres. The
// projected cups use the same coordinates for painting and judging an impact.
export const cups = [
    { x: 240, y: 260, rx: 146, ry: 87, value: 10 },
    { x: 240, y: 212, rx: 103, ry: 66, value: 20 },
    { x: 240, y: 159, rx: 67, ry: 53, value: 30 },
    { x: 240, y: 115, rx: 43, ry: 39, value: 50 },
    { x: 129, y: 101, rx: 41, ry: 38, value: 100 },
    { x: 351, y: 101, rx: 41, ry: 38, value: 100 },
];
export const balls = 9;
const gravity = 9.81,
    angle = (61 * Math.PI) / 180,
    slope = Math.sin(angle) - Math.cos(angle);
const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const lip = 360,
    scale = 102;

export function throwBall(aim, power) {
    // The spring adds kinetic energy proportional to its gauge reading. The
    // ramp redirects the ball's forward speed into the arc. Impact occurs at
    // the second intersection h(t) = z(t), after the ascending part of the arc.
    const v = Math.sqrt(5.9 + 33.6 * power);
    const air = (2 * v * slope) / gravity;
    const vy = v * Math.sin(angle),
        vz = v * Math.cos(angle);
    const run = 3.5 / Math.sqrt(v * v + 7.1);
    const landing = { x: 240 + aim * (106 + vz * air * 24), y: lip - 2 * scale * vz * air };
    // The cushioned rim takes up five pixels on either side of each cup.
    const cup = cups.findLast((c) => ((landing.x - c.x) / (c.rx - 5)) ** 2 + ((landing.y - c.y) / (c.ry - 5)) ** 2 <= 1);
    return { aim, power, run, air, vy, vz, landing, cup };
}

export function ballPose(shot, t) {
    const { aim, run, air, vz, vy, landing, cup } = shot;
    if (t < run) {
        const q = clamp(t / run);
        // Foreshortening and the brass lip of the kicker.
        const depth = (q * 1.5) / (1 + 0.5 * q);
        const ground = 544 - 155 * depth - 29 * depth ** 8;
        return { x: 240 + aim * (143 - 37 * depth), y: ground, shadowY: ground + 13, r: 24 - 9 * depth, spin: 26 * q };
    }
    const flight = t - run;
    if (flight < air) {
        const z = vz * flight,
            h = vy * flight - gravity * 0.5 * flight ** 2;
        const y = lip - scale * (z + h);
        return {
            x: 240 + aim * (106 + 24 * z),
            y,
            shadowY: lip - 2 * scale * z + 7,
            r: 15 - (3 * flight) / air,
            spin: 26 + (13 * flight) / air,
        };
    }
    const settle = clamp((flight - air) / 0.39);
    // The ball banks down the curve of the cup and drops into the return.
    // Misses skip off the side panel and run into the gutter.
    const targetX = cup ? cup.x : 240 + (landing.x < 240 ? -162 : 162);
    const targetY = cup ? cup.y + cup.ry - 17 : lip;
    const bounce = 18 * Math.sin(Math.PI * settle * 2) * (1 - settle);
    const y = landing.y + (targetY - landing.y) * settle ** 2;
    return {
        x: landing.x + (targetX - landing.x) * settle,
        y: y - bounce,
        shadowY: y + 7,
        r: 12 * clamp((1 - settle) * 3),
        spin: 39 + settle * 5,
    };
}

export function rollRound({ effect, report, finish }) {
    const state = {
        aim: 0,
        power: 0,
        score: 0,
        ball: 1,
        charge: false,
        shot: null,
        age: 0,
        landed: false,
        done: false,
        time: 0,
        results: [],
    };
    let held = 0,
        left = false,
        right = false,
        moveTime = 0;
    const hint = (message) => report(state.score, state.ball, message);
    const ready = () => hint("Aim left or right. Hold Launch, then release.");
    ready();
    function release() {
        if (state.charge) ready();
        left = right = state.charge = false;
        moveTime = held = 0;
        if (!state.shot) state.power = 0;
    }
    function input(action, down) {
        if (state.done || state.shot) return;
        if (action === "left" || action === "right") {
            if ((action === "left" ? left : right) === down) return;
            if (action === "left") left = down;
            else right = down;
            moveTime = 0;
            if (down) state.aim = clamp(state.aim + (action === "left" ? -1 : 1) / 12, -1, 1);
        }
        if (action !== "launch" || down === state.charge) return;
        state.charge = down;
        if (down) {
            held = 0;
            hint("Release when the marker reaches a ring.");
            return;
        }
        state.shot = throwBall(state.aim, state.power);
        state.age = 0;
        release();
        hint("Ball in play");
        effect("launch");
    }
    function tick(dt) {
        if (state.done || !Number.isFinite(dt) || dt <= 0) return;
        state.time += dt;
        const shot = state.shot;
        if (!shot) {
            if (left !== right) {
                const prev = Math.max(0, moveTime - 0.14);
                moveTime += dt;
                const travel = Math.max(0, moveTime - 0.14) - prev;
                state.aim = clamp(state.aim + (left ? -1 : 1) * travel * 1.25, -1, 1);
            }
            if (state.charge) {
                held += dt;
                state.power = 1 - Math.abs(1 - ((held / 1.35) % 2));
            }
            return;
        }
        const previous = state.age;
        state.age += dt;
        if (previous < shot.run && state.age >= shot.run) effect("bumper");
        if (state.age < shot.run + shot.air) return;
        if (!state.landed) {
            state.landed = true;
            const points = shot.cup?.value ?? 0;
            state.results.push(points);
            state.score += points;
            effect(points ? "score" : "drain");
            if (points) hint(points === 100 ? "Jackpot! +100" : "+" + points + " points");
            else if (shot.power > 0.87) hint("Over the top. Try less power.");
            else hint("Aim closer to center or throw harder.");
        }
        if (state.age < shot.run + shot.air + 0.72) return;
        if (state.ball === balls) {
            state.done = true;
            finish(state.score);
            return;
        }
        state.ball++;
        state.shot = null;
        state.power = 0;
        state.landed = false;
        ready();
    }
    return { state, tick, input, release };
}
