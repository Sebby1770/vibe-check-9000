// Riptide, Comet Pier's out-and-back timber coaster.
// All distances are in metres. A car's local -Z axis is its direction of travel.
import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { riptideTrack } from "./coaster-track.js";
import { boardingHouse, nameplate } from "./coaster-station.js";

const Y = new THREE.Vector3(0, 1, 0);
const sides = [-1, 1];
const gauge = 0.595;
const pad = (frame, x, y = 0, z = 0) => new THREE.Vector3(x, y, z).applyQuaternion(frame.rotation).add(frame.point);

// Keep the hundreds of trestles in a handful of instanced draws. Each beam
// retains its rectangular profile and each joint on a curve has a small overlap.
function beams(group, material, name) {
    const transforms = [],
        colors = [];
    const matrix = new THREE.Matrix4(),
        middle = new THREE.Vector3();
    function box(color, p, q, x, y, z) {
        transforms.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(x, y, z)));
        colors.push(color);
    }
    function connect(color, a, b, w, h = w, up = Y) {
        middle.lerpVectors(a, b, 0.5);
        matrix.lookAt(b, a, up);
        box(color, middle, new THREE.Quaternion().setFromRotationMatrix(matrix), w, h, a.distanceTo(b) + 0.026);
    }
    function flush(palette) {
        const instances = new THREE.InstancedMesh(new THREE.BoxGeometry(), material, transforms.length);
        const tint = new THREE.Color();
        for (let i = 0; i < transforms.length; i++) {
            instances.setMatrixAt(i, transforms[i]);
            instances.setColorAt(i, tint.set(colors[i]));
        }
        instances.name = name;
        instances.userData.noShadow = true;
        instances.computeBoundingSphere();
        group.add(instances);
        if (palette) return { instances, ids: Uint8Array.from(colors, (color) => palette.indexOf(color)) };
        return instances;
    }
    return { box, connect, flush };
}

