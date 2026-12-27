import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { boxBatch } from "../interiors/batch.js";
import { cases } from "./cases.js";
import { cabinArt } from "./suite-art.js";

const pi = Math.PI,
    half = pi * 0.5,
    turn = pi * 2,
    signs = [-1, 1];
const plane = new THREE.PlaneGeometry(),
    sphere = new THREE.SphereGeometry(1, 16, 10),
    disk = new THREE.CircleGeometry(1, 48);
const bounds = [-4.4, 4.4, -4.3, 4.3];
const blocks = [
    [-1.155, 1.155, -4.3, -1.56], // bed
    [-0.78, 0.78, -1.55, -0.75], // luggage
    ...signs.map((s) => [1.68 * s - 0.43, 1.68 * s + 0.43, -4.3, -3.39]),
    [-4.4, -3.46, -1.72, 0.82], // dressing table
    [3.46, 4.4, -2.02, 0.53], // desk
    [-4.4, -3.18, 1.84, 4.3], // chaise
    [-3.31, -2.68, 2.683, 3.303], // tea table
    [2.73, 4.4, 2.82, 4.3], // wardrobe
    ...[-4.07, -2.45, 2.45, 4.07].map((x) => [x - 0.237, x + 0.237, -4.3, -3.85]),
];
function palette() {
    const satin = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 14, specular: 0x1f1916 });
    const brass = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 46, specular: 0xffdfa2, emissive: 0x633012 });
    const lit = new THREE.MeshBasicMaterial({ vertexColors: true });
    const tint = (hex, mat = satin, intensity = 1) => ({ material: mat, tint: new THREE.Color(hex).multiplyScalar(intensity) });
    return {
        teak: tint(0x673524),
        wood: tint(0x9f5435),
        lacquer: tint(0x361b1b),
        navy: tint(0x0c1828),
        midnight: tint(0x07253b),
        black: tint(0x0b1119),
        gold: tint(0xfab955, brass, 1.05),
        copper: tint(0xb76a36, brass, 0.82),
        satin: tint(0x277373),
        jade: tint(0x1f515c),
        aqua: tint(0x48a399),
        linen: tint(0xfee5b1),
        soft: tint(0xfff2dc),
        sand: tint(0xc89d71),
        vein: tint(0xcc8850),
        wine: tint(0x842538),
        rose: tint(0xd54441),
        ruby: tint(0xdb3b45, brass),
        sun: tint(0xffebbb, lit, 2.2),
        honey: tint(0xffb95c, lit, 1.45),
        shade: tint(0xffd684, lit, 1.18),
        silver: tint(0xe0faf6, brass),
        glass: tint(0x98dedd, brass),
        leaf: tint(0x328256),
    };
}

// The fittings on all four walls share the same wood, lacquer and brass
// batches. Build each against its own wall with +Z facing into the room.
function atelier(b, x = 0, z = 0, yaw = 0) {
    const c = Math.cos(yaw),
        s = Math.sin(yaw);
    const local =
        (fn) =>
        (m, px, py, pz, sx, sy, sz, a = 0, rx = 0, rz = 0) =>
            fn(m, x + px * c + pz * s, py, z + pz * c - px * s, sx, sy, sz, a + yaw, rx, rz);
    const box = local(b.box);
    function geo(m, shape, ...args) {
        local((mat, ...v) => b.geo(mat, shape, ...v))(m, ...args);
    }
    function cyl(m, px, y, pz, top, bot, h, segments = 20, a = 0, rx = 0, rz = 0) {
        b.cyl(m, x + px * c + pz * s, y, z + pz * c - px * s, top, bot, h, segments, a + yaw, rx, rz);
    }
    const ball = (m, ...args) => geo(m, sphere, ...args);
    const round = (m, px, y, pz, w, h, d, r = 0.035, a = 0, rx = 0, rz = 0) =>
        geo(m, new RoundedBoxGeometry(w, h, d, 1, r), px, y, pz, 1, 1, 1, a, rx, rz);
    const ring = (m, px, y, pz, r, thick, rx = 0) =>
        geo(m, new THREE.TorusGeometry(r, thick, 8, 52), px, y, pz, 1, 1, 1, 0, rx);
    const print = (m, px, y, pz, w, h, rx = 0, rz = 0) => geo(m, plane, px, y, pz, w, h, 1, 0, rx, rz);
    function curve(m, points, thickness, segs = 24) {
        const path = new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v)));
        geo(m, new THREE.TubeGeometry(path, segs, thickness, 8, false), 0, 0, 0, 1, 1, 1);
    }
    return { box, geo, cyl, ball, round, ring, print, curve };
}

