/* WBLM 900. Local origin on the control desk, looking north into the live room.
   The very same footprints feed the tower's movement and seating code. */
import * as THREE from "three";
import {
    workshop,
    brass,
    chrome,
    metal,
    glow,
    opal,
    mint,
    neon,
    cream,
    black,
    burgundy,
    walnut,
    jade,
} from "../interiors/workshop.js";
import { boxBatch } from "../interiors/batch.js";
import { bandstand } from "../bandstand.js";
import { animateHuman, createHuman } from "../human.js";
import { stationArt } from "./studio-art.js";

const half = Math.PI / 2,
    tau = Math.PI * 2,
    sides = [-1, 1];
const lacquer = 0x222029,
    mahogany = 0x512820,
    felt = 0x183a44,
    steel = metal(0x70938d);
const butterscotch = glow(0xffb450);
const bins = [
    [-26, -7],
    [-18, -7],
    [-26, -1],
    [-18, -1],
];
const desks = [
    [18, 6],
    [26, 6],
];
export const studioSeats = [
    [21, -9, 21, -4],
    [26, -9, 26, -4],
    [-22, 8, -22, 4],
];
export const studioBoxes = [
    [0, 0, 6.7, 2.12, 1.9],
    [0, -4.5, 17.6, 0.76],
    [0, -11.46, 13, 5.9],
    ...sides.flatMap((s) => [
        [s * 12, -8.5, 0.3, 13],
        [s * 12, 5, 0.3, 7],
        [s * 12, 13, 0.3, 4],
        [s * 5.05, -0.57, 1.96, 1.21],
        [s * 8.48, 4.5, 2.16, 1.25],
        [s * 10.8, 11.97, 1.68, 1.09],
    ]),
    [-22, -14.29, 16.4, 1.26],
    [-22, 4, 5.4, 1.86],
    ...bins.map(([x, z]) => [x, z, 5.2, 1.78]),
    ...studioSeats.map(([x, z]) => [x, z, 3.5, 1.22, 1.88]),
    ...desks.map(([x, z]) => [x, z, 4.4, 1.74]),
    [23.5, -5.45, 7.5, 1.6],
    [22, 13.8, 14.4, 1.9],
];
export const studioLights = [
    [0, 3.5, 1, 0xffcd91, 27, 9],
    [0, 4, -8.5, 0xffdcaa, 45, 11],
    [0, 4, 9, 0xfbb771, 25, 12],
    [-21, 3.7, 4, 0xffc584, 38, 15],
    [-22, 4.4, -8, 0xffd597, 42, 14],
    [23, 3.2, -7, 0xffb279, 37, 15],
    [22, 4.45, 6.1, 0xffcd96, 53, 14],
    ...sides.flatMap((s) => [
        [s * 6, 2.5, 1.5, 0x82e2dd, 15, 9],
        [s * 6, 3, -10, 0xff6f48, 17, 10],
        [s * 8, 4, 9, 0xffb476, 23, 13],
        [s * 29, 3, -1, 0xffad73, 20, 12],
    ]),
];

