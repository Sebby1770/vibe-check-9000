import { balls, cups, throwBall, ballPose, rollRound } from "./roll-physics.js";

const TAU = 2 * Math.PI;
const navy = "#091c2b",
    ivory = "#ffe8b5",
    teal = "#09666a",
    mint = "#7cf7dc",
    gold = "#edaa4d",
    wine = "#6c1428";
const brass = ["#673421", "#ec9c3f", "#fff0b0", "#c7803a", "#75331a"];
const enamel = ["#e54336", "#b5272b", "#771c30"];

function gradient(g, x, y, u, v, colors) {
    const paint = g.createLinearGradient(x, y, u, v);
    colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c));
    return paint;
}
function box(g, x, y, w, h, r, c) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = c;
    g.fill();
}
function poly(g, fill, ...p) {
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let j = 2; j < p.length; j += 2) g.lineTo(p[j], p[j + 1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
}
function oval(g, x, y, rx, ry, c) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fillStyle = c;
    g.fill();
}
function star(g, x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    for (let j = 0; j < 8; j++) {
        const u = (j * TAU) / 8,
            d = j % 2 ? r * 0.24 : r;
        g.lineTo(x + d * Math.cos(u), y + d * Math.sin(u) * 1.27);
    }
    g.fill();
}
function label(g, s, x, y, size, col, max, font = "bold") {
    g.font = font + " " + size + "px Georgia,serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = col;
    g.fillText(s, x, y, max);
}
function screw(g, x, y) {
    oval(g, x, y, 5, 5, "#4a241e");
    oval(g, x, y - 1, 4, 4, gradient(g, x, y - 6, x, y + 3, brass));
    poly(g, "#47251a", x - 2, y + 1, x - 2, y, x + 2, y - 3, x + 2, y - 2);
}

// Raised brass gutters, lacquered wood and a fluted teal pocket for each cup.
// The lower lip casts a shadow onto the next ring down.
function ring(g, c) {
    const { x, y, rx, ry, value } = c;
    const disc = (k, dy, paint) => oval(g, x, y + dy, rx - k, ry - k, paint);
    disc(3, 9, "#13091577");
    disc(0, 5, gradient(g, x - rx, y, x + rx, y, ["#54231a", "#bb6136", "#67321c"]));
    disc(0, 0, gradient(g, x - rx, y - ry, x + rx, y + ry, brass));
    disc(3, 0, ivory);
    disc(6, 0, gradient(g, x, y - ry, x, y + ry, [navy, "#154452", "#213646"]));
    disc(7, 3, gradient(g, x, y - ry, x, y + ry, value === 100 ? [navy, "#122233", "#5c2234"] : ["#043237", teal, "#158b82"]));
    // The cups overlap. Keep the exposed number below the last rim.
    const center = y + { 10: 51, 20: 31, 30: 25, 50: 1, 100: 1 }[value];
    const size = value === 10 ? 42 : value === 20 ? 34 : value === 30 ? 28 : value === 50 ? 32 : 24;
    label(g, String(value), x + 1, center + 3, size, navy, rx * 1.39);
    label(g, String(value), x, center, size, value === 100 ? "#ffdf81" : ivory, rx * 1.39);
    if (value === 100) {
        star(g, x, center - 20, 5, gold);
        star(g, x, center + 18, 4, gold);
    } else if (value < 50) {
        for (const s of [-1, 1]) {
            const left = x + s * size * 0.84;
            poly(g, gold, left, center, left + s * 7, center - 2, left + s * size * 0.76, center, left + s * 7, center + 2);
        }
    }
}
function backboard(g) {
    box(g, 0, 0, 480, 660, 0, navy);
    const wood = gradient(g, 15, 80, 465, 80, ["#200e12", "#9f3a26", "#fa8a40", "#421615", "#e17943", "#8f3027", "#20141a"]);
    poly(g, wood, 43, 11, 437, 11, 465, 376, 15, 376);
    poly(g, gradient(g, 240, 42, 240, 364, ["#420f20", "#b22829", "#9b1830", "#401526"]), 79, 47, 401, 47, 416, 363, 64, 363);
    for (let i = -9; i <= 9; i++) {
        poly(g, "#ffdf8713", 240 + i * 17 - 3, 47, 240 + i * 17 + 3, 47, 240 + i * 19 + 4, 359, 240 + i * 19 - 4, 359);
    }
    for (const s of sides) {
        g.save();
        g.translate(240, 0);
        g.scale(s, 1);
        poly(g, navy, 160, 40, 193, 40, 222, 368, 175, 368);
        poly(g, gold, 160, 47, 163, 47, 179, 364, 176, 364);
        poly(g, ivory, 188, 43, 190, 43, 217, 364, 214, 364);
        poly(g, "#052f3b", 165, 47, 186, 47, 212, 364, 181, 364);
        for (const [x, y, r] of [
            [76, 138, 10],
            [142, 163, 9],
            [110, 183, 6],
            [152, 205, 14],
            [155, 303, 7],
            [112, 335, 10],
        ])
            star(g, x, y, r, ivory);
        for (let i = 0; i < 12; i++) oval(g, 175 + 1.67 * i, 67 + 25.5 * i, 6.6, 6.6, "#03151d");
        g.restore();
    }
    for (const c of cups) ring(g, c);
    // Screen-printed enamel header.
    box(g, 34, 1, 412, 55, 12, gradient(g, 0, 0, 0, 59, brass));
    box(g, 38, 4, 404, 47, 9, gradient(g, 0, 5, 0, 51, enamel));
    box(g, 51, 8, 378, 38, 19, navy);
    for (const s of sides) {
        for (let i = 0; i < 3; i++) {
            const w = i === 1 ? 65 : 50;
            box(g, s < 0 ? 109 - w / 2 : 371 - w / 2, 18 + 7 * i, w, 3, 1, i === 1 ? mint : ivory);
        }
        star(g, 240 + s * 173, 27, 10, gold);
        screw(g, 240 + s * 195, 28);
    }
    label(g, "Roll-a-Ball", 240, 30, 39, "#a82a24", 189, "bold italic");
    label(g, "Roll-a-Ball", 240, 27, 39, ivory, 189, "bold italic");
}

