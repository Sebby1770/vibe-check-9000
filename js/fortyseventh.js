/* The south sidewalk. Dottie's enamel lunch counter and the Astoria's
   limestone lobby have real openings onto their walk-in rooms. */
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";
import { verticalNeonCanvas } from "./kit.js";

function sign(root, text, x, y, z, w, h, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = 1536;
    canvas.height = Math.round(canvas.width * h / w);
    const g = canvas.getContext("2d");
    g.scale(1, canvas.height / 300);
    g.textBaseline = "middle";
    g.textAlign = "center";
    paint(g);
    const map = new THREE.CanvasTexture(canvas);
    map.name = text;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
    mesh.position.set(x, y, z);
    root.add(mesh);
}

function star(g, x, y, r) {
    g.beginPath();
    for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, d = r * (i % 2 ? .14 : i % 4 ? .48 : 1);
        g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.fill();
}

function dinerBoard(g) {
    g.fillStyle = "#102127";
    g.fillRect(0, 0, 1536, 300);
    g.lineWidth = 4;
    for (const y of [16, 284]) {
        g.strokeStyle = "#70ffec";
        g.beginPath();
        g.moveTo(20, y); g.lineTo(1516, y); g.stroke();
    }
    g.strokeStyle = "#fff2d6";
    g.fillStyle = "#fc3655";
    g.shadowColor = "#ff143c";
    g.shadowBlur = 25;
    g.font = "italic 900 192px Georgia, serif";
    g.fillText("Dottie’s", 748, 134);
    g.lineWidth = 3;
    g.strokeText("Dottie’s", 748, 134);
    g.fillStyle = "#affff2";
    g.shadowColor = "#42ffe0";
    g.font = "bold 36px Arial, sans-serif";
    g.fillText("O P E N    A L L    N I G H T", 768, 246);
    for (const side of [-1, 1]) {
        g.fillStyle = "#ffeebc";
        const x = 768 + side * 555;
        star(g, x, 96, 48);
        star(g, x + 68, 69, 17);
        star(g, x - 67, 123, 21);
        g.font = "bold 52px Georgia, serif";
        g.fillText(side < 0 ? "COFFEE" : "PIE", x, 190);
        g.fillStyle = "#ff6779";
        for (const y of [226, 237]) g.fillRect(x - 117, y, 234, 3);
    }
}

function hotelBoard(g, canopy = false) {
    g.fillStyle = "#09191c";
    g.fillRect(0, 0, 1536, 300);
    g.strokeStyle = "#dfa356";
    g.lineWidth = 7;
    g.strokeRect(15, 13, 1506, 274);
    g.lineWidth = 2;
    g.strokeRect(30, 28, 1476, 244);
    g.fillStyle = "#ffdfa1";
    g.shadowColor = "#ff9428";
    g.shadowBlur = 18;
    if (!canopy) {
        g.font = "bold 45px Georgia, serif";
        g.fillText("H   O   T   E   L", 768, 73);
    }
    g.font = "148px Georgia, serif";
    g.fillText(canopy ? "THE ASTORIA" : "A S T O R I A", 768, canopy ? 155 : 189, 960);
    for (const s of [-1, 1]) {
        star(g, 768 + s * 591, 150, 83);
        if (!canopy) g.fillRect(768 + s * 318 - 136, 72, 272, 3);
    }
}

