import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { randomPedestrian, animateHuman } from "../human.js";
import { SUBJECTS, referencePrint } from "../exhibition.js";
import { PLAZA, AISLES, WINGS, PALMS } from "./belmont-layout.js";
import { artwork, celestialMap, cityMural, lobbyFloor, polishedFloor } from "./belmont-art.js";

const PI = Math.PI,
    TAU = PI * 2,
    HALF = PI / 2;
const ball = new THREE.SphereGeometry(1, 16, 10);
const pane = new THREE.PlaneGeometry();
const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
const satin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.29, metalness: 0.55 });
const neon = new THREE.MeshBasicMaterial({ vertexColors: true });
const tone = (color, material = paint) => ({ material, tint: new THREE.Color(color) });
const jade = tone(0x194140),
    ink = tone(0x102326),
    walnut = tone(0x421f1a),
    ivory = tone(0xe4c9a2);
const brass = tone(0xeab362, satin),
    gold = tone(0xffcf7d, neon),
    oxblood = tone(0x8f2b32),
    bronze = tone(0x926335, satin);
const opal = tone(new THREE.Color(3.2, 1.93, 0.83), neon),
    cool = tone(new THREE.Color(0.45, 1.62, 1.82), neon);
const foliage = [0x124733, 0x327554, 0x568444, 0x284f37].map((c) => tone(c));
const print = (map) => new THREE.MeshBasicMaterial({ map, color: 0xf7eee2 });
const geometry = (root, geo, mat, x, y, z) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    root.add(mesh);
    return mesh;
};

function letterpress(title, sub) {
    return print(
        artwork(1024, 192, (g, w, h) => {
            g.fillStyle = "#10272a";
            g.fillRect(0, 0, w, h);
            g.strokeStyle = g.fillStyle = "#f5cc84";
            g.lineWidth = 4;
            g.strokeRect(8, 8, w - 16, h - 16);
            g.lineWidth = 1.5;
            g.strokeRect(15, 15, w - 30, h - 30);
            g.textAlign = "center";
            g.font = "bold 85px Georgia";
            g.fillText(title, w / 2, 103, w - 105);
            g.font = "bold 31px Georgia";
            g.fillText(sub, w / 2, 153, w - 140);
        }),
    );
}

// A framed print with a permanent nameplate. Empty frames hold a sepia
// reference shot. The same six canvas textures are reused for every new edition.
function exhibit(b, index, x) {
    const subject = SUBJECTS[index];
    const texture = artwork(768, 512, (g, w, h) => {
        g.fillStyle = "#eddbaf";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#172629";
        g.fillRect(18, 18, 732, 412);
        g.textAlign = "center";
        g.font = "bold 36px Georgia";
        g.fillText("0" + (index + 1) + "    ·    " + subject.title.toUpperCase(), 384, 482, 702);
    });
    b.box(ink, x, 2.52, 7.01, 4.97, 3.46, 0.37);
    b.box(brass, x, 2.52, 6.81, 4.86, 3.35, 0.09);
    b.box(walnut, x, 2.52, 6.74, 4.72, 3.21, 0.09);
    b.geo(print(texture), pane, x, 2.52, 6.68, 4.5, 3, 1, PI);
    b.box(brass, x, 4.65, 6.47, 2.2, 0.14, 0.24);
    b.box(opal, x, 4.57, 6.47, 2.08, 0.04, 0.19);
    for (const s of WINGS) b.box(bronze, x + s * 0.85, 4.65, 6.79, 0.065, 0.09, 0.54);
    let last;
    return (prints) => {
        const data = prints[subject.zone] || referencePrint(subject);
        if (data === last) return;
        last = data;
        const img = new Image();
        img.onload = () => {
            if (last !== data) return;
            const g = texture.image.getContext("2d");
            g.filter = prints[subject.zone] ? "none" : "sepia(.85)";
            g.drawImage(img, 18, 18, 732, 412);
            texture.needsUpdate = true;
        };
        img.src = data;
    };
}

