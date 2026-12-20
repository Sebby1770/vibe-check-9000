// Lucky Lanes • sign painting and the mirror image in the varnish.
import * as THREE from "three";
import { artwork } from "../openworld/belmont-art.js";

const TAU = Math.PI * 2;

function star(g, x, y, r, color) {
    g.beginPath();
    for (let i = 0; i < 16; i++) {
        const angle = (TAU * i) / 16;
        const k = r * (i % 2 ? 0.09 : i % 4 ? 0.48 : 1);
        g.lineTo(x + Math.cos(angle) * k, y + Math.sin(angle) * k);
    }
    g.fillStyle = color;
    g.fill();
}

export function mural(low) {
    // 13 x 3 m bays, from pin deck to ceiling. All dimensions below in cm.
    return artwork(low ? 1950 : 3900, low ? 325 : 650, (g, w, h, random) => {
        g.scale(w / 3900, h / 650);
        const dusk = g.createLinearGradient(0, 0, 0, 650);
        dusk.addColorStop(0, "#08192f");
        dusk.addColorStop(0.59, "#164157");
        dusk.addColorStop(0.68, "#0c212b");
        dusk.addColorStop(1, "#130c22");
        g.fillStyle = dusk;
        g.fillRect(0, 0, 3900, 650);
        g.translate(1950, 0);
        for (let i = 0; i < 280; i++) star(g, random() * 3900 - 1950, random() * 418, 3 + random() * 13, "#fbdfab");
        g.textAlign = "center";
        for (const s of [-1, 1]) {
            g.save();
            g.scale(s, 1);
            for (let k = 0; k < 3; k++) {
                g.fillStyle = ["#fb675e", "#ffc463", "#5be7d0"][k];
                g.beginPath();
                g.moveTo(547, 208 + k * 35);
                g.bezierCurveTo(1300, 478 + k * 38, 1480, 28 + k * 40, 2020, 96 + k * 32);
                g.bezierCurveTo(1410, 83 + k * 40, 1180, 497 + k * 34, 547, 216 + k * 35);
                g.fill();
            }
            star(g, 795, 191, 132, "#ff795a");
            star(g, 795, 191, 91, "#fff0af");
            star(g, 1600, 352, 58, "#ffc854");
            for (const i of [-1, 1, 0]) {
                g.save();
                g.translate(1260 + i * 85, 355);
                g.rotate(0.26 + i * 0.28);
                g.fillStyle = i ? "#8dded0" : "#fff5ce";
                g.strokeStyle = "#123849";
                g.lineWidth = 7;
                const path = new Path2D(
                    "M-35 0 C-95 -80 -14 -122 -19 -202 C-20 -229 -53 -283 0 -284 C53 -283 20 -229 19 -202 C14 -122 95 -80 35 0 Z",
                );
                g.stroke(path);
                g.fill(path);
                g.fillStyle = "#bc3140";
                for (const y of [-196, -172]) g.fillRect(-22, y, 44, 13);
                g.restore();
            }
            g.fillStyle = "#fb6246";
            g.beginPath();
            g.arc(1162, 296, 98, 0, TAU);
            g.fill();
            g.fillStyle = "#0d253d";
            for (const [x, y] of [
                [1131, 264],
                [1161, 240],
                [1174, 287],
            ]) {
                g.beginPath();
                g.arc(x, y, 10, 0, TAU);
                g.fill();
            }
            g.restore();
        }
        g.save();
        g.translate(0, 208);
        g.rotate(-0.043);
        g.fillStyle = "#120f21";
        g.beginPath();
        g.roundRect(-655, -137, 1310, 274, 135);
        g.fill();
        g.lineWidth = 8;
        g.shadowBlur = 24;
        g.shadowColor = g.strokeStyle = "#31ffd6";
        g.stroke();
        g.stroke();
        g.font = "italic 900 174px Georgia, serif";
        g.shadowColor = "#fe2141";
        g.strokeStyle = "#fe3051";
        g.fillStyle = "#fff0c5";
        g.lineWidth = 11;
        for (let i = 0; i < 3; i++) g.strokeText("LUCKY LANES", 0, 60, 1120);
        g.fillText("LUCKY LANES", 0, 60, 1120);
        g.restore();
        g.fillStyle = "#ffbf6c";
        g.fillRect(-1950, 418, 3900, 7);
        g.fillStyle = "#66fcef";
        g.fillRect(-1950, 436, 3900, 4);
        for (let i = -6; i <= 6; i++) {
            const x = i * 300;
            g.fillStyle = i ? "#395562" : "#d13e40";
            g.beginPath();
            g.roundRect(x - 137, 460, 274, 93, 15);
            g.fill();
            g.fillStyle = "#fff6c2";
            g.font = "bold 87px Arial";
            g.fillText(String(i + 7).padStart(2, "0"), x, 537);
            for (const s of [-1, 1]) star(g, x + 94 * s, 506, 21, "#ffdc91");
            g.fillStyle = "#120f18";
            g.fillRect(x - 142, 566, 284, 84);
        }
    });
}

