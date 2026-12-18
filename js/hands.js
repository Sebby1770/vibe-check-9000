/* The hand points along -Z, palm down. All measurements are millimetres.
   Each oval section follows the bend of the wrist or a finger. Mirroring the
   finished right hand keeps thumbs and nail beds on the correct sides. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

function loft(rows, segments = 16) {
    const g = new THREE.PlaneGeometry(1, 1, segments, rows.length - 1);
    const p = g.attributes.position;
    const centers = rows.map(([z, w, h, x = 0, y = 0]) => new THREE.Vector3(x, y, z));
    for (let k = 0; k < rows.length; k++) {
        const [, w, h] = rows[k];
        const tangent = centers[Math.min(k + 1, rows.length - 1)].clone()
            .sub(centers[Math.max(0, k - 1)]).normalize();
        const across = new THREE.Vector3(1, 0, 0);
        across.addScaledVector(tangent, -tangent.x).normalize();
        const up = new THREE.Vector3().crossVectors(tangent, across);
        for (let j = 0; j <= segments; j++) {
            const a = 2 * Math.PI * j / segments;
            const v = centers[k].clone().addScaledVector(across, w * Math.cos(a)).addScaledVector(up, h * Math.sin(a));
            p.setXYZ((rows.length - 1 - k) * (segments + 1) + j, v.x, v.y, v.z);
        }
    }
    g.computeVertexNormals();
    return g;
}

function oval(x, y, z, w, h, d, pitch = 0, yaw = 0, roll = 0) {
    return new THREE.SphereGeometry(1, 12, 8).scale(w, h, d).rotateX(pitch).rotateY(yaw).rotateZ(roll).translate(x, y, z);
}

function painted(g, tint) {
    const c = new THREE.Color(tint), n = g.attributes.position.count;
    const attr = new THREE.BufferAttribute(new Float32Array(3 * n), 3);
    for (let i = 0; i < n; i++) attr.setXYZ(i, c.r, c.g, c.b);
    g.setAttribute("color", attr);
    return g;
}

function handShape(open) {
    const pieces = [], flesh = 0xb97952, nail = 0xe5ad8c;
    const add = (g, c = flesh) => pieces.push(painted(g, c));
    add(loft([
        [-102, 6, 4, -3], [-95, 31, 12, -3], [-83, 41, 15], [-63, 43, 17],
        [-39, 43, 19, -2], [-17, 38, 20, -2], [0, 33, 21], [18, 32, 21], [58, 34, 23],
    ], 24));
    // Graduated knuckles. The outer fingers curl more deeply into the palm.
    for (let i = 0; i < 4; i++) {
        const x = [-29, -9, 11, 30][i], z = [-85, -90, -86, -77][i];
        const len = [73, 79, 72, 57][i] * (open ? 1.089 : 1);
        const spread = open ? [-14, -3, 8, 19][i] : [-7, -2, 3, 7][i];
        const curl = open ? [10, 16, 20, 23][i] : [31, 39, 43, 41][i];
        const r = [10.7, 10.6, 10.1, 9.1][i];
        const ring = (t, width, bend) => [z - t * len, r * width, r * width, x + t * spread, 3 - bend * curl];
        add(loft([ring(1, .05, 1), ring(.98, .56, .95), ring(.92, .78, .83), ring(.82, .8, .63),
            ring(.75, .88, .51), ring(.63, .81, .32), ring(.51, .94, .16), ring(.43, .99, .09),
            ring(.32, .93, .04), ring(.08, 1.04, 0), ring(-.04, 1.1, .01), ring(-.2, .89, .06)], 12));
        add(oval(x, 8.6, z + 4, r, 7, 14), 0xbc7a54);
        const tilt = Math.atan2(1.9 * curl, len);
        add(oval(x + .86 * spread, 3 - .76 * curl + 6.6 * Math.cos(tilt),
            z - .88 * len - 6.6 * Math.sin(tilt), r * .58, 1.65, 7, -tilt), nail);
    }
    // Thenar pad, angled first metacarpal and the two joints of the thumb.
    add(oval(-29, -4, -39, 20, 18, 33, 0, .4));
    add(loft([[-104, .3, .3, -69, -26], [-101, 7, 7, -68, -24], [-95, 10, 10, -67, -21],
        [-82, 11, 11, -65, -15], [-77, 12, 12, -63, -13], [-65, 11.5, 12, -57, -10],
        [-52, 15, 14, -48, -7], [-36, 17, 15, -35, -4], [-20, 13, 12, -22, -3]]));
    add(oval(-72, -12.5, -94, 6.5, 2, 8, -.45, .1, .7), nail);
    return mergeGeometries(pieces);
}

function skin() {
    const rest = handShape(false), open = handShape(true);
    rest.morphAttributes.position = [open.attributes.position];
    rest.morphAttributes.normal = [open.attributes.normal];
    return new THREE.Mesh(rest, new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: .64, emissive: 0x2e160f,
    }));
}

function cloth(rows, color, roughness = .85) {
    return new THREE.Mesh(loft(rows, 24), new THREE.MeshStandardMaterial({color, roughness}));
}

export function makeHand(side) {
    const g = new THREE.Group();
    const band = cloth([[11, 35, 24], [13, 36, 25], [19, 36, 25], [21, 35, 24]], 0x16151a, .31);
    band.material.metalness = .5;
    band.material.emissive.setHex(side < 0 ? 0xff00aa : 0x00fff7);
    band.material.emissiveIntensity = .4;
    const cuff = cloth([[27, 33, 22], [27, 38, 26], [30, 39, 27], [60, 40, 28]], 0xf4ead9);
    const sleeve = cloth([[51, 39, 27], [51, 45, 33], [55, 46, 34], [79, 46, 34],
        [84, 47, 35], [88, 46, 34], [164, 52, 41], [270, 53, 45], [350, 57, 47]], 0x202633);
    const trim = new THREE.Mesh(mergeGeometries([
        loft([[7, 33, 21], [8, 36, 25], [11, 36, 25], [12, 34, 23]], 24),
        loft([[20, 34, 23], [21, 36, 25], [24, 36, 25], [25, 33, 22]], 24),
        oval(23, 22, 39, 5, 3, 5, 0, 0, -.5),
    ]), new THREE.MeshStandardMaterial({color: 0xd9ae66, roughness: .35, metalness: .65}));
    g.add(skin(), band, cuff, sleeve, trim); // setCuffs updates child 1.
    g.scale.set(.001 * side, .001, .001);
    g.position.set(side * .32, -.31, -.45);
    return g;
}

export function poseHands(left, right, camera, dt, time, beat, dancing, moving) {
    const f = Math.tan(camera.fov * Math.PI / 360);
    const ease = 1 - Math.exp(-dt * 15);
    const narrow = Math.min(1, camera.aspect / 1.14);
    for (let side = -1; side <= 1; side += 2) {
        const hand = side < 0 ? left : right;
        const swing = dancing ? side * Math.sin(beat) : moving ? side * Math.sin(time * 7) : 0;
        const depth = .485 - swing * (dancing ? .043 : .014);
        const x = side * depth * f * Math.min(.849, camera.aspect * .61);
        const y = depth * f * (dancing ? -.44 + .17 * swing : -.887 + side * .012 + .022 * swing);
        hand.position.x += (x - hand.position.x) * ease;
        hand.position.y += (y - hand.position.y) * ease;
        hand.position.z += (-depth - hand.position.z) * ease;
        const scale = .001 * narrow * f / .87;
        hand.scale.set(scale * side, scale, scale);
        const rx = dancing ? .46 + .21 * swing : -.133 + .043 * side + .061 * swing;
        const ry = side * (dancing ? .387 - .183 * swing : .473 + .046 * side);
        const rz = side * (dancing ? .34 + .25 * swing : .105 - .091 * side);
        // Extend through each upbeat, then relax the fingers on the way down.
        const fingers = hand.children[0].morphTargetInfluences;
        const spread = dancing ? .59 + .41 * Math.sin(beat * .5 + side * .87) : side > 0 ? .095 : 0;
        fingers[0] += (spread - fingers[0]) * ease;
        hand.rotation.x += (rx - hand.rotation.x) * ease;
        hand.rotation.y += (ry - hand.rotation.y) * ease;
        hand.rotation.z += (rz - hand.rotation.z) * ease;
    }
}
