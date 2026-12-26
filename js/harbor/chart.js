import { bounds, obstructions, courses, flags, tour } from "./navigation.js";

const ink = "#071b24",
    sea = "#103848",
    mint = "#63efe0",
    red = "#ff5334",
    cream = "#fff5d6",
    gold = "#ffc157";
const tau = Math.PI * 2;
const [west, east, south, north] = bounds;
const scale = 386 / (north - south);
// Use the same north-up orientation as the city map. Uptown is +Z and
// the river lies west of Midtown. A positive X displacement goes left.
const X = (x) => 220 - (x - (west + east) * 0.5) * scale;
const Y = (z) => 220 - (z - (south + north) * 0.5) * scale;

function line(g, color, width, ...points) {
    g.beginPath();
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
}
function polygon(g, color, ...points) {
    g.beginPath();
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    g.closePath();
    g.fillStyle = color;
    g.fill();
}
function circle(g, x, y, r, fill, stroke, width = 2) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    if (fill) {
        g.fillStyle = fill;
        g.fill();
    }
    if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = width;
        g.stroke();
    }
}

function compass(g) {
    const x = X(499),
        y = Y(-68);
    g.save();
    g.translate(x, y);
    circle(g, 0, 0, 39, "#224146", "#92b7a3", 2);
    for (let i = 0; i < 32; i++) {
        const l = i % 8 === 0 ? 12 : i % 4 === 0 ? 8 : 4;
        line(g, "#d4cc99", 1.8, 0, 39 - l, 0, 39);
        g.rotate(tau / 32);
    }
    for (let i = 0; i < 4; i++) {
        polygon(g, i === 0 ? red : cream, 0, -35, -7, 0, 7, 0);
        polygon(g, i === 0 ? "#f7a264" : "#a4b19c", 0, -35, 0, 0, 7, 0);
        g.rotate(tau / 4);
    }
    circle(g, 0, 0, 5, ink, gold);
    g.fillStyle = cream;
    g.font = "bold 26px Georgia,serif";
    g.fillText("N", 0, -46);
    g.restore();
}

// The graticule, bridge and obstructions don't move. Bake them once.
function survey(g) {
    g.fillStyle = ink;
    g.fillRect(0, 0, 440, 440);
    g.strokeStyle = "#bf9f67";
    g.lineWidth = 3;
    g.strokeRect(4, 4, 432, 432);
    g.textAlign = "center";
    const left = X(east),
        right = X(west),
        top = Y(north),
        bottom = Y(south);
    const tide = g.createLinearGradient(0, 0, 0, 440);
    tide.addColorStop(0, "#145663");
    tide.addColorStop(0.53, sea);
    tide.addColorStop(1, "#144b5c");
    g.fillStyle = tide;
    g.fillRect(left, top, right - left, bottom - top);
    for (let i = 0; i < 2; i++) {
        g.save();
        if (i) {
            g.translate(440, 440);
            g.rotate(Math.PI);
        }
        for (let j = 0; j <= 20; j++) {
            const x = 23 + j * 19.7,
                w = j % 5 ? 5 : 10;
            line(g, "#cfb374", 2, x, 9, x, 9 + w);
            line(g, "#cfb374", 2, 9, x, 9 + w, x);
        }
        for (let j = 0; j < 13; j++) {
            const y = top + j * 30;
            line(g, "#567368", 1.7, 19, y + 19, 43, y - 5);
        }
        g.restore();
    }
    for (let x = 400; x <= 650; x += 50) line(g, "#67baba47", 1.4, X(x), top, X(x), bottom);
    for (let z = -150; z <= 100; z += 50) line(g, "#67baba47", 1.4, left, Y(z), right, Y(z));
    // Fathom tint around shoals. Only the outlined areas are solid.
    g.strokeStyle = "#4fbfaf45";
    g.lineWidth = 13;
    g.strokeRect(left + 6, top + 6, right - left - 12, bottom - top - 12);
    for (const [a, b, c, d] of obstructions.slice(0, 4)) g.strokeRect(X(b), Y(d), (b - a) * scale, (d - c) * scale);
    g.strokeStyle = "#f3cf8d";
    g.lineWidth = 2;
    g.strokeRect(left, top, right - left, bottom - top);

    // Leave the water between the trestles visible to indicate the open span.
    const span = X(644);
    line(g, "#051a23a0", 21, span, top, span, bottom);
    for (const s of [-1, 1]) line(g, "#87bcb5", 1.9, span + s * 8, top, span + s * 8, bottom);
    for (let y = top; y < bottom; y += 14) line(g, "#718e8c", 1.4, span - 7, y, span + 7, y);
    for (const [i, [a, b, c, d]] of obstructions.entries()) {
        const x = X(b),
            y = Y(d),
            w = (b - a) * scale,
            h = (d - c) * scale;
        g.fillStyle = i < 3 ? "#385251" : i === 3 ? "#704639" : "#daac62";
        g.fillRect(x, y, w, h);
        g.strokeStyle = i < 4 ? "#dfa968" : cream;
        g.lineWidth = i < 4 ? 3 : 1.5;
        g.strokeRect(x, y, w, h);
        if (i === 3) {
            line(g, "#cc8864", 4, x + 18, y + h * 0.5, x + w - 13, y + h * 0.5);
            for (let j = 0; j < 4; j++) {
                g.fillStyle = j === 0 ? cream : "#995e3e";
                g.fillRect(x + 12 + j * 30, y + 4, 15, h - 8);
            }
        }
    }
    // Cover the shared inland edges, leaving the actual shoreline outlined.
    g.fillStyle = "#385251";
    for (const [a, b, c, d] of obstructions.slice(0, 3)) g.fillRect(X(b), Y(d), (b - a) * scale, (d - c) * scale);
    g.fillStyle = cream;
    g.font = 'bold 27px "Barlow Condensed", sans-serif';
    g.fillText("PIER 47", X(454), Y(15), 120);
    compass(g);
    line(g, cream, 3, X(575), Y(-125), X(525), Y(-125));
    for (const x of [525, 550, 575]) line(g, cream, 2, X(x), Y(-120), X(x), Y(-130));
    g.font = '600 22px "Barlow Condensed",sans-serif';
    g.fillText("50 m", X(550), Y(-118));
}