function shell(batch, art, f) {
    const { navy, linen, teak, lacquer, honey, copper, gold, jade, midnight, soft, sun } = f;
    const { box, cyl, ring, print, geo } = atelier(batch);
    // Strip-plank floor with a hand-knotted sunburst rug, moulded tray ceiling.
    box(lacquer, 0, -0.07, 0, 9, 0.11, 9);
    for (let i = -18; i <= 18; i++) {
        box(
            { material: art.walnut, tint: new THREE.Color().setScalar(0.75 + 0.14 * Math.cos(i * 16)) },
            0.24 * i,
            -0.013,
            0,
            0.237,
            0.026,
            8.65,
        );
    }
    print(art.rug, 0, 0.004, 0, 6.32, 6.06, -half);
    box(linen, 0, 3.64, 0, 8.96, 0.12, 8.7);
    for (const [x, z, yaw, w] of [
        [0, -4.3, 0, 8.8],
        [-4.4, 0, half, 8.6],
        [4.4, 0, -half, 8.6],
        [0, 4.3, pi, 8.8],
    ]) {
        const wall = atelier(batch, x, z, yaw);
        wall.box(lacquer, 0, 1.78, -0.07, w, 3.6, 0.14);
        wall.print(art.paper, 0, 2.024, 0.005, w, 2.46);
        for (let i = -3; i <= 3; i++) {
            const u = (w * i) / 7;
            wall.box(art.walnut, u, 0.52, 0.03, w / 7 - 0.04, 0.96, 0.03);
            wall.box(gold, u, 0.91, 0.056, w / 7 - 0.12, 0.012, 0.013);
            wall.box(copper, u, 0.19, 0.056, w / 7 - 0.12, 0.012, 0.013);
        }
        for (const a of [-3, -2, -1, 1, 2, 3]) {
            const u = ((a - Math.sign(a) * 0.5) * w) / 7;
            wall.box(teak, u, 2.05, 0.014, 0.075, 2.2, 0.04);
            wall.box(copper, u, 2.05, 0.046, 0.016, 2.18, 0.007);
        }
        for (const [m, y, h, d] of [
            [midnight, 0.075, 0.15, 0.13],
            [copper, 0.15, 0.028, 0.155],
            [gold, 0.995, 0.035, 0.084],
            [teak, 1.033, 0.035, 0.115],
            [lacquer, 3.07, 0.125, 0.14],
            [gold, 3, 0.018, 0.17],
            [honey, 3.11, 0.04, 0.16],
            [teak, 3.2, 0.12, 0.3],
            [copper, 3.25, 0.03, 0.44],
            [navy, 3.34, 0.16, 0.55],
            [gold, 3.4, 0.05, 0.61],
            [honey, 3.45, 0.045, 0.64],
            [linen, 3.52, 0.12, 0.75],
        ]) {
            wall.box(m, 0, y, d * 0.5, w, h, d);
        }
        wall.print(art.shadow, 0, 0.008, 0.016, w * 1.9, 1.75, -half);
    }
    // Ceiling rose and tiered milk-glass chandelier.
    for (const [m, y, r, h] of [
        [teak, 3.544, 1.35, 0.07],
        [gold, 3.5, 1.31, 0.027],
        [jade, 3.478, 1.265, 0.02],
        [gold, 3.465, 0.91, 0.02],
        [midnight, 3.452, 0.87, 0.026],
        [honey, 3.42, 0.75, 0.042],
        [gold, 3.39, 0.81, 0.03],
        [midnight, 3.364, 0.716, 0.024],
        [gold, 3.17, 0.037, 0.46],
        [gold, 3.04, 0.46, 0.05],
        [sun, 2.985, 0.43, 0.083],
        [gold, 2.92, 0.4, 0.049],
        [sun, 2.87, 0.32, 0.075],
        [gold, 2.822, 0.3, 0.035],
        [sun, 2.78, 0.212, 0.061],
        [gold, 2.743, 0.2, 0.025],
    ]) {
        cyl(m, 0, y, 0, r, r, h, 50);
    }
    for (let i = 0; i < 36; i++) {
        const a = (i * turn) / 36;
        box(gold, Math.sin(a) * 1.11, 3.46, Math.cos(a) * 1.11, 0.022, 0.035, 0.25, a);
        if (i % 6 === 0) cyl(copper, Math.sin(a) * 0.399, 3.24, Math.cos(a) * 0.399, 0.012, 0.012, 0.39, 10);
        cyl(i % 3 ? f.shade : gold, Math.sin(a) * 0.44, 2.998, Math.cos(a) * 0.44, 0.022, 0.022, 0.112, 9);
    }
    ring(gold, 0, 3.45, 0, 1.01, 0.012, half);
    // Low portholes are glazed with a view of the river.
    function port(wall, x, y, view) {
        wall.cyl(lacquer, x, y, 0.093, 0.742, 0.742, 0.105, 52, 0, half);
        wall.cyl(copper, x, y, 0.151, 0.723, 0.723, 0.03, 52, 0, half);
        wall.ring(gold, x, y, 0.182, 0.71, 0.027);
        wall.ring(gold, x, y, 0.203, 0.593, 0.031);
        wall.ring(navy, x, y, 0.188, 0.556, 0.024);
        wall.geo(art.night[view], disk, x, y, 0.17, 0.56, 0.56, 1);
        for (let i = 0; i < 12; i++) {
            const a = (i * turn) / 12;
            wall.ball(gold, x + 0.65 * Math.sin(a), y + 0.65 * Math.cos(a), 0.181, 0.026, 0.026, 0.019);
        }
        for (const s of signs) wall.box(copper, x + s * 0.72, y, 0.19, 0.088, 0.2, 0.114);
    }
    for (const s of signs) {
        port(atelier(batch, 0, -4.3), s * 3.27, 1.925, s === 1 ? 0 : 1);
        if (s === -1) port(atelier(batch, -4.4, 0, half), -2.99, 1.865, 2);
    }
    const door = atelier(batch, 0, 4.3, pi);
    door.box(lacquer, 0, 1.32, 0.051, 1.63, 2.64, 0.116);
    door.box(art.walnut, 0, 1.305, 0.13, 1.37, 2.54, 0.06);
    for (const s of signs) {
        door.box(gold, s * 0.697, 1.296, 0.164, 0.033, 2.59, 0.025);
        door.box(copper, s * 0.59, 1.29, 0.166, 0.01, 2.4, 0.014);
    }
    for (const y of [0.096, 0.9, 2.48]) door.box(copper, 0, y, 0.166, 1.18, 0.015, 0.014);
    door.print(art.plate, 0, 1.76, 0.17, 0.66, 0.33);
    door.round(gold, -0.457, 1.061, 0.191, 0.102, 0.275, 0.052);
    door.round(gold, -0.38, 1.12, 0.254, 0.21, 0.034, 0.048);
}

