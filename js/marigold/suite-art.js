import * as THREE from "three";
import { ports } from "./cases.js";
import { artwork } from "../openworld/belmont-art.js";

const pi = Math.PI,
    turn = 2 * pi;
function circle(g, x, y, r, ink) {
    g.fillStyle = ink;
    g.beginPath();
    g.arc(x, y, r, 0, turn);
    g.fill();
}
function grain(g, w, h, rand, n) {
    for (let i = 0; i < n; i++) {
        g.fillStyle = i % 2 ? "#180c2b20" : "#fff3bd18";
        g.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1.4);
    }
}
function sun(g, x, y, r, ink) {
    g.save();
    g.translate(x, y);
    g.fillStyle = ink;
    for (let j = 0; j < 12; j++) {
        g.rotate(pi / 6);
        g.beginPath();
        g.moveTo(-r * 0.115, 0);
        g.lineTo(0, r * (j % 3 ? 0.72 : 1));
        g.lineTo(0.115 * r, 0);
        g.fill();
    }
    g.restore();
}
function lettering(g, label, x, y, size, ink, limit = 490, font = "Georgia") {
    g.fillStyle = ink;
    g.font = "bold " + size + "px " + font;
    g.textAlign = "center";
    g.fillText(label, x, y, limit);
}
function vignette(g, size) {
    const fade = g.createRadialGradient(size / 2, size / 2, size * 0.32, size / 2, size / 2, size * 0.55);
    fade.addColorStop(0, "#130b2b00");
    fade.addColorStop(1, "#100918da");
    g.fillStyle = fade;
    g.fillRect(0, 0, size, size);
}

