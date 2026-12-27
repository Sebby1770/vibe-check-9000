import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { boxBatch } from "../interiors/batch.js";
import { createHuman, animateHuman } from "../human.js";
import { salonArt } from "./salon-art.js";

const pi = Math.PI,
    turn = 2 * pi,
    side = [-1, 1];
const face = new THREE.PlaneGeometry();
function finish() {
    const solid = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 22, specular: 0x372427 });
    const brass = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 44, specular: 0xffd484, emissive: 0x492002 });
    const bulb = new THREE.MeshBasicMaterial({ vertexColors: true });
    const coat = (color, material = solid, k = 1) => ({ material, tint: new THREE.Color(color).multiplyScalar(k) });
    return {
        gold: coat(0xffb149, brass, 1.27),
        copper: coat(0xb66523, brass, 0.64),
        ivory: coat(0xffdea6),
        wine: coat(0x691229),
        red: coat(0xbd193a),
        ruby: coat(0xfb3751),
        wenge: coat(0x371320),
        teak: coat(0x74352a),
        ebony: coat(0x090c1a),
        peacock: coat(0x07586a),
        blue: coat(0x0c2339),
        fern: coat(0x157253),
        honey: coat(0xffad46, bulb, 1.33),
        glow: coat(0xffe6a7, bulb, 1.85),
        silk: coat(0xf89e42, bulb, 0.81),
        pearl: coat(0x92f6ef, bulb, 0.92),
    };
}

// On larger devices the lacquered boards pick up a soft, grazing reflection.
// Reflections stay in the same linear space as the wood until tone mapping.
function layFloor(scene, map, low) {
    const geometry = new THREE.PlaneGeometry(20, 28);
    let floor;
    if (low) floor = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map }));
    else {
        const base = Reflector.ReflectorShader;
        floor = new Reflector(geometry, {
            textureWidth: 640,
            textureHeight: 400,
            multisample: 0,
            clipBias: 0.0001,
            shader: {
                uniforms: { ...base.uniforms, wood: { value: null } },
                vertexShader: base.vertexShader.replace(
                    "void main() {",
                    `
                    varying vec2 boards;
                    varying float glaze;
                    void main() {
                        boards=uv;
                        vec3 v=(modelViewMatrix*vec4(position,1.)).xyz;
                        glaze=.05+.235*pow(1.-abs(dot(normalize(v),normalMatrix*normal)),2.);
                `,
                ),
                fragmentShader: `
                uniform sampler2D wood,tDiffuse;
                varying vec4 vUv;
                varying vec2 boards;
                varying float glaze;
                void main(){
                    vec3 base=texture2D(wood,boards).rgb;
                    vec2 uv=vUv.xy/vUv.w;
                    vec2 shift=vec2(.0017,.0063);
                    vec3 light=texture2D(tDiffuse,uv).rgb*.32;
                    light+=(texture2D(tDiffuse,uv+shift).rgb+texture2D(tDiffuse,uv-shift).rgb)*.22;
                    light+=(texture2D(tDiffuse,uv+shift*2.).rgb+texture2D(tDiffuse,uv-shift*2.).rgb)*.12;
                    gl_FragColor=vec4(base*.75+min(light,vec3(2.))*glaze*vec3(.82,.68,.52),1.);
                    #include <tonemapping_fragment>
                    #include <colorspace_fragment>
                }`,
            },
        });
        floor.material.uniforms.wood.value = map;
    }
    floor.rotation.x = -pi / 2;
    scene.add(floor);
    return floor;
}

function craft(scene, art, low) {
    const b = boxBatch();
    const { box, cyl, geo } = b;
    const mat = finish();
    const prints = {};
    for (const name of ["poster", "name", "zodiac"]) {
        prints[name] = new THREE.MeshBasicMaterial({ map: art[name] });
    }
    const halo = new THREE.MeshBasicMaterial({
        map: art.lamp,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
    });
    const sphere = low ? new THREE.SphereGeometry(1, 7, 5) : new THREE.SphereGeometry(1, 11, 7);
    const bead = new THREE.SphereGeometry(1, 6, 4);
    const ball = (m, x, y, z, r, ry = r, rz = r) => geo(m, r < 0.1 ? bead : sphere, x, y, z, r, ry, rz);
    const ring = (m, x, y, z, r, th = 0.032, vertical = false) =>
        geo(m, new THREE.TorusGeometry(r, th, 6, low ? 48 : 72), x, y, z, 1, 1, 1, 0, vertical ? 0 : pi / 2);
    function rod(m, x, y, z, u, v, w, d) {
        box(
            m,
            (x + u) / 2,
            (y + v) / 2,
            (z + w) / 2,
            d,
            d,
            Math.hypot(x - u, y - v, z - w),
            Math.atan2(u - x, w - z),
            -Math.atan2(v - y, Math.hypot(x - u, z - w)),
        );
    }
    const shadows = [];
    function pool(x, y, z, span, intensity = 1, ry = 0) {
        geo({ material: halo }, face, x, y, z, span, span * intensity, 1, ry, pi / 2);
    }
    function cover(x, z, w, d) {
        shadows.push([x, z, w, d]);
    }
    return { ...b, ...mat, ...prints, ball, ring, rod, pool, cover, halo, shadows, low };
}