// Soft pooled velvet around the cabin windows. The crease and the
// pinch at the tie-back change along the height of each panel.
function curtain(batch, f, x, side) {
    const coords = [],
        uv = [],
        ids = [],
        n = 38;
    const at = (i, j) => {
        const v = j / 24,
            u = i / n;
        const pinch = Math.exp(-((v - 0.38) ** 2) / 0.023);
        const x0 = 0.45 * (u - 0.5) * (1 - 0.54 * pinch);
        return [
            x + side * (x0 - 0.094 * pinch),
            0.105 + 3.025 * v + 0.035 * Math.sin(u * 32) * (1 - v),
            -3.99 + 0.067 * Math.cos(u * turn * 4.5) + 0.12 * (1 - v) ** 2 - 0.044 * pinch,
        ];
    };
    for (let j = 0; j <= 24; j++)
        for (let i = 0; i <= n; i++) {
            const k = coords.length / 3,
                p = at(i, j);
            coords.push(...p);
            uv.push(i / n, j / 24);
            if (j && i) ids.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1);
        }
    const drape = new THREE.BufferGeometry();
    drape.setAttribute("position", new THREE.Float32BufferAttribute(coords, 3));
    drape.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    drape.setIndex(side < 0 ? ids.reverse() : ids);
    drape.computeVertexNormals();
    batch.geo(f.wine, drape, 0, 0, 0);
    batch.cyl(f.gold, x - side * 0.094, 1.239, -4, 0.164, 0.164, 0.084, 18);
    batch.cyl(f.copper, x - side * 0.094, 1.18, -4, 0.175, 0.175, 0.026, 18);
}

