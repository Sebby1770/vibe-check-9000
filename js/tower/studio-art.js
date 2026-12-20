import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";

// One sheet for the station's reverse-painted glass, instrument faces and the
// night panorama behind the blinds. Each panel is cut out by its UV rectangle.
export function stationArt() {
    const W = 2048,
        H = 1536;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    const ink = "#0b2031",
        cream = "#ffe4a3",
        red = "#f45237",
        teal = "#44c1bc",
        gold = "#d4944a";
    const rect = (x, y, w, h, col) => {
        g.fillStyle = col;
        g.fillRect(x, y, w, h);
    };
    const words = (text, x, y, w, font, col) => {
        g.fillStyle = col;
        g.font = font;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(text, x, y, w);
    };
    const line = (x, y, X, Y, col, width = 2) => {
        g.strokeStyle = col;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X, Y);
        g.stroke();
    };
    function star(x, y, r, col) {
        g.fillStyle = col;
        g.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = (Math.PI * i) / 4,
                s = i % 2 ? r * 0.21 : r;
            g.lineTo(x + Math.sin(a) * s, y + Math.cos(a) * s);
        }
        g.fill();
    }
    const cells = {};
    function cell(id, x, y, w, h, color, draw) {
        g.save();
        g.translate(x, y);
        g.beginPath();
        g.rect(0, 0, w, h);
        g.clip();
        rect(0, 0, w, h, color);
        draw(w, h);
        g.restore();
        const p = new THREE.PlaneGeometry(1, 1),
            uv = p.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
            uv.setXY(i, (x + 2 + uv.getX(i) * (w - 4)) / W, 1 - (y + 2 + (1 - uv.getY(i)) * (h - 4)) / H);
        }
        cells[id] = p;
    }
    cell("station", 0, 0, W, 384, "#092e35", (w, h) => {
        for (const n of [11, 22]) {
            g.strokeStyle = n === 11 ? gold : teal;
            g.lineWidth = n === 11 ? 6 : 2;
            g.strokeRect(n, n, w - 2 * n, h - 2 * n);
        }
        for (let i = 0; i < 3; i++)
            for (const side of [-1, 1]) {
                g.strokeStyle = i % 2 ? teal : cream;
                g.lineWidth = 10;
                g.beginPath();
                g.arc(1024, 176, 122 + i * 36, (side < 0 ? Math.PI : 0) - 0.69, (side < 0 ? Math.PI : 0) + 0.69);
                g.stroke();
            }
        g.fillStyle = cream;
        g.beginPath();
        g.roundRect(976, 69, 96, 163, 45);
        g.fill();
        for (let i = 0; i < 6; i++) for (const x of [971, 1038]) rect(x, 106 + i * 17, 40, 9, ink);
        g.strokeStyle = cream;
        g.lineWidth = 12;
        g.beginPath();
        g.arc(1024, 184, 75, 0, Math.PI);
        g.stroke();
        rect(1018, 258, 12, 42, cream);
        rect(971, 297, 106, 11, cream);
        for (const [x, title, sub] of [
            [449, "WBLM", "B E L M O N T   P L A Z A"],
            [1599, "900 AM", "M I D T O W N   •   N Y"],
        ]) {
            words(title, x + 6, 168, 647, "bold 197px Georgia", red);
            words(title, x, 161, 647, "bold 197px Georgia", "#fff2ce");
            words(sub, x, 295, 590, "bold 38px Arial", teal);
            for (const i of [-1, 1]) star(x + i * 322, 293, 26, cream);
        }
    });
    const labels = [
        "ON AIR",
        "STUDIO A",
        "RECORD LIBRARY",
        "WRITERS’ LOUNGE",
        "CONTROL ROOM",
        "TRANSCRIPTIONS",
        "MIDNIGHT JAZZ",
        "BELMONT PLAZA",
    ];
    labels.forEach((s, i) =>
        cell(s, (i % 4) * 512, 384 + 128 * Math.floor(i / 4), 512, 128, i === 0 ? "#e20c20" : i % 2 ? ink : "#184644", () => {
            g.strokeStyle = i ? gold : "#ffbb86";
            g.lineWidth = 5;
            g.strokeRect(7, 7, 498, 114);
            words(s, 256, 68, 440, i ? "bold 64px Georgia" : "bold 94px Arial", i ? cream : "#fff5c7");
        }),
    );
    cell("meter", 0, 640, 512, 256, "#ffda84", () => {
        for (let i = -20; i <= 20; i++) {
            const a = 0.032 * i,
                r = i % 5 ? 271 : 250;
            line(
                256 + Math.sin(a) * r,
                352 - Math.cos(a) * r,
                256 + Math.sin(a) * 297,
                352 - Math.cos(a) * 297,
                i > 8 ? red : ink,
                i % 5 ? 3 : 6,
            );
        }
        words("VU", 256, 184, 150, "bold 51px Georgia", ink);
        words("− 20", 63, 172, 72, "bold 25px Arial", ink);
        words("+ 3", 449, 172, 70, "bold 25px Arial", red);
    });
    cell("dial", 512, 640, 1024, 256, "#112532", () => {
        for (let i = 0; i < 120; i++) {
            const x = 38 + i * 8;
            rect(x, 88, 2, i % 10 ? (i % 5 ? 38 : 59) : 76, cream);
            if (i % 10 === 0) words(String(540 + i * 9), x, 49, 72, "bold 28px Arial", cream);
        }
        rect(0, 169, 1024, 4, gold);
        rect(356, 19, 9, 166, red);
        words("B E L M O N T    •    S U P E R H E T E R O D Y N E", 512, 216, 765, "bold 24px Arial", teal);
    });
    cell("clock", 1536, 640, 256, 256, "#ffedc2", () => {
        for (let i = 0; i < 60; i++) {
            const a = (Math.PI * i) / 30,
                r = i % 5 ? 113 : 97;
            line(
                128 + r * Math.sin(a),
                128 + r * Math.cos(a),
                128 + 123 * Math.sin(a),
                128 + 123 * Math.cos(a),
                ink,
                i % 5 ? 2 : 7,
            );
        }
        words("WBLM", 128, 82, 99, "bold 21px Georgia", ink);
    });
    cell("city", 0, 896, W, 640, ink, (w, h) => {
        let seed = 71241;
        const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#1b3263");
        sky.addColorStop(0.66, "#af5962");
        sky.addColorStop(1, "#f09c61");
        rect(0, 0, w, h, sky);
        for (let i = 0; i < 130; i++) star(random() * w, random() * 300, random() * 4 + 1, cream);
        g.fillStyle = "#ffe5ad";
        g.beginPath();
        g.arc(1465, 143, 58, 0, Math.PI * 2);
        g.fill();
        for (let k = 0; k < 3; k++) {
            for (let x = -30; x < w;) {
                const width = 42 + Math.round(random() * 63),
                    top = Math.round(120 + 98 * k + random() * 240);
                const col = ["#484364", "#293055", "#102237"][k];
                rect(x, top, width, h, col);
                if (random() < 0.34) {
                    rect(x + width * 0.17, top - 28, width * 0.66, 30, col);
                    rect(x + width * 0.47, top - 96, 3, 74, col);
                    rect(x + width * 0.47, top - 96, 4, 4, red);
                }
                for (let i = x + 8; i < x + width - 9; i += 12)
                    for (let j = top + 10; j < h; j += 19)
                        if (random() > 0.57) rect(i, j, 6, 9, random() < 0.4 ? "#e3b66b" : "#ffdb92");
                x += width + Math.floor(random() * 8);
            }
        }
    });
    const map = new THREE.CanvasTexture(c);
    map.name = "WBLM • stationery and skyline";
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const material = new THREE.MeshBasicMaterial({ map });
    const batch = boxBatch();
    return {
        panel: (id, x, y, z, w, h, ry = 0, rx = 0) => batch.geo(material, cells[id], x, y, z, w, h, 1, ry, rx),
        flush: (root) => batch.flush(root),
    };
}