function shell(t, art) {
    const { box, cyl, pendant, shadow, pool, print } = t;
    box(mahogany, 0, -0.059, 0, 64, 0.16, 30);
    t.parquet(0, 0.025, 0, 64, 30);
    box(lacquer, 0, 6.69, 0, 64, 0.18, 30);
    for (const s of sides) {
        box(felt, 0, 3.3, s * 15, 64.2, 6.6, 0.23);
        box(mahogany, s * 32, 3.3, 0, 0.22, 6.6, 30);
        for (const h of [0.23, 1.18, 5.69, 6.21]) {
            box(walnut, 0, h, s * 14.8, 64, 0.21, 0.24);
            box(brass, 0, h + 0.092, s * 14.67, 64, 0.033, 0.066);
            box(walnut, s * 31.81, h, 0, 0.22, 0.21, 30);
        }
        for (const [z, d] of [
            [-8.5, 13],
            [5, 7],
            [13, 4],
        ]) {
            box(felt, s * 12, 3.3, z, 0.3, 6.6, d);
            for (let i = 0; i < d; i++) {
                box(walnut, s * 12, 3.25, z - d / 2 + 0.5 + i, 0.39, 6.5, 0.18);
                box(brass, s * 12, 3.25, z - d / 2 + 0.5 + i, 0.401, 6.48, 0.026);
            }
            for (const h of [0.2, 1.2, 5.5]) box(brass, s * 12, h, z, 0.41, 0.063, d);
        }
        for (const z of [-0.25, 9.75]) {
            box(walnut, s * 12, 5.12, z, 0.49, 2.95, 3.75);
            for (const dir of sides) {
                const edge = z + dir * (z > 0 ? 1.26 : 1.74);
                box(brass, s * 12, 1.85, edge, 0.5, 3.7, 0.086);
            }
            box(opal, s * 12, 3.616, z, 0.51, 0.06, z > 0 ? 2.5 : 3.5);
            art.panel(s < 0 ? "RECORD LIBRARY" : "WRITERS’ LOUNGE", s * 11.74, 4.27, z, z > 0 ? 2.4 : 3.31, 0.7, -s * half);
            art.panel("CONTROL ROOM", s * 12.26, 4.27, z, 2.4, 0.65, s * half);
        }
        for (const z of [5, 13]) print(z === 5 ? "novel" : "liner", s * 11.78, 2.91, z, 2.36, 3.08, -s * half);
        for (const z of [-8.3, 2.4, 7.58]) t.sconce(s * 11.74, 2.52, z, -s * half);
        // Painted view through a pair of long mullioned night windows.
        for (const z of [-7, 7]) {
            box(lacquer, s * 31.75, 3.43, z, 0.28, 4.48, 13.65);
            art.panel("city", s * 31.59, 3.43, z, 13.35, 4.23, -s * half);
            for (let i = -3; i <= 3; i++) box(black, s * 31.49, 3.43, z + i * 1.89, 0.19, 4.23, 0.076);
            for (const h of [1.33, 4.85, 5.43, 5.58]) box(brass, s * 31.48, h, z, 0.24, 0.076, 13.48);
        }
        for (let k = -7; k <= 7; k++) {
            const x = 4.14 * k;
            if (Math.abs(x) < 3) continue;
            box(mahogany, x, 3.31, s * 14.69, 0.42, 6.52, 0.4);
            box(brass, x, 3.31, s * 14.48, 0.057, 6.52, 0.06);
            if (s > 0 || x > 13) t.sconce(x, 2.95, s * 14.43, s > 0 ? Math.PI : 0);
        }
        for (const x of [5.9, 10.2]) {
            print(x > 8 ? "swing" : "night", x * s, 3.21, 14.84, 2.74, 3.87, Math.PI);
        }
        // Soft wall insulation, gilded rafters and lamps over the aisles.
        for (const x of [5, 10, 16, 22, 28]) {
            box(walnut, s * x, 6.43, 0, 0.33, 0.33, 29.73);
            box(brass, s * x, 6.252, 0, 0.073, 0.048, 29.62);
            for (const z of [-10, 0, 9]) {
                if (x === 5 && z === 0) continue;
                pendant(s * x, 4.68, z, 1.69, x > 15 ? burgundy : jade, 1.61);
                pool(0xffba70, s * x, 0.054, z, 5.67, 5.3);
            }
        }
        for (const x of [3.36, 3.54]) box(brass, x * s, 0.04, 6.7, 0.051, 0.018, 12.46);
        for (const [x, z] of [
            [10.8, 11.97],
            [8.48, 4.5],
        ]) {
            t.padded(mahogany, x * s, 0.83, z, 1.68, 1.61, 1.08);
            box(black, x * s, 0.85, z + 0.546, 1.4, 1.29, 0.05);
            for (let n = 0; n < 13; n++) box(brass, x * s, 0.35 + n * 0.08, z + 0.58, 1.22, 0.021, 0.032);
            t.stack(x * s, 1.635, z);
            shadow(x * s, 0.058, z, 2.65, 2.19);
        }
    }
    for (let i = -4; i <= 4; i++) box(mahogany, 0, 6.16, i * 3.44, 63.76, 0.22, 0.38);
    t.carpet(0x9d4844, 0, 0.041, 7.48, 5.65, 10.88);
    t.carpet(0x749581, 0, 0.045, 0.12, 14.7, 5.23);
    for (const [x, z, w, d] of studioBoxes) shadow(x, 0.056, z, w + 1.2, d + 1.1);
    for (const x of [-9.4, 9.4]) {
        for (const z of [1, 9]) pendant(x, 3.54, z, 2.55, jade, 1.45);
        for (const z of [4.5, 11.97]) cyl(brass, x, 6.32, z, 0.28, 0.55, 0.25, 12);
    }
}