function mattress(batch, art, f) {
    const { gold, copper, midnight, navy, linen, satin, jade, aqua, soft, honey, sun } = f;
    const { box, round, print, cyl, ball, ring } = atelier(batch);
    print(art.shadow, 0, 0.015, -2.81, 4.02, 4.77, -half);
    for (const s of signs) print(art.shadow, s * 0.813, 0.013, -2.725, 1.75, 3.76, -half);
    // Fan headboard with brass strings around a pleated scallop.
    box(midnight, 0, 1.78, -4.19, 3.56, 2.6, 0.13);
    for (let i = -22; i <= 22; i++) {
        const a = i * 0.069;
        box(
            i % 4 ? copper : gold,
            Math.sin(a) * 1.31,
            1.13 + Math.cos(a) * 1.31,
            -4.104,
            i % 4 ? 0.012 : 0.028,
            1.02,
            0.032,
            0,
            0,
            -a,
        );
    }
    for (const [r, w] of [
        [1.48, 0.021],
        [1.535, 0.01],
        [1.866, 0.014],
    ])
        ring(gold, 0, 1.13, -4.091, r, w);
    for (let j = -5; j <= 5; j++) {
        const h = 1.59 - 0.029 * j * j;
        round(gold, j * 0.215, 0.426 + h * 0.5, -4.013, 0.232, h, 0.124, 0.11);
        round(j % 2 ? jade : satin, j * 0.215, 0.413 + h * 0.5, -3.965, 0.207, h - 0.012, 0.16, 0.104);
    }
    round(f.lacquer, 0, 0.26, -2.856, 2.31, 0.42, 2.54, 0.076);
    round(gold, 0, 0.206, -2.856, 2.32, 0.041, 2.55);
    round(linen, 0, 0.568, -2.843, 2.268, 0.32, 2.472, 0.14);
    round(soft, 0, 0.747, -2.834, 2.292, 0.16, 2.474, 0.08);
    round(linen, 0, 0.843, -3.132, 2.275, 0.115, 0.305, 0.048);
    round(jade, 0, 0.835, -2.06, 2.32, 0.113, 0.81, 0.048);
    for (const dz of [-0.36, 0.36]) box(gold, 0, 0.897, -2.06 + dz, 2.246, 0.01, 0.03);
    for (let i = -5; i <= 5; i++) box(aqua, i * 0.184, 0.897, -2.05, 0.109, 0.009, 0.109, 0.785);
    for (const side of signs) {
        round(soft, side * 0.51, 0.966, -3.682, 0.957, 0.48, 0.322, 0.125, 0, -0.308, side * 0.04);
        round(f.wine, side * 0.68, 0.98, -3.432, 0.392, 0.363, 0.218, 0.103, 0, -0.14, side * 0.107);
        ball(gold, side * 0.68, 0.984, -3.319, 0.027, 0.027, 0.016);
        const x = side * 1.673;
        print(art.shadow, x, 0.009, -3.716, 1.6, 1.45, -half);
        round(f.lacquer, x, 0.416, -3.854, 0.76, 0.687, 0.686, 0.049);
        for (const y of [0.323, 0.567]) {
            box(art.walnut, x, y, -3.495, 0.715, 0.226, 0.061);
            ball(gold, x, y, -3.432, 0.036, 0.036, 0.027);
        }
        round(gold, x, 0.76, -3.854, 0.8, 0.035, 0.71);
        round(f.teak, x, 0.795, -3.854, 0.802, 0.052, 0.72);
        print(art.pool, x, 1.59, -4.207, 1.87, 2.91);
        cyl(gold, x, 0.841, -3.781, 0.118, 0.164, 0.043);
        cyl(gold, x, 1.11, -3.781, 0.028, 0.028, 0.55);
        cyl(f.shade, x, 1.484, -3.781, 0.178, 0.28, 0.391, 40);
        cyl(gold, x, 1.68, -3.781, 0.193, 0.193, 0.029);
        cyl(gold, x, 1.297, -3.781, 0.28, 0.283, 0.024);
        for (let i = 0; i < 20; i++) {
            const a = (i * turn) / 20;
            box(honey, x + Math.sin(a) * 0.232, 1.489, -3.781 + Math.cos(a) * 0.232, 0.012, 0.392, 0.012, a, -0.25);
        }
        ball(sun, x, 1.225, -3.781, 0.065, 0.08, 0.065);
        curtain(batch, f, side * 2.451, side);
        curtain(batch, f, side * 4.074, -side);
    }
    round(satin, 0, 0.999, -3.473, 0.638, 0.373, 0.222, 0.094, 0, -0.29);
    for (let i = -1; i <= 1; i++) ball(gold, i * 0.18, 1.011, -3.344, 0.021, 0.021, 0.012);
}

// The steamer trunk closes with twin latches and two saddle straps.
// Three hotel labels on the lid and three on the face stay legible at eye level.
function luggage(batch, art, f) {
    const { box, round, print, cyl, ball, curve } = atelier(batch, 0, -1.15);
    print(art.shadow, 0, 0.013, 0, 2.62, 1.46, -half);
    for (const x of [-0.65, -0.32, 0, 0.32, 0.65]) print(art.shadow, x, 0.012, 0, 0.982, 1.5, -half);
    round(f.teak, 0, 0.311, 0, 1.53, 0.54, 0.754, 0.054);
    round(f.wood, 0, 0.668, 0, 1.536, 0.17, 0.765, 0.046);
    for (const y of [0.075, 0.576, 0.61, 0.728]) round(f.lacquer, 0, y, 0, 1.562, 0.035, 0.79);
    for (const side of signs) {
        const x = side * 0.414;
        round(f.lacquer, x, 0.41, 0, 0.105, 0.72, 0.8, 0.016);
        box(f.gold, x, 0.532, 0.411, 0.148, 0.159, 0.039);
        box(f.teak, x, 0.532, 0.435, 0.103, 0.112, 0.014);
        box(f.copper, x, 0.564, 0.451, 0.079, 0.177, 0.024);
        ball(f.gold, x, 0.51, 0.469, 0.013, 0.015, 0.006);
        for (const y of [0.159, 0.249, 0.339]) ball(f.copper, x, y, 0.402, 0.014, 0.014, 0.006);
        for (const sz of signs) {
            const edge = side * 0.719;
            round(f.lacquer, edge, 0.408, sz * 0.34, 0.112, 0.667, 0.105);
            for (const y of [0.095, 0.683]) {
                round(f.copper, edge, y, sz * 0.34, 0.14, 0.134, 0.143, 0.034);
                ball(f.gold, edge, y, sz * 0.411, 0.017, 0.017, 0.008);
            }
        }
        for (let j = -3; j <= 3; j++) ball(f.gold, 0.753 * side, 0.366, 0.079 * j, 0.029, 0.012, 0.012);
        box(f.copper, side * 0.185, 0.444, 0.397, 0.086, 0.083, 0.024);
    }
    curve(
        f.lacquer,
        [
            [-0.183, 0.446, 0.403],
            [-0.149, 0.428, 0.476],
            [-0.094, 0.423, 0.515],
            [0.094, 0.423, 0.515],
            [0.149, 0.428, 0.476],
            [0.183, 0.446, 0.403],
        ],
        0.022,
    );
    for (const x of [-0.583, 0, 0.583]) ball(f.gold, x, 0.578, 0.397, 0.016, 0.016, 0.007);
    box(f.gold, 0, 0.573, 0.401, 0.131, 0.097, 0.023);
    box(f.lacquer, 0, 0.565, 0.415, 0.014, 0.033, 0.008);
    ball(f.lacquer, 0, 0.579, 0.416, 0.015, 0.015, 0.005);
    for (const [i, x, y, w, angle] of [
        [0, -0.55, 0.393, 0.192, 0.112],
        [1, 0.036, 0.206, 0.327, -0.071],
        [2, 0.562, 0.272, 0.183, 0.177],
    ]) {
        print(art.cards[i], x, y, 0.378, w, w * 0.625, 0, angle);
    }
    for (const [i, x, z, w, a] of [
        [3, -0.549, -0.128, 0.185, -0.162],
        [4, -0.039, 0.032, 0.454, 0.195],
        [5, 0.549, 0.11, 0.186, 0.184],
    ]) {
        print(art.cards[i], x, 0.755, z, w, w * 0.625, -half, a);
    }
}

