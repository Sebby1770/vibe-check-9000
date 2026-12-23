import * as THREE from "three";

const TAU = 2 * Math.PI;
const navy = "#0a1d31",
    cream = "#ffe8ae",
    teal = "#137577",
    mint = "#87f5df",
    scarlet = "#e64535",
    amber = "#ffb346",
    wine = "#742036";
const script = "bold italic 81px Georgia, serif",
    display = "74px Limelight, Georgia, serif";

// All the reverse-painted glass, playfields and lithographs share one draw per group.
// Leave a two-pixel inset when cutting out each UV to avoid seams in the mipmaps.
export function arcadeArt(low) {
    const c = document.createElement("canvas"),
        scale = low ? 0.5 : 1;
    c.width = c.height = 2048 * scale;
    const g = c.getContext("2d");
    g.scale(scale, scale);
    g.lineJoin = "round";
    g.lineCap = "round";
    const cells = {};
    const rect = (x, y, w, h, color) => {
        g.fillStyle = color;
        g.fillRect(x, y, w, h);
    };
    const poly = (color, ...p) => {
        g.fillStyle = color;
        g.beginPath();
        for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
        g.closePath();
        g.fill();
    };
    const line = (color, width, ...p) => {
        g.lineWidth = width;
        g.strokeStyle = color;
        g.beginPath();
        for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
        g.stroke();
    };
    function oval(x, y, r, color, b = r) {
        g.fillStyle = color;
        g.beginPath();
        g.ellipse(x, y, r, b, 0, 0, TAU);
        g.fill();
    }
    const text = (s, x, y, w, font, color, edge = "", stroke = 3) => {
        g.font = font;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.save();
        g.translate(x, y);
        g.scale(w / g.measureText(s).width, 1);
        if (edge) {
            g.strokeStyle = edge;
            g.lineWidth = stroke;
            g.strokeText(s, 0, 0);
        }
        g.fillStyle = color;
        g.fillText(s, 0, 0);
        g.restore();
    };
    function glint(x, y, r, color) {
        poly(
            color,
            x - r,
            y,
            x - r * 0.16,
            y - r * 0.18,
            x,
            y - r * 1.42,
            x + r * 0.16,
            y - r * 0.18,
            x + r,
            y,
            x + r * 0.16,
            y + r * 0.18,
            x,
            y + r * 1.42,
            x - r * 0.16,
            y + r * 0.18,
        );
    }
    function ray(x, y, r, n, color) {
        for (let i = 0; i < n; i++) {
            const a = (i * TAU) / n,
                b = a + TAU / (n * 2);
            poly(color, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r);
        }
    }
    function sky(w, h) {
        let seed = 1954;
        const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 48; i++) glint(random() * w, random() * h, 3 + random() * 10, i % 2 ? cream : mint);
    }
    function panel(name, x, y, w, h, color, draw) {
        g.save();
        g.translate(x, y);
        g.beginPath();
        g.rect(0, 0, w, h);
        g.clip();
        rect(0, 0, w, h, color);
        draw(w, h);
        g.restore();
        const geo = new THREE.PlaneGeometry();
        const uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
            uv.setXY(i, (x + 2 + uv.getX(i) * (w - 4)) / 2048, 1 - (y + 2 + (1 - uv.getY(i)) * (h - 4)) / 2048);
        }
        cells[name] = geo;
    }
    const frame = (w, h, d, color, l = 5) => {
        g.strokeStyle = color;
        g.lineWidth = l;
        g.strokeRect(d, d, w - 2 * d, h - 2 * d);
    };
    function rocket(x, y, s) {
        g.save();
        g.translate(x, y);
        g.rotate(0.71);
        g.scale(s, s);
        poly(amber, -33, 101, 3, 288, 33, 101);
        poly(cream, -16, 89, 3, 210, 17, 89);
        for (const j of [-1, 1]) {
            poly(scarlet, 0, 70, 37 * j, 15, 88 * j, 87, 94 * j, 155, 41 * j, 94);
        }
        g.beginPath();
        g.moveTo(0, -184);
        g.quadraticCurveTo(-99, -25, -30, 106);
        g.lineTo(30, 106);
        g.quadraticCurveTo(99, -25, 0, -184);
        g.fillStyle = cream;
        g.fill();
        poly(scarlet, 0, -185, -30, -128, 30, -128);
        for (const [r, c] of [
            [35, navy],
            [26, mint],
            [18, teal],
        ])
            oval(0, -31, r, c);
        oval(-8, -41, 5, cream);
        line(scarlet, 11, 0, 39, 0, 120);
        line(navy, 8, -30, 104, 30, 104);
        g.restore();
    }
    function bear(x, y, s) {
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        for (const i of [-1, 1]) {
            oval(i * 79, -78, 49, amber);
            oval(i * 79, -78, 31, scarlet);
        }
        oval(0, 0, 113, amber, 101);
        oval(0, 37, 69, cream, 48);
        for (const i of [-1, 1]) {
            oval(i * 48, -16, 12, navy, 17);
            oval(i * 48 - 3, -21, 4, cream);
            oval(i * 76, 24, 14, scarlet, 8);
            poly(scarlet, i * 80, 68, 0, 104, i * 80, 143);
        }
        oval(0, 102, 18, wine);
        line(navy, 5, -23, 46, -10, 52, 0, 46, 10, 52, 23, 46);
        line(navy, 5, 0, 31, 0, 46);
        oval(0, 24, 22, navy, 15);
        g.restore();
    }
    panel("marquee", 0, 0, 2048, 320, navy, (w, h) => {
        for (const side of [-1, 1]) {
            const x = 1024 + side * 497;
            for (let i = 10; i > 0; i--)
                text(
                    side < 0 ? "PALACE" : "ARCADE",
                    x,
                    163 + i * 1.7,
                    924,
                    "216px Limelight, Georgia, serif",
                    i > 5 ? wine : scarlet,
                );
            g.save();
            g.shadowColor = side < 0 ? "#ff3e19" : "#00ffa6";
            g.shadowBlur = 20 * scale;
            text(
                side < 0 ? "PALACE" : "ARCADE",
                x,
                154,
                924,
                "216px Limelight, Georgia, serif",
                side < 0 ? "#ffefb7" : "#acfff5",
                navy,
                7,
            );
            g.restore();
        }
        glint(1024, 160, 36, amber);
        for (const y of [32, 288]) for (let i = 0; i < 75; i++) oval(62 + i * 26, y, 5, i % 2 ? mint : cream);
        frame(w, h, 11, amber, 4);
    });
    function gameSign(id, label, x, w, bg, ink, font) {
        panel(id, x, 320, w, 240, bg, () => {
            frame(w, 240, 9, ink);
            frame(w, 240, 17, ink, 1);
            for (const i of [-1, 1]) {
                glint(w / 2 + i * (w / 2 - 49), 120, 21, cream);
                for (const y of [43, 196]) line(ink, 3, 43, y, w - 43, y);
            }
            text(label, w / 2, 128, w - 156, font, navy, navy, 12);
            text(label, w / 2, 113, w - 156, font, ink, navy, 5);
        });
    }
    gameSign("orbit", "ORBIT", 0, 736, "#154f6b", mint, "125px Limelight, Georgia, serif");
    gameSign("roll", "Roll-a-Ball", 736, 736, "#be2a32", cream, "bold italic 111px Georgia, serif");
    gameSign("prizes", "PRIZES", 1472, 576, teal, "#ffcf75", "108px Limelight, Georgia, serif");

    const posterNames = ["space", "plush", "bowl", "fortune"];
    const posterCopy = [
        ["FLY INTO", "Orbit", "P I N B A L L"],
        ["PLAY TO", "Win!", "P R I Z E S"],
        ["TRY YOUR", "Skill", "R O L L - A - B A L L"],
        ["ASK THE", "Moon", "F O R T U N E S"],
    ];
    posterNames.forEach((id, i) => {
        const bg = [navy, wine, teal, navy][i];
        panel(id, i * 512, 560, 512, 640, bg, (w, h) => {
            if (i % 3) ray(256, 315, 500, 24, i === 1 ? "#b63039" : "#269a91");
            else sky(w, h);
            if (i === 0) {
                oval(249, 295, 168, teal);
                oval(249, 295, 152, "#105569");
                rocket(268, 267, 0.95);
            } else if (i === 1) {
                oval(256, 294, 168, teal);
                bear(256, 281, 1.12);
            } else if (i === 2) {
                g.save();
                g.translate(240, 291);
                g.rotate(-0.41);
                for (const [r, c] of [
                    [167, cream],
                    [147, navy],
                    [119, scarlet],
                    [86, cream],
                    [65, navy],
                ])
                    oval(0, 0, r, c, r * 0.84);
                text("50", 0, 2, 75, display, amber);
                g.restore();
                oval(131, 391, 62, navy);
                oval(127, 378, 60, amber);
                oval(111, 361, 24, cream, 14);
            } else {
                oval(257, 295, 153, amber);
                oval(309, 267, 145, navy);
                glint(294, 262, 52, mint);
                glint(380, 148, 23, cream);
                line(navy, 9, 163, 309, 178, 315, 191, 310);
            }
            g.save();
            g.translate(256, 486);
            g.rotate(-0.066);
            poly(scarlet, -234, -47, 234, -47, 213, 1, 234, 51, -234, 51, -213, 1);
            text(posterCopy[i][1], 0, 8, 320, "bold italic 117px Georgia, serif", cream, navy, 7);
            g.restore();
            text(posterCopy[i][0], 256, 77, 328, "bold 42px Georgia", cream, bg, 7);
            text(posterCopy[i][2], 256, 586, 372, "bold 33px Arial", cream, bg, 6);
            frame(w, h, 12, cream, 9);
            frame(w, h, 23, amber, 3);
        });
    });
    panel("playfield", 0, 1200, 512, 848, "#0b3550", (w, h) => {
        sky(w, h);
        ray(255, 374, 326, 19, "#146577");
        for (const sign of [-1, 1]) {
            g.save();
            g.translate(256, 0);
            g.scale(sign, 1);
            poly(wine, 222, 116, 149, 30, 0, 20, 0, 54, 131, 63, 195, 148, 195, 595, 222, 697);
            line(amber, 8, 207, 685, 207, 136, 136, 46, 0, 37);
            poly(cream, 57, 531, 158, 381, 187, 612, 121, 673);
            poly(scarlet, 96, 542, 151, 461, 167, 609, 130, 640);
            for (let k = 0; k < 5; k++) {
                const y = 128 + k * 32;
                oval(175, y, 12, k % 2 ? mint : amber);
            }
            g.restore();
        }
        oval(256, 359, 114, navy);
        rocket(270, 341, 0.58);
        text("ORBIT", 256, 489, 314, display, cream, navy, 9);
        text("500", 256, 583, 92, "bold 46px Georgia", amber);
        for (const x of [211, 256, 301]) glint(x, 639, 17, mint);
        rect(10, 751, 492, 77, cream);
        text("P A L A C E", 256, 790, 366, "bold 44px Georgia", scarlet);
        frame(w, h, 8, amber, 6);
    });
    panel("backglass", 512, 1200, 512, 424, navy, (w, h) => {
        sky(w, h);
        oval(208, 211, 108, scarlet);
        oval(211, 212, 98, wine);
        rocket(225, 180, 0.68);
        text("ORBIT", 256, 219, 408, "99px Limelight, Georgia, serif", cream, navy, 13);
        for (let i = 0; i < 6; i++) {
            const x = 96 + 64 * i;
            rect(x - 29, 325, 58, 73, cream);
            text("0", x, 365, 40, "bold 60px Georgia", navy);
        }
        frame(w, h, 9, amber, 4);
    });
    panel("change", 512, 1624, 512, 424, wine, (w, h) => {
        ray(256, 222, 410, 18, scarlet);
        frame(w, h, 14, cream);
        oval(256, 209, 163, cream);
        oval(256, 209, 152, teal);
        text("¢", 253, 198, 161, "bold 189px Georgia", cream);
        text("CHANGE", 256, 333, 411, display, amber, navy, 12);
    });
    panel("rings", 1024, 1200, 512, 848, wine, (w, h) => {
        for (let i = 0; i < 13; i++) rect(i * 40, 0, 18, h, "#942a33");
        frame(w, h, 9, cream);
        for (const [y, r, score] of [
            [552, 218, "10"],
            [395, 145, "20"],
            [262, 101, "30"],
            [150, 66, "50"],
        ]) {
            oval(256, y, r, navy);
            oval(256, y, r - 12, cream);
            oval(256, y, r - 20, teal);
            const pos = y + r * 0.43;
            text(score, 256, pos, r * 0.71, "bold " + Math.round(r * 0.65) + "px Georgia", cream);
        }
        for (const x of [96, 416]) {
            oval(x, 114, 68, amber);
            oval(x, 114, 55, navy);
            text("100", x, 114, 94, "bold 45px Georgia", cream);
        }
    });
    for (const [i, label] of ["Penny Row", "Tickets", "Roll Here"].entries()) {
        panel("strip" + i, 1536, 1200 + 212 * i, 512, 212, i % 2 ? wine : navy, (w, h) => {
            frame(w, h, 10, amber);
            text(label, 256, 108, 426, script, cream);
        });
    }
    // Stained glass in the side galleries depicts a liner entering the harbour.
    panel("liner", 1536, 1836, 512, 212, navy, (w, h) => {
        const sky = g.createLinearGradient(0, 0, 0, 150);
        sky.addColorStop(0, "#193857");
        sky.addColorStop(0.58, "#d95b42");
        sky.addColorStop(1, amber);
        rect(0, 0, w, 154, sky);
        oval(160, 97, 61, cream);
        for (let i = 0; i < 21; i++) {
            const x = i * 25,
                top = 139 - Math.abs(Math.cos(i * 2.1) * Math.cos(i * 0.38)) * 84;
            rect(x, top, 24, 147 - top, "#37273f");
            for (let k = x + 5; k <= x + 19; k += 7)
                for (let j = top + 6; j < 137; j += 10) if (Math.sin(j + k) > 0.21) rect(k, j, 3, 5, amber);
        }
        rect(0, 142, w, 70, teal);
        for (let j = 0; j < 24; j++) rect(14 + ((j * 163) % 464), 148 + ((j * 31) % 52), 33, 2, j % 2 ? mint : cream);
        for (const x of [190, 353]) {
            line(navy, 4, x, 67, x, 153);
            line(navy, 2, x, 73, x - 59, 136);
            poly(scarlet, x, 69, x - 35, 73, x, 82);
        }
        for (const x of [228, 269, 310]) {
            rect(x, 97, 21, 33, scarlet);
            rect(x, 91, 21, 9, navy);
            line("#ffe8ae88", 9, x + 9, 84, x - 8, 72, x - 32, 68);
        }
        rect(169, 118, 205, 32, cream);
        for (let i = 0; i < 20; i++) rect(174 + 10 * i, 124, 6, 10, navy);
        poly(navy, 102, 140, 429, 140, 390, 172, 134, 172);
        line(scarlet, 5, 132, 170, 391, 170);
        for (let i = 0; i < 19; i++) oval(142 + i * 13, 151, 3, amber);
        for (let i = 0; i < 4; i++) glint(55 + 129 * i, 34 + (i % 2) * 12, 7, mint);
        frame(w, h, 7, cream);
    });
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    map.name = "Palace Arcade • backglass and advertising";
    const material = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.22, 1.22, 1.22) });
    return (batch, id, x, y, z, w, h, ry = 0, rx = 0) => batch.geo(material, cells[id], x, y, z, w, h, 1, ry, rx);
}

