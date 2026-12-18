import * as THREE from "three";

function canvasTex(draw, size = 256, repeatX = 1, repeatY = 1) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    draw(c.getContext("2d"), size);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
}

/* PBR companions for a canvas texture: a normal map from its luminance (dark joints and cracks sink, faces
   stand proud) and a roughness map. Stored on texture.userData.pbr; render/materials.js wires them up and
   maps them at real-world size (worldTile metres per tile). */
export function withPbr(tex, { worldTile, strength = 2.2, rough = [0.82, 0.12], roughFn = null, size = 256 } = {}) {
    const src = tex.image, s = Math.min(size, src.width);
    const c = document.createElement("canvas");
    c.width = c.height = s;
    const g = c.getContext("2d");
    g.drawImage(src, 0, 0, s, s);
    const px = g.getImageData(0, 0, s, s).data;
    const h = new Float32Array(s * s);
    for (let i = 0; i < s * s; i++) h[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255;
    const at = (x, y) => h[((y + s) % s) * s + ((x + s) % s)];
    const nImg = g.createImageData(s, s), rImg = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1)) * strength;
        const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1)) * strength;
        const inv = 1 / Math.hypot(dx, dy, 1), i = (y * s + x) * 4;
        nImg.data[i] = (-dx * inv * 0.5 + 0.5) * 255;
        nImg.data[i + 1] = (dy * inv * 0.5 + 0.5) * 255;
        nImg.data[i + 2] = (inv * 0.5 + 0.5) * 255;
        nImg.data[i + 3] = 255;
        const r = roughFn ? roughFn(x / s, y / s, at(x, y)) : rough[0] + (1 - at(x, y)) * rough[1];
        rImg.data[i] = rImg.data[i + 1] = rImg.data[i + 2] = Math.max(0, Math.min(1, r)) * 255;
        rImg.data[i + 3] = 255;
    }
    const mk = (img) => {
        const cc = document.createElement("canvas");
        cc.width = cc.height = s;
        cc.getContext("2d").putImageData(img, 0, 0);
        const t = new THREE.CanvasTexture(cc);
        t.colorSpace = THREE.NoColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 8;
        return t;
    };
    tex.userData.pbr = { normalMap: mk(nImg), roughnessMap: mk(rImg), worldTile };
    return tex;
}

// Puddle mask: wet low spots are near-mirror, the crown of the road is merely damp.
function puddleRough(u, v, lum) {
    const n = Math.sin(u * 37.1 + Math.sin(v * 11.3) * 2.1) * Math.sin(v * 29.7 + Math.sin(u * 7.9) * 1.7)
        + 0.5 * Math.sin(u * 91.3 + v * 47.9) * Math.sin(v * 83.1 - u * 13.7);
    const puddle = Math.max(0, Math.min(1, (n - 0.35) * 2.2));
    return 0.64 + lum * 0.2 - puddle * 0.46;
}

// Running bond with courses carried across the tile boundary. Speckles live in
// the colour map, while the lower resolution height map keeps the joints soft.
export function masonry(g, size, mortar, face, cols, rows, seed = 71) {
    const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
    const w = size / cols, h = size / rows, gap = Math.max(0.4, h * .085);
    g.fillStyle = mortar;
    g.fillRect(0, 0, size, size);
    for (let row = 0; row < rows; row++) {
        const y = row * h;
        for (let i = 0; i < cols; i++) {
            const tone = Math.round(20 * random() - 8 - (random() < .08 ? 12 : 0));
            const x = w * (i + (row % 2) * .5);
            const brick = left => {
                g.fillStyle = shade(face, tone);
                g.fillRect(left + gap / 2, y + gap / 2, w - gap, h - gap);
                g.fillStyle = "rgba(255,227,200,.10)";
                g.fillRect(left + gap, y + gap / 2, w - 2 * gap, gap / 2);
                g.fillStyle = "rgba(20,8,6,.18)";
                g.fillRect(left + gap, y + h - 1.5 * gap, w - 2 * gap, gap);
            };
            brick(x);
            if (x + w > size) brick(x - size);
        }
    }
    for (let i = 0; i < size * 15; i++) {
        g.fillStyle = i % 2 ? "rgba(250,230,193,.09)" : "rgba(24,12,7,.12)";
        g.fillRect(random() * size, random() * size, random() * 3, 1);
    }
}

export function brickTex(mortar = "#513d34", brick = "#935747", size = 512) {
    return withPbr(canvasTex((g, s) => masonry(g, s, mortar, brick, 10, 26),
        size, 6, 10), { worldTile: [2.2, 2.08], strength: 1.55, rough: [.76, .19] });
}

export function darkBrickTex() {
    return brickTex("#352b2c", "#62433b", 256);
}