function table(w, art, f) {
    const { box, round, print, ball, cyl } = w;
    print(art.shadow, 0, 0.012, 0.52, 3.75, 1.723, -half);
    round(f.lacquer, 0, 0.811, 0.489, 2.51, 0.182, 0.867, 0.068);
    round(f.gold, 0, 0.883, 0.489, 2.518, 0.026, 0.874, 0.01);
    round(art.walnut, 0, 0.919, 0.489, 2.52, 0.053, 0.874, 0.026);
    box(f.lacquer, 0, 0.609, 0.375, 2.261, 0.327, 0.087);
    for (const s of signs) {
        const x = s * 0.891;
        round(f.teak, x, 0.419, 0.46, 0.567, 0.654, 0.739);
        round(f.lacquer, x, 0.11, 0.46, 0.566, 0.122, 0.736);
        for (const y of [0.25, 0.44, 0.63]) {
            box(art.walnut, x, y, 0.837, 0.529, 0.157, 0.062);
            round(f.gold, x, y, 0.891, 0.167, 0.031, 0.051);
        }
        cyl(f.copper, x, 0.071, 0.435, 0.162, 0.248, 0.11);
    }
}

function dressing(batch, scene, quality, art, f, file) {
    const w = atelier(batch, -4.4, -0.45, half);
    const { box, round, ball, cyl, ring, geo, print } = w;
    table(w, art, f);
    // Recessed glass behind a wreath of tiny lamps.
    for (const s of signs) {
        for (let i = 0; i < 4; i++) {
            const h = 1.68 - 0.19 * i;
            box(i % 2 ? f.jade : f.teak, s * (0.83 + i * 0.132), 0.91 + h * 0.5, 0.136, 0.177, h, 0.123);
            box(f.copper, s * (0.89 + i * 0.132), 0.91 + h * 0.5, 0.211, 0.018, h, 0.035);
        }
    }
    cyl(f.lacquer, 0, 1.936, 0.178, 1.03, 1.03, 0.146, 64, 0, half);
    ring(f.gold, 0, 1.936, 0.259, 0.989, 0.034);
    ring(f.copper, 0, 1.936, 0.262, 0.794, 0.035);
    ring(f.gold, 0, 1.936, 0.276, 0.824, 0.014);
    if (!quality.low) {
        const mirror = new Reflector(new THREE.CircleGeometry(0.797, 64), {
            textureWidth: 768,
            textureHeight: 512,
            multisample: 0,
            color: 0x87868f,
            clipBias: 0.001,
        });
        mirror.name = "Suite 47 · dressing mirror";
        mirror.rotation.y = half;
        mirror.position.set(-4.125, 1.936, -0.45);
        scene.add(mirror);
    } else {
        geo(art.frosted, disk, 0, 1.936, 0.262, 0.785, 0.785, 1);
    }
    for (let j = 0; j < 22; j++) {
        const a = (turn * j) / 22,
            x = 0.907 * Math.sin(a),
            y = 1.936 + 0.907 * Math.cos(a);
        ball(f.copper, x, y, 0.268, 0.071, 0.071, 0.047);
        ball(f.sun, x, y, 0.322, 0.049, 0.049, 0.051);
        print(art.pool, x, y, 0.358, 0.249, 0.249);
    }
    print(art.shadow, 0, 0.948, 0.622, 0.723, 0.502, -half);
    print(art.shadow, 0.801, 0.948, 0.429, 0.82, 0.369, -half);
    // Scalloped red velvet jewelry box with an open lid.
    round(f.lacquer, 0.007, 0.982, 0.628, 0.413, 0.065, 0.254, 0.024);
    round(f.wine, 0.007, 1.019, 0.628, 0.378, 0.033, 0.227, 0.018);
    round(f.gold, 0.007, 1.018, 0.766, 0.052, 0.053, 0.017);
    round(f.lacquer, 0.007, 1.133, 0.475, 0.414, 0.243, 0.049, 0.023, 0, -0.18);
    round(f.wine, 0.007, 1.133, 0.501, 0.389, 0.218, 0.028, 0.013, 0, -0.18);
    for (let i = 0; i < 18; i++) {
        const a = (turn * i) / 18;
        ball(f.soft, 0.077 * Math.cos(a), 1.048, 0.622 + 0.05 * Math.sin(a), 0.011, 0.011, 0.011);
    }
    // The dressing table is crowded with differently cut glass bottles.
    function perfume(x, z, r, h, color, n = 8) {
        print(art.shadow, x, 0.949, z, r * 3.6, r * 3.4, -half);
        cyl(color, x, 0.947 + h / 2, z, r * 0.917, r, h, n);
        cyl(color, x, 0.946 + h, z, r * 0.4, r * 0.928, h * 0.2, n);
        cyl(f.gold, x, 0.947 + h * 1.148, z, r * 0.38, r * 0.4, h * 0.16);
        cyl(f.gold, x, 0.948 + h * 0.466, z, r * 0.993, r * 0.995, 0.029, n);
        ball(color, x, 0.947 + h * 1.351, z, r * 0.578, r * 0.447, r * 0.55);
    }
    for (const [x, z, r, h, color, n] of [
        [-0.951, 0.45, 0.077, 0.152, f.aqua, 12],
        [-0.705, 0.574, 0.069, 0.214, f.glass, 6],
        [-0.942, 0.684, 0.099, 0.128, f.ruby, 8],
        [-0.484, 0.494, 0.067, 0.135, f.honey, 8],
        [0.405, 0.44, 0.059, 0.236, f.leaf, 7],
    ])
        perfume(x, z, r, h, color, n);
    cyl(f.lacquer, -0.384, 1.013, 0.78, 0.028, 0.028, 0.125);
    cyl(f.gold, -0.384, 1.092, 0.78, 0.024, 0.024, 0.051);
    cyl(f.rose, -0.384, 1.14, 0.78, 0.015, 0.021, 0.048);
    cyl(f.copper, 0.388, 0.963, 0.78, 0.087, 0.087, 0.033);
    cyl(f.soft, 0.388, 0.981, 0.78, 0.08, 0.08, 0.01);
    // Three stamped postcards in a brass wire holder.
    box(f.gold, 0.873, 0.966, 0.42, 0.689, 0.039, 0.095);
    for (let i = 0; i < 3; i++) {
        const x = 0.682 + i * 0.194;
        round(f.sand, x, 1.063 + i * 0.019, 0.4 + 0.028 * i, 0.241, 0.167, 0.015, 0.009, 0, -0.339, (i - 1) * -0.15);
        print(art.cards[file.trip[i]], x, 1.065 + i * 0.019, 0.411 + 0.028 * i, 0.227, 0.145, -0.339, (i - 1) * -0.15);
    }
}

