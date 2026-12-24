// Approach any pair of lobby doors under the Royal's marquee.
export const ROYAL = { id: "royal", name: "Royal Theatre", x: -265.1, y: 0, z: 78.9, kind: "local" };
export const royalDoors = [-4.57, -2.285, 0, 2.285, 4.57].map((offset) => ({
    type: "royal",
    x: -267.18,
    z: ROYAL.z + offset,
    aimY: 1.6,
    reach: 3.85,
    prompt: "[E] ROYAL · WATCH THE LAST EXPRESS",
}));