export function asphaltTex() {
    return withPbr(canvasTex((g, s) => {
        g.fillStyle = "#1a1a1e";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 2200; i++) {
            const n = Math.random();
            g.fillStyle = `rgba(${36 + n * 50},${40 + n * 46},${48 + n * 52},${0.12 + n * 0.32})`;
            g.fillRect(Math.random() * s, Math.random() * s, 2, 2);
        }
        g.fillStyle = "rgba(180,200,220,0.07)";
        for (let i = 0; i < 40; i++) {
            g.beginPath();
            g.ellipse(Math.random() * s, Math.random() * s, 18 + Math.random() * 24, 6 + Math.random() * 10, Math.random(), 0, Math.PI * 2);
            g.fill();
        }
        // Tar-sealed cracks (the lane paint is real geometry now, not part of the tile).
        g.strokeStyle = "rgba(8,8,10,0.55)";
        g.lineWidth = 2;
        for (let i = 0; i < 9; i++) {
            let x = Math.random() * s, y = Math.random() * s;
            g.beginPath();
            g.moveTo(x, y);
            for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); }
            g.stroke();
        }
    }, 512, 8, 2), { worldTile: [7, 7], strength: 1.4, roughFn: puddleRough });
}

export function sidewalkTex() {
    return withPbr(canvasTex((g, s) => {
        g.fillStyle = "#3a3a40";
        g.fillRect(0, 0, s, s);
        g.strokeStyle = "#2a2a30";
        g.lineWidth = 3;
        g.strokeRect(2, 2, s - 4, s - 4);
        g.strokeRect(s / 2, 2, 1, s - 4);
        g.strokeRect(2, s / 2, s - 4, 1);
        for (let i = 0; i < 140; i++) {
            g.fillStyle = `rgba(0,0,0,${Math.random() * 0.18})`;
            g.fillRect(Math.random() * s, Math.random() * s, 8, 2);
        }
        g.fillStyle = "rgba(200,210,220,0.05)";
        for (let i = 0; i < 18; i++) g.fillRect(Math.random() * s, Math.random() * s, 22, 3);
    }, 512, 4, 4), { worldTile: [3, 3], strength: 2.6, rough: [0.72, 0.25] });
}

// Draw the interior separately from the frame so apartment lights never
// illuminate the sash, even on a tiny distant building's emissive map.
export function roomPane(g, x, y, w, h, color, variant, grid = false) {
    g.save();
    g.translate(x, y);
    g.scale(w / 100, h / 100);
    const lit = color !== null;
    const light = g.createRadialGradient(variant % 2 ? 76 : 25, 45, 8, 50, 38, 82);
    light.addColorStop(0, color || "#405069");
    light.addColorStop(1, lit ? "#663835" : "#121925");
    g.fillStyle = light;
    g.fillRect(0, 0, 100, 100);
    if (lit) {
        const blind = [0, 16, 33, 52][variant % 4];
        g.fillStyle = "#512c2870";
        g.fillRect(0, 0, 100, blind);
        for (let i = 2; i < blind; i += 5) g.fillRect(0, i, 100, 1.5);
        if (!grid) {
            g.fillStyle = "#36171999";
            g.fillRect(0, 0, 7 + variant % 6 * 2, 100);
            g.fillRect(83, 0, 17, 100);
            // A lampshade, stem and cabinet in the foreground.
            if (variant % 3 === 0) {
                g.fillStyle = "#392124";
                g.fillRect(55, 84, 45, 16);
                g.fillRect(69, 71, 3, 15);
                g.fillStyle = "#ffefb6";
                g.beginPath();
                g.moveTo(58, 73); g.lineTo(65, 58); g.lineTo(77, 58); g.lineTo(84, 73);
                g.fill();
            }
        }
    } else {
        g.fillStyle = "#aacbde1a";
        g.beginPath();
        g.moveTo(0, 53); g.lineTo(100, 14); g.lineTo(100, 30); g.lineTo(0, 69);
        g.fill();
    }
    g.fillStyle = lit ? "#271e22" : "#111419";
    const cols = grid ? 4 : 2, rows = grid ? 3 : 2;
    for (let i = 1; i < cols; i++) g.fillRect(100 * i / cols - 2, 0, 4, 100);
    for (let i = 1; i < rows; i++) g.fillRect(0, 100 * i / rows - 2, 100, 4);
    g.restore();
}

export function windowPaneTex(kind = "on") {
    const tint = kind === "on" ? "#ffe4af" : kind === "warm" ? "#ffae67" : null;
    const tex = canvasTex((g, s) => {
        g.fillStyle = "#16151a";
        g.fillRect(0, 0, s, s);
        g.fillStyle = "#635448";
        g.fillRect(6, 6, s - 12, s - 12);
        g.fillStyle = "#302828";
        g.fillRect(13, 13, s - 26, s - 26);
        roomPane(g, 20, 20, s - 40, s - 40, tint, kind === "on" ? 1 : 6);
        g.fillStyle = "#8a806d";
        g.fillRect(5, s - 13, s - 10, 9);
    });
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
}

