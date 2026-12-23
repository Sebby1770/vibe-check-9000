import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";

// The two 1950s riveted portals straddle four lanes. Dimensions are in metres
// relative to the centre of the bridge. Raising the ends on viaducts leaves
// the quays and warehouses visible through the truss from the coaster.
const X = 644,
    roadY = 17,
    half = 7.6,
    start = -225,
    end = 178;
const towers = [-113, 67],
    crown = 54.8,
    sides = [-1, 1];
const steel = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x0d141e });
const lit = new THREE.MeshBasicMaterial({ vertexColors: true });
const tint = (color, material = steel) => ({ material, tint: new THREE.Color(color) });
const lamp = (r, g, b) => tint(new THREE.Color(r, g, b), lit);
const asphalt = tint(0x252d38),
    iron = tint(0x253948),
    blue = tint(0x57717c),
    silver = tint(0x92a9aa);
const stone = tint(0x727d82),
    ivory = tint(0xd3c6a6),
    amber = lamp(5, 2.22, 0.42),
    cream = lamp(4, 3.3, 1.57);
const copper = lamp(0.72, 0.28, 0.065),
    sea = lamp(0.104, 0.42, 0.53),
    red = lamp(4, 0.093, 0.016);
const bulb = new THREE.OctahedronGeometry(1);

function bead(b, m, x, y, z, r) {
    b.geo(m, bulb, x, y, z, r, r, r);
}
// z and y coordinates on the side elevations, x and y on the portals.
function sideBar(b, m, x, z1, y1, z2, y2, width, depth = width) {
    const dz = z2 - z1,
        dy = y2 - y1;
    b.box(m, x, (y1 + y2) / 2, (z1 + z2) / 2, depth, width, Math.hypot(dy, dz) + 0.023, 0, -Math.atan2(dy, dz));
}
function lintel(b, m, z, x1, y1, x2, y2, w, d = w) {
    const dx = x2 - x1,
        dy = y2 - y1;
    b.box(m, (x1 + x2) / 2, (y1 + y2) / 2, z, Math.hypot(dx, dy) + 0.026, w, d, 0, 0, Math.atan2(dy, dx));
}

function span(b) {
    const { box } = b,
        mid = (start + end) / 2,
        length = end - start;
    box(asphalt, 0, roadY - 0.33, mid, 14.79, 0.66, length);
    box(ivory, 0, roadY + 0.012, mid, 0.17, 0.031, length);
    for (const s of sides) {
        const x = s * 7.16;
        box(blue, x, roadY + 0.25, mid, 0.24, 0.77, length);
        box(iron, x, roadY - 2.16, mid, 0.47, 0.47, length);
        box(copper, x + s * 0.21, roadY - 0.4, mid, 0.06, 0.085, length);
        box(silver, x * 0.98, roadY + 0.85, mid, 0.17, 0.11, length);
        for (let i = 0; i < 68; i++) {
            const z = start + (i * length) / 68;
            sideBar(b, blue, x, z, roadY - (i % 2 ? 2.16 : 0.53), z + length / 68, roadY - (i % 2 ? 0.53 : 2.16), 0.19, 0.22);
            box(silver, x * 0.98, roadY + 0.66, z, 0.11, 0.46, 0.118);
            if (i % 2 === 0) box(iron, 0, roadY - 2.16, z, 14.21, 0.32, 0.48);
            box(ivory, s * 3.52, roadY + 0.012, z + 1.77, 0.14, 0.031, 2.55);
        }
        for (let i = 0; i < 26; i++) {
            const z = start + 6.5 + i * 15.6;
            if (towers.some((pier) => Math.abs(pier - z) < 4)) continue;
            const u = s * 6.84;
            box(iron, u, roadY + 2.71, z, 0.116, 5.45, 0.121);
            lintel(b, blue, z, u, roadY + 5.38, u - s * 1.59, roadY + 5.86, 0.148);
            box(cream, u - s * 1.57, roadY + 5.76, z, 0.72, 0.22, 0.43);
            bead(b, amber, u - s * 1.57, roadY + 5.72, z, 0.265);
        }
    }
    for (const z of [-216, -178, -146, 100, 133, 171]) {
        for (const s of sides) {
            box(stone, s * 5.28, 5.91, z, 2.73, 15.74, 3.43);
            box(iron, s * 5.28, 1.11, z, 3.73, 5.63, 5.79);
            box(blue, s * 5.28, 3.82, z, 3.92, 0.52, 6.2);
        }
        box(stone, 0, 14.06, z, 15.14, 1.42, 4.17);
    }
    for (const z of [-199, 153]) {
        box(stone, 0, 6.41, z, 19.74, 16.73, 13.24);
        box(iron, 0, 2.3, z, 20.36, 4.21, 14.22);
        box(blue, 0, 14.83, z, 20.16, 0.65, 13.64);
        // Carry the carriageway through the pair of cable anchor blocks.
        for (const s of sides) {
            box(stone, s * 8.44, 18.17, z, 3.73, 6.74, 11.72);
            box(blue, s * 8.44, 21.67, z, 4.13, 0.44, 11.91);
            box(cream, s * 9.33, 21.98, z, 0.89, 0.11, 8.14);
        }
    }
}

