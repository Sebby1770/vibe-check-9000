import * as THREE from "three";
import { addBox, unitBox, zipperCanvas } from "./kit.js";
import { brickTex, darkBrickTex, asphaltTex, sidewalkTex, plasterTex, woodTex, checkerTex, gazetteTex, windowPaneTex, stoneTex } from "./textures.js";
import { buildVelvetFront } from "./velvet-front.js";
import { buildBillboards } from "./billboards.js";
import { mergeAdConfig } from "./ads.js";
import { randomPedestrian } from "./human.js";
import { buildShops, RIVOLI_ZIPPER } from "./shops.js";
import { boxBatch } from "./interiors/batch.js";
import { updateInteriors } from "./interiors/index.js";
import { buildSubway, updateSubway } from "./under.js";
import { SECOND_Y, HOTEL_STAIRS, aroundStairwell } from "./zones.js";
import { buildVehicle, animateVehicle } from "./vehicles/models.js";
import { stepTraffic, ROAD } from "./traffic.js";
import { junctionStops47th } from "./openworld/avenue-sim.js";
import { windowDisplays } from "./openworld/windows.js";
import { southFronts } from "./fortyseventh.js";
import { fireEscape, waterTowers } from "./roofline.js";
import { upperStoreys } from "./skyline.js";
import { buildShopfronts } from "./shopfronts.js";
import { dressFacades } from "./facade-kit.js";
import { buildStreetFittings } from "./street-fittings.js";
import { pierLights } from "./pier/layout.js";
import { towerLights } from "./tower/building.js";
import { plazaLights } from "./openworld/belmont-layout.js";
import { createLightPool } from "./render/light-pool.js";
import { addNightLights } from "./vehicles/night-lights.js";

const STEAM_N = 48;
const _dummy = new THREE.Object3D();

// Bend a walking lane just long enough to clear the stand, booths and
// stairwell. The same slope turns the walker's shoulders into each bend.
const sidewalkBends = [
    // x at the two ends of the obstacle, width of approach, inner lane z
    [[-13.52, -8.26, 3.88, 17.33], [-4.2, 2.39, 2.6, 16.86], [6.22, 8.58, 2.54, 14.16], [10.31, 12.47, 2, 14.65]],
    [[-37.61, -36.4, 1.51, 29.61], [-24.5, -20.28, 2.61, 30.65], [-4.69, -3.3, 1.65, 29.61]],
];
function placeWalker(ped) {
    const path = ped.userData.path;
    const dir = Math.sign(path.x1 - path.x0);
    const x = path.x0 + (path.x1 - path.x0) * ped.userData.t;
    let z = path.z, slope = 0;
    for (const [left, right, approach, target] of sidewalkBends[path.side]) {
        const distance = Math.max(0, left - x, x - right);
        if (distance >= approach) continue;
        const u = 1 - distance / approach;
        const bend = target - path.inner;
        z += bend * u * u * (3 - 2 * u);
        slope += bend * 6 * u * (1 - u) * (x < left ? 1 : -1) / approach;
    }
    ped.position.set(x, 0, z);
    ped.rotation.y = dir * Math.PI / 2 - Math.atan(slope);
}

// Period vehicles come from js/vehicles/models.js; sedan() keeps the old call shape for every caller.
function sedan(scene, { x, z, yaw = 0, taxi = false, color = 0x2a2a32, moving = 0, kind, seed = 0, driver }) {
    const car = buildVehicle(kind || (taxi ? "checker" : "sedan"), { color, seed, driver: driver ?? !!moving });
    car.position.set(x, 0, z);
    car.rotation.y = yaw;
    car.userData.moving = moving;
    scene.add(car);
    return car;
}

/* The shop and hotel lamps (interiors/index.js lamp()) share five real lights among the rooms near you. They used
   to be hidden beyond 24 m, but every light shown or hidden recompiled every lit material in view. */
function shopLampPool(scene, lights) {
    const sources = lights.map((l) => ({ x: l.position.x, y: l.position.y, z: l.position.z, color: l.color.getHex(), intensity: l.intensity, distance: l.distance, decay: l.decay }));
    sources.push(...plazaLights(), ...towerLights(), ...pierLights());
    for (const l of lights) scene.remove(l);
    return createLightPool(scene, sources, { size: 5, range: 24, vertical: true });
}

