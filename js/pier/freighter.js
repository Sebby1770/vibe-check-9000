// S.S. Marigold. The original Pier 47 hull, funnel and bridge supply its
// silhouette from town. Add three ship batches and two crane batches up close.
import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { artwork } from "../openworld/belmont-art.js";
import { SITES } from "../openworld/layout.js";

const sides = [-1, 1],
    half = Math.PI / 2;
const paint = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x0f0c0c });
const light = new THREE.MeshBasicMaterial({ vertexColors: true });
const tone = (color, material = paint) => ({ material, tint: new THREE.Color(color) });
const midnight = tone(0x17263b),
    black = tone(0x0a111f),
    rust = tone(0xa23629),
    cream = tone(0xffebb8),
    brass = tone(0xe8a64a),
    timber = tone(0x995535),
    iron = tone(0x61747d),
    canvas = tone(0x3c736f),
    orange = tone(0xff792e);
const glow = (r, g, b) => tone(new THREE.Color(r, g, b), light);
const straw = glow(2.18, 1.33, 0.51),
    ivory = glow(1.43, 1.39, 1.06),
    green = glow(0.06, 2.8, 1.39),
    red = glow(3.3, 0.12, 0.05);
const ellipsoid = new THREE.SphereGeometry(1, 10, 6),
    plane = new THREE.PlaneGeometry();

