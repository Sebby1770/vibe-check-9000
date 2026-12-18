import * as THREE from "three";
import { onStreet, streetFace } from "./layout.js";

const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .65 });
const trim = new THREE.MeshBasicMaterial({ vertexColors: true });
const enamel = color => ({ material: paint, tint: new THREE.Color(color) });
const glow = color => ({ material: trim, tint: new THREE.Color(color) });
const stone = enamel(0xdecbaa), iron = enamel(0x354047), brass = enamel(0xbd8f4d);
const canvas = [0x28534c, 0x843840, 0x374767, 0x574d42, 0x683449].map(enamel);
const opal = glow(0xffd189), red = glow(0xff4b40), blue = glow(0x55d8dd);

export function dressBuilding(batch, b, displays, top, baseH) {
    const box = batch.box, front = streetFace(b);
    const hotel = b.district === "belmont", warehouse = b.district === "waterfront";
    const finish = warehouse ? iron : b.facade === "limestone" ? stone : enamel(0xb89b7c);
    const tone = canvas[b.seed % canvas.length];
    const roofW = b.w * (b.setback ? .7 : 1), roofD = b.d * (b.setback ? .7 : 1);
    // Double crown and set-back mechanical penthouses.
    box(iron, b.x, b.h - .2, b.z, roofW + .38, .18, roofD + .38);
    if (b.setback) {
        box(finish, b.x, b.h + 1.8, b.z, roofW * .7, 2.4, roofD * .66);
        box(iron, b.x, b.h + 3.12, b.z, roofW * .74, .3, roofD * .7);
        box(b.seed % 2 ? opal : blue, b.x, b.h + 2.88, b.z, roofW * .71, .11, roofD * .68);
        if (b.seed % 3 === 1) {
            box(iron, b.x, b.h + 6.8, b.z, .22, 7.4, .22);
            box(red, b.x, b.h + 10.55, b.z, .36, .24, .36);
        }
    } else if (!b.tower) {
        for (const side of [-1, 1]) {
            const x = b.x + side * b.w * .32, z = b.z + b.d * .28;
            box(finish, x, b.h + 1.6, z, .93, 2.8, 1.34);
            box(iron, x, b.h + 3, z, 1.19, .24, 1.55);
        }
    }
    if (!warehouse) {
        box(finish, b.x, baseH - .1, b.z, b.w + .6, .25, b.d + .6);
        box(iron, b.x, .14, b.z, b.w + .34, .28, b.d + .34);
    }
    for (const [nx, nz] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
        const primary = front.nx === nx && front.nz === nz;
        const x = b.x + nx * b.w / 2, z = b.z + nz * b.d / 2;
        const width = nx ? b.d : b.w, angle = Math.atan2(nx, nz);
        const part = (mat, a, y, out, w, h, d, pitch = 0) =>
            box(mat, x + a * nz + nx * out, y, z - a * nx + nz * out, w, h, d, angle, pitch);
        const visible = primary || onStreet(x + nx * 2.3, z + nz * 2.3, 1.5);
        if (!visible) continue;
        // Piers straddle the end masonry, clear of the wall advertisement.
        for (const s of [-1, 1]) {
            const edge = s * (width / 2 - .2);
            part(finish, edge, (top + baseH) / 2, .052, .36, top - baseH, .22);
            part(iron, edge, (top + baseH) / 2, .18, .067, top - baseH, .05);
        }
        if (warehouse) {
            if (primary) {
                part(iron, .55, 4.44, .8, 7.22, .21, 1.73);
                part(opal, .55, 4.32, 1.48, 6.95, .04, .13);
                for (const s of [-1, 1]) part(brass, 2.48 * s, .57, .24, .25, 1.14, .24);
            }
            continue;
        }
        const half = (width - 4.4) / 2;
        const shops = b.base === "shops";
        const count = Math.max(1, Math.round(half / (shops ? 6 : 2.6)));
        const step = half / count;
        for (const side of [-1, 1]) {
            for (let j = 0; j < count; j++) {
                const u = side * (1.8 + (j + .5) * step);
                part(finish, side * (1.8 + (j + 1) * step), 2.24, .13, .3, 4.28, .25);
                if (shops) {
                    // Offset neighbouring shop runs by their position along the block.
                    const seed = 512 + Math.floor((x * nz - z * nx) / 5) + (side < 0 ? count - j - 1 : count + j);
                    displays.add(batch, seed, x + u * nz + nx * .121, 2.22, z - u * nx + nz * .121, step - .22, 3.84, angle);
                    part(iron, u, .34, .2, step - .15, .16, .25);
                    for (const dx of [-1, 1]) part(brass, u + dx * (step - .22) * .158, 2.075, .144, .045, 2.45, .06);
                    if ((seed + b.seed) % 3) {
                        part(tone, u, 3.19, .68, step - .22, .08, 1.26, .38);
                        part(tone, u, 2.84, 1.24, step - .22, .24, .05);
                        part(brass, u, 2.73, 1.26, step - .22, .035, .052);
                    }
                } else {
                    part(iron, u, 2.21, .132, step - .39, 2.8, .08);
                    part(brass, u, 2.21, .195, .05, 2.8, .07);
                    part(brass, u, 2.95, .195, step - .36, .05, .07);
                    part(finish, u, .81, .18, step - .37, .19, .28);
                }
            }
            if (primary) {
                part(brass, side * 1.54, 2.42, .35, .18, 1.14, .18);
                part(opal, side * 1.54, 2.42, .42, .12, .91, .12);
            }
        }
        if (primary && !hotel && b.seed % 2) {
            part(tone, 0, 3.57, 1.12, 3.38, .32, 2.12);
            part(brass, 0, 3.44, 2.19, 3.42, .09, .07);
        }
    }
}

