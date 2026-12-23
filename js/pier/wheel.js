// Sky Queen on Comet Pier. The axle and entrance stay fixed, the twin trusses
// turn together, and each car hangs independently from a cantilevered pin on the park side.
import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { crown, marquee, strip } from "./wheel-art.js";

const TAU = Math.PI * 2,
    HALF = Math.PI / 2,
    sides = [-1, 1];
const X = 456,
    Z = -78,
    HEIGHT = 26.76,
    R = 24,
    CARS = 24,
    DRIVE = 46,
    RAMP = 3.5;
const sector = TAU / CARS;
const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.19, emissive: 0x120c09 });
const light = new THREE.MeshBasicMaterial({ vertexColors: true });
const color = (hex, material = paint) => ({ material, tint: new THREE.Color(hex) });
const lamp = (r, g, b) => ({ material: light, tint: new THREE.Color(r, g, b) });
const ink = color(0x172e39),
    steel = color(0x385462),
    jade = color(0x087679),
    cherry = color(0xba263d);
const ivory = color(0xffe4ac),
    brass = color(0xe5983f),
    leather = color(0x672439),
    deck = color(0x836047);
const amber = lamp(3.8, 1.4, 0.21),
    cream = lamp(2.9, 2.15, 1.13),
    aqua = lamp(0.08, 2.25, 2.52),
    red = lamp(3.65, 0.065, 0.12);
const plane = new THREE.PlaneGeometry(),
    globe = new THREE.SphereGeometry(1, 8, 6);
const bulb = new THREE.OctahedronGeometry(1);
const radial = (r, angle) => [r * Math.sin(angle), -r * Math.cos(angle)];
function girder(b, mat, [x, y], [u, v], z, w, d = w) {
    b.box(mat, (x + u) / 2, (y + v) / 2, z, Math.hypot(x - u, y - v) + w * 0.16, w, d, 0, 0, Math.atan2(v - y, u - x));
}
function bulbAt(b, mat, x, y, z, r) {
    b.geo(mat, bulb, x, y, z, r, r, r);
}
function finish(b, parent) {
    for (const mesh of b.flush(parent)) mesh.userData.noShadow = true;
}

function frame(b) {
    for (const s of sides) {
        for (const f of sides) {
            const z = f * 5.04 - 1.6,
                x = s * 10.2;
            b.box(steel, x, 0.39, z, 2.72, 0.78, 2.38);
            b.box(brass, x, 0.815, z, 2.36, 0.1, 2.09);
            for (const u of sides) {
                const foot = x + s * u * 0.9;
                girder(b, ink, [foot, 0.8], [0, HEIGHT], z, 0.36, 0.63);
                girder(b, u === 1 ? aqua : amber, [foot, 0.8], [0, HEIGHT], z + f * 0.34, 0.094, 0.053);
            }
            for (let i = 0; i < 16; i++) {
                const t = i / 16,
                    u = (i + 1) / 16;
                const span = (i % 2 ? 0.9 : -0.9) * s;
                girder(
                    b,
                    brass,
                    [(x + span) * (1 - t), 0.8 + (HEIGHT - 0.8) * t],
                    [(x - span) * (1 - u), 0.8 + (HEIGHT - 0.8) * u],
                    z,
                    0.14,
                );
                bulbAt(b, cream, x * (1 - t), 0.8 + (HEIGHT - 0.8) * t, z + f * 0.11, 0.118);
            }
            b.box(jade, s * 2.1, HEIGHT - 4.4, z, 4.5, 0.52, 0.73, 0, 0, -s * 0.54);
        }
        b.cyl(ink, 0, HEIGHT, s * 5.2 - 1.6, 3.15, 3.15, 1.11, 64, 0, HALF);
        b.cyl(brass, 0, HEIGHT, s * 5.78 - 1.6, 3.03, 3.03, 0.14, 64, 0, HALF);
        for (let i = 0; i < 40; i++) {
            const [x, y] = radial(3.01, (i * TAU) / 40);
            bulbAt(b, cream, x, y + HEIGHT, s * 5.89 - 1.6, 0.094);
        }
    }
    const badge = crown();
    const face = new THREE.CircleGeometry(2.84, 64);
    for (const s of sides) b.geo(badge, face, 0, HEIGHT, s * 5.87 - 1.6, 1, 1, 1, s === 1 ? 0 : Math.PI);
}

