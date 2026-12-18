/* A single sheet of painted window displays for the closed shops. Each
   panel sits behind physical street-side pilasters and a projecting cornice.
   Slots run left to right on each row in the atlas. */
import * as THREE from "three";

const shops = [
    ["ARCADE BOOKS", "#173741", "#ffe3a4", "books"],
    ["M A R L O W E", "#541c28", "#ffd9ae", "hats"],
    ["TONE • RADIO", "#0d4040", "#9cfff2", "radio"],
    ["R O Y A L   T E A", "#4a271c", "#ffdfae", "tins"],
    ["STAR ELECTRIC", "#182839", "#acd8ff", "radio"],
    ["WINES  &  SPIRITS", "#354128", "#ffd096", "bottles"],
    ["GABLE’S", "#162934", "#e4f3ef", "hats"],
    ["FINE FABRICS", "#47283c", "#ffe9c8", "cloth"],
    ["SYLVAN • GIFTS", "#47231a", "#ffc169", "tins"],
    ["PARK MILLINERY", "#572338", "#ffc8dd", "hats"],
    ["LOGAN & SONS", "#2f3036", "#ffd692", "books"],
    ["THE APOTHECARY", "#113836", "#c7fff7", "bottles"],
    ["FRESH BREAD", "#803923", "#ffdea0", "bakery"],
    ["FLOWERS", "#304538", "#ffe6d0", "flowers"],
    ["WONDER TOYS", "#17263e", "#ffd48b", "toys"],
    ["THE LANTERN", "#352220", "#ffbe74", "lounge"],
];
const W = 512, H = 320, columns = 4;
const cloth = ["#a54433", "#376865", "#553534", "#c47748", "#454457", "#d6b979", "#416083"];
const pick = n => cloth[n % cloth.length];

