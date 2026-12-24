import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { broadwayArt } from "./broadway-art.js";
import { BROADCAST_TOWER } from "./layout.js";

const pi = Math.PI;
const coral = "#ff3628",
    mint = "#2affd7",
    gold = "#ffb02c";
const faces = [
    ["ORPHEUM", 42, coral, 6, 3, "VELMA'S BLUE HOUR"],
    ["LYRIC", 60.8, mint, 7, 1, "MOONLIGHT REVUE"],
    ["ROYAL", 78.9, gold, 8, 4, "THE LAST EXPRESS"],
];

// Theatre faces can be seen from Broadway, the radio clock and both
// crossings. Draw the houses and sign backs as part of the architecture.
export function buildBroadway(root, low, lots) {
    const group = new THREE.Group();
    group.name = "Broadway • Times Square";
    root.add(group);
    const art = broadwayArt(low),
        b = boxBatch(),
        quad = new THREE.PlaneGeometry(1, 1);
    const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.32 });
    const light = new THREE.MeshBasicMaterial({ vertexColors: true });
    const beacon = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.85, 1.55, 0.55), fog: false });
    const paint = (c) => ({ material: metal, tint: new THREE.Color(c) });
    const tube = (c, k = 2.8) => ({ material: light, tint: new THREE.Color(c).multiplyScalar(k) });
    const dark = paint(0x161e2a),
        bronze = paint(0xae7241),
        stone = paint(0xe5c796),
        window = paint(0x202138);
    const bulbs = Array.from({ length: 4 }, () => new THREE.MeshBasicMaterial({ color: 0xffdb92 }));
    // Local +Z points out of the wall, X runs along the lettering.
    function plane(x, z, rot) {
        const nx = Math.sin(rot),
            nz = Math.cos(rot);
        const X = (u, v) => x + nz * u + nx * v,
            Z = (u, v) => z - nx * u + nz * v;
        const box = (m, u, h, v, w, a, d) => b.box(m, X(u, v), h, Z(u, v), w, a, d, rot);
        const face = (m, u, h, v, w, a) => b.geo(m, quad, X(u, v), h, Z(u, v), w, a, 1, rot);
        function board(m, u, y, v, w, h, c, lit = true) {
            box(dark, u, y, v - 0.19, w + 0.64, h + 0.67, 0.36);
            face(m, u, y, v, w, h);
            for (const s of [-1, 1]) {
                box(tube(c), u, y + s * (h * 0.5 + 0.23), v + 0.025, w + 0.6, 0.106, 0.09);
                box(tube(c), u + s * (w * 0.5 + 0.23), y, v + 0.025, 0.106, h + 0.48, 0.09);
            }
            if (!lit) return;
            const times = Math.ceil(w / 0.32);
            for (let j = 0; j < times; j++)
                for (const s of [-1, 1]) {
                    box(
                        bulbs[(j + s + 4) % 4],
                        u + ((j + 0.5 - times * 0.5) * w) / times,
                        y + s * (h * 0.5 + 0.44),
                        v - 0.045,
                        0.116,
                        0.124,
                        0.12,
                    );
                }
        }
        return { box, face, board, X, Z };
    }
    function blade(x, z, w, h, word, c) {
        const m = art.blade(word, c);
        for (const side of [-1, 1]) {
            const wall = plane(x, z + side * 0.41, side === 1 ? 0 : pi);
            wall.board(m, 0, 6.1 + h * 0.5, 0, w, h, c, false);
        }
        b.box(dark, x, 6.1 + h * 0.5, z, w + 0.24, h + 0.2, 0.8);
    }
    function foyer(wall, width, c, royal) {
        const { box, face } = wall;
        box(dark, 0, 2, 0.14, width, 4, 0.26);
        for (let i = -3; i <= 3; i++) {
            const u = (i * width) / 7;
            box(bronze, u, 1.5, 0.32, width / 7 - 0.04, 3, 0.12);
            box(window, u, 1.65, 0.4, width / 7 - 0.25, 2.4, 0.08);
            box(tube(gold, 0.87), u, 2.61, 0.46, width / 7 - 0.36, 0.29, 0.07);
            for (let s of [-1, 1]) {
                box(bronze, u + s * 0.18, 1.24, 0.49, 0.048, 0.58, 0.08);
                box(tube(c, 0.68), u + s * 0.095, 1.24, 0.49, 0.025, 0.37, 0.04);
            }
            if (Math.abs(i) === 3) face(art.poster(royal ? 8 : i > 0 ? 3 : 7), u, 1.58, 0.46, width / 7 - 0.38, 1.41);
            else if (royal) {
                box(tube(gold, 0.35), u, 1.44, 0.451, 0.021, 2.3, 0.015);
                for (const side of [-1, 1]) {
                    box(tube(gold, 0.18), u + side * 0.51, 1.72, 0.452, 0.55, 1.16, 0.011);
                    for (let j = -2; j <= 2; j++)
                        box(tube(gold, 0.55), u + side * (0.51 + 0.09 * j), 1.72, 0.47, 0.023, 0.29 - 0.04 * Math.abs(j), 0.02);
                    box(tube(gold, 0.23), u + side * 0.51, 0.46, 0.45, 0.9, 0.06, 0.032);
                }
            }
        }
        box(bronze, 0, 3.57, 0.41, width, 0.73, 0.15);
        for (let j = 0; j < 32; j++) box(tube(gold, 1.6), ((j - 15.5) * width) / 32, 3.57, 0.52, 0.09, 0.55, 0.06);
    }
    for (const [name, z, c, a, d, show] of faces) {
        const front = plane(-267.75, z, pi / 2);
        const { box, board } = front;
        foyer(front, 16, c, name === "ROYAL");
        if (name === "ROYAL") front.face(art.entrance(), 0, 2.89, 0.64, 6.72, 0.84);
        box(dark, 0, 4.65, 1.89, 15.2, 1.87, 3.6);
        board(art.playbill(show), 0, 4.72, 3.84, 14.4, 1.56, c);
        for (const side of [-1, 1]) {
            box(bronze, side * 7.9, 10.8, 0.38, 0.73, 21.6, 0.64);
            for (let j = 0; j < 3; j++) box(tube(c), side * 7.9 + (j - 1) * 0.18, 10.5, 0.76, 0.072, 20.8, 0.07);
            box(tube(gold), side * 5.4, 3.67, 1.94, 0.105, 0.14, 3.48);
        }
        for (let j = 0; j < 8; j++) box(tube(gold, 1.65), 0, 3.64, 0.51 + j * 0.4, 14, 0.09, 0.12);
        board(art.poster(a), 0, 10.11, 0.85, 14.03, 7, c);
        board(art.poster(d), 0, 18.41, 0.85, 14.03, 7, gold);
        blade(-265.96, z - 7.42, 2.83, 16.81, name, c);
    }
    const zipper = art.zipper();
    zipper.map.wrapS = THREE.RepeatWrapping;
    zipper.map.repeat.x = 0.72;
    const ticker = plane(-267.75, 60.3, pi / 2);
    ticker.box(dark, 0, 23.83, 0.52, 53.2, 2.1, 1.15);
    ticker.face(zipper, 0, 23.83, 1.14, 53, 1.78);
    for (const j of [-1, 1]) ticker.box(tube(gold), 0, 23.83 + j * 1.09, 1.14, 53.2, 0.09, 0.13);

    const corner = plane(-274, 33, pi);
    corner.board(art.poster(6), 0, 8, 0.68, 11, 5, coral);
    corner.board(art.poster(0), 0, 16, 0.68, 11, 7.6, coral);
    corner.board(art.poster(1), 0, 24, 0.68, 11, 6.2, mint);
    const hotels = [
        [-219.385, 77, 1, 4],
        [-217.225, 41.44, 4, 0],
    ];
    for (const [x, z, a, d] of hotels) {
        const side = plane(x, z, -pi / 2);
        foyer(side, 15, mint);
        side.board(art.poster(a), 0, 8.97, 0.89, 15.3, 8.13, mint);
        side.board(art.poster(d), 0, 18.2, 0.87, 15.3, 8.1, coral);
        side.board(art.poster(a === 4 ? 5 : 3), 0, 26.96, 0.87, 15.3, 7.2, gold);
    }
    blade(-221.38, 69.31, 3.1, 18.2, "BROADWAY", coral);
    blade(-218.68, 48.55, 2.67, 16.5, "DINER", mint);
    const press = plane(-227.2, 79, pi);
    press.board(art.poster(2), 0, 28.58, 0.96, 13.32, 8.72, coral);
    press.board(art.poster(1), -2.6, 16.9, 0.76, 8.1, 11.94, mint);
    press.board(art.poster(3), -2.6, 6, 0.76, 8.1, 7, gold);
    for (const s of [-1, 1]) {
        press.box(bronze, s * 6.7, 20.4, 0.29, 0.49, 40.78, 0.52);
        press.box(tube(gold), s * 6.7, 20.67, 0.59, 0.17, 39, 0.13);
    }
    const clock = plane(BROADCAST_TOWER.x, BROADCAST_TOWER.z, pi);
    clock.board(art.poster(5), 0, 13.06, 1.99, 8.19, 4.47, mint);
    clock.board(art.poster(0), 0, 6.79, 1.99, 8.19, 5.04, coral);
    clock.face(art.playbill("TIMES SQUARE"), 0, 2.35, 1.85, 8.71, 1.59);
    function crown(x, y, z, w, d, c) {
        for (let i = 0; i < 4; i++) {
            const u = w - i * 1.78,
                v = d - i * 0.8;
            b.box(bronze, x, y + 1, z, u, 2, v);
            b.box(tube(c), x, y + 0.21, z, u + 0.09, 0.2, v + 0.1);
            for (let j = -3; j <= 3; j++) b.box(tube(c), x + (j * u) / 7, y + 1.08, z - v / 2 - 0.06, 0.124, 1.6, 0.12);
            y += 2;
        }
        b.cyl(bronze, x, y + 4, z, 0.05, 0.28, 8);
        b.cyl(tube(coral, 4), x, y + 8, z, 0.15, 0.15, 0.74, 8);
    }
    crown(-227.2, 57.8, 83.1, 9.95, 5.48, gold);
    crown(-274, 52.8, 60.8, 8.55, 11.38, mint);
    crown(-274, 35.8, 78.9, 11.05, 13.9, coral);
    for (const lot of lots)
        if (lot.x > -275 && lot.x < -261 && lot.z > 160 && lot.z < 226) {
            const { x, z, w, d, h } = lot;
            crown(x, h + 0.8, z, 0.7 * w, 0.7 * d, h === 77 ? gold : mint);
            const above = z - d * 0.35 - 0.16;
            if (h === 77) {
                // Seen directly down Seventh, the spire stays lit above the haze.
                for (let j = -3; j <= 3; j++) {
                    const end = 87 - Math.abs(j) * 1.76;
                    b.box(beacon, x + j * 1.13, (end + 57) / 2, above, 0.32, end - 57, 0.2);
                }
                b.box(beacon, x, 89, z, 0.22, 11, 0.22);
            }
            for (let j = 0; j < 4; j++) {
                const span = w * 0.7 - 1.78 * j;
                b.box(beacon, x, h + 1 + j * 2, above + j * 0.4, span, 0.31, 0.17);
            }
            // Recessed neon ribs reflect off the stone uprights.
            for (const s of [-1, 1]) {
                b.box(tube(gold, 4.4), x + s * (w / 2 - 0.3), h * 0.39, z - d / 2 - 0.085, 0.23, h * 0.65, 0.18);
                b.box(tube(mint), x + s * (w * 0.35 - 0.3), h * 0.86, z - d * 0.35 - 0.085, 0.19, h * 0.26, 0.13);
            }
        }
    // Paving, pedestrian crossings and a border around the theatre forecourt.
    for (const [x, w] of [
        [-264.1, 7.23],
        [-223.28, 7.64],
    ]) {
        b.box(stone, x, -0.102, 58.6, w, 0.17, 53.66);
        for (let i = 0; i < 54; i++) b.box(dark, x, -0.012, 32 + i, w, 0.008, 0.03);
    }
    for (const z of [32.8, 88.7]) for (let j = 0; j < 14; j++) b.box(stone, -255.55 + j * 0.86, 0.018, z, 0.49, 0.008, 3.13);
    b.flush(group);
    const searchlights = premiere(group);
    return (t, reduced, night) => {
        searchlights(t, reduced, night);
        zipper.map.offset.x = reduced ? 0 : (t * 0.044) % 1;
        light.color.setScalar(0.46 + 0.59 * night);
        bulbs.forEach((m, i) =>
            m.color.set(0xffdc91).multiplyScalar(reduced ? 2.8 : (Math.floor(t * 7) + i) % 4 === 0 ? 1.15 : 4.4),
        );
    };
}

