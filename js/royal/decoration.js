import * as THREE from "three";

// Painted in linear dimensions, including a baked wash from each wall light.
// Use a single plate for every bay on either side of the house.
function plate(width, height, low, draw) {
    const canvas = document.createElement("canvas");
    const scale = low ? 0.5 : 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    draw(ctx);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
}

export function panel(low) {
    return plate(512, 1024, low, (c) => {
        const ink = "#e8ac57",
            shade = "#904e2a";
        c.fillStyle = "#210c19";
        c.fillRect(0, 0, 512, 1024);
        c.translate(256, 0);
        c.strokeStyle = shade;
        for (let x = -224; x <= 224; x += 16) {
            c.lineWidth = x % 64 === 0 ? 3 : 1;
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, 990);
            c.stroke();
        }
        for (const [r, y] of [
            [215, 355],
            [196, 363],
            [186, 368],
        ]) {
            c.beginPath();
            c.moveTo(-r, 984);
            c.lineTo(-r, y);
            c.arc(0, y, r, Math.PI, 2 * Math.PI);
            c.lineTo(r, 984);
            c.closePath();
            c.lineWidth = r === 196 ? 9 : 2;
            c.strokeStyle = r === 196 ? shade : ink;
            c.stroke();
            c.fillStyle = "#360c19";
            c.fill();
        }
        for (const sign of [-1, 1]) {
            c.save();
            c.scale(sign, 1);
            c.lineWidth = 3;
            for (let i = 9; i >= 0; i--) {
                const x = 18 * i;
                const y = 185 + i * i * 3.85;
                c.beginPath();
                c.moveTo(0, 791);
                c.lineTo(x + 11, y + 31);
                c.lineTo(x, y);
                c.lineTo(x - 8, y + 22);
                c.closePath();
                c.fillStyle = i % 2 ? "#5c2218" : "#43121b";
                c.fill();
                c.strokeStyle = i % 2 ? ink : shade;
                c.stroke();
            }
            for (let i = 0; i < 4; i++) {
                c.beginPath();
                c.moveTo(0, 641 + i * 34);
                c.lineTo(174, 420 + i * 69);
                c.lineTo(174, 478 + i * 62);
                c.lineTo(0, 701 + i * 30);
                c.closePath();
                c.fillStyle = "#5f211e";
                c.fill();
                c.strokeStyle = ink;
                c.stroke();
                c.beginPath();
                c.moveTo(0, 780 + i * 31);
                c.lineTo(174, 599 + i * 52);
                c.lineTo(174, 950);
                c.stroke();
            }
            c.restore();
        }
        c.fillStyle = ink;
        for (let y of [35, 48, 976, 996]) c.fillRect(-256, y, 512, 4);
        const g = c.createRadialGradient(0, 729, 10, 0, 729, 290);
        g.addColorStop(0, "#ffce6c");
        g.addColorStop(0.32, "#ff941b92");
        g.addColorStop(1, "#ff750000");
        c.fillStyle = g;
        c.fillRect(-256, 0, 512, 1024);
    });
}

// Velvet highlights run vertically along deep folds. A bullion cord
// follows the tucked hem and a second, finer cord sits just above it.
export function velvet(low) {
    return plate(512, 1024, low, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 1024);
        for (const [p, col] of [
            [0, "#250812"],
            [0.2, "#700a1b"],
            [0.45, "#b81824"],
            [0.67, "#8a0714"],
            [0.9, "#320514"],
            [1, "#780919"],
        ])
            g.addColorStop(p, col);
        c.fillStyle = g;
        c.fillRect(0, 0, 512, 1024);
        for (let i = 0; i < 8; i++) {
            const a = Math.floor(i * 64),
                d = c.createLinearGradient(a, 0, a + 64, 0);
            for (const [p, col] of [
                [0, "#160009b0"],
                [0.1, "#150211d8"],
                [0.39, "#49091322"],
                [0.56, "#ff493933"],
                [0.69, "#66081322"],
                [1, "#160009b0"],
            ])
                d.addColorStop(p, col);
            c.fillStyle = d;
            c.fillRect(a, 0, 64, 1024);
        }
        for (const y of [962, 976, 982]) {
            c.fillStyle = y === 982 ? "#dc8732" : "#f5c673";
            c.fillRect(0, y, 512, 4);
        }
        c.fillStyle = "#d69742";
        for (let x = 0; x < 512; x += 4) c.fillRect(x, 985, 2, 39);
    });
}

export function glow() {
    return plate(128, 128, false, (c) => {
        const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        for (const [p, col] of [
            [0, "#fffadc"],
            [0.15, "#ffb3458a"],
            [0.4, "#ff8e2c28"],
            [1, "#ff740000"],
        ])
            grad.addColorStop(p, col);
        c.fillStyle = grad;
        c.fillRect(0, 0, 128, 128);
    });
}

export function medallion(low) {
    return plate(512, 512, low, (c) => {
        c.translate(256, 256);
        const brass = "#c17d43";
        const light = c.createRadialGradient(0, 0, 0, 0, 0, 342);
        light.addColorStop(0, "#d57415");
        light.addColorStop(0.35, "#65272c");
        light.addColorStop(0.8, "#230f20");
        light.addColorStop(1, "#190816");
        c.fillStyle = light;
        c.fillRect(-256, -256, 512, 512);
        c.strokeStyle = brass;
        c.lineWidth = 4;
        c.strokeRect(-247, -247, 494, 494);
        for (let k = 0; k < 4; k++) c.strokeRect(-232 + k * 12, -232 + k * 12, 464 - 24 * k, 464 - 24 * k);
        for (let i = 0; i < 32; i++) {
            c.rotate(Math.PI / 16);
            c.fillStyle = i % 2 ? "#5c2320" : "#3a1120";
            c.strokeStyle = i % 2 ? "#ac7143" : "#eba456";
            c.beginPath();
            c.moveTo(0, -44);
            c.lineTo(-19, -149);
            c.lineTo(0, i % 2 ? -220 : -182);
            c.lineTo(19, -149);
            c.closePath();
            c.fill();
            c.stroke();
        }
        for (const r of [149, 141, 58, 42, 32, 19]) {
            c.strokeStyle = r < 58 ? "#ffa952" : brass;
            c.lineWidth = r < 60 ? 6 : 3;
            c.beginPath();
            c.arc(0, 0, r, 0, Math.PI * 2);
            c.stroke();
        }
    });
}