function trusses(parent, low) {
    const b = boxBatch();
    // Three independent neon circuits accept the active prize-counter palette.
    const tubes = [red, amber, aqua].map(({ tint }) => ({ material: new THREE.MeshBasicMaterial({ color: tint }), tint }));
    const chase = Array.from({ length: 6 }, () => new THREE.MeshBasicMaterial({ vertexColors: true }));
    const chasing = (tint, k) => ({ material: chase[k % 6], tint: tint.tint });
    b.cyl(steel, 0, 0, -1.6, 1.88, 1.88, 9.7, 32, 0, HALF);
    for (let i = 0; i < CARS; i++) {
        const a = i * sector,
            c = a + sector / 2,
            d = a + sector;
        const [x, y] = radial(R, a);
        // The spindle continues through both trusses, placing the car
        // clear of the spokes even at the highest point of its orbit.
        b.cyl(brass, x, y, -1.894, 0.171, 0.171, 6.05, 10, 0, HALF);
        b.cyl(jade, x, y, 0, 0.231, 0.231, 1.22, 12, 0, HALF);
        const neon = tubes[i % 3];
        for (const f of sides) {
            const z = 1.18 * f - 3.34;
            // The chord, diagonal braces and two tension rods to the axle.
            const beam = (mat, r0, a0, r1, a1, w, dz = 0, depth = w) =>
                girder(b, mat, radial(r0, a0), radial(r1, a1), z + f * dz, w, depth);
            for (const angle of [a, c]) {
                beam(jade, R, angle, R, angle + sector / 2, 0.29, 0, 0.32);
                beam(tubes[1], R, angle, R, angle + sector / 2, 0.105, 0.175, 0.053);
                beam(steel, 21.86, angle, 21.86, angle + sector / 2, 0.22);
                beam(neon, 21.86, angle, 21.86, angle + sector / 2, 0.095, 0.125, 0.05);
                for (let j = 1; j <= 4; j++) {
                    const [u, v] = radial(R + 0.18, angle + (sector * j) / 8);
                    bulbAt(b, chasing(cream, i * 8 + j + (angle === a ? 0 : 4)), u, v, z + f * 0.19, 0.124);
                }
            }
            beam(ivory, R, a, 21.86, c, 0.112);
            beam(ivory, R, d, 21.86, c, 0.112);
            beam(steel, 1.2, a + 0.44, R, a, 0.108, -0.06);
            beam(steel, 1.2, a - 0.44, R, a, 0.108, -0.06);
            beam(neon, 5.3, a, 21.78, a, 0.094, 0.025, 0.068);
            // An illuminated double star around the hub, with alternating long and short points.
            const length = i % 2 === 0 ? 14.6 : 9.35;
            for (const s of sides) {
                beam(cherry, 3.6, a + (s * sector) / 2, length, a, 0.32, 0.16, 0.125);
                beam(i % 2 ? tubes[2] : tubes[1], 3.6, a + (s * sector) / 2, length, a, 0.139, 0.24, 0.057);
            }
            beam(tubes[1], 4.05, a, 4.05, d, 0.191, 0.33);
            for (let j = 0; j < 12; j++) {
                const [u, v] = radial(5.1 + j * 1.5, a);
                bulbAt(b, chasing(cream, j + 2 * i), u, v, z + f * 0.31, j % 3 ? 0.143 : 0.205);
            }
            if (!low) {
                beam(brass, 14.7, a, 21.86, c, 0.062);
                beam(brass, 14.7, d, 21.86, c, 0.062);
                for (let j = 0; j < 4; j++) {
                    const [u, v] = radial(22.88, c + (sector * (j - 1.5)) / 7);
                    bulbAt(b, chasing(neon, i * 4 + j), u, v, z, 0.205);
                }
            }
            b.cyl(ink, x, y, z + f * 0.23, 0.49, 0.49, 0.22, 12, 0, HALF);
            b.cyl(cream, x, y, z + f * 0.36, 0.28, 0.28, 0.068, 12, 0, HALF);
        }
    }
    finish(b, parent);
    return { chase, tubes };
}

