import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { artwork } from "../openworld/belmont-art.js";
import { randomPedestrian, animateHuman } from "../human.js";

const PI = Math.PI,
    TAU = PI * 2,
    HALF = PI / 2;
const sides = [-1, 1];
const tables = [
    [-11, 2],
    [-17, 4],
    [-24, 1],
    [-23, 8],
    [12, 3],
    [18, 7],
    [20, -2],
    [25, -7],
    [27, 3],
];
const gardens = sides.flatMap((s) => [
    [s * 4, 6],
    [s * 4, -1],
    [s * 6, -13],
    [s * 12, -9],
    [s * 14, 11],
    [s * 24, 12],
    [s * 30, 8],
    [s * 30, -7],
]);
const poles = [-30, -16, -5.7, 5.7, 16, 30].flatMap((x) => [-4, 9].map((z) => [x, z]));
export const roofBoxes = [
    [0, -6, 2.42, 2.42, 1.9],
    [-21, -9, 9.2, 7.1],
    ...tables.map(([x, z]) => [x, z, 2.55, 1.29]),
    ...gardens.map(([x, z]) => [x, z, 2.93, 1.32]),
    ...poles.map(([x, z]) => [x, z, 0.32, 0.32]),
];
export const roofLights = [
    [-1.45, 3.8, -3.9, 0xffd290, 38, 11],
    [2.5, 3.7, -7.4, 0x83dadf, 28, 9],
    [0, 5, 6, 0xffc083, 27, 13],
    [-21, 3.96, -7.6, 0xffd29b, 34, 14],
    ...tables.map(([x, z]) => [x, 2.3, z, 0xffbd81, 6, 6]),
    ...gardens.map(([x, z]) => [x, 1.9, z, 0xffba81, 5, 5]),
];
const flat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.57, emissive: 0x1b1007 });
const lamp = new THREE.MeshBasicMaterial({ vertexColors: true });
const color = (hex, material = flat) => ({ material, tint: new THREE.Color(hex) });
const brass = color(0xf6be65, metal),
    bronze = color(0x986037, metal),
    jade = color(0x154844);
const black = color(0x122029),
    wine = color(0x9f2d44),
    cream = color(0xffe4be);
const amber = color(new THREE.Color(2.6, 1.47, 0.57), lamp),
    turquoise = color(0x77f5e1, lamp);
const pane = new THREE.PlaneGeometry(),
    sphere = new THREE.SphereGeometry(1, 9, 6);

function deck(b) {
    const paving = artwork(1024, 512, (g, w, h, rnd) => {
        for (let x = 0; x < w; x += 16)
            for (let y = 0; y < h; y += 16) {
                g.fillStyle = "#403834";
                g.fillRect(x, y, 16, 16);
                g.fillStyle = ["#ac8c72", "#9e8168", "#ad8a70", "#997967"][Math.floor(rnd() * 4)];
                g.fillRect(x, y, 15.45, 15.45);
            }
        g.fillStyle = "#173836";
        g.fillRect(471, 20, 82, h - 20);
        for (const x of [473, 478, 545, 550]) {
            g.fillStyle = "#dfac6b";
            g.fillRect(x, 20, 1.45, h);
        }
        for (let y = 264; y < 460; y += 34) {
            g.save();
            g.translate(512, y);
            g.rotate(PI / 4);
            g.strokeStyle = "#dea764";
            g.lineWidth = 1.2;
            g.strokeRect(-5, -5, 10, 10);
            g.restore();
        }
        g.translate(512, h * 0.3);
        g.scale(w / 66, h / 30);
        for (const [r, c] of [
            [5, "#dfa567"],
            [4.91, "#122b33"],
            [4.65, "#ecb472"],
            [4.55, "#244949"],
        ]) {
            g.beginPath();
            g.arc(0, 0, r, 0, TAU);
            g.fillStyle = c;
            g.fill();
        }
        for (let i = 0; i < 16; i++) {
            g.rotate(PI / 8);
            for (const s of sides) {
                g.beginPath();
                g.moveTo(0, 0);
                g.lineTo(0.39 * s, 1.8);
                g.lineTo(0, i % 2 ? 3.12 : 4.36);
                g.fillStyle = s === 1 ? "#efc382" : "#a97847";
                g.fill();
            }
        }
    });
    b.box(
        new THREE.MeshStandardMaterial({ map: paving, roughness: 0.56, emissiveMap: paving, emissive: 0x54433e }),
        0,
        -0.075,
        0,
        66,
        0.2,
        30,
    );
    for (const s of sides) {
        for (const [x, z, n, yaw] of [
            [0, s * 14.55, 66, 0],
            [s * 32.55, 0, 30, HALF],
        ]) {
            const rail = (mat, u, y, w, h, d) => b.box(mat, x + u * Math.cos(yaw), y, z - u * Math.sin(yaw), w, h, d, yaw);
            rail(jade, 0, 0.121, n, 0.2, 0.46);
            for (const h of [0.25, 0.91, 1.19]) rail(h === 1.19 ? brass : black, 0, h, n, 0.066, 0.094);
            for (let k = 0; k < n * 2; k++) {
                const u = k * 0.5 - n / 2 + 0.25;
                rail(black, u, 0.68, k % 6 ? 0.03 : 0.079, 1, 0.06);
                if (k % 6 === 0) rail(amber, u, 1.22, 0.083, 0.12, 0.088);
            }
        }
    }
}