function portal(b, z, beacons) {
    const { box } = b;
    box(stone, 0, 2.12, z, 21.84, 8.9, 11.78);
    box(iron, 0, 1.08, z, 22.77, 5.47, 12.29);
    box(blue, 0, 6.55, z, 21.98, 0.76, 12.02);
    box(iron, 0, 13.91, z, 20.42, 1.72, 7.67);
    for (const s of sides) {
        const x = s * half;
        box(stone, x, 9.84, z, 5.73, 6.52, 8.7);
        box(blue, x, 12.64, z, 5.94, 1.21, 8.98);
        // Four legs per side make the lattice legible in both directions.
        for (const face of sides) {
            const u = x + face * 1.04;
            for (const f of sides) {
                const a = z + f * 2.37,
                    bend = z + f * 1.34;
                sideBar(b, iron, u, a, 13.9, bend, crown, 1.37, 1.08);
                sideBar(b, silver, u + face * 0.59, a, 13.9, bend, crown, 0.42, 0.17);
                sideBar(b, copper, u + face * 0.71, a, 16.94, bend, crown, 0.11, 0.11);
                for (let i = 0; i < 6; i++) {
                    const t = i / 6,
                        step = 1 / 6,
                        from = 15.18 + t * 37.8,
                        to = from + 6.3;
                    sideBar(b, blue, u, z + f * (2.37 - t), from, z - f * (2.37 - t - step), to, 0.289, 0.24);
                }
            }
        }
        for (let i = 0; i <= 6; i++) box(blue, x, 15.22 + i * 6.3, z, 3.51, 0.48, 6.17 - i * 0.329);
        box(blue, x, 54.07, z, 4.07, 2.67, 5.19);
        box(silver, x, 55.55, z, 4.42, 0.54, 5.42);
        box(iron, x, 56.29, z, 3.31, 0.99, 4.29);
        box(blue, x, 57.15, z, 2.04, 0.99, 3.21);
        box(amber, x, 55.23, z, 4.41, 0.173, 5.34);
        box(iron, x, 58.53, z, 0.231, 2.02, 0.24);
        bead(b, beacons, x, 59.57, z, 0.581);
        for (const f of sides) {
            const u = x + s * 1.78;
            box(sea, u, 54.03, z + f * 1.63, 0.75, 1.54, 0.44);
            bead(b, amber, u, 13.69, z + f * 3.1, 0.397);
            bead(b, red, s * 10.3, 7.26, z + f * 4.52, 0.36);
        }
    }
    // Twin cross-braced lintels above a shallow trussed arch.
    for (const f of sides) {
        const depth = z + f * 1.28;
        for (const y of [31.38, 35.33, 49.81, 53.7]) box(iron, 0, y, depth, 14.23, 0.76, 0.82);
        for (const y of [31.38, 49.81]) {
            for (let j = 0; j < 4; j++) {
                const x = j * 3.3 - 6.6;
                lintel(b, silver, depth, x, y + (j % 2 ? 3.91 : 0), x + 3.3, y + (j % 2 ? 0 : 3.91), 0.39);
            }
        }
        const arch = (u) => 31.22 - 3.59 * (u / 6.44) ** 2;
        for (let j = 0; j < 8; j++) {
            const a = (j - 4) * 1.61;
            lintel(b, blue, depth, a, arch(a), a + 1.61, arch(a + 1.61), 0.5, 0.7);
        }
        for (const s of sides) lintel(b, blue, depth, 0, 35.33, 6.78 * s, 49.83, 0.44);
    }
}