function port(g, w, h, rand, name, sky, sea, sunColor, type) {
    g.fillStyle = "#fadd9f";
    g.fillRect(0, 0, w, h);
    g.fillStyle = sky;
    g.fillRect(10, 10, w - 20, h - 20);
    circle(g, w * 0.68, h * 0.56, 72, sunColor);
    g.fillStyle = sea;
    g.fillRect(10, h * 0.63, w - 20, h * 0.37 - 10);
    const hill = (x, y, crags, shadow) => {
        g.fillStyle = shadow;
        g.beginPath();
        g.moveTo(x, h * 0.72);
        crags.forEach(([a, b]) => g.lineTo(x + a, y + b));
        g.lineTo(x + crags.at(-1)[0], h * 0.72);
        g.fill();
    };
    hill(
        10,
        164,
        [
            [0, -12],
            [58, -28],
            [90, -12],
            [143, -25],
            [182, 4],
            [237, 10],
            [310, 57],
        ],
        "#29415c",
    );
    hill(
        w - 185,
        139,
        [
            [0, 67],
            [38, 45],
            [86, 38],
            [119, 9],
            [175, -2],
        ],
        "#493055",
    );
    if (type === 0) {
        for (let i = 0; i < 26; i++) {
            const size = 14 + rand() * 24,
                x = 10 + rand() * 175;
            g.fillStyle = i % 3 ? sunColor : "#ffb34c";
            g.fillRect(x, 220 - size, 10, size);
        }
        g.fillStyle = "#ffe2a3";
        g.fillRect(131, 107, 24, 93);
        g.fillRect(124, 103, 38, 10);
        g.fillRect(139, 88, 9, 21);
    } else if (type === 1) {
        g.fillStyle = "#183948";
        g.fillRect(68, 95, 8, 120);
        for (let i = 0; i < 8; i++) {
            g.save();
            g.translate(72, 106);
            g.rotate(i * 0.68);
            g.beginPath();
            g.moveTo(0, 0);
            g.quadraticCurveTo(27, -30, 52, 4);
            g.quadraticCurveTo(29, -10, 0, 0);
            g.fill();
            g.restore();
        }
    } else {
        for (let i = 0; i < 14; i++) {
            let x = 16 + 16 * i,
                y = 173 + rand() * 42;
            g.fillStyle = "#152f3e";
            g.fillRect(x, y, 8, 230 - y);
            g.beginPath();
            g.moveTo(x - 6, y);
            g.lineTo(x + 4, y - 60);
            g.lineTo(x + 15, y);
            g.fill();
        }
    }
    g.fillStyle = "#ffefcd";
    g.beginPath();
    g.moveTo(320, 143);
    g.lineTo(320, 248);
    g.lineTo(267, 248);
    g.fill();
    g.beginPath();
    g.moveTo(324, 168);
    g.lineTo(324, 248);
    g.lineTo(357, 248);
    g.fill();
    g.fillStyle = "#172637";
    g.fillRect(260, 253, 100, 6);
    for (let i = 0; i < 34; i++) {
        g.fillStyle = "#ffefc85c";
        g.fillRect(37 + rand() * (w - 100), 238 + rand() * 56, 14 + rand() * 42, 2);
    }
    lettering(g, name.toUpperCase(), w * 0.5, 87, 84, "#192533", 418);
    lettering(g, "MARIGOLD   •   OCEAN   LINE", w * 0.5, h - 20, 23, "#ffe2b3", 458, "Arial");
    grain(g, w, h, rand, 4500);
}
function night(g, w, h, rand, view) {
    for (let i = 0; i < view * 871; i++) rand();
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#09132d");
    sky.addColorStop(0.54, "#2562a5");
    sky.addColorStop(0.72, "#fbb17e");
    sky.addColorStop(1, "#102236");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) circle(g, rand() * w, rand() * h * 0.5, rand() + 0.3, i % 8 ? "#92cffa" : "#fffaca");
    if (view === 0) circle(g, 684, 235, 55, "#fff1c4");
    const water = h * 0.73;
    for (let i = 0; i < 3; i++) {
        let x = 0;
        while (x < w) {
            const wide = 30 + rand() * 82,
                tall = 34 + rand() * 245 - i * 20;
            const col = ["#294270", "#1d3158", "#0a1c36"][i];
            const tower = (x, width, height) => {
                g.fillStyle = col;
                g.fillRect(x, water - height, width, height);
                for (let a = 3; a < width - 4; a += 9)
                    for (let b = 7; b < height; b += 14) {
                        if (rand() < 0.42) continue;
                        g.fillStyle = rand() < 0.85 ? "#ffc17a" : "#9eeaff";
                        g.fillRect(x + a, water - b, 4, 8);
                    }
            };
            if (i === 1 && x > 310 && x < 410 && view === 0) {
                tower(x + wide * 0.42, 6, 570);
                tower(x + wide * 0.29, wide * 0.44, 465);
                tower(x + wide * 0.15, wide * 0.7, 422);
                tower(x, wide, 341);
                circle(g, x + wide * 0.42, water - 570, 4, "#ff4534");
            } else tower(x, wide, tall);
            x += wide + 3;
        }
    }
    if (view === 1) {
        // Suspension bridge, looking back along the river.
        g.strokeStyle = "#151632";
        g.fillStyle = g.strokeStyle;
        g.lineWidth = 28;
        g.beginPath();
        g.moveTo(0, 678);
        g.lineTo(1024, 616);
        g.stroke();
        g.fillRect(514, 259, 42, 480);
        g.fillRect(611, 250, 48, 490);
        for (let i = 0; i < 4; i++) {
            g.lineWidth = 15;
            g.beginPath();
            g.moveTo(533, 278 + i * 85);
            g.lineTo(629, 268 + i * 85);
            g.stroke();
        }
        for (let i = 0; i < 58; i++) {
            const x = i * 18;
            const y = 276 + 260 * Math.sin((x - 550) * 0.0046);
            const y0 = x < 550 ? 286 + 250 * Math.sin((550 - x) * 0.0046) : y;
            g.fillStyle = "#12203a";
            g.fillRect(x, y0, 5, 679 - 0.06 * x - y0);
            circle(g, x, y0, 5, "#ffd894");
        }
    }
    g.fillStyle = "#142344";
    g.fillRect(0, water, w, h - water);
    for (let j = 0; j < 1700; j++) {
        g.fillStyle = j % 3 ? "#30648d99" : "#ffd89480";
        g.fillRect(rand() * w, water + rand() * h * 0.26, rand() * 18, 2 + rand() * 3);
    }
    vignette(g, w);
}

