/* Shared street and roof fittings. All coordinates are metres. The helper
   takes a static batch so a row of escapes costs one draw per material. */
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";

export function fireEscape(b, iron, x, wall, outward, first, stories, pitch = 3.15) {
    const at = (a, y, depth, w, h, d, tilt = 0) =>
        b.box(iron, x + a, y, wall + depth * outward, w, h, d, 0, 0, tilt);
    for (let i = 0; i < stories; i++) {
        const y = first + pitch * i;
        // Front and side rails, landing and two triangular wall brackets.
        at(0, y, .65, 2.54, .095, 1.31);
        at(0, y + .98, 1.26, 2.54, .06, .065);
        at(0, y + .29, 1.26, 2.54, .04, .045);
        for (let k = -6; k <= 6; k++) at(k * .205, y + .5, 1.26, .034, 1, .042);
        for (const s of [-1, 1]) {
            at(s * 1.23, y + .98, .63, .045, .055, 1.25);
            for (let k = 1; k < 5; k++) at(s * 1.23, y + .5, k * .25, .035, 1, .035);
            b.box(iron, x + s * 1.05, y - .44, wall + outward * .53, .072, .072, 1.35, 0, -.67 * outward);
        }
        if (i === stories - 1) continue;
        const dir = i % 2 ? -1 : 1;
        for (const depth of [.35, .95]) at(0, y + pitch / 2, depth, Math.hypot(2, pitch), .085, .06, dir * Math.atan2(pitch, 2));
        for (let k = 1; k < 11; k++) at(dir * (2 * k / 11 - 1), y + pitch * k / 11, .65, .24, .045, .65);
    }
}

// Low-poly staved wooden tanks, hooped and cross-braced. Build a single
// prototype, then instance it at each roof. Reuse it across district groups.
let cistern;
export function waterTowers(root, locations) {
    if (!locations.length) return;
    if (!cistern) {
        const wood = new THREE.MeshStandardMaterial({ color: 0x95694a, roughness: .9 });
        const iron = new THREE.MeshStandardMaterial({ color: 0x3b4143, roughness: .64 });
        const tank = boxBatch();
        tank.cyl(wood, 0, 3.57, 0, 1.52, 1.52, 3.02, 16);
        tank.cyl(iron, 0, 5.57, 0, .13, 1.7, 1, 16);
        const hoop = new THREE.CylinderGeometry(1.56, 1.56, .074, 16, 1, true);
        for (const y of [2.12, 2.54, 3.3, 4.13, 4.97]) tank.geo(iron, hoop, 0, y, 0);
        tank.box(iron, 0, 2, 0, 2.46, .17, 2.46);
        for (const s of [-1, 1]) {
            for (const d of [-1, 1]) {
                tank.box(iron, s, 1, d, .115, 2, .115);
                tank.box(iron, 0, 1, d, 2.72, .072, .072, 0, 0, s * .78);
            }
            tank.box(iron, s, 1, 0, 2.72, .072, .072, Math.PI / 2, 0, s * .78);
        }
        cistern = tank.flush(new THREE.Group());
    }
    const transform = new THREE.Object3D();
    for (const proto of cistern) {
        const mesh = new THREE.InstancedMesh(proto.geometry, proto.material, locations.length);
        mesh.name = "Rooftop cisterns";
        mesh.userData.noShadow = true;
        locations.forEach(([x, y, z, scale = 1], i) => {
            transform.position.set(x, y, z);
            transform.scale.setScalar(scale);
            transform.updateMatrix();
            mesh.setMatrixAt(i, transform.matrix);
        });
        root.add(mesh);
    }
}