export function southFronts(root, { chrome, black, brick, stone, mint, red, amber }) {
    const b = boxBatch(), box = b.box;
    const green = new THREE.MeshStandardMaterial({ color: 0x195256, roughness: .37, metalness: .22 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xe6bf75, roughness: .32, metalness: .73, emissive: 0x462209 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xc8e9eb, transparent: true, depthWrite: false, opacity: .14, roughness: .13 });
    const opal = new THREE.MeshBasicMaterial({ color: 0xffdda0 });
    const pearl = new THREE.SphereGeometry(.053, 6, 4);

    // Dottie's stainless-steel skirting stops at the door jambs.
    box(chrome, -27.65, 4.93, 12.62, 22.3, 3.57, .22);
    for (const [left, right] of [[-38.8, -28.4], [-25.6, -16.5]]) {
        const w = right - left, cx = (left + right) / 2;
        box(green, cx, .395, 12.62, w, .79, .22);
        for (const y of [.11, .21, .31, .41, .51, .61, .76]) box(chrome, cx, y, 12.76, w, .05, .09);
        box(red, cx, .65, 12.79, w, .035, .06);
        box(glass, cx, 1.97, 12.61, w, 2.36, .02);
        box(chrome, cx, 2.63, 12.65, w, .078, .17);
        for (let i = 0; i <= 5; i++) {
            const x = left + .075 + i * (w - .15) / 5;
            box(chrome, x, 1.97, 12.61, .15, 2.36, .22);
            box(green, x, 1.96, 12.735, .068, 2.3, .035);
        }
        for (let i = 0; i < 5; i++) {
            const x = left + .075 + (i + .5) * (w - .15) / 5;
            box(black, x, 2.91, 12.66, .035, .46, .055);
            box(opal, x, 3.09, 12.71, (w - .15) / 5 - .19, .043, .06);
        }
    }
    box(chrome, -27.65, 3.27, 13.02, 22.35, .24, 1.25);
    box(mint, -27.65, 3.29, 13.66, 22.39, .064, .061);
    box(green, -27.65, 4.94, 12.82, 22.34, 3.09, .19);
    for (const y of [3.5, 6.42, 6.55]) box(chrome, -27.65, y, 12.996, 22.3, .08, .19);
    for (let i = 0; i < 6; i++) {
        for (const side of [-1, 1]) {
            const len = 2.8 - .21 * Math.abs(2.5 - i);
            box(i === 2 || i === 3 ? red : chrome, -27.65 + side * (7.82 + len / 2), 4.11 + i * .324, 13, len, .063, .17);
        }
    }
    sign(root, "DOTTIE'S • OPEN ALL NIGHT", -27.65, 4.96, 12.933, 15.3, 2.8, dinerBoard);

    // A limestone plinth, bronze fanlights, and a deep green hotel canopy.
    box(brick, 27.65, 9.15, 12.62, 22.3, 10.6, .28);
    for (const [left, right, n] of [[16.5, 23.6, 2], [26.4, 38.8, 4]]) {
        const w = right - left, cx = (left + right) / 2;
        box(stone, cx, .37, 12.61, w, .74, .35);
        box(glass, cx, 2.31, 12.59, w, 3.14, .025);
        box(brass, cx, 2.85, 12.62, w, .11, .22);
        for (let i = 0; i <= n; i++) {
            const x = left + .31 + i * (w - .62) / n;
            box(stone, x, 2.03, 12.64, .62, 4.06, .42);
            box(brass, x, 3.63, 12.87, .64, .085, .11);
            box(stone, x, .42, 12.74, .71, .82, .44);
        }
        for (let i = 0; i < n; i++) {
            const x = left + .31 + (i + .5) * (w - .62) / n;
            box(brass, x, 1.79, 12.64, .05, 2.12, .16);
            for (let k = -3; k <= 3; k++) {
                const a = k * .36;
                box(brass, x + .47 * Math.sin(a), 2.89 + .47 * Math.cos(a), 12.64, .04, .96, .08, 0, 0, -a);
            }
        }
    }
    for (const y of [4, 7.22, 13.9, 14.35]) {
        box(stone, 27.65, y, 12.77, 22.3, y === 4 ? .37 : .22, .35);
        box(brass, 27.65, y + .12, 12.96, 22.3, .045, .072);
    }
    for (const x of [16.92, 21.45, 33.75, 38.32]) {
        box(stone, x, 9.15, 12.77, .71, 10.22, .24);
        for (const dx of [-.19, 0, .19]) box(brass, x + dx, 9.04, 12.91, .044, 9.52, .046);
    }
    box(green, 25, 3.43, 13.98, 6.5, .68, 3.2);
    for (const y of [3.12, 3.73]) box(brass, 25, y, 14, 6.57, .065, 3.22);
    box(opal, 25, 3.066, 14.21, 6.16, .045, 2.48);
    for (const x of [21.9, 28.1]) {
        for (let i = 0; i < 10; i++) b.geo(opal, pearl, x, 3.035, 12.99 + i * .27);
        box(brass, x, 4.27, 14.03, .07, .07, 2.9, 0, .405);
    }
    box(green, 27.6, 10.4, 12.81, 10.38, 1.72, .123);
    sign(root, "ASTORIA", 27.6, 10.4, 12.895, 10.15, 1.55, hotelBoard);
    sign(root, "THE ASTORIA", 25, 3.435, 15.592, 5.4, .52, g => hotelBoard(g, true));
    // The blade is readable on both approaches.
    const bx = 36.6;
    box(black, bx, 8.6, 14, .2, 7.8, 2.2);
    for (const y of [4.67, 12.53]) box(brass, bx, y, 14, .24, .06, 2.24);
    for (let i = 0; i <= 25; i++) b.geo(amber, pearl, bx, 4.85 + i * .3, 15.13);
    for (const y of [5.2, 8.6, 12]) box(black, bx, y, 12.82, .12, .12, .2);
    const hotel = new THREE.MeshBasicMaterial({ map: verticalNeonCanvas("HOTEL", "#E0B25A", 256, 960, "#120c08") });
    for (const side of [-1, 1]) {
        const face = new THREE.Mesh(new THREE.PlaneGeometry(2, 7.5), hotel);
        face.position.set(bx + side * .112, 8.6, 14);
        face.rotation.y = side * Math.PI / 2;
        root.add(face);
    }
    for (const mesh of b.flush(root)) mesh.name = "Dottie's & the Astoria";
}
