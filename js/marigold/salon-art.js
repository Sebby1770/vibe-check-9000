import * as THREE from "three";

// All the graphics in the salon are drawn at boarding time, including the
// Marigold's own gala broadside. Keep the grain and starfield reproducible.
function print(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    let seed = 1948;
    draw(c.getContext("2d"), w, h, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
}
const tau = 2 * Math.PI;
function poly(g, color, ...pts) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
    g.fill();
}
function disk(g, x, y, r, color) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fillStyle = color;
    g.fill();
}
function lettering(g, str, size, y, col, w, font = "Georgia") {
    g.textAlign = "center";
    g.font = `bold ${size}px ${font}`;
    g.fillStyle = col;
    g.fillText(str, 0, y, w);
}
function rose(g, r, n) {
    for (let i = 0; i < n; i++) {
        const k = i % 2 ? 0.58 : 1;
        poly(g, "#ffea98", 0, 0, -r * 0.073, -r * 0.14, 0, -r * k);
        poly(g, "#b67a35", 0, 0, r * 0.073, -r * 0.14, 0, -r * k);
        g.rotate(tau / n);
    }
}
function broadside() {
    return print(768, 1152, (g, w, h) => {
        const sky = g.createLinearGradient(0, 0, 0, 820);
        sky.addColorStop(0, "#00192c");
        sky.addColorStop(0.68, "#0a6670");
        sky.addColorStop(1, "#ffe392");
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);
        g.translate(w / 2, 0);
        const pale = "#fff0b6",
            gold = "#f5b757",
            red = "#da4933",
            ink = "#0b1a32";
        for (let i = 0; i < 18; i++) {
            const y = i * 48 + 120;
            poly(g, "#fff8ad30", 0, 405, -384, y - 15, -384, y + 5);
            poly(g, "#fff8ad30", 0, 405, 384, y - 15, 384, y + 5);
        }
        g.save();
        g.translate(0, 407);
        disk(g, 0, 0, 168, ink);
        disk(g, 0, 0, 159, gold);
        disk(g, 0, 0, 149, "#ab3627");
        rose(g, 235, 16);
        disk(g, 0, 0, 18, pale);
        g.restore();
        // The prow cuts through the river, with four tiers of dining-room windows.
        poly(g, red, -26, 615, -36, 511, 82, 536, 88, 632, 135, 632, 125, 550, 189, 564, 207, 665);
        poly(g, ink, -36, 511, 82, 536, 84, 558, -34, 535);
        poly(g, ink, 125, 550, 189, 564, 193, 578, 129, 564);
        for (let i = 0; i < 4; i++) {
            const x = -108 - i * 37,
                y = 544 + i * 32;
            poly(g, pale, x, y, 285, 679 + i * 19, 286, 709 + i * 24, x, y + 47);
            for (let j = 0; j < 19; j++)
                disk(g, x + 10 + j * 19, y + 14 + ((679 + i * 19 - y) * (10 + j * 19)) / (285 - x), 4, ink);
        }
        poly(g, ink, -314, 591, 305, 749, 272, 824, -126, 892);
        poly(g, "#b93126", -314, 591, -125, 797, 272, 806, 250, 846, -144, 911);
        for (let k = 0; k < 16; k++) disk(g, -184 + k * 28, 661 + k * 7, 4, gold);
        for (let i = 0; i < 4; i++) {
            const y = 780 + i * 33;
            poly(
                g,
                i % 2 ? ink : "#109096",
                -384,
                y - 70,
                -194,
                y - 13,
                -41,
                y + 34,
                265,
                y - 48,
                384,
                y - 80,
                384,
                1152,
                -384,
                1152,
            );
        }
        lettering(g, "S  •  S     M A R I G O L D", 53, 110, pale, 641);
        lettering(g, "N O R T H    R I V E R     •     P I E R   4 7", 21, 161, gold, 610);
        lettering(g, "MIDNIGHT GALA", 85, 1010, pale, 646);
        lettering(g, "F R I D A Y    •    N O V   1 2    •    1 9 5 4", 25, 1075, gold, 632);
        for (const m of [15, 27]) {
            g.lineWidth = m === 15 ? 6 : 2;
            g.strokeStyle = gold;
            g.strokeRect(-w / 2 + m, m, w - 2 * m, h - 2 * m);
        }
    });
}
function parquet(low, shadows) {
    const k = low ? 48 : 96;
    return print(20 * k, 28 * k, (g, w, h, rnd) => {
        g.translate(w * 0.5, h * 0.5);
        // Alternate diagonals in every strip of oak.
        g.fillStyle = "#230b0c";
        g.fillRect(-w / 2, -h / 2, w, h);
        g.save();
        g.scale(k, k);
        g.translate(-0.55, 0.45);
        for (let x = -11; x <= 10; x++) {
            const side = Math.abs(x) % 2 ? 1 : -1;
            for (let n = -56; n < 56; n++) {
                const y = 0.29 * n;
                const light = 26 + Math.floor(12 * rnd());
                poly(
                    g,
                    `hsl(${18 + 7 * rnd()} 53% ${light}%)`,
                    x,
                    y,
                    x + 0.99,
                    y + side * 0.66,
                    x + 0.99,
                    y + side * 0.66 + 0.28,
                    x,
                    y + 0.28,
                );
                for (let i = 0; i < 8; i++) {
                    const a = y + 0.25 * rnd();
                    poly(
                        g,
                        rnd() > 0.55 ? "#ffe59510" : "#08061a22",
                        x,
                        a,
                        x + 0.99,
                        a + 0.66 * side,
                        x + 0.99,
                        a + 0.016 + 0.66 * side,
                    );
                }
            }
        }
        g.restore();
        g.scale(k, k);
        for (const [v, c] of [
            [0.8, "#29121a"],
            [0.58, "#ca893a"],
            [0.53, "#25121c"],
            [0.25, "#e8bb68"],
            [0.21, "#64221c"],
        ]) {
            g.lineWidth = v;
            g.strokeStyle = c;
            g.strokeRect(-7, -10, 14, 20);
        }
        for (const [r, c] of [
            [4.38, "#321623"],
            [4.24, "#cc975a"],
            [4.2, "#461f21"],
            [4.06, "#dbb567"],
            [4.01, "#152739"],
            [3.67, "#d49948"],
            [3.6, "#6d3925"],
            [3.25, "#1c3140"],
            [2.45, "#cb864b"],
            [2.37, "#86372a"],
        ])
            disk(g, 0, 0, r, c);
        for (let i = 0; i < 96; i++) {
            g.fillStyle = i % 4 ? "#bca677" : "#ffcf67";
            g.fillRect(-0.012, 3.72, 0.024, i % 4 ? 0.1 : 0.24);
            g.rotate(tau / 96);
        }
        g.save();
        for (let i = 0; i < 32; i++) {
            poly(g, "#fff6c341", 0, 0, -0.28, -3.23, 0, -3.23);
            g.rotate(tau / 32);
        }
        g.restore();
        rose(g, 3.85, 16);
        disk(g, 0, 0, 0.46, "#54251c");
        disk(g, 0, 0, 0.38, "#e4ac4e");
        disk(g, 0, 0, 0.29, "#54251c");
        rose(g, 0.32, 8);
        const wash = g.createRadialGradient(0, 0, 1, 0, 0, 11);
        wash.addColorStop(0, "#ffbf6b0f");
        wash.addColorStop(1, "#12051bbd");
        g.fillStyle = wash;
        g.fillRect(-10, -14, 20, 28);
        for (const [x, z, rx, rz] of shadows) {
            g.save();
            g.translate(x, z);
            g.scale(rx, rz);
            const s = g.createRadialGradient(0, 0, 0.38, 0, 0, 1);
            s.addColorStop(0, "#100614de");
            s.addColorStop(1, "#0d060f00");
            disk(g, 0, 0, 1, s);
            g.restore();
        }
    });
}