// Woven stars, brass inlays and the shadows beneath the furniture are painted
// into one continuous rug so the pattern stays aligned across both entrances.
export function arcadeFloor(low) {
    const c = document.createElement("canvas"),
        unit = low ? 26 : 52;
    c.width = 34 * unit;
    c.height = 26 * unit;
    const g = c.getContext("2d");
    g.scale(unit, unit);
    g.translate(17, 13);
    function rect(x, z, w, d, ink) {
        g.fillStyle = ink;
        g.fillRect(x - w / 2, z - d / 2, w, d);
    }
    function diamond(x, y, r, color) {
        g.beginPath();
        g.moveTo(x - r, y);
        g.lineTo(x, y - r);
        g.lineTo(x + r, y);
        g.lineTo(x, y + r);
        g.closePath();
        g.fillStyle = color;
        g.fill();
    }
    function haze(x, z, w, d, color) {
        g.save();
        g.translate(x, z);
        g.scale(w, d);
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, 0.5);
        grad.addColorStop(0, color);
        grad.addColorStop(1, "transparent");
        rect(0, 0, 1, 1, grad);
        g.restore();
    }
    rect(0, 0, 34, 26, "#1e4b51");
    for (let x = -17; x < 17; x += 1.2)
        for (let z = -13; z < 13; z += 1.2) {
            diamond(x, z, 0.55, "#366358");
            diamond(x, z, 0.49, "#164047");
            diamond(x, z, 0.24, "#c28a58");
            diamond(x, z, 0.16, "#8c3743");
            diamond(x + 0.6, z + 0.6, 0.22, "#14343c");
            diamond(x + 0.6, z + 0.6, 0.09, "#c89757");
        }
    for (const [w, color] of [
        [5.8, "#0e1725"],
        [5.6, "#e7b561"],
        [5.46, "#0e1725"],
        [5.12, "#e7b561"],
        [4.98, "#7a2031"],
    ]) {
        rect(0, 0, w, 26, color);
        rect(0, 0.7, 34, w * 0.75, color);
    }
    for (let i = -10; i <= 10; i++)
        if (Math.abs(i) > 2) {
            for (const [r, col] of [
                [0.79, "#bf6244"],
                [0.65, "#702834"],
                [0.39, "#f1c87c"],
                [0.29, "#991d30"],
            ]) {
                diamond(i * 1.6, 0.7, r, col);
                diamond(0, 0.7 + i * 1.6, r, col);
            }
        }
    for (const [r, col] of [
        [3.66, "#12272a"],
        [3.54, "#e7b563"],
        [3.45, "#761f31"],
        [3.22, "#dfa750"],
        [3.15, "#113d44"],
    ]) {
        g.beginPath();
        g.arc(0, 0.7, r, 0, TAU);
        g.fillStyle = col;
        g.fill();
    }
    for (let i = 0; i < 16; i++) {
        g.save();
        g.translate(0, 0.7);
        g.rotate((i * TAU) / 16);
        g.fillStyle = i % 2 ? "#d76140" : "#ffe2a1";
        g.beginPath();
        g.moveTo(0, -(i % 2 ? 2.12 : 3));
        g.lineTo(0.38, -0.5);
        g.lineTo(0, -0.77);
        g.lineTo(-0.38, -0.5);
        g.closePath();
        g.fill();
        g.restore();
    }
    diamond(0, 0.7, 0.76, "#f5ca75");
    diamond(0, 0.7, 0.58, "#c53b32");
    for (const x of [-9, 9]) {
        haze(x, -3.45, 14, 5, "#050711f8");
        haze(x, 11.72, 16, 5, "#050711e5");
    }
    haze(0, -8.87, 13, 5, "#070310ed");
    haze(-15.33, 2, 4, 17, "#120915fa");
    haze(15.2, 7, 4, 9, "#120915ef");
    g.globalCompositeOperation = "screen";
    for (const x of [-9, 9]) haze(x, 6.7, 12, 9, "#ffba7727");
    haze(-9, -1.33, 11, 3, "#5fcde936");
    haze(9, -2, 11, 3, "#ff5d393b");
    haze(0, -6.5, 9, 3, "#ffb15646");
    const map = new THREE.CanvasTexture(c);
    map.anisotropy = 8;
    map.colorSpace = THREE.SRGBColorSpace;
    map.name = "Palace Arcade • compass rug";
    return new THREE.MeshStandardMaterial({ map, roughness: 0.82 });
}
