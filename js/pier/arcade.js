import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { randomPedestrian, animateHuman } from "../human.js";
import { ARCADE, laneX, cabinetX } from "./arcade-layout.js";
import { themes } from "./tickets.js";
import { arcadeArt, arcadeFloor } from "./arcade-art.js";

const PI = Math.PI,
    HALF = PI / 2,
    TAU = 2 * PI,
    sides = [-1, 1];
const lacquer = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.47 });
const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.27, metalness: 0.46 });
const light = new THREE.MeshBasicMaterial({ vertexColors: true });
const tone = (color, material = lacquer) => ({ material, tint: new THREE.Color(color) });
const lamp = (r, g, b) => tone(new THREE.Color(r, g, b), light);
const navy = tone(0x132439),
    dark = tone(0x0e161f),
    teal = tone(0x12525a),
    jade = tone(0x1e9282),
    cream = tone(0xffdfac),
    red = tone(0xc93234),
    coral = tone(0xec6346),
    mustard = tone(0xee972a),
    wine = tone(0x75152d),
    walnut = tone(0x753526),
    gold = tone(0xeca955, metal),
    steel = tone(0xc8d8c6, metal);
const neon = lamp(3.1, 0.092, 0.06),
    ice = lamp(0.22, 2.4, 1.76),
    amber = lamp(3, 1.38, 0.41),
    opal = lamp(1.92, 1.42, 0.9);
const palette = [coral, jade, mustard, cream, red];
const pane = new THREE.PlaneGeometry(),
    sphere = new THREE.SphereGeometry(1, 10, 7),
    bead = new THREE.SphereGeometry(1, 6, 4),
    bulb = new THREE.OctahedronGeometry(1);
const flag = new THREE.BufferGeometry();
flag.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0, -1, 0, 0.5, 0, 0], 3));
flag.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 0.5, 0, 1, 1], 2));
flag.setIndex([0, 1, 2]);
flag.computeVertexNormals();
const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.83 });
const pennants = palette.map(({ tint }) => ({ material: cloth, tint }));

function finish(b, parent) {
    for (const mesh of b.flush(parent)) mesh.userData.noShadow = true;
}
function gem(b, m, x, y, z, r, h = r, d = r) {
    b.geo(m, bulb, x, y, z, r, h, d);
}
function oval(b, m, x, y, z, r, h = r, d = r) {
    b.geo(m, r < 0.15 ? bead : sphere, x, y, z, r, h, d);
}
function bar(b, m, x1, y1, x2, y2, z, h, d = h) {
    b.box(m, (x1 + x2) / 2, (y1 + y2) / 2, z, Math.hypot(y2 - y1, x2 - x1), h, d, 0, 0, Math.atan2(y2 - y1, x2 - x1));
}
function garland(b, x1, x2, y, z, n, dip) {
    const height = (i) => y - dip * Math.sin((PI * i) / n);
    const step = (x2 - x1) / n;
    for (let i = 0; i < n; i++) {
        const x = x1 + i * step;
        bar(b, gold, x, height(i), x + step, height(i + 1), z, 0.028);
        b.geo(
            pennants[i % pennants.length],
            flag,
            x + step / 2,
            (height(i) + height(i + 1)) * 0.5,
            z,
            0.77 * step,
            0.8 * step,
            1,
            0,
            0,
            Math.atan2(height(i + 1) - height(i), step),
        );
        gem(b, opal, x, height(i), z, 0.052);
    }
}