function controlGlass(t, art) {
    const { box, cyl, pool } = t;
    box(mahogany, 0, 0.369, -4.5, 17.6, 0.738, 0.42);
    box(jade, 0, 5.374, -4.5, 17.6, 2.46, 0.59);
    const glass = new THREE.MeshStandardMaterial({
        transparent: true,
        opacity: 0.092,
        color: 0xa5dace,
        depthWrite: false,
        side: THREE.DoubleSide,
        metalness: 0.14,
        roughness: 0.22,
    });
    box(glass, 0, 2.438, -4.47, 13.41, 3.44, 0.035, 0, -0.112);
    for (const x of [-6.7, -3.94, 3.94, 6.7]) box(brass, x, 2.438, -4.47, 0.068, 3.47, 0.082, 0, -0.112);
    for (const h of [0.19, 0.72, 4.15, 5.97, 6.17]) {
        box(brass, 0, h, -4.46, 17.63, 0.102, 0.731);
        if (h === 4.15 || h === 0.72) box(mint, 0, h + 0.054, -4.075, 17.55, 0.029, 0.045);
    }
    box(mahogany, 0, 5.042, -4.134, 10.98, 1.93, 0.215);
    art.panel("station", 0, 5.04, -4.017, 10.88, 1.89);
    art.panel("STUDIO A", 0, 5.04, -4.813, 6.4, 1.17, Math.PI);
    for (const s of sides) {
        const x = s * 7.78;
        box(mahogany, x, 2.43, -4.48, 2.04, 3.7, 0.57);
        for (let j = -4; j <= 4; j++) box(j % 2 ? walnut : brass, x + j * 0.2, 2.436, -4.17, 0.064, 3.41, 0.065);
        for (const h of [1.09, 3.88, 5.88]) box(brass, x, h, -4.14, 2.037, 0.053, 0.121);
        box(black, x, 3.595, -4.025, 2.3, 0.82, 0.233);
        art.panel("ON AIR", x, 3.595, -3.904, 2.165, 0.658);
        pool(0xff2712, x, 3.595, -3.868, 3.57, 1.93, 0, 0);
        for (let i = 0; i < 4; i++) box(i % 2 ? brass : opal, s * 6.86, 4.58 + i * 0.191, -4.15, 2.67 - i * 0.4, 0.057, 0.088);
        for (let i = 0; i < 9; i++) {
            const px = s * (7.19 + i * 0.315);
            cyl(i % 2 ? burgundy : 0x690d24, px, 3.09, -14.26, 0.205, 6.14, 0.23, 10);
        }
        for (const z of [-8, -11.27]) {
            t.print(z < -9 ? "swing" : "night", s * 11.73, 3.15, z, 2.6, 3.41, -s * half);
        }
    }
    // An acoustic shell of bentwood slats above the live room. Bronze
    // separators trace the changing depth of the baffles toward the mic.
    for(let i=-13;i<=13;i++){
        const x=i*.529, drop=.72-.43*Math.cos(i*.208);
        box(i%2?walnut:mahogany,x,6.386-drop/2,-1.48,.349,drop,4.36);
        box(i%3?brass:opal,x,6.377-drop,-1.48,.333,.041,4.365);
        box(brass,x,6.381-drop/2,.718,.096,drop,.044);
    }
    // A suspended lighting bridge. The stage remains visible above the desk.
    box(black, 0, 5.46, -8.52, 14.1, 0.145, 0.21);
    for (const x of [-6, -3, 0, 3, 6]) {
        cyl(brass, x, 6, -8.52, 0.03, 1.19);
        cyl(black, x, 5.084, -8.52, 0.21, 0.59, 0.33, 16, 0, 0.54);
        cyl(opal, x, 4.821, -8.675, 0.319, 0.022, 0.318, 16, 0, 0.54);
    }
}

