/* Ironwork and lighting along 47th. Thirteen posts, the signal and the old red call box share
   a material batch. Lamp heads also feed the same moving pool as the rest of town. */
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";
import { registerLamp } from "./render/street-lights.js";
import { zipperCanvas } from "./kit.js";
import { printMaterial } from "./print-shop.js";

// Harold's till sits between the two newspaper piles. Leave an open sightline
// through the counter and keep the Gazette and tin advertisement on the front.
function newsstand(b, { iron, brass, red, warm, chrome }) {
    const cx = -11.85;
    const masthead = new THREE.MeshBasicMaterial({
        map: zipperCanvas("MIDTOWN  GAZETTE", "#ffebb0", 1024, 112, "#6b1422", false),
    });
    const price = new THREE.MeshBasicMaterial({
        map: zipperCanvas("PAPERS  5¢", "#ffebb0", 512, 115, "#6b1422", false),
    });
    const paper = new THREE.MeshBasicMaterial({ color: 0xcbbfb1 });
    const front = new THREE.PlaneGeometry(2.64, .29);
    const end = new THREE.PlaneGeometry(1.3, .29);
    const magazine = new THREE.PlaneGeometry(.321, .475);
    const covers = [printMaterial(2, true), printMaterial(3, true)];
    b.box(red, cx, 2.56, 16.1, 2.82, .34, 1.56);
    b.box(iron, cx, 2.77, 16.1, 2.66, .11, 1.41);
    for (const y of [2.384, 2.737]) b.box(brass, cx, y, 16.1, 2.87, .038, 1.6);
    b.box(warm, cx, 2.378, 16.1, 2.51, .043, .97);
    for (const s of [-1, 1]) {
        b.geo(masthead, front, cx, 2.557, 16.1 + .792 * s, 1, 1, 1, s > 0 ? 0 : Math.PI);
        b.geo(price, end, cx + 1.422 * s, 2.557, 16.1, 1, 1, 1, s * Math.PI / 2);
        for (const z of [15.51, 16.69]) {
            const x = cx + s * 1.26;
            b.cyl(brass, x, 1.965, z, .027, .027, .86, 8);
            b.cyl(iron, x, 1.58, z, .054, .08, .097, 8);
        }
        // Inclined side racks, two rows of the weekly illustrated papers.
        for (let row = 0; row < 2; row++) {
            const y = .41 + row * .61;
            b.box(iron, cx + s * 1.321, y, 16.1, .043, .61, 1.26);
            b.box(brass, cx + s * 1.364, y - .245, 16.1, .094, .042, 1.28);
            b.box(chrome, cx + s * 1.401, y - .189, 16.1, .019, .021, 1.25);
            for (let i = 0; i < 3; i++) {
                b.geo(covers[(row + i) % 2], magazine, cx + s * 1.368, y, 15.71 + .39 * i, 1, 1, 1, s * Math.PI / 2, -.086);
            }
        }
        const x = cx + s * .823, n = s > 0 ? 7 : 10;
        for (let k = 0; k < n; k++) b.box(paper, x, 1.549 + k * .013, 16.15, .55, .011, .39, Math.sin(k * 2.5) * .046);
        b.box(red, x, 1.546 + .013 * n, 16.15, .031, .004, .39);
    }
    const till = cx + .3;
    b.box(iron, till, 1.62, 16.06, .428, .17, .38);
    b.box(brass, till, 1.739, 15.979, .38, .168, .26);
    b.cyl(chrome, till, 1.683, 16.14, .104, .104, .417, 14, 0, 0, Math.PI / 2);
    for (let k = -2; k <= 2; k++) b.cyl(iron, till + .067 * k, 1.835, 16.042, .021, .018, .025, 8);
}