// Both street fronts use the same glazed porcelain bays and sunburst marquees.
// Rotating the whole frontage keeps the arcade's two doorways clear.
function frontage(room, side, art, chase) {
    const group = new THREE.Group();
    group.position.set(side ? 16.79 : 0, 0, side ? 0 : 12.79);
    group.rotation.y = side ? HALF : 0;
    room.add(group);
    const b = boxBatch(),
        { box, cyl } = b;
    const w = side ? 13 : 17,
        gap = side ? 2.54 : 3.21,
        half = side ? 7.36 : 9.38;
    const titleY = side ? 6.27 : 6.62;
    box(teal, 0, 6.12, 0, 2 * w, 3.84, 0.42);
    box(navy, 0, 7.84, 0.1, w * 2, 0.3, 0.68);
    for (const y of [7.69, 8.03]) box(ice, 0, y, 0.48, w * 2, 0.07, 0.078);
    for (const s of sides) {
        const u = ((w + gap) / 2) * s;
        box(teal, u, 2.11, 0, w - gap, 4.24, 0.42);
        box(wine, u, 0.55, 0.29, w - gap, 1.1, 0.22);
        box(gold, u, 1.08, 0.407, w - gap, 0.113, 0.08);
        box(gold, u, 0.13, 0.407, w - gap, 0.1, 0.08);
        const bay = (w - gap) / 3;
        for (let i = 0; i < 3; i++) {
            const x = s * (gap + bay * (i + 0.5)),
                pw = Math.min(bay - 0.86, 2.75);
            box(navy, x, 2.69, 0.26, bay - 0.14, 3.08, 0.24);
            for (const f of sides) box(gold, x + f * pw * 0.53, 2.68, 0.395, 0.065, 2.86, 0.09);
            art(b, [s < 0 ? "space" : "bowl", "plush", side ? "fortune" : "space"][i], x, 2.68, 0.399, pw, 2.84);
            box(amber, x, 4.16, 0.39, pw, 0.072, 0.12);
        }
        for (const x of [s * (gap + 0.18), s * (w - 0.57)]) {
            box(cream, x, 2.16, 0.34, 0.71, 4.31, 0.8);
            for (let j = -1; j <= 1; j++) box(j ? gold : neon, x + j * 0.185, 2.37, 0.77, 0.083, 3.64, 0.079);
            for (const y of [0.19, 0.6, 4.05]) box(gold, x, y, 0.32, 0.94, 0.16, 0.89);
            box(navy, x, 0.31, 0.35, 0.87, 0.55, 0.86);
        }
        // Vertical stepped pylons above the two side galleries.
        const x = s * (w - 1.46);
        for (let i = -2; i <= 2; i++) {
            const h = 5.02 - 0.8 * Math.abs(i);
            box(i % 2 ? wine : jade, x + i * 0.5, 4.37 + h / 2, 0.43, 0.48, h, 0.88);
            box(i % 2 ? neon : ice, x + i * 0.5, 4.37 + h / 2, 0.9, 0.085, h - 0.19, 0.067);
            gem(b, amber, x + i * 0.5, 4.53 + h, 0.68, 0.124, 0.226, 0.12);
        }
        for (let k = 0; k < 4; k++) {
            const len = w - half - 2.91 - k * 0.18;
            if (len > 0) box(k % 2 ? amber : neon, s * (half + 0.12 + len / 2), 5.31 + 0.51 * k, 0.6, len, 0.13, 0.14);
        }
    }
    // Underside lights continue out beyond the gooseneck sign.
    box(navy, 0, 4.51, 0.98, 2 * w, 0.44, 2.29);
    box(wine, 0, 4.56, 2.02, 2 * w, 0.26, 0.27);
    for (const y of [4.36, 4.74]) box(amber, 0, y, 2.14, 2 * w, 0.047, 0.085);
    const lights = Math.round((2 * w) / 0.35);
    for (let j = 0; j < lights; j++) gem(b, chase[j % 3], -w + ((j + 0.5) * 2 * w) / lights, 4.55, 2.187, 0.09);
    for (let i = -5; i <= 5; i++) cyl(opal, (i * (w - 0.8)) / 5, 4.276, 1.25, 0.163, 0.17, 0.046, 10);
    box(wine, 0, titleY, 0.93, 2 * half + 0.45, half * 0.31 + 0.53, 1.21);
    box(gold, 0, titleY, 1.53, 2 * half + 0.29, half * 0.31 + 0.29, 0.085);
    art(b, "marquee", 0, titleY, 1.6, 2 * half, half * 0.31);
    for (const s of sides) {
        for (let i = 0; i < 10; i++) gem(b, chase[i % 3], s * (half + 0.18), titleY + half * (i - 4.5) * 0.031, 1.56, 0.064);
        for (let i = 0; i < 5; i++) {
            const size = (5 - i) * 0.58;
            box(teal, s * (half * 0.33 + i * 0.75), 7.07 + size * 0.5, 0.26, 0.77, size, 0.96);
            box(gold, s * (half * 0.33 + i * 0.75), 7.1 + size, 0.26, 0.8, 0.112, 1.06);
        }
        garland(b, s < 0 ? -w + 1.45 : 3, s < 0 ? -3 : w - 1.45, 9.27, 0.58, 11, 0.73);
    }
    const cy = 9.75;
    for (const [r, m, z] of [
        [3.25, wine, 0.65],
        [3.06, gold, 0.85],
        [2.92, teal, 0.94],
        [2.54, navy, 1.07],
        [2.23, neon, 1.15],
        [2.12, wine, 1.22],
    ]) {
        cyl(m, 0, cy - 0.62, z, r, r, 0.19, 40, 0, HALF);
    }
    // Eight-point star, surrounded by an animated chase of bulbs.
    for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4,
            r = i % 2 ? 1.31 : 1.82;
        bar(b, i % 2 ? gold : ice, 0, cy - 0.62, Math.cos(a) * r, cy - 0.62 + Math.sin(a) * r, 1.39, 0.124);
    }
    gem(b, amber, 0, cy - 0.62, 1.47, 0.74, 1.36, 0.26);
    gem(b, opal, 0, cy - 0.62, 1.47, 1.46, 0.51, 0.28);
    for (let i = 0; i < 21; i++) {
        const a = (i * PI) / 20;
        gem(b, chase[i % 3], Math.cos(a) * 2.76, cy - 0.62 + Math.sin(a) * 2.76, 1.11, 0.134);
    }
    for (let i = -2; i <= 2; i++) {
        const h = 3.1 - Math.abs(i) * 0.92;
        box(gold, i * 0.73, 10.71 + h / 2, 0, 0.151, h, 0.15);
        gem(b, amber, i * 0.73, 10.77 + h, 0, 0.176, 0.34, 0.176);
    }
    finish(b, group);
}

