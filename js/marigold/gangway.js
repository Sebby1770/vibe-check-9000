import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";

function marquee() {
    const board = document.createElement("canvas");
    board.width = 1536;
    board.height = 288;
    const g = board.getContext("2d");
    const back = g.createLinearGradient(0, 0, 0, 288);
    back.addColorStop(0, "#163948");
    back.addColorStop(1, "#081326");
    g.fillStyle = back;
    g.fillRect(0, 0, 1536, 288);
    g.lineWidth = 4;
    g.strokeStyle = "#ecb66c";
    g.strokeRect(7, 8, 1522, 272);
    g.lineWidth = 2;
    g.strokeRect(17, 18, 1502, 252);
    g.save();
    g.translate(768, 144);
    for (const s of [-1, 1]) {
        g.save();
        g.translate(s * 620, 0);
        for (let j = 0; j < 16; j++) {
            g.beginPath();
            g.moveTo(-7, -23);
            g.lineTo(0, j % 4 ? (j % 2 ? -42 : -64) : -84);
            g.lineTo(7, -23);
            g.fillStyle = "#ffe4ac";
            g.fill();
            g.rotate(Math.PI / 8);
        }
        g.beginPath();
        g.arc(0, 0, 18, 0, Math.PI * 2);
        g.fillStyle = "#ffd368";
        g.fill();
        g.restore();
    }
    g.textAlign = "center";
    g.fillStyle = "#ffda83";
    g.font = "bold 120px Georgia, serif";
    g.fillText("S.S. MARIGOLD", 0, 8, 1040);
    g.fillStyle = "#9ff6dc";
    g.font = "bold 53px Georgia, serif";
    g.fillText("M I D N I G H T   G A L A", 0, 83);
    g.restore();
    const map = new THREE.CanvasTexture(board);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.8, 1.6, 1.36) });
}