function architecture(b, sky) {
    const { box, cyl, geo } = b;
    box(ink, 0, 9.88, 0, 69.6, 0.24, 33.5);
    box(ink, 0, 4.94, 16.69, 69.6, 9.85, 0.26);
    box(jade, 0, 6.51, -16.69, 69.6, 6.64, 0.26);
    geo(print(cityMural()), pane, 0, 4.22, 16.48, 18.7, 7.35, 1, PI);
    for (let i = -6; i <= 6; i++) box(brass, i * 1.5, 4.22, 16.37, 0.065, 7.48, 0.15);
    for (const y of [0.54, 1.24, 6.9, 7.9]) box(brass, 0, y, 16.31, 19, 0.09, 0.16);
    const vault = new THREE.SphereGeometry(1, 48, 24, 0, TAU, HALF, HALF);
    const stars = new THREE.MeshBasicMaterial({ map: sky, side: THREE.DoubleSide });
    geo(stars, vault, 0, 9.73, -3.4, 8.85, 1.45, 8.85);
    for (const [r, y] of [
        [8.87, 9.55],
        [8.35, 9.05],
        [6.85, 8.78],
        [4.5, 8.39],
        [2.25, 8.28],
    ])
        geo(gold, new THREE.TorusGeometry(r, 0.047, 6, 72), 0, y, -3.4, 1, 1, 1, 0, HALF);
    for (let i = 0; i < 48; i++) {
        const a = (i * TAU) / 48;
        box(brass, Math.sin(a) * 5, 8.95, -3.4 + Math.cos(a) * 5, 0.055, 0.06, 7.92, a, -0.162);
    }
    const arch = new THREE.TorusGeometry(3.94, 0.135, 8, 40, PI);
    const rim = new THREE.TorusGeometry(3.69, 0.032, 6, 40, PI);
    const sign = letterpress("THE BELMONT PLAZA", "P A L M   C O U R T      •      M I D T O W N");
    geo(sign, pane, 0, 8.64, 16.48, 6.5, 1.22, 1, PI);
    geo(letterpress("50TH STREET", "E X I T     •     S U B W A Y"), pane, 0, 4, -16.48, 4.25, 0.8);
    for (const s of WINGS) {
        // Celestial pendants hang from the arches on the two wings.
        // Their little sunbursts point back to the central armillary.
        const loop = new THREE.TorusGeometry(.569,.027,5,28);
        const prism = new THREE.OctahedronGeometry(1);
        for (const z of [-8,0,8]) {
            const x=s*10.16;
            cyl(brass,x,6.27,z,.026,.026,2.13,8);
            for(const a of [0,HALF]) geo(brass,loop,x,5.016,z,1,1.24,1,a);
            geo(opal,prism,x,5.016,z,.223,.417,.223);
            for(let i=0;i<8;i++) {
                const a=i*TAU/8;
                box(gold,x+.682*Math.sin(a),5.016+.84*Math.cos(a),z,.048,.221,.042,0,0,-a);
            }
        }
        const cx = s * 22.3;
        box(jade, 18.44 * s, 1.61, -16.66, 32.7, 3.22, 0.25);
        box(jade, 34.65 * s, 4.94, 0, 0.32, 9.85, 33.5);
        box(walnut, cx, 5.9, 0, 25.3, 0.22, 33.3);
        box(ink, s * 9.6, 8.65, 0, 0.22, 2.22, 33.4);
        for (const z of [-15.9, -8, 0, 8, 15.9]) {
            box(brass, cx, 5.74, z, 25.2, 0.12, 0.15);
        }
        for (const x of [16, 23, 30]) box(brass, s * x, 5.71, 0, 0.085, 0.095, 33.23);
        for (const z of [-8, 0, 8]) {
            geo(brass, arch, s * 9.6, 3.45, z, 1, 1, 1, HALF);
            geo(opal, rim, s * 9.6, 3.45, z, 1, 1, 1, HALF);
        }
        for (const z of AISLES) {
            const x = s * 9.6;
            cyl(jade, x, 4.77, z, 0.55, 0.63, 9.54, 24);
            for (let i = 0; i < 16; i++) {
                const a = (i * TAU) / 16;
                cyl(bronze, x + Math.sin(a) * 0.581, 4.7, z + Math.cos(a) * 0.581, 0.052, 0.065, 8.8, 6);
            }
            for (const [y, r, h, m] of [
                [0.28, 0.9, 0.51, ink],
                [0.61, 0.78, 0.16, brass],
                [3.41, 0.65, 0.12, gold],
                [5.66, 0.77, 0.21, brass],
                [5.89, 0.84, 0.17, opal],
                [9.24, 0.78, 0.48, brass],
            ])
                cyl(m, x, y, z, r, r, h, 24);
            box(brass, x - 0.61 * s, 2.82, z, 0.45, 2.85, 0.6);
            for (let k = -1; k <= 1; k++) cyl(opal, x - 0.87 * s, 2.92, z + k * 0.19, 0.082, 0.082, 2.33 - Math.abs(k) * 0.42, 8);
        }
        for (const z of [-16.37, 16.37]) {
            for (let j = 0; j < 6; j++) {
                const x = s * (11.9 + j * 4);
                box(jade, x, 2.92, z, 3.93, 5.7, 0.22);
                box(brass, x, 2.8, z * 0.985, 3.52, 4.46, 0.1);
                box(ink, x, 2.8, z * 0.977, 3.39, 4.32, 0.16);
                for (let i = -3; i <= 3; i++) box(bronze, x + 0.3 * i, 3.02, z * 0.97, 0.08, 3.28 - 0.52 * Math.abs(i), 0.08);
                geo(opal, ball, x, 3.2, z * 0.96, 0.36, 0.36, 0.36);
            }
        }
        // High brass gallery headers and freestanding exhibition walls.
        box(jade, cx, 2.9, 7.5, 21.5, 5.75, 0.82);
        for (let j = -1; j <= 1; j++) {
            const x = s * (22 + 7 * j);
            for (const u of [-2.96, 2.96]) box(brass, x + u, 2.9, 7.04, 0.06, 5.4, 0.18);
            box(brass, x, 2.82, 7.96, 6.4, 4.6, 0.11);
            box(ink, x, 2.82, 8.03, 6.2, 4.41, 0.11);
            for (let k = -9; k <= 9; k++) box(bronze, x + k * 0.29, 2.82, 8.12, 0.07, 3.95 - Math.abs(k) * 0.32, 0.07);
            geo(gold, ball, x, 2.82, 8.15, 0.65, 0.65, 0.12);
        }
        const hdr = letterpress(
            s === 1 ? "WEST GALLERY" : "EAST GALLERY",
            s === 1 ? "I    •    VELVET TUESDAY    /    DOTTIE’S" : "II    •    REX’S    /    LILY’S    /    ASTORIA",
        );
        geo(hdr, pane, s * 9.28, 5.18, -8, 5.9, 1.12, 1, -s * HALF);
        for (const h of [1.1, 5.45]) {
            box(brass, 34.36 * s, h, 0, 0.1, 0.12, 33.18);
            box(brass, cx, h, 16.04, 24.3, 0.12, 0.1);
            box(gold, cx, h, -16.04, 24.3, 0.072, 0.11);
        }
    }
}