const sides = [-1, 1];
function lane(g) {
    let seed = 1954;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    poly(g, "#311314", 21, 355, 459, 355, 480, 580, 0, 580);
    const face = gradient(g, 0, 362, 0, 568, ["#62311f", "#ffd68b", "#c58343", "#f5bc69", "#e39b50", "#a96a38"]);
    poly(g, face, 57, 356, 423, 356, 457, 575, 23, 575);
    for (let i = -80; i <= 80; i++) {
        const top = 240 + 2.22 * i,
            bottom = 240 + 2.65 * i;
        const thickness = random() * 1.35 + 0.12;
        const ink = i % 20 === 0 ? "#80401d9c" : random() > 0.5 ? "#fff6cb2d" : "#74391b29";
        poly(g, ink, top, 356, bottom, 575, bottom + thickness, 575, top + thickness, 356);
        const y = 394 + random() * 110,
            x = top + ((bottom - top) * (y - 356)) / 219;
        poly(g, "#ffdc9a47", x, y, x + 1.7, y, x + 4 + i / 14, y + random() * 48);
    }
    for (const s of sides) {
        g.save();
        g.translate(240, 0);
        g.scale(s, 1);
        poly(g, gradient(g, 0, 355, 0, 580, enamel), 174, 355, 219, 355, 240, 580, 209, 580);
        poly(g, "#682d25", 170, 360, 179, 356, 217, 580, 202, 580);
        poly(g, "#271919", 174, 365, 179, 365, 215, 579, 209, 579);
        poly(g, gradient(g, 0, 340, 0, 599, brass), 179, 356, 187, 356, 223, 578, 215, 578);
        poly(g, "#ffe4ad", 199, 356, 203, 356, 235, 580, 231, 580);
        poly(g, wine, 147, 366, 150, 366, 181, 575, 177, 575);
        poly(g, ivory, 152, 366, 154, 366, 185, 575, 183, 575);
        for (let i = 1; i <= 3; i++) {
            const x = 37 * i,
                y = 414 + i * 12;
            poly(g, "#853d24", x, y - 9, x + 6, y + 8, x, y + 5, x - 6, y + 8);
            star(g, x, 493, 4, "#6b3925");
        }
        for (let i = 0; i < 4; i++) screw(g, 210 + i * 7.4, 381 + i * 55);
        g.restore();
    }
    const lipPaint = gradient(g, 0, 350, 0, 374, ["#38150e", "#e79640", "#fff6c8", "#894a2c", "#e9b066"]);
    box(g, 61, 353, 358, 19, 4, lipPaint);
    for (let x = 75; x <= 405; x += 15) oval(g, x, 364, 1.6, 1.3, "#714128");
    // Power gauge and the nine ball windows are cut into the same faceplate.
    box(g, 0, 573, 480, 87, 7, gradient(g, 240, 573, 240, 660, ["#ffca73", "#883224", "#552227", "#c27633"]));
    box(g, 7, 578, 466, 75, 7, gradient(g, 240, 578, 240, 654, ["#1a414a", "#041421"]));
    for (const x of [20, 460]) for (const y of [590, 641]) screw(g, x, y);
    label(g, "POWER", 77, 624, 18, ivory, 80);
    box(g, 119, 612, 321, 23, 5, "#ba7d3c");
    box(g, 121, 614, 317, 19, 4, "#031322");
    for (let i = 0; i < 35; i++) box(g, 124 + i * 9, 617, 7, 13, 1, i > 30 ? "#69272a" : i > 21 ? "#175852" : "#263e46");
    poly(g, ivory, 338, 609, 343, 604, 348, 609);
    poly(g, ivory, 394, 609, 399, 604, 404, 609);
    for (let i = 0; i < 9; i++) {
        const x = 52 + 47 * i;
        oval(g, x, 595, 11.5, 11.5, gradient(g, x, 582, x, 607, brass));
        oval(g, x, 595, 10, 10, "#080d14");
    }
}