function roomShell(b, art, low) {
    const { box, cyl } = b;
    b.geo(arcadeFloor(low), pane, 0, 0.052, 0, 33.9, 25.92, 1, 0, -HALF);
    box(navy, 0, 7.28, 0, 34, 0.38, 26);
    box(teal, 0, 3.56, -12.79, 34, 7.16, 0.42);
    box(teal, -16.79, 3.56, 0, 0.42, 7.16, 26);
    // Roof seen from the wheel. A copper ridge, skylights and ribbed vaults.
    box(walnut, 0, 7.53, 0, 33.6, 0.2, 25.5);
    for (let i = -8; i <= 8; i++) box(gold, i * 1.9, 7.64, 0, 0.055, 0.078, 25.43);
    for (const x of [-9, 0, 9]) {
        box(navy, x, 7.97, -0.91, 5.9, 0.83, 14.5);
        for (let j = -4; j <= 4; j++) {
            box(teal, x, 8.4, -0.91 + j * 1.54, 5.62, 0.117, 1.4);
            box(gold, x, 8.475, -0.91 + j * 1.54, 0.14, 0.12, 1.45);
        }
        for (const s of sides) box(neon, x + s * 2.96, 8.24, -0.91, 0.07, 0.08, 14.41);
    }
    // Cornices and ceiling beams frame the chandelier.
    for (const s of sides) {
        for (const [h, m] of [
            [4.26, gold],
            [5.91, navy],
            [6.2, ice],
            [6.71, gold],
        ]) {
            box(m, s * 16.48, h, 0, 0.23, 0.095, 25.12);
            box(m, 0, h, s * 12.46, 33.1, 0.095, 0.33);
        }
        for (let i = -3; i <= 3; i++) {
            box(walnut, i * 4.5, 6.914, 0, 0.36, 0.36, 24.96);
            box(s > 0 ? gold : walnut, i * 4.5 + s * 0.164, 6.764, 0, 0.056, 0.11, 24.92);
        }
        for (let i = -2; i <= 2; i++) {
            box(navy, 0, 6.86, i * 4.72, 33.04, 0.31, 0.336);
            box(gold, 0, 6.706, i * 4.72 + s * 0.147, 33.04, 0.075, 0.083);
            if (s > 0 && i === 0) continue;
            box(teal, s * 16.27, 3.59, i * 4.72, 0.64, 6.94, 0.76);
            box(gold, s * 15.98, 3.59, i * 4.72, 0.12, 6.91, 0.21);
            // Tiered milk-glass sconces between the painted seascapes.
            for (let j = -1; j <= 1; j++) {
                const z = i * 4.72 + j * 0.189,
                    h = 1.74 - Math.abs(j) * 0.58;
                box(j ? gold : navy, s * 15.91, 3.37, z, 0.16, h + 0.33, 0.183);
                box(j ? amber : opal, s * 15.817, 3.37, z, 0.061, h, 0.092);
            }
        }
        for (let i = -2; i <= 2; i++) {
            const x = i * 6.5;
            garland(b, x - 3.1, x + 3.1, 6.24, 6 * s, 10, 0.74);
        }
        for (const [z, width] of [
            [-11.12, 2.39],
            [-7.08, 3.76],
            [-3.48, 1.48],
            [7.08, 3.76],
            [11, 2.39],
        ]) {
            const x = 16.43 * s;
            box(walnut, x, 0.677, z, 0.19, 1.285, width);
            for (const h of [0.224, 1.279]) box(gold, x - 0.11 * s, h, z, 0.067, 0.084, width);
            for (let j = -2; j <= 2; j++) box(teal, x - 0.102 * s, 0.74, z + j * width * 0.194, 0.036, 0.87, width * 0.15);
            if (width < 2) {
                box(gold, s * 16.32, 2.85, z, 0.23, 2.49, 1.17);
                art(b, s < 0 ? "space" : "bowl", 16.18 * s, 2.85, z, 1.105, 2.36, -s * HALF);
            } else {
                box(navy, x, 2.84, z, 0.256, 2.79, width + 0.09);
                box(gold, 16.271 * s, 2.84, z, 0.088, 2.31, width - 0.145);
                art(b, "liner", 16.2 * s, 2.84, z, width - 0.26, 2.152, -s * HALF);
                for (const h of [1.571, 4.109]) box(ice, s * 16.23, h, z, 0.06, 0.048, width - 0.27);
            }
        }
        // Two suspended festival garlands lead the eye from the front
        // promenade into the arcade without covering cabinet backglasses.
        const pennant=new THREE.ConeGeometry(.46,.81,3,1,false,HALF);
        for(let j=-7;j<=7;j++){
            const x=s*9+j*.903, y=6.01+.013*j*j;
            box(gold,x,y,2.14,.934,.045,.055,0,0,.029*j);
            b.geo([ice,wine,amber,teal][(j+7)%4],pennant,x,y-.424,2.14,1,1,.047,0,0,Math.PI);
            oval(b,opal,x+.398,y-.095,2.171,.061,.084,.061);
        }
        for (const z of [-10.2, 6.9]) {
            const x = s * 9;
            cyl(gold, x, 6.24, z, 0.038, 0.038, 1.15, 8);
            cyl(navy, x, 5.72, z, 0.13, 0.95, 0.54, 22);
            cyl(amber, x, 5.45, z, 0.98, 0.98, 0.08, 22);
            oval(b, opal, x, 5.36, z, 0.5, 0.22, 0.5);
        }
    }
    for (const [y, r, m] of [
        [6.95, 4.45, teal],
        [6.74, 4.18, amber],
        [6.63, 4.08, wine],
        [6.56, 3.66, gold],
        [6.5, 3.39, navy],
        [6.41, 3.14, ice],
        [6.36, 3.04, teal],
    ])
        cyl(m, 0, y, 0.7, r, r, 0.13, 48);
    for (let i = 0; i < 18; i++) {
        const a = (i * TAU) / 18,
            x = 2.94 * Math.cos(a),
            z = 2.94 * Math.sin(a) + 0.7;
        box(i % 2 ? gold : opal, x / 2, 6.28, (z + 0.7) / 2, 2.88, 0.063, 0.105, -a);
        gem(b, ice, x, 6.18, z, 0.12, 0.23, 0.12);
    }
    for (const [y, r] of [
        [6.18, 1.72],
        [5.79, 1.3],
        [5.46, 0.96],
        [5.19, 0.53],
    ]) {
        cyl(gold, 0, y, 0.7, r, r, 0.132, 32);
        cyl(opal, 0, y - 0.208, 0.7, r * 0.942, r * 0.816, 0.32, 32);
        for (let j = 0; j < 12; j++) {
            const a = (j * TAU) / 12;
            box(gold, 0.924 * r * Math.sin(a), y - 0.193, 0.7 + 0.924 * r * Math.cos(a), 0.04, 0.34, 0.047, a);
        }
    }
    gem(b, amber, 0, 4.76, 0.7, 0.2, 0.33, 0.2);
    // Posters and fluted ceramic pilasters on the rear and river elevations.
    for (let i = -2; i <= 2; i++) {
        const x = i * 6.32;
        box(navy, x, 3.96, -13.08, 5.72, 5.43, 0.26);
        art(b, ["space", "bowl", "plush", "fortune", "space"][i + 2], x, 3.89, -13.23, 3.69, 4.62, PI);
        box(gold, x + 3.02, 3.45, -13.08, 0.19, 6.9, 0.41);
    }
    for (let i = -1; i <= 1; i++) {
        const z = i * 7.5;
        box(navy, -17.07, 3.96, z, 0.26, 5.45, 6.1);
        art(b, ["fortune", "space", "plush"][i + 1], -17.23, 3.89, z, 3.69, 4.62, -HALF);
    }
}