function liveRoom(root, t) {
    const { box, cyl, pool } = t;
    // The house piano and kit are on a raised acoustic platform.
    const stage = new THREE.Group();
    stage.position.set(0, 0.162, 4.61);
    stage.scale.setScalar(1.174);
    bandstand(stage, 0);
    delete stage.children[0].userData.interiorDetail;
    root.add(stage);
    box(mahogany, 0, 0.349, -11.51, 12.96, 0.652, 5.9);
    box(burgundy, 0, 0.678, -11.51, 12.9, 0.017, 5.76);
    for (const h of [0.152, 0.59]) box(brass, 0, h, -8.542, 12.94, 0.045, 0.056);
    for (let i = -15; i <= 15; i++) {
        const x = i * 0.405;
        t.oval(opal, x, 0.419, -8.514, 0.049, 0.051, 0.031);
        pool(0xff9c47, x, 0.414, -8.472, 0.434, 0.45, 0, 0);
    }
    for (const [x, z, w, d] of [
        [-2.35, -10.69, 3.19, 2.997],
        [-2.35, -9.54, 1.83, 0.78],
        [2.31, -11.04, 3.31, 2.68],
        [0.028, -10.54, 1.34, 0.946],
        [-0.094, -10.309, 0.61, 0.572],
    ]) {
        t.shadow(x, 0.702, z, w, d);
    }
    box(jade, 0, 3.225, -12.54, 12.99, 5.14, 0.26);
    for (let i = -25; i <= 25; i++) box(i % 5 ? walnut : brass, i * 0.25, 4.782, -12.37, 0.132, 1.97, 0.075);
    for (const x of [-5, 0, 5]) {
        pool(0xffb252, x, 2.76, -12.26, 5.26, 5.83, 0, 0);
        pool(0xffad63, x, 0.693, -10.56, 4.1, 3.2);
    }
    for (const s of sides) {
        for (let i = 0; i < 8; i++)
            cyl(i % 2 ? burgundy : 0x6a1931, s * (3.35 + i * 0.131), 2.53, -12.036, 0.112, 3.77, 0.137, 9);
        for (const z of [-9.24, -11.8]) {
            cyl(brass, s * 6.39, 0.73, z, 0.147, 0.118, 0.134);
            box(brass, s * 6.454, 0.34, z, 0.077, 0.63, 0.072);
        }
    }
    const performers = [
        [0.094, -10.628, -0.327, { outfit: "singer", fabric: 0x008e89, skin: 0x965336, hairStyle: "waves", scale: 1.088 }],
        [-2.348, -9.54, Math.PI, { outfit: "clerk", skin: 0x955734, glasses: true }],
        [2.278, -11.78, 0, { outfit: "bartender", skin: 0xd2825c }],
    ].map(([x, z, yaw, spec], i) => {
        const actor = createHuman(spec);
        actor.position.set(x, 0.691, z);
        actor.rotation.y = yaw;
        actor.userData.sitHips = i === 1 ? 0.768 : 0.724;
        if (i === 2) {
            const stick = new THREE.CylinderGeometry(0.006, 0.012, 0.426, 7);
            const maple = new THREE.MeshStandardMaterial({ color: 0xe4c490 });
            for (const side of ["l", "r"]) {
                const baton = new THREE.Mesh(stick, maple);
                baton.position.y = -0.178;
                baton.rotation.z = side === "l" ? -0.36 : 0.36;
                actor.userData.joints[side + "Hand"].add(baton);
            }
        }
        root.add(actor);
        return actor;
    });
    return ({ t, crowdOn, playing, reduced }) => {
        performers.forEach((actor, i) => {
            actor.visible = crowdOn !== false;
            if (!actor.visible) return;
            animateHuman(actor, reduced ? 0 : t, { mode: i ? "sit" : "idle", talking: !i && playing && !reduced, bpm: 98 });
            if (i) {
                const j = actor.userData.joints;
                const hit = playing && !reduced ? Math.sin(t * 10.26) : 0;
                j.lFore.rotation.x -= hit * (i === 1 ? 0.061 : 0.37);
                j.rFore.rotation.x += hit * (i === 1 ? 0.048 : 0.32);
                j.head.rotation.x = 0.12 + hit * 0.066;
            }
        });
    };
}

