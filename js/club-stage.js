/* The two stages share velvet wings, milk-glass footlights and the star from
   the ceiling. Soft pools on the cloth and stage stand in for local lights. */
import * as THREE from "three";
import { falloff } from "./club-lighting.js";
import { SECOND_Y } from "./zones.js";

const half = Math.PI / 2, plane = new THREE.PlaneGeometry(1, 1);
const lamp = new THREE.SphereGeometry(.039, 7, 5);
const jewel = new THREE.OctahedronGeometry(1);

function spillLight(b) {
    const material = new THREE.MeshBasicMaterial({
        map: falloff(), transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, vertexColors: true,
    });
    return (x, y, z, width, height, color, power, yaw = 0, pitch = 0) => {
        const tint = new THREE.Color(color).multiplyScalar(power);
        b.geo({ material, tint }, plane, x, y, z, width, height, 1, yaw, pitch);
    };
}

function star(b, m, x, y, z, size) {
    b.geo(m.cove, jewel, x, y, z, size * .13, size, .015);
    b.geo(m.gilt, jewel, x, y, z, size * .68, size * .12, .016);
}

export function danceStage(b, m, rig) {
    const spill = spillLight(b);
    const arch = (mat, radius, width, z) => {
        const arc = new THREE.TorusGeometry(radius, width, 6, 64, Math.PI);
        b.geo(mat, arc, 0, 3.38, z, 1, .154, 1);
    };
    // A shallow shell canopy over the turntables, like a theater orchestra pit.
    for (const [material, r] of [[m.gilt, 4.82], [rig, 4.72], [m.gilt, 4.62]]) {
        arch(material, r, .05, -11.61);
    }
    for (let k = 0; k <= 36; k++) {
        const a = k * Math.PI / 36;
        const y = 3.38 + .726 * Math.sin(a), x = 4.72 * Math.cos(a);
        b.geo(m.glowWarm, lamp, x, y, -11.56);
        if (k % 3 === 0) b.box(m.gilt, x, (4.17 + y) / 2, -11.61, .025, 4.17 - y, .04);
    }
    for (const side of [-1, 1]) {
        for (let j = 0; j < 6; j++) {
            const x = side * (4.524 + j * .114), top = 3.77 - .087 * j;
            b.box(m.walnut, x, (top + .65) / 2, -11.74, .119, top - .65, .23);
            b.box(j % 2 ? m.gilt : rig, x, (top + .65) / 2, -11.615, .037, top - .73, .027);
            b.cyl(m.gilt, x, top, -11.74, .062, .071, .099, 8);
        }
        // Graduated organ pipes behind the radio cabinets.
        for (let j = 0; j < 9; j++) {
            const x = side * (3.24 + j * .13), h = .95 + j * .194;
            b.cyl(m.gilt, x, .65 + h / 2, -12.13, .058, .058, h, 10);
            b.cyl(j % 2 ? rig : m.cove, x, .66 + h, -12.13, .046, .061, .076, 10);
            b.box(m.lacquer, x, h + .52, -12.074, .059, .067, .011);
        }
        for (const [dx, dy] of [[1.76, 2.51], [2.19, 2.94], [2.57, 2.22]]) {
            // Suspended ornaments stop short of the actor's movement.
            b.cyl(m.gilt, side * dx, (dy + 4.23) / 2, -11.765, .007, .007, 4.23 - dy, 4);
            star(b, m, side * dx, dy, -11.765, .162);
        }
        spill(side * 4.75, 2.54, -11.558, 2.55, 3.3, 0xff8148, .11);
        spill(side * 3.84, .659, -11.42, 2.18, 2.28, 0xff8f4a, .176, 0, -half);
        spill(side * 2.86, .012, -9.655, 4.43, 2.05, 0xf18551, .127, 0, -half);
    }
    for (let i = -5; i <= 5; i++) {
        spill(.92 * i, .308, -9.88, .49, .5, 0xffab52, .31);
    }
}

