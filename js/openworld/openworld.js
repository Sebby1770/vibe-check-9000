/* Renders the open city from openworld/layout.js: streets, chunked instanced buildings with window-grid
   facades (lit at night), Times Square's signs, Belmont Park and the Plaza, the Pier 47 waterfront with the
   Meridian warehouse, and the El over Third Avenue with a running train. */
import * as THREE from "three";
import { asphaltTex, sidewalkTex, stoneTex, woodTex } from "../textures.js";
import { randomPedestrian, animateHuman } from "../human.js";
import { OW_ROADS, SITES, FENCE, WATER_X, WORLD_BOUNDS, SIDEWALK, EL_SUPPORTS, BROADCAST_TOWER, buildings, streetFace, onStreet } from "./layout.js";
import { meridianInterior } from "../interiors/architecture.js";
import { registerLamp } from "../render/street-lights.js";

import { buildBroadway } from "./broadway.js";
import { buildFacades } from "./facades.js";
import { windowDisplays } from "./windows.js";
import { dressBuilding, broadcastTower, plazaFront } from "./streetscape.js";
import { boxBatch } from "../interiors/batch.js";
import { waterTowers } from "../roofline.js";
import { ENTRY } from "./belmont-layout.js";

const CHUNK = 128;
const unit = new THREE.BoxGeometry(1, 1, 1);
const _d = new THREE.Object3D();

function canvas(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    return c;
}
function tex(c, srgb = true) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
}