function timber(root, route, low) {
    const painted = new THREE.MeshLambertMaterial({ emissive: 0x140d0b });
    const steel = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.41, emissive: 0x151b21 });
    const glow = new THREE.MeshBasicMaterial();
    const frame = beams(root, painted, "Riptide • whitewashed cedar trestles");
    const runners = beams(root, steel, "Riptide • laminated rails and chain");
    const lights = beams(root, glow, "Riptide • chaser strips");
    const ivory = 0xeccfa5,
        pale = 0xffedc6,
        trim = 0x984331,
        ochre = 0xc89569,
        tie = 0x95543b;
    const bulbs = new THREE.Color(2.35, 1.32, 0.46),
        ice = new THREE.Color(0.12, 1.79, 1.95),
        ember = new THREE.Color(2.7, 0.18, 0.045);
    const runs = Math.ceil(route.length / (low ? 1.1 : 0.825));
    let a = route.at(0);
    for (let i = 0; i < runs; i++) {
        const d = (i * route.length) / runs;
        const b = route.at(((i + 1) * route.length) / runs);
        const up = Y.clone().applyQuaternion(a.rotation);
        const chain = d > 11 && d < route.crest;
        const outside = d >= 13 && d < route.length - 13;
        const brake = d < 10 || d > route.length - 27;
        const span = (set, color, x, y, w, h) => set.connect(color, pad(a, x, y), pad(b, x, y), w, h, up);
        frame.box(i % 2 ? tie : ochre, pad(a, 0, -0.312), a.rotation, 2.32, 0.175, 0.237);
        for (const side of sides) {
            const x = side * gauge;
            span(frame, trim, x, -0.15, 0.29, 0.22);
            span(runners, 0xffecd3, x, -0.025, 0.119, 0.062);
            // Inner guard rail and paired guide strips along the drop.
            if (!low) span(runners, 0x666c70, side * 0.434, -0.125, 0.068, 0.09);
            if (outside) {
                span(frame, ivory, side * 1.11, -0.286, 0.16, 0.325);
                span(lights, side === 1 ? ice : bulbs, side * 1.113, -0.114, 0.078, 0.042);
                if (!(i % 3)) lights.box(ember, pad(a, side * 1.21, -0.28), a.rotation, 0.122, 0.15, 0.143);
            }
            if (chain) {
                // Planked lift catwalks, handrails and chain dogs.
                span(frame, ochre, side * 1.5, -0.214, 0.727, 0.154);
                span(frame, pale, side * 1.82, 0.709, 0.066, 0.084);
                span(lights, bulbs, side * 1.82, 0.753, 0.058, 0.035);
                if (!(i % 2)) frame.box(ivory, pad(a, side * 1.82, 0.27), a.rotation, 0.083, 1.075, 0.083);
            }
        }
        if (chain || brake) {
            span(runners, 0x323941, 0, -0.126, 0.24, 0.14);
            runners.box(brake ? 0xdd733e : 0xdfb379, pad(a, 0, -0.039), a.rotation, 0.16, 0.058, 0.15);
        }
        a = b;
    }

    // Uprights stay plumb as the deck banks. The diagonal chords connect
    // adjacent bents at matching levels, well below the low side of the track.
    const count = Math.ceil(route.length / (low ? 4.35 : 3.57));
    const bents = [];
    const floor = -1.88,
        spacing = 4.52;
    const plumb = new THREE.Quaternion();
    const leg = (b, s, y) => new THREE.Vector3(b.p.x, y, b.p.z).addScaledVector(b.side, s * b.width);
    for (let i = 0; i < count; i++) {
        const t = route.at((i * route.length) / count);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(t.rotation);
        const side = new THREE.Vector3(0, 0, -1).applyQuaternion(t.rotation).cross(Y).normalize();
        const width = Math.max(0.72, 1.26 * side.dot(right));
        const top = t.point.y - 0.62 - Math.abs(1.32 * right.y);
        const b = { p: t.point, side, width, top };
        bents.push(b);
        frame.box(trim, pad(t, 0, -0.51), t.rotation, 2.84, 0.25, 0.3);
        for (const s of sides) {
            const base = leg(b, s, floor);
            const cap = pad(t, 1.26 * s, -0.53);
            // Follow the cross tie under its bearing, even on a high bank.
            frame.connect(ivory, base, cap, 0.223, 0.26, side);
            frame.box(0x625049, leg(b, s, -1.17), plumb, 0.49, 1.35, 0.53);
            if (top > 6.8 && !(i % 2)) {
                const foot = base.clone().addScaledVector(side, s * Math.min(4, (top - floor) * 0.15));
                frame.connect(ochre, foot, leg(b, s, top - 0.2), 0.21, 0.19, side);
                frame.connect(pale, leg(b, s, Math.min(top * 0.3, 7)), foot, 0.14, 0.17);
            }
        }
        for (let y = floor + 0.8; y < top - 0.24; y += spacing) {
            const high = Math.min(top, y + spacing);
            frame.connect(ochre, leg(b, -1, y), leg(b, 1, y), 0.17, 0.188);
            if (high - y < 0.8) continue;
            const sign = i % 2 ? -1 : 1;
            frame.connect(ivory, leg(b, sign, y), leg(b, -sign, high), 0.118, 0.145);
        }
    }
    for (let i = 0; i < count; i++) {
        const b = bents[i],
            c = bents[(i + 1) % count];
        const limit = Math.min(b.top, c.top) - 0.14;
        for (const s of sides) {
            frame.connect(pale, leg(b, s, b.top), leg(c, s, c.top), 0.17, 0.205);
            let direction = i % 2;
            for (let y = floor + 0.8; y < limit - 0.45; y += spacing) {
                const high = Math.min(limit, y + spacing);
                frame.connect(ochre, leg(b, s, y), leg(c, s, y), 0.184, 0.17);
                if (high - y < 0.92) continue;
                frame.connect(ivory, leg(b, s, direction ? y : high), leg(c, s, direction ? high : y), 0.119, 0.124);
                if (!low && high - y > 2.15)
                    frame.connect(pale, leg(b, s, direction ? high : y), leg(c, s, direction ? y : high), 0.103, 0.1);
                direction = !direction;
            }
        }
    }
    // Illuminated rib tunnel, at the bottom of the first descent.
    for (let i = 0; i < 10; i++) {
        const t = route.at(227 + i * 2.95);
        const outline = [
            [-1.96, -0.25],
            [-1.96, 2.5],
            [-1.22, 3.45],
            [0, 3.8],
            [1.22, 3.45],
            [1.96, 2.5],
            [1.96, -0.25],
        ];
        for (let k = 1; k < outline.length; k++) {
            const arc = (set, paint, z, r) => set.connect(paint, pad(t, ...outline[k - 1], z), pad(t, ...outline[k], z), r, r);
            arc(frame, 0x195054, 0, 0.214);
            arc(lights, i % 3 === 1 ? bulbs : i % 3 === 0 ? ember : ice, 0.121, 0.096);
        }
        frame.box(ochre, pad(t, 0, -0.38), t.rotation, 4.18, 0.23, 0.21);
    }
    frame.flush();
    runners.flush();
    const original = [ember, bulbs, ice];
    const { instances: strips, ids } = lights.flush(original);
    let current = 0;
    return (theme, colors) => {
        if (theme === current) return;
        current = theme;
        const hues = theme && colors ? colors.map((c) => new THREE.Color(c).multiplyScalar(2.4)) : original;
        for (let i = 0; i < ids.length; i++) strips.setColorAt(i, hues[ids[i]]);
        strips.instanceColor.needsUpdate = true;
    };
}