function lettering(b) {
    const map = artwork(1536, 256, (g, w, h) => {
        g.fillStyle = "#0a1721";
        g.fillRect(0, 0, w, h);
        g.textAlign = "center";
        g.font = "bold 156px Georgia,serif";
        g.lineWidth = 6;
        g.strokeStyle = "#ff9361";
        g.shadowColor = "#ff4425";
        for (const blur of [37, 14, 0]) {
            g.shadowBlur = blur;
            g.strokeText("S T A R L I G H T", w / 2, 160, 1390);
        }
        g.strokeStyle = "#fff2b8";
        g.lineWidth = 2;
        g.strokeText("S T A R L I G H T", w / 2, 160, 1390);
        g.fillStyle = "#9efced";
        g.font = "bold 44px Arial";
        g.shadowColor = "#40ffe6";
        g.shadowBlur = 12;
        g.fillText("G   A   R   D   E   N   S", w / 2, 229);
        for (const x of [90, 1030]) g.fillRect(x, 212, 415, 4);
    });
    b.box(jade, 0, 5.86, -13.3, 13, 2.25, 0.31);
    b.geo(new THREE.MeshBasicMaterial({ map, color: new THREE.Color(2, 2, 2) }), pane, 0, 5.86, -13.133, 12.84, 2.14);
    for (const s of sides) {
        b.box(brass, s * 6, 2.5, -13, 0.22, 5, 0.22);
        b.box(turquoise, s * 6, 2.91, -12.87, 0.074, 3.52, 0.045);
        b.box(brass, 0, 5.86 + s * 1.114, -13.1, 13.1, 0.067, 0.1);
        for (let i = 0; i < 4; i++)
            b.box(i % 2 ? amber : brass, s * (7.81 - i * 0.34), 6.41 - i * 0.312, -13.27, 3.03 - i * 0.64, 0.087, 0.144);
    }
    b.geo(brass, new THREE.TorusGeometry(1.22, 0.058, 6, 42, PI), 0, 7, -13.25);
}