function lanterns(b) {
    const { box, geo, ring, cyl, rod, ball, gold, honey, glow, copper, silk, blue, pearl, zodiac } = b;
    // A stepped astronomical ceiling and two gilt cartouches.
    geo(zodiac, new THREE.CircleGeometry(5.92, 72), 0, 8.8, 0, 1, 1, 1, 0, pi / 2);
    for (let i = 0; i < 4; i++) {
        const r = 5.56 + 0.34 * i,
            y = 8.79 - 0.22 * i;
        const skirt = new THREE.CylinderGeometry(r, r + 0.34, 0.22, 64, 1, true);
        skirt.scale(1, 1, -1);
        geo(blue, skirt, 0, y - 0.11, 0);
        ring(i % 2 ? gold : honey, 0, y - 0.2, 0, r + 0.31, 0.074);
    }
    // The outer ceiling meets the dome around an open circular coffer.
    const panel = new THREE.Shape();
    panel.moveTo(-10, -14);
    panel.lineTo(10, -14);
    panel.lineTo(10, 14);
    panel.lineTo(-10, 14);
    panel.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 6.88, 0, turn, true);
    panel.holes.push(hole);
    const coffer = new THREE.ShapeGeometry(panel, 40);
    coffer.rotateX(pi / 2);
    geo(blue, coffer, 0, 7.92, 0);
    for (const s of side) {
        for (const x of [7, 7.5, 8.8, 9.5]) box(gold, s * x, 7.86, 0, 0.08, 0.08, 28);
        for (const z of [7.15, 7.5, 12, 12.32]) box(gold, 0, 7.86, s * z, 20, 0.08, 0.08);
        for (const r of [1.45, 1.72, 1.86]) ring(gold, 0, 7.85, s * 9.7, r);
        cyl(silk, 0, 7.78, s * 9.7, 1.42, 1.14, 0.26, 40);
        ring(honey, 0, 7.61, s * 9.7, 1.15, 0.063);
        ball(glow, 0, 7.58, s * 9.7, 0.95, 0.16, 0.95);
    }
    // A tiered waterfall of faceted crystal prisms, hung from eight chains.
    for (let i = 0; i < 8; i++) {
        const a = (i * turn) / 8;
        rod(gold, 0.58 * Math.sin(a), 8.8, 0.58 * Math.cos(a), 2.26 * Math.sin(a), 8.14, 2.26 * Math.cos(a), 0.046);
    }
    cyl(copper, 0, 8.4, 0, 0.15, 0.23, 0.89);
    for (let i = 0; i < 4; i++) {
        const r = 2.33 - i * 0.54,
            y = 8.14 - i * 0.525,
            n = (b.low ? 32 : 52) - 6 * i;
        cyl(gold, 0, y, 0, r + 0.02, r + 0.08, 0.15, 56);
        cyl(honey, 0, y - 0.23, 0, r - 0.23, r - 0.33, 0.48, 48);
        for (const s of side) ring(honey, 0, y + s * 0.091, 0, r + 0.065, 0.032);
        for (let j = 0; j < n; j++) {
            const a = (j * turn) / n,
                k = 0.55 + 0.1 * Math.cos(8 * a),
                x = r * Math.sin(a),
                z = r * Math.cos(a);
            cyl(j % 3 ? glow : silk, x, y - 0.12 - k / 2, z, 0.089, 0.049, k, 5, a);
            if (!b.low) ball(j % 5 ? gold : pearl, x, y - k - 0.17, z, 0.058, 0.095, 0.058);
        }
    }
    ball(glow, 0, 5.96, 0, 0.37, 0.43, 0.37);
    cyl(gold, 0, 5.55, 0, 0.17, 0.013, 0.32);
    geo(b.halo, face, 0, 6.72, 0, 6, 6, 1);
}
function architecture(b) {
    const { box, cyl, ball, geo, gold, copper, glow, honey, silk, teak, wenge, blue, peacock, halo, pool } = b;
    for (const s of side) {
        const yaw = (-s * pi) / 2;
        box(wenge, s * 10.1, 4, 0, 0.22, 8, 28);
        box(wenge, 0, 4, s * 14.09, 20, 8, 0.2);
        for (let j = 0; j < 7; j++) {
            const z = j * 4 - 12;
            for (const [y, h, base] of [
                [2.03, 3.45, peacock],
                [6.19, 3.1, blue],
            ]) {
                box(base, s * 9.95, y, z, 0.06, h, 3.83);
                for (const k of side) {
                    box(gold, s * 9.89, y, z + k * 1.75, 0.05, h - 0.21, 0.04);
                    box(gold, s * 9.89, y + k * (h * 0.5 - 0.1), z, 0.05, 0.04, 3.5);
                }
                // Fan inlay on the wall panels.
                for (let n = -4; n <= 4; n++) {
                    const a = n * 0.184,
                        rad = n % 2 ? 1.24 : 1.54;
                    b.rod(copper, s * 9.84, y - 1.3, z, s * 9.84, y - 1.3 + rad * Math.cos(a), z + rad * Math.sin(a), 0.036);
                }
                box(copper, s * 9.82, y + 0.08, z, 0.1, 0.92, 0.46);
                for (let k = -1; k <= 1; k++)
                    cyl(k === 0 ? glow : silk, s * 9.61, y + 0.2, z + k * 0.13, 0.077, 0.074, k === 0 ? 0.84 : 0.56, 8);
                geo(halo, face, s * 9.56, y + 0.22, z, 3.2, 3.9, 1, yaw);
            }
            pool(s * 9.38, 0.008, z, 4.2);
        }
        // Promenade, lit fascia, balusters and fluted pilasters.
        box(teak, s * 8.55, 4.11, 0, 2.95, 0.55, 28);
        for (const [y, h, m] of [
            [3.78, 0.08, honey],
            [3.9, 0.09, gold],
            [4.21, 0.05, gold],
            [4.36, 0.12, honey],
            [5.22, 0.065, gold],
            [5.32, 0.12, teak],
            [7.61, 0.13, honey],
            [7.8, 0.19, gold],
        ]) {
            box(m, s * 7.07, y, 0, 0.22, h, 28);
        }
        for (let j = 0; j < 105; j++) box(j % 3 ? gold : copper, s * 7.09, 4.82, -13.9 + j * 0.267, 0.049, 0.85, 0.045);
        for (let j = 0; j < 7; j++) {
            const z = -12 + j * 4;
            cyl(teak, s * 7.14, 4, z, 0.26, 0.28, 8, 16);
            for (let k = 0; k < 8; k++) {
                const a = (turn * k) / 8;
                cyl(copper, s * 7.14 + 0.26 * Math.cos(a), 4, z + 0.26 * Math.sin(a), 0.032, 0.032, 7.6, 6);
            }
            for (const [y, r, m] of [
                [0.12, 0.45, blue],
                [0.29, 0.41, gold],
                [0.61, 0.34, copper],
                [3.05, 0.32, gold],
                [3.52, 0.46, gold],
                [5.39, 0.33, copper],
                [7.24, 0.37, gold],
                [7.65, 0.45, copper],
            ]) {
                cyl(m, s * 7.14, y, z, r, r + 0.03, 0.13, 16);
            }
            for (const y of [2.59, 6.74]) {
                cyl(honey, s * 7.14, y, z, 0.314, 0.314, 0.76, 12);
                for (let k = 0; k < 8; k++) {
                    const a = (turn * k) / 8;
                    box(gold, s * 7.14 + 0.314 * Math.cos(a), y, z + 0.314 * Math.sin(a), 0.04, 0.86, 0.04);
                }
                geo(halo, face, s * 7.14, y, z + 0.34, 2, 2.6, 1);
                geo(halo, face, s * 7.14, y, z - 0.34, 2, 2.6, 1, pi);
            }
            b.cover(s * 7.14, z, 1.1, 1.1);
        }
        for (let i = -4; i <= 4; i++) {
            box(teak, i * 2.15, 3.85, s * 13.96, 2.08, 7.7, 0.12);
            for (const k of side) {
                box(gold, i * 2.15 + k * 0.94, 3.86, s * 13.86, 0.04, 7.3, 0.06);
                box(gold, i * 2.15, 3.86 + k * 3.65, s * 13.86, 1.92, 0.038, 0.06);
            }
        }
        // Brass lift doors in the aft lobby.
        box(blue, s * 0.91, 1.67, 13.73, 1.76, 3.34, 0.14);
        for (const n of [-1, 0, 1]) box(gold, s * 0.91 + n * 0.61, 1.65, 13.63, 0.043, 3.23, 0.06);
        for (let n = -4; n <= 4; n++) {
            const a = n * 0.18;
            b.rod(gold, s * 0.91, 1.44, 13.58, s * 0.91 + 0.88 * Math.sin(a), 1.44 + 0.88 * Math.cos(a), 13.58, 0.026);
        }
        box(copper, s * 1.98, 1.72, 13.61, 0.26, 3.46, 0.36);
        for (const x of [3.35, 6.25]) {
            ball(glow, s * x, 2.28, 13.54, 0.19, 0.39, 0.19);
            geo(halo, face, s * x, 2.3, 13.31, 2.35, 3.2, 1, pi);
        }
    }
    box(honey, 0, 3.56, 13.65, 4.4, 0.145, 0.52);
    box(gold, 0, 3.76, 13.65, 4.77, 0.17, 0.64);
    geo(b.name, face, 0, 4.46, 13.5, 5, 0.74, 1, pi);
}