export function salonArt(low) {
    return {
        poster: broadside(),
        floor: (shadows) => parquet(low, shadows),
        name: print(1408, 208, (g, w, h) => {
            g.translate(w / 2, 0);
            g.fillStyle = "#221621";
            g.fillRect(-w / 2, 0, w, h);
            lettering(g, "M A R I G O L D", 145, 155, "#ffde87", 1280);
        }),
        zodiac: print(768, 768, (g, w, h, rnd) => {
            g.translate(384, 384);
            const blue = g.createRadialGradient(0, 0, 0, 0, 0, 392);
            blue.addColorStop(0, "#147997");
            blue.addColorStop(0.8, "#183966");
            blue.addColorStop(1, "#111e31");
            disk(g, 0, 0, 420, blue);
            rose(g, 348, 24);
            for (let i = 0; i < 900; i++) disk(g, (rnd() - 0.5) * 768, (rnd() - 0.5) * 768, rnd() * 1.7, "#fbe8be");
            for (let i = 0; i < 48; i++) {
                poly(g, "#edbc6a", 0, -380, -7, -367, 0, -351, 7, -367);
                g.rotate(tau / 48);
            }
        }),
        lamp: print(128, 128, (g, w, h) => {
            const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
            r.addColorStop(0, "#ffe4a6cb");
            r.addColorStop(0.24, "#ffad5e4a");
            r.addColorStop(1, "#ff841500");
            g.fillStyle = r;
            g.fillRect(0, 0, w, h);
        }),
    };
}