function writing(batch, art, f) {
    const w = atelier(batch, 4.4, -0.75, -half);
    const { box, round, print, curve, ball, cyl, ring, geo } = w;
    table(w, art, f);
    const z = 0.571;
    print(art.shadow, 0, 0.949, z, 0.874, 0.65, -half);
    print(art.shadow, 0, 0.95, z, 0.591, 0.548, -half);
    print(art.shadow, -0.75, 0.95, 0.552, 0.877, 0.846, -half);
    // Bakelite desk set. Dial and finger stop are tipped toward the player.
    round(f.black, 0, 0.993, z, 0.422, 0.084, 0.351, 0.038);
    round(f.copper, 0, 1.007, z, 0.419, 0.014, 0.349, 0.009);
    round(f.black, 0, 1.057, z - 0.03, 0.351, 0.146, 0.28, 0.065);
    round(f.black, 0, 1.137, z - 0.094, 0.305, 0.163, 0.165, 0.061);
    for (const s of signs) {
        round(f.black, s * 0.103, 1.194, z - 0.08, 0.047, 0.112, 0.126, 0.02);
        // Receiver cups with rolled lips.
        cyl(f.black, s * 0.198, 1.238, z - 0.079, 0.052, 0.078, 0.103, 24, 0, 0, -s * 0.223);
        cyl(f.black, s * 0.184, 1.182, z - 0.079, 0.085, 0.085, 0.031, 24, 0, 0, -s * 0.223);
        cyl(f.copper, s * 0.182, 1.166, z - 0.079, 0.079, 0.079, 0.008, 24, 0, 0, -s * 0.223);
        ball(f.black, s * 0.206, 1.29, z - 0.079, 0.052, 0.026, 0.052);
    }
    curve(
        f.black,
        [
            [-0.209, 1.272, z - 0.079],
            [-0.161, 1.288, z - 0.079],
            [0, 1.266, z - 0.079],
            [0.161, 1.288, z - 0.079],
            [0.209, 1.272, z - 0.079],
        ],
        0.032,
    );
    const bend = -0.845;
    const y = 1.098,
        cz = z + 0.086;
    const polar = (a, r, height) => [
        Math.cos(a) * r,
        y + Math.sin(a) * r * Math.cos(bend) - Math.sin(bend) * height,
        cz + Math.sin(a) * r * Math.sin(bend) + Math.cos(bend) * height,
    ];
    cyl(f.black, 0, y, cz, 0.129, 0.129, 0.036, 40, 0, bend + half);
    geo(art.dial, disk, ...polar(0, 0, 0.02), 0.12, 0.12, 1, 0, bend);
    ring(f.gold, 0, y + 0.016, cz + 0.013, 0.122, 0.008, bend);
    ring(f.copper, 0, y + 0.016, cz + 0.013, 0.057, 0.004, bend);
    for (let j = 0; j < 10; j++) {
        const a = 1.17 - j * 0.545;
        cyl(f.gold, ...polar(a, 0.077, 0.023), 0.016, 0.016, 0.007, 14, 0, bend + half);
        cyl(f.black, ...polar(a, 0.077, 0.028), 0.0131, 0.0131, 0.005, 14, 0, bend + half);
    }
    box(f.gold, ...polar(-0.704, 0.089, 0.032), 0.045, 0.013, 0.012, 0, bend, -0.704);
    const cord = [];
    for (let i = 0; i <= 130; i++) {
        const u = i / 130;
        cord.push([
            -0.233 - 0.125 * Math.sin(pi * u) - 0.018 * Math.sin(54 * pi * u),
            1.271 - 0.3 * Math.sin(u * half) + 0.011 * Math.sin(54 * pi * u),
            0.471 - 0.119 * u + 0.02 * Math.cos(54 * pi * u),
        ]);
    }
    cord.push([-0.25, 0.967, 0.342], [-0.156, 0.974, 0.459]);
    curve(f.black, cord, 0.0078, 156);
    // Desk lamp with an emerald banker's shade and paper folio.
    cyl(f.gold, 0.851, 0.986, 0.431, 0.085, 0.16, 0.055);
    cyl(f.copper, 0.851, 1.215, 0.431, 0.026, 0.026, 0.446);
    for (const s of signs) {
        curve(
            f.gold,
            [
                [0.851, 1.264, 0.431],
                [0.851 + s * 0.154, 1.277, 0.431],
                [0.851 + s * 0.2, 1.353, 0.431],
                [0.851 + s * 0.2, 1.558, 0.431],
            ],
            0.012,
        );
    }
    round(f.leaf, 0.851, 1.58, 0.431, 0.436, 0.187, 0.231, 0.088);
    round(f.gold, 0.851, 1.517, 0.431, 0.444, 0.015, 0.223);
    round(f.sun, 0.851, 1.495, 0.431, 0.418, 0.039, 0.186);
    print(art.pool, 0.851, 0.949, 0.458, 0.845, 0.833, -half);
    for (let i = 0; i < 5; i++)
        round(i === 4 ? f.soft : f.sand, -0.761, 0.951 + i * 0.004, 0.556, 0.474, 0.005, 0.516, 0.002, 0.074 * i);
    for (let i = 0; i < 6; i++) box(f.sand, -0.758 + 0.017 * i, 0.974, 0.428 + 0.046 * i, 0.293, 0.002, 0.003, 0.29);
    cyl(f.lacquer, -0.482, 0.989, 0.614, 0.011, 0.013, 0.338, 12, 0.94, half);
    cyl(f.gold, -0.329, 0.989, 0.723, 0.001, 0.012, 0.031, 12, 0.94, half);
    // Vintage silk-screened destination prints.
    for (const s of signs) {
        const x = 0.631 * s;
        box(f.lacquer, x, 2.097, 0.083, 1.17, 1.019, 0.128);
        box(f.gold, x, 2.097, 0.152, 1.128, 0.988, 0.024);
        box(f.linen, x, 2.097, 0.171, 1.091, 0.952, 0.016);
        print(art.cards[s === 1 ? 4 : 3], x, 2.097, 0.186, 0.959, 0.599);
    }
}

