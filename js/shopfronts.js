/* The projecting trade signs are readable along the street, the name signs
   across it. Both faces of every enamel drum use one hand-lettered atlas. */
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";
import { SHOPS } from "./zones.js";

const trades = [
    // Centre of mounting bar, tube colour, bends in the glass.
    [-37.94, "#ad73ff", "M128 53 A75 75 0 1 0 128.1 53 M128 100 A28 28 0 1 0 128.1 100 M128 125 v6 M67 129 A61 61 0 0 1 129 67 M78 128 A50 50 0 0 1 128 78 M188 128 A60 60 0 0 1 128 188"],
    [-27.5, "#38ffbd", "M99 57 H157 V99 H199 V157 H157 V199 H99 V157 H57 V99 H99 Z M128 80 V176 M80 128 H176"],
    [-16.1, "#ff4479", "M127 140 C69 140 72 90 72 74 Q99 76 108 99 Q111 78 128 55 Q145 78 148 99 Q157 76 184 74 C184 90 187 140 127 140 V206 M127 195 Q88 198 72 157 Q115 156 127 195 Q140 156 183 157 Q168 198 127 195"],
    [19, "#ffb343", "M57 84 H199 L128 154 Z M128 154 V195 M88 196 H168 M147 115 L185 54 M77 104 H178"],
    [30.4, "#ff3a56", "M94 151 A22 22 0 1 0 95 152 L174 64 L159 99 L106 154 M161 151 A22 22 0 1 1 160 152 L81 64 L96 99 L149 154"],
    [-37.25, "#f54a4c", "M64 117 H169 Q167 176 138 177 H92 Q71 175 64 117 M169 120 Q217 110 193 140 Q182 152 165 150 M66 190 H181 M87 97 C67 77 102 83 83 62 M119 98 C99 73 137 80 116 52 M151 97 C131 77 166 83 147 62"],
];

function signFaces() {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 512;
    const g = canvas.getContext("2d");
    const faces = trades.map(([, color, path], i) => {
        const col = i % 3, row = Math.floor(i / 3);
        g.save();
        g.translate(256 * col, 256 * row);
        g.fillStyle = "#0c101c";
        g.fillRect(0, 0, 256, 256);
        g.strokeStyle = color;
        g.shadowColor = color;
        g.lineJoin = g.lineCap = "round";
        const icon = new Path2D(path);
        icon.moveTo(241, 128);
        icon.arc(128, 128, 113, 0, 2 * Math.PI);
        for (const blur of [22, 12, 5, 0]) {
            g.shadowBlur = blur;
            g.lineWidth = blur ? 9 : 4;
            g.strokeStyle = blur ? color : "#fffadb";
            g.stroke(icon);
        }
        g.restore();
        const face = new THREE.CircleGeometry(1, 32);
        const uv = face.attributes.uv;
        for (let k = 0; k < uv.count; k++) {
            uv.setXY(k, (col + uv.getX(k)) / 3, (1 - row + uv.getY(k)) / 2);
        }
        return face;
    });
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return { faces, neon: new THREE.MeshBasicMaterial({ map }) };
}

// The painted spill on stone and pavement changes with the sign circuit.
// Baking it into one translucent draw keeps the point lights for the actors.
function softLight() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "#fff");
    fade.addColorStop(.42, "#ffffff62");
    fade.addColorStop(1, "#ffffff00");
    g.fillStyle = fade;
    g.fillRect(0, 0, 128, 128);
    return new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(c), vertexColors: true,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
}