// The two gallery clocks share the world clock, including changes made from Pause.
function galleryClocks(root, b, sky) {
    const rim = new THREE.TorusGeometry(1.69, 0.09, 8, 64);
    const dial = new THREE.CircleGeometry(1.67, 64);
    const face = print(sky);
    const hands = new THREE.MeshBasicMaterial({ color: 0xffe4aa });
    const pointers = [];
    for (const s of WINGS) {
        const y = 3.23,
            z = -1,
            yaw = -s * HALF;
        for (const dir of WINGS) {
            // Fluted side panels, opal sconces and a stepped brass fan.
            for (const offset of [7.5, 12.6]) {
                const at = z + dir * offset;
                b.box(brass, 34.44 * s, y, at, 0.08, 3.81, 4.78);
                b.box(ink, 34.37 * s, y, at, 0.09, 3.63, 4.6);
                for (let i = -7; i <= 7; i++) {
                    const h = 3.4 - 0.37 * Math.abs(i);
                    b.box(bronze, 34.3 * s, y, at + i * 0.29, 0.09, h, 0.07);
                }
                b.geo(opal, ball, 34.17 * s, y, at, 0.22, 0.51, 0.51);
            }
            for (let j = -5; j <= 5; j++) {
                const length = 4.85 - Math.abs(j) * 0.45;
                b.box(j % 2 ? brass : gold, 34.36 * s, y + j * 0.23, z + (dir * length) / 2, 0.1, 0.072, length);
            }
        }
        b.geo(face, dial, 34.27 * s, y, z, 1, 1, 1, yaw);
        b.geo(brass, rim, 34.24 * s, y, z, 1, 1, 1, yaw);
        for (let i = 0; i < 60; i++) {
            const a = (i * TAU) / 60;
            b.box(
                i % 5 ? gold : opal,
                34.2 * s,
                y + 1.46 * Math.cos(a),
                z + s * 1.46 * Math.sin(a),
                i % 5 ? 0.025 : 0.078,
                i % 5 ? 0.09 : 0.29,
                0.05,
                yaw,
                0,
                -a,
            );
        }
        const clock = new THREE.Group();
        clock.position.set(34.13 * s, y, z);
        clock.rotation.y = yaw;
        root.add(clock);
        for (const [length, width, period] of [
            [0.98, 0.12, 43200],
            [1.34, 0.07, 3600],
        ]) {
            const bar = new THREE.BoxGeometry(width, length + 0.2, 0.04).translate(0, (length - 0.2) / 2, 0);
            pointers.push({ hand: geometry(clock, bar, hands, 0, 0, period > 3600 ? 0 : 0.06), period });
        }
        b.geo(brass, ball, 34.02 * s, y, z, 0.12, 0.14, 0.14);
    }
    return (seconds) => {
        for (const { hand, period } of pointers) hand.rotation.z = (-TAU * seconds) / period;
    };
}

