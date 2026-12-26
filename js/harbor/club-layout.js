// Local +Z faces the arrival on Pier 47. Local +X follows the gangway.
export const clubOrigin = { x: 502.5, z: 23 };
export const clubStart = { x: 481, z: 22, lookX: 495, lookY: 3.15, lookZ: 23 };
export const isClub = (x, z) => Math.abs(x - clubOrigin.x) <= 7.5 && Math.abs(z - clubOrigin.z) <= 9;

function solid(u, v, w, d, maxY = 5) {
    const x = clubOrigin.x - v,
        z = clubOrigin.z + u;
    return {
        minX: x - d / 2,
        maxX: x + d / 2,
        minZ: z - w / 2,
        maxZ: z + w / 2,
        minY: -0.07,
        maxY: Math.max(1.94, maxY),
        sightMaxY: maxY,
    };
}

export const clubBoxes = [
    ...[-1, 1].flatMap((side) => [
        solid(8.92 * side, 0, 0.26, 15),
        solid(5.25 * side, 7.43, 7.5, 0.28), // 3m opening under the marquee
        solid(2.1 * side, 9.24, 0.46, 0.46),
        solid(5.5 + side * 1.45, -15.96, 0.29, 0.29, 3.7),
        solid(5.5 + side * 2, -14.88, 0.16, 4.8, 1.1),
    ]),
    solid(-2.425, -7.44, 13.15, 0.25),
    solid(7.925, -7.44, 2.15, 0.25),
    solid(0, -3.8, 6.65, 1.18, 1.1), // ticket counter and returns
    ...[-1, 1].map((side) => solid(2.91 * side, -5.52, 0.8, 2.3, 1.05)),
    solid(-5.84, -6.86, 4.3, 0.95, 3.2),
    solid(-8.05, -1.1, 1.48, 4.15, 1.26),
    solid(-8.45, 4.7, 0.7, 2.9, 2.96),
    solid(6, 2.81, 3.63, 2.2, 1.09),
    solid(5.5, -16.5, 1.25, 0.63, 1.12),
];

export const clubSeats = [-1, 1].map((side, i) => ({
    id: "boat-club-" + i,
    x: clubOrigin.x + 1.1 + side * 0.94,
    z: 15.08,
    y: 0,
    lookX: 502,
    lookZ: 26,
    prompt: "[E] REST IN THE CLUB",
}));
export const clubTargets = [
    {
        id: "harbor-counter",
        type: "harbor",
        x: 506.3,
        z: 23,
        y: 0,
        aimY: 1.49,
        reach: 4.3,
        prompt: "[E] NORTH RIVER BOAT CLUB",
    },
    { id: "harbor-jetty", type: "harbor", x: 519, z: 28.5, y: 0, aimY: 1.44, reach: 4.3, prompt: "[E] BOARD THE BLUEBIRD" },
];