// Tall lobby windows with booths, a coffered porte-cochère, ribbed pilasters
// and an oxidised copper crown. The hotel is a closed landmark.
export function plazaFront(batch, pl, displays) {
    const box = batch.box;
    const x = pl.x, z = pl.z - pl.d / 2;
    const wine = canvas[1], copper = canvas[0];
    box(stone, x, 5.75, pl.z, pl.w + .66, .32, pl.d + .66);
    box(iron, x, 5.51, pl.z, pl.w + .48, .13, pl.d + .48);
    box(brass, x, 3.39, z - 5.36, 9.12, .16, .14);
    for (let i = -3; i <= 3; i++) {
        box(opal, x + i * 1.18, 3.25, z - 2.72, .86, .06, 4.88);
    }
    for (const s of [-1, 1]) {
        box(wine, x + s * 4.49, 3.45, z - 2.65, .17, .4, 5.46);
        box(brass, x + s * 4.2, 3.05, z - 5, .28, .47, .28);
        box(brass, x + s * 4.2, .34, z - 5, .28, .68, .28);
        for (let k = 0; k < 2; k++) {
            const dx = x + s * (.53 + 1.06 * k);
            box(iron, dx, 1.56, z - .1, 1.06, 3.12, .2);
            box(brass, dx, 1.7, z - .23, 1, 2.77, .06);
            box(opal, dx, 1.94, z - .28, .83, 2.02, .045);
            box(iron, dx, 2.57, z - .33, .89, .07, .11);
            box(iron, dx - s * .29, 1.29, z - .35, .042, .57, .12);
        }
        for (let k = 0; k < 7; k++) {
            const u = x + s * (4.64 + k * 4.58);
            displays.window(batch, 15, u, 2.67, z - .035, 4.14, 3.78, Math.PI);
            box(stone, u, .72, z - .15, 4.22, .24, .43);
            for (const d of [-1, 1]) box(brass, u + d * .66, 2.67, z - .08, .08, 3.8, .12);
            const pier = u - s * 2.29;
            box(stone, pier, 2.84, z - .09, .57, 5.68, .41);
            box(brass, pier, 2.84, z - .31, .09, 5.68, .1);
            for (const y of [.28, 5.16]) box(stone, pier, y, z - .14, .82, .54, .58);
            if (k % 2 === 0) {
                box(brass, pier, 2.38, z - .47, .38, 1.51, .37);
                box(opal, pier, 2.38, z - .64, .3, 1.24, .24);
            }
        }
        for (const t of [-1, 1]) {
            const dx = x + s * (pl.w / 2 - 6), dz = pl.z + t * (pl.d / 2 - 6);
            box(stone, dx, pl.h + 4.3, dz, 10, 8.6, 10);
            for (let i = 0; i < 4; i++) {
                box(copper, dx, pl.h + 9 + .85 * i, dz, 11 - i * 2, .87, 11 - i * 2);
                box(brass, dx, pl.h + 9.42 + .85 * i, dz, 11.2 - i * 2, .13, 11.2 - i * 2);
            }
            box(opal, dx, pl.h + 8, dz, 10.16, .19, 10.16);
            box(brass, dx, pl.h + 14, dz, .2, 4.8, .2);
        }
    }
}

// A broadcast mast and a clock made from brass batons above the old zipper.
export function broadcastTower(batch, x, z) {
    const box = batch.box;
    for (const s of [-1, 1]) {
        const edge = x + s * 4.48;
        box(brass, edge, 9.6, z, .33, 19.2, 3.45);
        box(red, edge, 9.6, z - 1.75, .115, 18.94, .08);
        for (let i = 0; i < 4; i++) {
            box(iron, x + s * (4 - i * .65), 17 + i * .57, z, .95, 3, 3);
            box(blue, x + s * (4 - i * .65), 17 + i * .57, z - 1.54, .098, 2.8, .08);
        }
        box(iron, x + s * .93, 24.1, z, .2, 10.9, .25, 0, 0, s * .167);
    }
    for (let i = 0; i < 8; i++) box(iron, x, 19.4 + i * 1.3, z, 3.48 - .42 * i, .11, .14);
    for (const y of [1.24, 3.5, 9.95, 16.16]) {
        box(brass, x, y, z, 9.8, .43, 3.67);
        box(opal, x, y, z - 1.89, 9.68, .121, .11);
    }
    box(iron, x, 30.72, z, .15, 3.42, .15);
    batch.cyl(red, x, 32.5, z, .21, .21, .58, 8);
    const face = new THREE.CylinderGeometry(2.46, 2.46, .37, 32);
    batch.geo(iron, face, x, 18.48, z - 1.85, 1, 1, 1, 0, Math.PI / 2);
    for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        box(opal, x - 2.05 * Math.sin(a), 18.48 + 2.05 * Math.cos(a), z - 2.077, .135, .36, .09, 0, 0, a);
    }
    const minute = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.72, .09).translate(0, .86, 0), new THREE.MeshBasicMaterial({ color: 0xffd993 }));
    const hour = new THREE.Mesh(new THREE.BoxGeometry(.19, 1.24, .09).translate(0, .62, 0), minute.material);
    minute.position.set(x, 18.48, z - 2.21);
    hour.position.set(x, 18.48, z - 2.32);
    return { minute, hour };
}