export function buildGangway(root) {
    const group = new THREE.Group();
    group.name = "S.S. Marigold · boarding steps";
    group.position.set(450, 0, 35.4);
    root.add(group);
    const batch = boxBatch(),
        { box, cyl, geo } = batch;
    const paint = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x130a09 });
    const light = new THREE.MeshBasicMaterial({ vertexColors: true });
    const enamel = (color, k = 0) => ({ material: k ? light : paint, tint: new THREE.Color(color).multiplyScalar(k || 1) });
    const gold = enamel(0xf9b451, 1.04),
        red = enamel(0xc2202c),
        carpet = enamel(0x9e142c),
        brass = enamel(0xb26a21),
        wood = enamel(0x71301b),
        cream = enamel(0xffe7ba),
        dusk = enamel(0x162438),
        green = enamel(0x113d49),
        bulb = enamel(0xffd387, 3.21),
        jade = enamel(0x5dfac2, 1.74);
    const orb = new THREE.SphereGeometry(1, 12, 9),
        sides = [-1, 1],
        half = Math.PI / 2;
    const sphere = (m, x, y, z, r) => geo(m, orb, x, y, z, r, r, r);
    // The jamb hides the fixed railing along the ship side. The uppermost
    // step is level with the timber deck just above the hull.
    const rise = 4.781,
        run = 10.34,
        start = 0.076,
        steps = 29;
    const length = Math.hypot(rise, run),
        slope = -Math.atan2(rise, run);
    box(dusk, 0, rise / 2 - 0.15, start + run / 2, 3.243, 0.222, length, 0, slope);
    for (let i = 0; i < steps; i++) {
        const z = start + ((i + 0.5) * run) / steps,
            y = ((i + 1) * rise) / steps;
        box(wood, 0, y - 0.104, z, 3.14, 0.207, run / steps);
        box(i % 2 ? carpet : red, 0, y - 0.093, z, 2.37, 0.205, run / steps + 0.015);
        for (const s of sides) {
            box(gold, s * 1.118, y - 0.089, z, 0.032, 0.21, run / steps + 0.017);
            box(brass, s * 1.337, y - 0.013, z - 0.164, 0.324, 0.037, 0.027);
            if (i % 3 === 1) box(bulb, s * 1.334, y - 0.076, z - 0.187, 0.191, 0.055, 0.045);
        }
    }
    for (const s of sides) {
        const x = 1.565 * s;
        for (const [offset, size, c] of [
            [-0.08, 0.26, green],
            [0.086, 0.081, gold],
            [0.61, 0.045, brass],
            [1.015, 0.09, gold],
        ]) {
            box(c, x, rise / 2 + offset, start + run / 2, size, size, length, 0, slope);
        }
        for (let i = 0; i <= 12; i++) {
            const z = start + (i * run) / 12,
                y = (i * rise) / 12;
            cyl(cream, x, y + 0.512, z, 0.044, 0.054, 0.977);
            cyl(brass, x, y + 0.147, z, 0.088, 0.104, 0.175);
            if (i % 3 === 0) {
                cyl(brass, x, y + 1.118, z, 0.089, 0.112, 0.228);
                sphere(bulb, x, y + 1.297, z, 0.127);
            }
        }
        // Fluted deco piers and standing lanterns flanking the red carpet.
        const a = s * 2.618;
        box(dusk, a, 1.457, 0.437, 0.56, 2.916, 0.634);
        box(green, a, 1.452, 0.099, 0.428, 2.734, 0.084);
        for (let k = -1; k <= 1; k++) box(k ? gold : jade, a + k * 0.147, 1.44, 0.046, 0.046, 2.27, 0.048);
        for (const [height, color, size] of [
            [0.133, brass, 0.693],
            [0.284, gold, 0.637],
            [2.538, gold, 0.613],
            [2.686, brass, 0.71],
            [3.784, gold, 0.68],
        ]) {
            box(color, a, height, 0.392, size, 0.123, size + 0.04);
        }
        for (let j = 0; j < 3; j++)
            box(j === 1 ? bulb : gold, a, 3.913 + 0.121 * j, 0.406, 0.511 - j * 0.142, 0.122, 0.511 - j * 0.142);
        cyl(brass, a, 4.281, 0.406, 0.064, 0.099, 0.218);
        sphere(bulb, a, 4.48, 0.406, 0.177);
    }
    box(dusk, 0, 3.18, 0.471, 5.971, 1.221, 0.784);
    box(gold, 0, 3.18, 0.067, 5.82, 1.126, 0.061);
    geo(marquee(), new THREE.PlaneGeometry(), 0, 3.18, 0.032, 5.63, 1.053, 1, Math.PI);
    for (const s of sides) {
        box(brass, 0, 3.18 + s * 0.617, 0.414, 6, 0.077, 0.931);
        for (let j = -14; j <= 14; j++) sphere(bulb, j * 0.202, 3.18 + s * 0.604, -0.037, 0.043);
    }
    // Low velvet rope leaves the full staircase visible from Pier 47.
    for (const x of [-2.09, 0, 2.09]) {
        cyl(dusk, x, 0.048, 0.015, 0.148, 0.178, 0.096, 18);
        cyl(gold, x, 0.151, 0.015, 0.05, 0.124, 0.135, 18);
        cyl(brass, x, 0.61, 0.015, 0.038, 0.052, 0.896);
        cyl(gold, x, 0.971, 0.015, 0.082, 0.082, 0.108, 18);
        sphere(gold, x, 1.133, 0.015, 0.114);
    }
    for (const s of sides) {
        const cord = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(0, 0.973, 0),
            new THREE.Vector3(s * 1.045, 0.317, 0),
            new THREE.Vector3(s * 2.09, 0.973, 0),
        );
        geo(red, new THREE.TubeGeometry(cord, 22, 0.041, 8), 0, 0, 0.015);
    }
    // Embarkation vestibule projecting just past the ship's hull.
    box(dusk, 0, rise + 1.51, 11.541, 3.732, 3.024, 2.29);
    box(cream, 0, rise + 1.547, 10.375, 3.546, 2.94, 0.141);
    box(wood, 0, rise + 1.32, 10.271, 2.34, 2.68, 0.142);
    box(brass, 0, rise + 1.31, 10.187, 0.057, 2.626, 0.046);
    box(green, 0, rise + 3.044, 11.304, 3.98, 0.181, 3.15);
    box(gold, 0, rise + 2.908, 9.744, 3.96, 0.089, 0.099);
    for (const s of sides) {
        cyl(brass, s * 0.578, rise + 1.857, 10.147, 0.358, 0.358, 0.107, 24, 0, half);
        cyl(bulb, s * 0.578, rise + 1.857, 10.086, 0.271, 0.271, 0.062, 24, 0, half);
        sphere(gold, s * 0.158, rise + 1.15, 10.147, 0.08);
    }
    batch.flush(group);
}
