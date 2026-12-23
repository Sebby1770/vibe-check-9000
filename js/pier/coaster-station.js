import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";

function glass(w, h, draw) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d");
    g.translate(w / 2, h / 2);
    g.textAlign = "center";
    g.textBaseline = "middle";
    draw(g, w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.42, 1.37, 1.26) });
}

function star(g, x, y, r) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4,
            s = i % 2 ? r * 0.19 : r;
        g.lineTo(x + s * Math.cos(angle), y + s * Math.sin(angle));
    }
    g.fill();
}

function marquee(g, w, h) {
    const navy = "#05233b",
        pale = "#fff1b9",
        aqua = "#4df3e2",
        red = "#ff4529";
    g.fillStyle = navy;
    g.fillRect(-w / 2, -h / 2, w, h);
    // Double-breaking waves either side of the hand-shadowed speed lettering.
    for (const s of [1, -1]) {
        g.save();
        g.scale(s, 1);
        for (let k = 0; k < 4; k++) {
            g.fillStyle = k % 2 ? navy : aqua;
            g.beginPath();
            const y = k * 14;
            g.moveTo(-1015, 20 + y);
            g.bezierCurveTo(-886, 58 + y, -870, -190 + y, -726, -40 + y);
            g.bezierCurveTo(-915, -102 + y, -792, 118 + y, -561, 79 + y);
            g.bezierCurveTo(-768, 136 + y, -874, 121 + y, -1015, 108 + y);
            g.fill();
        }
        g.fillStyle = pale;
        for (const [x, y, r] of [
            [-949, -96, 47],
            [-882, -161, 21],
            [-680, -156, 25],
            [-574, -116, 17],
            [-743, 19, 18],
            [-901, 161, 29],
        ])
            star(g, x, y, r);
        for (const y of [150, 171]) g.fillRect(-824, y, 339, 7);
        g.restore();
    }
    g.fillStyle = pale;
    g.font = "bold 44px Arial, sans-serif";
    g.fillText("C O M E T     P I E R", 0, -161);
    g.font = "italic 900 290px Impact, Arial Black, Arial, sans-serif";
    g.lineJoin = "round";
    g.save();
    g.scale(1.08, 0.93);
    g.lineWidth = 29;
    g.strokeStyle = "#730f25";
    g.strokeText("RIPTIDE", -9, 27, 1170);
    g.lineWidth = 24;
    g.shadowColor = red;
    g.shadowBlur = 21;
    g.strokeStyle = red;
    g.strokeText("RIPTIDE", 0, 5, 1170);
    g.lineWidth = 7;
    g.strokeStyle = pale;
    g.strokeText("RIPTIDE", 0, 5, 1170);
    g.shadowBlur = 0;
    g.fillStyle = red;
    g.fillText("RIPTIDE", 0, 5, 1170);
    g.restore();
    g.font = "bold 47px Arial, sans-serif";
    g.fillStyle = pale;
    g.fillText("R O L L E R     C O A S T E R", 0, 169);
}

// Enamel maker's badge on the top surface of the lead car.
export function nameplate() {
    return glass(1024, 128, (g, w, h) => {
        g.fillStyle = "#0b2838";
        g.fillRect(-w / 2, -h / 2, w, h);
        g.lineWidth = 4;
        g.strokeStyle = "#e7b268";
        g.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14);
        g.font = "bold italic 82px Georgia,serif";
        g.fillStyle = "#ffdda1";
        g.fillText("R I P T I D E", 0, 5, 484);
        for (const side of [-1, 1]) {
            g.fillStyle = "#ff7546";
            star(g, side * 293, 0, 38);
            g.fillStyle = "#6ee4cd";
            for (let j = -1; j < 2; j++) g.fillRect(side * 341, j * 22 - 4, side * (j ? 104 : 132), 8);
        }
    });
}

