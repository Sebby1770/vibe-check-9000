// Screen-printed travel posters, the tide clock and brass-lettered signs share
// one atlas. Keep a small bleed around each cell for mipmaps on the ride past.
import * as THREE from "three";
import { artwork } from "../openworld/belmont-art.js";

const ink = "#081c37",
    blue = "#102f51",
    jade = "#087171",
    mint = "#6ff6de",
    sand = "#ffeab9",
    gold = "#fabc50",
    red = "#e63629",
    wine = "#851624",
    tau = Math.PI * 2;

function pen(g) {
    function rect(x, y, w, h, c) {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
    }
    function dot(x, y, r, c) {
        g.beginPath();
        g.arc(x, y, r, 0, tau);
        g.fillStyle = c;
        g.fill();
    }
    function shape(c, ...points) {
        g.beginPath();
        for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
        g.closePath();
        g.fillStyle = c;
        g.fill();
    }
    function text(t, x, y, size, w, c, font = "Oswald", style = "bold") {
        g.font = style + " " + size + "px '" + font + "',sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = c;
        g.fillText(t, x, y, w);
    }
    function compass(x, y, r, c1, c2) {
        g.save();
        g.translate(x, y);
        for (let i = 0; i < 8; i++) {
            const h = r * (i % 2 ? 0.69 : 1);
            shape(c1, 0, -h, 0, 0, -0.16 * r, -0.16 * r);
            shape(c2, 0, -h, 0, 0, 0.16 * r, -0.16 * r);
            g.rotate(tau / 8);
        }
        g.restore();
    }
    return { rect, dot, shape, text, compass };
}

function regatta(g, rnd) {
    const { rect, dot, shape, text, compass } = pen(g);
    const sky = g.createLinearGradient(0, 0, 0, 445);
    sky.addColorStop(0, "#105274");
    sky.addColorStop(0.6, "#53bbbd");
    sky.addColorStop(1, "#fed285");
    rect(0, 0, 1536, 704, sky);
    dot(1190, 249, 200, gold);
    dot(1190, 249, 175, sand);
    for (let j = 0; j < 13; j++) rect(835 + 190 * rnd(), 260 + 12 * j, 400, 4, "#fda749");
    for (let i = 0; i < 65; i++) {
        const x = i * 24,
            h = 28 + rnd() * 65 + (i > 31 ? rnd() * 89 : 0);
        rect(x, 410 - h, 23, h, blue);
        rect(x, 410 - h, 4, h, "#275378");
        for (let j = 0; j < h; j += 15) rect(x + 6, 414 - h + j, 11, 4, rnd() > 0.6 ? sand : jade);
    }
    for (const [x, y] of [
        [1048, 171],
        [1394, 104],
        [858, 232],
        [1294, 230],
    ]) {
        shape(
            ink,
            x - 47,
            413,
            x - 47,
            y + 91,
            x - 28,
            y + 91,
            x - 28,
            y + 53,
            x - 17,
            y + 53,
            x - 17,
            y + 30,
            x,
            y - 5,
            x + 17,
            y + 30,
            x + 17,
            y + 53,
            x + 28,
            y + 53,
            x + 28,
            y + 91,
            x + 47,
            y + 91,
            x + 47,
            413,
        );
        rect(x - 2, y - 40, 4, 45, ink);
        for (let i = -2; i <= 2; i++) rect(x - 2 + i * 8, y + 58, 3, 130, i % 2 ? mint : gold);
        for (let j = 0; j < 5; j++) rect(x - 11, y + 31 + j * 4, 22, 2, sand);
    }
    rect(0, 409, 1536, 300, "#0c6579");
    for (let j = 0; j < 70; j++) rect(rnd() * 1510, 409 + rnd() * 289, 15 + 210 * rnd(), 3 + 9 * rnd(), j % 4 ? ink : mint);
    // Long white wake, then the mahogany hull with rolled cream trim.
    shape(sand, 0, 378, 483, 466, 171, 395, 507, 447, 725, 546, 1493, 594, 355, 578, 0, 546);
    shape(mint, 0, 493, 388, 542, 301, 494, 844, 578, 1215, 579, 144, 570);
    shape(ink, 401, 471, 754, 400, 809, 343, 849, 338, 938, 386, 1308, 365, 1205, 493, 769, 542, 477, 517);
    shape("#bf481e", 399, 474, 712, 398, 776, 420, 934, 383, 1309, 359, 1186, 422, 633, 476);
    shape(mint, 430, 490, 895, 451, 1302, 376, 1244, 444, 807, 526, 471, 508);
    shape(red, 500, 493, 1181, 419, 1042, 461, 655, 500);
    shape(sand, 393, 473, 947, 425, 1332, 344, 1313, 371, 1069, 422, 402, 483);
    shape(ink, 762, 414, 808, 341, 849, 335, 929, 405, 802, 419);
    shape("#8bd4d9", 824, 350, 846, 347, 903, 398, 810, 410);
    shape(red, 551, 448, 649, 392, 708, 421, 656, 436);
    dot(682, 395, 24, ink);
    shape(sand, 317, 540, 917, 548, 1338, 469, 1102, 539, 1508, 520, 1204, 577, 598, 586);
    for (let j = 0; j < 60; j++) dot(378 - rnd() * 359, 411 + rnd() * 120, 2 + 6 * rnd(), sand);
    text("Bluebird", 437, 159, 185, 793, sand, "Georgia", "italic bold");
    text("N O R T H    R I V E R    •    1 9 5 4", 422, 273, 44, 773, ink);
    rect(0, 594, 1536, 110, ink);
    text("N E W    Y O R K     •     P I E R   4 7", 768, 646, 55, 1150, sand);
    for (let x of [102, 1434]) compass(x, 648, 39, gold, mint);
}

