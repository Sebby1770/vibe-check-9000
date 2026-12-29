import * as THREE from "three";
import { animateHuman, randomPedestrian } from "../human.js";
import { boxBatch } from "../interiors/batch.js";
import { board, carpet, fountainPoster, maple, mural, scorecard, varnish } from "./lanes-art.js";

const PI = Math.PI,
    HALF = PI / 2,
    sides = [-1, 1];
const banks = [-15, -9, -4.5, 4.5, 9, 15];
const returns = [-16.5, -10.5, -4.5, 4.5, 10.5, 16.5];
const diner = [-30, -28.4, -26.8, -25.2, -23.6, -22];
const tables = [-2.8, 2.4, 7.6];
export const lanesBoxes = [
    [0, -4.9, 39, 20.2, 1.9],
    ...returns.map((x) => [x, 6.65, 0.82, 2.56]),
    ...banks.map((x) => [x, 10.15, 3.66, 1.25, 1.88]),
    ...sides.flatMap((s) => [
        [19.6 * s, -4.91, 0.48, 20.18],
        [26 * s, -13.81, 11.6, 2.2],
    ]),
    [-26, -8.4, 10.2, 1.28],
    ...diner.map((x) => [x, -6.98, 0.72, 0.72, 1.88]),
    ...tables.flatMap((z) => [
        [-30, z, 1.6, 3.61, 1.88],
        [-28.45, z, 1.43, 1.37],
        [29.8, z, 2.34, 1.34],
    ]),
    [26, -8.4, 8.1, 1.18],
    [31.25, -0.1, 1.32, 16.9],
    [23.14, 2.24, 1.12, 7.42],
    ...sides.flatMap((s) => [
        [s * 12, 14.4, 14, 0.96],
        [s * 26, 14.4, 10, 0.96],
    ]),
];
export const lanesSeats = [
    ...banks.map((x) => [x, 9.94, x, -10.8]),
    ...diner.map((x) => [x, -6.98, x, -10]),
    ...tables.map((z) => [-29.69, z, -23, z]),
];
export const lanesLights = [
    [0, 3.1, -10.9, 0xfff3d4, 50, 10],
    [0, 4.9, 4.8, 0xffdeb0, 48, 12],
    ...sides.flatMap((s) => [
        [s * 6, 4, -10.7, 0x9ffff5, 45, 12],
        [s * 15, 4, -10.7, 0xff9576, 48, 12],
        [s * 10, 4, 1, 0xffc078, 48, 14],
        [s * 6, 3.7, 9.8, 0xff9c71, 36, 10],
        [s * 16, 3.8, 9.8, 0xffdda2, 41, 12],
        [s * 25, 3.7, -8.1, 0xffc189, 57, 13],
        [s * 29, 3.4, -1, 0x99ffef, 42, 11],
        [s * 26, 3.8, 7.2, 0xffae80, 48, 14],
    ]),
];

const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.47 });
const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.49 });
const glow = new THREE.MeshBasicMaterial({ vertexColors: true });
const tone = (color, material = paint) => ({ material, tint: new THREE.Color(color) });
const ink = tone(0x102337),
    black = tone(0x0c1117),
    jade = tone(0x008b87),
    cream = tone(0xffe4bb);
const cherry = tone(0xd94434),
    wood = tone(0x934731),
    wine = tone(0x771c2e),
    brass = tone(0xd3a55d, metal),
    steel = tone(0xbadec9, metal);
const light = (r, g, b) => tone(new THREE.Color(r, g, b), glow);
const amber = light(2.7, 1.48, 0.51),
    mint = light(0.18, 2, 1.65),
    pink = light(2.8, 0.105, 0.16);
const pane = new THREE.PlaneGeometry(),
    ball = new THREE.SphereGeometry(1, 14, 9),
    bulb = new THREE.SphereGeometry(1, 6, 4),
    shoe = new THREE.SphereGeometry(1, 9, 5),
    handle = new THREE.TorusGeometry(0.155, 0.031, 5, 13);
