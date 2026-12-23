import { advance, newTable, fire, rails, banks, bumpers, pegs, tip, RADIUS } from "./orbit-physics.js";

const ivory = "#ffe9ba",
    teal = "#21bbaf",
    red = "#e6483c",
    navy = "#0a253b",
    gold = "#ffba50",
    white = "#ffffe3";
const tau = 2 * Math.PI;
function circle(g, x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
}
function stroke(g, x, y, u, v, c, w) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.stroke();
}
function star(g, x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16,
            len = i % 2 ? 0.2 * r : i % 4 ? 0.55 * r : r;
        g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    }
    g.fill();
}
function letter(g, text, x, y, size, c) {
    g.fillStyle = c;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = size + "px Anton, Impact, sans-serif";
    g.fillText(text, x, y);
}
function field() {
    const board = document.createElement("canvas");
    board.width = 960;
    board.height = 1320;
    const g = board.getContext("2d");
    g.scale(2, 2);
    g.lineJoin = g.lineCap = "round";
    g.fillStyle = "#8c172a";
    g.fillRect(0, 0, 480, 660);
    const bg = g.createRadialGradient(220, 311, 20, 213, 282, 348);
    bg.addColorStop(0, "#166674");
    bg.addColorStop(1, "#071b34");
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(17, 16, 445, 628, [108, 108, 4, 4]);
    g.fill();
    for (let i = 0; i < 95; i++) {
        const x = 32 + ((i * 149) % 365),
            y = 94 + ((i * 89) % 437);
        star(g, x, y, 2 + (i % 6), i % 3 ? "#57a3a9" : "#ffde9b");
    }
    // Ringed planet and orbit paths painted under the score targets.
    g.save();
    g.translate(217, 310);
    g.rotate(-0.43);
    for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.ellipse(0, 0, 206 - i * 13, 82 + i * 5, 0, 0, tau);
        g.strokeStyle = i === 0 ? "#3ac2be" : "#218392";
        g.lineWidth = 2;
        g.stroke();
    }
    g.restore();
    circle(g, 217, 408, 75, navy);
    circle(g, 217, 408, 70, red);
    circle(g, 217, 408, 63, "#ff9650");
    g.save();
    g.translate(217, 408);
    g.rotate(-0.23);
    g.strokeStyle = ivory;
    g.beginPath();
    g.ellipse(0, 0, 119, 22, 0, 0, Math.PI);
    g.lineWidth = 6;
    g.stroke();
    g.shadowColor = "#731633";
    g.shadowOffsetY = 4;
    letter(g, "ORBIT", 0, -6, 54, navy);
    letter(g, "ORBIT", 1, -9, 54, ivory);
    g.restore();
    letter(g, "★   SPACE  PATROL   ★", 224, 50, 21, ivory);
    letter(g, "LIGHT ALL THREE FOR 400", 221, 76, 13, gold);
    for (const s of [-1, 1]) {
        const x = 217 + 161 * s;
        for (let i = 0; i < 4; i++) stroke(g, x + 9 * s, 142 + i * 18, x - 7 * s, 162 + i * 18, i % 2 ? ivory : red, 7);
        g.save();
        g.translate(x, 247);
        g.rotate(s * 0.42);
        star(g, 0, 0, 28, teal);
        star(g, 0, 0, 17, ivory);
        g.restore();
        for (let j = 0; j < 3; j++) star(g, 217 + s * (79 + 22 * j), 599, 9, j === 1 ? ivory : red);
    }
    g.fillStyle = "#112039";
    g.fillRect(421, 127, 37, 515);
    for (let i = 0; i < 10; i++) {
        const y = 167 + i * 35;
        stroke(g, 430, y, 439, y - 8, "#cf4e48", 4);
        stroke(g, 439, y - 8, 448, y, "#cf4e48", 4);
    }
    for (let i = 0; i < 13; i++) stroke(g, 430, 592 + i * 3, 449, 596 + i * 3, ivory, 1.5);
    stroke(g, 427, 591, 451, 591, red, 6);
    for (const [x, y] of pegs) {
        circle(g, x, y + 3, 14, navy);
        circle(g, x, y, 11, ivory);
        circle(g, x, y, 8, teal);
        star(g, x, y, 8, white);
    }
    for (let i = 0; i < banks.length; i += 3) {
        const [x, y, u, v] = banks[i];
        g.fillStyle = "#96253b";
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(u, v);
        g.lineTo(x, 447);
        g.fill();
        star(g, x + Math.sign(u - x) * 14, 440, 13, ivory);
    }
    for (const [w, c] of [
        [11, "#041023"],
        [8, "#ad673b"],
        [4, ivory],
    ])
        for (const r of rails) stroke(g, ...r, c, w);
    for (const [w, c] of [
        [10, "#7e1323"],
        [7, red],
        [2, ivory],
    ])
        for (const r of banks) stroke(g, ...r, c, w);
    for (const s of [1, -1]) {
        for (let i = 0; i < 8; i++) circle(g, 217 + s * (113 + 12 * i), 550 - 9 * i, 3.6, gold);
    }
    letter(g, "PALACE   ✦   ARCADE", 217, 621, 19, gold);
    return board;
}
export function createOrbit(canvas, { effect, finish, report }) {
    canvas.width = 960;
    canvas.height = 1320;
    const g = canvas.getContext("2d"),
        art = field(),
        state = newTable();
    g.scale(2, 2);
    g.lineCap = "round";
    const steel = g.createRadialGradient(-3, -5, 1, 0, 0, 11);
    for (const [k, c] of [
        [0, "#fff"],
        [0.32, "#c3fffd"],
        [0.64, "#5b789e"],
        [0.81, "#17283e"],
        [1, "#fff5cf"],
    ])
        steel.addColorStop(k, c);
    function paint() {
        g.drawImage(art, 0, 0, 480, 660);
        bumpers.forEach(([x, y], i) => {
            const on = state.lit & (1 << i),
                lit = state.hits.some((h) => h.x === x && h.y === y && h.life > 0.21);
            g.save();
            if (on || lit) {
                g.shadowColor = lit ? white : gold;
                g.shadowBlur = 36;
            }
            for (const [r, c] of [
                [31, navy],
                [29, ivory],
                [26, lit ? white : on ? gold : red],
                [20, navy],
            ])
                circle(g, x, y, r, c);
            letter(g, "100", x, y, 17, on ? gold : white);
            g.restore();
        });
        for (const bat of state.bats) {
            const [x, y] = tip(bat);
            stroke(g, bat.x, bat.y + 5, x, y + 5, navy, 21);
            stroke(g, bat.x, bat.y, x, y, red, 21);
            stroke(g, bat.x, bat.y, x, y, ivory, 15);
            circle(g, bat.x, bat.y, 6, teal);
        }
        for (const h of state.hits) {
            g.globalAlpha = Math.min(1, h.life * 5);
            letter(g, "+" + h.points, h.x, h.y - 72 + 82 * h.life, 22, white);
        }
        g.globalAlpha = 1;
        g.save();
        g.translate(state.ball.x, state.ball.y);
        circle(g, 1, 4, RADIUS + 2, "#0009");
        circle(g, 0, 0, RADIUS, steel);
        g.restore();
        if (state.phase === "ready") {
            for (let i = 0; i < 3; i++) star(g, 439, 539 - i * 25, 13, ivory);
        }
    }
    function update() {
        report(
            state.score,
            state.number,
            state.phase === "ready"
                ? "Launch a ball to start."
                : state.phase === "drain"
                  ? "Ball out"
                  : "Light all three bumpers for a bonus.",
        );
    }
    update();
    paint();
    return {
        input(action, down) {
            if (action === "launch") {
                if (down && state.phase === "ready") {
                    fire(state);
                    effect("launch");
                    update();
                }
                return;
            }
            const bat = state.bats[action === "left" ? 0 : 1];
            if (down && !bat.held) effect("flip");
            bat.held = down;
        },
        release() {
            for (const bat of state.bats) bat.held = false;
        },
        tick(dt) {
            const { score, phase } = state;
            advance(state, dt, effect);
            if (state.phase === "over") {
                finish(state.score);
                return;
            }
            if (state.score !== score || state.phase !== phase) update();
            paint();
        },
    };
}