// A shell-shaped bandstand in pleated velvet. Each pleat is a strip made
// between two radial curves and the scalloped outer edge of the canopy.
function bandstand(b) {
    const { box, cyl, geo, ring, ball, rod, teak, wine, red, ruby, ivory, gold, glow, honey, wenge, halo } = b;
    box(wine, 0, 0.23, -10.38, 20, 0.46, 7.24);
    for (const [y, d, m] of [
        [0.12, 0.045, gold],
        [0.37, 0.042, honey],
        [0.46, 0.09, gold],
        [0.51, 0.046, red],
    ])
        box(m, 0, y, -10.31, 20, d, 7.17);
    b.cover(0, -7.9, 11.4, 1.95);
    box(wine, 0, 4, -13.6, 20, 8, 0.4);
    for (const s of side) {
        for (let i = 0; i < 18; i++) {
            const x = s * (4.62 + i * 0.306);
            cyl(i % 2 ? wine : red, x, 4.1, -12.13, 0.26, 0.25, 7.45, 12);
            cyl(gold, x, 1.15, -12.12, 0.27, 0.27, 0.052, 12);
        }
        // Sweep two great velvet drapes from the proscenium to the columns.
        for (let i = 0; i < 10; i++) {
            const x = s * (6.6 + 0.27 * i);
            const cloth = new THREE.CatmullRomCurve3([
                new THREE.Vector3(x - 0.15 * s, 0.52, -8.2),
                new THREE.Vector3(x + 0.23 * s, 2.3, -8.3),
                new THREE.Vector3(x - 1.5 * s, 6.3, -8.3),
                new THREE.Vector3(x - 3 * s, 8, -8.3),
            ]);
            geo(i % 2 ? red : wine, new THREE.TubeGeometry(cloth, 14, 0.24, 8), 0, 0, 0);
            if (!i) geo(gold, new THREE.TubeGeometry(cloth, 22, 0.05, 6), -0.215 * s, 0, 0.156);
        }
        for (let k = -1; k <= 1; k++) box(gold, s * 8.1, 2.44 + k * 0.09, -8.04, 3, 0.045, 0.045);
        for (let i = 0; i < 4; i++) {
            const x = s * (4.83 + i * 0.375),
                height = 3.34 - i * 0.49;
            cyl(gold, x, 0.53 + height / 2, -9.54, 0.155, 0.155, height, 16);
            cyl(glow, x, height + 0.49, -9.54, 0.164, 0.164, 0.1, 16);
            cyl(wenge, x, height + 0.57, -9.54, 0.146, 0.146, 0.08, 16);
        }
    }
    const petals = 15;
    for (let i = 0; i < petals; i++) {
        const a = (i * pi) / petals;
        const part = (t, r) => {
            const angle = a + (t * pi) / petals;
            const fold = Math.sin(pi * t);
            return [
                5.84 * r * Math.cos(angle),
                0.56 + (5.06 + fold * 0.42) * r * Math.sin(angle),
                -11.74 + (1.01 + fold * 0.42) * r,
            ];
        };
        const verts = [];
        const divisions = b.low ? 6 : 10;
        for (let j = 0; j < divisions; j++) {
            const u = j / divisions,
                v = (j + 1) / divisions;
            verts.push(...part(u, 0), ...part(u, 1), ...part(v, 1));
            rod(honey, ...part(u, 1), ...part(v, 1), 0.06);
        }
        const geoPart = new THREE.BufferGeometry();
        geoPart.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
        geoPart.computeVertexNormals();
        geo(i % 2 ? red : ruby, geoPart, 0, 0, 0);
        rod(gold, ...part(0, 0.08), ...part(0, 1), 0.065);
    }
    for (let i = 0; i < 3; i++) ring(i === 1 ? glow : gold, 0, 0.53, -10.75, 1.74 + i * 0.145, 0.05, true);
    for (let j = 0; j < 42; j++) {
        const a = ((j + 0.5) * pi) / 42;
        ball(glow, 6.12 * Math.cos(a), 0.56 + 5.84 * Math.sin(a), -9.86, 0.082);
    }
    for (const m of [gold, red]) {
        const r = m === red ? 6.55 : 6.36;
        geo(m, new THREE.TorusGeometry(1, m === red ? 0.032 : 0.012, 8, 64, pi), 0, 0.55, -9.95, r, r, 0.34);
    }
    for (const s of side) {
        for (let j = 0; j < 3; j++) box(gold, s * (4.85 + j * 0.68), 6.8 + j * 0.14, -8.07, 5 - j, 0.042, 0.074);
    }
    box(wenge, 0, 6.77, -8.1, 8.45, 1.5, 0.32);
    for (const s of side) box(gold, 0, 6.77 + s * 0.68, -7.92, 8.51, 0.082, 0.11);
    geo(b.name, face, 0, 6.77, -7.925, 8.24, 1.22, 1);
    for (let i = -7; i <= 7; i++) ball(honey, i * 0.54, 5.88, -8, 0.065);
    for (const s of side) {
        for (let i = 0; i < 5; i++) {
            const x = s * (3.92 + i * 0.44),
                height = 0.44 + 0.36 * i;
            cyl(wenge, x, 0.53 + height / 2, -7.57, 0.172, 0.19, height);
            cyl(gold, x, 0.52 + height, -7.57, 0.21, 0.21, 0.13);
            ball(glow, x, 0.78 + height, -7.57, 0.215, 0.34, 0.215);
            geo(halo, face, x, 0.78 + height, -7.33, 1.08, 1.26, 1);
        }
    }
    // The Ruby Bell grand. Bezier rim and raised lid, strung sounding board,
    // 88 keys (seven octaves from A0), folding rack and brass casters.
    // A round wool rug and contact shadows ground the instruments.
    for (const [m, y, r] of [
        [wenge, 0.535, 3.42],
        [gold, 0.539, 3.27],
        [b.blue, 0.543, 3.23],
        [gold, 0.547, 3.07],
        [wine, 0.551, 3.04],
    ])
        geo(m, new THREE.CircleGeometry(r, 64), 0, y, -8.98, 1, 0.65, 1, 0, -pi / 2);
    for (let k = 0; k < 54; k++) {
        const a = (k * turn) / 54;
        box(gold, 3.145 * Math.sin(a), 0.555, -8.98 + 2.05 * Math.cos(a), 0.08, 0.004, 0.041, a);
    }
    const shade = new THREE.MeshBasicMaterial({
        color: 0x05030c,
        map: b.halo.map,
        transparent: true,
        depthWrite: false,
        opacity: 0.92,
    });
    geo(shade, face, 0, 0.557, -8.52, 4.76, 5.4, 1, 0, -pi / 2);
    geo(shade, face, -2.15, 0.539, -7.21, 0.84, 0.86, 1, 0, -pi / 2);
    const rim = new THREE.Shape();
    rim.moveTo(-1.14, 0);
    rim.lineTo(1.14, 0);
    rim.lineTo(1.14, 0.57);
    rim.bezierCurveTo(1.14, 1.48, 0.29, 1.4, 0.29, 2.24);
    rim.bezierCurveTo(0.29, 3.38, -1.14, 3.34, -1.14, 2.33);
    rim.closePath();
    const board = new THREE.ExtrudeGeometry(rim, { depth: 1, bevelEnabled: false, curveSegments: 20 });
    board.rotateX(-pi / 2);
    geo(b.ebony, board, 0, 1.31, -7.42, 1, 0.43, 1);
    geo(gold, board, 0, 1.27, -7.42, 1, 0.055, 1);
    geo(teak, board, 0, 1.744, -7.42, 0.96, 0.04, 0.98);
    for (let i = 0; i < 28; i++) {
        const x = i * 0.064 - 0.94;
        box(gold, x, 1.81, -7.71 - (27 - i) * 0.042, 0.013, 0.013, 0.59 + (27 - i) * 0.084);
    }
    geo(b.ebony, board, -0.205, 2.404, -7.4, 1, 0.088, 1, 0, 0, 0.6);
    geo(gold, board, -0.205, 2.38, -7.4, 1, 0.024, 1, 0, 0, 0.6);
    rod(gold, 0.92, 1.78, -8, 0.5, 2.84, -8, 0.047);
    for (const [x, z] of [
        [-0.93, -7.44],
        [0.93, -7.44],
        [-0.43, -9.89],
    ]) {
        cyl(b.ebony, x, 0.964, z, 0.113, 0.071, 0.79, 12);
        cyl(gold, x, 0.65, z, 0.085, 0.085, 0.141, 12);
        ball(gold, x, 0.606, z, 0.069);
        geo(shade, face, x, 0.558, z, 0.68, 0.78, 1, 0, -pi / 2);
    }
    box(b.ebony, 0, 1.257, -7.21, 2.3, 0.182, 0.52);
    for (let i = 0; i < 52; i++) {
        const x = (i - 25.5) * 0.04;
        box(ivory, x, 1.374, -7.19, 0.037, 0.057, 0.39);
        if (![1, 4].includes(i % 7) && i < 51) box(b.ebony, x + 0.02, 1.421, -7.247, 0.023, 0.06, 0.238);
    }
    for (const s of side) box(b.ebony, s * 1.085, 1.385, -7.21, 0.126, 0.115, 0.46);
    // Upright lyre with three pedals and a gold fallboard label.
    for (const s of side) box(b.ebony, s * 0.124, 0.979, -7.481, 0.041, 0.586, 0.041);
    box(gold, 0, 0.731, -7.473, 0.303, 0.058, 0.072);
    for (const x of [-0.077, 0, 0.077]) box(gold, x, 0.699, -7.398, 0.046, 0.045, 0.194, 0, 0.19);
    box(gold, 0, 1.582, -7.411, 0.34, 0.088, 0.013);
    geo(b.name, face, 0, 1.582, -7.401, 0.317, 0.072, 1);
    box(teak, 0, 1.999, -7.506, 0.78, 0.46, 0.06, 0, -0.22);
    for (const s of side) {
        box(ivory, s * 0.172, 1.997, -7.454, 0.335, 0.42, 0.03, 0, -0.22);
        for (let row = 0; row < 4; row++) {
            const y = 1.853 + row * 0.092;
            for (let i = 0; i < 5; i++) {
                const h = y + i * 0.01;
                box(b.ebony, s * 0.172, h, -7.433 - (h - 2) * 0.22, 0.276, 0.0014, 0.002);
            }
            for (let j = 0; j < 7; j++) {
                const x = s * 0.172 + (j - 3) * 0.04,
                    h = y + 0.006 + 0.005 * ((row + j * j + 3 * s + 6) % 8),
                    z = -7.431 - (h - 2) * 0.22;
                ball(b.ebony, x, h, z, 0.008, 0.006, 0.003);
                box(b.ebony, x + 0.006, h + 0.017, z - 0.0034, 0.0019, 0.034, 0.002, 0, -0.22);
            }
            box(b.ebony, s * 0.172 + 0.139, y + 0.019, -7.431 - (y - 1.981) * 0.22, 0.0017, 0.045, 0.002, 0, -0.22);
        }
    }
    // Vintage ribbon microphone and its stand.
    cyl(gold, -2.15, 0.582, -7.213, 0.19, 0.22, 0.09, 22);
    cyl(gold, -2.15, 1.283, -7.213, 0.022, 0.022, 1.37);
    ball(ivory, -2.15, 2.045, -7.213, 0.112, 0.203, 0.087);
    for (let i = -4; i <= 4; i++) box(b.ebony, -2.15, 2.05 + i * 0.029, -7.129, 0.132, 0.016, 0.015);
}