function platform(b) {
    b.box(ink, 0, 0.066, 4.43, 13.28, 0.132, 5.9);
    for (let i = 0; i < 16; i++) b.box(deck, 0, 0.163, 1.76 + i * 0.356, 13.2, 0.075, 0.341);
    for (const s of sides) {
        b.box(jade, s * 2.49, 0.223, 4.62, 1, 0.062, 5.51);
        for (let i = 0; i <= 5; i++) {
            b.cyl(brass, s * 2.49, 0.822, 2.17 + i, 0.054, 0.077, 1.2, 8);
            b.geo(amber, globe, s * 2.49, 1.47, 2.17 + i, 0.106, 0.106, 0.106);
        }
        for (const y of [0.56, 1.2]) b.box(cherry, s * 2.49, y, 4.68, 0.08, 0.074, 5.06);
    }
    b.box(ink, 0, 0.069, 8.54, 7.94, 0.139, 2.6);
    for (let i = 0; i < 7; i++) b.box(brass, 0, 0.146, 7.54 + i * 0.351, 7.78, 0.021, 0.047);
    // Wide clear boarding lane with a sign visible in both directions.
    b.box(cherry, 0, 5.34, 8.4, 15.8, 2.94, 1.98);
    b.box(ink, 0, 5.34, 9.43, 15.53, 2.79, 0.12);
    b.geo(marquee(), plane, 0, 5.34, 9.506, 15.29, 2.62);
    b.geo(strip("COMET   PIER"), plane, 0, 5.34, 7.392, 13.12, 1.91, 1, Math.PI);
    for (const y of [3.882, 6.813]) {
        b.box(brass, 0, y, 8.471, 16.16, 0.142, 2.235);
        for (const z of [7.29, 9.65]) b.box(aqua, 0, y, z, 16.04, 0.066, 0.07);
        for (let i = -31; i <= 31; i++) bulbAt(b, cream, i * 0.25, y, 9.716, 0.093);
    }
    b.box(ink, 0, 3.5, 9, 6.48, 0.723, 0.13);
    b.geo(strip("BOARD  HERE", "#ffe4a2", "#742133"), plane, 0, 3.5, 9.072, 6.44, 0.714);
    for (const s of sides) {
        // Coordinated finials and paired Deco fins on either edge of the sign.
        const x = s * 3.59;
        b.box(ink, x, 2.01, 8.51, 0.79, 3.94, 1.08);
        for (const r of [-1, 0, 1]) b.box(r ? brass : red, x + r * 0.21, 1.994, 9.1, 0.083, 3.72, 0.067);
        b.box(brass, x, 0.341, 8.51, 1.11, 0.622, 1.32);
        b.box(jade, x, 3.503, 8.51, 1.17, 0.593, 1.3);
        for (let i = 0; i < 3; i++) {
            const length = 3.61 - i * 0.72;
            b.box(jade, s * (7.86 + length * 0.5), 6.162 - i * 0.66, 8.6, length, 0.513, 0.854);
            b.box(i === 1 ? red : amber, s * (7.86 + length * 0.5), 6.162 - i * 0.66, 9.058, length, 0.139, 0.082);
        }
        for (let i = 0; i < 3; i++) {
            const h = (3 - i) * 0.39;
            b.box(cherry, s * (7.73 + i * 0.44), 5.38, 9.056, 0.372, 2.34 + h, 0.84);
            b.box(amber, s * (7.73 + i * 0.44), 5.38, 9.521, 0.101, 2.2 + h, 0.043);
        }
        b.box(ink, s * 7.77, 2.03, 8.52, 0.23, 3.89, 0.451);
        b.geo(cream, globe, s * 7.736, 7.386, 9.055, 0.276, 0.276, 0.276);
    }
}