export function stoneTex() {
    return withPbr(canvasTex((g, size) => masonry(g, size, "#9b8d7e", "#beae94", 4, 8),
        256, 4, 6), { worldTile: [3.2, 3.2], strength: 1.65, rough: [.75, .15] });
}

export function plasterTex() {
    return withPbr(canvasTex((g, s) => {
        g.fillStyle = "#c9b79a";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 400; i++) {
            g.fillStyle = `rgba(80,60,40,${Math.random() * 0.08})`;
            g.fillRect(Math.random() * s, Math.random() * s, 3, 3);
        }
    }, 128, 4, 4), { worldTile: [1.6, 1.6], strength: 1.2, rough: [0.84, 0.1], size: 128 });
}

export function woodTex() {
    return canvasTex((g, s) => {
        g.fillStyle = "#3a2418";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 18; i++) {
            g.strokeStyle = `rgba(20,10,6,${0.15 + Math.random() * 0.2})`;
            g.lineWidth = 2 + Math.random() * 3;
            g.beginPath();
            g.moveTo(0, i * (s / 18));
            g.bezierCurveTo(s * 0.3, i * (s / 18) + 4, s * 0.7, i * (s / 18) - 4, s, i * (s / 18));
            g.stroke();
        }
    }, 128, 2, 4);
}

export function carpetTex() {
    return canvasTex((g, s) => {
        g.fillStyle = "#4a1420";
        g.fillRect(0, 0, s, s);
        g.strokeStyle = "rgba(200,160,70,0.35)";
        g.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const x = i * (s / 4) + s / 8;
                const y = j * (s / 4) + s / 8;
                g.beginPath();
                g.moveTo(x, y - 18);
                g.lineTo(x + 14, y);
                g.lineTo(x, y + 18);
                g.lineTo(x - 14, y);
                g.closePath();
                g.stroke();
            }
        }
    }, 256, 6, 6);
}

export function damaskTex() {
    return canvasTex((g, s) => {
        g.fillStyle = "#5a2030";
        g.fillRect(0, 0, s, s);
        g.fillStyle = "rgba(180,120,60,0.18)";
        for (let i = 0; i < 6; i++) {
            for (let j = 0; j < 6; j++) {
                g.beginPath();
                g.arc(i * 44 + 20, j * 44 + 20, 10, 0, Math.PI * 2);
                g.fill();
            }
        }
    }, 256, 3, 3);
}

export function checkerTex() {
    return canvasTex((g, s) => {
        const n = 8;
        const w = s / n;
        for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
                g.fillStyle = (x + y) % 2 ? "#111111" : "#f5c518";
                g.fillRect(x * w, y * w, w, w);
            }
        }
    }, 128, 4, 1);
}

function shade(hex, d) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + d));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + d));
    const b = Math.max(0, Math.min(255, (n & 255) + d));
    return `rgb(${r},${g},${b})`;
}

export function gazetteTex() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 640;
    const g = c.getContext("2d");
    g.fillStyle = "#d8c9a4";
    g.fillRect(0, 0, 512, 640);
    g.fillStyle = "#1a120c";
    g.font = "bold 42px Georgia, serif";
    g.textAlign = "center";
    g.fillText("MIDTOWN GAZETTE", 256, 58);
    g.font = "16px Georgia, serif";
    g.fillText("FRIDAY, NOVEMBER 12, 1954   FIVE CENTS", 256, 86);
    g.fillRect(24, 98, 464, 3);
    g.font = "bold 28px Georgia, serif";
    g.textAlign = "left";
    wrap(g, "ILLEGAL LEDS IN 47TH ST. BASEMENT", 28, 140, 456, 32);
    g.font = "16px Georgia, serif";
    wrap(g, "A nightclub that refuses the decade. Rain continues. Pie prices stable. Officer declines comment.", 28, 240, 456, 22);
    g.fillRect(28, 340, 200, 8);
    g.fillRect(28, 360, 180, 8);
    g.fillRect(28, 380, 210, 8);
    g.fillRect(260, 340, 200, 8);
    g.fillRect(260, 360, 170, 8);
    g.fillRect(260, 380, 190, 8);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function wrap(g, text, x, y, maxW, lh) {
    const words = text.split(" ");
    let line = "";
    let yy = y;
    for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (g.measureText(test).width > maxW) {
            g.fillText(line, x, yy);
            line = w;
            yy += lh;
        } else line = test;
    }
    if (line) g.fillText(line, x, yy);
}