// Crucial sightlines are from the middle of the dance floor. The poster
// faces the centre aisle, the vitrine and the keys face the aft doors.
function gallery(b, blocks) {
    const { box, geo, ball, cyl, glow, gold, honey, wine, blue, red, teak, peacock, pearl, wenge } = b;
    const z = -2.6;
    box(teak, -7.29, 1.74, z, 0.29, 3.48, 1.81);
    box(gold, -7.14, 1.83, z, 0.06, 2.59, 1.77);
    box(wenge, -7.09, 1.83, z, 0.062, 2.49, 1.67);
    geo(b.poster, face, -7.05, 1.83, z, 1.56, 2.34, 1, pi / 2);
    box(gold, -7, 3.26, z, 0.54, 0.064, 1.8);
    box(glow, -6.78, 3.18, z, 0.08, 0.066, 1.5);
    b.pool(-6.45, 0.009, z, 3);
    blocks.push([-7.44, -7.02, z - 0.91, z + 0.91]);
    const x = 4.6,
        d = 3.8;
    b.cover(x, d, 1.67, 1.29);
    for (const [y, w, h, l, c] of [
        [0.07, 1.88, 0.14, 1.36, blue],
        [0.17, 1.72, 0.08, 1.28, gold],
        [0.57, 1.51, 0.75, 1.08, peacock],
        [0.98, 1.71, 0.1, 1.23, gold],
        [1.062, 1.82, 0.079, 1.31, blue],
        [1.134, 1.65, 0.09, 1.21, wine],
    ]) {
        box(c, x, y, d, w, h, l);
    }
    for (const a of side)
        for (const s of side) {
            cyl(gold, x + 0.69 * a, 0.557, d + 0.495 * s, 0.069, 0.072, 0.78);
            cyl(gold, x + 0.8 * a, 1.529, d + 0.581 * s, 0.021, 0.021, 0.839, 7);
            ball(pearl, x + 0.8 * a, 1.98, d + 0.581 * s, 0.034);
        }
    for (const a of side) {
        box(gold, x + 0.8 * a, 1.942, d, 0.068, 0.068, 1.19);
        box(gold, x, 1.942, d + 0.58 * a, 1.645, 0.068, 0.068);
        box(honey, x, 1.91, d + 0.56 * a, 1.6, 0.02, 0.025);
        box(gold, x, 0.555, d + 0.547 * a, 0.32, 0.32, 0.016, 0, 0, pi / 4);
        box(peacock, x, 0.555, d + 0.559 * a, 0.203, 0.203, 0.016, 0, 0, pi / 4);
    }
    // Rounded corners, piping, a quartet of tassels and a vacant central mount.
    ball(red, x, 1.254, d, 0.58, 0.153, 0.432);
    for (const s of side) {
        box(gold, x + 0.55 * s, 1.267, d, 0.016, 0.017, 0.77);
        box(gold, x, 1.267, d + 0.383 * s, 1.114, 0.017, 0.018);
        for (const k of side) {
            const u = x + 0.549 * s,
                v = d + 0.382 * k;
            ball(red, u, 1.264, v, 0.113, 0.075, 0.105);
            cyl(gold, u, 1.213, v, 0.041, 0.062, 0.13);
            ball(gold, u, 1.281, v, 0.042);
        }
    }
    cyl(gold, x, 1.408, d, 0.131, 0.167, 0.057, 8);
    cyl(wine, x, 1.442, d, 0.102, 0.11, 0.014, 8);
    const glass = new THREE.MeshBasicMaterial({ color: 0x98eaff, transparent: true, opacity: 0.081, depthWrite: false });
    box(glass, x, 1.539, d, 1.591, 0.804, 1.16);
    const flash = new THREE.MeshBasicMaterial({ color: 0xfef2d2, transparent: true, opacity: 0.082, depthWrite: false });
    for (const a of side) {
        box(flash, x + 0.49 * a, 1.545, d + 0.582, 0.084, 0.836, 0.002, 0, 0, -0.416);
        box(flash, x + 0.49 * a + 0.08, 1.545, d + 0.582, 0.024, 0.836, 0.002, 0, 0, -0.416);
    }
    blocks.push([x - 0.94, x + 0.94, d - 0.68, d + 0.68]);
}

