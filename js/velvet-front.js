/* The front of Velvet Tuesday, facing +Z. The entrance, rope line and pillars belong to
   club.js and club-queue.js. All the trim and bulbs here are batched by material. */
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";
import { verticalNeonCanvas, zipperCanvas } from "./kit.js";
import { printMaterial } from "./print-shop.js";

function texture(name, w, h, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d");
    g.textAlign = "center";
    g.textBaseline = "middle";
    paint(g, w, h);
    const map = new THREE.CanvasTexture(canvas);
    map.name = name;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
}

// The script is a continuous run of glass tube. Several passes give it a hot core,
// coloured glass and a softer pool of reflected light on the black enamel behind it.
function velvetSign() {
    return texture("Velvet Tuesday", 1500, 525, (g) => {
        g.scale(1.5, 1.5);
        g.fillStyle = "#120b1a";
        g.fillRect(0, 0, 1000, 350);
        g.lineCap = g.lineJoin = "round";
        const tube = (d, color, weight) => {
            const p = new Path2D(d);
            g.shadowColor = color;
            for (const radius of [45, 22, 8, 0]) {
                g.shadowBlur = radius;
                g.lineWidth = radius ? weight : weight * 0.46;
                g.strokeStyle = radius ? color : "#fff3df";
                g.stroke(p);
            }
        };
        g.save();
        g.translate(-38, 16);
        g.transform(1, -0.046, 0, 1, 0, 0);
        tube("M250 151 C213 117 318 62 364 70 C400 76 330 216 351 234 C386 208 500 24 546 52 C564 65 495 126 457 127", "#ff1a58", 11);
        tube("M401 210 C471 196 502 155 474 152 C441 148 399 237 457 229 C499 222 585 114 578 72 C573 34 482 195 510 224 C533 248 583 172 592 155 C589 167 556 242 594 228 C639 213 664 159 640 156 C617 157 611 210 683 191 C720 181 730 153 708 151 C668 149 640 236 691 229 C750 224 810 75 801 86 C790 100 713 240 765 228 Q786 223 825 184 M745 131 Q812 122 877 132", "#ff1a58", 10);
        g.restore();
        for (const s of [-1, 1]) {
            g.save();
            g.translate(500, 0);
            g.scale(s, 1);
            tube("M347 171 L380 164 L391 104 L401 164 L435 171 L401 178 L391 238 L380 178 Z", "#ff993c", 4.5);
            tube("M311 105 L326 101 L330 76 L334 101 L349 105 L334 109 L330 134 L326 109 Z", "#ff396b", 3);
            tube("M274 288 H442 M298 302 H414", "#00ddce", 3.5);
            g.restore();
        }
        g.font = "bold 65px Arial, sans-serif";
        g.shadowColor = "#00ffd7";
        g.fillStyle = "#94ffed";
        [..."TUESDAY"].forEach((c, i) => {
            g.shadowBlur = 26;
            g.fillText(c, 500 + (i - 3) * 70, 292);
            g.shadowBlur = 9;
            g.fillText(c, 500 + (i - 3) * 70, 292);
        });
    });
}

// Opal glass, metal tracks and changeable letters. Allow long song titles without
// chopping the end off a house set or overflowing the edges of the marquee.
function playbill(title, status) {
    return texture(title, 1536, 192, (g, w, h) => {
        const light = g.createLinearGradient(0, 0, 0, h);
        for (const y of [0, .5, 1]) light.addColorStop(y, "#f6ba72");
        for (const y of [.25, .75]) light.addColorStop(y, "#fff1be");
        g.fillStyle = light;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#63331a";
        g.fillRect(0, h / 2, w, 3);
        g.font = "900 78px Arial, sans-serif";
        g.fillStyle = "#270e19";
        g.fillText(title, w / 2, 52, w - 260);
        g.font = "bold 57px Arial, sans-serif";
        g.fillStyle = "#741425";
        g.fillText([...status].join(" "), w / 2, 150, w - 260);
        for (const x of [70, w - 70]) {
            for (const y of [49, 147]) g.fillText("★", x, y);
        }
    });
}