function signTexture(lines, colors, w = 1024, h = 256) {
    const c = canvas(w, h, (g) => {
        g.fillStyle = colors.bg; g.fillRect(0, 0, w, h);
        g.strokeStyle = colors.edge; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
        g.textAlign = "center"; g.textBaseline = "middle";
        g.shadowColor = colors.ink; g.shadowBlur = 22; g.fillStyle = colors.ink;
        const n = lines.length;
        lines.forEach((t, i) => {
            let size = Math.floor((h * 0.62) / n);
            g.font = `900 ${size}px Georgia, serif`;
            const fit = (w - 80) / Math.max(1, g.measureText(t).width);
            if (fit < 1) { size = Math.floor(size * fit); g.font = `900 ${size}px Georgia, serif`; }
            g.fillText(t, w / 2, (h * (i + 0.5)) / n + 4);
        });
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.name = lines.join(" · ");
    return t;
}
const SIGN_COPY = [
    [["MERIDIAN", "TELEVISION · SEE TOMORROW TODAY"], { bg: "#0a0e1a", edge: "#62d8ff", ink: "#bff0ff" }],
    [["ORPHEUM"], { bg: "#1a0608", edge: "#ff4a5a", ink: "#ffd0a8" }],
    [["SILVER DOLLAR", "CAFETERIA · OPEN ALL NIGHT"], { bg: "#0c0c0c", edge: "#e8e8e8", ink: "#fff6d8" }],
    [["CHESTERTON", "COFFEE"], { bg: "#10140c", edge: "#9adf5a", ink: "#e8ffc8" }],
    [["STARLIGHT ROOF"], { bg: "#0a0614", edge: "#c77dff", ink: "#f0d8ff" }],
    [["THE GLOBE", "VAUDEVILLE"], { bg: "#14080a", edge: "#ffb030", ink: "#ffe2a0" }],
    [["HOTEL CLARIDGE"], { bg: "#0c0a08", edge: "#e0b25a", ink: "#fff0c8" }],
    [["AUTOMAT", "HOT FOOD · 5¢"], { bg: "#0a1210", edge: "#66ffe0", ink: "#dcfff6" }],
    [["PALACE", "BALLROOM"], { bg: "#18040e", edge: "#ff4fd8", ink: "#ffd8f4" }],
    [["KRAMER'S", "CUT-RATE DRUGS"], { bg: "#0a0a12", edge: "#5a8aff", ink: "#d8e4ff" }],
    [["MERIDIAN RADIO", "& TELEVISION CORP."], { bg: "#101418", edge: "#8fb8c8", ink: "#e8f4f8" }],
    [["LOFTS · TO LET"], { bg: "#1a1410", edge: "#c9a95a", ink: "#f2e2b8" }],
];
const signMats = new Map();
function signMaterial(i) {
    if (!signMats.has(i)) { const [lines, colors] = SIGN_COPY[i]; signMats.set(i, new THREE.MeshBasicMaterial({ map: signTexture(lines, colors) })); }
    return signMats.get(i);
}

export function buildOpenWorld(scene, quality = {}) {
    const root = new THREE.Group();
    root.name = "Open city";
    scene.add(root);

    const M = {
        asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex(), color: 0xa7abb1, roughness: 0.6 }),
        walk: new THREE.MeshStandardMaterial({ map: sidewalkTex(), color: 0xbdbdc2, roughness: 0.8 }),
        ground: new THREE.MeshStandardMaterial({ color: 0x5a5650, roughness: 0.95 }),
        stone: new THREE.MeshStandardMaterial({ map: stoneTex(), color: 0xd8ccb2, roughness: 0.8 }),
        roof: new THREE.MeshStandardMaterial({ color: 0x2a2826, roughness: 0.95 }),
        iron: new THREE.MeshStandardMaterial({ color: 0x24302e, roughness: 0.55, metalness: 0.5 }),
        green: new THREE.MeshStandardMaterial({ color: 0x3e5a36, roughness: 0.95 }),
        path: new THREE.MeshStandardMaterial({ color: 0xa8987a, roughness: 0.9 }),
        wood: new THREE.MeshStandardMaterial({ map: woodTex(), color: 0x8a7258, roughness: 0.85 }),
        hull: new THREE.MeshStandardMaterial({ color: 0x22282c, roughness: 0.6, metalness: 0.3 }),
        hullRed: new THREE.MeshStandardMaterial({ color: 0x6a1e18, roughness: 0.7 }),
        white: new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.7 }),
        crane: new THREE.MeshStandardMaterial({ color: 0x9a6a1e, roughness: 0.6, metalness: 0.3 }),
        mansard: new THREE.MeshStandardMaterial({ color: 0x3a4a44, roughness: 0.6, metalness: 0.2 }),
        glow: new THREE.MeshStandardMaterial({ color: 0xffd9a1, emissive: 0xffc477, emissiveIntensity: 1.2 }),
        trainBody: new THREE.MeshStandardMaterial({ color: 0x4a5a3a, roughness: 0.6, metalness: 0.3 }),
        trainGlow: new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffe0a0, emissiveIntensity: 1.4 }),
        seam: new THREE.MeshStandardMaterial({ color: 0x9adfff, emissive: 0x62d8ff, emissiveIntensity: 2.2 }),
        doorWood: new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.45 }),
        doorGlass: new THREE.MeshStandardMaterial({ color: 0x3a3428, emissive: 0xffc27a, emissiveIntensity: 0.55, roughness: 0.15 }),
        brass: new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.3, metalness: 0.9 }),
        awning: new THREE.MeshStandardMaterial({ color: 0x23402e, roughness: 0.8 }),
        rollup: new THREE.MeshStandardMaterial({ color: 0x5e5448, roughness: 0.6, metalness: 0.45 }),
    };
    // Streets shine in the rain and dull when it's dry (render/weather.js).
    M.asphalt.userData.wet = "asphalt";
    M.walk.userData.wet = "pavement";
    const facades = buildFacades();
    const displays = windowDisplays();
    const allFacades = [...Object.values(facades), displays.material];

    // Instancing per 128 m chunk and material, so frustum and distance culling work chunk by chunk.
    const chunks = new Map();
    const chunkKey = (x, z) => `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`;
    // A deep building can straddle two chunks. Cull its sign with the supporting wall,
    // even if the face of the sign sits across the chunk boundary.
    function attachSign(sign, wallX, wallZ) {
        const chunk = chunks.get(chunkKey(wallX, wallZ));
        chunk.signs ??= new THREE.Group();
        chunk.signs.add(sign);
    }
    const box = (mat, x, y, z, sx, sy, sz) => {
        const key = chunkKey(x, z);
        if (!chunks.has(key)) chunks.set(key, { x: (Math.floor(x / CHUNK) + 0.5) * CHUNK, z: (Math.floor(z / CHUNK) + 0.5) * CHUNK, items: new Map() });
        const items = chunks.get(key).items;
        if (!items.has(mat)) items.set(mat, []);
        items.get(mat).push([x, y, z, sx, sy, sz]);
    };
    const global = new Map();
    const gbox = (mat, x, y, z, sx, sy, sz) => { if (!global.has(mat)) global.set(mat, []); global.get(mat).push([x, y, z, sx, sy, sz]); };

    // --- ground, streets and pavements
    const B = WORLD_BOUNDS;
    const areas = [[B.minX, -110, B.minZ, B.maxZ], [202, WATER_X, B.minZ, B.maxZ], [-110, 202, 106, B.maxZ], [-110, 202, B.minZ, -60]];
    for (const [x0, x1, z0, z1] of areas) for (let x = x0; x < x1; x += CHUNK) for (let z = z0; z < z1; z += CHUNK) {
        const w = Math.min(CHUNK, x1 - x), d = Math.min(CHUNK, z1 - z);
        box(M.ground, x + w / 2, -0.38, z + d / 2, w, 0.3, d);
    }
    for (const r of OW_ROADS) {
        const [ax, az] = r.a, [bx, bz] = r.b;
        const len = Math.hypot(bx - ax, bz - az), axisX = az === bz;
        if (!axisX && ax !== bx) {
            // Broadway runs on the diagonal: a rotated strip, built as its own meshes.
            const ang = Math.atan2(bz - az, bx - ax);
            for (const [mat, wid, y, h] of [[M.walk, r.width + SIDEWALK * 2, -0.06, 0.12], [M.asphalt, r.width, -0.02, 0.06]]) {
                const strip = new THREE.Mesh(unit, mat);
                strip.position.set((ax + bx) / 2, y, (az + bz) / 2);
                strip.scale.set(len, h, wid);
                strip.rotation.y = -ang;
                strip.receiveShadow = true;
                root.add(strip);
            }
            continue;
        }
        const step = 64;
        for (let t = 0; t < len; t += step) {
            const l = Math.min(step, len - t), cx = axisX ? Math.min(ax, bx) + t + l / 2 : ax, cz = axisX ? az : Math.min(az, bz) + t + l / 2;
            box(M.walk, cx, -0.07, cz, axisX ? l + 0.02 : r.width + SIDEWALK * 2, 0.14, axisX ? r.width + SIDEWALK * 2 : l + 0.02);
            box(M.asphalt, cx, -0.027, cz, axisX ? l + 0.02 : r.width, 0.07, axisX ? r.width : l + 0.02);
            for (let k = 2; k < l - 2; k += 6) box(M.white, axisX ? cx - l / 2 + k : cx, 0.014, axisX ? cz : cz - l / 2 + k, axisX ? 2.6 : 0.12, 0.01, axisX ? 0.12 : 2.6);
        }
        // Lamp posts along both pavements.
        for (let t = 10; t < len - 4; t += 26) for (const side of [-1, 1]) {
            const off = r.width / 2 + 0.7;
            const lx = axisX ? Math.min(ax, bx) + t : ax + side * off, lz = axisX ? az + side * off : Math.min(az, bz) + t;
            // Skip kerbs that fall in the path of a cross street's traffic.
            if (onStreet(lx, lz, .45 - SIDEWALK)) continue;
            gbox(M.iron, lx, 2.1, lz, 0.14, 4.2, 0.14);
            gbox(M.iron, lx, 4.25, lz, 0.5, 0.12, 0.5);
            gbox(M.glow, lx, 3.98, lz, 0.32, 0.38, 0.32);
            registerLamp(lx, 3.98, lz);
        }
    }

    // --- a real front door on every building, on the face that looks onto its street: a stone portal with
    // glazed double doors and a lit transom (with a canopy in Belmont), or a steel roll-up door and a side door
    // on the waterfront warehouses.
    function entrance(b, baseH) {
        const f = streetFace(b), half = f.nx ? b.w / 2 : b.d / 2, face = half + (baseH ? 0.1 : 0);
        const cx = b.x + f.nx * face, cz = b.z + f.nz * face;
        const at = (along, out) => [cx + (f.nx ? 0 : along) + f.nx * out, cz + (f.nx ? along : 0) + f.nz * out];
        const S = (a, depth, h) => (f.nx ? [depth, h, a] : [a, h, depth]);
        const put = (mat, along, out, y, a, depth, h) => { const [x, z] = at(along, out); box(mat, x, y, z, ...S(a, depth, h)); };
        if (b.district === "waterfront") {
            put(M.iron, 0, 0.06, 2.1, 4.6, 0.12, 4.3);
            put(M.rollup, 0, 0.1, 2.0, 4.2, 0.08, 4.0);
            for (let k = 0; k < 9; k++) put(M.iron, 0, 0.15, 0.3 + k * 0.42, 4.2, 0.02, 0.04);
            put(M.doorWood, 3.2, 0.05, 1.1, 1.0, 0.08, 2.2);
            put(M.iron, 3.2, 0.06, 2.3, 1.2, 0.1, 0.12);
            put(M.glow, 3.2, 0.2, 2.65, 0.25, 0.25, 0.2);
            return;
        }
        put(M.stone, 0, 0.32, 0.08, 3.1, 0.64, 0.16);
        for (const s of [-1, 1]) {
            put(M.stone, s * 1.22, 0.13, 1.72, 0.38, 0.26, 3.44);
            put(M.stone, s * 1.22, 0.16, 0.2, 0.46, 0.32, 0.4);
        }
        put(M.stone, 0, 0.15, 3.6, 3.0, 0.3, 0.34);
        put(M.stone, 0, 0.2, 3.82, 3.3, 0.4, 0.12);
        put(M.doorWood, 0, 0.02, 1.47, 2.06, 0.08, 2.94);
        for (const s of [-1, 1]) put(M.doorGlass, s * 0.5, 0.03, 1.85, 0.62, 0.08, 1.4);
        put(M.doorWood, 0, 0.04, 1.47, 0.06, 0.09, 2.94);
        put(M.doorGlass, 0, 0.03, 3.17, 2.06, 0.08, 0.24);
        for (const s of [-1, 1]) put(M.brass, s * 0.16, 0.08, 1.15, 0.04, 0.05, 0.34);
        if (b.district === "belmont") {
            put(M.awning, 0, 1.7, 3.42, 2.7, 3.1, 0.12);
            put(M.brass, 0, 3.22, 3.42, 2.74, 0.06, 0.16);
            for (const s of [-1, 1]) put(M.brass, s * 1.3, 3.15, 1.7, 0.06, 0.06, 3.42);
        } else put(M.glow, 0, 0.32, 3.3, 0.22, 0.22, 0.2);
    }

    // --- procedural buildings
    const list = buildings();
    for (const b of list) {
        const fac = facades[`${b.facade}${b.seed % 2}`];
        const baseH = b.district === "waterfront" ? 0 : 4.5;
        if (baseH) box(M.stone, b.x, baseH / 2, b.z, b.w + 0.2, baseH, b.d + 0.2);
        const top = b.setback ? b.h * 0.72 : b.h;
        box(fac, b.x, baseH + (top - baseH) / 2, b.z, b.w, top - baseH, b.d);
        if (b.setback) {
            box(fac, b.x, top + (b.h - top) / 2, b.z, b.w * 0.7, b.h - top, b.d * 0.7);
            box(M.stone, b.x, top + 0.3, b.z, b.w + 0.5, 0.6, b.d + 0.5);
        }
        const theatre = !b.id.startsWith('ow-');
        if (!theatre) entrance(b, baseH);
        if (b.cornice) box(M.stone, b.x, b.h + 0.35, b.z, (b.setback ? b.w * 0.7 : b.w) + 0.8, 0.7, (b.setback ? b.d * 0.7 : b.d) + 0.8);
        box(M.roof, b.x, b.h + (b.cornice ? 0.72 : 0.05), b.z, (b.setback ? b.w * 0.7 : b.w) - 0.2, 0.1, (b.setback ? b.d * 0.7 : b.d) - 0.2);
        // Keep detailing, tanks and signs in the same visibility group as their walls.
        const chunk = chunks.get(chunkKey(b.x, b.z));
        chunk.details ??= boxBatch();
        if (!theatre) dressBuilding(chunk.details, b, displays, top, baseH);
        if (b.tower) {
            const tx = b.x + (b.seed % 7) - 3, tz = b.z + ((b.seed >> 3) % 5) - 2;
            (chunk.tanks ??= []).push([tx, b.h + .77, tz, 1 + .07 * (b.seed % 4)]);
        }
        if (b.sign && b.district !== "belmont") {
            const f = streetFace(b);
            const faceW = f.nx ? b.d : b.w;
            const w = Math.min(14, faceW * 0.78), h = Math.min(5, w * 0.32);
            const y = Math.min(top - h / 2 - 1.2, 7 + (b.seed % 5) * 1.6);
            if (y - h / 2 > Math.max(4.68, baseH + 0.6)) {
                const idx = b.district === "garment" ? 11 : b.district === "waterfront" ? 10 : b.seed % 10;
                const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMaterial(idx));
                s.position.set(b.x + f.nx * (b.w / 2 + 0.06), y, b.z + f.nz * (b.d / 2 + 0.06));
                s.rotation.y = Math.atan2(f.nx, f.nz);
                attachSign(s, b.x, b.z);
            }
        }
    }

    // --- landmarks
    const ts = SITES.timesSquare;
    // The square adjoins Broadway and Seventh. Keep its paving below the
    // travel lanes so traffic crosses asphalt all the way to the tower.
    box(M.path, ts.x, -0.035, ts.z, ts.w, 0.06, ts.d);
    // The Meridian Television tower: a sign stack at the north end of the square.
    const { x: towerX, z: towerZ } = BROADCAST_TOWER;
    box(M.iron, towerX, 9, towerZ, 9, 18, 3);
    const tower = chunks.get(chunkKey(towerX, towerZ));
    tower.details ??= boxBatch();
    const clock = broadcastTower(tower.details, towerX, towerZ);
    attachSign(clock.minute, towerX, towerZ);
    attachSign(clock.hour, towerX, towerZ);
    const theatres = new THREE.Group();
    root.add(theatres);
    let tickSigns;

    // Belmont Park: lawns, paths, a lake, trees, a bandshell; the Plaza hotel on 50th Street.
    const park = SITES.park;
    box(M.green, park.x, -0.06, park.z, park.w, 0.12, park.d);
    for (const z of [230, 300, 370]) box(M.path, park.x, 0.0, z, park.w - 6, 0.04, 4);
    for (const x of [-30, 60, 200, 250]) box(M.path, x, 0.0, park.z, 4, 0.04, park.d - 6);
    const lake = SITES.lake;
    box(M.stone, lake.x, 0.15, lake.z, lake.w + 1.4, 0.5, lake.d + 1.4);
    const water = new THREE.MeshStandardMaterial({ color: 0x14242a, roughness: 0.06, metalness: 0, envMapIntensity: 1.4 });
    const pond = new THREE.Mesh(new THREE.PlaneGeometry(lake.w, lake.d), water);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(lake.x, 0.42, lake.z);
    root.add(pond);
    const bs = SITES.bandshell;
    box(M.white, bs.x, 0.6, bs.z, bs.w, 1.2, bs.d);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(bs.w / 2, 24, 12, 0, Math.PI, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8e0cc, roughness: 0.6, side: THREE.DoubleSide }));
    shell.position.set(bs.x, 1.2, bs.z + 2);
    shell.rotation.y = Math.PI;
    root.add(shell);
    const trunks = [], canopies = [];
    let ts2 = 7;
    const r2 = () => ((ts2 = (ts2 * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 170; i++) {
        const x = park.x - park.w / 2 + 6 + r2() * (park.w - 12), z = park.z - park.d / 2 + 6 + r2() * (park.d - 12);
        if (Math.abs(x - lake.x) < lake.w / 2 + 4 && Math.abs(z - lake.z) < lake.d / 2 + 4) continue;
        if ([230, 300, 370].some((pz) => Math.abs(z - pz) < 4) || [-30, 60, 200, 250].some((px) => Math.abs(x - px) < 4)) continue;
        const s = 0.8 + r2() * 0.7;
        trunks.push([x, 1.6 * s, z, 0.32 * s, 3.2 * s, 0.32 * s]);
        canopies.push([x, 4.4 * s, z, 3.2 * s, 2.6 * s, 3.2 * s]);
    }
    for (let x = -100; x < 300; x += 14) for (const z of [204.5]) { trunks.push([x, 1.6, z, 0.3, 3.2, 0.3]); canopies.push([x, 4.4, z, 3, 2.4, 3]); }
    const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.6, 1, 7), new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.9 }), trunks.length);
    const canopyGeo = new THREE.IcosahedronGeometry(1, 1);
    { const p = canopyGeo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.85 + 0.3 * Math.abs(Math.sin(v.x * 7 + v.y * 5 + v.z * 3))); p.setXYZ(i, v.x, v.y, v.z); } canopyGeo.computeVertexNormals(); }
    const canopyMesh = new THREE.InstancedMesh(canopyGeo, new THREE.MeshStandardMaterial({ color: 0x3f5c30, roughness: 0.9 }), canopies.length);
    [[trunkMesh, trunks], [canopyMesh, canopies]].forEach(([mesh, items]) => { items.forEach((a, i) => { _d.position.set(a[0], a[1], a[2]); _d.scale.set(a[3], a[4], a[5]); _d.rotation.set(0, a[0] * 0.37, 0); _d.updateMatrix(); mesh.setMatrixAt(i, _d.matrix); }); mesh.computeBoundingSphere(); root.add(mesh); });

    const pl = SITES.plaza;
    // A double-height hall sits behind the first rows of windows.
    box(M.stone, pl.x, (pl.h+10)/2, pl.z, pl.w, pl.h-10, pl.d);
    const front = ENTRY.z;
    for (const s of [-1,1]) {
        box(M.stone, pl.x+s*(pl.w/2-.1), 5, pl.z, .2, 10, pl.d);
        box(M.stone, pl.x+s*(pl.w+ENTRY.w)/4, 5, front+.1, (pl.w-ENTRY.w)/2, 10, .2);
    }
    box(M.stone, pl.x, (10+ENTRY.h)/2, front+.1, ENTRY.w, 10-ENTRY.h, .2);
    box(M.stone, pl.x, 5, pl.z+pl.d/2-.1, pl.w, 10, .2);
    box(facades.limestone0, pl.x, pl.h / 2 + 4, pl.z, pl.w + 0.1, pl.h - 12, pl.d + 0.1);
    // Low spandrels stay on the outside so the slab doesn't cut across the vault.
    for (const side of [-1, 1]) {
        box(M.mansard, pl.x, 8, pl.z + side * pl.d/2, pl.w, 4, .08);
        box(M.brass, pl.x, 9.81, pl.z + side * pl.d/2, pl.w, .11, .18);
        for (let k=-7;k<=7;k++) if (Math.abs(k)>1 || side>0) {
            box(M.brass,pl.x+4.58*k,7.93,pl.z+side*pl.d/2,.18,3.85,.18);
            box(M.glow,pl.x+4.58*k,7.93,pl.z+side*pl.d/2,.048,2.25,.23);
        }
    }
    box(M.mansard, pl.x, pl.h + 3, pl.z, pl.w - 4, 6, pl.d - 4);
    box(M.stone, pl.x, pl.h + 0.4, pl.z, pl.w + 1, 0.8, pl.d + 1);
    const plaza = chunks.get(chunkKey(pl.x, pl.z));
    plaza.details ??= boxBatch();
    plazaFront(plaza.details, pl, displays);
    box(M.hullRed, pl.x, 3.4, pl.z - pl.d / 2 - 2.6, 9, 0.25, 5.4);                 // entrance canopy
    for (const dx of [-4.2, 4.2]) box(M.iron, pl.x + dx, 1.7, pl.z - pl.d / 2 - 5, 0.12, 3.4, 0.12);
    const plazaSign = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), new THREE.MeshBasicMaterial({ map: signTexture(["THE BELMONT PLAZA"], { bg: "#0e0c08", edge: "#e0b25a", ink: "#fff0c8" }) }));
    plazaSign.position.set(pl.x, 7.5, pl.z - pl.d / 2 - 0.06);
    plazaSign.rotation.y = Math.PI;
    attachSign(plazaSign, pl.x, pl.z);

    // The waterfront: river, bulkhead, Pier 47, a freighter, cranes, the fence and the Meridian warehouse.
    const riverNormal = (() => {
        const c = canvas(256, 256, (g) => {
            const img = g.createImageData(256, 256);
            for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
                const a = Math.sin(x * 0.11 + Math.sin(y * 0.05) * 3) * 0.5 + Math.sin(y * 0.17 + x * 0.03) * 0.5, i = (y * 256 + x) * 4;
                img.data[i] = 128 + a * 30; img.data[i + 1] = 128 + Math.cos(y * 0.13 + x * 0.07) * 30; img.data[i + 2] = 255; img.data[i + 3] = 255;
            }
            g.putImageData(img, 0, 0);
        });
        const t = tex(c, false);
        t.repeat.set(60, 60);
        return t;
    })();
    const river = new THREE.Mesh(new THREE.PlaneGeometry(900, 1200), new THREE.MeshStandardMaterial({ color: 0x0e1a20, roughness: 0.1, metalness: 0, normalMap: riverNormal, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.5 }));
    river.rotation.x = -Math.PI / 2;
    river.position.set(WATER_X + 450, -1.4, 50);
    river.userData.noShadow = true;
    root.add(river);
    box(M.stone, WATER_X + 0.3, -0.7, 50, 0.6, 1.6, 700);
    const pier = SITES.pier;
    box(M.wood, pier.x, -0.25, pier.z, pier.w, 0.5, pier.d);
    for (let x = WATER_X + 4; x < pier.x + pier.w / 2; x += 8) for (const z of [pier.z - pier.d / 2 + 1, pier.z + pier.d / 2 - 1]) {
        if (z < pier.z && x >= 398 && x <= 494) continue; // Flush join to the amusement pier
        box(M.wood, x, -0.6, z, 0.45, 1.6, 0.45);
    }
    for (let x = WATER_X + 10; x < pier.x + pier.w / 2; x += 14) box(M.iron, x, 0.3, pier.z + pier.d / 2 - 0.6, 0.4, 0.6, 0.4); // bollards
    const fr = SITES.freighter;
    box(M.hull, fr.x, 1.6, fr.z, fr.w, 6, fr.d);
    box(M.hullRed, fr.x, -1.0, fr.z, fr.w + 0.1, 1.2, fr.d + 0.1);
    box(M.white, fr.x + fr.w / 2 - 14, 7.6, fr.z, 16, 6, fr.d - 3);
    box(M.hull, fr.x + fr.w / 2 - 12, 13, fr.z, 3, 6, 3);
    for (const cx of [420, 470]) {
        for (const dz of [-5, 5]) for (const dx of [-3, 3]) box(M.crane, cx + dx, 7, pier.z + dz, 0.6, 14, 0.6);
        box(M.crane, cx, 14.5, pier.z, 8, 1.4, 12);
        box(M.crane, cx, 15.6, pier.z + 14, 1.2, 1.2, 30);
    }
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x8a9096, metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
    for (const [z0, z1] of [[FENCE.z0, FENCE.gate[0]], [FENCE.gate[1], FENCE.z1]]) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, 2.6), fenceMat);
        f.position.set(FENCE.x, 1.3, (z0 + z1) / 2);
        f.rotation.y = Math.PI / 2;
        f.userData.noShadow = true;
        root.add(f);
        for (let z = z0; z <= z1; z += 3) box(M.iron, FENCE.x, 1.35, z, 0.1, 2.7, 0.1);
    }
    for (const z of FENCE.gate) box(M.iron, FENCE.x, 1.8, z, 0.3, 3.6, 0.3);
    box(M.white, FENCE.x + 4, 1.3, FENCE.gate[0] - 3, 2.4, 2.6, 2.4); // guard booth
    const m = SITES.meridian, x0 = m.x - m.w / 2, x1 = m.x + m.w / 2, z0 = m.z - m.d / 2, z1 = m.z + m.d / 2;
    const wf = facades.warehouse0;
    box(wf, x1 - 0.2, m.h / 2, m.z, 0.4, m.h, m.d);
    box(wf, m.x, m.h / 2, z0 + 0.2, m.w, m.h, 0.4);
    box(wf, m.x, m.h / 2, z1 - 0.2, m.w, m.h, 0.4);
    box(wf, x0 + 0.2, m.h / 2, (z0 + m.door.z0) / 2, 0.4, m.h, m.door.z0 - z0);
    box(wf, x0 + 0.2, m.h / 2, (m.door.z1 + z1) / 2, 0.4, m.h, z1 - m.door.z1);
    box(wf, x0 + 0.2, (m.h + m.door.h) / 2, m.z, 0.4, m.h - m.door.h, m.door.z1 - m.door.z0);
    box(M.roof, m.x, m.h + 0.15, m.z, m.w + 0.6, 0.3, m.d + 0.6);
    box(M.ground, m.x, 0.01, m.z, m.w - 0.8, 0.04, m.d - 0.8);
    box(M.wood, m.x + 10, 0.55, z0 + 7.5, 8, 1.1, 3);
    box(M.wood, m.x + 5, 0.55, z1 - 7.5, 6, 1.1, 3);
    for (let i = 0; i < 9; i++) box(M.wood, m.x - 14 + (i % 3) * 1.4, 0.6 + Math.floor(i / 3) * 1.2, z1 - 3, 1.2, 1.1, 1.2);
    // The Seam rig: a coil tower and the tube cradle.
    box(M.iron, m.x + 16, 3.5, m.z, 2.4, 7, 2.4);
    const coilMat = new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.9, roughness: 0.3 });
    for (let i = 0; i < 6; i++) { const coil = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.09, 8, 28), coilMat); coil.rotation.x = Math.PI / 2; coil.position.set(m.x + 16, 1 + i * 1.1, m.z); root.add(coil); }
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.6, 16), M.seam);
    tube.position.set(m.x + 16, 7.9, m.z);
    root.add(tube);
    meridianInterior(root, m);
    for (let i = 0; i < 5; i++) gbox(M.glow, m.x - 16 + i * 8, m.h - 1.4, m.z, 0.8, 0.25, 0.8);
    const merSign = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), signMaterial(10));
    merSign.position.set(x0 - 0.06, m.h - 3, m.z);
    merSign.rotation.y = -Math.PI / 2;
    attachSign(merSign, x0 + 0.2, m.z);

    // The El: columns, girders and a deck over Third Avenue, a station at 44th½, and a train.
    for (const z of EL_SUPPORTS) {
        for (const x of [53.6, 66.4]) box(M.iron, x, 4, z, 0.5, 8, 0.5);
        box(M.iron, 60, 7.9, z, 13.4, 0.6, 0.5);
    }
    for (const x of [53.6, 66.4]) box(M.iron, x, 8.5, (-60 + B.minZ) / 2, 0.6, 0.8, -60 - B.minZ);
    box(M.wood, 60, 8.3, (-60 + B.minZ) / 2, 9, 0.25, -60 - B.minZ);
    const st = SITES.elStation;
    box(M.white, st.x, 11, st.z, st.w, 4.8, st.d);
    box(M.roof, st.x, 13.6, st.z, st.w + 1.2, 0.3, st.d + 1.2);
    box(M.iron, st.x - 9, 4.2, st.z, 3.2, 8.4, 2);
    const train = new THREE.Group();
    for (let i = 0; i < 4; i++) {
        const car = new THREE.Group();
        const body = new THREE.Mesh(unit, M.trainBody);
        body.scale.set(3, 3.2, 14);
        body.position.y = 1.6;
        const band = new THREE.Mesh(unit, M.trainGlow);
        band.scale.set(3.05, 0.9, 12.6);
        band.position.y = 2.1;
        car.add(body, band);
        car.position.z = -i * 14.6;
        train.add(car);
    }
    train.position.set(60, 8.45, -60);
    root.add(train);

    // --- bake instanced chunks
    const chunkGroups = [];
    for (const c of chunks.values()) {
        const g = new THREE.Group();
        if (c.signs) g.add(c.signs);
        if (c.details) {
            for (const mesh of c.details.flush(g)) {
                mesh.name = "Street fronts & rooftops";
                mesh.userData.noShadow = true;
            }
        }
        if (c.tanks) waterTowers(g, c.tanks);
        g.userData.center = new THREE.Vector2(c.x, c.z);
        for (const [mat, items] of c.items) {
            const mesh = new THREE.InstancedMesh(unit, mat, items.length);
            items.forEach((a, i) => { _d.position.set(a[0], a[1], a[2]); _d.scale.set(a[3], a[4], a[5]); _d.rotation.set(0, 0, 0); _d.updateMatrix(); mesh.setMatrixAt(i, _d.matrix); });
            mesh.computeBoundingSphere();
            g.add(mesh);
        }
        root.add(g);
        chunkGroups.push(g);
    }
    for (const [mat, items] of global) {
        const mesh = new THREE.InstancedMesh(unit, mat, items.length);
        items.forEach((a, i) => { _d.position.set(a[0], a[1], a[2]); _d.scale.set(a[3], a[4], a[5]); _d.updateMatrix(); mesh.setMatrixAt(i, _d.matrix); });
        mesh.computeBoundingSphere();
        root.add(mesh);
    }

    // --- people walking the new pavements
    const walkers = [];
    let ws = 11;
    const r3 = () => ((ws = (ws * 16807) % 2147483647) / 2147483647);
    const streets = OW_ROADS.filter((r) => r.a[0] === r.b[0] || r.a[1] === r.b[1]);
    // About one walker per 28 m of street, so long avenues are as busy as short ones.
    const lots = streets.flatMap((road) => Array.from({ length: Math.max(1, Math.round(Math.hypot(road.b[0] - road.a[0], road.b[1] - road.a[1]) / 28)) }, () => road));
    for (let i = 0; i < lots.length; i++) {
        const road = lots[i];
        const side = r3() < 0.5 ? -1 : 1, axisX = road.a[1] === road.b[1];
        const off = road.width / 2 + 2.4 + r3() * 1.6;
        const h = randomPedestrian(r3(), { anim: "walk", umbrella: r3() < 0.4 });
        h.userData.walk = { road, side, axisX, off, t: r3(), speed: 1.1 + r3() * 0.5, dir: r3() < 0.5 ? 1 : -1 };
        root.add(h);
        walkers.push(h);
    }

    // Little knots of people talking at the landmarks.
    const groups = [];
    const knots = [[-262, 50, 5], [-262, 68, 4], [-226, 60, 3], [58, 156, 4], [72, 156, 3], [286, 15, 3], [44, -131, 3], [70, 194.2, 4], [120, 206, 3]];
    for (const [gx, gz, n] of knots) for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + r3(), r = 0.75 + r3() * 0.25;
        const h = randomPedestrian(r3(), { anim: "idle", umbrella: r3() < 0.25 });
        h.position.set(gx + Math.cos(a) * r, 0, gz + Math.sin(a) * r);
        h.rotation.y = Math.atan2(gx - h.position.x, gz - h.position.z);
        h.userData.knot = { phase: k * 1.7 + gx * 0.01 };
        root.add(h);
        groups.push(h);
    }

    let trainT = 0;
    return {
        root,
        river,
        walkers,
        groups,
        train,
        update(dt, t, { position, seconds = 22 * 3600, lampMul = 1, drawDistance = 360, reduced = false }) {
            clock.minute.rotation.z = seconds * Math.PI / 1800;
            clock.hour.rotation.z = seconds * Math.PI / 21600;
            const k = Math.min(1.2, lampMul);
            theatres.visible = Math.abs(position.x - ts.x) < Math.min(177, drawDistance) && Math.abs(position.z - ts.z) < 190;
            if (theatres.visible) {
                tickSigns ??= buildBroadway(theatres,quality.low,list);
                tickSigns(t,reduced,k);
            }
            for (const m of allFacades) m.emissiveIntensity = 0.05 + k * 0.75;
            const far2 = drawDistance * drawDistance;
            for (const g of chunkGroups) {
                const dx = g.userData.center.x - position.x, dz = g.userData.center.y - position.z;
                g.visible = dx * dx + dz * dz < far2 + 2 * CHUNK * CHUNK;
            }
            trainT = (trainT + dt * (reduced ? 6 : 11)) % (-B.minZ + 60);
            train.position.z = -50 - trainT;
            for (const h of walkers) {
                const w = h.userData.walk, [ax, az] = w.road.a, [bx, bz] = w.road.b;
                const len = Math.hypot(bx - ax, bz - az);
                w.t += (dt * w.speed * w.dir) / len;
                if (w.t > 1 || w.t < 0) { w.dir *= -1; w.t = Math.max(0, Math.min(1, w.t)); }
                const x = w.axisX ? ax + (bx - ax) * w.t : ax + w.side * w.off;
                const z = w.axisX ? az + w.side * w.off : az + (bz - az) * w.t;
                h.position.set(x, 0, z);
                h.rotation.y = w.axisX ? (w.dir * Math.sign(bx - ax) > 0 ? Math.PI / 2 : -Math.PI / 2) : (w.dir * Math.sign(bz - az) > 0 ? 0 : Math.PI);
                // Drawn out to 110 m so far pavements aren't empty; only the nearer ones animate.
                const dist = Math.abs(x - position.x) + Math.abs(z - position.z);
                h.visible = dist < 110;
                if (dist < 70) animateHuman(h, t, { mode: "walk" });
            }
            for (const h of groups) {
                const dist = Math.abs(h.position.x - position.x) + Math.abs(h.position.z - position.z);
                h.visible = dist < 110;
                if (dist < 70) animateHuman(h, t, { mode: "idle", talking: Math.sin(t * 0.7 + h.userData.knot.phase) > 0.2 });
            }
        },
    };
}