function midway(b) {
    const banner = strip("SKY   QUEEN", "#ffedba", "#125252");
    const tickets = strip("TICKETS", "#301421", "#ffd47b");
    for (const s of sides) {
        const x = s * 5.74;
        // Fluted ticket booth and recessed brass grille.
        b.box(jade, x, 1.81, 7.94, 2.98, 3.59, 2.49);
        b.box(brass, x, 2.25, 9.201, 2.652, 1.859, 0.077);
        b.box(ink, x, 2.25, 9.25, 2.52, 1.726, 0.05);
        b.box(amber, x, 2.967, 9.29, 2.42, 0.049, 0.049);
        b.geo(tickets, plane, x, 3.389, 9.248, 2.738, 0.414);
        b.box(brass, x, 1.251, 9.424, 3.24, 0.12, 0.71);
        b.box(cherry, x, 1.137, 9.356, 3.18, 0.093, 0.65);
        for (let i = -8; i <= 8; i++) {
            const k = i * 0.146;
            b.box(i % 2 ? brass : cherry, x + k, 0.604, 9.25, 0.101, 0.943, 0.081);
            const aperture = Math.abs(i) <= 2 ? 0.536 : 0;
            b.box(brass, x + k, 2.205 + aperture * 0.5, 9.327, 0.027, 1.64 - aperture, 0.028);
        }
        b.box(brass, x, 1.928, 9.316, 0.74, 0.052, 0.049);
        // Rim fencing, pennants and swags of festoon lamps to the platform.
        for (let i = 0; i < 8; i++) {
            const u = s * (7.74 + i * 2.962);
            b.box(jade, u, 0.81, 8.74, 0.16, 1.59, 0.181);
            b.geo(amber, globe, u, 1.68, 8.74, 0.133, 0.159, 0.133);
            if (i < 7) {
                for (const y of [0.187, 1.365]) b.box(brass, u + s * 1.481, y, 8.74, 2.96, 0.113, 0.11);
                for (let j = 1; j <= 9; j++) b.box(steel, u + s * j * 0.296, 0.762, 8.74, 0.057, 1.09, 0.067);
                if (i === 2 || i === 5) b.geo(banner, plane, u + s * 1.481, 0.777, 8.84, 2.8, 0.435);
            }
        }
        for (const u of [18.14, 28.48]) {
            b.cyl(brass, s * u, 2.395, 8.74, 0.046, 0.083, 4.79, 9);
            b.geo(cream, globe, s * u, 4.78, 8.74, 0.211, 0.243, 0.211);
            const point = (k) => [s * (u - 10.34 + k * 1.034), 4.5 - 1.23 * Math.sin((k * Math.PI) / 10)];
            for (let j = 0; j < 10; j++) {
                const [x, y] = point(j);
                girder(b, ink, [x, y], point(j + 1), 8.74, 0.032);
                bulbAt(b, [aqua, cream, red, amber][j % 4], x, y - 0.094, 8.74, 0.122);
            }
        }
    }
}