function concierge(b) {
    const { box, geo, cyl } = b;
    box(walnut, 0, 0.62, -7, 6.44, 1.21, 1.56);
    for (let j = -25; j <= 25; j++) box(bronze, 0.123 * j, 0.64, -7.8, 0.042, 0.94, 0.11);
    box(ink, 0, 1.2, -7, 6.62, 0.17, 1.81);
    for (const y of [0.16, 1.125]) box(brass, 0, y, -7, 6.64, 0.08, 1.83);
    geo(letterpress("PHOTO SALON", "S I X   R O O M S     •     O N E   N I G H T"), pane, 0, 0.64, -7.94, 3.68, 0.69, 1, PI);
    for (const x of [-2.62, 2.62]) {
        cyl(brass, x, 1.33, -7.36, 0.22, 0.3, 0.12, 20);
        cyl(brass, x, 1.66, -7.36, 0.035, 0.07, 0.63, 12);
        cyl(opal, x, 1.97, -7.36, 0.23, 0.36, 0.41, 24);
        cyl(brass, x, 2.2, -7.36, 0.05, 0.18, 0.07, 16);
    }
    // Large-format press camera, flash dish, viewfinder and a guest book.
    box(ink, 1.58, 1.56, -7.32, 0.6, 0.55, 0.32);
    for (const [z, r, m] of [
        [-7.51, 0.205, brass],
        [-7.62, 0.174, ink],
        [-7.735, 0.153, brass],
        [-7.782, 0.122, jade],
    ])
        cyl(m, 1.58, 1.56, z, r, r, 0.105, 24, 0, HALF);
    box(brass, 1.58, 1.89, -7.29, 0.18, 0.1, 0.12);
    cyl(brass, 1.98, 1.78, -7.3, 0.034, 0.034, 0.81);
    cyl(ivory, 1.98, 2.18, -7.3, 0.08, 0.22, 0.23, 24, 0, HALF);
    geo(opal, ball, 1.98, 2.18, -7.46, 0.072, 0.072, 0.072);
    box(oxblood, -0.82, 1.32, -7.31, 1.22, 0.07, 0.76, 0.18);
    for (const s of WINGS) box(ivory, -0.82 + s * 0.285, 1.376, -7.31 - s * 0.054, 0.55, 0.05, 0.68, 0.18, 0, -s * 0.08);
    for (const [y, r, m] of [
        [1.33, 0.14, ink],
        [1.39, 0.12, brass],
        [1.51, 0.041, brass],
    ])
        cyl(m, 0.37, y, -7.45, r, r, 0.062);
    geo(brass, ball, 0.37, 1.43, -7.45, 0.12, 0.08, 0.12);
}