function attractionSign(b, art, id, x, z, w, y, chase) {
    const { box } = b;
    const h = id === "prizes" ? w * 0.39 : w * 0.29;
    box(wine, x, y, z, w + 0.35, h + 0.49, 0.45);
    box(gold, x, y, z + 0.244, w + 0.13, h + 0.19, 0.094);
    art(b, id, x, y, z + 0.31, w, h);
    const n = Math.floor(w / 0.247);
    for (const s of sides) {
        for (let j = 0; j < n; j++)
            gem(b, chase[j % 3], x - w / 2 + ((j + 0.5) * w) / n, y + s * (h / 2 + 0.17), z + 0.24, 0.056);
        box(gold, x + s * w * 0.3, (y + 6.81) / 2, z, 0.116, 6.81 - y, 0.116);
    }
}

function pinball(b, art, chase) {
    const { box, cyl } = b;
    box(wine, -9, 1.49, -8.63, 8.89, 2.98, 7.79);
    for (const h of [0.19, 2.69, 2.87]) {
        box(h > 2.8 ? ice : gold, -9, h, -4.705, 8.89, 0.065, 0.044);
        for (const s of sides) box(gold, -9 + 4.448 * s, h, -8.68, 0.05, 0.071, 7.91);
    }
    for (let k = 0; k <= 5; k++) {
        const x = -9 + (k - 2.5) * 1.729;
        box(teal, x, 1.42, -4.679, 0.227, 2.31, 0.13);
        box(gold, x, 1.42, -4.592, 0.039, 2.18, 0.047);
        gem(b, opal, x, 2.39, -4.58, 0.076, 0.169, 0.052);
    }
    box(navy, -9, 3.87, -5.21, 8.9, 6.39, 0.43);
    for (let i = 0; i <= 16; i++) {
        box(i % 2 ? gold : teal, -13.12 + i * 0.515, 3.64, -4.941, 0.267, 6.29, 0.125);
    }
    attractionSign(b, art, "orbit", -9, -4.44, 8.02, 4.15, chase);
    for (const [i, x] of cabinetX.entries()) {
        const color = [wine, jade, red, jade, wine][i];
        for (const s of sides) {
            for (const z of [-2.79, -4.31]) {
                box(steel, x + s * 0.486, 0.392, z, 0.079, 0.74, 0.082, 0, 0, s * 0.116);
                cyl(dark, x + s * 0.534, 0.11, z, 0.083, 0.089, 0.117, 8);
            }
        }
        box(color, x, 0.987, -3.6, 1.23, 0.586, 2.11, 0, 0.113);
        box(navy, x, 1.586, -4.47, 1.39, 1.41, 0.366);
        box(gold, x, 1.803, -4.242, 1.325, 1.049, 0.114);
        art(b, "backglass", x, 1.803, -4.169, 1.268, 0.986);
        box(dark, x, 1.267, -4.228, 1.19, 0.11, 0.163);
        const table = (z) => 1.302 - (z + 3.6) * 0.113;
        art(b, "playfield", x, table(-3.37), -3.37, 1.078, 1.581, 0, -HALF + 0.113);
        for (const s of sides) {
            box(steel, x + s * 0.58, 1.31, -3.6, 0.075, 0.121, 2.136, 0, 0.113);
            cyl(neon, x + s * 0.647, 1.033, -2.89, 0.061, 0.061, 0.086, 10, 0, 0, HALF);
            const z = -2.86;
            box(cream, x + s * 0.223, table(z) + 0.037, z, 0.33, 0.062, 0.068, -s * 0.4, 0.1);
        }
        for (let k = -1; k <= 1; k++) {
            const z = -3.86 + Math.abs(k) * 0.21;
            cyl(gold, x + 0.262 * k, table(z) + 0.04, z, 0.096, 0.101, 0.071, 12);
            cyl(k === 0 ? ice : chase[(k + i + 2) % 3], x + 0.262 * k, table(z) + 0.093, z, 0.088, 0.086, 0.042, 12);
        }
        oval(b, steel, x + 0.386, table(-3.22) + 0.057, -3.22, 0.057);
        box(steel, x, 0.955, -2.489, 0.369, 0.36, 0.068);
        box(dark, x, 0.974, -2.446, 0.25, 0.09, 0.045);
        box(neon, x, 1.051, -2.446, 0.083, 0.065, 0.065);
        cyl(steel, x + 0.474, 0.957, -2.437, 0.022, 0.022, 0.22, 8, 0, HALF);
        oval(b, red, x + 0.474, 0.957, -2.31, 0.071);
        box(gold, x, 1.198, -2.49, 1.213, 0.084, 0.078);
        box(gold, x, 0.663, -2.559, 1.219, 0.053, 0.077);
    }
}