function cables(b) {
    for (const s of sides) {
        const x = half * s;
        for (const [z0, z1, sections, curve] of [
            [-199, towers[0], 30, (t) => 21.4 + 33.4 * t * t],
            [towers[0], towers[1], 64, (t) => 22.7 + 32.1 * (2 * t - 1) ** 2],
            [towers[1], 153, 30, (t) => 21.4 + 33.4 * (1 - t) ** 2],
        ]) {
            const z = (i) => z0 + ((z1 - z0) * i) / sections;
            for (let j = 0; j < sections; j++) {
                const a = z(j),
                    h = curve(j / sections),
                    k = curve((j + 1) / sections);
                sideBar(b, blue, x, a, h, z(j + 1), k, 0.38, 0.48);
                sideBar(b, copper, x + s * 0.249, a, h, z(j + 1), k, 0.092, 0.097);
                if (j % 2 === 0 && j > 1 && j < sections - 1) {
                    const len = h - roadY;
                    b.box(blue, x, (h + roadY) / 2, a, 0.107, len, 0.134);
                    b.box(silver, x, h - 0.21, a, 0.62, 0.68, 0.31);
                }
                bead(b, amber, x + s * 0.358, h + 0.21, a, 0.29);
            }
        }
    }
}

// Bake the tiny cars once, then move just their instance matrices. Each lane
// keeps a fixed headway and wraps out of view behind the riverfront warehouses.
function traffic(group) {
    const fleets = [],
        transform = new THREE.Matrix4(),
        length = end - start;
    for (const [index, paint] of [0xd88920, 0x293e59, 0xb54a3e].entries()) {
        const cars = boxBatch(),
            body = tint(paint, lit);
        cars.box(body, 0, 0.66, 0, 1.94, 0.74, 4.7);
        cars.box(tint(0x16293c, lit), 0, 1.22, -0.13, 1.71, 0.49, 2.39);
        cars.box(index === 2 ? tint(0xd3c6a6, lit) : body, 0, 1.53, -0.16, 1.79, 0.16, 2.21);
        for (const s of sides) {
            cars.box(steelTint, s * 0.854, 1.24, -0.37, 0.087, 0.46, 0.098);
            cars.box(cream, s * 0.69, 0.77, 2.367, 0.28, 0.28, 0.1);
            cars.box(red, s * 0.768, 0.81, -2.363, 0.23, 0.16, 0.083);
            for (const z of [-1.56, 1.51]) cars.box(rubber, s * 0.943, 0.389, z, 0.13, 0.57, 0.64);
        }
        const [mesh] = cars.flush(new THREE.Group());
        const vehicles = new THREE.InstancedMesh(mesh.geometry, mesh.material, 8);
        vehicles.name = "North River span • sedans";
        vehicles.userData.noShadow = true;
        vehicles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        vehicles.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, roadY, (start + end) / 2), length / 2 + 10);
        group.add(vehicles);
        fleets.push(vehicles);
    }
    return (t) => {
        for (const [color, vehicles] of fleets.entries()) {
            for (let i = 0; i < 8; i++) {
                const dir = i % 2 ? 1 : -1,
                    outer = i % 4 >= 2;
                const step = ((color * 2 + (i >= 4 ? 1 : 0)) * length) / 6;
                const offset = (step + 29.2 * (i % 4) + 11 * Math.sin(i + color * 4) + t * (outer ? 8.85 : 12.64)) % length;
                const z = dir === 1 ? start + offset : end - offset;
                transform.makeRotationY(dir === 1 ? 0 : Math.PI);
                transform.setPosition(-dir * (outer ? 5.07 : 1.73), roadY, z);
                vehicles.setMatrixAt(i, transform);
            }
            vehicles.instanceMatrix.needsUpdate = true;
        }
    };
}

const rubber = tint(0x13212c, lit),
    steelTint = tint(0x99aaad, lit);

export function addBridge(root) {
    const bridge = new THREE.Group();
    bridge.name = "North River span";
    bridge.position.x = X;
    root.add(bridge);
    const b = boxBatch();
    const beacons = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.016, 0.009) });
    span(b);
    for (const z of towers) portal(b, z, beacons);
    cables(b);
    for (const mesh of b.flush(bridge)) mesh.userData.noShadow = true;
    const motor = traffic(bridge);
    motor(0);
    return ({ t = 0, reduced = false }) => {
        if (!reduced) motor(t);
        beacons.color.r = reduced ? 4 : 2.8 + 2.5 * Math.cos(3 * t);
    };
}