function microphone(t, x, y, z, h) {
    const { cyl, box, padded } = t;
    cyl(black, x, y + 0.048, z, 0.186, 0.083, 0.221, 20);
    cyl(brass, x, y + 0.092, z, 0.142, 0.02);
    cyl(chrome, x, y + h * 0.45, z, 0.019, h * 0.86, 0.029);
    const cy = y + h;
    padded(chrome, x, cy, z, 0.23, 0.342, 0.186);
    for (let i = -4; i <= 4; i++)
        for (const side of sides) box(black, x + side * 0.055, cy + i * 0.03, z + 0.093, 0.087, 0.013, 0.01);
    for (const side of sides) {
        box(brass, x + side * 0.135, cy - 0.114, z, 0.028, 0.282, 0.048);
        cyl(black, x + side * 0.147, cy, z, 0.042, 0.045, 0.042, 12, 0, 0, half);
    }
    box(brass, x, cy - 0.246, z, 0.29, 0.023, 0.046);
}

function deck(t, x, y, z) {
    const { cyl, padded, box } = t;
    padded(walnut, x, y + 0.069, z, 1.26, 0.138, 1.01);
    box(steel, x, y + 0.143, z, 1.146, 0.026, 0.923);
    cyl(chrome, x - 0.095, y + 0.193, z, 0.407, 0.092, 0.407, 36);
    cyl(black, x - 0.095, y + 0.247, z, 0.388, 0.024, 0.388, 40);
    cyl(neon, x - 0.095, y + 0.262, z, 0.113, 0.011, 0.113, 20);
    cyl(brass, x - 0.095, y + 0.28, z, 0.017, 0.046);
    cyl(brass, x + 0.416, y + 0.23, z - 0.297, 0.067, 0.146);
    box(chrome, x + 0.324, y + 0.318, z - 0.084, 0.032, 0.021, 0.507, -0.42);
    padded(black, x + 0.223, y + 0.279, z + 0.128, 0.091, 0.064, 0.085);
}

function reelRack(t, art, root, x, z) {
    const { box, cyl, padded, hoop } = t;
    padded(mahogany, x, 1.28, z, 1.96, 2.56, 1.21);
    box(steel, x, 1.29, z + 0.608, 1.769, 2.328, 0.089);
    for (const y of [0.22, 1.06, 2.393]) box(brass, x, y, z + 0.663, 1.819, 0.058, 0.077);
    art.panel("dial", x, 0.715, z + 0.688, 1.431, 0.39);
    for (let i = 0; i < 10; i++)
        cyl(i % 4 ? black : cream, x - 0.663 + i * 0.146, 0.376, z + 0.686, 0.047, 0.086, 0.049, 10, 0, half);
    const spindles = [];
    for (const side of sides) {
        const a = x + side * 0.42;
        cyl(black, a, 1.889, z + 0.729, 0.351, 0.11, 0.351, 28, 0, half);
        cyl(chrome, a, 1.889, z + 0.799, 0.136, 0.06, 0.136, 20, 0, half);
        hoop(chrome, a, 1.889, z + 0.818, 0.345, 0, 0);
        cyl(brass, a, 1.889, z + 0.849, 0.044, 0.08, 0.044, 12, 0, half);
        const rotor = boxBatch(),
            face = new THREE.MeshStandardMaterial({ color: 0xe8e0ca, metalness: 0.43, roughness: 0.32 });
        for (let j = 0; j < 3; j++) rotor.box(face, 0, 0, 0, 0.069, 0.675, 0.028, 0, 0, (j * Math.PI) / 3);
        const [wheel] = rotor.flush(root);
        wheel.position.set(a, 1.889, z + 0.821);
        wheel.updateMatrix();
        spindles.push(wheel);
        cyl(black, a, 1.273, z + 0.713, 0.097, 0.11, 0.097, 14, 0, half);
        box(black, a + side * 0.218, 1.47, z + 0.724, 0.033, 0.685, 0.048, 0, 0, -side * 0.52);
    }
    box(brass, x, 1.255, z + 0.74, 0.714, 0.154, 0.096);
    return spindles;
}

