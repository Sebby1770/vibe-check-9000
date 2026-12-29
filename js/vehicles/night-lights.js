/* Headlights and tail lights for traffic after dark: a warm beam pooled on the road ahead and a red glow behind,
   one merged mesh per car on one shared additive material that fades in with the street lamps. The car you drive
   wears the same lights, shown only while you're behind the wheel (drive.js). */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { sealedBeam } from "./pressings.js";

let MAT = null,
    LENSES = null,
    lens;
const pools = new Map();

export function lensMap() {
    return (lens ??= sealedBeam());
}

export function runningLights() {
    if (!LENSES) LENSES = new THREE.MeshBasicMaterial({ map: lensMap(), color: new THREE.Color(3.5, 2.28, 1.1) });
    return LENSES;
}
function material() {
    if (MAT) return MAT;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d"),
        r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.4, "rgba(255,255,255,0.5)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    MAT = new THREE.MeshBasicMaterial({
        map,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
    });
    MAT.visible = false;
    return MAT;
}

function quad(w, l, x, y, z, color) {
    const g = new THREE.PlaneGeometry(l, w);
    g.rotateX(-Math.PI / 2);
    g.translate(x, y, z);
    const n = g.attributes.position.count,
        col = new Float32Array(n * 3),
        c = new THREE.Color(color);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
}

/** Adds night lights to a vehicle built by models.js (cars face +x; spec.front/rear are the bumper x's). */
function footprint(s) {
    const front = s.front ?? (s.length || 4.9) / 2,
        rear = s.rear ?? -(s.length || 4.9) / 2,
        w = s.width || 1.85;
    const glows = [];
    for (const side of [-1, 1]) {
        const lamp = s.headlights?.[side > 0 ? 1 : 0];
        if (!lamp) continue;
        const haze = quad(0.76, 0.82, 0, 0, 0, 0xffdb9e);
        haze.rotateZ(-Math.PI / 2).translate(lamp.x + 0.016, lamp.y, lamp.z);
        glows.push(haze);
        const stop = quad(0.45, 0.36, 0, 0, 0, 0xff2519);
        stop.rotateZ(Math.PI / 2).translate(rear - 0.127, s.tailY, side * s.tailZ);
        glows.push(stop);
    }
    return mergeGeometries([
        ...glows,
        quad(w + 1.5, 9, front + 4.4, 0.045, 0, 0xd4b48c), // the beam on the road
        ...[-1, 1].flatMap((side) => [
            quad(1.45, 5.3, front + 2.32, 0.05, side * (w / 2 - 0.24), 0xffe9c3),
            quad(0.7, 1.5, rear - 0.53, 0.045, side * (w / 2 - 0.19), 0xba1813),
        ]),
    ]);
}
export function addNightLights(car) {
    const key = car.userData.kind;
    if (!pools.has(key)) pools.set(key, footprint(car.userData.spec || {}));
    const mesh = new THREE.Mesh(pools.get(key), material());
    mesh.userData.noShadow = true;
    mesh.renderOrder = 3;
    mesh.name = "night lights";
    car.add(mesh);
    return mesh;
}

/** Fades every car's lights with the street lamps (lampMul from daylight.js). */
export function setNightLights(lampMul) {
    const m = material(),
        night = Math.max(0, Math.min(1, (lampMul - 0.35) / 0.9));
    runningLights().color.setRGB(0.8 + night * 3, 0.73 + night * 1.9, 0.6 + night * 0.7);
    m.opacity = night * 0.28;
    m.visible = night > 0.02;
}