function telescope(b) {
    const z = -6;
    for (const [y, top, base, h, m] of [
        [0.101, 1.13, 1.24, 0.15, jade],
        [0.202, 1.1, 1.13, 0.066, brass],
        [0.33, 0.69, 0.86, 0.198, black],
        [0.46, 0.59, 0.713, 0.074, brass],
        [0.98, 0.33, 0.54, 1.02, jade],
        [1.53, 0.53, 0.41, 0.131, bronze],
        [1.622, 0.53, 0.53, 0.053, turquoise],
        [1.73, 0.55, 0.49, 0.15, brass],
    ])
        b.cyl(m, 0, y, z, top, base, h, 36);
    for (let i = 0; i < 16; i++) {
        const a = (i * TAU) / 16;
        b.box(brass, 0.443 * Math.sin(a), 0.99, z + 0.443 * Math.cos(a), 0.034, 0.983, 0.038, a, -0.2);
        b.cyl(amber, Math.sin(a), 0.247, z + Math.cos(a), 0.035, 0.037, 0.019, 8);
    }
    // A refractor on a fork mount. The eyepiece is at standing eye level.
    const yaw = 0.48,
        elevation = 0.417,
        axisY = 2.295;
    const barrel = (mat, t, len, r1, r2 = r1, off = 0) => {
        const q = -t * Math.cos(elevation) + off * Math.sin(elevation);
        b.cyl(
            mat,
            q * Math.sin(yaw),
            axisY + t * Math.sin(elevation) + off * Math.cos(elevation),
            z + q * Math.cos(yaw),
            r1,
            r2,
            len,
            32,
            yaw,
            elevation - HALF,
        );
    };
    for (const s of sides) {
        const x = s * 0.519 * Math.cos(yaw),
            pz = z - s * 0.519 * Math.sin(yaw);
        b.box(bronze, x, 2.024, pz, 0.13, 0.74, 0.331, yaw);
        for (const [r, dx, m] of [
            [0.31, 0, brass],
            [0.232, 0.088, jade],
            [0.126, 0.155, brass],
        ])
            b.cyl(m, x + s * dx * Math.cos(yaw), axisY, pz - s * dx * Math.sin(yaw), r, r, 0.17, 32, yaw, 0, HALF);
    }
    barrel(brass, 0.94, 3.28, 0.511, 0.339);
    barrel(jade, -0.94, 0.58, 0.322, 0.255);
    barrel(brass, -1.285, 0.152, 0.265, 0.215);
    barrel(black, -1.464, 0.24, 0.119);
    barrel(brass, -1.58, 0.065, 0.121);
    for (const [t, r] of [
        [-0.69, 0.361],
        [-0.1, 0.397],
        [0.5, 0.445],
        [1.59, 0.479],
        [2.37, 0.533],
    ])
        barrel(bronze, t, 0.098, r);
    barrel(jade, 2.79, 0.584, 0.596, 0.554);
    barrel(brass, 3.06, 0.089, 0.624);
    barrel(black, 3.11, 0.014, 0.54);
    barrel(turquoise, 3.12, 0.012, 0.456);
    barrel(bronze, 0.05, 1.443, 0.1, 0.063, 0.614);
    barrel(brass, 0.75, 0.122, 0.119, 0.114, 0.614);
    for (const t of [0, 0.49])
        b.box(brass, -t * Math.sin(yaw), axisY + 0.48 + t * 0.437, z - t * Math.cos(yaw), 0.075, 0.31, 0.11, yaw, elevation);
    b.geo(brass, new THREE.TorusGeometry(0.24, 0.03, 6, 22), 0.879, 1.343, z + 0.236, 1, 1, 1, HALF);
    b.cyl(bronze, 0.58, 1.343, z + 0.236, 0.046, 0.046, 0.64, 10, 0, 0, HALF);
}

function festoons(b) {
    for (const [x, z] of poles) {
        b.cyl(jade, x, 2.47, z, 0.064, 0.115, 4.93, 8);
        b.cyl(brass, x, 0.32, z, 0.18, 0.219, 0.59, 8);
        b.geo(amber, sphere, x, 5, z, 0.133, 0.206, 0.133);
    }
    function string(x, z, X, Z) {
        const length = Math.hypot(X - x, Z - z),
            count = Math.round(length / 0.96);
        const dip = (t) => 4.88 - 4 * t * (1 - t) * 1.11;
        for (let i = 0; i < count; i++) {
            const t = i / count,
                u = (i + 1) / count;
            const px = x + (X - x) * t,
                pz = z + (Z - z) * t,
                h = dip(t),
                dh = dip(u) - h;
            b.box(
                black,
                px + (X - x) / count / 2,
                h + dh / 2,
                pz + (Z - z) / count / 2,
                Math.hypot(length / count, dh),
                0.028,
                0.028,
                -Math.atan2(Z - z, X - x),
                0,
                Math.atan2(dh, length / count),
            );
            if (i) {
                b.cyl(black, px, h - 0.072, pz, 0.038, 0.059, 0.15, 6);
                b.geo(amber, sphere, px, h - 0.217, pz, 0.089, 0.116, 0.089);
            }
        }
    }
    for (const [x, z] of poles) if (z === -4) string(x, z, x, 9);
    for (const z of [-4, 9])
        for (let i = 2; i < poles.length; i += 2) {
            const x = poles[i - 2][0],
                X = poles[i][0];
            if (z === -4 && x < 0 && X > 0) continue;
            string(x, z, X, z);
        }
}