function mixer(root, t, art) {
    const { box, cyl, padded, hoop, pool } = t;
    padded(mahogany, 0, 0.475, 0, 6.67, 0.92, 2.06);
    box(lacquer, 0, 0.536, 1.033, 6.11, 0.67, 0.03);
    for (let i = -21; i <= 21; i++) box(walnut, i * 0.141, 0.546, 1.08, 0.084, 0.601, 0.073);
    box(brass, 0, 0.87, 1.063, 6.568, 0.044, 0.091);
    padded(steel, 0, 0.962, 0, 6.71, 0.129, 2.1);
    padded(black, 0, 1.041, 0.994, 6.47, 0.146, 0.153);
    for (const s of sides) {
        deck(t, 2.478 * s, 1.03, 0.209);
        microphone(t, 1.757 * s, 1.037, -0.063, 0.712);
        padded(walnut, s * 2.536, 1.467, -0.693, 1.26, 0.994, 0.563);
        box(black, s * 2.536, 1.479, -0.394, 1.1, 0.856, 0.063);
        cyl(steel, s * 2.536, 1.49, -0.336, 0.342, 0.068, 0.349, 24, 0, half);
        hoop(brass, s * 2.536, 1.49, -0.291, 0.338, 0, 0);
        cyl(black, s * 2.536, 1.49, -0.281, 0.176, 0.084, 0.087, 20, 0, half);
        for (let i = -2; i <= 2; i++) box(chrome, s * 2.536, 1.49 + i * 0.14, -0.217, 0.956, 0.012, 0.016);
        padded(walnut, s * 1.543, 1.193, 0.185, 0.105, 0.42, 1.517, 0, 0.213);
        box(walnut, s * 3.308, 1.081, 0.04, 0.099, 0.184, 2.039);
    }
    // Sloping enamel channel strips from the faders up to the needle bridge.
    const slope = 0.209;
    box(felt, 0, 1.148, 0.191, 3.018, 0.175, 1.488, 0, slope);
    box(black, 0, 1.327, -0.673, 3.123, 0.633, 0.497);
    box(brass, 0, 1.653, -0.674, 3.174, 0.037, 0.548);
    for (let i = 0; i < 16; i++) {
        const x = (i - 7.5) * 0.18;
        const at = (z) => 1.242 + (0.19 - z) * Math.tan(slope);
        box(chrome, x - 0.086, at(0.18), 0.18, 0.006, 0.014, 1.392, 0, slope);
        box(black, x, at(0.578), 0.578, 0.032, 0.025, 0.486, 0, slope);
        const z = 0.417 + ((i * 17) % 11) * 0.026;
        padded(i % 4 ? cream : neon, x, at(z) + 0.035, z, 0.123, 0.061, 0.074, 0, slope);
        for (let j = 0; j < 3; j++) {
            const p = 0.184 - 0.175 * j;
            cyl(j === 1 ? chrome : black, x, at(p) + 0.054, p, 0.049, 0.106, 0.066, 10, 0, slope);
            box(j === 1 ? black : opal, x, at(p) + 0.112, p + 0.029, 0.013, 0.006, 0.046, 0, slope, i * 0.55);
        }
        box(i % 4 ? mint : butterscotch, x, at(-0.337) + 0.017, -0.337, 0.108, 0.032, 0.088, 0, slope);
    }
    const needles = [];
    for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.711;
        box(brass, x, 1.486, -0.415, 0.653, 0.299, 0.043);
        art.panel("meter", x, 1.486, -0.389, 0.602, 0.257);
        const geo = new THREE.BoxGeometry(0.009, 0.164, 0.008).translate(0, 0.082, 0);
        const needle = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x40121a }));
        needle.position.set(x, 1.371, -0.378);
        root.add(needle);
        needles.push(needle);
        pool(0xffad42, x, 1.481, -0.371, 0.86, 0.47, 0, 0);
    }
    const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.143, 0.045, 0.125),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.24, 0.037) }),
    );
    root.add(lamp);
    lamp.position.set(0, 1.381, -0.333);
    const racks = sides.flatMap((s) => reelRack(t, art, root, s * 5.05, -0.57));
    return ({ t, playing, beat, complete, reduced }) => {
        lamp.visible = !!playing || !!complete;
        lamp.position.x = ((beat ?? 0) - 7.5) * 0.18;
        for (const [i, p] of needles.entries()) p.rotation.z = playing && !reduced ? 0.517 * Math.cos(t * 11 + i * 1.76) : 0.49;
        if (playing && !reduced)
            for (const wheel of racks) {
                wheel.rotation.z = -t * 2.69;
                wheel.updateMatrix();
            }
    };
}

