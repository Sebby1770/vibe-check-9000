import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { facade, lettering, signs } from "./shore-art.js";

const sides = [-1, 1];
const randomGenerator = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Keep a full bay at either edge when the footprint steps back. Window
// spacing depends on the footprint, not on the dimensions of the atlas.
function wrap(geometry, width, depth, floors, random) {
    const { uv, normal } = geometry.attributes;
    const u = Math.floor(random() * 16),
        v = Math.floor(random() * 16);
    for (let j = 0; j < uv.count; j++) {
        const bays = Math.ceil((normal.getX(j) ? depth : width) / 2.05);
        uv.setXY(j, (uv.getX(j) * bays + u) / 16, (uv.getY(j) * floors + v) / 16);
    }
    return geometry;
}

export function buildShoreline(root) {
    const daylight = { value: 0 },
        random = randomGenerator(8671);
    const fronts = [0, 1, 2].map((type) => facade(type, daylight));
    const masonry = new THREE.MeshLambertMaterial({ vertexColors: true });
    const neon = new THREE.MeshBasicMaterial({ vertexColors: true });
    const aviation = new THREE.MeshBasicMaterial();
    const letteringMat = new THREE.MeshBasicMaterial({ map: lettering() });
    const paint = (hex) => ({ material: masonry, tint: new THREE.Color(hex) });
    const tube = (r, g, b) => ({ material: neon, tint: new THREE.Color(r, g, b) });
    const brass = paint(0xc69b57),
        ivory = paint(0xe5ceb2),
        copper = paint(0x38736d),
        stone = paint(0x7b746b),
        dark = paint(0x242330);
    const rail = paint(0x304352),
        granite = paint(0x544946),
        flint = paint(0x433d3f);
    const gold = tube(3.6, 1.71, 0.37),
        milk = tube(4.2, 3.44, 1.56),
        jade = tube(0.28, 2.3, 1.24),
        red = tube(3, 0.12, 0.025),
        ice = tube(0.33, 1.18, 2.55);
    const corbels = [ivory, stone, rail, brass];
    const tints = [0xc9ba9e, 0x797780, 0xa68c7f, 0xd4c7a9, 0x485870, 0x87969b, 0x766e69, 0xbea591];
    const beacon = new THREE.OctahedronGeometry(1);
    const unit = new THREE.BoxGeometry();
    // Each block uses its own quay as local +Z. The leading edge is zero.
    function block(name, x, z, angle, extent, landmark, accent) {
        const b = boxBatch(),
            box = b.box;
        const bank = new THREE.Group();
        bank.name = name;
        bank.position.set(x, 0, z);
        bank.rotation.y = angle;
        root.add(bank);
        function wall(x, z, y, w, d, floors, type, color) {
            const h = floors * (type === 2 ? 3.9 : 3.15);
            const geometry = wrap(unit.clone(), w, d, floors, random);
            b.geo({ material: fronts[type], tint: new THREE.Color(color) }, geometry, x, y + h / 2, z, w, h, d);
            box(dark, x, y + h + 0.01, z, w + 0.4, 0.26, d + 0.4);
            return y + h;
        }
        function sign(id, x, y, z, w) {
            const plate = new THREE.PlaneGeometry();
            const uv = plate.attributes.uv;
            for (let i = 0; i < uv.count; i++) uv.setY(i, (signs.length - 1 - id + 0.015 + 0.97 * uv.getY(i)) / signs.length);
            box(dark, x, y, z - 0.15, w + 0.41, w * 0.25 + 0.41, 0.29);
            b.geo(letteringMat, plate, x, y, z + 0.04, w, w * 0.25, 1);
        }
        function aerial(x, y, z, h) {
            b.cyl(dark, x, y + h * 0.5, z, 0.12, 0.45, h, 6);
            for (let i = 0; i < 3; i++) b.cyl(i === 1 ? red : milk, x, y + h * (0.17 + 0.28 * i), z, 0.21, 0.26, h * 0.19, 6);
            b.geo(aviation, beacon, x, y + h, z, 0.76, 0.98, 0.76);
        }
        function tank(x, y, z) {
            for (const dx of sides) for (const dz of sides) box(rail, x + dx * 1.2, y + 1.6, z + dz * 1.2, 0.35, 3.3, 0.35);
            b.cyl(granite, x, y + 5.1, z, 2.23, 2.23, 4.5, 10);
            for (let i = 0; i < 4; i++) b.cyl(dark, x, y + 3.3 + i * 1.2, z, 2.27, 2.27, 0.15, 10);
            b.cyl(rail, x, y + 8, z, 0.12, 2.72, 1.6, 10);
        }
        function finial(x, y, z, w, light) {
            const metal = light === jade ? copper : brass;
            for (let i = 0; i < 4; i++) {
                const s = w * (1 - i * 0.175);
                box(metal, x, y + 1.87 * i + 1, z, s, 2, s);
                box(light, x, y + 1.87 * i + 0.42, z, s + 0.12, 0.4, s + 0.12);
            }
            b.cyl(metal, x, y + 11, z, 0.88, 0.29 * w, 8, 4, Math.PI / 4);
            b.cyl(light, x, y + 14.4, z, 0.88, 1.23, 1.8, 4, Math.PI / 4);
            aerial(x, y + 15, z, 8);
        }
        function offices(x, z, w, d, h, i) {
            const style = i % 5;
            const color = tints[Math.floor(random() * tints.length)];
            const edge = corbels[i % 4];
            const floors = Math.ceil(h / 3.15);
            const stepped = h > 38;
            const upper = stepped ? Math.floor(floors * 0.46) : 0;
            let roof = wall(x, z, 1, w, d, floors - upper, style % 2, color);
            if (style === 2 && h > 38)
                for (const s of sides) box(edge, x + s * (w * 0.5 - 0.47), roof * 0.5, z + d * 0.5, 0.91, roof, 0.72);
            box(edge, x, roof + 0.3, z, w + 0.8, 0.41, d + 0.8);
            if (stepped) {
                w *= 0.74;
                d *= 0.76;
                roof = wall(x, z, roof + 0.5, w, d, upper, style % 2, color);
                box(edge, x, roof + 0.32, z, w + 0.85, 0.5, d + 0.85);
            }
            const light = [gold, jade, gold, ice, milk][style];
            if (style !== 3) box(light, x, roof - 0.58, z, w + 0.08, 0.22, d + 0.08);
            if (h > 58 && style !== 1) {
                box(edge, x, roof + 2, z, w * 0.75, 4, d * 0.72);
                for (let n = -3; n <= 3; n++) box(light, x + w * 0.096 * n, roof + 2, z + d * 0.36 + 0.04, 0.21, 2.6, 0.09);
                if (style === 0) finial(x, roof + 4, z, w * 0.64, light);
                else if (style === 2) {
                    // Terraced radio building with a broad mast.
                    for (let i = 0; i < 4; i++) {
                        const cap = w * (0.62 - 0.118 * i);
                        box(edge, x, roof + 5 + i * 1.82, z, cap, 2, cap);
                        box(light, x, roof + 5.24 + i * 1.82, z, cap + 0.17, 0.41, cap + 0.17);
                    }
                    aerial(x, roof + 12, z, 9);
                } else {
                    // Sharp triangular fin stacks on the old hotels.
                    const metal = style === 3 ? copper : stone;
                    for (let k = -3; k <= 3; k++) {
                        const dx = x + w * 0.086 * k,
                            depth = d * 0.61,
                            h = 12 - 3 * Math.abs(k);
                        box(metal, dx, roof + 4 + h * 0.5, z, w * 0.082, h, depth);
                        box(light, dx, roof + 4 + h * 0.5, z + depth * 0.51, 0.29, h, 0.2);
                    }
                    b.geo(aviation, beacon, x, roof + 16.35, z, 0.53, 0.57, 0.53);
                }
            } else {
                box(stone, x, roof + 1.5, z, w * 0.42, 2.8, d * 0.6);
                if (i % 4 === 1) tank(x, roof + 2.5, z);
                else if (i % 3 === 0) aerial(x, roof + 2.8, z, 5 + random() * 8);
            }
        }

        function crown(cx, z, light) {
            // A rib of luminous glass between three pairs of limestone wings.
            const roof = wall(cx, z, 1, 29, 26, 18, 0, 0xc1ae97);
            wall(cx, z, roof, 22, 20, 12, 0, 0xbba58d);
            for (const s of sides) {
                for (let n = 0; n < 3; n++) {
                    const h = 67 + 12 * n,
                        w = 12.3 - n * 3;
                    const dx = cx + s * w;
                    box(ivory, dx, h / 2, z + 8, 2.3, h, 10);
                    box(brass, dx, h / 2, z + 13.1, 1.35, h, 0.27);
                    box(light, dx, h - 17, z + 13.3, 0.43, 34, 0.13);
                    box(light, dx, h, z + 8, 2.41, 0.53, 10.1);
                }
                box(ivory, cx + s * 5.1, 100, z, 1.2, 21, 13);
                box(light, cx + s * 5.1, 103, z + 6.55, 0.6, 14, 0.13);
            }
            wall(cx, z, 95.1, 12.9, 12.8, 5, 0, 0xd8cdbb);
            for (let i = -3; i <= 3; i++) {
                const height = 106 - Math.abs(i) * 3.7;
                box(brass, cx + i * 1.17, height * 0.5, z + 12.46, 1.13, height, 2.9);
                box(i % 2 ? light : milk, cx + i * 1.17, height - 20, z + 13.99, 0.56, 40, 0.22);
            }
            for (let j = 0; j < 5; j++) {
                const w = 12.2 - j * 1.7;
                box(ivory, cx, 112 + j * 2.28, z, w, 2.6, w);
                box(j % 2 ? light : milk, cx, 112 + j * 2.28, z, w + 0.16, 0.8, w + 0.16);
            }
            for (let j = 0; j < 8; j++) {
                const a = (j * Math.PI) / 4;
                b.cyl(light, cx + 1.22 * Math.cos(a), 126, z + 1.22 * Math.sin(a), 0.29, 0.44, 10, 5);
            }
            b.cyl(brass, cx, 126, z, 1.2, 1.75, 10, 8);
            aerial(cx, 131, z, 16);
        }
        function crane(x, z) {
            // Raised electric level-luffing jib, stayed back to the machinery house.
            const line = (metal, ax, ay, bx, by, d, sz) =>
                box(
                    metal,
                    x + (ax + bx) / 2,
                    (ay + by) / 2,
                    z + d,
                    Math.hypot(ax - bx, ay - by),
                    sz,
                    sz,
                    0,
                    0,
                    Math.atan2(by - ay, bx - ax),
                );
            const iron = paint(0x864535);
            for (const s of sides) {
                for (const offset of sides) line(iron, s * 2.54, 1.2, s * 1.2, 10, offset * 1.1, 0.58);
                line(rail, -3, 10.1, 0, 17, s * 1.16, 0.31);
                line(iron, 0, 17, 3, 10.1, s * 1.16, 0.31);
                line(rail, -3.5, 9.4, 0, 17, s * 1.16, 0.15);
                line(rail, 0, 17, 11, 22, s * 1.1, 0.105);
                line(iron, 2, 9.4, 11, 22, s * 1.1, 0.42);
                line(iron, 3.4, 9.4, 11.5, 21.8, s * 1.1, 0.28);
                for (let i = 0; i < 6; i++)
                    line(iron, 2 + 1.5 * i, 9.5 + 2.1 * i, 4.75 + 1.35 * i, 11.5 + 2.06 * i, s * 1.1, 0.14);
            }
            box(iron, x - 0.55, 9.4, z, 8.7, 1.2, 3.6);
            box(red, x, 17, z, 0.36, 0.39, 2.61);
            box(iron, x + 11.2, 22, z, 0.83, 0.71, 2.7);
            box(rail, x + 11.27, 15.78, z, 0.09, 12.4, 0.09);
            box(brass, x + 11.27, 9.6, z, 0.32, 0.63, 0.41);
            box(granite, x - 2.7, 11.3, z, 3.1, 2.6, 3.31);
            box(gold, x - 2.7, 11.7, z + 1.71, 2.45, 0.92, 0.08);
            for (let i = 0; i < 3; i++) box(dark, x - 3.4 + 0.7 * i, 11.7, z + 1.76, 0.14, 0.96, 0.14);
        }

        // Build the receding layers first, with gaps to frame each spire.
        box(granite, 0, -1.25, -53, extent, 4.75, 103);
        for (let j = 0; j < 2; j++) {
            let cursor = -extent * 0.5;
            for (let i = 0; cursor < extent * 0.5; i++) {
                const w = 14 + random() * 14;
                const x = cursor + w * 0.5;
                cursor += w + 1.1 + random() * 3;
                if (j === 1 && Math.abs(x - landmark) < 25) continue;
                const height = j === 0 ? 31 + 58 * random() ** 1.35 : 17 + 36 * random() ** 1.25;
                offices(x, -79 + j * 34 + random() * 8, w, 15 + random() * 8, height, i + 2 * j);
            }
        }
        if (name === "Trinity Point") crown(landmark, -44, accent);
        else {
            const y = wall(landmark, -45, 1, 27, 23, 19, 1, 0xccc0aa);
            wall(landmark, -45, y, 19, 17, 7, 0, 0xb3b2a1);
            finial(landmark, y + 22, -45, 16, accent);
            sign(name === "Atlantic Wharf" ? 4 : 2, landmark, y - 5, -33.3, 21);
            for (const s of sides) {
                box(ivory, landmark + 11 * s, y / 2, -33, 1.21, y, 1.3);
                box(accent, landmark + 11 * s, y / 2, -32.28, 0.43, y, 0.16);
            }
        }
        // Retaining wall, wet fenders and pilings, running lights and bollards.
        box(stone, 0, -1, -1.66, extent, 4, 1.45);
        box(ivory, 0, 1.12, -1.57, extent, 0.3, 1.86);
        box(dark, 0, -1.29, -0.77, extent, 0.74, 0.44);
        box(granite, 0, -0.23, -0.83, extent, 0.41, 0.22);
        const safety = paint(0xb8543a);
        for (let i = 0; i < Math.floor(extent / 16); i++) {
            const x = 4 + i * 16 - extent * 0.5;
            box(rail, x, 0.3, -0.69, 5.6, 0.54, 0.37);
            box(i % 3 === 2 ? jade : gold, x, 0.37, -0.493, 5.12, 0.17, 0.055);
            for (const s of sides) {
                box(safety, x + s * 0.61, 0.21, -0.57, 0.124, 2.64, 0.15);
                box(brass, x + s * 0.61, 1.57, -0.88, 0.14, 0.13, 0.79);
            }
            for (let j = 0; j < 4; j++) box(brass, x, 1.11 - 0.56 * j, -0.49, 1.22, 0.094, 0.09);
        }
        const piles = Math.floor(extent / 4);
        for (let i = 0; i < piles; i++) {
            const x = (i + 0.5) * 4 - extent * 0.5;
            box(flint, x, -0.45, -0.72, 0.72, 4.28, 0.72);
            box(dark, x, 1.47, -0.72, 0.77, 0.34, 0.77);
            if (i % 4 === 1) {
                box(dark, x, 3.25, -1.38, 0.21, 4.3, 0.21);
                b.cyl(brass, x, 5.13, -1.38, 0.37, 0.19, 0.4, 7);
                b.cyl(i % 12 === 5 ? accent : gold, x, 5.74, -1.38, 0.37, 0.37, 0.86, 7);
                b.cyl(dark, x, 6.32, -1.38, 0.08, 0.61, 0.31, 7);
                box(gold, x, 0.68, -0.44, 0.42, 0.11, 0.15);
            } else if (i % 2 === 0) {
                b.cyl(dark, x, 1.64, -1.84, 0.24, 0.24, 0.85, 6);
                b.cyl(brass, x, 2.09, -1.84, 0.35, 0.35, 0.15, 6);
            }
        }
        // Old bonded warehouses below the towers.
        const warehouses = Math.floor(extent / 38),
            step = extent / warehouses;
        for (let i = 0; i < warehouses; i++) {
            const x = (i + 0.5) * step - extent * 0.5,
                w = step - 3.5;
            if (name !== "Atlantic Wharf" && Math.abs(644 - (name === "Trinity Point" ? x + 535 : 535 - x)) < w / 2 + 8)
                continue;
            const front = -6 - random() * 4;
            if (i === 0 || (name === "Atlantic Wharf" && i === 6)) crane(x - 5, -2.9);
            else if (i % 3 === 0) {
                for (let j = 0; j < 5; j++) {
                    const u = x - 3.3 + j * 1.74;
                    const h = j % 3 === 1 ? 3.1 : 1.6;
                    box(granite, u, 1.3 + h * 0.5, -3.5, 1.67, h, 1.67);
                    box(brass, u, 1.3 + h, -3.5, 1.76, 0.1, 1.7);
                    for (const s of sides) box(stone, u + s * 0.64, 1.3 + h * 0.5, -2.64, 0.09, h, 0.11);
                }
            }
            const top = wall(x, front - 7, 4.9, w, 14, 1 + Math.floor(random() * 4), 2, i % 3 === 2 ? 0x9f5444 : 0x8d644d);
            box(granite, x, 3, front - 7, w, 4, 14);
            box(stone, x, top + 0.17, front - 7, w + 0.6, 0.57, 14.5);
            box(rail, x, 4.5, front - 1.7, w + 0.24, 0.33, 4);
            for (let j = -3; j <= 3; j++) {
                const u = x + (j * w) / 7.4;
                box(dark, u, 2.78, front + 0.08, 3.42, 3.3, 0.17);
                box(brass, u, 3.09, front + 0.17, 3.1, 1.98, 0.13);
                box(gold, u, 4.25, front + 0.26, 2.98, 0.17, 0.24);
                box(granite, u + w / 14.8, top / 2 + 0.54, front + 0.27, 0.35, top - 1, 0.51);
            }
            if (i % 2 === 1) {
                const id = (i + (name === "Trinity Point" ? 0 : name === "Atlantic Wharf" ? 3 : 4)) % signs.length;
                const width = Math.min(w - 2, 24);
                const h = width / 4;
                for (const s of sides) box(rail, x + s * width * 0.39, top + 1.6, front - 0.6, 0.21, 4, 0.21);
                sign(id, x, top + 1.73 + h / 2, front - 0.48, width);
            } else tank(x + 4, top + 0.64, front - 6);
        }
        for (const mesh of b.flush(bank)) mesh.userData.noShadow = true;
    }
    block("Trinity Point", 535, -205.5, 0, 310, 0, gold);
    block("Union Landing", 535, 141.7, Math.PI, 310, -23, jade);
    block("Atlantic Wharf", 681, -32, -Math.PI / 2, 348, 15, ice);

    return ({ t, reduced, daylight: day }) => {
        daylight.value = day;
        neon.color.setScalar(1 - day * 0.76);
        letteringMat.color.setScalar(2.18 - day * 1.17);
        const flash = reduced ? 0.65 : 0.16 + Math.pow(0.5 + 0.5 * Math.cos(3.4 * t), 7);
        aviation.color.setRGB(5 * flash, 0.18 * flash, 0.08 * flash);
    };
}