// Fold the leaves of a kentia over their stems. A narrow highlight runs
// down the centre of each frond where it catches the light from the lift.
function palms(b, blocks) {
    const { cyl, ring, rod, geo, gold, copper, blue, peacock, fern } = b;
    const leaf = new THREE.SphereGeometry(1, 6, 4);
    for (const s of side) {
        const x = 4.26 * s,
            z = 12.92;
        cyl(blue, x, 0.35, z, 0.418, 0.248, 0.7, 16);
        for (let i = 0; i < 3; i++) ring(gold, x, 0.566 + i * 0.064, z, 0.39 + i * 0.018, 0.022);
        cyl(copper, x, 0.068, z, 0.32, 0.35, 0.13, 16);
        cyl(fern, x, 0.75, z, 0.076, 0.132, 0.45, 9);
        blocks.push([x - 0.45, x + 0.45, z - 0.45, z + 0.45]);
        b.cover(x, z, 0.994, 0.88);
        for (let n = 0; n < 13; n++) {
            const a = n * 2.41;
            const radius = 0.96 - n * 0.064,
                h = 1.11 + n * 0.098;
            const start = [x, 0.77, z];
            const end = [x + Math.sin(a) * radius, 0.77 + h, z + Math.cos(a) * radius];
            const stem = [x + Math.sin(a) * radius * 0.23, 1.21 + h * 0.43, z + Math.cos(a) * radius * 0.23];
            rod(fern, ...start, ...stem, 0.026);
            const dx = end[0] - stem[0],
                dy = end[1] - stem[1],
                dz = end[2] - stem[2];
            const length = Math.hypot(dx, dy, dz);
            geo(
                n % 3 ? fern : peacock,
                leaf,
                stem[0] + dx * 0.5,
                stem[1] + dy * 0.5,
                stem[2] + dz * 0.5,
                0.167,
                0.045,
                length * 0.58,
                a,
                -Math.atan2(dy, Math.hypot(dx, dz)),
                0.29 * Math.sin(n),
            );
        }
    }
}
function cabaret(scene, b, blocks) {
    const { cyl, box, ball, geo, ivory, teak, blue, wine, gold, red, wenge, glow, halo, peacock } = b;
    for (const s of side) {
        for (const z of [-8, -4, 0, 4, 8, 12]) blocks.push([7.14 * s - 0.46, 7.14 * s + 0.46, z - 0.46, z + 0.46]);
        // Curved booths and cocktail tables under the promenade.
        for (const z of [-5.78, 1.93, 6.17, 10.05]) {
            const x = 8.75 * s;
            box(wenge, x, 0.19, z, 1.23, 0.35, 2.81);
            box(wine, x, 0.411, z, 1.2, 0.218, 2.815);
            for (let a = -6; a <= 6; a++) ball(red, x + 0.36 * s, 0.79, z + 0.218 * a, 0.208, 0.601, 0.173);
            box(gold, x - 0.623 * s, 0.32, z, 0.046, 0.041, 2.83);
            for (const k of side) box(wine, x, 0.564, z + k * 1.364, 1.24, 0.641, 0.185);
            blocks.push([x - 0.65, x + 0.65, z - 1.477, z + 1.477]);
            b.cover(x, z, 1.3, 2.2);
        }
        for (const z of [-4, 0, 4, 8, 12]) {
            // The easel and showcase occupy the two centre table bays.
            if (z === 4 * s) continue;
            const x = 5.76 * s;
            cyl(gold, x, 0.075, z, 0.28, 0.36, 0.12, 20);
            cyl(teak, x, 0.502, z, 0.052, 0.142, 0.834, 16);
            cyl(gold, x, 0.89, z, 0.607, 0.607, 0.073, 32);
            cyl(ivory, x, 0.953, z, 0.611, 0.61, 0.065, 32);
            cyl(gold, x, 1.077, z, 0.038, 0.114, 0.22);
            cyl(glow, x, 1.264, z, 0.117, 0.205, 0.275, 16);
            geo(halo, face, x, 1.28, z + 0.19, 1.46, 1.83, 1);
            for (const k of side) {
                cyl(blue, x + 0.29 * k, 0.998, z, 0.074, 0.074, 0.023);
                cyl(gold, x + 0.29 * k, 1.056, z, 0.009, 0.009, 0.139);
                cyl(peacock, x + 0.29 * k, 1.164, z, 0.073, 0.012, 0.142, 10);
            }
            blocks.push([x - 0.62, x + 0.62, z - 0.62, z + 0.62]);
            b.cover(x, z, 1.25, 0.91);
        }
    }
    const guests = [];
    function guest(x, z, yaw, outfit, fabric, skin, hair) {
        const person = createHuman({ outfit, skin, hair, fabric, scarf: false });
        person.position.set(x, 0, z);
        person.rotation.y = yaw;
        person.userData.phase = guests.length * 0.981;
        guests.push(person);
        scene.add(person);
        b.cover(x, z, 0.69, 0.49);
        blocks.push([x - 0.31, x + 0.31, z - 0.27, z + 0.27]);
    }
    guest(-5.44, 3.13, 0.63, "socialite", 0xffb763, 0x925831, 0x240e16);
    guest(-5.26, 4.87, 2.55, "host", 0x15355a, 0xfcb990, 0x381607);
    guest(5.24, -3.12, -2.31, "singer", 0x277985, 0xf2b286, 0x30121f);
    guest(5.26, -4.91, -0.67, "host", 0x172a3d, 0xa66544, 0x151228);
    if (!b.low) {
        guest(5.29, 8.87, -2.34, "socialite", 0x862940, 0x905135, 0x141328);
        guest(5.32, 7.12, -0.71, "lounge", 0xe4c8a1, 0xffc88e, 0x702f1a);
    }
    return guests;
}