function rollout(b, art, chase, low) {
    const { box, cyl } = b;
    const lip = new THREE.TorusGeometry(1, 0.053, low ? 3 : 5, low ? 16 : 24, PI * 1.26);
    box(wine, 9, 2.18, -12.1, 9.51, 4.33, 0.8);
    attractionSign(b, art, "roll", 9, -8.52, 8.48, 4.63, chase);
    for (const [j, x] of laneX.entries()) {
        box(teal, x, 0.58, -11.01, 1.84, 1.098, 3.32);
        box(navy, x, 1.978, -11.193, 1.83, 2.97, 0.38, 0, -0.34);
        art(b, "rings", x, 2.06, -10.947, 1.666, 2.71, 0, -0.34);
        for (const [u, v, r] of [
            [256, 552, 218],
            [256, 395, 145],
            [256, 262, 101],
            [256, 150, 66],
            [96, 114, 68],
            [416, 114, 68],
        ]) {
            const dh = 2.71 * (0.5 - v / 848);
            const cx = x + 1.666 * (u / 512 - 0.5),
                cy = 2.06 + dh * Math.cos(0.34),
                cz = -10.947 - dh * Math.sin(0.34);
            const size = r * 0.0031;
            b.geo(gold, lip, cx, cy + 0.026, cz + 0.058, size, size, size, 0, -0.34, 0.87 * PI);
        }
        box(walnut, x, 0.327, -6.45, 1.823, 0.547, 6.47);
        box(mustard, x, 0.64, -6.45, 1.749, 0.075, 6.454);
        box(cream, x, 0.906, -9.628, 1.72, 0.087, 1.396, 0, 0.398);
        for (const s of sides) {
            box(red, x + s * 0.855, 0.739, -6.43, 0.115, 0.367, 6.485);
            box(gold, x + s * 0.856, 0.949, -6.419, 0.119, 0.063, 6.493);
            box(cream, x + s * 0.68, 0.688, -6.419, 0.033, 0.019, 5.922);
            box(gold, x + s * 0.871, 2.104, -10.963, 0.077, 2.872, 0.1, 0, -0.34);
        }
        box(red, x, 0.46, -3.32, 1.791, 0.773, 0.306);
        art(b, "strip2", x, 0.467, -3.147, 1.41, 0.528);
        box(navy, x, 0.727, -3.836, 1.656, 0.117, 0.486);
        for (let k = -2; k <= 2; k++) oval(b, (k + j) % 2 ? cream : coral, x + k * 0.295, 0.9, -3.84, 0.13);
        for (let i = 0; i < 6; i++) gem(b, chase[(i + j) % 3], x, 0.683, -4.6 - i * 0.739, 0.034, 0.011, 0.081);
    }
}