function rug(g, w, h, rand) {
    const ink = "#123144",
        gold = "#efac56",
        ivory = "#ffde93";
    g.fillStyle = ink;
    g.fillRect(0, 0, w, h);
    for (let j = 0; j < 17; j++)
        for (let i = 0; i < 17; i++) {
            const x = 64 * i,
                y = 64 * j;
            g.fillStyle = j % 2 === i % 2 ? "#165263" : "#174450";
            g.beginPath();
            g.moveTo(x, y - 61);
            g.lineTo(x + 61, y);
            g.lineTo(x, y + 61);
            g.lineTo(x - 61, y);
            g.fill();
            sun(g, x, y, 9, "#9b8872");
        }
    for (const [pad, size, col] of [
        [19, 36, ink],
        [52, 38, "#a54b38"],
        [78, 16, ink],
        [17, 6, gold],
        [34, 3, ivory],
        [70, 5, gold],
        [91, 4, gold],
        [106, 3, ivory],
    ]) {
        g.strokeStyle = col;
        g.lineWidth = size;
        g.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    }
    for (let j = 0; j < 4; j++) {
        for (let i = 52; i < 1000; i += 37) sun(g, i, 52, 14, ivory);
        g.translate(w, 0);
        g.rotate(pi / 2);
    }
    for (const [r, c] of [
        [295, ink],
        [288, gold],
        [282, ink],
        [249, "#b65c42"],
        [232, "#182e43"],
    ])
        circle(g, 512, 512, r, c);
    for (let j = 0; j < 48; j++) sun(g, 512 + 264 * Math.sin((j * pi) / 24), 512 + 264 * Math.cos((j * pi) / 24), 11, ivory);
    sun(g, 512, 512, 244, gold);
    sun(g, 512, 512, 168, ivory);
    for (const [r, c] of [
        [60, ink],
        [54, gold],
        [49, "#b65c42"],
    ])
        circle(g, 512, 512, r, c);
    sun(g, 512, 512, 41, ivory);
    grain(g, w, h, rand, 84000);
}
function wall(g, w, h, rand) {
    g.fillStyle = "#124650";
    g.fillRect(0, 0, w, h);
    for (let row = -2; row <= 10; row++)
        for (let col = -1; col <= 5; col++) {
            const x = 128 * col + (row % 2) * 64,
                y = 64 * row;
            g.fillStyle = "#104755";
            g.strokeStyle = "#49817c";
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(x, y);
            g.arc(x, y, 89, -0.75 * pi, -0.25 * pi);
            g.closePath();
            g.fill();
            g.stroke();
            for (let j = -4; j < 5; j++) {
                const a = j * 0.152;
                g.strokeStyle = "#32666c";
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + Math.sin(a) * 84, y - Math.cos(a) * 84);
                g.stroke();
            }
        }
    grain(g, w, h, rand, 19000);
}