// The two pairs of premiere lights swivel in opposite directions. Transparent,
// tapered shafts soften towards their tips and fade away with daylight.
function premiere(group) {
    const cone = new THREE.CylinderGeometry(6.4, 0.37, 103, 28, 1, true).translate(0, 51.5, 0);
    const beams = [];
    const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: { strength: { value: 0 } },
        vertexShader: `varying vec2 shaft;
        void main(){
            vec4 p=modelViewMatrix*vec4(position,1.);
            shaft=vec2(uv.y,abs(dot(normalize(normalMatrix*normal),normalize(p.xyz))));
            gl_Position=projectionMatrix*p;
        }`,
        fragmentShader: `uniform float strength;varying vec2 shaft;
        void main(){
            // MSAA can interpolate a fraction past the rim. A negative
            // base produces NaN, which spreads through the bloom pyramid.
            float intensity=pow(clamp(1.-shaft.x,0.,1.),1.65)*smoothstep(.0,.85,shaft.y);
            gl_FragColor=vec4(.58,.75,1.,intensity*strength);
        }`,
    });
    for (const [x, y, z] of [
        [-231, 43.6, 115],
        [-224, 43.6, 115],
        [-273, 31.8, 42],
        [-273, 35.8, 78.9],
    ]) {
        const beam = new THREE.Mesh(cone, material);
        beam.position.set(x, y, z);
        beam.userData.noShadow = true;
        group.add(beam);
        beams.push(beam);
    }
    return (t, reduced, night) => {
        material.uniforms.strength.value = Math.max(0, night - 0.19) * 0.215;
        beams.forEach((beam, i) => {
            const a = reduced ? 0.65 : t * 0.31;
            beam.rotation.x = Math.cos(a + i) * 0.19 - (i < 2 ? 0.12 : 0);
            beam.rotation.z = i < 2 ? 0.46 + Math.cos(a + i * 2) * 0.33 : -0.57 + Math.sin(a + i * 2) * 0.4;
        });
    };
}