function chart(g) {
    const { rect, dot, text, shape, compass } = pen(g);
    rect(0, 0, 960, 576, "#79c0bc");
    // River wall, Comet deck, freighter, bridge and far shore.
    rect(0, 0, 960, 46, sand);
    rect(0, 512, 960, 64, sand);
    rect(873, 0, 87, 576, sand);
    shape(sand, 0, 0, 185, 0, 185, 196, 427, 196, 427, 364, 501, 364, 501, 407, 185, 407, 185, 576, 0, 576);
    rect(210, 417, 267, 26, wine);
    for (let i = 0; i < 2; i++) rect(783 + 14 * i, 0, 6, 576, ink);
    for (let j of [164, 412]) rect(771, j, 43, 21, ink);
    for (let j = 0; j < 33; j++) {
        rect(j * 30, 0, 1, 576, "#08344948");
        rect(0, j * 30, 960, 1, "#08344948");
        if (j < 9) dot(644 + 94 * Math.sin(j * 2.19), 109 + j * 42, 5, red);
    }
    text("NORTH RIVER", 329, 91, 48, 420, ink, "Georgia");
    text("P I E R  4 7", 339, 382, 24, 161, ink);
    text("S H E E T   0 4    •    1 9 5 4", 339, 543, 25, 448, ink);
    compass(313, 260, 72, ink, red);
    rect(39, 77, 5, 343, red);
}

