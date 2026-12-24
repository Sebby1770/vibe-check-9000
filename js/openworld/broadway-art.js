// Hand-lettered signs in a 2:1 design space. Keep the static artwork off
// the animation path. Only the travelling news strip needs a texture offset.
import * as THREE from "three";
import { artwork } from "./belmont-art.js";

const cream = "#fff3c7",
    night = "#101729",
    coral = "#ff473e",
    mint = "#63f4db",
    gold = "#ffb937";
const faces = ["Oswald", "Big Shoulders Text", "Georgia"];
function pen(g) {
    function rect(x, y, w, h, c) {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
    }
    function dot(x, y, r, c) {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
    }
    function label(str, x, y, size, width, c, face = 0) {
        g.font = `${face === 2 ? "italic " : ""}bold ${size}px "${faces[face]}",sans-serif`;
        g.fillStyle = c;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(str, x, y, width);
    }
    function neon(str, x, y, size, width, c, face = 0) {
        g.save();
        g.shadowColor = c;
        g.shadowBlur = 27;
        label(str, x, y + 6, size, width, c, face);
        g.shadowBlur = 11;
        label(str, x, y, size, width, cream, face);
        g.restore();
    }
    function star(x, y, r, c, n = 6) {
        g.beginPath();
        for (let i = 0; i < n * 2; i++) {
            const a = (i * Math.PI) / n,
                t = i % 2 ? 0.23 * r : r;
            g.lineTo(x + t * Math.cos(a), y + t * Math.sin(a));
        }
        g.closePath();
        g.fillStyle = c;
        g.fill();
    }
    return { rect, dot, label, neon, star };
}