export function buildStreetFittings(root, { glass, chrome, black }) {
    const b = boxBatch();
    const iron = new THREE.MeshStandardMaterial({ color: 0x304143, roughness: .45, metalness: .56 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xe4b055, roughness: .34, metalness: .73 });
    const warm = new THREE.MeshBasicMaterial();
    const red = new THREE.MeshStandardMaterial({ color: 0x901929, roughness: .35, metalness: .26 });
    const bulb = new THREE.SphereGeometry(.19, 10, 7);
    newsstand(b, { iron, brass, red, warm, chrome });
    const heads = [];
    const crook = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 4.12, 0), new THREE.Vector3(0, 4.69, 0),
        new THREE.Vector3(0, 4.95, .2), new THREE.Vector3(0, 5.04, .57),
        new THREE.Vector3(0, 4.83, .9), new THREE.Vector3(0, 4.65, .9),
    ]), 12, .052, 7);

    function post(x, z) {
        const side = z < 20 ? 1 : -1;
        const end = z + .9 * side;
        b.cyl(iron, x, .12, z, .14, .2, .24);
        b.cyl(iron, x, .59, z, .111, .15, .74);
        b.cyl(iron, x, 2.56, z, .055, .09, 3.24);
        for (const y of [.24, .95]) b.cyl(brass, x, y, z, .14, .15, .055);
        b.geo(iron, crook, x, 0, z, 1, 1, 1, side === 1 ? 0 : Math.PI);
        b.cyl(brass, x, 4.59, end, .068, .185, .16);
        b.cyl(iron, x, 4.49, end, .18, .32, .1);
        b.cyl(brass, x, 4.44, end, .32, .32, .035);
        b.geo(warm, bulb, x, 4.35, end, 1.1, 1.42, 1.1);
        b.cyl(iron, x, 4.1, end, .09, .065, .055);
        registerLamp(x, 4.35, end);
        heads.push(x, 4.35, end);
    }
    // Keep the red carpet and the middle of the crossing clear.
    for (const x of [-48, -32, -16, 5.9, 18.6, 33.2, 48]) post(x, 17.85);
    for (const x of [-40, -25, -8, 11.9, 23, 40]) post(x, 27.9);
    const halos = new THREE.BufferGeometry();
    halos.setAttribute("position", new THREE.Float32BufferAttribute(heads, 3));
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d"), glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, "#ffffff");
    glow.addColorStop(.3, "#ffffff4b");
    glow.addColorStop(1, "#ffffff00");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, 64, 64);
    const haze = new THREE.Points(halos, new THREE.PointsMaterial({
        color: 0xff9345, map: new THREE.CanvasTexture(c), size: 3.9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    root.add(haze);

    // Four-way signal. The same circuit controls every face.
    const lamps = { red: new THREE.MeshBasicMaterial(), amber: new THREE.MeshBasicMaterial(), green: new THREE.MeshBasicMaterial() };
    const sx = -3.3, sz = 18.35;
    b.cyl(iron, sx, 1.25, sz, .067, .095, 2.5);
    b.cyl(iron, sx, .23, sz, .14, .19, .46);
    b.box(iron, sx, 2.95, sz, .37, 1.2, .37);
    b.cyl(brass, sx, 3.6, sz, .13, .32, .14, 4, Math.PI / 4);
    const lens = new THREE.CircleGeometry(.119, 14);
    for (let i = 0; i < 4; i++) {
        const yaw = i * Math.PI / 2, x = Math.sin(yaw), z = Math.cos(yaw);
        for (const [mat, y] of [[lamps.red, 3.35], [lamps.amber, 2.95], [lamps.green, 2.55]]) {
            b.geo(mat, lens, sx + x * .19, y, sz + z * .19, 1, 1, 1, yaw);
            b.box(iron, sx + x * .26, y + .135, sz + z * .26, .3, .027, .16, yaw, .2);
        }
    }

    // The original phone, approached from the club side. The red enamel distinguishes it
    // from the green dispatch stations. Its handset and pay slot face the interaction point.
    const x = 7.15, z = 16.25;
    b.box(red, x, .32, z, 1.02, .64, 1.02);
    b.box(red, x, 2.34, z, 1.06, .31, 1.06);
    b.box(chrome, x, 2.51, z, 1.1, .05, 1.1);
    b.box(warm, x, 2.18, z, .84, .03, .84);
    const label = new THREE.MeshBasicMaterial({ map: zipperCanvas("TELEPHONE", "#fff2cb", 512, 122, "#7b1423", false) });
    const labelGeo = new THREE.PlaneGeometry(.96, .245);
    for (let i = 0; i < 4; i++) {
        const yaw = i * Math.PI / 2, dx = Math.sin(yaw), dz = Math.cos(yaw);
        b.geo(label, labelGeo, x + dx * .54, 2.34, z + dz * .54, 1, 1, 1, yaw);
        b.box(red, x + (dx + dz) * .47, 1.42, z + (dz - dx) * .47, .08, 1.6, .08);
        if (i === 2) continue;
        b.box(glass, x + dx * .47, 1.42, z + dz * .47, .88, 1.6, .025, yaw);
        b.box(red, x + dx * .47, 1.42, z + dz * .47, .035, 1.6, .05, yaw);
        for (const y of [1.13, 1.68]) b.box(red, x + dx * .47, y, z + dz * .47, .9, .04, .05, yaw);
    }
    b.box(iron, x, 1.32, z + .17, .76, 1.33, .14);
    b.box(brass, x, 1.05, z, .85, .04, .44);
    b.box(black, x, 1.56, z + .03, .43, .68, .23);
    b.box(chrome, x, 1.82, z - .09, .21, .04, .03);
    b.cyl(brass, x, 1.59, z - .1, .13, .13, .04, 24, 0, Math.PI / 2);
    for (let i = 0; i < 10; i++) b.cyl(black, x + .091 * Math.sin(i * .54), 1.59 + .091 * Math.cos(i * .54), z - .13, .018, .018, .015, 7, 0, Math.PI / 2);
    b.cyl(black, x - .24, 1.53, z - .14, .034, .034, .32);
    for (const y of [1.36, 1.7]) b.cyl(black, x - .24, y, z - .1, .065, .07, .16, 12, 0, Math.PI / 2);
    b.flush(root);
    return {
        lamps,
        update(lamp, rain) {
            const night = Math.min(1, lamp);
            warm.color.setRGB(2.6, 1.35, .52).multiplyScalar(.15 + night);
            haze.material.opacity = (.17 + .14 * rain) * night;
        },
    };
}