function garden(b, low) {
    const leaves = [0x166446, 0x569852, 0x529c74, 0x3c743f].map((c) => color(c));
    const blooms = [0xee4c65, 0xff8454, 0xffceac].map((c) => color(c));
    const leaf = new THREE.OctahedronGeometry(1);
    for (const [x, z] of gardens) {
        b.box(jade, x, 0.32, z, 2.91, 0.62, 1.29);
        b.box(brass, x, 0.59, z, 2.97, 0.059, 1.33);
        b.box(black, x, 0.647, z, 2.82, 0.059, 1.17);
        for (let i = 0; i < (low ? 24 : 50); i++) {
            const px = x + Math.sin(i * 71) * 1.23,
                pz = z + Math.cos(i * 2.49) * 0.45;
            b.geo(leaves[i % 4], leaf, px, 0.83, pz, 0.21, 0.28 + (i % 4) * 0.071, 0.15, i, (i % 3) - 0.95);
            b.geo(blooms[i % 3], leaf, px, 1.074 + Math.sin(i) * 0.157, pz, 0.116, 0.119, 0.131, i);
        }
        if (Math.abs(x) < 5 || Math.abs(x) > 26) {
            b.cyl(bronze, x, 1.438, z, 0.049, 0.098, 1.59, 8);
            for (let i = 0; i < 13; i++) {
                const a = 2.4 * i;
                b.geo(
                    leaves[i % 4],
                    leaf,
                    x + 0.457 * Math.sin(a),
                    2.31 + 0.189 * Math.cos(i),
                    z + 0.457 * Math.cos(a),
                    0.194,
                    0.78,
                    0.112,
                    a,
                    1.172 + Math.sin(i) * 0.46,
                );
            }
        }
    }
}

function cafe(b) {
    for (const [x, z] of tables) {
        b.cyl(brass, x, 0.41, z, 0.051, 0.075, 0.738);
        b.cyl(jade, x, 0.079, z, 0.228, 0.34, 0.103);
        b.cyl(cream, x, 0.794, z, 0.607, 0.634, 0.079, 24);
        b.cyl(brass, x, 0.746, z, 0.628, 0.628, 0.039, 24);
        b.cyl(brass, x, 0.99, z, 0.023, 0.064, 0.32);
        b.cyl(amber, x, 1.19, z, 0.119, 0.186, 0.189);
        for (const s of sides) {
            const cx = x + s * 0.935;
            b.cyl(wine, cx, 0.483, z, 0.32, 0.32, 0.116, 16);
            b.cyl(brass, cx, 0.269, z, 0.045, 0.204, 0.419);
            b.geo(
                jade,
                new THREE.CylinderGeometry(0.316, 0.316, 0.427, 14, 1, false, s > 0 ? 0.32 : PI + 0.32, PI - 0.64),
                cx,
                0.69,
                z,
            );
            b.cyl(brass, x + s * 0.36, 0.851, z, 0.14, 0.14, 0.027, 16);
            b.cyl(cream, x + s * 0.36, 0.87, z, 0.13, 0.13, 0.016, 16);
            b.cyl(cream, x + s * 0.22, 0.925, z - 0.229, 0.049, 0.029, 0.164);
        }
    }
}