const pin = new THREE.LatheGeometry(
    [
        [0.052, 0],
        [0.099, 0.09],
        [0.105, 0.154],
        [0.093, 0.21],
        [0.043, 0.31],
        [0.041, 0.36],
        [0.048, 0.41],
        [0.063, 0.457],
        [0.052, 0.501],
        [0.03, 0.523],
        [0.001, 0.53],
    ].map((p) => new THREE.Vector2(...p)),
    10,
);
const pinWhite = new THREE.MeshStandardMaterial({
    color: 0xffefda,
    emissive: 0xf7dfc0,
    emissiveIntensity: 0.39,
    roughness: 0.29,
});
const colors = [0xa9283e, 0x113146, 0x009891, 0xed9b32, 0x473673].map((c) => tone(c, metal));

function tenpin(b, x, y, z, size = 1) {
    b.geo(pinWhite, pin, x, y, z, size, size, size);
    for (const h of [0.33, 0.372]) b.cyl(wine, x, y + h * size, z, 0.047 * size, 0.047 * size, 0.017 * size, 10);
}
function houseBall(b, x, y, z, i) {
    b.geo(colors[i % colors.length], ball, x, y, z, 0.177, 0.177, 0.177);
    for (const [dx, dy] of [
        [-0.04, 0.055],
        [0.04, 0.055],
        [0, -0.029],
    ])
        b.geo(black, bulb, x + dx, y + dy, z + 0.158, 0.022, 0.022, 0.022);
}
function alley(b, low) {
    const { geo, box } = b;
    const map = mural(low),
        boards = maple(),
        polish = varnish(map);
    box(ink, 0, 3.33, -14, 39.1, 6.66, 1.54);
    geo(new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.46, 1.46, 1.46) }), pane, 0, 3.3, -13.2, 39, 6.5);
    box(amber, 0, 2.26, -13.1, 39, 0.044, 0.045);
    box(mint, 0, 2.16, -13.11, 39, 0.04, 0.055);
    box(ink, 0, 0.991, -12.93, 39, 0.184, 0.53);
    box(amber, 0, 0.905, -12.61, 39, 0.047, 0.084);
    for (let i = -6; i <= 6; i++) {
        const x = i * 3;
        geo(boards, pane, x, 0.05, -4.1, 1.8, 18.2, 1, 0, -HALF);
        geo(polish, pane, x, 0.051, -4.1, 1.8, 18.2, 1, 0, -HALF);
        box(black, x, 0.043, 5.057, 3, 0.029, 0.114);
        box(i ? cream : pink, x, 0.052, 5.12, 2.98, 0.017, 0.035);
        for (const s of sides) {
            box(black, x + s * 1.075, 0.031, -4.09, 0.35, 0.014, 18.18);
            box(steel, x + s * 0.909, 0.039, -4.09, 0.018, 0.021, 18.18);
            box(wood, x + s * 1.37, 0.095, -4.09, 0.24, 0.14, 18.18);
            box(i ? mint : pink, x + s * 1.246, 0.128, -4.09, 0.021, 0.037, 18.18);
            box(brass, x + s * 1.391, 0.172, -4.09, 0.067, 0.018, 18.18);
            box(ink, x + s * 1.37, 0.49, -12.05, 0.21, 0.91, 2.23);
            box(i ? amber : mint, x + s * 1.37, 0.51, -10.925, 0.05, 0.67, 0.034);
        }
        // Lane 07 gets its own live equipment and aim guides in rack.js.
        if (i)
            for (let row = 0; row < 4; row++)
                for (let col = 0; col <= row; col++) tenpin(b, x + (col - row / 2) * 0.35, 0.05, -10.8 - row * 0.303);
    }
    return polish;
}