function poster() {
    return texture("Velma • Upstairs", 384, 600, (g, w, h) => {
        g.fillStyle = "#152238";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#f7c177";
        g.lineWidth = 4;
        g.strokeRect(14, 14, w - 28, h - 28);
        // Stage spotlight and the silhouette of a singer at a ribbon microphone.
        g.fillStyle = "#ee6551";
        g.beginPath(); g.arc(192, 250, 150, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fcd388";
        g.fill(new Path2D("M290 85 L320 85 L168 401 L45 401 Z"));
        g.fillStyle = "#141825";
        g.fill(new Path2D("M82 402 Q98 318 157 283 L154 269 C96 299 76 221 105 202 C99 118 204 109 214 178 L212 196 L229 220 L218 224 L218 234 L212 237 L215 245 L208 260 L180 262 L190 292 Q240 309 256 402 Z"));
        g.fillRect(278, 220, 9, 185);
        g.fillStyle = "#f8d48d";
        g.fillRect(250, 189, 61, 100);
        g.fillStyle = "#141825";
        for (let y = 195; y < 287; y += 13) g.fillRect(255, y, 51, 7);
        g.fillStyle = "#ffd99d";
        g.font = "bold 28px Georgia, serif"; g.fillText("T H E   T R I O", 192, 58);
        g.font = "italic bold 85px Georgia, serif"; g.fillText("Velma", 192, 466);
        g.font = "bold 26px Arial, sans-serif"; g.fillText("J A Z Z   U P S T A I R S", 192, 547);
    });
}

export function buildVelvetFront(root) {
    const batch = boxBatch();
    const box = batch.box;
    const enamel = new THREE.MeshStandardMaterial({ color: 0x34142a, roughness: .35, metalness: .32, emissive: 0x22091e });
    const gold = new THREE.MeshStandardMaterial({ color: 0xffc465, roughness: .3, metalness: .8, emissive: 0x8c4226, emissiveIntensity: .42 });
    const rose = new THREE.MeshBasicMaterial();
    const mint = new THREE.MeshBasicMaterial();
    const warm = new THREE.MeshBasicMaterial();
    const chase = Array.from({ length: 4 }, () => new THREE.MeshBasicMaterial());
    const pea = new THREE.SphereGeometry(.055, 6, 4);
    const sign = (map, x, y, z, w, h, yaw = 0) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
        m.rotation.y = yaw;
        m.position.set(x, y, z);
        root.add(m);
        return m;
    };

    // Stepped crown, fluted piers and striped wings.
    for (let i = 0; i < 4; i++) {
        const y = 9.38 + i * .29, w = 12.6 - i * 2.15;
        box(enamel, 0, y, 12.93, w, .32, .57);
        box(i === 0 ? gold : rose, 0, y + .1, 13.23, w, .052, .058);
    }
    box(enamel, 0, 6.9, 12.98, 11.36, 4.65, .5);
    const name = sign(velvetSign(), 0, 7.25, 13.25, 11.04, 3.865);
    const bill = poster();
    const lateSet = printMaterial(0, true), blueHour = printMaterial(1, true);
    const side = zipperCanvas("DANCING", "#ffcb81", 512, 192, "#190b12", false);
    for (const s of [-1, 1]) {
        for (const x of [5.94, 10.72, 15.87]) {
            const top = x === 5.94 ? 9.38 : 8.34;
            box(enamel, x * s, top / 2, 12.86, .87, top, .33);
            for (let i = -2; i <= 2; i++) {
                const h = top - .62 - Math.abs(i) * .3;
                box(i % 2 ? gold : i === 0 ? warm : rose, x * s + i * .145, .62 + h / 2, 13.046, i === 0 ? .084 : .045, h, .063);
            }
            box(gold, x * s, .35, 12.91, .92, .2, .39);
        }
        box(enamel, s * 11.42, 4.04, 12.83, 10.06, 1.27, .27);
        for (const [height, m] of [[3.46, gold], [3.61, rose], [3.78, rose], [4.44, mint], [4.63, gold], [8.34, rose]]) {
            box(m, s * 11.43, height, 13.06, 10.04, .056, .1);
        }
        // Splayed fans and lightboxes behind the line.
        for (const cx of [8.53, 13.25]) {
            const x = s * cx;
            for (let j = -5; j <= 5; j++) {
                const angle = j * .2, length = 1.7 - Math.abs(j) * .045;
                box(j % 2 ? gold : warm, x - Math.sin(angle) * length / 2, 4.7 + Math.cos(angle) * length / 2, 12.925, .045, length, .05, 0, 0, angle);
            }
            box(enamel, x, 1.8, 12.76, 3.65, 3.2, .11);
            box(gold, x, 1.86, 12.82, 1.54, 2.34, .09);
            sign(bill, x, 1.86, 12.88, 1.4, 2.2);
            for (const dx of [-1.45, 1.45]) {
                box(gold, x + dx, 2, 12.87, .33, 1.42, .16);
                box(warm, x + dx, 2, 12.96, .24, 1.19, .12);
            }
        }
        box(gold, s * 1.68, 1.63, 12.75, .16, 3.26, .14);
        box(rose, s * 1.69, 1.63, 12.835, .061, 3.26, .04);
        // Recessed showcases behind the queue, clear of the porthole doors.
        const x = s * 4.02;
        box(enamel, x, 1.62, 12.744, 2.97, 3.19, .09);
        box(gold, x, 1.79, 12.825, 1.56, 2.22, .095);
        const art = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.06), s < 0 ? lateSet : blueHour);
        art.position.set(x, 1.79, 12.886);
        root.add(art);
        for (const dir of [-1, 1]) {
            for (let i = 0; i < 3; i++) {
                const height = 2.05 - i * .45;
                box(i === 1 ? warm : gold, x + dir * (.92 + i * .185), 1.81, 12.85, .072, height, .117);
            }
        }
        for (const y of [.16, .29, .53, 3.04]) box(gold, x, y, 12.843, 2.97, .041, .07);
        box(warm, x, 2.974, 12.941, 1.64, .04, .23);
        sign(side, s * 4.87, 3.98, 13.9, 2.04, .82, s * Math.PI / 2);
    }
    // Two-sided projecting blade with caged spine and gold tie rods.
    const bx = -10.72;
    const blade = verticalNeonCanvas("VELVET", "#ff3362", 288, 1280, "#190819");
    box(enamel, bx, 7.21, 14.55, .31, 7.86, 1.84);
    for (const s of [-1, 1]) sign(blade, bx + s * .17, 7.21, 14.55, 1.72, 7.63, s * Math.PI / 2);
    for (const y of [3.52, 5.32, 7.3, 8.15]) box(gold, bx, y, 13.32, .16, .15, .73);
    for (const y of [3.26, 11.16]) box(mint, bx, y, 14.55, .38, .07, 1.94);
    for (let i = 0; i <= 36; i++) batch.geo(chase[i % 4], pea, bx, 3.45 + i * .21, 15.49);

    // Letter board and rows of lamps. Keep the original corner posts and door height.
    box(enamel, 0, 3.96, 13.88, 9.7, 1.32, 2.24);
    const marquee = sign(playbill("VIBE CHECK 9000", "TONIGHT"), 0, 3.96, 15.02, 9.38, 1.15);
    for (const y of [3.285, 4.635]) {
        box(gold, 0, y, 13.9, 9.87, .11, 2.38);
        for (let i = 0; i <= 48; i++) batch.geo(chase[i % 4], pea, (i - 24) * .2, y, 15.13);
    }
    for (let i = 0; i < 4; i++) box(warm, 0, 3.22, 13.16 + .49 * i, 9.24, .032, .18);
    batch.flush(root);
    return {
        marquee,
        setMarquee(title, status) {
            const map = marquee.material.map;
            marquee.material.map = playbill(String(title || "VIBE CHECK 9000").slice(0, 48), String(status || "TONIGHT").slice(0, 40));
            map.dispose();
        },
        update(t, lamp, reduced) {
            const intensity = .65 + Math.min(1, lamp);
            name.material.color.setScalar(1.8 * intensity);
            marquee.material.color.setScalar(.67 * intensity);
            rose.color.setRGB(2.2, .025, .12).multiplyScalar(intensity);
            mint.color.setRGB(.035, 1.3, .94).multiplyScalar(intensity);
            warm.color.setRGB(1.6, .77, .27).multiplyScalar(intensity);
            chase.forEach((m, i) => {
                const glow = reduced ? .85 : .66 + .34 * Math.sin(t * 7 - i * Math.PI / 2);
                m.color.setRGB(3, 1.55, .46).multiplyScalar(glow * intensity);
            });
        },
    };
}