function library(t, art, quality) {
    const { box, print, padded } = t;
    const spines = [burgundy, jade, cream, 0xcf6537, 0xb48747, 0x395875, black];
    const sleeves = ["swing", "night", "novel", "garden", "liner", "skyline", "picture", "roses"];
    box(mahogany, -22, 1.983, -14.29, 16.4, 3.924, 1.26);
    art.panel("TRANSCRIPTIONS", -22, 4.56, -13.575, 6.081, 1.024);
    box(black, -22, 4.56, -13.701, 6.237, 1.159, 0.2);
    for (let i = 0; i < 10; i++) {
        const x = -29.2 + i * 1.6;
        box(brass, x - 0.8, 2, -13.63, 0.046, 3.924, 0.086);
        for (let j = 0; j < 4; j++) {
            const y = 0.163 + j * 0.93;
            box(walnut, x, y, -13.55, 1.62, 0.058, 0.521);
            const count = quality?.low ? 10 : 17;
            for (let k = 0; k < count; k++) {
                const h = 0.66 + 0.02 * ((i + j + k * 3) % 7);
                box(
                    spines[(i * 11 + j * 13 + k * 17) % 7],
                    x - 0.726 + (k * 1.475) / count,
                    y + h / 2,
                    -13.46,
                    1.43 / count,
                    h,
                    0.388,
                );
            }
            if ((i + j) % 2 === 0) print(sleeves[(i * 3 + j) % 8], x, y + 0.44, -13.223, 0.712, 0.706);
        }
    }
    for (const [x, z] of bins) {
        padded(walnut, x, 0.52, z, 5.2, 1.03, 1.78);
        for (let i = -3; i <= 3; i++) {
            const a = x + i * 0.708;
            box(brass, a, 0.715, z + 0.902, 0.35, 0.098, 0.03);
            box(mahogany, a - 0.351, 1.14, z, 0.046, 0.306, 1.72);
            for (let k = 0; k < 9; k++)
                box(spines[(k + i + 7) % 7], a, 1.139 + k * 0.015, z + 0.64 - k * 0.15, 0.635, 0.448, 0.068, 0, -0.16);
            print(sleeves[(i + 8 + Math.abs(x)) % 8], a, 1.152, z + 0.678, 0.546, 0.542);
        }
    }
    padded(mahogany, -22, 0.55, 4, 5.38, 1.067, 1.864);
    deck(t, -22, 1.09, 4.14);
    for (const s of sides) t.stack(-22 + s * 1.4, 1.087, 4.26, 5);
    for (const x of [-29, -24, -19, -15]) print(x % 2 ? "swing" : "novel", x, 3.3, 14.38, 2.56, 3.49, Math.PI);
}