// Batch one cabin, then instance its paint, coachwork and lamps independently.
// The front sill leaves an unbroken sightline down to the midway.
function cabins(root) {
    const b = boxBatch();
    const enamel = new THREE.MeshStandardMaterial({ roughness: 0.31, metalness: 0.2, emissive: 0x1b0808 });
    b.box(enamel, 0, -2.276, 0, 3.14, 0.295, 2.45);
    b.box(ink, 0, -2.103, 0, 3.03, 0.068, 2.342);
    b.cyl(enamel, 0, -0.183, 0, 1.104, 1.661, 0.211, 12);
    b.box(enamel, 0, -0.268, 0, 3.34, 0.132, 2.54);
    b.box(ivory, 0, -0.35, 0, 3.353, 0.07, 2.541);
    b.box(amber, 0, -0.404, 0, 3.236, 0.043, 2.469);
    b.box(ink, 0, -0.432, 0, 3.16, 0.034, 2.408);
    for (const s of sides) {
        b.box(enamel, 0, -1.882, s * 1.175, 3.134, 0.572, 0.121);
        b.box(ivory, 0, -1.656, s * 1.252, 3.116, 0.112, 0.042);
        b.box(amber, 0, -2.096, s * 1.259, 3.056, 0.049, 0.051);
        b.box(brass, 0, -1.497, s * 1.177, 3.09, 0.059, 0.048);
        for (let i = -3; i <= 3; i++) b.box(brass, i * 0.486, -1.554, s * 1.176, 0.039, 0.158, 0.039);
        for (const f of sides) {
            b.box(brass, 1.475 * f, -0.937, 1.174 * s, 0.075, 1.14, 0.081);
            b.box(ink, 1.475 * f, -1.345, 1.174 * s, 0.119, 0.301, 0.122);
        }
        for (let i = -4; i <= 4; i++) bulbAt(b, cream, i * 0.359, -0.345, s * 1.289, 0.05);
        b.box(enamel, s * 1.521, -1.908, 0, 0.106, 0.633, 2.35);
        b.box(brass, s * 1.521, -1.49, 0, 0.067, 0.076, 2.336);
        b.box(steel, s * 1.52, -0.834, 0, 0.11, 1.509, 0.115);
        b.box(amber, s * 1.588, -0.712, 0, 0.053, 0.839, 0.081);
        b.box(brass, 0, -1.883, s * 1.253, 0.316, 0.316, 0.031, 0, 0, Math.PI / 4);
        b.box(cream, 0, -1.883, s * 1.276, 0.203, 0.203, 0.029, 0, 0, Math.PI / 4);
    }
    b.box(leather, 0, -1.686, -0.51, 2.775, 0.182, 0.743);
    b.box(leather, 0, -1.365, -0.901, 2.783, 0.747, 0.162, 0, -0.109);
    const cars = b.flush(new THREE.Group()).map((part) => {
        const m = new THREE.InstancedMesh(part.geometry, part.material, CARS);
        m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, HEIGHT, 0), R + 3.27);
        m.userData.noShadow = true;
        if (part.material === enamel) {
            const colors = [0xe94635, 0x119d98, 0xe8af29, 0x236bb1];
            for (let i = 0; i < CARS; i++) m.setColorAt(i, new THREE.Color(colors[i % 4]));
        }
        root.add(m);
        return m;
    });
    const matrix = new THREE.Matrix4();
    return (angle, swing) => {
        for (let i = 0; i < CARS; i++) {
            const a = angle + i * sector;
            matrix.makeRotationZ(swing[i]);
            matrix.setPosition(R * Math.sin(a), HEIGHT - R * Math.cos(a), 0);
            for (const m of cars) m.setMatrixAt(i, matrix);
        }
        for (const m of cars) m.instanceMatrix.needsUpdate = true;
    };
}