function train(root) {
    const enamel = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.31, metalness: 0.27, emissive: 0x180905 });
    const bulbs = new THREE.MeshBasicMaterial({ vertexColors: true });
    const tone = (hex, material = enamel) => ({ material, tint: new THREE.Color(hex) });
    const scarlet = tone(0xe83f24),
        orange = tone(0xff632d),
        wine = tone(0x7e1627),
        leather = tone(0x421b1d);
    const navy = tone(0x162032),
        cream = tone(0xffdda4),
        brass = tone(0xffb95d);
    const warm = tone(new THREE.Color(2.15, 1.25, 0.54), bulbs),
        turquoise = tone(0x40fff1, bulbs);
    const car = new THREE.Group(),
        b = boxBatch(),
        { box, cyl } = b;
    box(navy, 0, 0.192, 0, 1.37, 0.14, 2.1);
    box(wine, 0, 0.307, 0, 1.55, 0.12, 2.09);
    box(leather, 0, 0.496, 0.25, 1.24, 0.28, 0.78);
    box(leather, 0, 0.883, 0.583, 1.3, 0.971, 0.157, 0, -0.125);
    box(cream, 0, 1.349, 0.645, 1.309, 0.046, 0.176);
    box(scarlet, 0, 0.615, 0.964, 1.58, 0.69, 0.112);
    box(scarlet, 0, 0.64, -0.94, 1.59, 0.72, 0.146);
    box(cream, 0, 0.97, -0.934, 1.64, 0.078, 0.215);
    box(navy, 0, 0.952, -0.834, 1.45, 0.043, 0.085);
    box(brass, 0, 0.917, -0.836, 1.42, 0.021, 0.066);
    for (const side of sides) {
        const x = side * 0.759;
        box(scarlet, x, 0.592, 0, 0.106, 0.621, 1.992);
        box(orange, x, 0.941, 0, 0.126, 0.103, 1.966);
        box(cream, x, 0.587, 0, 0.133, 0.127, 1.985);
        box(warm, x, 0.59, 0, 0.142, 0.032, 1.952);
        box(brass, x, 0.983, 0, 0.155, 0.058, 2.015);
        box(turquoise, side * 0.43, 0.698, 0.999, 0.457, 0.053, 0.095);
        for (const z of [-0.66, 0.65]) {
            cyl(navy, side * gauge, 0.132, z, 0.131, 0.131, 0.12, 12, 0, 0, Math.PI / 2);
            cyl(brass, side * (gauge + 0.06), 0.135, z, 0.067, 0.067, 0.024, 10, 0, 0, Math.PI / 2);
        }
        cyl(brass, side * 0.602, 0.846, -0.485, 0.031, 0.031, 0.492, 9, 0, -0.33);
        for (let i = 0; i < 5; i++) box(warm, side * (0.32 + i * 0.065), 0.835, -0.852, 0.032, 0.036, 0.049);
    }
    cyl(brass, 0, 1.064, -0.565, 0.043, 0.043, 1.28, 14, 0, 0, Math.PI / 2);
    cyl(leather, 0, 1.064, -0.565, 0.052, 0.052, 0.87, 14, 0, 0, Math.PI / 2);
    for (const s of sides) cyl(cream, s * 0.427, 1.064, -0.565, 0.053, 0.053, 0.024, 12, 0, 0, Math.PI / 2);
    b.flush(car);
    const cars = Array.from({ length: 5 }, (_, i) => {
        const unit = i ? car.clone() : car;
        unit.name = "Riptide • coach " + (i + 1);
        root.add(unit);
        return unit;
    });
    // A three-stripe streamline nose and round headlamps on the lead car.
    const nose = boxBatch();
    for (let i = 0; i < 3; i++) nose.box(cream, 0, 0.494 + 0.126 * i, -1.024, 0.51 + 0.142 * i, 0.054, 0.04);
    for (const s of sides) {
        nose.cyl(brass, 0.566 * s, 0.74, -1.047, 0.132, 0.132, 0.106, 12, 0, Math.PI / 2);
        nose.cyl(warm, 0.566 * s, 0.74, -1.113, 0.091, 0.091, 0.031, 12, 0, Math.PI / 2);
    }
    nose.geo(nameplate(), new THREE.PlaneGeometry(), 0, 1.018, -0.934, 0.792, 0.157, 1, 0, -Math.PI / 2);
    for (const side of sides) {
        for (const z of [-0.975, -0.894]) {
            for (const x of [0.465, 0.625]) nose.cyl(brass, side * x, 1.012, z, 0.017, 0.023, 0.011, 10);
        }
        nose.box(turquoise, side * 0.746, 1.017, -0.205, 0.021, 0.015, 1.653);
        nose.box(warm, side * 0.775, 1.017, -0.205, 0.018, 0.015, 1.653);
        nose.box(orange, side * 0.755, 1.015, -0.206, 0.133, 0.014, 1.776);
    }
    nose.flush(car);
    return cars;
}