// Neck the stem in towards the waterline and round off the transom.
const sheer = [
    [-72, 0.14],
    [-70, 2.6],
    [-65.4, 6.2],
    [-60, 8.17],
    [60, 8.17],
    [62.3, 6.7],
    [63.2, 4.8],
];
function hullLayer(batch, finish, y0, y1, cap, stations = sheer) {
    const positions = [];
    const xyz = ([x, z], y, s) => [x + Math.max(0, -60 - x) * (4.68 - y) * 0.052, y, z * s];
    for (let i = 1; i < stations.length; i++) {
        const a = stations[i - 1],
            b = stations[i];
        for (const s of sides) {
            const ll = xyz(a, y0, s),
                lr = xyz(b, y0, s),
                ul = xyz(a, y1, s),
                ur = xyz(b, y1, s);
            if (s === 1) positions.push(...ll, ...lr, ...ur, ...ll, ...ur, ...ul);
            else positions.push(...ll, ...ul, ...ur, ...ll, ...ur, ...lr);
        }
        if (cap) {
            const ll = xyz(a, y1, 1),
                lr = xyz(b, y1, 1),
                ul = xyz(a, y1, -1),
                ur = xyz(b, y1, -1);
            positions.push(...ll, ...lr, ...ur, ...ll, ...ur, ...ul);
        }
    }
    for (const i of [0, stations.length - 1]) {
        const p = stations[i],
            s = i ? -1 : 1;
        const a = xyz(p, y0, s),
            b = xyz(p, y1, s),
            c = xyz(p, y1, -s),
            d = xyz(p, y0, -s);
        positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    batch.geo(finish, geometry, 0, 0, 0);
}

function spar(batch, color, a, b, size) {
    const [x, y, z] = a,
        [u, v, w] = b,
        dx = u - x,
        dy = v - y,
        dz = w - z;
    batch.box(
        color,
        (x + u) / 2,
        (y + v) / 2,
        (z + w) / 2,
        size,
        size,
        Math.hypot(dx, dy, dz),
        Math.atan2(dx, dz),
        -Math.atan2(dy, Math.hypot(dx, dz)),
    );
}

function shipName() {
    const map = artwork(1024, 128, (g, w, h) => {
        g.fillStyle = "#112034";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#ffdc8a";
        g.fillRect(8, 9, w - 16, 4);
        g.fillRect(8, h - 13, w - 16, 4);
        g.fillStyle = "#ffe9b7";
        g.textAlign = "center";
        g.font = "bold 97px Georgia, serif";
        g.fillText("S.S.  M A R I G O L D", 512, 98, 980);
    });
    return new THREE.MeshBasicMaterial({ map });
}

function hull(b) {
    const { box, cyl, geo } = b;
    const name = shipName();
    hullLayer(b, rust, -1.59, -0.38);
    hullLayer(b, midnight, -0.38, 4.51);
    hullLayer(b, brass, 4.51, 4.68, true);
    box(timber, 0, 4.731, 0, 120, 0.1, 16.28);
    hullLayer(b, midnight, 4.53, 6.03, true, [...sheer.slice(0, 4), [-45.8, 8.17]]);
    box(cream, -53, 6.04, 0, 14.4, 0.14, 16.32);
    for (const s of sides) {
        // Raked bulwark and the ship's bell forward.
        spar(b, cream, [-72.8, 6.1, s * 0.2], [-65.4, 6.1, s * 6.2], 0.19);
        spar(b, cream, [-65.4, 6.1, s * 6.2], [-60, 6.1, s * 8.14], 0.19);
        geo(name, plane, -51.5, 3.12, 8.201 * s, 15.9, 1.99, 1, s > 0 ? 0 : Math.PI);
        for (let i = 0; i < 31; i++) {
            const x = -40.4 + 3.24 * i;
            cyl(iron, x, 2.916, s * 8.221, 0.397, 0.397, 0.131, 9, 0, half);
            cyl((i + 2) % 5 === 0 ? black : i % 4 ? straw : ivory, x, 2.916, s * 8.296, 0.257, 0.257, 0.04, 9, 0, half);
        }
        box(black, 0, 0.68, s * 8.196, 120, 0.265, 0.259);
        // The two rails break at the raised forecastle.
        for (const [cx, y, w] of [
            [-52.83, 6.19, 14.23],
            [7.5, 4.83, 106.5],
        ]) {
            for (const h of [0.56, 1.04]) box(cream, cx, y + h, s * 7.95, w, 0.073, 0.083);
            for (let i = 0; i <= w; i += 3.5) box(cream, cx - w / 2 + i, y + 0.5, s * 7.95, 0.083, 1.085, 0.083);
        }
        for (const [x, bit] of [
            [-53, -65],
            [-21, -37],
            [10, 5],
            [47, 61],
        ]) {
            // Hawser leading to the mooring bitts on the original dock.
            const y = x < -45 ? 6.4 : 5;
            cyl(black, x, y, s * 7.23, 0.41, 0.41, 0.82, 8);
            if (s < 0) spar(b, iron, [x, y + 0.37, -7.23], [bit, 0.46, -16.6], 0.13);
        }
        for (const x of [-57, -36, -13, 10, 32, 57]) {
            box(brass, x, 5.956, s * 7.94, 0.258, 0.527, 0.257);
            box(straw, x, 6.277, s * 7.94, 0.361, 0.281, 0.365);
        }
    }
    box(cream, -66.2, 7.83, 0, 0.175, 3.7, 0.175);
    box(ivory, -66.2, 9.83, 0, 0.333, 0.317, 0.339);
    for (const off of sides) {
        box(iron, -60.5, 6.53, off * 2.42, 2.45, 0.84, 1.85);
        cyl(black, -60.5, 7.13, off * 2.42, 1, 0.793, 0.44, 10);
    }
}

function bridge(b) {
    const { box, cyl, geo } = b;
    // Two promenade decks sit just outside the existing cream accommodation block.
    for (const y of [7.63, 10.63]) {
        box(cream, 46, y, 0, 17.2, 0.239, 14.74);
        for (const s of sides) {
            box(iron, 46, y - 0.19, s * 7.283, 17.08, 0.175, 0.154);
            box(cream, 46, y + 0.929, s * 7.147, 16.72, 0.091, 0.087);
            for (let i = -4; i <= 4; i++) {
                const x = 46 + i * 1.803;
                box(black, x, y - 1.27, s * 6.562, 1.225, 1.251, 0.133);
                box((i + 4) % 4 ? straw : iron, x, y - 1.255, s * 6.657, 0.815, 0.76, 0.042);
                box(cream, x, y + 0.48, s * 7.147, 0.077, 0.96, 0.089);
            }
        }
    }
    box(cream, 41.17, 11.937, 0, 7.389, 2.57, 11.22);
    box(canvas, 41.17, 13.33, 0, 8.279, 0.272, 12.393);
    for (const s of sides) {
        box(midnight, 41.17, 12.277, s * 5.74, 7.34, 1.34, 0.236);
        for (let i = -2; i <= 2; i++) box(i % 2 ? ivory : straw, 41.17 + i * 1.46, 12.28, s * 5.87, 1.178, 0.896, 0.089);
        box(s < 0 ? green : red, 38.1, 13.674, s * 5.901, 0.614, 0.458, 0.471);
        // Slung clinker lifeboats with white canvas covers and davits.
        for (const k of sides) {
            box(cream, 49.89 + 2.779 * k, 11.878, s * 5.24, 0.166, 2.441, 0.166);
            spar(b, cream, [49.89 + 2.779 * k, 13.057, s * 5.24], [49.89 + 2.779 * k, 13.714, s * 6.578], 0.173);
            box(iron, 49.89 + 2.779 * k, 12.65, s * 6.575, 0.078, 2.17, 0.078);
        }
        geo(orange, ellipsoid, 49.89, 11.65, s * 6.58, 3.95, 0.783, 1.061);
        geo(cream, ellipsoid, 49.89, 12.14, s * 6.58, 3.611, 0.357, 1.02);
        for (const x of [54.8, 58.75]) {
            cyl(cream, x, 6.33, s * 4.1, 0.39, 0.4, 3.19, 10);
            cyl(brass, x, 7.81, s * 4.1, 0.632, 0.366, 1.181, 10, 0, 0, half);
            cyl(black, x - 0.613, 7.81, s * 4.1, 0.523, 0.523, 0.086, 10, 0, 0, half);
        }
    }
    box(midnight, 37.416, 12.26, 0, 0.144, 1.385, 11.389);
    for (let i = -3; i <= 3; i++) box(straw, 37.3, 12.26, i * 1.527, 0.136, 0.97, 1.127);
    // A black-topped vermilion funnel fitting around the square core.
    cyl(rust, 48, 14.69, 0, 2.38, 2.45, 8.13, 16);
    cyl(orange, 48, 15.753, 0, 2.427, 2.44, 2.44, 16);
    cyl(cream, 48, 15.741, 0, 2.484, 2.494, 0.461, 16);
    cyl(black, 48, 18.252, 0, 2.551, 2.551, 1.25, 16);
    for (const k of sides) spar(b, iron, [48, 17.5, k * 2.16], [53.5, 10.791, k * 4.45], 0.078);
    box(cream, 40, 15.23, 0, 0.228, 4.32, 0.228);
    box(brass, 40, 17.18, 0, 0.141, 0.157, 4.28);
    box(red, 40, 17.64, 0, 0.356, 0.468, 0.356);
}

function cargo(b) {
    const { box, cyl } = b;
    // Wooden hatch covers with steel battens and canvas hatch coamings.
    for (const x of [-36.2, -13.24, 8.23, 30.355]) {
        box(midnight, x, 5.235, 0, 14.53, 1.096, 9.675);
        box(canvas, x, 5.775, 0, 14.26, 0.328, 9.334);
        for (let i = -3; i <= 3; i++) box(iron, x + i * 2.106, 5.949, 0, 0.147, 0.097, 9.364);
        for (const s of sides) box(brass, x, 5.88, s * 4.65, 14.443, 0.19, 0.119);
    }
    for (const [x, height] of [
        [-24.7, 24.5],
        [19.5, 21.87],
    ]) {
        cyl(brass, x, (height + 4.766) / 2, 0, 0.142, 0.318, height - 4.766, 10);
        box(cream, x, height - 4.68, 0, 0.211, 0.211, 8.051);
        box(midnight, x, height - 6.535, 0, 2.73, 0.41, 2.731);
        box(ivory, x, height + 0.115, 0, 0.413, 0.496, 0.41);
        box(orange, x + 1.563, height - 0.773, 0, 3.135, 1.27, 0.09);
        box(cream, x + 2.016, height - 0.773, 0, 0.391, 1.31, 0.112);
        for (const s of sides) {
            const boom = [x + 11.42 * s, 14.17, 3.79 * s];
            spar(b, brass, [x, 6.31, s * 0.371], boom, 0.262);
            spar(b, iron, [x, height - 1.902, 0], boom, 0.072);
            spar(b, iron, [x, height - 4.76, 3.82 * s], [x + 1, 5.23, 7.17 * s], 0.085);
            spar(b, iron, boom, [boom[0], 10.478, boom[2]], 0.057);
            box(black, boom[0], 10.477, boom[2], 0.33, 0.563, 0.262);
            box(straw, x, height - 4.69, s * 4.01, 0.427, 0.427, 0.375);
        }
    }
    const wires = [
        [-66.2, 9.59, 0],
        [-24.7, 23.39, 0],
        [19.5, 20.65, 0],
        [40, 17.18, 0],
    ];
    for (let j = 1; j < wires.length; j++) {
        const [x, y] = wires[j - 1],
            [X, Y] = wires[j];
        let last = wires[j - 1];
        for (let i = 1; i <= 14; i++) {
            const t = i / 14,
                p = [x + (X - x) * t, y + (Y - y) * t - 8 * t * (1 - t), 0];
            spar(b, iron, last, p, 0.067);
            if (i < 14) box(i % 3 === 0 ? ivory : straw, p[0], p[1] - 0.134, 0, 0.189, 0.299, 0.182);
            last = p;
        }
    }
}

function cranes(b) {
    const { box, cyl } = b;
    // The two pier gantries are visible against the freighter from the wheel.
    for (const x of [420, 470]) {
        box(brass, x, 14.59, 23, 8.168, 1.266, 12.255);
        box(orange, x, 15.64, 37, 1.314, 1.325, 30.212);
        box(straw, x, 14.137, 16.839, 7.711, 0.132, 0.114);
        box(cream, x - 1.92, 16.338, 20, 2.391, 2.613, 3.72);
        box(midnight, x - 1.92, 16.688, 18.041, 2.285, 1.33, 0.262);
        box(ivory, x - 1.91, 16.688, 17.867, 1.957, 0.991, 0.123);
        box(midnight, x - 1.92, 17.826, 20, 2.782, 0.345, 4.166);
        box(midnight, x, 15.51, 22, 5, 2.213, 2.011);
        for (const s of sides) {
            spar(b, brass, [x + s * 3, 14.996, 24], [x, 22.771, 27], 0.299);
            spar(b, iron, [x, 22.595, 27], [x + 0.49 * s, 16.245, 51.17], 0.116);
            spar(b, iron, [x, 22.61, 27], [x + 0.49 * s, 16.3, 22], 0.129);
            box(straw, x + 3.51 * s, 14.629, 16.743, 0.296, 0.442, 0.211);
            for (const z of [18, 28]) {
                spar(b, brass, [x + 3 * s, 7.536, z], [x, 13.927, z], 0.245);
                box(orange, x + 3 * s, 8.516, z, 0.816, 0.814, 0.816);
                box(cream, x + 3 * s, 7.731, z, 0.727, 0.603, 0.727);
            }
        }
        box(red, x, 22.999, 27, 0.499, 0.474, 0.496);
        cyl(black, x, 13.19, 50.887, 0.067, 0.067, 4.366, 6);
        box(orange, x, 11.027, 50.887, 0.658, 0.882, 0.731);
        for (let i = -3; i <= 3; i++) box(cream, x, 15.717, 37.1 + i * 3.919, 1.444, 1.392, 0.348);
    }
}

export function addShipDetails(parent) {
    const b = boxBatch(),
        ship = new THREE.Group();
    ship.position.set(SITES.freighter.x, 0, SITES.freighter.z);
    ship.name = "Comet Pier • S.S. Marigold";
    parent.add(ship);
    hull(b);
    bridge(b);
    cargo(b);
    b.flush(ship);
    cranes(b);
    b.flush(parent);
}