export function buildSalon(scene, quality) {
    const low = quality.low;
    const art = salonArt(low),
        b = craft(scene, art, low);
    const blocks = [];
    architecture(b);
    lanterns(b);
    bandstand(b);
    gallery(b, blocks);
    palms(b, blocks);
    const guests = cabaret(scene, b, blocks);
    b.flush(scene);
    const map = art.floor(b.shadows);
    layFloor(scene, map, low);
    const light = (x, y, z, color, intensity, range) => {
        const p = new THREE.PointLight(color, intensity, range, 2);
        p.position.set(x, y, z);
        scene.add(p);
    };
    light(0, 4.63, 0, 0xffcf92, 42, 15);
    light(-0.68, 3.68, -7.58, 0xffccb3, 21, 12);
    light(4.59, 2.87, 3.71, 0xffecca, 5, 6);
    light(-4.42, 2.91, 6.1, 0xffc689, 13, 10);
    return {
        bounds: [-9.51, 9.51, -6.72, 13.48],
        blocks,
        spawn: [0, 11.4, 0, 3.55, -5],
        points: { piano: [0, 1.45, -7.13], poster: [-7.01, 1.83, -2.6], case: [4.6, 1.52, 3.8] },
        update(t, reduced) {
            for (const guest of guests) animateHuman(guest, reduced ? 0 : t, { mode: "idle" });
        },
        dispose() {
            if (!low) map.dispose();
            for (const g of guests) g.userData.body.skeleton.dispose();
        },
    };
}
