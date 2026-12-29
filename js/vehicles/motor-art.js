/* One sheet of signwriting for the fleet. Coordinates in pixels, with clear gutters between
   neighboring signs. Each car's badges and plates use one opaque cutout draw. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { loft } from "./coachwork.js";

const sheetHeight = 2048;
const spots = {
    fare: [4, 962, 720, 90],
    policeRear: [4, 1064, 720, 90],
    radio: [745, 962, 201, 95],
    precinct: [745, 1064, 201, 95],
    empire: [4, 1171, 395, 94],
    comet: [412, 1171, 395, 94],
    pane0: [4, 1282, 244, 200],
    pane1: [256, 1282, 244, 200],
    pane2: [508, 1282, 244, 200],
    pane3: [760, 1282, 244, 200],
    screen: [4, 1499, 480, 310],
    transit: [4, 1823, 1000, 85],
    cargo: [4, 1921, 1000, 100],
    checks: [0, 0, 1024, 40],
    cab: [4, 48, 352, 304],
    shield: [364, 48, 300, 300],
    taxi: [676, 218, 340, 120],
    bus: [4, 364, 1000, 136],
    delivery: [0, 520, 690, 316],
    express: [700, 520, 316, 316],
};
const ink = "#1d1918",
    bone = "#fff3d3",
    orange = "#ffc944",
    blue = "#102e40";
let atlas;
function board() {
    if (atlas) return atlas;
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = sheetHeight;
    const g = c.getContext("2d");
    function item(id, draw) {
        const [x, y, w, h] = spots[id];
        g.save();
        g.translate(x, y);
        g.beginPath();
        g.rect(0, 0, w, h);
        g.clip();
        g.textAlign = "center";
        g.textBaseline = "middle";
        draw(w, h);
        g.restore();
    }
    function label(str, x, y, size, color = ink, face = "Arial", width = 990) {
        g.fillStyle = color;
        g.font = "900 " + size + "px " + face;
        g.fillText(str, x, y, width);
    }
    function ring(x, y, r, width, color, fill) {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        g.lineWidth = width;
        g.strokeStyle = color;
        g.stroke();
    }
    item("checks", (w, h) => {
        for (let x = 0; x < 64; x++)
            for (let y = 0; y < 2; y++) {
                g.fillStyle = (x + y) % 2 ? bone : ink;
                g.fillRect(x * 16, y * 20, 16, 20);
            }
    });
    item("cab", (w, h) => {
        ring(w / 2, h / 2, 140, 12, ink, orange);
        ring(w / 2, h / 2, 122, 3, ink);
        label("M I D T O W N", 176, 88, 25, ink, "Arial", 188);
        g.fillStyle = ink;
        g.fillRect(5, 118, 342, 74);
        label("YELLOW CAB", 176, 158, 52, bone, "Arial", 321);
        label("✦  4 7  ✦", 176, 225, 35);
    });
    item("shield", (w, h) => {
        g.fillStyle = blue;
        g.strokeStyle = orange;
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(150, 7);
        g.lineTo(274, 39);
        g.quadraticCurveTo(279, 244, 150, 286);
        g.quadraticCurveTo(21, 244, 26, 39);
        g.closePath();
        g.fill();
        g.stroke();
        label("POLICE", 150, 80, 48, bone);
        label("★", 150, 167, 140, orange);
        label("47", 150, 244, 26, bone);
    });
    const numbers = { checker: "4Y·754", limo: "ML·904", sedan: "7K·234", van: "36·882", bus: "79·227", police: "P·4701" };
    Object.entries(numbers).forEach(([kind, number], i) => {
        spots["plate-" + kind] = [2 + i * 170, 860, 166, 80];
        item("plate-" + kind, (w, h) => {
            g.fillStyle = orange;
            g.fillRect(0, 0, w, h);
            g.lineWidth = 4;
            g.strokeStyle = ink;
            g.strokeRect(3, 3, w - 6, h - 6);
            label(number, w / 2, 33, 53, ink, "monospace", w - 16);
            label("N E W   Y O R K     •    54", w / 2, 65, 11, ink);
        });
    });
    item("taxi", (w, h) => {
        g.fillStyle = "#ffdb85";
        g.fillRect(0, 0, w, h);
        g.lineWidth = 6;
        g.strokeStyle = ink;
        g.strokeRect(5, 5, w - 10, h - 10);
        label("T A X I", w / 2, 66, 95, ink, "Arial", 302);
    });
    item("bus", (w, h) => {
        g.fillStyle = "#181819";
        g.fillRect(0, 0, w, h);
        g.fillStyle = orange;
        g.fillRect(0, 0, 162, h);
        label("47", 80, 75, 127, ink);
        label("CROSSTOWN", 582, 75, 131, bone, "Arial", 813);
    });
    item("delivery", (w, h) => {
        g.lineWidth = 8;
        g.strokeStyle = bone;
        g.strokeRect(9, 9, w - 18, h - 18);
        label("N O R T H   R I V E R", 345, 61, 42, orange);
        label("EXPRESS", 345, 164, 158, bone, "Georgia", 630);
        label("M I D T O W N   •   4 7 T H   S T", 345, 261, 29, bone);
    });
    item("express", (w, h) => {
        ring(157, 157, 142, 10, orange, blue);
        ring(157, 157, 123, 5, bone);
        label("M I D T O W N", 157, 87, 24, bone);
        label("47", 157, 166, 131, orange);
        label("T R A N S I T", 157, 236, 23, bone);
    });
    function strip(id, text, bg, fg) {
        item(id, (w, h) => {
            g.fillStyle = bg;
            g.fillRect(0, 0, w, h);
            g.strokeStyle = fg;
            g.lineWidth = 2;
            g.strokeRect(5, 5, w - 10, h - 10);
            label(text, w / 2, h * 0.55, h * 0.68, fg, "Arial", w - 24);
        });
    }
    strip("fare", "YELLOW CAB    •    MIDTOWN  4-7540", ink, orange);
    strip("policeRear", "P O L I C E     •     4 7", blue, bone);
    for (const [id, text] of [["comet", "Comet"], ["empire", "Empire"]]) {
        item(id, (w, h) => {
            g.fillStyle = id === "comet" ? bone : orange;
            g.font = "italic bold 78px Georgia, serif";
            g.fillText(text, w / 2, h * 0.48, w - 20);
        });
    }
    item("radio", (w, h) => {
        label("RADIO", w / 2, 24, 37, blue);
        label("PATROL", w / 2, 67, 45, blue, "Arial", w);
    });
    item("precinct", (w) => label("47", w / 2, 51, 100, blue));
    // Commercial windows are closed panels. Backlit interior views give
    // the bus passengers, poles and upholstery without adding a draw per bay.
    for (let i = 0; i < 4; i++) item("pane" + i, (w, h) => {
        const shade = g.createLinearGradient(0, 0, 0, h);
        shade.addColorStop(0, "#182431");
        shade.addColorStop(0.24, "#8a7259");
        shade.addColorStop(0.6, "#d89856");
        shade.addColorStop(0.69, "#42505a");
        shade.addColorStop(1, "#12151c");
        g.fillStyle = shade;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#904730";
        g.fillRect(0, 136, w, 25);
        g.fillStyle = "#301f25";
        g.fillRect(124, 27, 9, 112);
        g.fillStyle = "#f9c783";
        g.fillRect(12, 22, 194, 6);
        g.fillStyle = "#241b22";
        g.fillRect(0, 34, w, 8);
        for (const offset of [[128], [36, 142], [63], []][i]) {
            g.fillStyle = "#191c27";
            g.beginPath();
            g.ellipse(offset, 129, 28, 45, -0.17, 0, Math.PI * 2);
            g.ellipse(offset + 6, 89, 18, 22, -0.05, 0, Math.PI * 2);
            g.fill();
            g.fillRect(offset + 20, 84, 8, 9);
            if (offset % 2 === 0) {
                g.fillRect(offset - 27, 74, 67, 6);
                g.fillRect(offset - 13, 58, 40, 18);
            }
        }
        g.fillStyle = "#251e21";
        g.fillRect(0, 163, w, h);
        g.fillStyle = "#daa865";
        g.fillRect(0, 162, w, 4);
        const glaze = g.createLinearGradient(0, 0, w, h * 0.5);
        glaze.addColorStop(0, "#26768c55");
        glaze.addColorStop(0.56, "#89bdd16f");
        glaze.addColorStop(0.58, "#7fb6c63a");
        glaze.addColorStop(1, "#25516466");
        g.fillStyle = glaze;
        g.fillRect(0, 0, w, h);
    });
    item("screen", (w, h) => {
        const glass = g.createLinearGradient(0, 0, 0, h);
        glass.addColorStop(0, "#102531");
        glass.addColorStop(0.4, "#51788b");
        glass.addColorStop(0.72, "#233b49");
        glass.addColorStop(1, "#0a151f");
        g.fillStyle = glass;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#b8e4fb22";
        for (const x of [46, 125, 290, 380]) {
            g.beginPath();
            g.moveTo(x, 0);
            g.lineTo(x + 50, 0);
            g.lineTo(x - 66, h);
            g.lineTo(x - 116, h);
            g.fill();
        }
    });
    strip("transit", "M I D T O W N    T R A N S I T", blue, bone);
    strip("cargo", "N O R T H   R I V E R   •   EXPRESS", blue, bone);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    atlas = new THREE.MeshStandardMaterial({
        map: texture,
        alphaTest: 0.45,
        roughness: 0.4,
        emissiveMap: texture,
        emissive: 0x94907d,
    });
    return atlas;
}

export function signwriter(kind) {
    const pieces = [],
        material = board();
    function decal(id, rows, reverse = false) {
        const [x, y, w, h] = spots[id === "plate" ? "plate-" + kind : id],
            g = loft(rows, reverse);
        const uv = [];
        for (let i = 0; i < rows.length; i++) {
            const s = i / (rows.length - 1);
            const u = (x + 1 + (reverse ? 1 - s : s) * (w - 2)) / 1024;
            uv.push(u, 1 - (y + h - 1) / sheetHeight, u, 1 - (y + 1) / sheetHeight);
        }
        g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
        pieces.push(g);
    }
    function face(id, x, y, z, w, h, sign) {
        decal(
            id,
            [-1, 1].map((i) => [
                [x, y - h / 2, z + (i * w) / 2],
                [x, y + h / 2, z + (i * w) / 2],
            ]),
            sign > 0,
        );
    }
    return {
        decal,
        face,
        destination(front) {
            const g = new THREE.PlaneGeometry(1.826, 0.24);
            const uv = g.attributes.uv;
            const [x, y, w, h] = spots.bus;
            for (let i = 0; i < uv.count; i++) {
                uv.setXY(i, (x + 1 + uv.getX(i) * (w - 2)) / 1024, 1 - (y + 1 + (1 - uv.getY(i)) * (h - 2)) / sheetHeight);
            }
            const sign = new THREE.Mesh(g, material);
            sign.position.set(front + 0.016, 2.782, 0);
            sign.rotation.y = Math.PI / 2;
            return sign;
        },
        finish() {
            return new THREE.Mesh(mergeGeometries(pieces), material);
        },
    };
}