function bandstand(b) {
    const x = -21,
        z = -9;
    b.box(jade, x, 0.25, z, 9, 0.455, 6.85);
    b.box(brass, x, 0.467, z, 9.06, 0.061, 6.92);
    b.box(wine, x, 2.259, z - 3.28, 8.82, 3.62, 0.165);
    for (const s of sides) {
        b.cyl(brass, x + s * 4.29, 2.371, z + 3, 0.095, 0.131, 4.12);
        b.box(jade, x + s * 1.19, 1.91, z + 0.23, 0.049, 2.84, 0.103);
        b.box(cream, x + s * 1.19, 1.487, z + 0.23, 0.77, 0.522, 0.079, 0, -0.31);
        for (let i = 0; i < 9; i++)
            b.cyl(i % 2 ? wine : bronze, x + s * (0.61 + i * 0.407), 2.318, z - 3.184, 0.179, 0.176, 3.68, 8);
    }
    b.box(jade, x, 4.38, z, 9.55, 0.38, 7.12);
    for (let j = 0; j < 3; j++) b.box(j % 2 ? brass : turquoise, x, 4.229 + j * 0.146, z + 3.56, 9.73 - j * 0.43, 0.044, 0.079);
    for (let i = -12; i <= 12; i++) b.geo(amber, sphere, x + i * 0.351, 0.263, z + 3.439, 0.048, 0.048, 0.048);
    for (let i = 0; i < 3; i++)
        b.geo(i === 1 ? amber : brass, new THREE.TorusGeometry(1.39 + i * 0.16, 0.035, 6, 38), x, 2.31, z - 2.89);
    b.cyl(wine, x, 0.987, z - 1.4, 0.509, 0.509, 0.52, 26, 0, HALF);
    b.cyl(cream, x, 0.987, z - 1.129, 0.478, 0.478, 0.04, 26, 0, HALF);
    for (const s of sides) {
        b.cyl(brass, x + s * 0.8, 1.23, z - 1.38, 0.021, 0.021, 1.56);
        b.cyl(brass, x + s * 0.8, 2.02, z - 1.38, 0.057, 0.388, 0.045, 24);
    }
    b.cyl(brass, x, 1.309, z + 2.04, 0.018, 0.019, 1.65);
    b.cyl(black, x, 2.144, z + 2.04, 0.064, 0.067, 0.171);
    for (let i = 0; i < 5; i++) b.cyl(brass, x, 2.078 + i * 0.035, z + 2.04, 0.072, 0.072, 0.016);
}

export function buildRoof(root, quality = {}) {
    const b = boxBatch();
    deck(b);
    telescope(b);
    lettering(b);
    festoons(b);
    garden(b, quality.low);
    cafe(b);
    bandstand(b);
    b.flush(root);
    const star = new THREE.Group();
    star.position.set(0, 7.51, -13);
    for (let i = 0; i < 4; i++)
        b.geo(
            i % 2 ? turquoise : amber,
            new THREE.OctahedronGeometry(1),
            0,
            0,
            0,
            0.117,
            i % 2 ? 0.771 : 1.138,
            0.08,
            0,
            0,
            (i * PI) / 4,
        );
    b.flush(star);
    root.add(star);
    const guests = [];
    for (const [x, y, z, yaw, outfit] of [
        [-21, 0.5, -7.24, 0, "singer"],
        [-8, 0.025, 2, 1, "socialite"],
        [13, 0.025, -12, PI, "salesman"],
        [14, 0.025, -12.3, 3.99, "lady"],
    ]) {
        const guest = randomPedestrian(0.18 + 0.15 * guests.length, { anim: "idle", outfit });
        guest.position.set(x, y, z);
        guest.rotation.y = yaw;
        root.add(guest);
        guests.push(guest);
    }
    return ({ t, reduced, crowdOn, complete }) => {
        star.rotation.z = reduced ? 0 : t * (complete ? 0.33 : 0.12);
        for (const h of guests) {
            h.visible = !!crowdOn;
            if (h.visible && !reduced) animateHuman(h, t, { mode: "idle" });
        }
    };
}