// A quiet reading corner opposite the little walnut wardrobe.
function corners(batch, art, f) {
    const { box, cyl, round, ball, print } = atelier(batch, -4.4, 3, half);
    print(art.shadow, 0, 0.009, 0.693, 3.495, 2.4, -half);
    round(f.teak, 0, 0.276, 0.648, 2.102, 0.308, 1.026, 0.122);
    round(f.gold, 0, 0.362, 0.648, 2.113, 0.028, 1.036, 0.012);
    round(f.jade, 0, 0.517, 0.667, 2, 0.31, 1.033, 0.126);
    round(f.satin, 0, 0.862, 0.336, 2.14, 1.067, 0.386, 0.178, 0, -0.18);
    for (const s of signs) {
        round(f.jade, s * 0.987, 0.68, 0.66, 0.268, 0.653, 1.137, 0.132);
        round(f.sand, s * 0.659, 0.864, 0.817, 0.403, 0.454, 0.237, 0.089, 0, -0.308, s * 0.13);
        ball(f.gold, s * 0.662, 0.878, 0.946, 0.025, 0.025, 0.017);
    }
    for (let i = -2; i <= 2; i++) ball(f.copper, i * 0.186, 1.067, 0.506, 0.022, 0.022, 0.024);

    // Brass wall sconces either side of the cabin door.
    const endWall = atelier(batch, 0, 4.3, pi);
    for (const s of signs) {
        const x = 1.606 * s;
        endWall.box(f.midnight, x, 1.868, 0.052, 0.286, 0.633, 0.084);
        endWall.box(f.copper, x, 1.868, 0.107, 0.271, 0.602, 0.044);
        endWall.print(art.pool, x, 1.868, 0.13, 1.361, 1.921);
        endWall.cyl(f.shade, x, 1.895, 0.216, 0.1, 0.078, 0.421);
        for (const dy of [-0.215, 0.215]) endWall.cyl(f.gold, x, 1.895 + dy, 0.216, 0.113, 0.113, 0.033);
    }
    // A book and a tiny low tea table.
    cyl(f.gold, 0, 0.066, 1.421, 0.18, 0.218, 0.061);
    cyl(f.teak, 0, 0.31, 1.421, 0.052, 0.084, 0.49);
    cyl(f.gold, 0, 0.569, 1.421, 0.295, 0.305, 0.044, 32);
    cyl(f.lacquer, 0, 0.596, 1.421, 0.288, 0.288, 0.037, 32);
    round(f.wine, -0.055, 0.657, 1.379, 0.349, 0.085, 0.231, 0.013, 0.261);
    round(f.linen, -0.049, 0.658, 1.386, 0.345, 0.066, 0.234, 0.012, 0.261);
    round(f.gold, -0.055, 0.7, 1.379, 0.217, 0.003, 0.096, 0.001, 0.261);
    cyl(f.soft, 0.158, 0.668, 1.534, 0.067, 0.045, 0.123);
    cyl(f.teak, 0.158, 0.731, 1.534, 0.06, 0.06, 0.003);
    cyl(f.soft, 0.158, 0.628, 1.534, 0.094, 0.072, 0.026);
    ball(f.soft, 0.215, 0.685, 1.534, 0.044, 0.027, 0.011);
    const c = atelier(batch, 4.4, 3.517, -half);
    c.print(art.shadow, 0, 0.012, 0.876, 2.573, 3.92, -half);
    c.round(f.lacquer, 0, 1.37, 0.819, 1.349, 2.652, 1.575, 0.092);
    c.round(f.gold, 0, 2.61, 0.819, 1.382, 0.068, 1.618);
    c.round(f.gold, 0, 0.172, 0.819, 1.368, 0.037, 1.607);
    for (const s of signs) {
        c.box(art.walnut, 0.32 * s, 1.391, 1.6, 0.619, 2.232, 0.048);
        c.box(f.copper, s * 0.561, 1.396, 1.63, 0.021, 2.129, 0.022);
        c.round(f.gold, s * 0.104, 1.317, 1.653, 0.046, 0.312, 0.067);
    }
    c.box(art.walnut, 0, 1.38, 0.029, 1.265, 2.407, 0.026);
    for (const x of [-0.84, 0.84]) c.box(art.walnut, x * 0.791, 1.39, 0.799, 0.039, 2.292, 1.427);
}