function legend(words, bg = "#841b2a", letters = "#ffe9ab") {
    return glass(768, 144, (g, w, h) => {
        g.fillStyle = bg;
        g.fillRect(-w / 2, -h / 2, w, h);
        g.strokeStyle = letters;
        g.lineWidth = 4;
        g.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
        g.fillStyle = letters;
        g.font = "bold 86px Georgia, serif";
        g.fillText(words, 0, 5, 684);
    });
}

export function boardingHouse(root, route) {
    // The west front faces the midway. Local +x follows the platform south.
    const room = new THREE.Group();
    room.position.set(493, 0, -34);
    room.rotation.y = -Math.PI / 2;
    room.name = "Riptide • departure hall";
    root.add(room);
    const b = boxBatch(),
        { box, cyl, geo } = b;
    const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, emissive: 0x0b0706 });
    const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.23, metalness: 0.43, emissive: 0x1c1007 });
    const tone = (hex, material = paint) => ({ material, tint: new THREE.Color(hex) });
    const navy = tone(0x0d2941),
        cream = tone(0xf1d4a5),
        vermilion = tone(0xd93524),
        oxblood = tone(0x651c2b),
        brass = tone(0xeaa955, metal),
        teal = tone(0x147b7d),
        wood = tone(0x884330);
    const colors = Array.from({ length: 3 }, () => new THREE.MeshBasicMaterial());
    const [red, gold, blue] = colors;
    const chasing = Array.from({ length: 4 }, () => new THREE.MeshBasicMaterial());
    const bulb = new THREE.SphereGeometry(1, 8, 5),
        flat = new THREE.PlaneGeometry();
    const side = [-1, 1],
        half = Math.PI / 2;
    const lamps = (x, y, z, r, material = gold) => geo(material, bulb, x, y, z, r, r, r);
    const logo = glass(2048, 464, marquee),
        tickets = legend("TICKETS"),
        entrance = legend("BOARD HERE", "#043739", "#ffe89d");
    const trackSign = legend("HOLD TIGHT", "#053044");
    // The train nose arrives at the centre, on the running rails at local z=-9.
    box(navy, 0, 0.66, -4.94, 22, 1.36, 5.78);
    box(wood, 0, 1.446, -4.92, 22, 0.195, 5.81);
    box(cream, 0, 1.51, -7.653, 22, 0.094, 0.38);
    box(teal, 0, 1.41, -7.861, 22, 0.127, 0.047);
    box(navy, 0, 0.735, -11.42, 22, 1.5, 2.07);
    box(gold, 0, 1.475, -10.37, 22, 0.046, 0.041);
    for (let i = 0; i < 9; i++) {
        box(i % 2 ? wood : oxblood, 0, i * 0.172 + 0.086, -0.19 - i * 0.235, 6.22, 0.176, 0.4);
        box(brass, 0, i * 0.172 + 0.166, -0.009 - i * 0.235, 6.25, 0.035, 0.051);
        box(gold, 0, i * 0.172 + 0.111, -0.02 - i * 0.235, 6.24, 0.019, 0.029);
    }
    // Stepped main sign, painted wave scrollwork and four circuits of pilot bulbs.
    box(navy, 0, 6.86, -0.515, 22, 0.53, 1.69);
    box(oxblood, 0, 6.84, -0.17, 19.75, 3.58, 0.79);
    box(brass, 0, 6.84, 0.046, 18.46, 4.41, 0.58);
    box(navy, 0, 6.84, 0.177, 18.32, 4.25, 0.36);
    geo(logo, flat, 0, 6.84, 0.377, 17.72, 3.989);
    for (const s of side) {
        box(blue, 0, 6.84 + s * 2.057, 0.39, 18.27, 0.044, 0.04);
        box(blue, s * 9.108, 6.84, 0.39, 0.047, 4.14, 0.04);
        for (let j = -38; j <= 38; j++) lamps(0.238 * j, 6.84 + 2.172 * s, 0.421, 0.062, chasing[Math.abs(j) % 4]);
        for (let j = -8; j <= 8; j++) lamps(9.195 * s, 6.84 + 0.235 * j, 0.421, 0.063, chasing[Math.abs(j) % 4]);
        for (let i = 0; i < 4; i++) {
            const x = s * (9.88 + 0.452 * i),
                h = 5.77 - 0.55 * i;
            box(teal, x, 6.62, -0.161, 0.524, h, 0.801);
            box(brass, x, 6.62, 0.26, 0.376, h, 0.077);
            box(i % 2 ? blue : red, x, 6.62, 0.306, 0.072, h - 0.15, 0.045);
            lamps(x, 6.62 + h / 2 + 0.151, 0.03, 0.15);
        }
    }
    for (let k = 0; k < 15; k++) {
        const x = (k - 7) * 1.396;
        box(k % 2 ? cream : vermilion, x, 4.577, -0.525, 1.396, 0.156, 2.419, 0, 0.14);
        box(k % 2 ? cream : vermilion, x, 4.283, 0.688, 1.396, 0.264, 0.116);
        for (const dx of [-0.46, 0, 0.46]) lamps(x + dx, 4.324, 0.749, 0.064);
    }
    box(brass, 0, 4.101, 0.679, 21.03, 0.067, 0.16);
    box(navy, 0, 3.684, 0.298, 4.473, 0.89, 0.424);
    geo(entrance, flat, 0, 3.684, 0.52, 4.47, 0.839);
    for (const s of side) {
        const x = s * 6.9;
        // Cashier windows, striped skirting and illuminated portholes.
        box(teal, x, 1.79, -1.044, 5.47, 3.581, 1.958);
        for (let i = -6; i <= 6; i++) box(i % 2 ? cream : vermilion, x + 0.388 * i, 0.663, -0.012, 0.388, 1.33, 0.137);
        box(brass, x, 1.379, 0.055, 5.42, 0.125, 0.51);
        box(navy, x, 2.39, 0.044, 4.79, 1.83, 0.12);
        for (const j of [-1, 1]) {
            box(blue, x + 1.93 * j, 2.375, 0.116, 0.061, 1.72, 0.051);
            box(wood, x + 1.28 * j, 2.389, 0.145, 1.094, 1.64, 0.046);
            for (let m = -2; m < 3; m++) box(brass, x + 1.28 * j, 2.416 + m * 0.279, 0.204, 1, 0.041, 0.059);
        }
        cyl(brass, x, 2.341, 0.123, 0.781, 0.781, 0.196, 32, 0, half);
        cyl(teal, x, 2.341, 0.23, 0.685, 0.685, 0.065, 32, 0, half);
        cyl(navy, x, 2.341, 0.29, 0.52, 0.52, 0.065, 32, 0, half);
        for (let i = -4; i <= 4; i++) box(brass, x + i * 0.108, 2.341, 0.346, 0.028, 0.974 - 0.105 * Math.abs(i), 0.04);
        geo(tickets, flat, x, 3.687, 0.216, 3.813, 0.711);
        for (const l of [3.54, 9.95]) {
            const post = s * l;
            box(oxblood, post, 2.19, -0.14, 0.701, 4.38, 0.79);
            for (const u of [-1, 1]) box(gold, post + u * 0.208, 2.32, 0.271, 0.059, 3.15, 0.057);
            for (const y of [0.31, 1.12, 3.582, 4.03]) box(brass, post, y, -0.143, 0.863, 0.12, 0.928);
        }
        // Hand rails beside the steps.
        for (let i = 0; i < 3; i++) {
            cyl(brass, s * 3.04, 0.604 + 0.693 * i, -0.144 - 0.945 * i, 0.053, 0.058, 1.091, 10);
            lamps(s * 3.04, 1.16 + 0.693 * i, -0.144 - 0.945 * i, 0.108);
        }
        box(brass, s * 3.04, 1.839, -1.072, 0.092, 0.123, 2.414, 0, 0.631);
    }
    // Open-sided passenger shed. The double clerestory is high enough for
    // the train on the lift run and provides the receding lines from the cab.
    box(navy, 0, 5.472, -6.84, 23.7, 0.36, 13.54);
    for (let j = -3; j <= 3; j++) {
        const x = j * 3.69;
        box(teal, x, 5.155, -6.67, 0.239, 0.316, 12.785);
        box(gold, x, 4.982, -8.91, 0.109, 0.044, 5.24);
        for (const z of [-1.65, -6.51, -11.85]) {
            if (j === 0 && z !== -11.85) continue;
            box(oxblood, x, 3.328, z, 0.227, 3.544, 0.293);
            box(brass, x, 2.179, z, 0.28, 0.095, 0.372);
            box(blue, x, 4.067, z, 0.246, 1.91, 0.312);
        }
    }
    for (let j = -9; j <= 9; j++) {
        const x = 1.172 * j;
        box(navy, x, 2.531, -12.85, 1.176, 5.053, 0.277);
        box(j % 2 ? teal : vermilion, x, 2.718, -12.68, 0.72, 3.625, 0.099);
        box(brass, x, 2.718, -12.591, 0.074, 3.425, 0.06);
    }
    for (const y of [1.732, 3.981]) box(gold, 0, y, -12.483, 21.916, 0.064, 0.099);
    geo(trackSign, flat, -11.207, 4.413, -9, 4.574, 0.857, 1, half);
    box(navy, -11.385, 4.428, -9, 0.331, 1.115, 4.719);
    for (const s of side) box(red, -11.202, 4.429 + s * 0.489, -9, 0.028, 0.045, 4.762);
    b.flush(room);
    // Brass tide gauges on alternate sides of the chain lift. Use the same
    // elevations as the running rails. The mark is in feet above pier level.
    const gauges = glass(512, 1024, (g) => {
        for (let i = 1; i <= 4; i++) {
            g.save();
            g.translate(0, -640 + i * 256);
            g.fillStyle = i % 2 ? "#9f2426" : "#025257";
            g.fillRect(-256, -128, 512, 256);
            g.strokeStyle = "#ffcf8f";
            g.lineWidth = 6;
            g.strokeRect(-232, -107, 464, 214);
            g.fillStyle = "#fff4c9";
            g.font = "bold 145px Georgia,serif";
            g.fillText(i * 25 + " ft", 0, 6, 407);
            g.restore();
        }
    });
    for (let i = 1; i <= 4; i++) {
        let lo = 0,
            hi = route.crest;
        for (let j = 0; j < 13; j++) {
            const d = (lo + hi) * 0.5;
            if (route.at(d).point.y < i * 25 * 0.3048) lo = d;
            else hi = d;
        }
        const { x, y, z } = route.at(hi).point;
        const side = i % 2 ? -1 : 1,
            px = x + side * 2.82;
        box(cream, x + side * 1.53, y - 0.46, z, 3.16, 0.17, 0.16);
        box(navy, px, y + 1.31, z, 0.151, 3.71, 0.155);
        box(blue, px, y + 0.703, z + 0.081, 0.068, 2.144, 0.027);
        box(brass, px, y + 2.375, z, 2.293, 1.165, 0.192);
        const panel = flat.clone(),
            uv = panel.attributes.uv;
        for (let j = 0; j < uv.count; j++) uv.setY(j, (4 - i + uv.getY(j)) / 4);
        geo(gauges, panel, px, y + 2.375, z + 0.105, 2.22, 1.11);
        for (let j = -3; j <= 3; j++) lamps(px + j * 0.31, y + 3.011, z, 0.071);
    }
    b.flush(root);
    let palette = -1;
    return (t, reduced, theme = 0, themeColors) => {
        if (theme !== palette) {
            palette = theme;
            const paints = theme && themeColors ? themeColors : ["#ff4726", "#ffda8d", "#3ef6e3"];
            colors.forEach((m, i) => m.color.set(paints[i]).multiplyScalar(i === 1 ? 2.1 : 1.88));
        }
        const phase = Math.floor(t * 8) % 4;
        chasing.forEach((m, i) => m.color.copy(gold.color).multiplyScalar(reduced ? 0.82 : i === phase ? 1.69 : 0.251));
    };
}