export function supperClub(b, m, tables, drape) {
    const spill = spillLight(b), y = SECOND_Y + .44, z = -14.336;
    const shade = new THREE.MeshBasicMaterial({
        map: falloff(), color: 0x080206, transparent: true, depthWrite: false, opacity: .78,
    });
    const shadow = (x, z, w, d, h = y) => b.geo(shade, plane, x, h + .006, z, w, d, 1, 0, -half);
    // Spill just in front of the footlights and over the stage boards.
    spill(0, y + .003, -13.21, 3.06, 2.57, 0xffc89b, .25, 0, -half);
    spill(0, y + 1.18, z, 3.09, 2.49, 0xea8750, .13);
    for (let i = -11; i <= 11; i++) {
        spill(.307 * i, y - .19, -11.837, .445, .393, 0xffac50, .46);
        spill(.307 * i, SECOND_Y + .018, -11.814, .97, 1.46, 0xffab51, .083, 0, -half);
    }
    shadow(-2, -13.18, 2.2, 1.91);
    shadow(1.94, -13.2, 2.17, 1.98);
    shadow(0, -13.015, .89, .829);
    shadow(-.08, -12.72, .41, .39);
    // Side curtains gathered toward the lip of the stage. A curved band
    // above the curtain picks out the contour of the fan.
    for (const side of [-1, 1]) {
        const x = side * 3.11;
        b.geo(m.velvetDeep, drape, x, y + 1.31, z + .15);
        b.box(m.gilt, x, y + 1.124, z + .168, .567, .088, .22);
        b.box(m.gilt, x - side * .26, y + .998, z + .192, .032, .244, .032);
        b.cyl(m.cove, x - side * .26, y + .847, z + .192, .028, .068, .151, 8);
        for (let j = 0; j < 7; j++) {
            const x = side * (1.54 + j * .146);
            const h = 2.21 + .164 * Math.cos(j * 1.32);
            b.cyl(m.gilt, x, y + (h + 2.475) / 2, z + .062, .007, .007, 2.475 - h, 5);
            star(b, m, x, y + h, z + .062, j % 2 ? .077 : .121);
        }
        for (let i = 0; i < 6; i++) {
            const x = side * (5.79 + .088 * i), h = 3.19 - .26 * i;
            b.box(i % 2 ? m.gilt : m.cove, x, y + 1.28, -14.468, .036, h, .096);
        }
        spill(side * 3.52, y + .612, z + .315, 1.79, 2.212, 0xff8f45, .29);
    }
    for (let i = 0; i < 2; i++) {
        const r = 3.19 + i * .23;
        const curve = new THREE.TorusGeometry(r, .028, 6, 48, Math.PI);
        b.geo(i ? m.gilt : m.cove, curve, 0, y + 2.495, z + .053, 1, .19, 1);
    }
    // Scalloped panels fill the bays between the framed playbills.
    for (const side of [-1, 1]) {
        for (const z of [8, 2, -4, -10]) {
            const x = side * 16.2;
            for (let i = -2; i <= 2; i++) {
                const h = .589 - Math.abs(i) * .099;
                b.cyl(m.gilt, x, SECOND_Y + 2.11, z + i * .124, .071, .051, h + .1, 8);
                b.cyl(m.glowWarm, x - side * .065, SECOND_Y + 2.11, z + i * .124, .062, .049, h, 8);
            }
            spill(side * 16.27, SECOND_Y + 2.159, z, 2.7, 2.812, 0xffab54, .25, -side * half);
        }
    }
    for (const [x, z] of tables) {
        shadow(x, z, 3.06, 1.563, SECOND_Y + .01);
        for (const side of [-1, 1]) shadow(x + side * .72, z, .976, .944, SECOND_Y + .01);
        spill(x, SECOND_Y + .811, z, .8, .8, 0xffbc75, .52, 0, -half);
    }
}

// The lounge's nickel jukebox. The entire shell, dial and selector bank fit
// inside the existing 90 x 70 cm interaction footprint.
export function jukebox(b, m, rig) {
    const x = 11.15, y = SECOND_Y, z = -9.35;
    const box = (mat, dx, h, dz, w, height, d, angle = 0) =>
        b.box(mat, x + dx, y + h, z + dz, w, height, d, 0, 0, angle);
    const disc = (mat, h, dz, radius, depth) =>
        b.cyl(mat, x, y + h, z + dz, radius, radius, depth, 40, 0, half);
    box(m.walnut, 0, .63, 0, .798, 1.24, .462);
    disc(m.walnut, 1.239, 0, .399, .462);
    box(m.lacquer, 0, .077, 0, .878, .141, .574);
    box(m.gilt, 0, .137, 0, .894, .025, .591);
    box(m.onyx, 0, .572, .234, .509, .764, .024);
    for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
            box(m.brass, i * .067 - .2, .566, .252, .008, .721, .011);
            box(m.lacquer, side * .11, .275 + i * .096, .26, .301, .014, .017, -side * .69);
        }
    }
    disc(m.lacquer, 1.238, .232, .29, .019);
    for (const [mat, radius, tube] of [[m.gilt, .396, .021], [rig, .351, .026],
        [m.chrome, .31, .015], [m.cove, .282, .009]]) {
        b.geo(mat, new THREE.TorusGeometry(radius, tube, 7, 40, Math.PI), x, y + 1.239, z + .244);
        for (const side of [-1, 1])
            b.cyl(mat, x + side * radius, y + .69, z + .244, tube, tube, 1.1, 8);
    }
    // A seven-inch disc, label and needle under the glass dome.
    disc(m.chrome, 1.294, .251, .133, .01);
    disc(m.lacquer, 1.294, .259, .127, .009);
    disc(m.cove, 1.294, .266, .043, .011);
    disc(m.gilt, 1.294, .273, .008, .012);
    for (let i = -5; i <= 5; i++) {
        const a = i * .238;
        box(m.cove, .232 * Math.sin(a), 1.239 + .232 * Math.cos(a), .248, .016, .048, .014, -a);
    }
    box(m.chrome, .112, 1.31, .282, .015, .179, .014, -.657);
    box(m.gilt, 0, 1.036, .255, .614, .263, .05);
    box(m.lacquer, 0, 1.036, .285, .572, .223, .019);
    for (let i = -1; i <= 1; i++) {
        for (let j = 0; j < 4; j++) {
            const h = 1 + j * .043;
            box(m.marble, i * .18, h, .3, .165, .038, .016);
            box(m.walnut, i * .18, h, .31, j % 2 ? .078 : .108, .007, .006);
        }
    }
    for (let i = -5; i <= 5; i++) box(i % 2 ? m.cove : m.leather, i * .046, .937, .313, .038, .026, .053);
    disc(m.lacquer, .566, .272, .125, .042);
    disc(m.gilt, .566, .293, .109, .014);
    disc(m.leather, .566, .3, .094, .008);
    for (const side of [-1, 1]) box(m.cove, side * .027, .565, .309, .018, .124, .016, -side * .406);
}
