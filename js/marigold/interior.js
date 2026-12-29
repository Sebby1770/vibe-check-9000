import {lamplight} from "../interiors/lamplight.js";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { walk } from "./cases.js";

// Load just the selected deck. No ship interior geometry or effects are created
// while visiting Midtown, and only one deck uses GPU memory at a time.
export const rooms = [
    async () => (await import("./salon.js")).buildSalon,
    async () => (await import("./suite.js")).buildSuite,
    async () => (await import("./bridge.js")).buildBridge,
];

// Each clue has a dedicated close-up. Offset the optical centre into the
// visible portion of the frame so the notebook never covers the subject.
const details = {
    case: [3.32, 1.65, 5.43, 4.6, 1.38, 3.8],
    poster: [-4.39, 1.71, -2.12, -7, 1.83, -2.6],
    piano: [0, 1.68, -4.6, 0, 1.48, -7.19],
    vanity: [-2.4, 1.54, -0.45, -3.74, 1.26, -0.45],
    phone: [2.8, 1.46, -0.51, 3.82, 1.07, -0.75],
    trunk: [0, 1.39, 0.68, 0, 0.57, -0.76],
    radio: [-3.22, 1.62, 0.01, -3.55, 1.4, -1.6],
    chart: [3.27, 1.85, -0.05, 3.55, 1.12, -1.6],
    safe: [1.49, 1.62, 1.66, 1.8, 1.39, 3.6],
};
export function createInterior({ renderer, quality }) {
    const detail = new THREE.PerspectiveCamera(52, 1, 0.04, 600);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.04, 600);
    camera.rotation.order = "YXZ";
    let scene,
        room,
        points,
        w = 0,
        h = 0,
        t = 0,
        bob = 0,
        stride = 0;
    const size = new THREE.Vector2(),
        v = new THREE.Vector3();
    let composer, pass, bloom, output;
    function release() {
        if (!scene) return;
        const assets = new Set();
        room?.dispose?.();
        scene.traverse((o) => {
            if (o.isReflector || o.isInstancedMesh) o.dispose?.();
            if (o.geometry) assets.add(o.geometry);
            if (o.material)
                for (const m of [o.material].flat()) {
                    assets.add(m);
                    for (const a of Object.values(m)) if (a?.isTexture) assets.add(a);
                }
        });
        for (const a of assets) a.dispose();
        scene = room = points = null;
    }
    function reset() {
        const [x, z, u, y, b] = room.spawn;
        camera.position.set(x, 1.62, z);
        camera.lookAt(u, y, b);
        bob = stride = 0;
    }
    function enter(build, file) {
        release();
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x101529);
        scene.add(new THREE.HemisphereLight(0xffebca, 0x62435b, 1.6));
        room = build(scene, quality, file);
        // Use the same single-draw pools as Midtown for the deck luminaires.
        // Deck release traverses the mesh and frees both buffers and material.
        lamplight(scene, room.points.piano ? [
            [0,4.75,0,3.3,4.6],[4.59,2.87,3.71,1.31,2.64,0xd1edff],
            [-.68,3.68,-7.58,2,3.35],[-4.42,2.91,6.1,1.6,2.7],
        ] : room.points.safe ? [
            [0,3.14,.3,2.21,3.02],[3.6,2.07,-1.79,1.03,1.13],
            [-3.54,2.03,-1.41,1.06,1.15],[1.65,2.28,3.03,1.27,2.11],
        ] : [
            [0,2.74,0,2.07,2.71],[-3.027,2.111,-.24,1.15,1.34],[0,2.437,-2.511,1.74,1.66],
        ]);
        points = Object.entries(room.points).map(([id, p]) => ({ id, p: new THREE.Vector3(...p) }));
        reset();
        if (!quality.low) {
            if (!composer) {
                const target = new THREE.WebGLRenderTarget(8, 8, { samples: quality.samples, type: THREE.HalfFloatType });
                composer = new EffectComposer(renderer, target);
                pass = new RenderPass(scene, camera);
                bloom = new UnrealBloomPass(new THREE.Vector2(8, 8), 0.23, 0.39, 0.98);
                output = new OutputPass();
                for (const p of [pass, bloom, output]) composer.addPass(p);
            }
            pass.scene = scene;
        }
    }
    function aim(yaw, pitch) {
        camera.rotation.y -= yaw;
        camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - pitch, -1.39, 1.39);
    }
    function move(dx, forward, dt, reduced) {
        const a = camera.rotation.y,
            x = Math.cos(a),
            z = Math.sin(a);
        const len = Math.hypot(dx, forward),
            step = (dt * 3.65) / Math.max(1, len);
        walk(camera.position, (dx * x - forward * z) * step, (-dx * z - forward * x) * step, room);
        stride += step * len * 3.1;
        bob = THREE.MathUtils.damp(bob, reduced ? 0 : Math.min(1, len), 10, dt);
        camera.position.y = 1.62 + Math.sin(stride) * bob * 0.024;
    }
    function draw(dt, reduced, photo, id, unlocked = false, file, lens = 49) {
        if (!room) return;
        t += dt;
        renderer.getDrawingBufferSize(size);
        if (size.x !== w || size.y !== h) {
            w = size.x;
            h = size.y;
            camera.aspect = w / h;
            composer?.setSize(w, h);
            bloom?.setSize(Math.ceil(w * 0.48), Math.ceil(h * 0.48));
        }
        const fov = (photo ? lens : 63) + (camera.aspect < 0.94 ? 19 : 0);
        if (camera.fov !== fov || camera.aspect !== camera.userData.aspect) {
            camera.userData.aspect = camera.aspect;
            camera.fov = fov;
            camera.updateProjectionMatrix();
        }
        const shot = details[id];
        const view = shot ? detail : camera;
        if (shot) {
            const [x, y, z, lx, ly, lz] = shot;
            detail.position.set(x, y, z);
            detail.lookAt(lx, ly, lz);
            const side = innerWidth >= 790;
            const panel = side ? Math.min(536, innerWidth * 0.445) + 32 : 0;
            const top = !side && innerHeight >= 590;
            detail.fov = top ? 96 : side ? 54 : 66;
            detail.setViewOffset(innerWidth, innerHeight, panel / 2, top ? innerHeight * 0.345 : 0, innerWidth, innerHeight);
        }
        if (pass) pass.camera = view;
        room.update?.(t, reduced, unlocked, file);
        // Leave room for the expanding door when the safe swings towards us.
        if (unlocked && room.points.safe && camera.position.x > 0.215 && camera.position.x < 2.92 && camera.position.z > 2.2)
            camera.position.z = 2.2;
        const previous = renderer.toneMappingExposure;
        renderer.toneMappingExposure = 1.08;
        renderer.info.reset();
        try {
            if (composer) composer.render(dt);
            else renderer.render(scene, view);
        } finally {
            renderer.toneMappingExposure = previous;
        }
    }
    function markers(callback) {
        for (const { id, p } of points) {
            v.copy(p).project(camera);
            const visible = v.z < 1 && v.z > -1 && Math.abs(v.x) < 0.965 && Math.abs(v.y) < 0.94;
            callback(id, (1 + v.x) * 0.5, (1 - v.y) * 0.5, visible);
        }
    }
    function dispose() {
        release();
        for (const p of [composer, pass, bloom, output]) p?.dispose();
    }
    return { enter, reset, aim, move, draw, markers, dispose, camera };
}