function teddy(b, x, y, z, size, m, i, low = false) {
    const ovalAt = (mat, dx, dy, dz, a, h = a, d = a) =>
        b.geo(mat, low || a < 0.2 ? bead : sphere, x + size * dx, y + size * dy, z + size * dz, size * a, size * h, size * d);
    ovalAt(m, 0, 0.37, 0, 0.267, 0.31, 0.22);
    ovalAt(cream, 0, 0.375, 0.12, 0.169, 0.21, 0.115);
    ovalAt(m, 0, 0.76, 0, 0.333, 0.313, 0.29);
    for (const s of sides) {
        if (i % 3 === 1) ovalAt(m, s * 0.145, 1.12, 0, 0.091, 0.238, 0.07);
        else ovalAt(m, s * 0.239, 0.968, 0, 0.119);
        ovalAt(m, s * 0.264, 0.437, 0, 0.118, 0.194, 0.115);
        ovalAt(m, s * 0.19, 0.158, 0.086, 0.169, 0.132, 0.15);
        ovalAt(dark, s * 0.137, 0.799, 0.252, 0.036, 0.041, 0.038);
    }
    ovalAt(cream, 0, 0.687, 0.249, 0.17, 0.106, 0.058);
    ovalAt(dark, 0, 0.727, 0.31, 0.057, 0.033, 0.045);
    for (const s of sides)
        b.cyl(
            i % 2 ? jade : red,
            x + s * 0.06 * size,
            y + 0.532 * size,
            z + 0.219 * size,
            0.024 * size,
            0.086 * size,
            0.095 * size,
            7,
            0,
            0,
            s * HALF,
        );
}
function prizeShelf(b, art, chase, low) {
    const { box, cyl } = b;
    box(wine, 0, 2.32, -12.04, 7.64, 4.58, 0.76);
    for (let i = -3; i <= 3; i++) box(i % 2 ? teal : navy, i * 1.04, 2.134, -11.633, 1, 3.9, 0.153);
    for (let k = 0; k < 3; k++) {
        const y = 0.92 + k * 0.99;
        box(gold, 0, y - 0.029, -11.15, 7.57, 0.129, 1.12);
        box(amber, 0, y - 0.079, -10.55, 7.46, 0.037, 0.046);
        for (let i = -4; i <= 4; i++) {
            const j = i + 4 + 2 * k;
            teddy(b, i * 0.785, y + 0.019, -11.067, 0.715, palette[j % 5], j, low);
        }
    }
    for (const s of sides) {
        box(red, s * 3.752, 2.1, -10.316, 0.288, 4.14, 3.77);
        box(gold, s * 3.74, 2.1, -8.39, 0.19, 4.26, 0.21);
        box(ice, s * 3.74, 2.53, -8.24, 0.052, 2.78, 0.092);
    }
    attractionSign(b, art, "prizes", 0, -9.12, 5.956, 4.81, chase);
    box(teal, 0, 0.559, -8.17, 7.54, 1.077, 1.18);
    box(gold, 0, 1.069, -8.17, 7.686, 0.143, 1.26);
    box(cream, 0, 1.159, -8.15, 7.802, 0.079, 1.41);
    for (let i = -22; i <= 22; i++) box(i % 2 ? jade : gold, 0.166 * i, 0.547, -7.56, 0.042, 0.789, 0.056);
    for (const h of [0.179, 0.962]) box(amber, 0, h, -7.506, 7.632, 0.048, 0.068);
    box(wine, 0, 0.603, -7.487, 2.37, 0.871, 0.137);
    art(b, "strip1", 0, 0.603, -7.41, 2.308, 0.818);
    teddy(b, -2.87, 1.195, -8.191, 1.026, mustard, 2);
    teddy(b, 2.91, 1.195, -8.191, 0.953, cream, 4);
    for (const s of sides) {
        for (let j = 0; j < 4; j++) {
            const h = 0.093 + j * 0.039;
            cyl(j % 2 ? coral : mustard, s * (1.293 + j * 0.291), 1.19 + h / 2, -7.951, 0.121, 0.121, h, 12);
            cyl(cream, s * (1.293 + j * 0.291), 1.199 + h, -7.951, 0.041, 0.041, 0.01, 10);
        }
        // The three glass samples above each end of the desk follow the chosen bulbs.
        for (let i = 0; i < 3; i++) {
            const x = (3.01 + 0.23 * i) * s;
            cyl(gold, x, 1.773, -8.913, 0.029, 0.029, 1.29 + i * 0.22, 6);
            oval(b, chase[i], x, 2.41 + i * 0.11, -8.913, 0.142);
        }
    }
    // Brass adding machine with glazed readout.
    box(navy, 0.72, 1.289, -8.221, 0.62, 0.176, 0.422);
    box(gold, 0.72, 1.424, -8.28, 0.61, 0.258, 0.307);
    box(navy, 0.72, 1.567, -8.31, 0.588, 0.19, 0.196);
    box(opal, 0.72, 1.58, -8.197, 0.441, 0.107, 0.067);
    for (let j = -3; j <= 3; j++) box(walnut, 0.72 + j * 0.067, 1.428, -8.109, 0.036, 0.086, 0.064);
}