function painted(g, i, random) {
    const { rect, dot, label, neon, star } = pen(g);
    const bg = ["#a31a32", "#073042", "#e6c277", "#191534", "#035258", "#17212c", "#771d2a", "#0a2330", "#161937"][i];
    rect(0, 0, 1024, 512, bg);
    if (i === 0) {
        // A soda bottle, leaning out of an op-art sunrise.
        for (let k = 0; k < 22; k++) {
            g.save();
            g.translate(223, 306);
            g.rotate((k * Math.PI) / 11);
            g.fillStyle = "#d42e2b";
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(94, 930);
            g.lineTo(-35, 930);
            g.fill();
            g.restore();
        }
        dot(219, 263, 177, gold);
        dot(219, 263, 157, cream);
        g.save();
        g.translate(212, 265);
        g.rotate(0.27);
        const bottle = new Path2D(
            "M-26 -225 L26 -225 Q25 -100 62 -69 Q81 -47 62 27 C46 97 85 155 64 215 Q0 236 -64 215 C-85 155 -46 97 -62 27 Q-81 -47 -62 -69 Q-25 -100 -26 -225 Z",
        );
        g.fillStyle = "#082835";
        g.fill(bottle);
        g.strokeStyle = night;
        g.lineWidth = 9;
        g.stroke(bottle);
        rect(-32, -236, 64, 19, coral);
        rect(-19, -209, 9, 101, mint);
        rect(-51, 82, 10, 108, "#358787");
        dot(0, -4, 75, coral);
        label("Fizz", 0, 0, 61, 126, cream, 2);
        g.restore();
        g.save();
        g.translate(705, 245);
        g.rotate(-0.11);
        neon("Royal Fizz", 0, 0, 159, 617, coral, 2);
        g.restore();
        label("ICE  COLD", 671, 84, 58, 421, cream);
        label("THE SPARKLE OF NEW YORK", 690, 407, 48, 585, cream, 1);
        for (let k = 0; k < 12; k++) dot(445 + random() * 523, 295 + random() * 73, random() * 6, cream);
    } else if (i === 8) {
        // The midnight train crosses the moon, with one passenger still to board.
        const sky = g.createLinearGradient(0, 0, 0, 418);
        sky.addColorStop(0, night);
        sky.addColorStop(1, "#c85643");
        rect(0, 0, 1024, 438, sky);
        for (let j = 0; j < 50; j++) star(728 + random() * 243, 32 + random() * 279, random() * 6 + 1, cream, 4);
        dot(808, 191, 141, "#ffd371");
        dot(808, 191, 121, "#ffeba3");
        for (let j = 0; j < 32; j++) {
            const x = j * 32,
                h = 76 * random() + 31;
            rect(x, 379 - h, 32, h, night);
            rect(x + 18, 356 - h, 3, 23, night);
        }
        // A black cat in a red scarf, poised to jump.
        g.fillStyle = night;
        g.beginPath();
        g.moveTo(716, 337);
        g.quadraticCurveTo(721, 259, 793, 243);
        g.lineTo(796, 166);
        g.lineTo(827, 196);
        g.lineTo(870, 191);
        g.lineTo(883, 158);
        g.lineTo(899, 224);
        g.lineTo(869, 257);
        g.lineTo(873, 338);
        g.fill();
        for (const x of [841, 873]) dot(x, 219, 5, cream);
        g.fillStyle = "#fc392c";
        g.beginPath();
        g.moveTo(872, 267);
        g.lineTo(770, 248);
        g.lineTo(664, 273);
        g.lineTo(640, 243);
        g.lineTo(774, 227);
        g.lineTo(872, 255);
        g.fill();
        label("A   R O Y A L   P I C T U R E", 333, 70, 42, 521, gold, 1);
        label("THE LAST", 334, 153, 95, 580, cream, 2);
        neon("EXPRESS", 335, 242, 113, 578, gold, 2);
        rect(0, 362, 1024, 76, night);
        for (let j = 0; j < 34; j++) rect(15 + j * 30, 373, 19, 25, j % 5 ? cream : gold);
        for (let y of [407, 416]) rect(0, y, 1024, 3, coral);
        label("✦    A L L   A B O A R D     •     T H E   12 : 04    ✦", 512, 462, 38, 917, cream, 1);
    } else if (i === 1) {
        for (let k = 0; k < 36; k++) star(random() * 1024, random() * 421, 4 + random() * 10, mint, 4);
        dot(786, 257, 195, cream);
        dot(786, 257, 176, "#15958d");
        // A four-engine airliner.
        g.save();
        g.translate(739, 255);
        g.rotate(-0.21);
        g.fillStyle = night;
        g.fill(
            new Path2D("M-253 -82 L-218 -82 -161 -30 168 -27 Q242 -21 250 6 L193 20 32 24 -111 151 -157 151 -70 22 -203 8 Z"),
        );
        rect(-148, -11, 341, 7, cream);
        g.restore();
        label("FLY", 169, 95, 82, 263, gold);
        neon("SKYWAY", 305, 235, 173, 539, mint, 1);
        label("NONSTOP  •  PARIS", 283, 399, 63, 477, cream, 1);
    } else if (i === 2) {
        rect(0, 0, 1024, 86, "#a5202c");
        label("THE  MANHATTAN  GAZETTE", 512, 44, 52, 910, cream);
        label("EXTRA!", 510, 244, 238, 905, night);
        rect(51, 378, 922, 6, night);
        label("CITY  FINAL      ★      FIVE  CENTS", 506, 444, 51, 923, night, 1);
    } else if (i === 3) {
        for (let k = 0; k < 58; k++) star(random() * 1024, random() * 512, 4 + random() * 8, "#8f80b1", 4);
        // Seven concentric grooves and a brass spindle.
        dot(835, 293, 239, "#080c1b");
        for (let j = 0; j < 7; j++) {
            g.lineWidth = 3;
            g.strokeStyle = "#3b3b5e";
            g.beginPath();
            g.arc(835, 293, 214 - 14 * j, 0, Math.PI * 2);
            g.stroke();
        }
        dot(835, 293, 92, coral);
        dot(835, 293, 16, gold);
        star(741, 109, 82, cream, 4);
        label("NEW  AT  REX’S", 333, 91, 55, 486, gold, 1);
        neon("Blue Hour", 334, 242, 131, 613, "#7783ff", 2);
        label("VELMA   ON   VINYL", 322, 398, 65, 552, mint, 1);
    } else if (i === 4) {
        dot(237, 243, 185, "#ebb74f");
        dot(237, 243, 154, "#131829");
        rect(111, 201, 221, 102, cream);
        dot(221, 296, 112, cream);
        rect(96, 197, 253, 34, "#53282a");
        rect(70, 391, 322, 9, cream);
        for (let j = 0; j < 3; j++) {
            g.beginPath();
            g.moveTo(162 + j * 52, 173);
            g.bezierCurveTo(107 + j * 52, 132, 209 + j * 52, 110, 167 + j * 52, 46);
            g.strokeStyle = cream;
            g.lineWidth = 14;
            g.stroke();
        }
        neon("Dottie’s", 700, 200, 171, 565, coral, 2);
        label("COFFEE  •  10¢", 704, 360, 81, 561, cream);
    } else {
        const [name, tag, c] = [
            ["MERIDIAN", "T E L E V I S I O N", mint],
            ["ORPHEUM", "NEW YORK  •  BROADWAY", coral],
            ["MOONLIGHT", "A  NEW  MUSICAL", gold],
        ][i - 5];
        for (const y of [42, 459]) rect(59, y, 906, 11, c);
        for (const x of [94, 930]) star(x, 337, 43, c);
        neon(name, 512, 189, 177, 936, c, 1);
        label(tag, 512, 359, 62, 743, cream, 0);
    }
    g.strokeStyle = cream;
    g.lineWidth = 6;
    g.strokeRect(12, 12, 1000, 488);
}