export function buildCoaster(root, quality = {}) {
    const group = new THREE.Group();
    group.name = "Riptide • Comet Pier";
    root.add(group);
    const route = riptideTrack();
    const neon = timber(group, route, quality.low);
    const cars = train(group);
    const marquee = boardingHouse(group, route);
    let elapsed = 0,
        onboard = false,
        speed = 0;
    function place() {
        const run = route.run(elapsed);
        speed = run.speed;
        cars.forEach((car, i) => {
            const pose = route.at(run.s - i * 2.39);
            car.position.copy(pose.point);
            car.quaternion.copy(pose.rotation);
        });
    }
    place();
    return {
        start() {
            elapsed = 0;
            onboard = true;
            place();
        },
        stop() {
            onboard = false;
        },
        update(dt, { t = 0, reduced = false, theme = 0, colors } = {}) {
            if (onboard) elapsed = Math.min(route.duration, elapsed + dt);
            else if (!reduced) elapsed = (elapsed + dt) % (route.duration + 5.2);
            place();
            neon(theme, colors);
            marquee(t, reduced, theme, colors);
        },
        sample() {
            const cab = cars[0];
            const position = new THREE.Vector3(0, 1.684, 0.17).applyQuaternion(cab.quaternion).add(cab.position);
            const forward = new THREE.Vector3(0, -0.119, -1).normalize().applyQuaternion(cab.quaternion);
            const up = new THREE.Vector3(0, 1, -0.119).normalize().applyQuaternion(cab.quaternion);
            return {
                position,
                forward,
                up,
                progress: Math.min(1, elapsed / route.duration),
                speed,
                done: elapsed >= route.duration,
            };
        },
    };
}