function armillary(root, b, sky) {
    const z = -3.4,
        y = 4.21;
    for (const [h, r, base, d, m] of [
        [0.25, 2.6, 2.65, 0.46, ink],
        [0.52, 2.38, 2.52, 0.09, gold],
        [0.9, 2, 2.33, 0.69, jade],
        [1.25, 2.18, 2.18, 0.085, brass],
        [1.52, 0.72, 1.75, 0.48, bronze],
        [2.3, 0.2, 0.46, 1.4, brass],
    ])
        b.cyl(m, 0, h, z, r, base, d, 48);
    const rig = new THREE.Group();
    rig.position.set(0, y, z);
    root.add(rig);
    const rotor = boxBatch();
    const globe = geometry(rig, new THREE.SphereGeometry(1.57, 48, 32), print(sky), 0, 0, 0);
    globe.rotation.z = 0.4;
    const line = new THREE.TorusGeometry(1.585, 0.019, 6, 64);
    for (let j = 0; j < 8; j++) rotor.geo(brass, line, 0, 0, 0, 1, 1, 1, (j * PI) / 8);
    for (let j = -3; j <= 3; j++) {
        const a = (j * PI) / 8;
        rotor.geo(gold, line, 0, 1.58 * Math.sin(a), 0, Math.cos(a), Math.cos(a), 1, 0, HALF);
    }
    for (const [r, d, rx, ry, m] of [
        [1.86, 0.075, 0, 0, brass],
        [1.97, 0.031, 0, 0, opal],
        [2.28, 0.086, 0.98, 0.55, brass],
        [2.62, 0.041, 1.82, -0.37, gold],
        [2.9, 0.024, 1.12, -0.2, brass],
    ]) {
        rotor.geo(m, new THREE.TorusGeometry(r, d, 8, 88), 0, 0, 0, 1, 1, 1, ry, rx);
    }
    for (let i = 0; i < 96; i++) {
        const a = (i * TAU) / 96;
        rotor.box(i % 4 ? brass : opal, Math.sin(a) * 2.09, Math.cos(a) * 2.09, 0, 0.041, i % 4 ? 0.094 : 0.24, 0.065, 0, 0, -a);
    }
    rotor.geo(opal, ball, 2.48, 0.5, -1.21, 0.29, 0.29, 0.29);
    rotor.geo(cool, ball, -2.23, -0.45, 0.61, 0.18, 0.18, 0.18);
    rotor.flush(rig);
    return rig;
}