export function buildWheel(root, quality = {}) {
    const base = new THREE.Group(),
        rotor = new THREE.Group();
    base.name = "Sky Queen • station";
    rotor.name = "Sky Queen • wheel";
    base.position.set(X, 0, Z);
    rotor.position.y = HEIGHT;
    root.add(base);
    base.add(rotor);
    const b = boxBatch();
    frame(b);
    platform(b);
    midway(b);
    finish(b, base);
    const { chase, tubes } = trusses(rotor, quality.tier === "low" || quality.low);
    const placeCars = cabins(base);
    const swing = new Float32Array(CARS);
    let currentTheme = 0,
        active = false,
        elapsed = 0,
        angle = 0,
        omega = 0;
    const cruise = TAU / (DRIVE - RAMP);

    // Constant speed between matching acceleration and braking arcs.
    function pose(reduced, acceleration = 0) {
        rotor.rotation.z = angle;
        for (let i = 0; i < CARS; i++) {
            const a = angle + i * sector;
            const ax = R * (Math.cos(a) * acceleration - Math.sin(a) * omega * omega);
            const ay = R * (Math.sin(a) * acceleration + Math.cos(a) * omega * omega);
            swing[i] = reduced ? 0 : Math.atan2(-ax, 9.81 + ay);
        }
        placeCars(angle, swing);
    }
    pose(false);
    return {
        start() {
            active = true;
            elapsed = angle = omega = 0;
            pose(false);
        },
        stop() {
            active = false;
        },
        update(dt, { t = 0, reduced = false, theme = 0, colors } = {}) {
            if (currentTheme !== theme) {
                currentTheme = theme;
                tubes.forEach(({ material, tint }, i) => {
                    if (theme && colors?.[i]) material.color.set(colors[i]).multiplyScalar(2.85);
                    else material.color.copy(tint);
                });
            }
            const step = Math.max(0, dt);
            let acceleration = 0;
            if (active) {
                elapsed = Math.min(DRIVE, elapsed + step);
                const remaining = DRIVE - elapsed;
                const ramp = Math.min(elapsed, remaining);
                if (ramp < RAMP) {
                    // Cosine ease, integrated once to get wheel travel. Speed and
                    // cabin tilt both come to rest without a step at boarding.
                    const u = ramp / RAMP;
                    const phase = u * Math.PI;
                    omega = cruise * 0.5 * (1 - Math.cos(phase));
                    acceleration = (((elapsed < remaining ? 1 : -1) * cruise * Math.PI) / (2 * RAMP)) * Math.sin(phase);
                    const arc = cruise * RAMP * 0.5 * (u - Math.sin(phase) / Math.PI);
                    angle = elapsed < remaining ? arc : TAU - arc;
                } else {
                    omega = cruise;
                    angle = cruise * (elapsed - RAMP * 0.5);
                }
            } else {
                omega = reduced ? 0 : TAU / 70;
                angle = (angle + omega * step) % TAU;
            }
            pose(reduced, acceleration);
            for (let i = 0; i < chase.length; i++) {
                const pulse = 0.5 + 0.5 * Math.cos(TAU * (t * 0.89 - i / chase.length));
                chase[i].color.setScalar(reduced ? 1 : 0.22 + 1.8 * pulse * pulse);
            }
        },
        sample() {
            // Lean toward the rail as the midway drops below the passenger.
            const elevation = (1 - Math.cos(angle)) * 0.5;
            const pitch = 0.081 + 0.57 * elevation;
            // Ease forward early so the sill stays in the bottom tenth of a
            // 76-degree view as the passenger leans over the boardwalk.
            const lean = 0.37 + 0.61 * elevation * (1.6 - 0.6 * elevation);
            const roll = swing[0];
            const position = new THREE.Vector3(
                X + R * Math.sin(angle) + 0.904 * Math.sin(roll),
                HEIGHT - R * Math.cos(angle) - 0.904 * Math.cos(roll),
                Z + lean,
            );
            const forward = new THREE.Vector3(0, -Math.sin(pitch), Math.cos(pitch));
            const up = new THREE.Vector3(0, Math.cos(pitch), Math.sin(pitch));
            return { position, forward, up, progress: elapsed / DRIVE, speed: R * omega, done: elapsed >= DRIVE };
        },
    };
}
