import * as THREE from "three";
import { masonry, roomPane, withPbr } from "../textures.js";

const surfaces = {
    brick:     { wall: "#924a36", mortar: "#594139", frame: "#302120", sill: "#c5a785", glass: [66, 75] },
    dark:      { wall: "#614339", mortar: "#413434", frame: "#141012", sill: "#a89a80", glass: [61, 79] },
    limestone: { wall: "#c9b994", mortar: "#a8987a", frame: "#3a3228", sill: "#e6dcc4", glass: [59, 78], stone: true },
    loft:      { wall: "#8f553f", mortar: "#5a3022", frame: "#1c2428", sill: "#bfb29a", glass: [98, 79], grid: true },
    warehouse: { wall: "#735142", mortar: "#4a3426", frame: "#1c1c1e", sill: "#9a8e78", glass: [84, 39], grid: true, high: true },
};

function texture() {
    const sheet = document.createElement("canvas");
    sheet.width = sheet.height = 512;
    const map = new THREE.CanvasTexture(sheet);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 4;
    return map;
}

// The box UVs are local to each side. Snap repeats to a whole number of bays
// and storeys on each tier. A corner can never cut through a glowing room.
function alignBays(shader) {
    shader.vertexShader = shader.vertexShader.replace("#include <uv_vertex>", `
        #include <uv_vertex>
        #ifdef USE_INSTANCING
            float span = abs(normal.x) > .5 ? instanceMatrix[2].z : instanceMatrix[0].x;
            vec2 size = vec2(span, instanceMatrix[1].y);
            vec2 count = max(vec2(1.), floor(size / vec2(2.94, 3.20) + .5));
            vec2 st = uv * count * .25;
            if (span < 1. || abs(normal.y) > .5) st = vec2(.005);
            vMapUv = st;
            vEmissiveMapUv = st;
            #ifdef USE_NORMALMAP
                vNormalMapUv = st;
            #endif
            #ifdef USE_ROUGHNESSMAP
                vRoughnessMapUv = st;
            #endif
        #endif
    `);
}

function facade(style, variant) {
    const f = surfaces[style];
    const map = texture(), light = texture();
    const g = map.image.getContext("2d"), e = light.image.getContext("2d");
    let seed = style.length * 97 + variant * 415;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    masonry(g, 512, f.mortar, f.wall, f.stone ? 14 : 44, f.stone ? 32 : 120, seed);
    e.fillStyle = "#000";
    e.fillRect(0, 0, 512, 512);
    const [w, h] = f.glass;
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
        const x = col * 128 + (128 - w) / 2, y = row * 128 + (f.high ? 17 : 21);
        // Cast ledges and bevels stay visible in the distance without extra geometry.
        g.fillStyle = "#160f1466";
        g.fillRect(x - 7, y - 2, w + 18, h + 17);
        g.fillStyle = f.frame;
        g.fillRect(x - 5, y - 5, w + 10, h + 10);
        g.fillStyle = f.sill;
        g.fillRect(x - 9, y + h + 4, w + 18, 5);
        g.fillRect(x - 7, y - 10, w + 14, 6);
        if (!f.grid) g.fillRect(x + w / 2 - 5, y - 13, 10, 10);
        if (f.stone || f.grid) {
            g.fillStyle = "#1c172040";
            g.fillRect(col * 128 + 3, row * 128, 7, 128);
            g.fillStyle = f.sill;
            g.fillRect(col * 128, row * 128, 3, 128);
            g.fillRect(col * 128, row * 128 + 124, 128, 4);
        }
        const type = Math.floor(rnd() * 12);
        roomPane(g, x, y, w, h, null, type, f.grid);
        if (rnd() < (f.high ? .23 : .47)) {
            const tint = ["#ffcd88", "#ffd59b", "#ffad6a", "#c8d8e7"][Math.floor(rnd() * 4)];
            roomPane(e, x, y, w, h, tint, type, f.grid);
        }
    }
    // Wet glass picks up the sky. The brick around it stays matte even on
    // a dark warehouse where a luminance threshold cannot tell them apart.
    const top = f.high ? 17 : 21;
    withPbr(map, { strength: 1.18, roughFn: (u, v) => {
        const x = (u * 512) % 128, y = (v * 512) % 128;
        return Math.abs(x - 64) < w / 2 && y >= top && y < top + h ? .29 : .87;
    } });
    const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: light, emissive: 0xffffff, emissiveIntensity: .8 });
    mat.onBeforeCompile = alignBays;
    mat.userData.facade = true;
    return mat;
}

export function buildFacades() {
    const materials = {};
    for (const style of Object.keys(surfaces)) {
        for (const v of [0, 1]) materials[style + v] = facade(style, v);
    }
    return materials;
}