function approach(b) {
    const { box, cyl, geo } = b;
    for (const [k, x] of returns.entries()) {
        box(ink, x, 0.185, 6.65, 0.74, 0.32, 2.46);
        box(cherry, x, 0.501, 5.98, 0.75, 0.59, 1.05);
        geo(cherry, ball, x, 0.78, 5.98, 0.377, 0.31, 0.526);
        geo(black, ball, x, 0.63, 6.476, 0.258, 0.253, 0.043);
        box(cream, x, 0.883, 6.24, 0.576, 0.062, 0.46);
        for (const s of sides) {
            box(steel, x + s * 0.155, 0.49, 7.12, 0.047, 0.067, 1.53);
            box(cream, x + s * 0.365, 0.613, 5.99, 0.047, 0.077, 1.01);
        }
        for (let i = 0; i < 3; i++) houseBall(b, x, 0.609, 6.76 + i * 0.385, k + i);
        box(steel, x, 0.4, 7.84, 0.55, 0.29, 0.065);
    }
    // A pair of suspended atomic mobiles over the returns. The through
    // sightline down lane seven stays open from the elevator to the pins.
    const orbit = new THREE.TorusGeometry(1.13,.026,5,40);
    for(const s of sides) {
        const x=4.5*s, z=5.83;
        cyl(steel,x,5.94,z,.028,.028,1.76,7);
        for(let i=0;i<3;i++) {
            const tilt=(i-1)*.57;
            geo(i===1?steel:i===2?mint:pink,orbit,x,5.013,z,1.55,.591,1,0,.284,tilt);
            for(const sign of sides)
                geo(i===1?amber:cream,ball,x+sign*1.751*Math.cos(tilt),5.013+sign*1.751*Math.sin(tilt),z,.092,.092,.092);
        }
        geo(cherry,ball,x,5.013,z,.455,.455,.455);
        for (const [u,v] of [[.113,.163],[-.091,.132],[.076,-.07]])
            geo(black,bulb,x+u,5.013+v,z+.423,.063,.061,.031);
        for (let k=0;k<4;k++) {
            const at=s*(6.48+k*.286);
            for (const sign of sides) box(k%2?amber:mint,at,5.012+sign*.155,z,.07,.468,.066,0,0,s*sign*.679);
        }
    }
    const score = scorecard();
    for (const [k, x] of banks.entries()) {
        const seat = k % 2 ? jade : cherry;
        // A single pedestal and three swept vinyl seat shells per bench.
        box(steel, x, 0.326, 10.1, 3.42, 0.143, 0.31);
        for (const s of sides) box(ink, x + s * 1.32, 0.18, 10.13, 0.184, 0.33, 0.85);
        for (const offset of [-1.18, 0, 1.18]) {
            const u = x + offset;
            box(seat, u, 0.453, 10.12, 1.11, 0.169, 0.914);
            box(cream, u, 0.399, 10.12, 1.136, 0.073, 0.95);
            box(seat, u, 0.831, 10.512, 1.117, 0.836, 0.162, 0, 0.148);
            box(cream, u, 1.225, 10.575, 1.141, 0.061, 0.2, 0, 0.148);
            box(steel, u, 0.836, 10.631, 0.108, 0.75, 0.077, 0, 0.148);
            for (let j = -2; j < 3; j++) box(wine, u + j * 0.184, 0.864, 10.428, 0.016, 0.558, 0.022, 0, 0.148);
        }
        if (Math.abs(x) !== 4.5) {
            box(ink, x, 4.18, 5.48, 4.24, 1.783, 0.36);
            for (const s of sides) {
                box(brass, x + s * 1.55, 5.838, 5.49, 0.07, 1.842, 0.071);
                box(amber, x, 4.18 + s * 0.82, 5.7, 4.11, 0.05, 0.097);
            }
            geo(score, pane, x, 4.18, 5.692, 3.94, 1.48);
        }
        cyl(steel, x, 5.491, 10, 0.042, 0.042, 2.56, 8);
        cyl(seat, x, 4.033, 10, 0.22, 0.795, 0.43, 24);
        cyl(amber, x, 3.818, 10, 0.749, 0.749, 0.038, 24);
        box(cream, x, 2.61, 14.41, 3.91, 4.7, 0.15);
        for (let i = -5; i <= 5; i++) box(i % 2 ? seat : wood, x + i * 0.354, 2.617, 14.284, 0.234, 4.34, 0.18);
        for (const y of [0.54, 4.71]) box(mint, x, y, 14.16, 3.81, 0.051, 0.046);
    }
}