function route(g, points, start) {
    g.strokeStyle = mint;
    g.lineWidth = 4.1;
    g.setLineDash([9, 6]);
    g.beginPath();
    for (let i = start; i < points.length; i++) g.lineTo(X(points[i][0]), Y(points[i][1]));
    g.stroke();
    g.setLineDash([]);
}

export function createChart(canvas) {
    const g = canvas.getContext("2d");
    const base = canvas.ownerDocument.createElement("canvas");
    base.width = base.height = 440;
    survey(base.getContext("2d"));
    return function draw({ boat, race, mode, state, target, t = 0 }) {
        const x = X(boat.x),
            y = Y(boat.z),
            pulse = 0.5 + 0.5 * Math.cos(t * 3);
        g.save();
        g.scale(canvas.width / 440, canvas.height / 440);
        g.drawImage(base, 0, 0);
        g.lineJoin = "round";
        g.lineCap = "round";
        if (mode === "race" && race) {
            const points = courses[race.index].points;
            route(g, points, race.next);
            for (let j = race.next + 1; j < points.length; j++) {
                const [u, v] = points[j];
                circle(g, X(u), Y(v), 5, ink, j === points.length - 1 ? gold : mint, 3);
            }
        } else if (mode === "tour") {
            route(g, tour, 0);
        } else {
            flags.forEach(([u, v], j) => {
                if (state.stamps[j]) {
                    circle(g, X(u), Y(v), 9, ink, mint);
                    line(g, mint, 3, X(u) - 4, Y(v), X(u) - 1, Y(v) + 4, X(u) + 5, Y(v) - 4);
                } else {
                    circle(g, X(u), Y(v), 9, ink, gold, 2.7);
                    circle(g, X(u), Y(v), 4, gold);
                }
            });
        }
        if (target) {
            const u = X(target[0]),
                v = Y(target[1]);
            g.setLineDash([10, 7]);
            line(g, gold, 4.8, x, y, u, v);
            g.setLineDash([]);
            circle(g, u, v, 14 + pulse * 4, null, gold, 2.4);
            circle(g, u, v, 9, red, cream, 3);
        }
        // Dark keyline keeps the bow clear against both land and water.
        g.translate(x, y);
        g.rotate(boat.yaw + Math.PI);
        const length = 8 + Math.min(21, Math.abs(boat.speed));
        for (const s of [-1, 1]) line(g, "#a6ececaa", 2.8, s * 6, 9, s * 16, length + 14);
        polygon(g, cream, 0, -22, -14, 15, 0, 9, 14, 15);
        g.lineWidth = 4;
        g.strokeStyle = ink;
        g.stroke();
        polygon(g, red, 0, -14, -7, 8, 0, 5, 7, 8);
        g.restore();
    };
}