export function buildCity(scene, adConfig = mergeAdConfig()) {
    const root = new THREE.Group();
    scene.add(root);

    const brick = new THREE.MeshStandardMaterial({ map: brickTex(), roughness: 0.88, metalness: 0.04, color: 0xe0c2b6 });
    const brickDark = new THREE.MeshStandardMaterial({ map: darkBrickTex(), roughness: 0.9, color: 0xd0c0ba });
    const brickBrown = new THREE.MeshStandardMaterial({ map: brickTex("#4a3930", "#845343"), roughness: 0.9, color: 0xd4bcad });
    const asphalt = new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.28, metalness: 0.55, color: 0xb8c5db });
    const walk = new THREE.MeshStandardMaterial({ map: sidewalkTex(), roughness: 0.8, metalness: 0.05, color: 0xb9bcc5 });
    // How wet these look follows the weather (render/weather.js).
    asphalt.userData.wet = "asphalt";
    walk.userData.wet = "pavement";
    const plaster = new THREE.MeshStandardMaterial({ map: plasterTex(), roughness: 0.85 });
    const rusticated = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.78, color: 0xc8b89a });
    const wood = new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.75, color: 0x6a4a32 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xc5c8cc, roughness: 0.22, metalness: 0.95 });
    const black = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.5 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xd8cbb0, roughness: 0.7 });
    const neonRed = new THREE.MeshBasicMaterial({ color: 0xff3355 });
    const neonAmber = new THREE.MeshBasicMaterial({ color: 0xffb25a });
    const neonCyan = new THREE.MeshBasicMaterial({ color: 0x66ffe0 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x88aacc, roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.28 });
    const puddleM = new THREE.MeshStandardMaterial({ color: 0x1a2430, roughness: 0.08, metalness: 0.9 });

    // Street + sidewalks — long Midtown block
    addBox(root, unitBox, walk, 0, -0.04, 15.6, 180, 0.08, 6.4);
    addBox(root, unitBox, asphalt, 0, -0.06, 22.8, 180, 0.08, 8.2);
    for (const [x,z,w,d] of aroundStairwell(-90,90,26.8,32)) addBox(root, unitBox, walk, x, -.04, z, w, .08, d);
    addBox(root, unitBox, walk, 0, -0.04, -23.2, 120, 0.08, 13.6);
    addBox(root, unitBox, brickDark, 48, 10, -2, 18, 20, 29);
    addBox(root, unitBox, brick, -48, 9, -2, 18, 18, 29);
    addBox(root, unitBox, rusticated, -48, 3.35, -2, 18.6, 6.7, 29.5);
    addBox(root, unitBox, rusticated, 48, 3.35, -2, 18.6, 6.7, 29.5);

    // Painted lines pick up headlamps and spill from the marquees.
    const curb = new THREE.MeshStandardMaterial({ color: 0xd8a247, roughness: .7 });
    const stripe = new THREE.MeshStandardMaterial({ color: 0xd7d0ba, roughness: .68 });
    const paint = boxBatch();
    for (const z of [18.75, 26.85]) paint.box(curb, 0, .01, z, 180, .02, .12);
    for (const cx of [0, -27, 25]) {
        for (let i = 0; i < 9; i++) paint.box(stripe, cx, .02, 19.4 + i * .85, 1.8, .02, .38);
    }
    paint.flush(root);
    const fittings = buildStreetFittings(root, { glass, chrome, black });

    // Puddles
    const puddleG = new THREE.CircleGeometry(1.4, 16);
    for (const [x, z, s] of [[-6, 16.2, 1.2], [2.5, 17.4, 0.8], [12, 15.9, 1], [-18, 16.8, 0.9], [0, -20.5, 1.1], [-10, -22, 0.7]]) {
        const p = new THREE.Mesh(puddleG, puddleM);
        p.userData.puddle = true;
        p.rotation.x = -Math.PI / 2;
        p.position.set(x, 0.02, z);
        p.scale.set(s, s * 0.6, 1);
        root.add(p);
    }

    // Club roof cap + upper facade (interior is club.js)
    addBox(root, unitBox, brick, 0, 8.4, -2, 33.2, 0.5, 29.4);
    addBox(root, unitBox, brick, 0, 6.2, 12.72, 33, 4.2, 0.18);

    // Diner shell — walls only, so the counter is walkable
    southFronts(root, { chrome, black, brick: brickBrown, stone: rusticated, mint: neonCyan, red: neonRed, amber: neonAmber });
    addBox(root, unitBox, cream, -27.65, 6.55, -2, 22.3, 0.35, 29.1);
    addBox(root, unitBox, chrome, -38.72, 3.4, -2, 0.24, 6.8, 29);
    addBox(root, unitBox, chrome, -27.65, 3.4, -16.58, 22.2, 6.8, 0.24);
    // Diner interior: js/interiors/diner.js (built with the shop row)

    // Hotel shell — lobby is walkable
    addBox(root, unitBox, brickBrown, 38.72, 7.2, -2, 0.28, 14.5, 29);
    addBox(root, unitBox, brickBrown, 27.65, 7.2, -16.58, 22.2, 14.5, 0.28);
    addBox(root, unitBox, brickBrown, 27.65, 14.4, -2, 22.2, 0.4, 29);
    const fy = SECOND_Y;
    addBox(root, unitBox, cream, 26.1, fy - 0.05, -2, 18.7, 0.12, 28.6);
    addBox(root, unitBox, cream, 38.5, fy - 0.05, -2, 0.55, 0.12, 28.6);
    addBox(root, unitBox, cream, 36.95, fy - 0.05, -7.6, 2.7, 0.12, 17.9);
    addBox(root, unitBox, cream, 36.95, fy - 0.05, 11.0, 2.7, 0.12, 2.9);
    const hs = HOTEL_STAIRS;
    const hSteps = 12;
    for (let i = 0; i < hSteps; i++) {
        const t = i / (hSteps - 1);
        const z = hs.zBottom - t * (hs.zBottom - hs.zTop);
        const y = t * fy;
        addBox(root, unitBox, wood, 36.95, y + 0.04, z, 2.4, 0.08, 0.62);
        addBox(root, unitBox, cream, 36.95, y + 0.09, z, 2.4, 0.02, 0.08);
    }
    // Lobby + 2F furnishings: js/interiors/hotel-lobby.js, hotel-upstairs.js

    const velvet = buildVelvetFront(root);

    const winGeo = new THREE.PlaneGeometry(0.85, 1.25);
    const winOn = new THREE.MeshBasicMaterial({ map: windowPaneTex("on") });
    const winWarm = new THREE.MeshBasicMaterial({ map: windowPaneTex("warm") });
    const winOff = new THREE.MeshBasicMaterial({ map: windowPaneTex("off") });
    const winDummy = [];
    const brackets = [];

    function addWindows(cx, y0, zFace, w, h, rotY, seed) {
        const cols = Math.max(3, Math.floor(w / 1.75));
        const rows = Math.max(1, Math.round(h / 3.35));
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const n = ((r * 17 + c * 11 + seed * 13) % 10) / 10;
                if (n < 0.12) continue;
                const along = -w / 2 + 1.15 + c * ((w - 2.3) / Math.max(1, cols - 1));
                winDummy.push({
                    x: cx + along,
                    y: y0 + 1.5 + r * 3.35,
                    z: zFace,
                    ry: rotY,
                    kind: n > 0.72 ? "warm" : n > 0.28 ? "on" : "off",
                });
            }
        }
    }

    const iron = new THREE.MeshStandardMaterial({ color: 0x42525a, roughness: .53, metalness: .32, emissive: 0x0c131e });
    const trim = boxBatch(), tanks = [];

    function addTower({ x, z, w, d, floors, mat, spire = false, seed = 1 }) {
        const story = 3.35;
        let remaining = floors;
        let cw = w;
        let cd = d;
        let cy = 0;
        const shrinks = [0, 0.14, 0.22];
        const caps = [8, 14, 99];
        for (let t = 0; t < 3 && remaining > 0; t++) {
            const n = Math.min(caps[t], remaining);
            cw *= 1 - shrinks[t];
            cd *= 1 - shrinks[t];
            const h = n * story;
            addBox(root, unitBox, mat, x, cy + h / 2, z, cw, h, cd);
            if (t === 0) addBox(root, unitBox, rusticated, x, story, z, cw + 0.5, story * 2, cd + 0.5);
            addBox(root, unitBox, black, x, cy + h + 0.18, z, cw + 0.55, 0.36, cd + 0.55);
            addBox(root, unitBox, cream, x, cy + h + 0.42, z, cw + 0.72, 0.16, cd + 0.72);
            addBox(root, unitBox, black, x, cy + h * 0.5, z, cw + 0.22, 0.14, cd + 0.22);
            // Corbels under this tier's cornice, every 1.3 m round all four faces.
            for (let bx = x - cw / 2 + 0.7; bx <= x + cw / 2 - 0.6; bx += 1.3) {
                brackets.push({ x: bx, y: cy + h - 0.2, z: z - cd / 2, ry: Math.PI }, { x: bx, y: cy + h - 0.2, z: z + cd / 2, ry: 0 });
            }
            for (let bz = z - cd / 2 + 0.7; bz <= z + cd / 2 - 0.6; bz += 1.3) {
                brackets.push({ x: x - cw / 2, y: cy + h - 0.2, z: bz, ry: -Math.PI / 2 }, { x: x + cw / 2, y: cy + h - 0.2, z: bz, ry: Math.PI / 2 });
            }
            // Vertical piers at the setbacks and the corners define the silhouette.
            for (const side of [-1, 1]) {
                const px = x + side * (cw / 2 - .37);
                trim.box(seed % 2 ? cream : rusticated, px, cy + h / 2, z - cd / 2, .48, h, .56);
                trim.box(black, px, cy + h / 2, z - cd / 2 - .3, .16, h, .08);
                if (t > 0 && remaining === n && (spire || seed % 3 === 0)) {
                    trim.box(cream, px, cy + h - 1.1, z - cd / 2, .86, 5, .86);
                    trim.box(neonAmber, px, cy + h - 1, z - cd / 2 - .45, .15, 4.7, .04);
                }
            }
            addWindows(x, cy, z - cd / 2 - 0.05, cw, h, Math.PI, seed + t * 9);
            addWindows(x, cy, z + cd / 2 + 0.05, cw * 0.9, h, 0, seed + t * 5);
            const sideCols = Math.max(2, Math.floor(cd / 1.9));
            const sideRows = Math.max(1, Math.round(h / 3.35));
            for (const side of [1, -1]) {
                for (let r = 0; r < sideRows; r++) {
                    for (let c = 0; c < sideCols; c++) {
                        const n = ((r * 19 + c * 7 + seed * 3 + side) % 10) / 10;
                        if (n < 0.18) continue;
                        winDummy.push({
                            x: x + side * (cw / 2 + 0.05),
                            y: cy + 1.5 + r * 3.35,
                            z: z - cd / 2 + 1.2 + c * ((cd - 2.4) / Math.max(1, sideCols - 1)),
                            ry: side > 0 ? Math.PI / 2 : -Math.PI / 2,
                            kind: n > 0.7 ? "warm" : n > 0.3 ? "on" : "off",
                        });
                    }
                }
            }
            remaining -= n;
            cy += h;
        }
        if (floors >= 16 && !spire) tanks.push([x + cw * .18, cy + .5, z]);
        if (seed % 3 === 0 || spire) {
            for (let i = 0; i < 3; i++) {
                const w = cw * (.7 - i * .16), d = cd * (.6 - i * .16);
                trim.box(mat, x, cy + 1.6 + 2.2 * i, z, w, 2.2, d);
                trim.box(neonAmber, x, cy + 2.62 + 2.2 * i, z, w + .14, .14, d + .14);
            }
        }
        if (spire) {
            addBox(root, unitBox, black, x, cy + 8, z, 1.2, 16, 1.2);
            addBox(root, unitBox, chrome, x, cy + 16.4, z, 0.18, 4.8, 0.18);
            addBox(root, unitBox, neonAmber, x, cy + 18.8, z, 0.5, 0.5, 0.5);
        }
        return cy;
    }

    const stone = new THREE.MeshStandardMaterial({ map: plasterTex(), roughness: 0.75, color: 0xc4b496 });
    const towers = [
        { x: -78, z: 58, w: 20, d: 24, floors: 18, mat: brickDark, seed: 2 },
        { x: -56, z: 60, w: 18, d: 26, floors: 26, mat: brick, seed: 3 },
        { x: -36, z: 56, w: 22, d: 22, floors: 20, mat: brickBrown, seed: 4 },
        { x: -16, z: 62, w: 16, d: 28, floors: 32, mat: brickDark, seed: 5 },
        { x: 2, z: 59, w: 20, d: 24, floors: 24, mat: stone, seed: 6 },
        { x: 22, z: 64, w: 18, d: 26, floors: 38, mat: brick, spire: true, seed: 7 },
        { x: 42, z: 58, w: 22, d: 22, floors: 22, mat: brickBrown, seed: 8 },
        { x: 64, z: 61, w: 20, d: 24, floors: 28, mat: brickDark, seed: 9 },
        { x: 84, z: 57, w: 18, d: 20, floors: 16, mat: brick, seed: 10 },
        { x: -68, z: 72, w: 24, d: 20, floors: 22, mat: brickBrown, seed: 11 },
        { x: -28, z: 76, w: 20, d: 18, floors: 30, mat: brickDark, seed: 12 },
        { x: 10, z: 78, w: 26, d: 20, floors: 26, mat: brick, seed: 13 },
        { x: 48, z: 74, w: 22, d: 18, floors: 34, mat: stone, spire: true, seed: 14 },
        { x: 80, z: 70, w: 20, d: 16, floors: 20, mat: brickDark, seed: 15 },
    ];
    for (const spec of towers) addTower(spec);

    // Mid-rise infill behind the shop row so the skyline is a wall of rooms, not a void
    addBox(root, unitBox, brickBrown, 1.2, 8.2, 43.15, 82, 16.4, 5.9);
    addBox(root, unitBox, black, 1.2, 16.5, 43.15, 82.6, 0.4, 6.3);
    addBox(root, unitBox, brickDark, 1.2, 17.3, 43.4, 40, 1.2, 3.6);
    // Panes sit 5 cm proud of the wall faces (z 40.2 and 46.1), where the facade kit expects them.
    addWindows(1.2, 0.4, 40.15, 78, 16, Math.PI, 21);
    addWindows(1.2, 0.4, 46.15, 78, 16, 0, 22);
    tanks.push([-16, 17.9, 43.4, .92], [25, 16.7, 43.6]);

    // The masonry podium extends beyond the brick. Each surface needs
    // its own setback, including the service windows overlooking the alley.
    const displays = windowDisplays();
    for (const [i, cx] of [-48, 48].entries()) {
        // Return walls over the diner and the hotel and facing the avenues.
        for (const side of [-1, 1]) {
            for (let row = 0; row < (i ? 4 : 3); row++) {
                for (let k = 0; k < 11; k++) {
                    const y = 8.18 + row * 3.25;
                    if (i && side < 0 && y < 14.6) continue;
                    winDummy.push({ x: cx + side * 9.05, y, z: -14.5 + k * 2.5,
                        ry: side * Math.PI / 2, sx: 1.42, sy: 1.45,
                        kind: (row * 3 + k * 5 + i) % 7 < 4 ? "off" : k % 2 ? "on" : "warm" });
                }
            }
        }
        for (const [j, face] of [1, -1].entries()) {
            const z = -2 + face * 14.75, yaw = face > 0 ? 0 : Math.PI;
            addWindows(cx, 6.72, z - face * .2, 16, i ? 13 : 11, yaw, 31 + i * 2 + j);
            trim.box(cream, cx, 6.62, z, 18.81, .22, .46);
            trim.box(iron, cx, 4.37, z, 18.58, .21, .57);
            for (let k = -1; k <= 1; k++) {
                const x = cx + k * 5.9;
                if (face > 0) {
                    displays.add(trim, i * 5 + k + 1, x, 2.25, z + .027, 5.68, 4, yaw);
                    for (const dx of [-1, 1]) trim.box(chrome, x + dx * .91, 2.12, z + .05, .065, 2.6, .08);
                } else {
                    trim.box(iron, x, 1.52, z - .035, 3.7, 3.04, .1);
                    for (let n = 0; n < 12; n++) trim.box(black, x, .13 + n * .248, z - .1, 3.6, .028, .05);
                    trim.box(neonAmber, x, 3.4, z - .12, 1.42, .08, .18);
                }
                for (const dx of [-1, 1]) {
                    winDummy.push({ x: x + dx * 1.45, y: 5.49, z: z + face * .05, ry: yaw,
                        sx: 1.58, sy: .95, kind: dx * k ? "off" : i ? "on" : "warm" });
                }
            }
            for (const dx of [-8.85, -2.95, 2.95, 8.85]) trim.box(cream, cx + dx, 2.15, z, .3, 4.3, .41);
        }
    }

    // The hotel wall is solid above the canopy. Both rows clear its name sign.
    for (const [i, x] of [18.2, 20.1, 22.8, 25.2, 27.6, 30, 32.4, 35.05, 37.26].entries()) {
        for (const [j, y] of [5.58, 8.52, 12.56].entries()) {
            winDummy.push({
                x, y, z: 12.81, ry: 0, sx: 1.25, sy: 1.31,
                kind: (i * 3 + j * 5) % 7 < 3 ? "off" : (i + j) % 2 ? "on" : "warm",
            });
        }
    }

    // The alley windows, front and back rooms over the shops, and their
    // escape landings are arranged around the existing advertising slots.
    for (let i = 0; i < 24; i++) {
        const x = -36.8 + i * 3.2;
        for (let j = 0; j < 4; j++) {
            const y = 3.8 + j * 3.12;
            if ((Math.abs(x) < 4 && j === 0) || (x >= 10 && x <= 20 && j === 0)) continue;
            winDummy.push({ x, y, z: -30.15, ry: 0, sx: 1.32, sy: 1.35,
                kind: (i * 5 + j * 3) % 7 < 4 ? "off" : (i + j) % 2 ? "warm" : "on" });
        }
    }
    for (const [i, x] of [-36.6, -34.3, -32, -29.7, -25, -22.9, -20.8, -18.7, -13.4, -11,
        6.7, 9, 11.3, 13.6, 16.1, 21.3, 23.6, 25.9, 28.2, 32.6, 34.8, 37, 39.2].entries()) {
        for (const y of [8.05, 11]) {
            if (y === 11 && ((x < -9 && x > -16) || x > 31)) continue;
            winDummy.push({ x, y, z: 31.595, ry: Math.PI, sx: 1.5, sy: 1.35,
                kind: (i * 7 + y) % 11 < 5 ? "off" : i % 3 ? "on" : "warm" });
        }
    }
    for (const x of [-13, -8.5, 8.5, 13]) {
        winDummy.push({ x, y: 7.15, z: 12.82, ry: 0, sx: 1.2, sy: 1.05, kind: Math.abs(x) > 10 ? "off" : "warm" });
    }

    const onList = winDummy.filter((w) => w.kind === "on");
    const warmList = winDummy.filter((w) => w.kind === "warm");
    const offList = winDummy.filter((w) => w.kind === "off");
    function fillWins(list, material) {
        const mesh = new THREE.InstancedMesh(winGeo, material, Math.max(1, list.length));
        list.forEach((w, i) => {
            _dummy.position.set(w.x, w.y, w.z);
            _dummy.rotation.set(0, w.ry, 0);
            _dummy.scale.set(w.sx || 1, w.sy || 1, 1);
            _dummy.updateMatrix();
            mesh.setMatrixAt(i, _dummy.matrix);
        });
        root.add(mesh);
        return mesh;
    }
    fillWins(onList, winOn);
    fillWins(warmList, winWarm);
    fillWins(offList, winOff);

    // Each carved surround already includes its own sill.
    const acList = winDummy.filter((w, i) => i % 6 === 0 && w.kind !== "off");
    const acMesh = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.55, 0.28, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x6a7278, roughness: 0.45, metalness: 0.35 }),
        Math.max(1, acList.length),
    );
    acList.forEach((w, i) => {
        _dummy.position.set(w.x, w.y - 0.82 * (w.sy || 1), w.z);
        _dummy.rotation.set(0, w.ry, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        acMesh.setMatrixAt(i, _dummy.matrix);
    });
    root.add(acMesh);

    const ads = buildBillboards(root, scene, adConfig);

    // Alley back wall
    addBox(root, unitBox, brickDark, -22, 8, -32.2, 36, 16, 4);
    addBox(root, unitBox, brickDark, 22, 8, -32.2, 36, 16, 4);
    addBox(root, unitBox, brickDark, 0, 10.5, -32.2, 8, 11, 4);
    for (const x of [-22, -8, 8, 22]) fireEscape(trim, iron, x, -30.2, 1, 2.75, 4, 3.12);
    for (const x of [-39, -26, -13, -4.3, 4.3, 26, 39]) {
        trim.box(brickBrown, x, 7.95, -30.12, .52, 15.9, .28);
        trim.box(rusticated, x, .5, -30.04, .68, 1, .37);
        trim.cyl(iron, x + .35, 7.92, -29.96, .096, .096, 15.84, 8);
    }
    trim.box(rusticated, 0, 15.97, -30.2, 80.4, .35, .72);
    trim.box(iron, 0, 5.12, -30.14, 8.4, .26, .45);
    tanks.push([-25, 16, -32.18, .89], [19, 16, -32.18, .91]);

    // Dumpsters, crates, barrel
    addBox(root, unitBox, new THREE.MeshStandardMaterial({ color: 0x2a3a28, roughness: 0.6, metalness: 0.4 }), -7.8, 0.7, -22.1, 2.8, 1.4, 1.6);
    addBox(root, unitBox, new THREE.MeshStandardMaterial({ color: 0x3a4a32, metalness: 0.4, roughness: 0.5 }), 5.1, 0.6, -25.9, 2.6, 1.2, 1.5);
    addBox(root, unitBox, wood, -1, 0.45, -21.5, 1.4, 0.9, 1.1);
    addBox(root, unitBox, wood, 0.4, 0.35, -21.2, 1.0, 0.7, 0.8);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.7, 10), new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.6, metalness: 0.2 }));
    barrel.position.set(4.2, 0.35, -19.4);
    root.add(barrel);

    // Hanging alley bulb
    addBox(root, unitBox, black, 0, 4.6, -22, 0.04, 1.4, 0.04);
    const bulb = addBox(root, unitBox, neonAmber, 0, 3.85, -22, 0.16, 0.2, 0.16);
    const alleyLight = new THREE.PointLight(0xffc078, 28, 14, 2);
    alleyLight.position.set(0, 3.7, -22);
    scene.add(alleyLight);

    const dinerGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(8.8, 1.8),
        new THREE.MeshBasicMaterial({ color: 0xff3355, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    dinerGlow.position.set(-27.6, 4.7, 12.92);
    root.add(dinerGlow);
    const hotelGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(10.4, 1.6),
        new THREE.MeshBasicMaterial({ color: 0xffb25a, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    hotelGlow.position.set(27.6, 10.4, 12.92);
    root.add(hotelGlow);

    // Hydrants, mailbox, newsstand, phone booth
    const hydrant = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.7, 8), new THREE.MeshStandardMaterial({ color: 0xb82828, roughness: 0.45, metalness: 0.4 }));
    hydrant.position.set(-4.2, 0.35, 14.9);
    root.add(hydrant);
    addBox(root, unitBox, new THREE.MeshStandardMaterial({ color: 0x1a3a6a, metalness: 0.3 }), -16.4, 0.7, 15.2, 0.45, 1.3, 0.28);

    addBox(root, unitBox, wood, -11.85, 0.7, 16.1, 2.6, 1.4, 1.3);
    addBox(root, unitBox, black, -11.85, 1.5, 16.1, 2.7, 0.08, 1.4);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ map: gazetteTex() }));
    paper.position.set(-11.2, 0.95, 16.765);
    root.add(paper);
    addBox(root, unitBox, chrome, -11.2, 1.41, 16.775, 0.74, 0.02, 0.02);

    const under = buildSubway(root, scene, { wood, cream, black, chrome, neonAmber });

    const titles = ["NEON IN THE RAIN", "THE MIDNIGHT VISOR", "ALLEY CATS OF 47TH", "A PIE TO REMEMBER"];
    // The news zipper on the Rivoli marquee (shops.js builds the marquee around it).
    const Z = RIVOLI_ZIPPER;
    const titlePlane = new THREE.Mesh(new THREE.PlaneGeometry(Z.w, Z.h), new THREE.MeshBasicMaterial({ map: zipperCanvas(titles[0]) }));
    titlePlane.position.set(Z.x, Z.y, Z.z);
    titlePlane.rotation.y = Math.PI;
    root.add(titlePlane);

    const shops = buildShops(root, scene, {
        wood, cream, black, chrome, brick, brickDark, neonRed, neonAmber, neonCyan, glass,
    });
    // Fire escapes hang between the shop sign bands and clear of the fascia billboards.
    for (const x of [-32, -21.8, 11.3, 24.6]) fireEscape(trim, iron, x, 31.645, -1, 6.99, 2, 2.95);
    for (const mesh of trim.flush(root)) mesh.name = "Piers & ironwork";
    const skyline = upperStoreys(root, tanks);
    const shopfronts = buildShopfronts(root);
    waterTowers(root, tanks);
    addBox(root, unitBox, rusticated, 1.2, 3.92, 32.16, 80.4, 0.42, 0.4);

    // Manholes + steam
    for (const [x, z] of [[-3, 22.5], [14, 23.2], [-16, 21.8]]) {
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 12), chrome);
        lid.position.set(x, 0.0, z);
        root.add(lid);
    }

    const steamPos = new Float32Array(STEAM_N * 3);
    const steamOrigins = [[-3, 22.5], [14, 23.2], [-16, 21.8], [0, -22]];
    for (let i = 0; i < STEAM_N; i++) {
        const o = steamOrigins[i % steamOrigins.length];
        steamPos[i * 3] = o[0] + (Math.random() - 0.5) * 0.4;
        steamPos[i * 3 + 1] = Math.random() * 2.2;
        steamPos[i * 3 + 2] = o[1] + (Math.random() - 0.5) * 0.4;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
    // Soft round puffs: a radial sprite instead of hard square points.
    const puff = document.createElement("canvas");
    puff.width = puff.height = 64;
    const pg = puff.getContext("2d"), pgr = pg.createRadialGradient(32, 32, 0, 32, 32, 32);
    pgr.addColorStop(0, "rgba(255,255,255,0.55)");
    pgr.addColorStop(0.45, "rgba(255,255,255,0.18)");
    pgr.addColorStop(1, "rgba(255,255,255,0)");
    pg.fillStyle = pgr;
    pg.fillRect(0, 0, 64, 64);
    const steam = new THREE.Points(steamGeo, new THREE.PointsMaterial({
        color: 0xd8d4cc, size: 1.6, map: new THREE.CanvasTexture(puff), transparent: true, opacity: 0.32,
        depthWrite: false, sizeAttenuation: true,
    }));
    scene.add(steam);

    // Cars
    const parked = [
        sedan(scene, { x: -20.1, z: 18.85, yaw: 0, color: 0x5a1a1e }),
        sedan(scene, { x: -6.4, z: 18.85, yaw: Math.PI, kind: "police" }),
        sedan(scene, { x: 14.4, z: 18.85, yaw: 0, taxi: true }),
        sedan(scene, { x: 29.4, z: 18.85, yaw: Math.PI, kind: "limo" }),   // a black limousine waits outside the Astoria
        sedan(scene, { x: -32.2, z: 26.85, yaw: 0, kind: "van", color: 0x2f4a3a }),
        sedan(scene, { x: 8.2, z: 26.85, yaw: Math.PI, taxi: true }),
    ];
    // Traffic drives the whole length of 47th Street, following and stopping (see traffic.js stepTraffic).
    const fleet = [
        [-40, 1, "checker"], [20, -1, "sedan", 0x2a3a5a], [-10, 1, "sedan", 0x6a5030], [36, 1, "checker"],
        [-28, -1, "sedan", 0x7a1c1c], [8, -1, "checker"], [-70, 1, "bus", 0x2e5d3a], [70, -1, "van", 0x3a3a44],
        [110, 1, "sedan", 0x1e3c34], [140, -1, "checker"], [-60, -1, "sedan", 0xc8b890], [90, 1, "checker"],
    ];
    const traffic = fleet.map(([x, dir, kind, color], i) => {
        const car = sedan(scene, { x, z: dir > 0 ? 21.35 : 24.55, yaw: dir > 0 ? 0 : Math.PI, kind, color, moving: dir, seed: i });
        car.userData.sim = { x, dir, v: 8.2, braking: false, len: car.userData.spec?.length || 4.9 };
        addNightLights(car);
        return car;
    });
    const rideCab = sedan(scene, { x: 0, z: 21.35, kind: "checker", driver: true });
    rideCab.visible = false;

    const puddleMat = new THREE.MeshStandardMaterial({
        color: 0x1a2838, metalness: 0.88, roughness: 0.16, transparent: true, opacity: 0.38,
    });
    for (const [x, z, s] of [[-8, 16.4, 1.8], [6.5, 17.1, 1.3], [-22, 22.8, 2.1], [18, 16.6, 1.5], [0.4, -20.5, 1.2]]) {
        const puddle = new THREE.Mesh(new THREE.CircleGeometry(s, 14), puddleMat);
        puddle.userData.puddle = true;
        puddle.rotation.x = -Math.PI / 2;
        puddle.position.set(x, 0.025, z);
        root.add(puddle);
    }

    const peds = [];
    const paths = [
        { side: 0, inner: 15.5, z: 15.5, x0: -48, x1: 48, speed: 1.15 },
        { side: 0, inner: 15.5, z: 15.95, x0: 46, x1: -46, speed: 0.95 },
        { side: 1, inner: 29.15, z: 29.15, x0: -42, x1: 42, speed: 1.05 },
        { side: 1, inner: 29.15, z: 29.55, x0: 40, x1: -40, speed: 0.88 },
        { z: 22.8, x0: 0.2, x1: 0.2, speed: 0.7, cross: true, z0: 16.2, z1: 30.4 },
        { z: 22.8, x0: -27, x1: -27, speed: 0.65, cross: true, z0: 30.2, z1: 16.4 },
    ];
    for (let i = 0; i < 16; i++) {
        const path = paths[i % 4];
        const h = randomPedestrian(0.13 * i + 0.07);
        // The opening free-roam shot starts at the foot of the carpet.
        const t0 = (i + .6) / 16;
        h.userData.path = path;
        h.userData.t = t0;
        placeWalker(h);
        scene.add(h);
        peds.push(h);
    }
    for (let i = 0; i < 4; i++) {
        const path = paths[4 + (i % 2)];
        const h = randomPedestrian(0.61 * i + 0.2);
        h.userData.path = path;
        h.userData.t = (i + .88) / 4;
        h.position.set(path.x0, 0, path.z0 + (path.z1 - path.z0) * h.userData.t);
        scene.add(h);
        peds.push(h);
    }

    const dinerLight = new THREE.PointLight(0xff6655, 35, 12, 2);
    dinerLight.position.set(-27.6, 3.2, 10);
    scene.add(dinerLight);
    const hotelLight = new THREE.PointLight(0xe0b25a, 28, 12, 2);
    hotelLight.position.set(25, 3.2, 10);
    scene.add(hotelLight);
    const hotelUp = new THREE.PointLight(0xffd0a0, 22, 14, 2);
    hotelUp.position.set(27, fy + 2.2, -2);
    scene.add(hotelUp);

    // Stone surrounds, sills and lintels round every window, corbels under the cornices (skipping anything behind a sign).
    const facadeKit = dressFacades(root, { windows: winDummy, brackets });

    return {
        facadeKit,
        skyline,
        shopfronts,
        windowMats: [winOn, winWarm],
        root,
        ads,
        winOn,
        winWarm,
        displays,
        steam,
        steamGeo,
        steamOrigins,
        traffic,
        parked,
        rideCab,
        peds,
        velvet,
        titlePlane,
        titles,
        alleyLight,
        dinerLight,
        hotelLight,
        marquee: velvet.marquee,
        shopCrowd: shops.crowds,
        shopDetails: shops.details,
        shopLamps: shopLampPool(scene, shops.lights),
        playFilm(id) { shops.film.userData.play(id); },
        setShopState(state) { if (state.film && this.currentFilm !== state.film.id) {this.currentFilm=state.film.id; shops.film.userData.play(state.film.id);} },
        barberPole: shops.pole,
        rivoliChase: shops.chase,
        film: shops.film,
        fittings,
        under,
        subwayCrowd: under.crowds,
        setMarquee: velvet.setMarquee,
        setRivoli(line) {
            const tex = zipperCanvas(String(line || "NOW SHOWING").slice(0, 44));
            const old = titlePlane.material.map;
            titlePlane.material.map = tex;
            if (old && old !== tex) old.dispose();
        },
    };
}

