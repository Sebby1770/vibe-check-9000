/* +X is forward, +Z is the passenger side. Every vehicle of a kind shares one set of
   stamped panels. Only wheel transforms, the occupants and brake lights are individual. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createHuman, animateHuman } from "../human.js";
import { bar, coachwork, commercial, oval, paint, piping } from "./coachwork.js";
import { signwriter } from "./motor-art.js";
import { runningLights } from "./night-lights.js";

const { PI } = Math;
const PAINT = new Map(),
    STAMPS = new Map();
let SHARED;

function merge(list) {
    // Lofted panels, cylinders and hubs already share their vertices. Keep that sharing
    // when the batch also contains a non-indexed extrusion.
    for (const geo of list) {
        geo.deleteAttribute("uv");
        if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
    }
    return mergeGeometries(list);
}

function paintMaterial(color) {
    if (!PAINT.has(color)) {
        PAINT.set(
            color,
            new THREE.MeshPhysicalMaterial({
                color,
                metalness: 0.24,
                roughness: 0.29,
                clearcoat: 1,
                clearcoatRoughness: 0.105,
                emissive: color,
                emissiveIntensity: 0.067,
                envMapIntensity: 1.35,
            }),
        );
    }
    return PAINT.get(color);
}

function shared() {
    if (SHARED) return SHARED;
    const lathe = (points) =>
        new THREE.LatheGeometry(
            points.map(([r, y]) => new THREE.Vector2(r, y)),
            24,
        ).rotateX(PI / 2);
    const wheelGeometry = merge([
        paint(
            lathe([
                [0.367, -0.097],
                [0.422, -0.092],
                [0.45, -0.063],
                [0.452, 0.059],
                [0.436, 0.101],
                [0.392, 0.12],
                [0.379, 0.119],
            ]),
            0x1b1719,
        ),
        paint(
            lathe([
                [0.379, 0.119],
                [0.369, 0.123],
                [0.286, 0.124],
                [0.278, 0.12],
            ]),
            0xfff4df,
        ),
        paint(
            lathe([
                [0.278, 0.12],
                [0.273, 0.116],
                [0.241, 0.122],
                [0.212, 0.137],
            ]),
            0x391c20,
        ),
        paint(
            lathe([
                [0.214, 0.137],
                [0.208, 0.152],
                [0.191, 0.139],
                [0.148, 0.177],
                [0.055, 0.194],
                [0, 0.195],
            ]),
            0xf4eee4,
        ),
        paint(
            lathe([
                [0.075, 0.195],
                [0.074, 0.203],
                [0, 0.205],
            ]),
            0x792c27,
        ),
    ]);
    // Shared darkening under the chassis and at all four contact patches.
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = 96;
    const g = canvas.getContext("2d");
    function pool(x, y, rx, ry, opacity) {
        g.save();
        g.translate(x, y);
        g.scale(rx, ry);
        const fade = g.createRadialGradient(0, 0, 0.1, 0, 0, 1);
        fade.addColorStop(0, "#090611");
        fade.addColorStop(0.64, "#090611c0");
        fade.addColorStop(1, "#09061100");
        g.globalAlpha = opacity;
        g.fillStyle = fade;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
    }
    pool(96, 48, 96, 48, 0.95);
    for (const x of [48, 144]) for (const y of [24, 72]) pool(x, y, 23, 15, 0.95);
    SHARED = {
        shadow: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }),
        chrome: new THREE.MeshStandardMaterial({
            color: 0xfff6e9,
            roughness: 0.177,
            metalness: 0.76,
            emissive: 0x46434a,
            envMapIntensity: 1.79,
        }),
        glass: new THREE.MeshPhysicalMaterial({
            color: 0x396172,
            roughness: 0.084,
            transparent: true,
            opacity: 0.43,
            depthWrite: false,
            clearcoat: 1,
            clearcoatRoughness: 0.056,
            envMapIntensity: 1.46,
        }),
        trim: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.57, metalness: 0.09 }),
        gumball: new THREE.MeshBasicMaterial({ color: 0xff3020 }),
        wheel: new THREE.Mesh(
            wheelGeometry,
            new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.21, roughness: 0.36 }),
        ),
    };
    return SHARED;
}

const SPECS = {
    sedan: {
        len: 4.95,
        wid: 1.82,
        rear: -2.47,
        front: 2.47,
        deck: 0.92,
        belt: 0.98,
        roof: 1.5,
        cab: [-1.32, -0.8, 0.3, 0.95],
        wheels: [1.45, -1.48],
        wheelR: 0.36,
        cabW: 1.58,
    },
    checker: {
        len: 5.0,
        wid: 1.86,
        rear: -2.5,
        front: 2.5,
        deck: 0.98,
        belt: 1.02,
        roof: 1.64,
        cab: [-1.5, -1.25, 0.62, 0.9],
        wheels: [1.52, -1.45],
        wheelR: 0.37,
        cabW: 1.64,
    },
    limo: {
        len: 5.7,
        wid: 1.96,
        rear: -2.85,
        front: 2.85,
        deck: 0.9,
        belt: 0.95,
        roof: 1.44,
        cab: [-1.6, -1.05, 0.25, 0.92],
        wheels: [1.72, -1.78],
        wheelR: 0.38,
        cabW: 1.62,
        fins: 0.2,
    },
    police: {
        len: 4.95,
        wid: 1.82,
        rear: -2.47,
        front: 2.47,
        deck: 0.92,
        belt: 0.98,
        roof: 1.5,
        cab: [-1.32, -0.8, 0.3, 0.95],
        wheels: [1.45, -1.48],
        wheelR: 0.36,
        cabW: 1.58,
    },
    van: { len: 4.7, wid: 1.9, rear: -2.35, front: 2.35, wheels: [1.45, -1.42], wheelR: 0.37 },
    bus: { len: 10.6, wid: 2.5, rear: -5.3, front: 5.3, wheels: [3.6, -3.1], wheelR: 0.5 },
};

function bumpers(s, kind, { shell, chrome, trim, face }) {
    const { front, rear, wid, belt } = s;
    const bus = kind === "bus",
        van = kind === "van",
        large = bus || van;
    const w = wid / 2,
        y = bus ? 0.99 : van ? 0.848 : belt - 0.267;
    const tailY = bus ? 1.12 : van ? 0.872 : s.deck - 0.168 + (s.fins || 0) * 0.83;
    const offset = w - (large ? 0.33 : 0.261);
    const bezel = (x, h, z, r, t) => new THREE.TorusGeometry(r, t, 5, 18).rotateY(PI / 2).translate(x, h, z);
    // A black grille inset behind individually spaced teeth and a split moustache.
    const gW = bus ? 0.756 : w - 0.445;
    const height = bus ? 0.374 : 0.256;
    const gY = bus ? 0.87 : 0.638;
    trim.push(paint(new THREE.BoxGeometry(0.035, height, gW * 2).translate(front + 0.03, gY, 0), 0x101521));
    const teeth = kind === "limo" ? 12 : 8;
    for (let i = -teeth; i <= teeth; i++) {
        const z = (i * gW) / teeth;
        chrome.push(bar([front + 0.059, gY - height * 0.5, z], [front + 0.067, gY + height * 0.5, z], 0.016, 0.025));
    }
    for (const dy of [-1, 1])
        chrome.push(
            bar(
                [front + 0.079, gY + dy * height * 0.5, -gW - 0.023],
                [front + 0.079, gY + dy * height * 0.5, gW + 0.023],
                0.03,
                0.048,
            ),
        );
    chrome.push(oval(front + 0.092, gY, 0, 0.035, 0.051, 0.083, 8));
    trim.push(paint(oval(front + 0.12, gY, 0, 0.018, 0.039, 0.053, 7), 0x843434));
    for (const dir of [-1, 1]) {
        const x = dir > 0 ? front : rear;
        const bh = bus ? 0.539 : 0.418;
        const sweep = [
            [-0.26, -w + 0.014],
            [-0.022, -w + 0.05],
            [0.067, -w + 0.136],
            [0.097, -w + 0.277],
            [0.12, 0],
            [0.097, w - 0.277],
            [0.067, w - 0.136],
            [-0.022, w - 0.05],
            [-0.26, w - 0.014],
        ].map(([dx, z]) => [x + dir * dx, bh, z]);
        chrome.push(
            piping(sweep, 0.067, 8),
            piping(
                sweep.map(([x, y, z]) => [x, y - 0.072, z]),
                0.052,
                6,
            ),
        );
        for (const side of [-1, 1]) {
            chrome.push(oval(x + dir * 0.121, bh, side * w * 0.45, 0.078, 0.157, 0.04, 8));
        }
        const px = x + dir * 0.197;
        chrome.push(new THREE.BoxGeometry(0.026, 0.18, 0.373).translate(px, bh, 0));
        face("plate", px + dir * 0.016, bh, 0, 0.344, 0.157, dir);
    }
    const tailZ = w - 0.184;
    for (const side of [-1, 1]) {
        const z = side * offset;
        const rearZ = side * tailZ;
        shell.push(oval(front - 0.127, y, z, 0.22, 0.152, 0.158));
        chrome.push(bezel(front + 0.076, y, z, 0.117, 0.025), bezel(front + 0.097, y, z, 0.097, 0.011));
        trim.push(paint(oval(front + 0.089, y - 0.159, z, 0.016, 0.027, 0.072, 8), 0xffb225));
        chrome.push(oval(rear - 0.039, tailY, rearZ, 0.061, 0.124, 0.089, 9));
        chrome.push(bezel(rear - 0.099, tailY, rearZ, 0.068, 0.011));
    }
    const pair = (x, y, z, r, sign) =>
        merge([-1, 1].map((side) => new THREE.CircleGeometry(r, 20).rotateY((sign * PI) / 2).translate(x, y, z * side)));
    return {
        beam: pair(front + 0.111, y, offset, 0.098, 1),
        brakes: pair(rear - 0.109, tailY, tailZ, 0.065, -1),
        headlights: [-1, 1].map((sign) => new THREE.Vector3(front + 0.111, y, offset * sign)),
        tailY,
        tailZ,
    };
}

function stamp(kind) {
    if (STAMPS.has(kind)) return STAMPS.get(kind);
    const mats = shared(),
        details = signwriter(kind);
    const bus = kind === "bus",
        van = kind === "van",
        cab = kind === "checker";
    const s = { ...SPECS[kind] };
    if (bus || van)
        Object.assign(s, { deck: 1, belt: 1.3, roof: bus ? 3.05 : 2.12, cab: [0, 0.2, 0.549, 1.0], cabW: s.wid - 0.2 });
    const panels = { shell: [], chrome: [], glass: [], trim: [], enamel: [], ...details };
    (bus || van ? commercial : coachwork)(s, kind, panels);
    const lights = bumpers(s, kind, panels);
    const lampX = (s.cab[1] + s.cab[2]) / 2;
    if (cab) {
        const h = s.roof + 0.204;
        panels.chrome.push(new THREE.BoxGeometry(0.268, 0.04, 0.644).translate(lampX, h - 0.104, 0));
        panels.trim.push(paint(new THREE.BoxGeometry(0.214, 0.193, 0.599).translate(lampX, h, 0), 0xf3bd64));
        for (const dir of [-1, 1]) details.face("taxi", lampX + dir * 0.108, h, 0, 0.595, 0.191, dir);
    }
    const mesh = (geometry, material) => new THREE.Mesh(geometry, material);
    const shadow = mesh(
        new THREE.PlaneGeometry(s.len * 1.237, s.wid * 1.62).rotateX(-PI / 2).translate(0, 0.038, 0),
        mats.shadow,
    );
    shadow.userData.noShadow = true;
    shadow.renderOrder = 2;
    const common = [mesh(merge(panels.chrome), mats.chrome), mesh(merge(panels.trim), mats.trim), details.finish(), shadow];
    if (panels.glass.length) common.push(mesh(merge(panels.glass), mats.glass));
    if (panels.enamel.length) common.push(mesh(merge(panels.enamel), paintMaterial(cab ? 0x191d23 : 0xffefd3)));
    const shape = { s, common, shell: merge(panels.shell), ...lights };
    if (bus) shape.destBoard = details.destination(s.front);
    STAMPS.set(kind, shape);
    return shape;
}

export const VEHICLE_KINDS = Object.keys(SPECS);

export function buildVehicle(kind = "sedan", { color = 0x2a2a32, driver = true, seed = 0 } = {}) {
    if (!VEHICLE_KINDS.includes(kind)) kind = "sedan";
    const S = shared(),
        shape = stamp(kind),
        { s } = shape;
    const finish = kind === "checker" ? 0xffb919 : kind === "police" ? 0x102337 : kind === "limo" ? 0x141018 : color;
    const g = new THREE.Group(),
        data = g.userData;
    const paintMesh = new THREE.Mesh(shape.shell, paintMaterial(finish));
    paintMesh.userData.batch = true;
    g.add(paintMesh, ...shape.common.map((m) => m.clone()));
    if (shape.destBoard) {
        data.destBoard = shape.destBoard.clone();
        paintMesh.add(data.destBoard);
    }
    if (kind === "police") {
        const light = new THREE.Mesh(new THREE.SphereGeometry(0.118, 14, 8, 0, 2 * PI, 0, PI / 2), S.gumball);
        light.position.set((s.cab[1] + s.cab[2]) / 2, s.roof + 0.081, 0);
        g.add(light);
        data.gumball = light;
    }

    const wheels = [],
        steer = [];
    for (const x of s.wheels)
        for (const side of [-1, 1]) {
            const pivot = new THREE.Group(),
                spin = new THREE.Group(),
                wheel = S.wheel.clone();
            pivot.position.set(x, s.wheelR, side * (s.wid / 2 - 0.142));
            wheel.scale.setScalar(s.wheelR / 0.452);
            if (side < 0) wheel.rotation.y = PI;
            spin.add(wheel);
            pivot.add(spin);
            g.add(pivot);
            wheels.push(spin);
            if (x > 0) steer.push(pivot);
        }
    const tail = new THREE.MeshBasicMaterial({ color: 0x89161b });
    g.add(new THREE.Mesh(shape.beam, runningLights()), new THREE.Mesh(shape.brakes, tail));
    if (driver) {
        const seatY = kind === "bus" ? 1.15 : 0.62;
        const person = createHuman({
            outfit: kind === "checker" ? "cabbie" : kind === "police" ? "cop" : kind === "bus" ? "clerk" : "pedestrian",
            anim: "sit",
            skin: [0x8d5524, 0xc68642, 0xe0ac69, 0x5c3317][seed % 4],
            hair: 0x1a1208,
            scarf: false,
        });
        person.userData.sitHips = 0.5;
        animateHuman(person, seed, { mode: "sit" });
        person.position.set(kind === "bus" ? s.front - 1.2 : s.cab[3] - 0.95, seatY - 0.5, kind === "bus" ? -0.6 : -0.38);
        person.rotation.y = PI / 2;
        g.add(person);
        data.driver = person;
    }
    Object.assign(data, {
        wheels,
        steer,
        tail,
        kind,
        spec: {
            length: s.len,
            width: s.wid,
            wheelbase: s.wheels[0] - s.wheels[1],
            wheelRadius: s.wheelR,
            rearAxle: s.wheels[1],
            track: s.wid / 2 - 0.2,
            doorSide: -1,
            front: s.front,
            rear: s.rear,
            driverSeat: new THREE.Vector3(s.cab[3] - 1.0, s.belt + 0.306, -0.38),
            screenX: 1 + s.cab[2] - s.cab[3],
            screenY: kind === "van" ? 0.358 : s.roof - 0.04 - s.belt - 0.306,
            rake: Math.atan2(s.cab[3] - s.cab[2], s.roof - s.belt - 0.054),
            passengerSeat: new THREE.Vector3(s.cab[1] + 0.25, 1.22, 0.4),
            chase: new THREE.Vector3(-s.len * 1.25, s.roof + 1.4, 0),
            headlights: shape.headlights.map((v) => v.clone()),
            tailY: shape.tailY,
            tailZ: shape.tailZ,
        },
    });
    return g;
}

/** Spin the tyres with road speed. Braking affects only this car's bulbs. */
export function animateVehicle(car, distance, { steer = 0, braking = false } = {}) {
    const data = car.userData;
    const r = data.spec?.wheelRadius || 0.36;
    for (const w of data.wheels || []) w.rotation.z -= distance / r;
    for (const p of data.steer || []) p.rotation.y = -steer;
    if (data.tail) data.tail.color.setRGB(braking ? 3.8 : 0.73, braking ? 0.052 : 0.006, 0.024);
}