function lounges(b) {
    const { box, geo, cyl } = b;
    // Bent palm fronds. The lobes taper on both ends of each branch.
    const frond = new THREE.PlaneGeometry(0.44, 1.75, 2, 10);
    const p = frond.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const u = (p.getY(i) + 0.875) / 1.75;
        const w = p.getX(i) * Math.sin(PI * u) * (i % 2 ? 0.83 : 1.2);
        p.setXYZ(i, w, 2.75 * u - 3.2 * u * u - Math.abs(w) * 0.65, u * 1.56);
    }
    frond.computeVertexNormals();
    const underside = frond.clone();
    const back = underside.attributes.position;
    for (let i = 0; i < p.count; i++) back.setXYZ(i, -p.getX(i), p.getY(i), p.getZ(i));
    underside.computeVertexNormals();
    for (const [x, z] of PALMS) {
        cyl(jade, x, 0.48, z, 0.54, 0.36, 0.93, 14);
        for (const y of [0.12, 0.87, 0.99]) cyl(brass, x, y, z, y < 0.2 ? 0.43 : 0.58, y < 0.2 ? 0.43 : 0.58, 0.09, 16);
        cyl(walnut, x, 1.62, z, 0.067, 0.14, 1.41, 8);
        for (let i = 0; i < 16; i++) {
            const w = 0.65 + 0.1 * (i % 5);
            for (const leaf of [frond, underside])
                geo(foliage[i % 4], leaf, x, 2.29, z, w, w, w, i * 2.4, -0.26 + (i % 4) * 0.18);
        }
    }
    for (const s of WINGS) {
        for (const x of [18.5 * s, 25.5 * s]) {
            box(walnut, x, 0.3, 1, 3.45, 0.36, 1.07);
            box(brass, x, 0.4, 1, 3.49, 0.065, 1.1);
            for (let i = -4; i <= 4; i++) box(oxblood, x + i * 0.38, 0.52, 1, 0.37, 0.2, 1.03);
        }
        for (const x of [16 * s, 23 * s, 30 * s])
            for (const a of WINGS) {
                const z = a > 0 ? 14.6 : -13.8,
                    tz = z - 2.6 * a;
                const velvet = s > 0 ? oxblood : jade;
                box(walnut, x, 0.34, z, 4.5, 0.51, 1.28);
                box(brass, x, 0.46, z, 4.53, 0.06, 1.31);
                box(velvet, x, 0.59, z, 4.34, 0.31, 1.26);
                for (const d of WINGS) box(velvet, x + 2.13 * d, 0.85, z, 0.31, 0.68, 1.4);
                for (let i = -10; i <= 10; i++) {
                    box(velvet, x + i * 0.197, 1.1, z + 0.53 * a, 0.185, 1.05, 0.29, 0, 0.12 * a);
                    geo(brass, ball, x + i * 0.197, 1.24, z + 0.36 * a, 0.027, 0.027, 0.027);
                }
                cyl(bronze, x, 0.47, tz, 0.085, 0.21, 0.9);
                cyl(brass, x, 0.13, tz, 0.43, 0.5, 0.12, 18);
                cyl(ivory, x, 0.84, tz, 0.87, 0.87, 0.13, 28);
                cyl(brass, x, 0.77, tz, 0.86, 0.83, 0.045, 28);
                for (const d of WINGS) {
                    cyl(ivory, x + 0.53 * d, 0.923, tz, 0.17, 0.14, 0.032, 18);
                    cyl(ivory, x + 0.53 * d, 1, tz, 0.085, 0.063, 0.13, 12);
                    cyl(walnut, x + 0.53 * d, 1.07, tz, 0.073, 0.073, 0.01, 12);
                }
                cyl(brass, x, 1.17, tz, 0.025, 0.035, 0.52);
                cyl(brass, x, 0.96, tz, 0.12, 0.16, 0.067);
                cyl(opal, x, 1.44, tz, 0.14, 0.27, 0.3, 16);
                cyl(brass, x, 3.95, tz, 0.022, 0.022, 3.62);
                cyl(opal, x, 3.18, tz, 0.47, 0.51, 0.62, 20);
                for (const h of [2.84, 3.49]) cyl(brass, x, h, tz, 0.54, 0.54, 0.075, 20);
            }
    }
}