function drawLights(g, state, prediction) {
    for (const s of sides)
        for (let i = 0; i < 12; i++) {
            const x = 240 + s * (175 + 1.67 * i),
                y = 67 + 25.5 * i;
            const lit = state.landed || i === Math.round(11 * (1 - state.power)) || Math.floor(state.time * 5 + i) % 4 === 0;
            oval(g, x, y, 4.9, 4.9, lit ? "#ffd568" : "#a4572b");
            oval(g, x - 1, y - 1, 2.9, 2.9, lit ? "#fffdda" : "#d18d58");
        }
    for (let i = 0; i < balls; i++) {
        const x = 52 + 47 * i;
        if (i < state.results.length) {
            const pts = state.results[i];
            label(g, String(pts), x, 596, 13, pts ? mint : "#e15c4e", 18);
        } else {
            const grad = g.createRadialGradient(x - 3, 592, 1, x, 595, 8);
            grad.addColorStop(0, ivory);
            grad.addColorStop(0.38, i + 1 === state.ball ? "#ff735d" : "#efc78a");
            grad.addColorStop(1, i + 1 === state.ball ? "#7d1125" : "#633b29");
            oval(g, x, 595, 8, 8, grad);
        }
    }
    for (let i = 0; i < 35 * state.power; i++) box(g, 124 + i * 9, 617, 7, 13, 1, i > 30 ? "#f95639" : i > 21 ? mint : gold);
    const px = 124 + 310 * state.power;
    box(g, px - 2, 611, 4, 26, 2, "#fff4cc");
    if (!prediction) return;
    const { cup, landing } = prediction;
    const color = cup ? mint : "#ff654b";
    for (let i = 0; i < 16; i++) {
        const t = (i + ((state.time * 2) % 1)) / 16;
        const pose = ballPose(prediction, t * (prediction.run + prediction.air));
        oval(g, pose.x, pose.y, 4, 3, "#201921a3");
        oval(g, pose.x, pose.y - 1, 2.7, 1.8, ivory);
    }
    if (!state.charge) return;
    g.save();
    g.translate(landing.x, landing.y);
    g.strokeStyle = navy;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, 0, 21, 0, TAU);
    g.stroke();
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.stroke();
    for (let i = 0; i < 4; i++) {
        g.rotate(TAU / 4);
        box(g, -2, 14, 4, 14, 1, navy);
        box(g, -1.4, 15, 2.8, 12, 1, color);
    }
    g.restore();
}

