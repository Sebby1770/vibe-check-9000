import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { AISLES, PALMS, WINGS } from "./belmont-layout.js";

const TAU = 2 * Math.PI;
export function artwork(w, h, draw) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    let seed = 1504;
    draw(canvas.getContext("2d"), w, h, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
}

function ring(g, r, stroke, width) {
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.lineWidth = width;
    g.strokeStyle = stroke;
    g.stroke();
}

function star(g, x, y, r, color) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8,
            d = i % 2 ? 0.18 * r : r;
        g.lineTo(x + d * Math.sin(a), y + d * Math.cos(a));
    }
    g.fillStyle = color;
    g.fill();
}

// Translucent cobalt glass with gold cartography, painted onto the spherical
// surface of the orrery and the elliptical vault above it.
export function celestialMap() {
    return artwork(1024, 512, (g, w, h, rand) => {
        const sky = g.createLinearGradient(0, 0, 0, h);
        for (const [at, c] of [
            [0, "#246984"],
            [0.4, "#102954"],
            [0.72, "#145568"],
            [1, "#081b39"],
        ])
            sky.addColorStop(at, c);
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1500; i++) {
            g.fillStyle = i % 2 ? "#bdcddc" : "#e0b670";
            const r = rand() * 1.7;
            g.fillRect(rand() * w, rand() * h, r, r);
        }
        for (let i = 0; i < 30; i++) {
            let x = rand() * (w - 130) + 20,
                y = rand() * (h - 140) + 50;
            for (let j = 0; j < 6; j++) {
                g.strokeStyle = "#7791a3";
                g.beginPath();
                g.moveTo(x, y);
                x += rand() * 40;
                y += (rand() - 0.5) * 55;
                g.lineTo(x, y);
                g.stroke();
                star(g, x, y, rand() * 8 + 2, "#ffe6ad");
            }
        }
    });
}

export function cityMural() {
    return artwork(1536, 512, (g, w, h, rand) => {
        const sky = g.createLinearGradient(0, 0, 0, h);
        for (const [at, c] of [
            [0, "#122a4b"],
            [0.32, "#226578"],
            [0.65, "#df8c63"],
            [1, "#ffd898"],
        ])
            sky.addColorStop(at, c);
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 145; i++) star(g, rand() * w, rand() * h * 0.65, rand() * 3.5, "#fff4be");
        g.fillStyle = "#ffe4ab";
        g.beginPath();
        g.arc(930, 227, 131, 0, TAU);
        g.fill();
        for (let i = 0; i < 14; i++) {
            g.fillStyle = "rgba(243,184,140,0.56)";
            g.fillRect(rand() * w, 190 + rand() * 120, 130 + rand() * 380, rand() * 6);
        }
        for (let k = 0; k < 3; k++) {
            for (let x = -20; x < w;) {
                const wide = 23 + Math.floor(rand() * 69),
                    tall = rand() * 220 + 127 - k * 37;
                g.fillStyle = ["#775869", "#243b55", "#0d233a"][k];
                g.fillRect(x, h - tall, wide, tall);
                if (rand() < 0.5) {
                    g.fillRect(x + wide * 0.14, h - tall - 25, wide * 0.72, 25);
                    g.fillRect(x + wide * 0.34, h - tall - 43, wide * 0.32, 25);
                    g.fillRect(x + wide * 0.5, h - tall - 85, 2, 64);
                }
                g.fillStyle = k === 1 ? "#ffc680" : "#eb9960";
                for (let c = 5; c < wide - 4; c += 8)
                    for (let j = 10; j < tall; j += 12) if (rand() < 0.36) g.fillRect(x + c, h - tall + j, 3, 6);
                x += wide + 2;
            }
        }
        for (const k of [-1, 1]) {
            g.fillStyle = "#142536";
            for (let j = 0; j < 8; j++) g.fillRect(768 + 111 * k - (55 - 7 * j), h - j * 52 - 56, 110 - 14 * j, j * 52 + 56);
            g.fillRect(768 + 111 * k, 18, 3, h);
            for (let i = 0; i < 9; i++) {
                g.fillStyle = i % 2 ? "#efb154" : "#5ba0a3";
                g.fillRect(768 + 111 * k - 40 + i * 10, 155 + Math.abs(i - 4) * 26, 3, 290);
            }
        }
    });
}