export function clubArt(low) {
    const cells = {},
        square = new THREE.PlaneGeometry(1, 1);
    const scale = low ? 0.5 : 1;
    const map = artwork(2048 * scale, 2048 * scale, (g, w, h, rand) => {
        g.scale(scale, scale);
        function panel(name, x, y, W, H, c, draw) {
            const plane = square.clone(),
                uv = plane.attributes.uv;
            for (let i = 0; i < 4; i++)
                uv.setXY(i, (x + 3 + uv.getX(i) * (W - 6)) / 2048, 1 - (y + 3 + (1 - uv.getY(i)) * (H - 6)) / 2048);
            cells[name] = plane;
            g.save();
            g.translate(x, y);
            g.beginPath();
            g.rect(0, 0, W, H);
            g.clip();
            g.fillStyle = c;
            g.fillRect(0, 0, W, H);
            draw(W, H);
            g.restore();
        }
        const { dot, rect, text, compass, shape } = pen(g);
        panel("marquee", 0, 0, 2048, 272, ink, (w, h) => {
            for (const y of [22, h - 23]) rect(35, y, w - 70, 6, gold);
            for (const x of [130, 1918]) compass(x, h / 2, 86, mint, gold);
            g.shadowBlur = 27;
            g.shadowColor = "#ff7414";
            text("NORTH  RIVER", 665, 132, 163, 809, sand);
            g.shadowColor = jade;
            text("BOAT  CLUB", 1498, 132, 163, 708, mint);
        });
        panel("boat", 0, 272, 1536, 704, blue, () => regatta(g, rand));
        panel("clock", 1536, 272, 512, 512, ink, () => {
            dot(256, 256, 253, gold);
            dot(256, 256, 236, ink);
            dot(256, 256, 226, sand);
            for (let i = 0; i < 60; i++) {
                const x = Math.sin((i * tau) / 60),
                    y = -Math.cos((i * tau) / 60);
                dot(256 + 206 * x, 256 + 206 * y, i % 5 ? 2 : 6, ink);
                if (!(i % 5)) text(String(i / 5 || 12), 256 + x * 169, 255 + y * 169, 57, 77, ink);
            }
            text("N • R", 256, 170, 32, 122, wine, "Georgia");
            dot(256, 256, 16, ink);
        });
        panel("chart", 0, 976, 960, 576, sand, () => chart(g));
        for (const [index, [id, label, c, bg]] of [
            ["ticket", "✦   L A U N C H E S    •    4 7   ✦", sand, wine],
            ["boarding", "★   B O A R D I N G   ★", ink, sand],
            ["trophies", "R E G A T T A    C U P S", sand, jade],
            ["exit", "J E T T Y    →", sand, ink],
            ["badge", "•   E S T .    1 9 2 8   •", gold, ink],
        ].entries())
            panel(id, 960, 976 + index * 120, 1088, 120, bg, () => {
                rect(22, 11, 1043, 3, c);
                rect(22, 105, 1043, 3, c);
                text(label, 544, 57, 72, 972, c);
            });
        panel("sail", 576, 1576, 868, 472, "#245878", () => {
            dot(666, 158, 117, gold);
            for (let i = 0; i < 18; i++) rect(510, 115 + i * 11, 270, 3, "#ac522f");
            for (let x = 12; x < 868; x += 56) {
                const h = 32 + rand() * 95;
                rect(x, 297 - h, 43, h, blue);
                for (let y = 0; y < h; y += 13) rect(x + 3, 296 - y, 23, 2, gold);
            }
            rect(0, 291, 868, 80, ink);
            for (let i = 0; i < 106; i++) rect(rand() * 867, 294 + 75 * rand(), 63, 4, i % 2 ? jade : gold);
            for (const [x, y, s, c] of [
                [485, 331, 0.81, red],
                [191, 344, 1, sand],
                [699, 316, 0.63, sand],
            ]) {
                g.save();
                g.translate(x, y);
                g.scale(s, s);
                shape(wine, -158, -24, 154, -24, 106, -4, -100, -4);
                shape(c, -137, -41, 31, -295, 13, -41);
                shape(c, 37, -248, 154, -41, 19, -41);
                shape(red, -139, -41, -118, -74, 15, -74, 13, -41);
                rect(18, -160, 6, 137, sand);
                g.restore();
            }
            rect(0, 369, 868, 103, wine);
            text("R I V E R   R E G A T T A", 434, 415, 63, 810, sand, "Georgia");
        });
        panel("pennant", 0, 1576, 576, 472, wine, () => {
            for (let i = 0; i < 7; i++) rect(0, 67 * i, 576, 12, red);
            dot(288, 236, 204, sand);
            dot(288, 236, 179, ink);
            text("47", 288, 222, 233, 302, gold);
        });
    });
    map.name = "North River Boat Club • posters and enamel";
    const mat = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.45, 1.32, 1.15) });
    return function print(batch, id, ...args) {
        batch.geo(mat, cells[id], ...args);
    };
}

