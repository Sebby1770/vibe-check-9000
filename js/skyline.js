// The upper storeys on the club side of 47th. Each tier starts on an existing
// roof. Windows, trim and stonework cost three draws across the whole row.
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";
import { roomPane } from "./textures.js";

function bay() {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 160;
    const g = canvas.getContext("2d");
    g.fillStyle = "#17171e";
    g.fillRect(0, 0, 128, 160);
    roomPane(g, 5, 7, 118, 138, "#fffbec", 1, true);
    g.fillStyle = "#93796b";
    g.fillRect(0, 149, 128, 6);
    const map = new THREE.CanvasTexture(canvas);
    map.name = "Midtown clerestories";
    map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map, vertexColors: true });
}

export function upperStoreys(root, tanks) {
    const b = boxBatch();
    const glass = bay();
    const stone = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .81 });
    const lights = new THREE.MeshBasicMaterial({ vertexColors: true });
    const tint = (material, hex) => ({ material, tint: new THREE.Color(hex) });
    const slate = tint(stone, 0x33303a), pearl = tint(stone, 0xd7b894);
    const amber = tint(lights, 0xffb666), opal = tint(lights, 0x95e2d3);
    const rooms = [0x414958, 0x636d85, 0x49506c, 0xd58b54, 0xffd895, 0xc3e0fa].map(c => tint(glass, c));
    const pane = new THREE.PlaneGeometry(1, 1);
    // Keep whole bays on each wall, including the narrow return walls.
    let seed = 1954;
    const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    function tower(x, z, base, tiers, cladding, accent) {
        const wall = tint(stone, cladding);
        let floor = base;
        for (const [w, d, storeys] of tiers) {
            const h = storeys * 3.12;
            b.box(wall, x, floor + h / 2, z, w, h, d);
            b.box(slate, x, floor + h - .27, z, w + .28, .42, d + .28);
            b.box(pearl, x, floor + h, z, w + .59, .16, d + .59);
            for (let i = 0; i < 4; i++) {
                const a = i * Math.PI / 2, dx = Math.sin(a), dz = Math.cos(a);
                const span = i % 2 ? d : w, depth = (i % 2 ? w : d) / 2;
                const bays = Math.max(2, Math.round(span / 2.2)), pitch = (span - .62) / bays;
                const atX = u => x + dx * (depth + .04) + dz * u;
                const atZ = u => z + dz * (depth + .04) - dx * u;
                for (let j = 0; j <= bays; j++) {
                    const u = (j - bays / 2) * pitch;
                    const edge = j === 0 || j === bays;
                    const rib = edge || j % 3 === 0;
                    const top = floor + h + (edge ? .56 : -.6);
                    b.box(rib ? pearl : wall, atX(u), (floor + top) / 2, atZ(u), rib ? .34 : .18, top - floor, rib ? .5 : .21, a);
                    if (rib) {
                        b.box(slate, atX(u) + dx * .26, top - 1.93, atZ(u) + dz * .26, .18, 3.86, .043, a);
                        b.box(accent, atX(u) + dx * .29, top - 1.34, atZ(u) + dz * .29, .078, 2.23, .034, a);
                        b.box(pearl, atX(u), floor + .47, atZ(u), .46, .94, .61, a);
                    }
                    if (j === bays) continue;
                    const cx = atX(u + pitch / 2), cz = atZ(u + pitch / 2);
                    for (let k = 0; k < storeys; k++) {
                        const room = rooms[Math.floor(random() * 5.4)];
                        b.geo(room, pane, cx, floor + 1.52 + k * 3.12, cz, pitch * .64, 2.06, 1, a);
                    }
                }
            }
            floor += h;
        }
        return floor;
    }
    // The roofline steps down on either side of the opening over the marquee.
    const west = tower(-27.7, -5.8, 6.725, [[20, 19, 4], [16, 14, 4], [10, 10, 2]], 0x956e59, amber);
    const loft = tower(-8.25, -7, 8.65, [[14.7, 16, 3]], 0x644a40, amber);
    tanks.push([-10, loft + .08, -5, .94]);
    // Leave the Astoria's billboard truss and maintenance walkway in front.
    const hotel = tower(27.7, -3.9, 14.6, [[20, 21, 6], [15, 15, 5], [10, 10, 3]], 0xb6a287, opal);
    for (const [x, y, z, edge] of [[-27.7, west, -5.8, amber], [27.7, hotel, -3.9, opal]]) {
        for (let i = 0; i < 3; i++) {
            const span = 7 - 2 * i;
            b.box(slate, x, y + i * 1.48 + .8, z, span, 1.5, span);
            b.box(edge, x, y + i * 1.48 + 1.48, z, span + .14, .15, span + .14);
        }
        b.cyl(pearl, x, y + 7.5, z, .18, 1.15, 6, 8);
        b.cyl(slate, x, y + 12.4, z, .07, .1, 4, 6);
        b.cyl(tint(lights, 0xff2637), x, y + 14.5, z, .14, .14, .31, 8);
    }
    for (const m of b.flush(root)) {
        m.name = "47th Street • setback towers";
        // A shadow from this combined mesh would black out most of the block
        // when the midday sun passes directly behind the three towers.
        m.userData.noShadow = true;
        m.receiveShadow = m.material === stone;
    }
    return { update(night) {
        glass.color.setScalar(.16 + .50 * night);
        lights.color.setScalar(.35 + 1.15 * night);
    } };
}