function dinerWing(b) {
    const { box, cyl, geo } = b;
    const menu = board("Soda Fountain", "MALTS  25¢     •     HOT DOGS  15¢", "#ffdda5", "#7b2032");
    box(cherry, -26, 4.19, -12.54, 10.65, 3.55, 0.27);
    geo(menu, pane, -26, 4.19, -12.38, 10.44, 2.61);
    box(jade, -26, 0.55, -8.4, 10.07, 1.05, 1.12);
    box(cream, -26, 1.16, -8.4, 10.21, 0.173, 1.29);
    box(pink, -26, 1.051, -7.81, 10.07, 0.039, 0.11);
    for (let k = 0; k < 48; k++) box(steel, -30.93 + 0.21 * k, 0.528, -7.833, 0.037, 0.887, 0.038);
    for (const x of diner) {
        cyl(steel, x, 0.099, -6.98, 0.274, 0.31, 0.146);
        cyl(steel, x, 0.408, -6.98, 0.068, 0.096, 0.62);
        cyl(cream, x, 0.669, -6.98, 0.344, 0.322, 0.086, 18);
        cyl(cherry, x, 0.786, -6.98, 0.318, 0.35, 0.16, 18);
        cyl(cream, x, 1.358, -8.4, 0.078, 0.059, 0.234);
        cyl(wine, x, 1.479, -8.4, 0.073, 0.073, 0.012);
        cyl(cherry, x, 1.557, -8.4, 0.01, 0.01, 0.194, 6, 0, 0, 0.17);
        box(steel, x, 1.47, -12.64, 1.58, 2.56, 0.36);
        for (let i = 0; i < 3; i++) {
            const y = 0.817 + i * 0.594;
            box(cream, x, y, -12.36, 1.539, 0.072, 0.562);
            for (let j = -2; j <= 2; j++) {
                const u = x + j * 0.24;
                cyl(i % 2 ? cherry : jade, u, y + 0.187, -12.23, 0.059, 0.064, 0.293, 8);
                cyl(brass, u, y + 0.371, -12.23, 0.037, 0.037, 0.098, 8);
                cyl(cream, u, y + 0.17, -12.23, 0.067, 0.067, 0.089, 8);
            }
        }
    }
    for (const [i, z] of tables.entries()) {
        // Framed enamel advertisements line the wall above the banquettes.
        box(brass, -31.86, 3.17, z, 0.15, 3.31, 2.57);
        box(ink, -31.77, 3.17, z, 0.06, 3.2, 2.46);
        geo(fountainPoster(i), pane, -31.72, 3.17, z, 2.34, 3.08, 1, HALF);
        for (const side of sides) box(brass, -31.84, 3.14, z + side * 2.31, 0.16, 3.96, 0.058);
        box(cherry, -30, 0.335, z, 1.451, 0.615, 3.59);
        box(wine, -30.59, 0.883, z, 0.241, 1.26, 3.66);
        for (let i = -4; i <= 4; i++) box(cherry, -30.41, 0.966, z + i * 0.393, 0.233, 1.01, 0.365);
        cyl(steel, -28.45, 0.415, z, 0.121, 0.242, 0.792);
        cyl(brass, -28.45, 0.782, z, 0.72, 0.72, 0.137, 24);
        cyl(cream, -28.45, 0.862, z, 0.716, 0.716, 0.045, 24);
        cyl(brass, -28.45, 1.048, z, 0.017, 0.068, 0.37);
        cyl(amber, -28.45, 1.219, z, 0.134, 0.213, 0.238);
    }
}