export function lobbyFloor(low) {
    const scale = low ? 16 : 32;
    return artwork(scale * 70, scale * 34, (g, w, h, rnd) => {
        g.translate(w / 2, h / 2);
        g.scale(scale, scale);
        for (let i = -35; i < 35; i++)
            for (let j = -17; j < 17; j++) {
                const tone = Math.floor(rnd() * 12),
                    center = Math.abs(i + 0.5) < 10;
                g.fillStyle = center
                    ? "rgb(" + (22 + tone) + "," + (45 + tone) + "," + (49 + tone) + ")"
                    : (i + j) % 2
                      ? "#745044"
                      : "#61433d";
                g.fillRect(i, j, 1, 1);
                g.strokeStyle = "rgba(245,220,176,.36)";
                g.lineWidth = 0.012;
                g.strokeRect(i, j, 1, 1);
                if (center) star(g, i, j, 0.12, "#b89053");
            }
        for (const s of WINGS) {
            for (const x of [3.7, 3.94, 8.15, 8.6, 10.9, 11.1, 33]) {
                g.fillStyle = "#be9858";
                g.fillRect(x * s, -17, 0.075, 34);
            }
            for (const z of [-15.6, -6, 6, 9.6, 16]) {
                g.fillRect(s * 11, z, 22 * s, 0.07);
                g.fillRect(s * 11, z + 0.14, 22 * s, 0.025);
            }
        }
        g.save();
        g.translate(0, -3.4);
        for (const [r, d, c] of [
            [7.8, 0.07, "#dcb574"],
            [7.55, 0.29, "#dcb574"],
            [7.2, 0.17, "#e6dcc2"],
            [6.8, 0.05, "#e9ca8b"],
            [5, 0.17, "#dcb574"],
            [4.7, 0.05, "#fdd597"],
        ])
            ring(g, r, c, d);
        for (let i = 0; i < 96; i++) {
            g.rotate(TAU / 96);
            g.fillStyle = "#e2be7f";
            g.fillRect(-0.03, 6.95, 0.06, 0.22);
            if (i % 6) continue;
            for (const s of WINGS) {
                g.beginPath();
                g.moveTo(0, 1);
                g.lineTo(0.83 * s, 3.5);
                g.lineTo(0, i % 12 ? 5.7 : 6.75);
                g.fillStyle = s === 1 ? "#916939" : "#ecc889";
                g.fill();
            }
        }
        g.restore();
        // Bake soft contact shadows and reflected lamplight into the stone.
        function pool(x, z, rx, rz, c) {
            g.save();
            g.translate(x, z);
            g.scale(rx, rz);
            const p = g.createRadialGradient(0, 0, 0, 0, 0, 1);
            p.addColorStop(0, c);
            p.addColorStop(0.5, c);
            p.addColorStop(1, "rgba(0,0,0,0)");
            g.fillStyle = p;
            g.fillRect(-1, -1, 2, 2);
            g.restore();
        }
        for (const s of WINGS) {
            for (const z of AISLES) pool(9.6 * s, z, 2, 2, "rgba(0,0,0,.55)");
            for (const x of [18.5, 25.5]) pool(s * x, 1, 2.85, 1.1, "rgba(0,0,0,.7)");
            for (const x of [16, 23, 30])
                for (const a of WINGS) {
                    pool(s * x, 14 * a, 4, 2.15, "rgba(0,0,0,.6)");
                    pool(s * x, 11.65 * a, 1.85, 1.4, "rgba(0,0,0,.46)");
                }
        }
        for (const [x, z] of PALMS) pool(x, z, 1.45, 1.4, "rgba(0,0,0,.58)");
        pool(0, -7, 5, 1.6, "rgba(0,0,0,.72)");
        pool(0, 9.6, 5.5, 4.5, "rgba(0,0,0,.63)");
        pool(0, -3.4, 5, 5, "rgba(0,0,0,.65)");
    });
}

// A short, blurred reflection on top of the inlaid floor. Only the architecture
// and fixtures are mirrored. Street traffic and actors stay out of the extra pass.
export function polishedFloor(root, scene) {
    const layer = 7;
    const mirror = new Reflector(new THREE.PlaneGeometry(69, 33), {
        textureWidth: 512,
        textureHeight: 288,
        multisample: 0,
        shader: {
            ...Reflector.ReflectorShader,
            fragmentShader: `
            uniform sampler2D tDiffuse;
            varying vec4 vUv;
            void main() {
                vec2 uv = vUv.xy / vUv.w;
                vec2 d = vec2(0., .0038);
                vec3 gloss = texture2D(tDiffuse, uv).rgb * .4;
                gloss += .21 * (texture2D(tDiffuse,uv+d).rgb + texture2D(tDiffuse,uv-d).rgb);
                gloss += .09 * (texture2D(tDiffuse,uv+3.*d).rgb + texture2D(tDiffuse,uv-3.*d).rgb);
                gl_FragColor = vec4(min(gloss,vec3(2.0)),.17);
            }`,
        },
    });
    mirror.camera.layers.set(layer);
    root.traverse((o) => {
        if (o.isMesh) o.layers.enable(layer);
    });
    scene.traverse((o) => {
        if (o.isLight) o.layers.enable(layer);
    });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.y = 0.033;
    mirror.material.transparent = true;
    mirror.material.depthWrite = false;
    mirror.userData.noShadow = true;
    mirror.name = "Belmont · marble reflections";
    const render = mirror.onBeforeRender;
    mirror.onBeforeRender = function (renderer, scene, camera) {
        if (!scene.overrideMaterial && !renderer.xr.isPresenting) render(renderer, scene, camera);
    };
    root.add(mirror);
    return mirror;
}