export function buildSuite(scene, quality = {}, file = cases[0]) {
    const art = cabinArt(quality.low),
        f = palette(),
        batch = boxBatch();
    const root = new THREE.Group();
    root.name = "Suite 47 · S.S. Marigold";
    scene.add(root);
    shell(batch, art, f);
    mattress(batch, art, f);
    dressing(batch, root, quality, art, f, file);
    luggage(batch, art, f);
    writing(batch, art, f);
    corners(batch, art, f);
    batch.flush(root);
    function lamp(x, y, z, color, lux, range) {
        const light = new THREE.PointLight(color, lux, range, 1.7);
        light.position.set(x, y, z);
        root.add(light);
        return light;
    }
    lamp(0.22, 2.634, 0.161, 0xffc681, 5.6, 6.35);
    lamp(-3.027, 2.111, -0.24, 0xffd692, 3.9, 4.12);
    lamp(3.286, 1.49, -0.181, 0xffd39e, 2.76, 3.79);
    const bed = lamp(0, 2.437, -2.511, 0xffc083, 4.8, 4.45);
    return {
        bounds,
        blocks,
        spawn: [0, 3.67, 0, 1.438, -2.8],
        points: { vanity: [-3.74, 1.12, -0.45], trunk: [0, 0.57, -0.761], phone: [3.82, 1.07, -0.75] },
        update(t, reduced) {
            bed.intensity = 4.8 + (reduced ? 0 : 0.11 * Math.sin(0.826 * t));
        },
    };
}
