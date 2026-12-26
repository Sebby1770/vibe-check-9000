import * as THREE from "three";
import { createLaunch } from "./launch.js";
import { createWake } from "./wake.js";
import { createMarks } from "./marks.js";
import { tour, seaLevel, clamp, safeArm, delta } from "./navigation.js";

// The tour is parameterised by arc length. Sample the tangent nearby so
// direction and rudder stay continuous through the bends.
export function cruisePath() {
    const curve = new THREE.CatmullRomCurve3(tour.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    curve.arcLengthDivisions = 900;
    return curve;
}
export function tourStep(curve, boat, distance) {
    const u = Math.min(1, distance / curve.getLength());
    const pos = curve.getPointAt(u),
        tangent = curve.getTangentAt(u),
        lead = curve.getTangentAt(Math.min(1, u + 0.01));
    boat.yaw = Math.atan2(tangent.x, -tangent.z);
    boat.steer = clamp(delta(Math.atan2(lead.x, -lead.z) - boat.yaw), -1, 1);
    boat.x = pos.x;
    boat.z = pos.z;
    boat.speed = Math.min(13, 0.9 + Math.sqrt((1 - u) * 900), 3 + Math.sqrt(distance * 7));
    return u;
}

// A touring camera on a separate track. Its heading stays in world space so
// it can pan across the skyline while the launch turns beneath it.
// Distance along the route (m), azimuth (radians), arm (m), elevation (radians).
const shots = [
    [0, 1.5, 10, 0.29],
    [60, -0.5, 9, 0.18],
    [119, -2.14, 7.5, 0.14],
    [187, -2.58, 9, 0.24],
    [277, -3.1, 14, 0.48],
    [336, -2.98, 10, 0.21],
    [430, -1.32, 8, 0.18],
    [520, 0.06, 11, 0.48],
    [610, 1.31, 9, 0.23],
    [695, 1.56, 8, 0.2],
    [790, 3.12, 11, 0.35],
    [867, 4.93, 8, 0.15],
    [949, 6.27, 9, 0.13],
    [1035, 6.94, 12, 0.32],
    [1125, 6.09, 8, 0.16],
    [1206, 5.63, 10, 0.23],
    [1303, 4.94, 13, 0.48],
    [1410, 4.72, 10, 0.25],
];
function scenicCamera(metres) {
    let i = 1;
    while (i < shots.length - 1 && shots[i][0] < metres) i++;
    const from = shots[i - 1],
        to = shots[i];
    const f = THREE.MathUtils.smoothstep(metres, from[0], to[0]);
    const blend = (k) => THREE.MathUtils.lerp(from[k], to[k], f);
    return { heading: blend(1), arm: blend(2), angle: blend(3) };
}

export function createVoyage(world) {
    const { camera, pier, quality } = world;
    const launch = createLaunch(quality);
    const group = new THREE.Group();
    group.name = "North River · race marks and wake";
    pier.root.add(group, launch.root);
    const wake = createWake(group, quality.low),
        marks = createMarks(group);
    const path = cruisePath();
    const target = new THREE.Vector3();
    let follow = 0;
    function moor(paint = 0) {
        group.visible = false;
        launch.root.position.set(524.1, seaLevel, 28.5);
        launch.root.rotation.set(0, 0, 0);
        launch.update({ paint, cockpit: true });
    }
    function setSail(boat) {
        group.visible = true;
        wake.reset();
        follow = boat.yaw;
    }
    function frame({ boat, mode, state, race, view, yaw, pitch, distance, waterTime, reduced, t, dt, daylight, photo }) {
        const { speed, steer } = boat;
        const k = Math.min(1, Math.abs(speed) / 23),
            motion = reduced ? 0 : 1;
        const roll = motion * (0.024 * Math.sin(t * 1.64) + 0.119 * k * steer);
        const bob = motion * (0.034 * Math.sin(t * 2.6) + k * 0.026 * Math.sin(t * 8.7));
        launch.root.position.set(boat.x, seaLevel + bob + 0.08 * k, boat.z);
        launch.root.rotation.set(0.056 * k + 0.014 * motion * Math.sin(t * 2), -boat.yaw, -roll, "YXZ");
        launch.update({ t, speed, steer, night: 1 - daylight, paint: state.paint, cockpit: view === 1, reduced });
        follow = delta(follow + delta(boat.yaw - follow) * (1 - Math.exp(-8 * dt)));
        if (reduced) follow = boat.yaw;
        if (view === 1) {
            camera.position.copy(launch.helm).applyQuaternion(launch.root.quaternion).add(launch.root.position);
            camera.rotation.set(-0.17 + pitch + 0.004 * k * Math.sin(t * 3) * motion, -boat.yaw - yaw, -roll * 0.4, "YXZ");
        } else {
            const scenic = view === 3 ? scenicCamera(distance) : null;
            const orbit = (scenic?.heading ?? follow) + yaw;
            const dist = (scenic?.arm ?? (view === 2 ? 16 : 9.7)) * (camera.aspect < 0.88 ? 1.25 : 1);
            const elevation = clamp((scenic?.angle ?? (view === 2 ? 0.75 : 0.255)) - pitch, 0.13, 1.25);
            const radius = dist * Math.cos(elevation);
            const dx = -Math.sin(orbit) * radius,
                dz = Math.cos(orbit) * radius;
            const arm = safeArm(boat, dx, dz);
            camera.position.set(
                boat.x + dx * arm,
                seaLevel + 1 + dist * Math.sin(elevation) + (1 - arm) * 2.9,
                boat.z + dz * arm,
            );
            const lead = scenic ? 0.06 : 0.28;
            target.set(boat.x - dx * lead, seaLevel + (scenic ? 1.72 : view === 2 ? 0.38 : 2.22), boat.z - dz * lead);
            camera.lookAt(target);
        }
        marks(photo ? "photo" : mode, race, state, reduced ? 0 : t);
        if (!photo) wake.update(boat, waterTime, dt, reduced, daylight);
    }
    function lens(view) {
        camera.fov = (view === 1 ? 69 : 60) + (camera.aspect < 0.88 ? 17 : 0);
        camera.updateProjectionMatrix();
    }
    return { moor, setSail, frame, lens, path };
}