function pennyRow(room, art, chase) {
    const row = new THREE.Group();
    row.position.set(-15.49, 0, 2.31);
    row.rotation.y = HALF;
    room.add(row);
    const b = boxBatch(),
        { box, cyl } = b;
    box(navy, 0, 1.55, -0.69, 11.85, 3.09, 0.43);
    attractionSign(b, art, "strip0", 0, -0.13, 5.94, 4.427, chase);
    for (let i = -3; i <= 3; i++) {
        const x = i * 1.59,
            m = i % 2 ? red : teal;
        box(m, x, 0.706, 0, 1.263, 1.32, 1.27);
        box(gold, x, 0.724, 0.635, 1.061, 0.925, 0.058);
        box(wine, x, 0.724, 0.681, 0.98, 0.847, 0.066);
        art(b, "change", x, 0.727, 0.719, 0.811, 0.63);
        box(walnut, x, 1.905, -0.46, 1.26, 1.65, 0.27);
        art(b, "fortune", x, 2.005, -0.316, 1.24, 1.478);
        for (const s of sides) box(gold, x + s * 0.584, 1.98, 0.27, 0.084, 1.449, 0.902);
        box(cream, x, 1.292, 0.303, 1.345, 0.137, 1.16);
        oval(b, red, x - 0.361, 1.361, 0.65, 0.074);
        cyl(gold, x + 0.313, 1.385, 0.66, 0.12, 0.12, 0.098);
        cyl(m, x, 2.79, 0.117, 0.29, 0.949, 0.334, 8, PI / 8);
        gem(b, chase[(i + 3) % 3], x, 3.071, 0.145, 0.134, 0.215, 0.134);
    }
    finish(b, row);
}