function lounge(t, art) {
    const { box, cyl, padded, print, stack } = t;
    for (const [x, z] of studioSeats) {
        const dir = Math.sign(x);
        const c = dir > 0 ? burgundy : jade;
        padded(mahogany, x, 0.27, z, 3.46, 0.37, 1.15);
        for (let i = -1; i <= 1; i++) {
            padded(c, x + i, 0.544, z, 0.99, 0.27, 1.08);
            for (let j = -1; j <= 1; j++) padded(c, x + i + 0.327 * j, 1.01, z - dir * 0.47, 0.314, 1.12, 0.25);
        }
        for (const side of sides) padded(c, x + side * 1.6, 0.77, z, 0.3, 0.75, 1.16);
        box(brass, x, 0.313, z + dir * 0.584, 3.39, 0.044, 0.036);
    }
    t.carpet(0x577b70, 23.5, 0.047, -6.95, 13.62, 8.52);
    padded(walnut, 23.5, 0.429, -5.45, 7.5, 0.76, 1.6);
    for (const x of [20.7, 26.3]) {
        stack(x, 0.813, -5.45);
        cyl(cream, x + 0.421, 0.919, -5.48, 0.117, 0.208, 0.079);
        cyl(mahogany, x + 0.421, 1.021, -5.48, 0.103, 0.009);
        microphone(t, x + 0.846, 0.811, -5.93, 0.696);
    }
    art.panel("MIDNIGHT JAZZ", 22, 4.709, -14.621, 6.19, 1.33);
    for (let i = 0; i < 4; i++) print(["liner", "swing", "skyline", "night"][i], 15.845 + i * 4.14, 2.641, -14.55, 2.6, 2.356);
    for (const [x, z] of desks) {
        padded(mahogany, x, 0.494, z, 4.4, 0.977, 1.74);
        box(jade, x, 1.002, z, 4.39, 0.064, 1.7);
        // Underwood-style manual typewriter with a sheet of copy in the platen.
        padded(lacquer, x, 1.115, z, 1.232, 0.177, 0.778);
        padded(black, x, 1.254, z - 0.191, 1.282, 0.337, 0.406);
        cyl(chrome, x, 1.414, z - 0.238, 0.107, 1.44, 0.107, 14, 0, 0, half);
        box(cream, x, 1.81, z - 0.291, 0.767, 0.803, 0.012, 0, -0.127);
        for (let j = 0; j < 7; j++) box(black, x, 2.051 - j * 0.051, z - 0.308 + j * 0.00651, 0.61, 0.012, 0.009);
        for (let k = -5; k <= 5; k++)
            for (let j = 0; j < 3; j++) cyl(cream, x + k * 0.098, 1.215, z + 0.068 + j * 0.11, 0.039, 0.05, 0.037, 8);
        stack(x + 1.58, 1.034, z, 4);
        cyl(brass, x - 1.56, 1.411, z, 0.027, 0.784);
        cyl(brass, x - 1.56, 1.075, z, 0.279, 0.08);
        padded(jade, x - 1.56, 1.789, z, 0.741, 0.27, 0.319);
        box(opal, x - 1.56, 1.651, z, 0.56, 0.022, 0.219);
    }
    box(mahogany, 22, 0.836, 13.8, 14.4, 1.67, 1.9);
    for (let i = 0; i < 9; i++) {
        box(felt, 15.64 + 1.58 * i, 0.852, 12.842, 1.47, 1.422, 0.087);
        for (let k = 0; k < 3; k++) box(brass, 15.64 + 1.58 * i, 0.427 + k * 0.441, 12.773, 0.322, 0.047, 0.086);
        stack(15.64 + 1.58 * i, 1.683, 13.83, 2 + (i % 4));
    }
    art.panel("BELMONT PLAZA", 22, 3.489, 14.32, 6.68, 1.207, Math.PI);
}

function studioClock(root, t, art) {
    const z = 14.274;
    t.cyl(brass, 0, 5.071, z, 0.89, 0.234, 0.89, 40, 0, half);
    art.panel("clock", 0, 5.071, z - 0.122, 1.253, 1.253, Math.PI);
    const hands = [0.38, 0.539].map((len) => {
        const hand = new THREE.Mesh(
            new THREE.BoxGeometry(0.046, len, 0.019).translate(0, len / 2, 0),
            new THREE.MeshBasicMaterial({ color: 0x17233a }),
        );
        hand.position.set(0, 5.071, z - 0.16);
        root.add(hand);
        return hand;
    });
    return (seconds) => {
        hands[0].rotation.z = (tau * seconds) / 43200;
        hands[1].rotation.z = (tau * seconds) / 3600;
    };
}

export function buildStudio(root, quality = {}) {
    const t = workshop(root, "WBLM 900", 65, 35.7, 175, 60);
    const art = stationArt();
    shell(t, art);
    controlGlass(t, art);
    const perform = liveRoom(root, t);
    const mix = mixer(root, t, art);
    library(t, art, quality);
    lounge(t, art);
    const clock = studioClock(root, t, art);
    art.flush(root);
    t.flush();
    return (state) => {
        perform(state);
        mix(state);
        clock(state.seconds ?? 0);
    };
}
