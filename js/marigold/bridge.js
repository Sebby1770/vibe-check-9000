import { revealJewel } from "./jewel.js";
import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { bridgeArt, nightWatch } from "./bridge-art.js";

const pi = Math.PI,
    half = pi * 0.5,
    tau = pi * 2,
    sides = [-1, 1];
// Worn varnish and a narrow reflection of the cabin lights on turned brass.
// Position comes from the merged geometry so grain runs across adjoining boards.
function finish(bright) {
    const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        metalness: bright ? 0.37 : 0.1,
        roughness: bright ? 0.26 : 0.52,
    });
    mat.customProgramCacheKey = () => (bright ? "bridge-brass" : "bridge-wood");
    mat.onBeforeCompile = (p) => {
        p.vertexShader =
            "varying vec3 planks;\n" +
            p.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n planks=position;");
        p.fragmentShader =
            "varying vec3 planks;\n" +
            p.fragmentShader.replace(
                "#include <opaque_fragment>",
                (bright
                    ? `
       vec3 a=reflect(-normalize(vViewPosition),normal);
       float stripe=pow(.5+.5*sin(8.*a.y+3.*a.x),8.);
       outgoingLight+=vColor.rgb*(.28+.86*stripe+pow(1.-abs(dot(normal,normalize(vViewPosition))),2.));
    `
                    : `
       float vein=planks.y*187.+sin(planks.x*6.+planks.z*4.+sin(planks.y*3.))*2.2;
       float grain=sin(vein*.42)+.8*sin(vein)+sin(vein*3.72+planks.z*6.);
       outgoingLight*=.94+.085*grain;
    `) + "\n#include <opaque_fragment>",
            );
    };
    return mat;
}
export function buildBridge(scene, quality = {}) {
    const art = bridgeArt();
    const tide = nightWatch(scene, quality);
    const b = boxBatch(),
        { box, cyl, geo } = b;
    const panel = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52 }),
        lit = new THREE.MeshBasicMaterial({ vertexColors: true }),
        metal = finish(true),
        wood = finish(false);
    const enamel = (c, m = panel, n = 1) => ({ material: m, tint: new THREE.Color(c).multiplyScalar(n) });
    const walnut = enamel(0x834324, wood),
        mahogany = enamel(0x5e2819, wood),
        oak = enamel(0xbd6a36, wood),
        edge = enamel(0x38191c, wood),
        brass = enamel(0xfdb44f, metal),
        bronze = enamel(0xb87232, metal),
        silver = enamel(0xc4c3b9, metal),
        sea = enamel(0x123e46),
        iron = enamel(0x1e2935),
        steel = enamel(0x37535e),
        black = enamel(0x0c1018),
        leather = enamel(0x213d37),
        cream = enamel(0xffebc2),
        rubber = enamel(0x161517),
        red = enamel(0xb0201a),
        navy = enamel(0x142e42),
        flame = enamel(0xffbd61, lit, 3),
        glow = enamel(0xffca7f, lit, 1.7),
        signal = enamel(0xff2310, lit, 2.3),
        mint = enamel(0x41ffae, lit, 2.2);
    const plane = new THREE.PlaneGeometry(),
        ball = new THREE.SphereGeometry(1, 16, 10),
        torus = new THREE.TorusGeometry(1, 0.061, 10, 56),
        thin = new THREE.TorusGeometry(1, 0.016, 6, 64),
        disk = new THREE.CircleGeometry(1, 56);
    const oval = (m, x, y, z, r, ry = r, rz = r) => geo(m, ball, x, y, z, r, ry, rz);
    const face = (m, x, y, z, r, d, turn = 0) => cyl(m, x, y, z, r, r, d, 48, turn, half);
    const ring = (m, x, y, z, r, slim = false, turn = 0) => geo(m, slim ? thin : torus, x, y, z, r, r, r, turn);
    const ink = (map, k = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k) });
    const plaque = (title, x, y, z, w, ry = 0, bg, fg) =>
        geo(ink(art.label(title, bg, fg)), plane, x, y, z, w, w * 0.1875, 1, ry);
    const shade = new THREE.MeshBasicMaterial({ map: art.shade, transparent: true, depthWrite: false, opacity: 0.68 });
    const shadow = (x, z, w, d, y = 0.005) => geo(shade, plane, x, y, z, w, d, 1, 0, -half);
    const gauge = ink(art.gauge, 0.91),
        order = ink(art.order, 0.86);
    function dial(x, y, z, r, front = gauge) {
        face(black, x, y, z, r + 0.015, 0.06);
        ring(brass, x, y, z + 0.032, r);
        geo(front, disk, x, y, z + 0.034, r * 0.955, r * 0.955, 1);
    }
    function light(x, y, z, c, intensity, distance) {
        const l = new THREE.PointLight(c, intensity, distance, 1.75);
        l.position.set(x, y, z);
        scene.add(l);
    }

    // The pilot house. Wide forward panes and glazed wings above a deep teak sill.
    const board = new THREE.MeshStandardMaterial({ map: art.floor, roughness: 0.44 });
    geo(board, plane, 0, 0, 0, 11.2, 9.2, 1, 0, -half);
    box(sea, 0, 3.58, 0, 11.12, 0.16, 9.1);
    box(mahogany, 0, 1.75, 4.58, 11.12, 3.5, 0.17);
    box(walnut, 0, 0.39, -4.58, 11.08, 0.78, 0.17);
    for (const s of sides) {
        box(walnut, s * 5.57, 0.39, 0, 0.16, 0.78, 9);
        box(walnut, s * 5.57, 2.09, 2.83, 0.16, 2.82, 3.4);
        for (let i = 0; i < 11; i++) {
            const x = i - 5;
            box(edge, x, 0.4, s * 4.48, 0.93, 0.6, 0.055);
            box(mahogany, x, 0.4, s * 4.43, 0.85, 0.53, 0.063);
            box(walnut, x, 0.4, s * 4.39, 0.77, 0.45, 0.024);
        }
        for (let j = 0; j < 7; j++) box(edge, s * 5.47, 1.7, 1.2 + j * 0.54, 0.05, 3.24, 0.032);
        if (s === 1) for (let j = 0; j < 21; j++) box(walnut, j * 0.53 - 5.3, 1.96, 4.486, 0.501, 2.27, 0.028);
        for (const [y, h, m] of [
            [0.089, 0.175, edge],
            [0.19, 0.023, brass],
            [0.72, 0.06, edge],
            [0.79, 0.085, oak],
            [0.83, 0.042, brass],
            [3.12, 0.24, mahogany],
            [3.14, 0.02, bronze],
            [3.24, 0.065, brass],
            [3.39, 0.2, edge],
            [3.39, 0.025, flame],
        ]) {
            const thickness = m === flame ? 0.44 : m === oak ? 0.38 : m === brass ? 0.34 : 0.26;
            box(m, 0, y, s * 4.4, 11, h, thickness);
            box(m, s * 5.38, y, 0, thickness, h, 9.0);
        }
        for (const z of [-4.4, -2.5, -0.62, 1.12, 4.35]) {
            box(mahogany, s * 5.37, 1.97, z, 0.26, 2.27, 0.21);
            box(bronze, s * 5.215, 1.96, z, 0.056, 2.24, 0.079);
        }
        for (let j = 0; j < 3; j++) {
            const x = s * (1.37 + j * 1.82);
            box(mahogany, x, 1.965, -4.48, 0.139, 2.31, 0.19);
            box(bronze, x, 1.965, -4.368, 0.087, 2.31, 0.048);
            for (const y of [0.96, 2.93]) {
                box(brass, x, y, -4.35, 0.13, 0.11, 0.05);
                oval(edge, x, y, -4.31, 0.02);
            }
        }
        if (s === 1)
            for (let j = 0; j < 5; j++) {
                const z = j * 1.76 - 3.52;
                box(mahogany, 0, 3.435, z, 10.57, 0.13, 0.18);
                box(bronze, 0, 3.36, z, 10.45, 0.023, 0.11);
            }
        for (const z of [-3.09, 0, 3.09]) {
            const x = s * 3.57;
            cyl(edge, x, 3.374, z, 0.37, 0.35, 0.19, 32);
            cyl(brass, x, 3.256, z, 0.319, 0.319, 0.055, 32);
            oval(flame, x, 3.247, z, 0.263, 0.115, 0.263);
        }
        // Brass ceiling rails, suspended over the navigation desks.
        for (const x of [1.4, 4.7]) {
            cyl(brass, x * s, 3.05, 0, 0.031, 0.031, 8.6, 10, 0, half);
            for (const z of [-3.52, -1.76, 0, 1.76, 3.52]) {
                cyl(bronze, x * s, 3.21, z, 0.025, 0.025, 0.33, 10);
                oval(brass, x * s, 3.05, z, 0.065);
            }
        }
    }
    // Cabin dome with a stepped lens and a brass bezel.
    for (let j = 0; j < 5; j++)
        cyl([edge, bronze, brass, sea, glow][j], 0, 3.55 - j * 0.091, 0.3, 1.05 - j * 0.105, 0.99 - j * 0.106, 0.108, 48);
    oval(flame, 0, 3.15, 0.3, 0.47, 0.085, 0.47);
    light(0, 2.86, 0.7, 0xffba72, 5.7, 6.8);
    light(3.6, 2.07, -1.79, 0xffbd7c, 3.9, 3.4);
    light(-3.54, 2.03, -1.41, 0xffb15d, 3.4, 3);
    light(1.65, 2.28, 3.03, 0xffc570, 4.5, 4.6);

    // Two instrument consoles, engine order telegraphs and a live radar repeater.
    let sweep;
    for (const s of sides) {
        const x = 1.73 * s,
            z = -3.19;
        box(sea, x, 0.56, z, 1.47, 1.12, 0.84);
        shadow(x, z, 2.81, 1.58);
        for (const y of [0.115, 0.31, 0.96, 1.115]) box(bronze, x, y, z, 1.53, 0.045, 0.88);
        box(mahogany, x, 1.17, z, 1.64, 0.092, 0.99);
        box(steel, x, 1.48, z - 0.071, 1.38, 0.62, 0.42);
        box(iron, x, 1.482, z + 0.142, 1.32, 0.575, 0.028);
        for (const sign of sides) {
            for (const y of [1.25, 1.73]) oval(brass, x + sign * 0.615, y, z + 0.163, 0.018);
            for (let i = 0; i < 5; i++) {
                const xx = x + sign * (0.08 + 0.123 * i);
                cyl(brass, xx, 1.227, z + 0.36, 0.052, 0.052, 0.04);
                cyl(i === 0 ? signal : i === 3 ? mint : rubber, xx, 1.257, z + 0.36, 0.039, 0.039, 0.035);
            }
        }
        if (s < 0) {
            const cy = 1.533;
            face(black, x, cy, z + 0.135, 0.367, 0.125);
            ring(bronze, x, cy, z + 0.193, 0.337);
            ring(brass, x, cy, z + 0.199, 0.317, true);
            geo(ink(art.radar, 1.63), disk, x, cy, z + 0.199, 0.31, 0.31, 1);
            sweep = new THREE.Mesh(
                new THREE.CircleGeometry(0.307, 48),
                new THREE.MeshBasicMaterial({
                    map: art.scan,
                    transparent: true,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                }),
            );
            sweep.position.set(x, cy, z + 0.207);
            scene.add(sweep);
            for (const k of sides) {
                dial(x + k * 0.495, 1.6, z + 0.175, 0.084);
                face(brass, x + k * 0.495, 1.37, z + 0.177, 0.048, 0.092);
            }
        } else {
            for (let j = -2; j <= 2; j++) {
                dial(x + j * 0.235, 1.557, z + 0.175, 0.093);
                face(j % 2 ? signal : mint, x + j * 0.237, 1.351, z + 0.173, 0.023, 0.041);
            }
            plaque("ENGINE ROOM", x, 1.772, z + 0.17, 0.62);
        }
        // Twin short pedestals with lever handles.
        const tx = s * 1.553,
            tz = -0.654;
        shadow(tx, tz, 1.42, 1.14);
        shadow(tx, tz + 0.11, 1.16, 0.64);
        cyl(edge, tx, 0.064, tz, 0.233, 0.26, 0.128, 24);
        cyl(brass, tx, 0.16, tz, 0.152, 0.206, 0.12, 24);
        cyl(steel, tx, 0.624, tz, 0.096, 0.139, 0.87, 24);
        cyl(brass, tx, 1.05, tz, 0.185, 0.101, 0.115, 24);
        face(mahogany, tx, 1.34, tz, 0.307, 0.247);
        face(bronze, tx, 1.34, tz + 0.09, 0.293, 0.137);
        dial(tx, 1.34, tz + 0.161, 0.252, order);
        ring(brass, tx, 1.34, tz - 0.128, 0.289);
        const angle = s * 0.74;
        box(brass, tx + s * 0.148, 1.51, tz + 0.238, 0.049, 0.442, 0.047, 0, 0, -angle);
        oval(red, tx + s * 0.301, 1.67, tz + 0.238, 0.065);
        face(brass, tx, 1.34, tz + 0.24, 0.072, 0.049);
    }
    // The pilot's helm, a turned twelve-spoke wheel with layered oak and brass.
    shadow(0, -0.96, 2.57, 2.05);
    shadow(0, -0.71, 2.16, 1.18);
    cyl(edge, 0, 0.06, -0.95, 0.42, 0.45, 0.12, 32);
    cyl(brass, 0, 0.135, -0.95, 0.385, 0.412, 0.066, 32);
    cyl(mahogany, 0, 0.71, -0.95, 0.222, 0.348, 1.116, 22);
    for (const [y, r] of [
        [0.26, 0.36],
        [0.96, 0.268],
        [1.24, 0.284],
    ])
        cyl(brass, 0, y, -0.95, r, r, 0.062, 32);
    cyl(steel, 0, 1.33, -0.95, 0.255, 0.301, 0.168, 32);
    oval(brass, 0, 1.397, -0.95, 0.268, 0.135, 0.27);
    face(brass, 0, 1.095, -0.663, 0.102, 0.482);
    const wheel = new THREE.Group(),
        hub = boxBatch();
    for (let j = 0; j < 12; j++) {
        const angle = (j * pi) / 6,
            dx = Math.sin(angle),
            dy = Math.cos(angle);
        for (const [at, r, len, m] of [
            [0.339, 0.024, 0.526, oak],
            [0.261, 0.039, 0.175, mahogany],
            [0.16, 0.044, 0.065, brass],
            [0.433, 0.031, 0.049, bronze],
            [0.547, 0.041, 0.113, walnut],
            [0.631, 0.032, 0.078, brass],
            [0.679, 0.037, 0.057, oak],
        ]) {
            hub.cyl(m, dx * at, dy * at, 0, r, r * 0.96, len, 12, 0, 0, -angle);
        }
        hub.geo(j ? oak : red, ball, dx * 0.748, dy * 0.748, 0, 0.044, 0.095, 0.044, 0, 0, -angle);
        hub.geo(brass, ball, dx * 0.526, dy * 0.526, 0.04, 0.019, 0.019, 0.014);
    }
    for (const [r, z, m, thinRim] of [
        [0.542, 0, mahogany, false],
        [0.509, 0, walnut, false],
        [0.558, 0.016, brass, true],
        [0.489, 0.015, brass, true],
        [0.531, 0.029, oak, true],
    ])
        hub.geo(m, thinRim ? thin : torus, 0, 0, z, r, r, r);
    hub.cyl(brass, 0, 0, 0, 0.156, 0.156, 0.168, 42, 0, half);
    hub.cyl(sea, 0, 0, 0.088, 0.114, 0.114, 0.036, 42, 0, half);
    hub.geo(brass, torus, 0, 0, 0.103, 0.099, 0.099, 0.099);
    for (let j = 0; j < 4; j++) hub.box(brass, 0, 0, 0.108, 0.015, 0.169, 0.012, 0, 0, (pi * j) / 4);
    hub.flush(wheel);
    wheel.position.set(0, 1.095, -0.437);
    scene.add(wheel);

    // Port radio station and starboard chart desk.
    for (const s of sides) {
        const x = 3.55 * s,
            z = -1.57;
        shadow(x, z, 3.75, 2.14);
        shadow(x, z + 0.48, 3.55, 0.92);
        for (const k of sides) shadow(x + k * 0.99, z, 0.94, 2.43);
        box(edge, x, 0.072, z, 2.11, 0.149, 1.15);
        box(walnut, x, 0.531, z, 2.16, 0.86, 1.19);
        for (let j = 0; j < 3; j++)
            for (const h of [0.28, 0.537, 0.8]) {
                const cx = x + 0.707 * (j - 1);
                box(edge, cx, h, z + 0.604, 0.701, 0.246, 0.034);
                box(mahogany, cx, h, z + 0.627, 0.644, 0.212, 0.029);
                box(bronze, cx, h, z + 0.655, 0.19, 0.044, 0.048);
                box(brass, cx, h + 0.015, z + 0.671, 0.18, 0.03, 0.038);
            }
        box(bronze, x, 0.953, z, 2.31, 0.04, 1.33);
        box(oak, x, 0.993, z, 2.33, 0.06, 1.35);
        box(leather, x, 1.028, z, 2.22, 0.021, 1.217);
        for (const k of sides) {
            box(bronze, x, 1.04, z + k * 0.574, 2.148, 0.003, 0.006);
            box(bronze, x + k * 1.074, 1.04, z, 0.006, 0.003, 1.145);
            for (const d of sides) oval(brass, x + k * 1.074, 1.04, z + d * 0.574, 0.022, 0.006, 0.022);
        }
        shadow(x + s * 0.825, z - 0.34, 0.64, 0.4, 1.044);
        const u = x + s * 0.865;
        cyl(brass, u, 1.068, z - 0.38, 0.117, 0.146, 0.075, 24);
        cyl(bronze, u, 1.37, z - 0.38, 0.023, 0.025, 0.61);
        cyl(brass, u, 1.634, z - 0.236, 0.027, 0.027, 0.35, 12, 0, half);
        box(sea, u, 1.65, z - 0.042, 0.53, 0.155, 0.233);
        box(brass, u, 1.586, z - 0.042, 0.54, 0.052, 0.239);
        box(flame, u, 1.548, z - 0.042, 0.475, 0.029, 0.225);
    }
    const rx = -3.55,
        rz = -1.795;
    shadow(rx, rz + 0.17, 2.28, 0.89, 1.042);
    shadow(rx, -1.155, 0.92, 0.49, 1.044);
    // A clutch of folded transmission sheets next to the key.
    for (let j = 0; j < 4; j++) box(cream, -2.91, 1.042 + j * 0.004, -1.206, 0.286, 0.004, 0.365, -0.2 + j * 0.12);
    for (let j = 0; j < 8; j++) box(iron, -2.91, 1.06, -1.324 + j * 0.019, j % 3 ? 0.208 : 0.167, 0.002, 0.003);
    box(black, -2.802, 1.073, -1.201, 0.013, 0.014, 0.22, 0.26);
    box(iron, rx, 1.424, rz, 1.352, 0.775, 0.545);
    box(steel, rx, 1.424, rz + 0.273, 1.268, 0.719, 0.033);
    for (const s of sides) {
        box(brass, rx + s * 0.62, 1.423, rz + 0.346, 0.025, 0.58, 0.055);
        for (const h of [1.129, 1.699]) box(brass, rx + s * 0.62, h, rz + 0.31, 0.041, 0.035, 0.11);
        dial(rx + s * 0.429, 1.626, rz + 0.3, 0.122);
        for (let j = 0; j < 3; j++) {
            const x = rx + s * (0.242 + 0.138 * j);
            face(black, x, 1.222, rz + 0.339, 0.056, 0.112);
            face(silver, x, 1.222, rz + 0.395, 0.046, 0.014);
            face(j === 2 ? signal : mint, x, 1.365, rz + 0.294, 0.022, 0.037);
        }
    }
    plaque("R A D I O", rx, 1.73, rz + 0.301, 0.482);
    box(black, rx, 1.553, rz + 0.295, 0.553, 0.167, 0.025);
    box(glow, rx, 1.553, rz + 0.311, 0.52, 0.116, 0.016);
    for (let j = -20; j <= 20; j++)
        box(black, rx + j * 0.0125, 1.592 - (j % 4 ? 0 : 0.019), rz + 0.324, 0.003, j % 4 ? 0.039 : 0.076, 0.008);
    box(red, rx + 0.054, 1.553, rz + 0.334, 0.007, 0.121, 0.012);
    dial(rx, 1.299, rz + 0.316, 0.135);
    box(mahogany, rx, 1.068, -1.145, 0.62, 0.057, 0.269);
    for (const s of sides) cyl(brass, rx + s * 0.187, 1.134, -1.145, 0.033, 0.041, 0.084);
    box(brass, rx + 0.068, 1.179, -1.145, 0.404, 0.032, 0.045, 0, 0, -0.068);
    cyl(black, rx + 0.267, 1.191, -1.145, 0.059, 0.05, 0.038, 22);
    // A chart, dividers and two rolled maps.
    geo(
        new THREE.MeshStandardMaterial({ map: art.map, roughness: 0.76 }),
        plane,
        3.52,
        1.042,
        -1.56,
        1.53,
        0.962,
        1,
        -0.053,
        -half,
    );
    for (const s of sides) cyl(cream, 3.512 + s * 0.84, 1.095, -1.592, 0.047, 0.047, 1.04, 20, 0.08 * s, half);
    for (const s of sides) box(brass, 3.726 + s * 0.045, 1.066, -1.374, 0.013, 0.019, 0.31, 0.337 * s);
    oval(bronze, 3.726, 1.067, -1.237, 0.026);
    box(oak, 3.096, 1.053, -1.461, 0.49, 0.012, 0.052, -0.6);

    // Two steel bulkhead doors with brass port lights and an inset aft safe.
    for (const s of sides) {
        const x = 3.86 * s;
        box(black, x, 1.327, 4.297, 1.59, 2.653, 0.302);
        box(bronze, x, 1.31, 4.129, 1.501, 2.606, 0.071);
        box(sea, x, 1.32, 4.074, 1.385, 2.495, 0.071);
        for (const sign of sides) {
            box(brass, x + sign * 0.587, 1.31, 4.03, 0.019, 2.304, 0.028);
            for (let j = 0; j < 3; j++) box(bronze, x + sign * 0.458, 0.673 + j * 0.635, 4.004, 0.062, 0.198, 0.083);
        }
        for (const y of [0.17, 2.473]) box(brass, x, y, 4.031, 1.184, 0.018, 0.027);
        face(black, x, 1.81, 4.017, 0.358, 0.067, pi);
        face(navy, x, 1.81, 3.981, 0.295, 0.041, pi);
        ring(brass, x, 1.81, 3.965, 0.331);
        for (let i = 0; i < 10; i++)
            oval(brass, x + 0.314 * Math.cos((i * pi) / 5), 1.81 + 0.314 * Math.sin((i * pi) / 5), 3.949, 0.018);
        plaque(s > 0 ? "QUARTERS" : "PROMENADE", x, 1.19, 3.997, 0.872, pi);
        box(brass, x + s * 0.15, 0.924, 3.978, 0.318, 0.043, 0.086);
        const u = s * 5.17;
        for (const h of [1.525, 2.335]) box(brass, u, h, 4.27, 0.294, 0.063, 0.25);
        cyl(glow, u, 1.93, 4.234, 0.074, 0.074, 0.789, 22);
    }
    const sx = 1.8;
    shadow(sx, 4.15, 2.877, 1.216);
    // A lined cavity behind the hinged captain's safe.
    box(edge, sx, 0.281, 4.12, 1.778, 0.562, 0.718);
    box(mahogany, sx, 0.531, 4.035, 1.778, 0.072, 0.671);
    box(mahogany, sx, 2.265, 4.097, 1.778, 0.297, 0.65);
    box(black, sx, 1.346, 4.403, 1.673, 1.719, 0.101);
    for (const sign of sides) {
        box(edge, sx + sign * 0.747, 1.346, 4.111, 0.265, 1.677, 0.701);
        for (const [m, r, width, z] of [
            [steel, 0.719, 0.181, 3.813],
            [bronze, 0.611, 0.023, 3.795],
            [flame, 0.589, 0.012, 3.88],
        ]) {
            box(m, sx + sign * r, 1.346, z, width, 1.614, 0.107);
            box(m, sx, 1.346 + sign * (r + 0.091), z, 2 * r, width, 0.107);
        }
        for (let j = 0; j < 4; j++) oval(brass, sx + sign * 0.671, 0.61 + j * 0.495, 3.759, 0.027);
        box(brass, sx + sign * 0.454, 1.284, 4.004, 0.052, 1.152, 0.049);
        cyl(bronze, sx + sign * 0.453, 1.365, 4.01, 0.024, 0.024, 1.11, 10);
    }
    for (let i = 0; i < 40; i++) {
        const a = (tau * i) / 40;
        box(
            i % 5 ? bronze : glow,
            sx + 0.359 * Math.sin(a),
            1.416 + 0.359 * Math.cos(a),
            4.321,
            0.012,
            i % 5 ? 0.198 : 0.302,
            0.025,
            0,
            0,
            -a,
        );
    }
    ring(brass, sx, 1.416, 4.292, 0.41, true);
    ring(brass, sx, 1.416, 4.288, 0.433, true);
    cyl(edge, sx, 0.821, 4.034, 0.328, 0.355, 0.195, 30);
    cyl(brass, sx, 0.937, 4.034, 0.34, 0.331, 0.054, 30);
    oval(enamel(0x830d28), sx, 1.015, 4.033, 0.354, 0.125, 0.296);
    for (const s of sides) cyl(brass, sx + s * 0.106, 1.145, 4.046, 0.014, 0.024, 0.125, 10);
    plaque("MARIGOLD", sx, 0.837, 3.684, 0.415, pi);
    // Nameplate and framed routes.
    plaque("S.S. MARIGOLD", 0, 2.77, -4.237, 1.94, 0, "#112f36", "#ffdfa5");
    box(mahogany, 0, 2.77, -4.325, 2.052, 0.455, 0.16);
    const chartPrint = ink(art.map, 0.86);
    box(bronze, -1.476, 1.593, 4.277, 2.17, 1.534, 0.135);
    box(edge, -1.476, 1.593, 4.18, 2.038, 1.393, 0.121);
    geo(chartPrint, plane, -1.476, 1.593, 4.101, 1.848, 1.217, 1, pi);
    for (const s of sides) {
        const x = 5.207 * s;
        const id = s < 0 ? "PORT" : "STARBOARD";
        geo(ink(art.label(id, s < 0 ? "#681720" : "#154534", "#ffe6ad")), plane, x, 2.341, 2.774, 1.352, 0.253, 1, -s * half);
        for (let j = 0; j < 6; j++) {
            const z = 2.774 + (j - 2.5) * 0.425;
            box(edge, x + s * 0.093, 1.403, z, 0.192, 1.008, 0.402);
            box(sea, x - s * 0.014, 1.407, z, 0.061, 0.98, 0.358);
            for (let k = 0; k < 5; k++) box(bronze, x - s * 0.052, 1.587 + k * 0.046, z, 0.031, 0.017, 0.213);
            oval(brass, x - s * 0.074, 1.216, z, 0.039);
        }
    }
    b.flush(scene);
    const hinge = new THREE.Group();
    hinge.position.set(sx - 0.638, 0, 3.633);
    const leaf = new THREE.Group();
    leaf.position.copy(hinge.position).negate();
    hinge.add(leaf);
    scene.add(hinge);
    box(iron, sx, 1.346, 3.693, 1.271, 1.476, 0.118);
    for (const sign of sides) {
        box(bronze, sx + sign * 0.55, 1.346, 3.62, 0.013, 1.334, 0.021);
        box(bronze, sx, 1.346 + sign * 0.663, 3.62, 1.101, 0.012, 0.02);

        cyl(bronze, sx - 0.638, 1.332 + sign * 0.422, 3.633, 0.064, 0.062, 0.324, 18);
    }
    plaque("CAPTAIN’S SAFE", sx, 1.844, 3.604, 0.72, pi);
    const u = sx + 0.167;
    face(bronze, u, 1.287, 3.567, 0.107, 0.15, pi);
    face(brass, u, 1.287, 3.477, 0.089, 0.071, pi);
    for (let i = 0; i < 6; i++) {
        let a = (i * pi) / 3;
        box(silver, u + 0.19 * Math.sin(a), 1.287 + 0.19 * Math.cos(a), 3.471, 0.036, 0.274, 0.034, 0, 0, -a);
        oval(brass, u + 0.307 * Math.sin(a), 1.287 + 0.307 * Math.cos(a), 3.471, 0.034);
    }
    ring(brass, u, 1.287, 3.47, 0.313);
    const dialX = sx - 0.32;
    face(brass, dialX, 1.456, 3.607, 0.159, 0.052, pi);
    face(black, dialX, 1.456, 3.567, 0.146, 0.054, pi);
    for (let i = 0; i < 40; i++) {
        const a = (i * tau) / 40;
        box(
            cream,
            dialX + 0.119 * Math.sin(a),
            1.456 + 0.119 * Math.cos(a),
            3.537,
            0.005,
            i % 5 ? 0.022 : 0.04,
            0.008,
            0,
            0,
            -a,
        );
    }
    face(bronze, dialX, 1.456, 3.516, 0.079, 0.083, pi);
    box(red, dialX, 1.519, 3.471, 0.011, 0.034, 0.012);
    box(steel, sx, 1.338, 3.766, 1.144, 1.344, 0.043);
    for (const sign of sides)
        for (let j = 0; j < 5; j++)
            cyl(silver, sx + sign * 0.616, 0.834 + j * 0.253, 3.721, 0.046, 0.046, 0.16, 14, 0, 0, half);
    // A recessed service hatch and rivets are visible when the door swings open.
    box(iron, sx, 1.338, 3.793, 0.93, 1.12, 0.016);
    for (const s of sides) {
        box(bronze, sx + s * 0.46, 1.338, 3.802, 0.009, 1.12, 0.005);
        box(bronze, sx, 1.338 + s * 0.556, 3.802, 0.924, 0.009, 0.005);
        for (let i = 0; i < 5; i++) oval(bronze, sx + s * 0.506, 0.745 + i * 0.296, 3.789, 0.014);
    }
    ring(bronze, sx, 1.338, 3.807, 0.216, true);
    ring(bronze, sx, 1.338, 3.807, 0.2, true);
    for (let j = 0; j < 4; j++) box(bronze, sx, 1.338, 3.807, 0.015, 0.326, 0.012, 0, 0, (pi * j) / 4);
    face(steel, sx, 1.338, 3.81, 0.068, 0.022);
    b.flush(leaf);
    const barrier = [0.91, 2.7, 3.45, 4.5];
    const reveal = revealJewel(scene, hinge, barrier);
    return {
        bounds: [-5.04, 5.04, -4.07, 3.81],
        blocks: [
            [-0.77, 0.77, -1.36, -0.36],
            [-1.89, -1.22, -0.901, -0.38],
            [1.22, 1.89, -0.901, -0.38],
            [-2.55, -0.91, -3.688, -2.688],
            [0.91, 2.55, -3.688, -2.688],
            [-4.72, -2.38, -2.256, -0.893],
            [2.38, 4.72, -2.256, -0.893],
            barrier,
        ],
        spawn: [0, 3.55, 0, 1.52, -2.5],
        points: { radio: [-3.55, 1.52, -1.463], chart: [3.55, 1.077, -1.546], safe: [1.8, 1.445, 3.4] },
        dispose() {
            tide.dispose();
        },
        update(t, reduced, unlocked = false, file) {
            reveal(t, reduced, unlocked, file);
            const time = reduced ? 0 : t;
            tide(time);
            sweep.rotation.z = -time * 0.885;
            wheel.rotation.z = Math.sin(time * 0.841) * 0.073 + Math.sin(time * 1.31) * 0.018;
        },
    };
}