export function cabinArt(low) {
    const texture = (w, h, paint, lit = false) =>
        new (lit ? THREE.MeshBasicMaterial : THREE.MeshPhongMaterial)({ map: artwork(w, h, paint), vertexColors: true });
    const walnut = texture(512, 512, (g, w, h, rand) => {
        g.fillStyle = "#924931";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1300; i++) {
            const x = rand() * w,
                amp = rand() * 15 + 1;
            g.strokeStyle = i % 3 ? "#53211827" : "#ffd89b20";
            g.lineWidth = rand() * 2;
            g.beginPath();
            for (let j = 0; j <= 32; j++) g.lineTo(x + Math.sin(j * 0.21 + x / 26) * amp, j * 16);
            g.stroke();
        }
    });
    const gradient = (outer, inner) => {
        const map = artwork(128, 128, (g) => {
            const sp = g.createRadialGradient(64, 64, 0, 64, 64, 64);
            sp.addColorStop(0, inner);
            sp.addColorStop(1, outer);
            g.fillStyle = sp;
            g.fillRect(0, 0, 128, 128);
        });
        return new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    };
    const paper = texture(512, 512, wall);
    paper.map.wrapS = paper.map.wrapT = THREE.RepeatWrapping;
    paper.map.repeat.set(2.5, 1.6);
    const travel = Object.fromEntries(
        [
            ["NICE", "#f49061", "#1d7f8e", "#ffe094"],
            ["HAVANA", "#e87b49", "#264778", "#fff0c2"],
            ["OSLO", "#559eae", "#315477", "#ffce7d"],
            ["LIMA", "#ffa357", "#27544d", "#fff1c2"],
            ["RIO", "#ffd563", "#29858d", "#fd7535"],
            ["ROME", "#ed7856", "#246486", "#ffc260"],
        ].map(([name, sky, sea, sun], i) => [
            name,
            texture(512, 320, (g, w, h, r) => port(g, w, h, r, name, sky, sea, sun, i % 3)),
        ]),
    );
    const cards = ports.map((city) => travel[city.toUpperCase()]);
    const dial = texture(512, 512, (g, w, h) => {
        circle(g, 256, 256, 256, "#ffe4ac");
        circle(g, 256, 256, 184, "#20252b");
        circle(g, 256, 256, 128, "#fff1ca");
        circle(g, 256, 256, 120, "#16283a");
        circle(g, 256, 256, 114, "#ffdda1");
        for (let j = 0; j < 10; j++) {
            const a = 1.17 - j * 0.545,
                x = 256 + 216 * Math.cos(a),
                y = 256 - 216 * Math.sin(a);
            lettering(g, (j + 1) % 10, x, y + 15, 44, "#2b1510");
        }
        lettering(g, "S.S. MARIGOLD", 256, 222, 23, "#1a1728");
        lettering(g, "47", 256, 310, 98, "#6f271c");
    });
    const plate = texture(512, 256, (g, w, h) => {
        g.fillStyle = "#101929";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#ffc46f";
        g.lineWidth = 9;
        g.strokeRect(13, 13, 486, 230);
        lettering(g, "S.S. MARIGOLD", 256, 87, 48, "#ffe595");
        lettering(g, "SUITE   47", 256, 189, 83, "#ffcc84");
    });
    // On low-end devices, replace the extra reflected scene pass with frosted glass.
    const frosted =
        low &&
        texture(
            256,
            256,
            (g, w, h, rand) => {
                const sky = g.createLinearGradient(20, 233, 178, 27);
                for (const [at, col] of [
                    [0, "#0c2b42"],
                    [0.3, "#40555b"],
                    [0.4, "#33737b"],
                    [0.49, "#52848f"],
                    [0.51, "#3c697f"],
                    [0.7, "#173d48"],
                    [1, "#0c263a"],
                ])
                    sky.addColorStop(at, col);
                g.fillStyle = sky;
                g.fillRect(0, 0, w, h);
                for (let i = 0; i < 5; i++) {
                    const x = 58 + i * 34;
                    circle(g, x, 78 + Math.cos(i) * 5, 13, "#fae6bc1e");
                }
                grain(g, w, h, rand, 3100);
                vignette(g, w);
            },
            true,
        );
    return {
        plate,
        dial,
        cards,
        walnut,
        paper,
        frosted,
        night: [0, 1, 2].map((i) =>
            texture(
                512,
                512,
                (g, w, h, rand) => {
                    g.scale(0.5, 0.5);
                    night(g, 1024, 1024, rand, i);
                },
                true,
            ),
        ),
        rug: texture(1024, 1024, rug),
        pool: gradient("#ffbc5d00", "#ffb0539a"),
        shadow: gradient("#13081b00", "#110818ed"),
    };
}
