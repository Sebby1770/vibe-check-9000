// Local metres from the centre of Palace Arcade. Both doors open onto the midway.
export const ARCADE = { x: 421, z: -45, width: 34, depth: 26 };
export const cabinetX = [-2, -1, 0, 1, 2].map((i) => -9 + i * 1.75);
export const laneX = [-2, -1, 0, 1, 2].map((i) => 9 + i * 1.86);

function box(x, z, w, d, maxY = 7) {
    return {
        minX: ARCADE.x + x - w / 2,
        maxX: ARCADE.x + x + w / 2,
        minZ: ARCADE.z + z - d / 2,
        maxZ: ARCADE.z + z + d / 2,
        minY: maxY < 2 ? 0 : -1,
        maxY,
    };
}

export const arcadeBoxes = [
    box(0, -12.78, 34.65, 1.28),
    box(-16.6, 0, 1.72, 26.16),
    ...[-1, 1].flatMap((side) => [
        box(side * 9.98, 12.92, 14.54, 1.58),
        box(16.71, side * 7.84, 1.98, 11.28),
        box(side * 3.45, 13, 1.26, 1.63),
        box(16.98, side * 2.82, 1.76, 1.28),
        box(side * 10.4, 11.35, 11.26, 2.46), // souvenir displays
    ]),
    // Low fronts contain their own interaction points. Tall backboards still occlude.
    box(-9, -3.53, 8.88, 2.21, 1.9),
    box(-9, -8.74, 8.9, 8.29),
    box(9, -7.94, 9.53, 9.66, 1.9),
    box(9, -11.36, 9.53, 2.7),
    box(0, -8.12, 7.85, 1.53, 1.9),
    box(0, -10.76, 7.88, 3.76),
    box(-15.48, 2.31, 1.9, 12.2), // penny machines
    box(15.64, 7.18, 1.58, 4.1),
];

export const arcadeLights = [
    [0, 4.9, 1, 0xffd18e, 53, 13],
    [0, 3.6, -6.9, 0xffc98f, 34, 10],
    [0, 3.7, -10.5, 0xffdbc4, 22, 7],
    [0, 3.6, 13.65, 0xffc283, 38, 11],
    [17.55, 3.72, 0, 0xffc186, 33, 10],
    [-8.7, 3.18, -1.74, 0x91f7fb, 32, 11],
    [8.7, 3.45, -3.1, 0xffae6e, 44, 10],
    [9, 4.5, -9.15, 0xffe1b4, 59, 13],
    [-15, 3.7, 1, 0xff947f, 32, 10],
    ...[-1, 1].flatMap((s) => [
        [s * 9, 4.25, 7.1, 0xffcf9a, 45, 12],
        [s * 14.62, 3.26, -5.25, 0xffab73, 14, 7],
        [s * 10, 4.22, 14.4, 0xff9458, 28, 10],
        [18.34, 4.22, s * 8.3, 0x70fafa, 25, 10],
    ]),
].map(([x, y, z, ...light]) => [x + ARCADE.x, y, z + ARCADE.z, ...light]);