export function clubFloor(low) {
    const side = low ? 512 : 1024;
    const map = artwork(side, side, (g, w, h, rnd) => {
        g.scale(side / 1024, side / 1024);
        const { rect, dot, compass, text } = pen(g);
        for (let j = 0; j < 30; j++) {
            rect(0, j * 34.2, 1024, 34, j % 2 ? "#9b512d" : "#854326");
            rect(0, j * 34.2, 1024, 1.4, "#e4a860");
            for (let k = 0; k < 40; k++)
                rect(1000 * rnd(), j * 34.2 + 34 * rnd(), 15 + 110 * rnd(), 1.4, rnd() > 0.5 ? "#efa24a21" : "#3b170c29");
            for (let x = (j % 3) * 125; x < 1024; x += 375) rect(x, j * 34.2, 2, 34, "#321d10");
        }
        rect(300, 231, 424, 808, ink);
        rect(319, 232, 386, 808, gold);
        rect(324, 238, 376, 798, jade);
        for (let i = 0; i < 19; i++) rect(328, 260 + i * 41, 366, 1, "#ffe0a927");
        for (const [r, c] of [
            [185, sand],
            [181, ink],
            [169, gold],
            [163, ink],
        ])
            dot(512, 520, r, c);
        for (let j = 0; j < 32; j++)
            dot(512 + 146 * Math.cos((j * tau) / 32), 520 + 146 * Math.sin((j * tau) / 32), j % 4 ? 2 : 6, sand);
        compass(512, 520, 134, sand, red);
        text("N", 512, 371, 27, 40, gold);
        const vignette = g.createRadialGradient(512, 512, 212, 512, 512, 622);
        vignette.addColorStop(0, "#120b0300");
        vignette.addColorStop(1, "#10090c95");
        rect(0, 0, 1024, 1024, vignette);
        // Soft contact shadows baked in the same coordinates as the furniture.
        function shade(x, z, rx, rz, color) {
            g.save();
            g.translate(512 + (1024 * x) / 18, 512 + (1024 * z) / 15);
            g.scale((rx * 1024) / 18, (rz * 1024) / 15);
            const v = g.createRadialGradient(0, 0, 0.21, 0, 0, 1);
            v.addColorStop(0, color);
            v.addColorStop(1, "#16080800");
            rect(-1, -1, 2, 2, v);
            g.restore();
        }
        shade(0, -4.21, 5.45, 2.18, "#110812ec");
        shade(-5.85, -6.85, 4.4, 1.73, "#160a11d5");
        shade(-8.1, -1.1, 1.49, 3.78, "#120510f0");
        shade(-8.37, 4.7, 1.2, 2.34, "#17091bf5");
        shade(6, 2.81, 2.93, 1.52, "#130d19a5");
        for (const s of [-1, 1]) for (const d of [-1, 1]) shade(6 + 1.501 * s, 2.81 + d * 0.794, 0.54, 0.46, "#150412e5");
        g.globalCompositeOperation = "screen";
        for (const s of [-1, 1]) for (const x of [3.9, 6.7]) shade(s * x, 7.2, 0.71, 2.1, "#ffbf5e81");
    });
    map.name = "North River • walnut and compass runner";
    return new THREE.MeshStandardMaterial({ map, roughness: 0.51, metalness: 0.18, emissiveMap: map, emissive: 0x998173 });
}