function proShop(b) {
    const { box, cyl, geo } = b;
    box(ink, 26, 4.239, -12.556, 10.69, 3.36, 0.31);
    geo(board("The Pro Shop", "SHOE HIRE    •    BAGS    •    BALLS", "#9ffff2"), pane, 26, 4.239, -12.373, 10.43, 2.62);
    box(ink, 26, 0.58, -8.4, 8, 1.11, 1.076);
    box(wood, 26, 1.18, -8.4, 8.14, 0.121, 1.18);
    for (const y of [0.18, 0.94]) box(mint, 26, y, -7.84, 7.87, 0.041, 0.052);
    for (let i = -4; i <= 4; i++) houseBall(b, 26 + i * 0.85, 1.416, -8.4, 4 + i);
    for (let k = 0; k < 14; k++) {
        const x = 21.45 + k * 0.7;
        box(wood, x, 1.41, -12.61, 0.065, 2.745, 0.682);
        for (let j = 0; j < 5; j++) {
            const y = 0.171 + j * 0.523;
            box(wood, x + 0.35, y, -12.63, 0.701, 0.059, 0.71);
            for (const s of sides) {
                const u = x + 0.35 + s * 0.125;
                box(cream, u, y + 0.085, -12.53, 0.194, 0.058, 0.459);
                geo((k + j) % 2 === 0 ? cherry : jade, shoe, u, y + 0.148, -12.53, 0.097, 0.095, 0.216);
                box(cream, u, y + 0.225, -12.54, 0.068, 0.048, 0.136);
            }
        }
    }
    // Open trophy wall and a free-standing rack of house balls.
    box(ink, 31.775, 2.06, -0.1, 0.377, 4.12, 16.52);
    for (let i = -3; i <= 3; i++) {
        const z = i * 2.31;
        for (const y of [1.14, 2.53]) {
            box(brass, 31.19, y, z, 1.02, 0.119, 2.3);
            box(wood, 30.995, y + 0.192, z, 0.502, 0.26, 0.772);
            cyl(brass, 30.992, y + 0.494, z, 0.094, 0.155, 0.349);
            cyl(brass, 30.992, y + 0.823, z, 0.36, 0.112, 0.472, 18);
            for (const s of sides) geo(brass, handle, 30.992, y + 0.861, z + s * 0.283, 1, 1, 1, HALF);
            box(amber, 30.668, y + 0.99, z, 0.049, 0.037, 1.41);
        }
        box(brass, 30.765, 2.12, z - 1.13, 0.089, 4.19, 0.094);
    }
    for (const z of tables) {
        box(ink, 29.8, 0.216, z, 2.24, 0.398, 1.24);
        cyl(brass, 29.8, 0.481, z, 0.443, 0.48, 0.154, 18);
        tenpin(b, 29.8, 0.56, z, 3.21);
    }
    for (const y of [0.264, 0.833, 1.41]) {
        box(wood, 23.14, y, 2.24, 1.09, 0.097, 7.36);
        for (let i = 0; i < 15; i++)
            for (const s of sides) houseBall(b, 23.14 + s * 0.236, y + 0.224, -0.961 + i * 0.45, i + (s < 0 ? 2 : 0));
    }
    for (const z of [-1.38, 5.86]) box(brass, 23.14, 0.846, z, 1.085, 1.64, 0.093);
}