function palmCourt(b, root) {
    const z = 9.6;
    const { cyl, geo } = b;
    for (const [y, r, h, m] of [
        [0.16, 2.55, 0.25, ink],
        [0.39, 2.42, 0.24, jade],
        [0.54, 2.53, 0.08, brass],
        [0.61, 2.47, 0.09, ivory],
        [0.68, 2.22, 0.04, tone(0x247986, satin)],
    ])
        cyl(m, 0, y, z, r, r, h, 48);
    for (let i = 0; i < 32; i++) {
        const a = (TAU * i) / 32;
        cyl(brass, Math.sin(a) * 2.39, 0.42, z + Math.cos(a) * 2.39, 0.038, 0.04, 0.24, 8);
    }
    for (let i = 0; i < 3; i++) {
        const h = 1.15 + i * 0.83,
            r = 1.33 - 0.39 * i;
        cyl(bronze, 0, h - 0.06, z, 0.18, 0.32, 0.81);
        cyl(jade, 0, h + 0.35, z, r, 0.29, 0.42, 32);
        cyl(brass, 0, h + 0.6, z, r + 0.04, r + 0.04, 0.1, 32);
        cyl(cool, 0, h + 0.66, z, r - 0.03, r - 0.03, 0.035, 32);
    }
    geo(opal, ball, 0, 3.82, z, 0.32, 0.32, 0.32);
    // Streams leave the rim horizontally and fall under gravity.
    const streams = boxBatch(),
        jets = [];
    for (let k = 0; k < 24; k++) {
        const a = (TAU * k) / 24;
        const arc = new THREE.CatmullRomCurve3(
            Array.from({ length: 9 }, (_, j) => {
                const t = j / 8,
                    r = 1.31 + t * 0.73;
                return new THREE.Vector3(Math.sin(a) * r, 1.8 + 0.12 * t - 1.25 * t * t, Math.cos(a) * r);
            }),
        );
        jets.push(arc);
        streams.geo(tone(0x4898a2, neon), new THREE.TubeGeometry(arc, 10, 0.015, 4, false), 0, 0, z);
    }
    streams.flush(root);
    // Highlights drift along the jets, staying on the same parabolic paths.
    const particles = new THREE.BufferGeometry(),
        p = new THREE.Vector3();
    const drops = new THREE.BufferAttribute(new Float32Array(jets.length * 9), 3);
    drops.setUsage(THREE.DynamicDrawUsage);
    particles.setAttribute("position", drops);
    particles.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
    const water = new THREE.Points(particles, new THREE.PointsMaterial({ size: 0.038, color: 0xbffaff }));
    water.position.z = z;
    root.add(water);
    return (t, reduced) => {
        water.visible = !reduced;
        if (reduced) return;
        jets.forEach((jet, i) => {
            for (let j = 0; j < 3; j++) {
                jet.getPoint((t * 1.8 + i * 0.372 + j / 3) % 1, p);
                drops.setXYZ(i * 3 + j, p.x, p.y + 0.014, p.z);
            }
        });
        drops.needsUpdate = true;
    };
}

export function buildBelmont(scene, quality) {
    const root = new THREE.Group();
    root.name = "Belmont Plaza · Photo Salon";
    root.position.set(PLAZA.x, 0, PLAZA.z);
    root.userData.interiorDetail = { x: PLAZA.x, y: 2, z: PLAZA.z, range: 68 };
    scene.add(root);
    const floor = geometry(
        root,
        new THREE.PlaneGeometry(69.6, 33.65),
        new THREE.MeshStandardMaterial({
            map: lobbyFloor(quality.low),
            roughness: 0.3,
            metalness: 0.09,
        }),
        0,
        0.026,
        0,
    );
    floor.rotation.x = -HALF;
    const b = boxBatch(),
        sky = celestialMap();
    architecture(b, sky);
    const setClocks = galleryClocks(root, b, sky);
    concierge(b);
    const rig = armillary(root, b, sky);
    const fountain = palmCourt(b, root);
    lounges(b);
    const frames = SUBJECTS.map((_, i) => exhibit(b, i, i < 3 ? 29 - 7 * i : 6 - 7 * i));
    b.flush(root);
    const mirror = ["high", "ultra"].includes(quality.tier) ? polishedFloor(root, scene) : null;
    const guests = [];
    for (const [x, z, yaw, outfit] of [
        [-1.58, -6.05, PI, "clerk"],
        [21.7, 3.85, 0.19, "socialite"],
        [-17.6, 4, -0.1, "salesman"],
        [4.6, 10.2, -1.1, "lady"],
    ]) {
        const guest = randomPedestrian(0.39 + 0.09 * guests.length, { anim: "idle", outfit });
        guest.position.set(x, 0.03, z);
        guest.rotation.y = yaw;
        root.add(guest);
        guests.push(guest);
    }
    return {
        root,
        setPrints(prints) {
            for (const update of frames) update(prints);
        },
        update(dt, t, p, inside, reduced, crowdOn, seconds) {
            if (mirror) mirror.visible = inside;
            if (Math.abs(p.z - PLAZA.z) > 42 || Math.abs(p.x - PLAZA.x) > 48) return;
            if (!reduced) rig.rotation.y += dt * 0.075;
            setClocks(seconds);
            if (inside) fountain(t, reduced);
            for (const guest of guests) {
                guest.visible =
                    (crowdOn || guest === guests[0]) &&
                    Math.hypot(p.x - PLAZA.x - guest.position.x, p.z - PLAZA.z - guest.position.z) < (quality.low ? 15 : 24);
                if (guest.visible) animateHuman(guest, t, { mode: "idle" });
            }
        },
    };
}