function cabinets(b, art) {
    const { box, cyl } = b;
    for (const s of sides) {
        // The two displays in the entrance vestibule face into the room.
        const x = s * 10.16;
        box(walnut, x, 1.65, 12.111, 10.414, 3.27, 0.49);
        for (let j = -1; j <= 1; j++) {
            const u = x + j * 3.142;
            box(gold, u, 2.094, 11.81, 2.288, 2.913, 0.152);
            art(b, ["space", "plush", "bowl"][j + 1], u, 2.1, 11.721, 2.166, 2.776, PI);
            box(amber, u, 3.5, 11.669, 2.121, 0.066, 0.076);
        }
        box(wine, x, 0.636, 11.556, 10.307, 1.242, 0.779);
        box(red, x, 0.365, 10.836, 10.284, 0.637, 1.089);
        for (let j = -10; j <= 10; j++) box(coral, x + j * 0.479, 0.958, 11.132, 0.46, 0.534, 0.195);
        box(gold, x, 0.126, 10.263, 10.325, 0.058, 0.105);
    }
    // Gumball machines along the east return.
    for (let i = 0; i < 3; i++) {
        const z = 5.773 + i * 1.313;
        cyl(red, 15.67, 0.578, z, 0.411, 0.534, 1.064, 16);
        cyl(gold, 15.67, 1.106, z, 0.486, 0.482, 0.103, 16);
        oval(b, cream, 15.67, 1.569, z, 0.51, 0.559, 0.51);
        for (let j = 0; j < 6; j++)
            for (let k = 0; k < 4; k++) {
                const a = ((j + (k % 2) * 0.5) * PI) / 6 - HALF;
                const r = 0.483 - Math.abs(k - 1.5) * 0.039;
                oval(b, palette[(j + k) % 5], 15.67 - r * Math.cos(a), 1.278 + k * 0.194, z + r * Math.sin(a), 0.117);
            }
        cyl(red, 15.67, 2.078, z, 0.236, 0.379, 0.17, 16);
        gem(b, amber, 15.67, 2.232, z, 0.101);
        box(steel, 15.19, 0.68, z, 0.109, 0.36, 0.29);
        box(dark, 15.119, 0.68, z, 0.078, 0.056, 0.196);
    }
}

export function buildArcade(root, quality = {}) {
    const room = new THREE.Group();
    room.name = "Comet Pier • Palace Arcade";
    room.position.set(ARCADE.x, 0, ARCADE.z);
    root.add(room);
    const low = quality.low || quality.tier === "low";
    const art = arcadeArt(low),
        chase = themes[0].colors.map((color) => new THREE.MeshBasicMaterial({ color }));
    frontage(room, false, art, chase);
    frontage(room, true, art, chase);
    const b = boxBatch();
    roomShell(b, art, low);
    finish(b, room);
    const fixtures = new THREE.Group();
    fixtures.name = "Palace Arcade • games and souvenirs";
    room.add(fixtures);
    pinball(b, art, chase);
    rollout(b, art, chase, low);
    prizeShelf(b, art, chase, low);
    cabinets(b, art);
    finish(b, fixtures);
    pennyRow(fixtures, art, chase);
    const clerk = randomPedestrian(0.31, { anim: "idle", outfit: "clerk" });
    clerk.position.set(-0.51, 0.052, -9.64);
    fixtures.add(clerk);
    return ({ t = 0, reduced = false, crowdOn = true, colors = themes[0].colors }, position) => {
        // Keep both street fronts visible from rides, but retire the small props at distance.
        fixtures.visible = !position || Math.hypot(position.x - ARCADE.x, position.z - ARCADE.z) < (low ? 55 : 83);
        const active = Math.floor(t * 5) % 3;
        chase.forEach((m, i) => m.color.set(colors[i]).multiplyScalar(reduced ? 1.45 : active === i ? 3.4 : 0.85));
        clerk.visible = crowdOn;
        if (fixtures.visible && crowdOn && !reduced) animateHuman(clerk, t, { mode: "idle" });
    };
}