export function buildLanes(root, quality = {}) {
    const b = boxBatch(),
        { box, geo } = b;
    const low = quality.low || quality.tier === "low";
    geo(carpet(), pane, 0, 0.025, 0, 64, 30, 1, 0, -HALF);
    box(ink, 0, 6.91, 0, 64, 0.22, 30);
    for (const s of sides) {
        box(jade, 32.099 * s, 3.39, 0, 0.2, 6.8, 30.2);
        box(ink, 0, 3.39, 15.099 * s, 64, 6.8, 0.2);
        box(wood, 19.6 * s, 0.577, -4.91, 0.441, 1.147, 20.18);
        box(amber, 19.6 * s, 1.158, -4.91, 0.467, 0.064, 20.18);
        box(ink, 26 * s, 1.46, -13.86, 11.93, 2.92, 2.28);
        for (let i = 0; i < 5; i++) {
            const z = 4.71 - i * 4.38;
            box(jade, 19.6 * s, 3.86, z, 0.422, 5.67, 0.428);
            box(pink, 19.6 * s, 3.786, z + 0.226, 0.116, 4.97, 0.047);
        }
        for (const y of [1.16, 5.14, 5.41]) {
            box(y === 5.14 ? pink : brass, s * 31.871, y, 0, 0.18, 0.082, 29.93);
            box(y === 5.14 ? mint : brass, s * 17.41, y, 14.88, 28.93, 0.081, 0.19);
        }
        for (const z of [-10, -6, -2, 2, 6, 10]) {
            box(ink, 26 * s, 5.51, z, 10, 0.46, 0.751);
            box(amber, 26 * s, 5.264, z, 9.65, 0.052, 0.357);
            box(steel, 26 * s, 6.168, z, 0.053, 1.27, 0.051);
        }
        for (const x of [12, 26]) {
            box(ink, x * s, 2.09, 14.61, x === 12 ? 14 : 10, 4.19, 0.58);
            if (x === 26)
                geo(
                    board("Lucky Lanes", "B E L M O N T    P L A Z A", "#ffdfa3", "#702139"),
                    pane,
                    x * s,
                    2.61,
                    14.273,
                    8.75,
                    2.19,
                    1,
                    PI,
                );
        }
    }
    for (let i = -6; i <= 6; i++) {
        const x = i * 3;
        box(jade, x, 6.649, -4, 2.9, 0.283, 18.49);
        box(ink, x, 6.379, -4, 2.441, 0.25, 18.14);
        for (const s of sides) box(i % 2 ? mint : amber, x + s * 1.106, 6.233, -4, 0.114, 0.061, 17.75);
    }
    // Theatre-style pilot lamps along the playable pair of rails. All the
    // bulbs on one wire share a material, so nothing moves under the ball.
    const chasers = Array.from({ length: 4 }, () => new THREE.MeshBasicMaterial());
    for (const s of sides)
        for (let i = 0; i < 32; i++) {
            b.geo(chasers[i % 4], bulb, s * 1.39, 0.196, 4.64 - i * 0.49, 0.045, 0.035, 0.045);
        }
    const polish = alley(b, low);
    approach(b);
    dinerWing(b);
    proShop(b);
    for (const mesh of b.flush(root)) {
        mesh.name = "Lucky Lanes • " + (mesh.material === polish ? "maple reflections" : "interior");
        mesh.userData.noShadow = true;
        if (mesh.material === polish) mesh.renderOrder = 1;
    }
    const attendants = [
        randomPedestrian(0.19, { anim: "idle", outfit: "waitress", hairStyle: "bob" }),
        randomPedestrian(0.73, { anim: "idle", outfit: "clerk" }),
    ];
    attendants[0].position.set(-26.1, 0.025, -9.64);
    attendants[1].position.set(25.4, 0.025, -9.68);
    root.add(...attendants);
    return ({ t = 0, reduced, complete, crowdOn }) => {
        for (const person of attendants) {
            person.visible = !!crowdOn;
            if (crowdOn && !reduced) animateHuman(person, t, { mode: "idle" });
        }
        const active = Math.floor(t * 5) % 4;
        chasers.forEach((m, i) => {
            const intensity = reduced ? 1 : i === active ? 2.25 : 0.36;
            m.color.setHex(complete ? 0x64ffdd : 0xffb157).multiplyScalar(intensity);
        });
    };
}