export function maple() {
    const map = artwork(512, 2048, (g, w, h, rand) => {
        g.fillStyle = "#70442a";
        g.fillRect(0, 0, w, h);
        for (let n = 0; n < 32; n++) {
            const x = 16 * n;
            for (let y = -rand() * 160; y < h;) {
                const length = 140 + rand() * 270;
                g.fillStyle = "hsl(" + (27 + rand() * 9) + "deg 70% " + (52 + rand() * 15) + "%)";
                g.fillRect(x, y, 15.7, length - 0.55);
                for (let k = 0; k < 22; k++) {
                    g.fillStyle = rand() < 0.5 ? "#71371124" : "#ffeeb728";
                    g.fillRect(x + rand() * 15, y + rand() * length * 0.38, 0.8, length * 0.6);
                }
                y += length;
            }
        }
        g.fillStyle = "#45271a";
        for (let i = -3; i <= 3; i++) {
            const x = 256 + i * 56;
            const y = 1510 + 28 * Math.abs(i);
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x - 11, y + 21);
            g.lineTo(x + 11, y + 21);
            g.fill();
            g.beginPath();
            g.ellipse(x, 1870, 5, 3, 0, 0, TAU);
            g.fill();
        }
        const shade = g.createLinearGradient(0, 0, w, 0);
        for (const [v, color] of [
            [0, "#22001690"],
            [0.09, "#22001600"],
            [0.91, "#22001600"],
            [1, "#22001690"],
        ])
            shade.addColorStop(v, color);
        g.fillStyle = shade;
        g.fillRect(0, 0, w, h);
    });
    return new THREE.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: 0xffd9a3,
        emissiveIntensity: 0.17,
        roughness: 0.28,
    });
}

