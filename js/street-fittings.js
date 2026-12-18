/* Ironwork and lighting along 47th. Thirteen posts, the signal and the old red call box share
   a material batch. Lamp heads also feed the same moving pool as the rest of town. */
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";
import { registerLamp } from "./render/street-lights.js";
import { zipperCanvas } from "./kit.js";

export function buildStreetFittings(root, { glass, chrome, black }) {
    const b = boxBatch();
    const iron = new THREE.MeshStandardMaterial({ color: 0x304143, roughness: .45, metalness: .56 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xe4b055, roughness: .34, metalness: .73 });
    const warm = new THREE.MeshBasicMaterial();
    const red = new THREE.MeshStandardMaterial({ color: 0x901929, roughness: .35, metalness: .26 });
    const bulb = new THREE.SphereGeometry(.19, 10, 7);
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
    for (const x of [-48, -32, -16, 5.9, 16, 32, 48]) post(x, 17.85);
    for (const x of [-40, -25, -8, 8, 23, 40]) post(x, 27.9);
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
            haze.material.opacity = (.24 + .22 * rain) * night;
        },
    };
}
