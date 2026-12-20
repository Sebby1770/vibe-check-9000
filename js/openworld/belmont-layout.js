// The hotel, its furniture and its walking paths use the same local coordinates.
// +z leads through the entrance, +x is to the left as you walk in.
export const PLAZA = { x: 65, z: 175, w: 70, d: 34, zone: "plaza", h: 46 };
export const ENTRY = { x: PLAZA.x, z: PLAZA.z - PLAZA.d / 2, w: 4.2, h: 3.18 };
export const SALON_DESK = {
    id: "salon-desk",
    type: "exhibition",
    x: PLAZA.x,
    z: PLAZA.z - 6.95,
    aimY: 1.2,
    reach: 4.1,
    prompt: "[E] BELMONT PHOTO SALON",
};
export const WINGS = [-1, 1];
export const AISLES = [-12, -4, 4, 12];
export const PALMS = [];
export const SEATS = [];
for (const s of WINGS) {
    for (const [x, z] of [
        [6.9, -9],
        [7.1, 4],
        [32, 4.8],
        [12, 5],
        [31, -13],
        [6, 13.8],
    ])
        PALMS.push([s * x, z]);
    for (const x of [18.5, 25.5]) {
        SEATS.push({
            id: "salon-seat-" + s * x,
            x: PLAZA.x + s * x,
            z: PLAZA.z + 1,
            y: 0,
            lookX: PLAZA.x + s * (x < 22 ? 15 : 29),
            lookY: 2.4,
            lookZ: PLAZA.z + 7,
            prompt: "[E] SIT · VIEW THE PRINTS",
        });
    }
}

export function plazaLights() {
    const fixtures = [];
    function lamp(x, y, z, color, intensity, distance) {
        fixtures.push({ x: PLAZA.x + x, y, z: PLAZA.z + z, color, intensity, distance, decay: 2 });
    }
    lamp(0, 4.3, -4, 0xffc480, 48, 14);
    lamp(0, 3.1, -10, 0xffd38e, 27, 12);
    lamp(0, 5, 10, 0x8bcfff, 45, 16);
    for (const s of WINGS) {
        lamp(s * 7, 4, -3, 0x65cedb, 32, 12);
        for (const x of [15, 22, 29]) lamp(s * x, 4, 4, 0xffdaa3, 32, 12);
        for (const x of [16, 28]) {
            lamp(s * x, 3.3, -10, 0xffaf72, 26, 11);
            lamp(s * x, 3.3, 12, 0xffc782, 26, 11);
        }
    }
    return fixtures;
}

export function plazaColliders() {
    const boxes = [];
    function fit(x, z, w, d, h = 10, base = -1) {
        const cx = PLAZA.x + x,
            cz = PLAZA.z + z;
        boxes.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, minY: base, maxY: h });
    }
    const shoulder = (PLAZA.w - ENTRY.w) / 2;
    for (const s of WINGS) {
        fit((s * (ENTRY.w + shoulder)) / 2, -16.8, shoulder, 0.4);
        fit(s * 34.44, 0, 1.12, 34);
        for (const z of AISLES) fit(s * 9.6, z, 1.6, 1.6);
        // The display wall is also the back of the reading room.
        fit(s * 22.3, 7.39, 21.75, 1.72);
        for (const x of [18.5, 25.5]) fit(s * x, 1, 3.6, 1.22, 1.82);
        for (const x of [16, 23, 30]) {
            fit(s * x, -13.8, 4.6, 1.6, 1.75);
            fit(s * x, -11.2, 2, 1.55, 1.75);
            fit(s * x, 14.6, 4.6, 1.6, 1.75);
            fit(s * x, 12, 2, 1.55, 1.75);
        }
    }
    for (const [x, z] of PALMS) fit(x, z, 1.25, 1.25, 1.9);
    fit(0, 16.75, 70, 0.5);
    fit(0, 0, 70, 34, 15, 9.6);
    fit(0, -16.8, ENTRY.w, 0.4, 10, ENTRY.h);
    fit(0, -7, 6.6, 1.9, 1.8);
    fit(0, -3.4, 5.35, 5.35, 6);
    fit(0, 9.6, 6.65, 5.25, 1.8);
    return boxes;
}