// Glossy hard-rubber ball, with an equatorial inlay turning under the varnish.
function drawBall(g, p) {
    if (p.r <= 0.001) return;
    oval(g, p.x + 3, p.shadowY, p.r * 1.13, p.r * 0.36, "#260b1540");
    if (p.shadowY - p.y < 17) oval(g, p.x, p.shadowY + 2, p.r * 0.78, p.r * 0.28, "#140f1a77");
    g.save();
    g.translate(p.x, p.y);
    g.scale(p.r, p.r);
    const body = g.createRadialGradient(-0.4, -0.52, 0.04, 0, 0, 1);
    for (const [stop, c] of [
        [0, "#ffd496"],
        [0.14, "#fe7550"],
        [0.45, "#e82e21"],
        [0.82, "#740b20"],
        [1, "#2b0d12"],
    ])
        body.addColorStop(stop, c);
    oval(g, 0, 0, 1, 1, body);
    g.beginPath();
    g.arc(0, 0, 0.99, 0, TAU);
    g.clip();
    g.rotate(-0.34);
    const phase = Math.sin(p.spin);
    g.strokeStyle = "#ffdc88";
    g.lineWidth = 0.105;
    g.beginPath();
    g.moveTo(-1, 0);
    g.bezierCurveTo(-0.79, phase * 1.2, 0.79, phase * 1.2, 1, 0);
    g.stroke();
    oval(g, -0.18, -0.64, 0.34, 0.11, "#fffceac9");
    oval(g, -0.56, -0.48, 0.078, 0.072, ivory);
    g.restore();
}

function result(g, state) {
    const { run, air, cup, landing } = state.shot;
    const t = Math.max(0, (state.age - run - air) / 0.72);
    const x = cup?.x ?? landing.x,
        y = cup ? cup.y + cup.ry * 0.24 : landing.y;
    g.save();
    g.globalAlpha = Math.min(1, Math.max(0, (1 - t) * 3));
    if (cup) {
        // Echo the exact path around the winning ring, then light the bulbs.
        g.lineWidth = 5;
        g.strokeStyle = cup.value === 100 ? "#ffda61" : mint;
        g.shadowColor = g.strokeStyle;
        g.shadowBlur = 17;
        g.beginPath();
        g.ellipse(x, cup.y, cup.rx - 3, cup.ry - 3, 0, 0, TAU);
        g.stroke();
        g.shadowBlur = 0;
        for (let i = 0; i < 12; i++) {
            const a = (TAU * i) / 12;
            const r = 24 + 81 * t;
            star(g, x + r * Math.cos(a), y + r * Math.sin(a) + 42 * t * t, 7 * (1 - t), i % 2 ? ivory : mint);
        }
    }
    const caption = cup ? "+" + cup.value : "MISS";
    const pos = Math.max(73, y - 30 * t);
    box(g, x - 42, pos - 19, 84, 38, 19, navy);
    label(g, caption, x, pos + 2, 29, cup ? ivory : "#ff8a6f", 70);
    g.restore();
}

export function createRoll(canvas, callbacks) {
    const game = rollRound(callbacks);
    const cabinet = canvas.ownerDocument.createElement("canvas");
    canvas.width = cabinet.width = 960;
    canvas.height = cabinet.height = 1320;
    const plate = cabinet.getContext("2d");
    plate.scale(2, 2);
    backboard(plate);
    lane(plate);
    const g = canvas.getContext("2d");
    g.scale(2, 2);
    function draw() {
        const s = game.state;
        const prediction = s.shot ? null : throwBall(s.aim, s.power);
        g.drawImage(cabinet, 0, 0, 480, 660);
        drawLights(g, s, prediction);
        drawBall(g, ballPose(s.shot || prediction, s.shot ? s.age : 0));
        if (s.landed) result(g, s);
    }
    draw();
    return {
        input: game.input,
        release: game.release,
        tick(dt) {
            game.tick(dt);
            if (!game.state.done) draw();
        },
    };
}