export function broadwayArt(low) {
    const cache = new Map();
    function material(id, w, h, draw, energy = 1.8) {
        if (cache.has(id)) return cache.get(id);
        const scale = low ? 0.5 : 1;
        const texture = artwork(w * scale, h * scale, (g, _, __, random) => {
            g.scale(scale, scale);
            draw(g, random);
        });
        texture.name = "Broadway • " + id;
        const m = new THREE.MeshBasicMaterial({ map: texture, color: new THREE.Color(energy, energy, energy) });
        cache.set(id, m);
        return m;
    }
    return {
        poster: (i) => material("campaign " + i, 1024, 512, (g, rand) => painted(g, i, rand)),
        blade: (word, color) =>
            material(
                word,
                256,
                1536,
                (g) => {
                    const { rect, neon, dot, star } = pen(g);
                    rect(0, 0, 256, 1536, night);
                    rect(20, 16, 216, 1504, color);
                    rect(29, 27, 198, 1482, "#220e1c");
                    for (let y = 37; y < 1513; y += 32) for (let x of [10, 246]) dot(x, y, 6, cream);
                    const pitch = 1260 / word.length;
                    for (const [i, ch] of [...word].entries())
                        neon(ch, 128, 144 + pitch * (i + 0.5), Math.min(205, pitch * 0.95), 160, color, 1);
                    for (let y of [92, 1440]) star(128, y, 61, gold, 4);
                },
                2.35,
            ),
        playbill: (show) =>
            material(
                show,
                1024,
                192,
                (g) => {
                    const { rect, label } = pen(g);
                    rect(0, 0, 1024, 192, "#ffd998");
                    for (let j = 0; j < 4; j++) rect(0, j * 56, 1024, 2, "#b37947");
                    label(show, 512, 62, 85, 969, night);
                    label(
                        show === "THE LAST EXPRESS"
                            ? "★    FREE  ADMISSION    •    NOW  SHOWING    ★"
                            : "★     2   SHOWS     •     7  &  10   PM     ★",
                        512,
                        149,
                        52,
                        865,
                        "#81372e",
                        1,
                    );
                },
                1.25,
            ),
        entrance: () =>
            material(
                "Royal doors",
                1024,
                128,
                (g) => {
                    const { rect, label } = pen(g);
                    rect(0, 0, 1024, 128, "#381423");
                    rect(0, 5, 1024, 4, gold);
                    rect(0, 119, 1024, 4, gold);
                    label("✦   THE ROYAL     •     ENTER HERE   ✦", 512, 64, 86, 972, cream);
                },
                1.52,
            ),
        zipper: () =>
            material(
                "North River News",
                4096,
                96,
                (g) => {
                    const { rect, label } = pen(g);
                    rect(0, 0, 4096, 96, "#180f14");
                    label(
                        "✦    MIDTOWN TONIGHT    •    NOV 12  1954    ✦    SKY QUEEN OPENS AT PIER 47    ✦    VELMA SINGS AT VELVET TUESDAY    ✦    TAKE THE 12:04    ",
                        2048,
                        49,
                        71,
                        4020,
                        "#ffbe46",
                    );
                    for (let x = 0; x < 4096; x += 6) rect(x, 0, 1, 96, "#35191c");
                    for (let y = 0; y < 96; y += 6) rect(0, y, 4096, 1, "#35191c");
                },
                2.35,
            ),
    };
}