export function buildShopfronts(root) {
    const b = boxBatch();
    const casing = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .41, metalness: .27 });
    const tube = new THREE.MeshBasicMaterial({ vertexColors: true });
    const tint = (material, color) => ({ material, tint: new THREE.Color(color) });
    const iron = tint(casing, 0x283238), gold = tint(casing, 0xc19856), opal = tint(tube, 0xffc57e);
    const linen = tint(casing, 0xf0d9af), red = tint(tube, 0xff3854);
    const glow = softLight();
    const plane = new THREE.PlaneGeometry(1, 1);
    const pool = (color, x, z, w, d) => b.geo(tint(glow, color), plane, x, .033, z, w, d, 1, 0, -Math.PI / 2);
    const { faces, neon } = signFaces();
    trades.forEach(([x, color], i) => {
        const diner = i === 5, s = diner ? 1 : -1;
        const wall = diner ? 13.12 : 31.55;
        const z = wall + s * 1.49, y = diner ? 4.94 : 4.56;
        b.box(iron, x, y, wall - s * .1, .32, 1.52, diner ? .27 : .8);
        for (const dz of [-1, 1]) {
            b.box(gold, x, y + dz * .52, wall + s * .59, .088, .088, 1.37);
            b.cyl(gold, x + dz * .11, y, z, .89, .89, .055, 32, 0, 0, Math.PI / 2);
            b.geo(neon, faces[i], x + dz * .15, y, z, .845, .845, 1, dz * Math.PI / 2);
        }
        b.cyl(iron, x, y, z, .88, .88, .22, 32, 0, 0, Math.PI / 2);
        b.cyl(tint(tube, color), x, y, z, .894, .894, .059, 32, 0, 0, Math.PI / 2);
        // At the end of the row the glow has only a narrow pier for backing.
        b.geo(tint(glow, color), plane, x, y, wall + .051 * s, i === 0 ? 1.64 : 4.7, 5.4, 1, diner ? 0 : Math.PI);
    });

    // The row of small shops has a continuous string course and individual
    // fabric valances. The central doorway and lettered trim remain clear.
    b.box(iron, 1.2, 6.65, 31.6, 80.1, .22, .32);
    b.box(gold, 1.2, 6.73, 31.4, 80.18, .07, .16);
    for (const x of [-38.58, -27.5, -16.1, -8.48, 19, 30.4, 40.94]) {
        b.box(iron, x, 9.58, 31.595, .43, 5.72, .22);
        for (const dx of [-.13, .13]) b.box(gold, x + dx, 9.57, 31.47, .055, 5.64, .05);
        b.box(linen, x, 12.18, 31.54, .69, .31, .54);
    }
    const pools = { records: 0xb078fe, florist: 0xfc437c, pharmacy: 0x45efc4, barber: 0xff3c48, liquor: 0xffaa4d };
    for (const shop of SHOPS) {
        if (shop.id === "rivoli") continue;
        const cx = (shop.minX + shop.maxX) / 2, width = shop.maxX - shop.minX - .5;
        const color = pools[shop.id];
        pool(color, cx, 30.92, width * 1.14, 3.52);
        b.geo(tint(glow, color), plane, cx, 5.58, 31.52, width * 1.26, 3.92, 1, Math.PI);
        b.box(linen, cx, 2.623, 30.716, width, .052, .057);
        b.box(opal, cx, 2.791, 31.18, width - .32, .058, .082);
        for (const side of [-1, 1]) {
            const x = cx + side * (width / 2 - .17);
            b.box(gold, x, 3.54, 31.245, .071, .075, 1.43, 0, -.75);
            b.box(gold, x, 4.022, 31.79, .182, .202, .15);
        }
    }
    // Stepped opal glass wings pick out the cinema from the opposite pavement.
    for (const [x, width] of [[-4, 7.18], [15.1, 5.38]]) {
        b.box(iron, x, 3.62, 31.77, width, 1.51, .25);
        for (const side of [-1, 1]) {
            for (let j = 0; j < 3; j++) {
                const w = width / 2 - 1.02 - .24 * j;
                b.box(j === 1 ? red : opal, x + side * (w / 2 + .93), 3.89 - .16 * j, 31.56, w, .057, .13);
            }
            b.box(gold, x + side * .87, 3.68, 31.55, .085, 1.16, .19);
        }
        for (let j = -3; j <= 3; j++) {
            const a = j * .32;
            b.box(j === 0 ? red : opal, x + Math.sin(a) * .426, 3.14 + Math.cos(a) * .43, 31.58, .062, .76, .114, 0, 0, -a);
        }
    }
    pool(0xffb04b, 6, 30, 15, 4.1);
    pool(0xffce81, 25, 14.2, 9, 3.86);
    pool(0x6eeaca, -27, 13.84, 21.3, 3.1);
    for (const s of [-1, 1]) {
        for (const x of [5.94, 10.72, 15.87]) {
            pool(0xff2450, x * s, 13.57, 4.74, 2.78);
            b.geo(tint(glow, 0xff2452), plane, x * s, 3.94, 13.1, 3.86, 8.78);
        }
    }
    for (const m of b.flush(root)) {
        m.name = "47th Street • awnings & trade signs";
        m.userData.noShadow = true;
        m.userData.interiorDetail = { x: 0, y: 3, z: 22, range: 100 };
        if (m.material === glow) m.renderOrder = 1;
    }
    return { update(night) {
        neon.color.setScalar(.74 + 1.48 * night);
        tube.color.setScalar(.66 + 1.16 * night);
        glow.opacity = .24 * night;
    } };
}
