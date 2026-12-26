import * as THREE from "three";

function texture(width, height, low, paint) {
    const c = document.createElement("canvas"),
        scale = low ? 0.5 : 1;
    c.width = width * scale;
    c.height = height * scale;
    const g = c.getContext("2d");
    g.scale(scale, scale);
    paint(g);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = low ? 2 : 8;
    return map;
}

// Longitudinal mahogany veneer. The deck UVs follow the boat's centreline
// rather than each panel so the grain continues through the engine hatch.
export function mahogany(low) {
    let seed = 1954;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return texture(1024, 2048, low, (g) => {
        const width = 1024 / 17;
        for (let i = 0; i < 17; i++) {
            g.save();
            g.translate(i * width, 0);
            const tone = Math.floor(rand() * 20);
            g.fillStyle = "rgb(" + (165 + tone) + "," + (69 + tone) + "," + (29 + tone) + ")";
            g.fillRect(0, 0, width + 2, 2048);
            g.beginPath();
            g.rect(0, 0, width, 2048);
            g.clip();
            const shift = rand() * 7;
            for (let j = 0; j < 120; j++) {
                const ox = rand() * width,
                    oy = rand() * 2540 - 540;
                const length = 140 + rand() * 1600;
                g.strokeStyle = rand() < 0.5 ? "#55200e45" : "#ffbb752a";
                g.lineWidth = 0.5 + rand() * 2.1;
                g.beginPath();
                for (let y = oy; y < oy + length; y += 23) {
                    const x = ox + 2.5 * Math.sin(shift + y / 120 + ox / 49) + 0.6 * Math.sin(shift + y * 0.05);
                    g.lineTo(x, y);
                }
                g.stroke();
            }
            g.fillStyle = "#381c12";
            g.fillRect(0, 0, 4, 2048);
            g.fillStyle = "#ffdc99";
            g.fillRect(1, 0, 2, 2048);
            g.restore();
        }
    });
}

export function nameplate(low) {
    return texture(1024, 1024, low, (g) => {
        const gold = "#ffbf63",
            bone = "#fff4ce",
            ink = "#071525",
            aqua = "#9cffe8";
        const line = (x, y, a, b, w, c) => {
            g.strokeStyle = c;
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(a, b);
            g.stroke();
        };
        const disc = (x, y, r, c) => {
            g.fillStyle = c;
            g.beginPath();
            g.arc(x, y, r, 0, 2 * Math.PI);
            g.fill();
        };
        const type = (s, x, y, w, c, style) => {
            g.font = style;
            g.fillStyle = c;
            g.textBaseline = "middle";
            g.textAlign = "center";
            g.fillText(s, x, y, w);
        };
        const script = "italic bold 145px Georgia,serif";
        const dial = (x, y, r, max, label, minor) => {
            g.save();
            g.translate(x, y);
            g.scale(r / 200, r / 200);
            disc(0, 0, 200, ink);
            disc(0, 0, 195, "#ffe9bc");
            disc(0, 0, 191, "#152733");
            disc(0, 0, 186, ink);
            const divisions = minor ? 4 : 6;
            for (let i = 0; i <= divisions * 5; i++) {
                const a = -2.23 + (4.46 * i) / (divisions * 5);
                const c = Math.cos(a),
                    s = Math.sin(a),
                    major = !(i % 5),
                    tick = major ? 143 : 156;
                const color = i >= divisions * 5 - 4 ? "#ff764e" : bone;
                line(172 * s, -172 * c, tick * s, -tick * c, major ? 8 : 4, color);
                if (major) type(Math.round((max * i) / (divisions * 5)), 116 * s, -116 * c, 64, aqua, "bold 42px Arial");
            }
            type(label, 0, 64, 170, gold, "bold 32px Arial");
            type("N. R. M.", 0, 127, 119, bone, "bold 21px Georgia");
            g.restore();
        };
        g.fillStyle = ink;
        g.fillRect(0, 0, 1024, 1024);
        dial(225, 225, 220, 60, "MPH");
        dial(590, 145, 140, 60, "RPM × 100");
        dial(879, 145, 140, 100, "OIL", true);
        for (const s of [-1, 1])
            for (let i = 0; i < 3; i++)
                line(733 + s * 141, 348 + i * 11, 733 + s * (247 - i * 17), 348 + i * 11, 4, i === 1 ? gold : bone);
        type("Bluebird", 733, 349, 256, bone, "italic bold 70px Georgia, serif");
        type("N O R T H   R I V E R   M A R I N E", 733, 416, 350, aqua, "bold 17px Arial");
        // The transom plate and a two-colour yacht burgee share the gauge atlas.
        g.fillStyle = "#071c2b";
        g.fillRect(0, 454, 1024, 271);
        g.strokeStyle = gold;
        g.lineWidth = 9;
        g.strokeRect(9, 463, 1006, 251);
        for (const s of [-1, 1]) {
            for (let i = 0; i < 3; i++)
                line(512 + s * 326, 526 + i * 21, 512 + s * (455 - i * 22), 526 + i * 21, 9, i === 1 ? gold : aqua);
            disc(512 + s * 415, 635, 7, bone);
        }
        type("Bluebird", 512, 553, 632, bone, script);
        type("✦    P I E R   4 7     •     N E W   Y O R K    ✦", 512, 660, 784, gold, "bold 38px Arial");
        g.fillStyle = "#d32d32";
        g.fillRect(0, 731, 1024, 293);
        g.fillStyle = bone;
        g.fillRect(0, 747, 1024, 255);
        g.fillStyle = "#0b2b56";
        g.fillRect(0, 769, 1024, 213);
        g.fillStyle = "#d32d32";
        g.fillRect(0, 731, 288, 300);
        type("★", 144, 874, 205, bone, "174px Arial");
        type("47", 456, 875, 235, bone, "bold 159px Georgia");
        for (let i = -1; i <= 1; i++) line(612, 875 + i * 34, 915 - Math.abs(i) * 79, 875 + i * 34, 11, gold);
    });
}
