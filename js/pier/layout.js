import { clubBoxes,clubTargets } from "../harbor/club-layout.js";
import { ARCADE, arcadeBoxes, arcadeLights, cabinetX, laneX } from "./arcade-layout.js";

export const deck = { x: 446, z: -41, w: 96, d: 98 };
export const stops = [
    { id: "gate", name: "Comet Pier", x: 456, z: 14, lookX: 456, lookY: 9.2, lookZ: -32 },
    { id: "wheel", name: "Sky Queen", x: 456, z: -64.2, lookX: 456, lookY: 2.25, lookZ: -68 },
    { id: "coaster", name: "Riptide", x: 488, z: -34, lookX: 493, lookY: 2.27, lookZ: -34 },
    { id: "orbit", name: "Orbit", x: 412, z: -44.7, lookX: 412, lookY: 1.25, lookZ: -48 },
    { id: "roll", name: "Roll-a-Ball", x: 430, z: -45.4, lookX: 430, lookY: 1.12, lookZ: -48.5 },
    { id: "prizes", name: "Prize counter", x: 421, z: -50, lookX: 421, lookY: 1.45, lookZ: -53 },
    { id: "marigold", name: "S.S. Marigold", x: 450, z: 31.25, lookX: 450, lookY: 2.05, lookZ: 36 },
    { id: "club", name: "Boat Club", x: 503, z: 23, lookX: 506.3, lookY: 1.49, lookZ: 23 },
    { id: "exit", name: "Pier 47", x: 389, z: 22.8, lookX: 365, lookY: 1.7, lookZ: 22.8 },
];
function target(action, x, z, aimY, reach, prompt) {
    return { id: "comet-" + action, type: "comet", action, x, z, y: 0, aimY, reach, prompt: "[E] " + prompt };
}
export const targets = [
    { id:"marigold", type:"marigold", action:"marigold", x:450, z:36, aimY:1.74, y:0, reach:5.2, prompt:"[E] BOARD THE S.S. MARIGOLD" },
    ...clubTargets.map(t=>({...t,action:"club"})),
    target("wheel", 456, -68.2, 1.6, 4.7, "RIDE SKY QUEEN"),
    target("coaster", 492.85, -34, 1.57, 5.3, "RIDE RIPTIDE"),
    target("prizes", 421, -53, 1.35, 4.5, "REDEEM TICKETS"),
    ...cabinetX.map((x) => target("orbit", x + ARCADE.x, -47.98, 1.37, 4.6, "PLAY ORBIT PINBALL")),
    ...laneX.map((x) => target("roll", x + ARCADE.x, -48.8, 1.23, 4.7, "PLAY ROLL-A-BALL")),
    ...[445, 467].map((x) => target("gate", x, -2.7, 1.57, 4.7, "COMET PIER GUIDE")),
];
export const isPalace = (x, z) => Math.abs(x - ARCADE.x) < 16.87 && Math.abs(z - ARCADE.z) < 12.85;
export const isFair = (x, z) => (x >= 398 && x <= 590 && z >= -155 && z <= 8) || (x >= 431 && x <= 481 && z >= 8 && z <= 20);
export const booths = [
    [433, -14],
    [479, -14],
    [476, -54],
    [414, -68],
];
export const lamps = [444, 468].flatMap((x) => [-11, -25, -53, -64].map((z) => [x, z]));
export const benches = [443, 469].flatMap((x) => [-19, -58].map((z) => [x, z]));
export const pierSeats = benches.map(([x, z], i) => ({
    id: "comet-seat-" + i,
    x,
    z,
    y: 0,
    lookX: 456,
    lookZ: z,
    prompt: "[E] TAKE A SEAT",
}));
function box(minX, maxX, minZ, maxZ, maxY = 3) {
    return { minX, maxX, minZ, maxZ, minY: 0, maxY };
}
export function pierBoxes() {
    return [
        box(447,453,35.4,38,1.9),
        box(397, 398.53, -91, 8),
        box(492.6, 494, -91, 8, 1.92),
        box(398, 493, -91, -89.47),
        box(427, 485, -90, -68, 1.92),
        ...arcadeBoxes,
        ...clubBoxes,
        ...[445, 467].map((x) => box(x - 2.02, x + 2.02, -6.6, -2.2, 1.92)),
        ...lamps.map(([x, z]) => box(x - 0.28, x + 0.28, z - 0.28, z + 0.28)),
        ...benches.map(([x, z]) => box(x - 0.61, x + 0.61, z - 2, z + 2, 1.8)),
        ...booths.map(([x, z]) => box(x - 4.1, x + 4.1, z - 2.36, z + 2.36)),
    ];
}
export function pierLights() {
    return [
        ...arcadeLights,
        [450, 2.4, 35.85, 0xffbd63, 16, 7],
        [502,3.5,23,0xffcc80,22,9], [493,3.4,23,0xffa436,15,7], [518,3,28.5,0xffaa47,12,7],
        [456, 4.1, -67.5, 0xffcd8a, 30, 11],
        [450.6, 2.95, -68.3, 0x7dfff0, 10, 6],
        [461.4, 2.95, -68.3, 0xff8d69, 12, 6],
        [489, 4.5, -34, 0xffb46f, 46, 12],
        [500, 4.2, -34, 0xffbc8d, 48, 12],
        [456, 5, -4, 0xffb071, 54, 19],
        ...[445, 467].map((x) => [x, 3, -1, 0xffcd86, 39, 11]),
        ...lamps.map(([x, z]) => [x, 4.32, z, 0xffd8a1, 48, 13]),
        ...booths.map(([x, z]) => [x, 3, z + 3, 0xffbe83, 39, 10]),
    ].map(([x, y, z, color, intensity, distance]) => ({ x, y, z, color, intensity, distance, decay: 2 }));
}