export function updateCity(city, dt, t, { outside, reduced, lampMul = 1, rain = 0, zone, position, camera }) {
    city.ads?.update?.(dt, t, { camera, reduced, outside });

    const st = city.steamGeo.attributes.position.array;
    for (let i = 0; i < STEAM_N; i++) {
        st[i * 3 + 1] += dt * (0.45 + (i % 3) * 0.12);
        st[i * 3] += Math.sin(t + i) * dt * 0.05;
        if (st[i * 3 + 1] > 3.2) {
            const o = city.steamOrigins[i % city.steamOrigins.length];
            st[i * 3] = o[0] + (Math.random() - 0.5) * 0.4;
            st[i * 3 + 1] = 0.1;
            st[i * 3 + 2] = o[1] + (Math.random() - 0.5) * 0.4;
        }
    }
    city.steamGeo.attributes.position.needsUpdate = true;

    // Lit windows dim to glass by day.
    for (const m of city.windowMats || []) m.color.setScalar(0.3 + 0.7 * Math.min(1, lampMul ?? 1));
    // Red light at the club crossing, and anyone on a crossing, stop the traffic.
    const stops = [];
    if (Math.floor(t / 3.2) % 3 === 0) stops.push({ x: -3.4, dir: 1 }, { x: 3.6, dir: -1 });
    // ...and the junctions 47th Street shares with the avenues take turns with them.
    stops.push(...junctionStops47th(t));
    for (const ped of city.peds) {
        const path = ped.userData.path;
        if (path.cross && ped.visible && ped.position.z > ROAD.minZ - 0.6 && ped.position.z < ROAD.maxZ + 0.6) stops.push({ x: path.x0 - 2.2, dir: 1 }, { x: path.x0 + 2.2, dir: -1 });
    }
    const sims = city.traffic.map((car) => car.userData.sim);
    stepTraffic(sims, dt, { stops, span: [-428, 294] });
    for (const car of city.traffic) {
        const sim = car.userData.sim;
        car.position.x = sim.x;
        car.rotation.y = sim.dir > 0 ? 0 : Math.PI;
        animateVehicle(car, sim.v * dt, { braking: sim.braking });
    }

    for (const ped of city.peds) {
        const path = ped.userData.path;
        if (path.cross) {
            const span = path.z1 - path.z0;
            ped.userData.t = (ped.userData.t + (dt * path.speed) / Math.abs(span)) % 1;
            ped.position.x = path.x0;
            ped.position.z = path.z0 + span * ped.userData.t;
            ped.rotation.y = span > 0 ? 0 : Math.PI;
        } else {
            const span = path.x1 - path.x0;
            ped.userData.t = (ped.userData.t + (dt * path.speed) / Math.abs(span)) % 1;
            placeWalker(ped);
        }
    }

    city.velvet.update(t, lampMul, reduced);

    const mul = Number.isFinite(lampMul) ? lampMul : 1;
    city.skyline.update(Math.min(1, mul));
    city.shopfronts.update(Math.min(1, mul));
    city.displays.material.emissiveIntensity = .05 + .66 * mul;
    if (city.winOn) {
        const pulse = (reduced?.9:.9+Math.sin(t*.55)*.035)*Math.max(.38,Math.min(1,mul));
        city.winOn.color.setRGB(1 * pulse, 0.89 * pulse, 0.66 * pulse);
        if (city.winWarm) city.winWarm.color.setRGB(1 * pulse, 0.75 * pulse, 0.47 * pulse);
    }
    if (city.alleyLight) city.alleyLight.intensity = 28 * Math.max(1, mul * 0.85);
    if (city.barberPole) city.barberPole.rotation.y += dt * 2.4;
    if (city.rivoliChase) {
        const k = reduced ? -1 : Math.floor(t * 7) % 3;
        city.rivoliChase.forEach((m, i) => m.color.setHex(k < 0 || i === k ? 0xfff0c8 : 0x6a4a22));
    }
    updateSubway(city.under, dt);
    updateInteriors(dt, t, { zone, reduced, outside, position, camera });
    for(const person of city.shopCrowd || []) {
        const home=person.userData.home;if(!home||person.userData.mode==="sit")continue;
        const index=person.userData.shopIndex,cycle=(t+index*3)%18;
        person.rotation.y=home.yaw+(reduced?0:Math.sin(t*.5+index)*.15);
        person.position.z=home.z+(reduced?0:Math.sin(cycle/18*Math.PI*2)*.27);
        person.userData.mode=cycle<5?"lean":"idle";
    }
    if (position) city.shopLamps?.update(dt, position, (s) => s.intensity * (zone === "rivoli" ? 0.7 : 1));
    city.fittings.update(mul, rain);
    {
        const phase = Math.floor(t / 3.2) % 3;
        const L = city.fittings.lamps;
        L.red.color.set(phase === 0 ? 0xff3355 : 0x3a1010);
        L.amber.color.set(phase === 1 ? 0xffb25a : 0x3a2810);
        L.green.color.set(phase === 2 ? 0x39ff14 : 0x1a4a32);
    }
}
