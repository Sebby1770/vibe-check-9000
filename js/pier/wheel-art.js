// Sky Queen • hand-painted vitreous enamel panels in three interchangeable surrounds.
import * as THREE from "three";
import { artwork } from "../openworld/belmont-art.js";

const FULL = 2 * Math.PI;
const ink = "#081a2a",
    ivory = "#fff3bd",
    warm = "#ffa343",
    rose = "#f53142",
    mint = "#7ffff2";

function star(g, x, y, size, c) {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
        const a = (i * FULL) / 16;
        const r = size * (i % 2 ? 0.14 : i % 4 ? 0.48 : 1);
        g.lineTo(x + r * Math.sin(a), y + r * Math.cos(a));
    }
    g.fill();
}
function disc(g, x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, FULL);
    g.fill();
}
function line(g, text, x, y, font, max, color) {
    g.fillStyle = color;
    g.font = font;
    g.textAlign = "center";
    g.fillText(text, x, y, max);
}
function panel(w, h, draw) {
    const map = artwork(w, h, draw);
    return new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.55, 1.44, 1.3) });
}

export function marquee() {
    return panel(2048, 352, (g, w, h, rand) => {
        const bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#0b3347");
        bg.addColorStop(0.68, ink);
        bg.addColorStop(1, "#142f40");
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 132; i++) star(g, rand() * w, rand() * h, rand() * 10 + 2, "#d8975e");
        for (const [margin, color] of [
            [6, warm],
            [17, "#97653a"],
        ]) {
            g.lineWidth = 3;
            g.strokeStyle = color;
            g.strokeRect(margin, margin, w - margin * 2, h - margin * 2);
        }
        for (const s of [-1, 1]) {
            const x = w / 2 + s * 914;
            star(g, x, 146, 82, warm);
            star(g, x, 146, 67, ivory);
            for (let i = 0; i < 3; i++) {
                g.fillStyle = i === 1 ? mint : "#3f9690";
                g.fillRect(x - s * (i === 1 ? 21 : 42), 279 + i * 9, -s * (i === 1 ? 417 : 367), 3);
            }
        }
        g.shadowColor = rose;
        g.shadowBlur = 30;
        g.font = "215px Limelight, Georgia, serif";
        g.lineJoin = "round";
        g.lineWidth = 15;
        g.strokeStyle = rose;
        g.textAlign = "center";
        g.strokeText("SKY QUEEN", w / 2, 227, 1604);
        g.shadowBlur = 4;
        g.lineWidth = 4;
        g.strokeStyle = warm;
        g.strokeText("SKY QUEEN", w / 2, 227, 1604);
        g.fillStyle = ivory;
        g.fillText("SKY QUEEN", w / 2, 227, 1604);
        g.shadowBlur = 0;
        line(g, "T H E    G I A N T    W H E E L", w / 2, 309, "bold 51px Georgia", 875, mint);
    });
}

// Fixed hub crest with fluted points, red cabochons and a field of glass stars.
export function crown() {
    return panel(640, 640, (g, w, h) => {
        g.translate(w / 2, h / 2);
        for (const [r, c] of [
            [320, ink],
            [311, ivory],
            [305, rose],
            [291, ink],
            [282, mint],
            [279, "#124053"],
        ])
            disc(g, 0, 0, r, c);
        for (let i = 0; i < 40; i++) {
            g.rotate(FULL / 40);
            g.fillStyle = i % 2 ? "#114155" : "#0c3247";
            g.beginPath();
            g.moveTo(0, 0);
            g.arc(0, 0, 276, 0, FULL / 40 + 0.01);
            g.fill();
        }
        for (let i = 0; i < 20; i++) {
            g.rotate(FULL / 20);
            star(g, 0, -244, i % 2 ? 24 : 36, ivory);
        }
        g.shadowBlur = 30;
        g.shadowColor = warm;
        g.fillStyle = ivory;
        g.beginPath();
        for (const [x, y] of [
            [-178, -73],
            [-79, -3],
            [0, -154],
            [79, -3],
            [178, -73],
            [127, 82],
            [-127, 82],
        ])
            g.lineTo(x, y);
        g.closePath();
        g.fill();
        g.shadowBlur = 0;
        for (const s of [-1, 1]) {
            disc(g, s * 178, -83, 16, warm);
            star(g, s * 85, 33, 24, rose);
        }
        g.fillStyle = warm;
        g.fillRect(-124, 94, 248, 21);
        disc(g, 0, -156, 21, ivory);
        disc(g, 0, -156, 13, rose);
        g.fillStyle = rose;
        g.beginPath();
        g.moveTo(0, -65);
        g.lineTo(35, 8);
        g.lineTo(0, 67);
        g.lineTo(-35, 8);
        g.fill();
        star(g, 0, 6, 31, ivory);
        for (let i = -3; i <= 3; i++) disc(g, i * 30, 104, 6, ivory);
        star(g, 0, 167, 31, mint);
        for (const s of [-1, 1]) star(g, s * 55, 154, 15, ivory);
    });
}

export function strip(text, color = ivory, bg = ink) {
    return panel(768, 112, (g, w, h) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = color;
        g.lineWidth = 2;
        g.strokeRect(5, 5, w - 10, h - 10);
        star(g, 54, 56, 33, color);
        star(g, 714, 56, 33, color);
        line(g, text, w / 2, 81, "bold 72px Georgia", 560, color);
    });
}
