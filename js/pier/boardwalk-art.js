import * as THREE from "three";
import { artwork } from "../openworld/belmont-art.js";

export function star(g, x, y, r, c, n = 5) {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 2 * n; i++) {
        const a = (Math.PI * i) / n,
            k = (i % 2 ? 0.42 : 1) * r;
        g.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k);
    }
    g.fill();
}
function signMap(map, brightness = 1.3) {
    return new THREE.MeshBasicMaterial({ map, color: new THREE.Color().setScalar(brightness) });
}
export function sign(text, sub, bg = "#153644", ink = "#ffde97") {
    return signMap(
        artwork(1280, 288, (g, w, h) => {
            g.fillStyle = bg;
            g.fillRect(0, 0, w, h);
            g.strokeStyle = ink;
            g.lineWidth = 4;
            g.strokeRect(10, 10, w - 20, h - 20);
            g.fillStyle = ink;
            g.textAlign = "center";
            g.font = "122px Anton, Impact, sans-serif";
            g.fillText(text, w / 2, sub ? 153 : 190, w - 214);
            if (sub) {
                g.font = 'bold 48px "Barlow Condensed",sans-serif';
                g.fillText(sub, w / 2, 234, w - 110);
            }
            for (const s of [-1, 1]) star(g, w / 2 + s * 561, 129, 39, ink);
        }),
    );
}
export function gateway() {
    const map = artwork(2048, 434, (g, w, h) => {
        g.fillStyle = "#071e35";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 3; i++) {
            g.strokeStyle = ["#e54237", "#efae4a", "#56e8df"][i];
            g.lineWidth = i ? 5 : 11;
            g.strokeRect(6 + i * 15, 6 + i * 15, w - 12 - 30 * i, h - 12 - 30 * i);
        }
        g.textAlign = "center";
        g.font = "260px Anton, Impact, sans-serif";
        g.fillStyle = "#852447";
        g.fillText("C O M E T   P I E R", w / 2 + 6, 337, w - 444);
        g.shadowColor = "#ff400a";
        g.shadowBlur = 32;
        g.strokeStyle = "#fe5a2e";
        g.lineWidth = 11;
        g.strokeText("C O M E T   P I E R", w / 2, 320, w - 444);
        g.fillStyle = "#fff1b2";
        g.fillText("C O M E T   P I E R", w / 2, 320, w - 444);
        for (const s of [-1, 1]) {
            star(g, w / 2 + 858 * s, 211, 96, "#ff6436");
            star(g, w / 2 + 858 * s, 211, 67, "#ffe279");
        }
    });
    return signMap(map, 1.75);
}
export function boards() {
    const map = artwork(1024, 1024, (g, w, h, rand) => {
        g.fillStyle = "#281923";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 32; i++) {
            const y = i * 32;
            g.fillStyle = ["#996445", "#8e5a46", "#a87553", "#966a53", "#946249", "#a47956"][Math.floor(rand() * 6)];
            g.fillRect(0, y, 1024, 30);
            for (let n = 0; n < 72; n++) {
                g.fillStyle = rand() < 0.42 ? "#ffd29120" : "#40212d23";
                g.fillRect(rand() * 1024, y + rand() * 29, rand() * 230, rand() * 1.5);
            }
            for (let x = (i % 4) * 128; x < 1024; x += 512) {
                g.fillStyle = "#2a1c28";
                g.fillRect(x, y, 2, 32);
                for (const dy of [6, 23]) for (const dx of [-6, 7]) g.fillRect(x + dx, y + dy, 3, 3);
            }
        }
    });
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(12, 12);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.48, metalness: 0.09 });
}
export function stamp() {
    const map = artwork(1024, 1024, (g) => {
        g.translate(512, 512);
        g.fillStyle = "#113c47";
        g.beginPath();
        g.arc(0, 0, 510, 0, Math.PI * 2);
        g.fill();
        for (const r of [490, 466, 357, 340]) {
            g.beginPath();
            g.arc(0, 0, r, 0, Math.PI * 2);
            g.strokeStyle = "#ffdb94";
            g.lineWidth = 9;
            g.stroke();
        }
        for (let i = 0; i < 36; i++) {
            star(g, 0, -412, i % 3 ? 18 : 40, i % 3 ? "#fff1bd" : "#ff7b55");
            g.rotate(Math.PI / 18);
        }
        star(g, 0, 0, 335, "#ec4b37", 9);
        star(g, 0, 0, 227, "#ffdf89", 9);
        star(g, 0, 0, 134, "#173945", 9);
        g.fillStyle = "#ffdd9b";
        g.textAlign = "center";
        g.font = "94px Anton";
        g.fillText("47", 0, 35);
    });
    return new THREE.MeshStandardMaterial({
        map,
        transparent: true,
        alphaTest: 0.45,
        roughness: 0.35,
        emissiveMap: map,
        emissive: 0x544543,
    });
}
export function glowMap() {
    return artwork(128, 128, (g) => {
        const l = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        for (const [r, c] of [
            [0, "#ffffffff"],
            [0.18, "#ffffff99"],
            [0.48, "#ffffff33"],
            [1, "#ffffff00"],
        ])
            l.addColorStop(r, c);
        g.fillStyle = l;
        g.fillRect(0, 0, 128, 128);
    });
}