// Reflect the actual masking-unit artwork in the eye ray. The tube lights in
// the ceiling run the length of each pair of boards. No second scene pass.
export function varnish(map) {
    return new THREE.ShaderMaterial({
        uniforms: { mural: { value: map } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
        varying vec3 eye;
        varying vec3 point;
        void main(){
            eye = (inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
            point = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(point,1.);
        }`,
        fragmentShader: `
        uniform sampler2D mural;
        varying vec3 eye;
        varying vec3 point;
        void main(){
            vec3 ray = normalize(point - eye);
            ray.y = abs(ray.y);
            float l = (point.z + 13.2) / max(.001,-ray.z);
            vec3 hit = point + l * ray;
            vec2 st = vec2(hit.x / 39. + .5, hit.y / 6.5);
            vec3 image = vec3(0.);
            if (ray.z < 0. && st.y < 1. && st.x > 0. && st.x < 1.) {
                image = texture2D(mural, st).rgb * .6;
                image += .2 * (texture2D(mural,st + vec2(0.,.009)).rgb + texture2D(mural, st - vec2(0.,.009)).rgb);
            }
            vec3 lamp = point + (6.07 / max(ray.y,.001)) * ray;
            float dx = abs(mod(lamp.x,3.) - 1.5);
            if (lamp.z > -12. && lamp.z < 5. && abs(lamp.x)<19.)
                image += vec3(.48,.79,.91)*(1. - smoothstep(.05,.36,dx));
            gl_FragColor = vec4(image, .42 * (1. - ray.y));
        }`,
    });
}

export function carpet() {
    const map = artwork(256, 256, (g, w, h, rnd) => {
        g.fillStyle = "#14393e";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 15; i++) {
            const x = 25 + rnd() * 206,
                y = 25 + rnd() * 206;
            star(g, x, y, 8 + rnd() * 17, ["#3e8e89", "#dd9567", "#e25b45"][i % 3]);
            g.beginPath();
            g.ellipse(x, y, 22, 8, i, 0, TAU);
            g.strokeStyle = "#b89f71";
            g.stroke();
        }
        for (let i = 0; i < 4800; i++) {
            g.fillStyle = i % 2 ? "#ffffff20" : "#0000002a";
            g.fillRect(rnd() * w, rnd() * h, 1.9, 1.3);
        }
    });
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(32, 15);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.94 });
}

export function board(title, sub, ink = "#ffe2ac", bg = "#11353c") {
    const map = artwork(1024, 256, (g) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, 1024, 256);
        g.strokeStyle = ink;
        g.lineWidth = 4;
        g.strokeRect(12, 12, 1000, 232);
        g.textAlign = "center";
        g.shadowColor = ink;
        g.shadowBlur = 10;
        g.fillStyle = ink;
        g.font = "italic 900 110px Georgia, serif";
        g.fillText(title, 512, 139, 929);
        g.font = "bold 43px Arial";
        g.fillText(sub, 512, 210, 916);
    });
    return new THREE.MeshBasicMaterial({ map });
}

export function scorecard() {
    const map = artwork(1024, 384, (g) => {
        g.fillStyle = "#0f2e30";
        g.fillRect(0, 0, 1024, 384);
        g.fillStyle = "#ffba76";
        g.font = "bold 52px Georgia";
        g.fillText("FRIDAY NIGHT LEAGUE", 25, 67);
        g.font = "bold 38px Arial";
        g.fillStyle = "#67eedc";
        g.fillText("TEAM", 33, 132);
        for (let i = 0; i < 10; i++) g.fillText(i + 1, 218 + 77 * i, 132);
        g.strokeStyle = "#d7dec7";
        g.lineWidth = 2;
        for (let i = 0; i <= 10; i++) g.strokeRect(199 + 77 * i, 95, 1, 253);
        for (let i = 0; i <= 4; i++) g.strokeRect(20, 151 + 50 * i, 948, 1);
        g.fillStyle = "#ffe4b8";
        ["ACES", "KINGS", "JETS", "STARS"].forEach((team, i) => {
            g.fillText(team, 27, 191 + 50 * i);
            for (let j = 0; j < 7; j++)
                g.fillText(["X", "7/", "8", "9/", "X", "6/", "9"][(j * 3 + i * 5) % 7], 217 + 77 * j, 191 + 50 * i);
        });
    });
    return new THREE.MeshBasicMaterial({ map });
}

// Three screen-printed house specials, each in a different two-ink palette.
export function fountainPoster(index) {
    const [caption, price, background, accent] = [
        ["Cherry Malt", "25¢", "#8c1f36", "#f58c74"],
        ["All Beef", "15¢", "#113347", "#f09345"],
        ["Two Scoops", "20¢", "#06625e", "#72cdb3"],
    ][index];
    const map = artwork(456, 600, (g, w, h) => {
        const cream = "#ffe7b6",
            red = "#cf2f31",
            ink = "#182637";
        g.fillStyle = background;
        g.fillRect(0, 0, w, h);
        g.translate(w / 2, 0);
        function oval(x, y, rx, ry, color) {
            g.beginPath();
            g.ellipse(x, y, rx, ry, 0, 0, TAU);
            g.fillStyle = color;
            g.fill();
        }
        function stripe(x, y, dx, dy, color, width) {
            g.strokeStyle = color;
            g.lineWidth = width;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(dx, dy);
            g.stroke();
        }
        g.lineCap = "round";
        g.textAlign = "center";
        g.fillStyle = cream;
        g.font = "bold 22px Georgia";
        g.fillText("L U C K Y    L A N E S", 0, 55);
        g.font = "bold italic 66px Georgia";
        g.fillText(caption, 0, 131, 392);
        oval(0, 325, 156, 156, accent);
        for (const [x, y, r] of [
            [-159, 210, 30],
            [123, 187, 17],
            [175, 355, 33],
            [-117, 456, 17],
        ])
            star(g, x, y, r, cream);
        g.save();
        g.translate(0, 330);
        g.rotate(index === 1 ? -0.44 : 0.13);
        if (index === 1) {
            stripe(-89, -41, 89, -41, cream, 79);
            stripe(-138, -10, 138, -10, red, 66);
            stripe(-98, 34, 98, 34, "#ffbb56", 85);
            for (let j = -4; j < 4; j++) {
                stripe(j * 26, -20, j * 26 + 13, 0, cream, 10);
                stripe(j * 26 + 13, 0, j * 26 + 26, -20, cream, 10);
                stripe(j * 26, 37, j * 26 + 8, 29, cream, 4);
            }
        } else if (index === 0) {
            stripe(40, -48, 68, -157, cream, 13);
            g.fillStyle = cream;
            g.beginPath();
            g.moveTo(-73, -50);
            g.lineTo(73, -50);
            g.lineTo(44, 105);
            g.lineTo(-44, 105);
            g.fill();
            for (let j = -2; j < 3; j++) stripe(j * 25, -50, j * 14, 99, red, 11);
            oval(0, -55, 77, 24, cream);
            oval(-22, -79, 45, 30, cream);
            oval(23, -82, 36, 35, cream);
            oval(0, -113, 22, 22, red);
            stripe(0, -131, 12, -158, ink, 5);
        } else {
            stripe(50, 1, 104, -126, cream, 12);
            oval(104, -126, 19, 31, cream);
            oval(36, -37, 62, 60, cream);
            oval(-36, -55, 61, 62, "#fe9473");
            oval(-42, -108, 17, 16, red);
            oval(0, 9, 111, 32, ink);
            oval(0, 37, 84, 36, ink);
            stripe(0, 25, 0, 104, ink, 20);
            oval(0, 108, 57, 12, ink);
            stripe(-83, 10, 83, 10, cream, 4);
        }
        g.restore();
        for (const side of [-1, 1]) stripe(82 * side, 532, 179 * side, 532, accent, 4);
        g.fillStyle = cream;
        g.font = "bold 68px Georgia";
        g.fillText(price, 0, 554);
    });
    return new THREE.MeshBasicMaterial({ map });
}