function paint(g, [name, bg, light, stock], seed) {
    const rect = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
    const ellipse = (color, x, y, rx, ry) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI); g.fill(); };
    const dark = "#23181d", edge = "#c19867";
    rect(bg, 0, 0, W, H);
    g.strokeStyle = edge;
    g.lineWidth = 2;
    g.strokeRect(10, 9, 492, 53);
    g.font = seed % 2 ? "bold 33px Georgia, serif" : "900 34px Arial, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = light; g.shadowBlur = 10; g.fillStyle = light;
    g.fillText(name, 256, 38, W - 68);
    g.shadowBlur = 0;
    rect(dark, 8, 69, 496, 208);
    for (let i = 0; i < 3; i++) {
        const x = 15 + i * 163;
        const glow = g.createRadialGradient(x + 78, 110, 8, x + 78, 130, 172);
        glow.addColorStop(0, light);
        glow.addColorStop(.5, "#bf7750");
        glow.addColorStop(1, "#552726");
        rect(glow, x, 75, 156, 195);
        rect("#52272470", x, 75, 9, 195);
        rect("#fcf2cb", x + 38, 78, 80, 3);
        for (let n = 0; n < 3; n++) {
            const y = 267 - n * 53;
            const variant = seed * 37 + i * 5 + n * 3;
            if (stock === "lounge") {
                if (n) continue;
                rect("#702621", x, 106, 23, 162);
                rect("#702621", x + 134, 106, 22, 162);
                for (const a of [45, 111]) {
                    rect(dark, x + a - 14, y - 43, 28, 43);
                    rect("#7f3c38", x + a - 11, y - 41, 22, 33);
                }
                rect(dark, x + 74, y - 31, 8, 31);
                rect(dark, x + 30, y - 34, 96, 7);
                rect(edge, x + 76, y - 68, 4, 34);
                ellipse("#fff0b3", x + 78, y - 76, 24, 16);
                rect("#fff0b3", x + 54, y - 74, 48, 7);
            } else if (stock === "flowers") {
                for (const a of [36, 79, 122]) {
                    rect("#435638", x + a - 6, y - 31, 12, 29);
                    rect("#8b5031", x + a - 12, y - 19, 24, 20);
                    for (let k = -1; k <= 1; k++) {
                        const u = x + a + k * 11, v = y - 39 + 6 * Math.abs(k);
                        ellipse(["#af2330","#f3cf6f","#f1a5b0"][(a + variant + k) % 3], u, v, 9, 9);
                        ellipse("#ffeea2", u, v, 3, 3);
                    }
                }
            } else if (stock === "bakery") {
                for (const a of [42, 114]) {
                    const v = y - 14 - (variant + a) % 9;
                    if ((n + i + (a > 50 ? 1 : 0)) % 3 === 1) {
                        rect("#87462d", x + a - 28, y - 30, 56, 30);
                        rect("#ffe2ad", x + a - 30, y - 33, 60, 8);
                        rect("#f7c292", x + a - 28, y - 16, 56, 4);
                        for (const d of [-16, 0, 16]) ellipse("#993b37", x + a + d, y - 36, 5, 5);
                        continue;
                    }
                    ellipse("#7c4027", x + a, y - 13, 33, 15);
                    ellipse("#e09d53", x + a, v, 31, 15);
                    for (const j of [-11, 0, 11]) ellipse("#f7cc84", x + a + j, v - 5, 3, 9);
                }
            } else if (stock === "toys") {
                for (const a of [36, 79, 122]) {
                    const colour = pick(variant + a);
                    if ((i + n + a) % 2) {
                        // Tin wind-up robots among the soft toys.
                        rect(colour, x + a - 14, y - 26, 28, 23);
                        rect(dark, x + a - 13, y - 45, 26, 19);
                        for (const j of [-6, 6]) {
                            ellipse("#ffd991", x + a + j, y - 35, 3, 3);
                            rect(dark, x + a + j - 4, y - 7, 8, 7);
                        }
                        for (const d of [20, 16, 12]) rect(edge, x + a - 9, y - d, 18, 2);
                        continue;
                    }
                    for (const j of [-9, 9]) ellipse("#643927", x + a + j, y - 35, 7, 7);
                    ellipse("#bf8053", x + a, y - 14, 15, 15);
                    ellipse("#c78b5f", x + a, y - 28, 13, 12);
                    for (const j of [-5, 5]) ellipse(dark, x + a + j, y - 29, 2, 2);
                    ellipse("#ffe4bd", x + a, y - 23, 7, 4);
                    ellipse(dark, x + a, y - 24, 3, 2);
                    rect(colour, x + a - 14, y - 17, 28, 5);
                }
            } else if (stock === "hats") {
                rect(dark, x + 74, y - 36, 6, 36);
                const color = pick(variant);
                ellipse(color, x + 78, y - 19, 60, 9);
                ellipse(color, x + 78, y - 30, 33, 16);
                rect(color, x + 45, y - 28, 66, 10);
                rect(dark, x + 45, y - 24, 66, 5);
            } else if (stock === "radio") {
                rect(["#542e23", "#452434", "#3e2325"][variant % 3], x + 22, y - 49, 112, 49);
                rect(["#c38350","#c5a578","#a87248","#c78e69"][variant % 4], x + 25, y - 46, 106, 41);
                for (let k = 0; k < 7; k++) rect(dark, x + 30, y - 42 + k * 5, 47, 2);
                rect(dark, x + 80, y - 42, 46, 12);
                rect("#ffdd99", x + 83, y - 39, 40, 6);
                for (const a of [89, 116]) ellipse(dark, x + a, y - 17, 7, 7);
            } else {
                const nItems = { books: 14, cloth: 7, tins: 5, bottles: 6 }[stock];
                const slot = 144 / nItems;
                for (let j = 0; j < nItems; j++) {
                    const u = x + 6 + j * slot, height = 29 + (variant + 13 * j) % 18;
                    const tone = pick(variant + j * 9);
                    if (stock === "bottles") {
                        rect("#313227", u + 4, y - 32, 16, 32);
                        rect("#313227", u + 9, y - 43, 6, 11);
                        rect(tone, u + 4, y - 24, 16, 17);
                        rect("#ffd49d", u + 5, y - 21, 14, 6);
                    } else {
                        rect(tone, u, y - height, slot - 1, height);
                        rect("#1a15165c", u + slot * .7, y - height, slot * .3, height);
                        for (const dy of [6, height - 4]) rect("#ffd29c", u, y - dy, slot - 2, 2);
                        if (stock === "tins") rect("#fee2ad", u + 3, y - 22, slot - 7, 9);
                    }
                }
            }
            rect(dark, x, y, 156, 6);
            rect(edge, x, y, 156, 1.5);
        }
        rect(dark, x, 100, 156, 6);
        for (let k = 1; k <= 3; k++) rect(dark, x + k * 39, 75, 3, 28);
        const shine = g.createLinearGradient(x, 115, x + 145, 170);
        shine.addColorStop(0, "#181a2a22"); shine.addColorStop(.4, "#cfe8f129");
        shine.addColorStop(.42, "#24263d16"); shine.addColorStop(1, "#14223d88");
        rect(shine, x, 74, 156, 196);
        g.strokeRect(x, 285, 156, 24);
    }
    rect(edge, 0, 68, W, 3);
    rect(edge, 0, 275, W, 3);
}

let sheet;
export function windowDisplays() {
    const rows = Math.ceil(shops.length / columns);
    if (!sheet) {
        const c = document.createElement("canvas");
        c.width = W * columns; c.height = H * rows;
        const g = c.getContext("2d");
        const glass = [];
        const panels = shops.map((shop, i) => {
            const x = (i % columns) * W, y = Math.floor(i / columns) * H;
            g.save();
            g.translate(x, y);
            paint(g, shop, i);
            g.restore();
            const panel = new THREE.PlaneGeometry();
            const uv = panel.attributes.uv;
            for (let j = 0; j < uv.count; j++) {
                uv.setXY(j, (x + 2 + (W - 4) * uv.getX(j)) / c.width,
                    1 - (y + 2 + (1 - uv.getY(j)) * (H - 4)) / c.height);
            }
            // East Side shops carry a separate name board. Keep only the glass.
            const bare = panel.clone(), cropped = bare.attributes.uv;
            for (let j = 0; j < cropped.count; j++) {
                cropped.setY(j, 1 - (y + (j < 2 ? 70 : 275)) / c.height);
            }
            glass.push(bare);
            return panel;
        });
        const map = new THREE.CanvasTexture(c);
        map.colorSpace = THREE.SRGBColorSpace;
        map.anisotropy = 8;
        sheet = { panels, glass, map };
    }
    const { panels, glass, map } = sheet;
    const material = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, roughness: .3 });
    return {
        material,
        add(batch, index, x, y, z, w, h, yaw) {
            batch.geo(material, panels[index % panels.length], x, y, z, w, h, 1, yaw);
        },
        window(batch, index, x, y, z, w, h, yaw) {
            batch.geo(material, glass[index], x, y, z, w, h, 1, yaw);
        },
    };
}
