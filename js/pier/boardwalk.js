import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { animateHuman, randomPedestrian } from "../human.js";
import { benches, lamps, booths, deck } from "./layout.js";
import { themes } from "./tickets.js";
import { boards, gateway, sign, stamp, glowMap } from "./boardwalk-art.js";

const half = Math.PI / 2,
    sides = [-1, 1];
export function buildMidway(parent, quality) {
    const b = boxBatch(),
        { box, cyl, geo } = b;
    const painted = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.56 });
    const metal = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.64, roughness: 0.3 });
    const coat = (color, material = painted) => ({ material, tint: new THREE.Color(color) });
    const [ink, wine, teal, cream, red, wood] = [0x172434, 0x891d36, 0x007772, 0xffdb98, 0xe04736, 0x80453e].map((c) => coat(c));
    const gold = coat(0xeab563, metal),
        black = coat(0x20252c, metal);
    const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.74, 0.61) });
    const bulbs = [0, 1, 2].map(() => new THREE.MeshBasicMaterial());
    const globe = new THREE.SphereGeometry(1, 10, 7),
        bead = new THREE.SphereGeometry(1, 6, 4);
    const plane = new THREE.PlaneGeometry(),
        rod = new THREE.BoxGeometry();
    const glow = glowMap(),
        halo = new THREE.MeshBasicMaterial({
            map: glow,
            transparent: true,
            blending: THREE.AdditiveBlending,
            color: 0xffad57,
            depthWrite: false,
        });
    const visitors = [];
    const person = (x, z, angle, outfit, anim = "idle") => {
        const h = randomPedestrian((visitors.length * 0.118 + 0.21) % 1, { outfit, anim, umbrella: false });
        h.position.set(x, 0.041, z);
        h.rotation.y = angle;
        parent.add(h);
        visitors.push({ h, anim, x, z });
    };
    function line(m, x, y, z, u, v, w, thick) {
        const dx = u - x,
            dz = w - z,
            dy = v - y,
            l = Math.hypot(dx, dy, dz);
        geo(m, rod, (x + u) / 2, (y + v) / 2, (z + w) / 2, thick, thick, l, Math.atan2(dx, dz), -Math.asin(dy / l));
    }
    function pole(x, z) {
        cyl(black, x, 2.29, z, 0.071, 0.105, 4.58);
        cyl(teal, x, 0.57, z, 0.18, 0.25, 1.1);
        for (const y of [0.15, 1.08, 4.49]) cyl(gold, x, y, z, 0.21, 0.23, 0.1);
        cyl(ink, x, 4.64, z, 0.41, 0.14, 0.23);
        geo(lit, globe, x, 5, z, 0.325, 0.41, 0.325);
        cyl(black, x, 5.45, z, 0.08, 0.42, 0.27);
        cyl(gold, x, 5.67, z, 0.01, 0.098, 0.25);
        geo(halo, plane, x, 5, z, 3, 3, 1);
        geo(halo, plane, x, 5, z, 3, 3, 1, Math.PI);
        geo(halo, plane, x, 0.064, z, 6.8, 6.8, 1, 0, -half);
    }
    function bunting(x, z, x2, z2, y, sag, pennants) {
        const n = Math.ceil(Math.hypot(x2 - x, z2 - z) / 0.77);
        let px = x,
            py = y,
            pz = z;
        for (let i = 1; i <= n; i++) {
            const u = i / n,
                X = x + (x2 - x) * u,
                Z = z + (z2 - z) * u,
                Y = y - sag * 4 * u * (1 - u);
            line(ink, px, py, pz, X, Y, Z, 0.034);
            if (i % 2 === 0 && pennants)
                cyl([red, cream, teal][(i / 2) % 3], X, Y - 0.43, Z, 0.337, 0.001, 0.84, 3, Math.atan2(x2 - x, z2 - z));
            else geo(i % 3 === 0 ? lit : bulbs[i % 3], bead, X, Y - 0.13, Z, 0.098, 0.127, 0.098);
            px = X;
            py = Y;
            pz = Z;
        }
    }
    box(wood, 446, -0.32, -41, 96, 0.62, 98);
    const promenade = boards();
    geo(promenade, plane, deck.x, 0.01, deck.z, deck.w, deck.d, 1, 0, -half);
    const wharf = boards();
    wharf.map.repeat.set(17.5, 3.675);
    geo(wharf, plane, 450, 0.01, 23, 140, 30, 1, 0, -half);
    for (const x of [449, 449.32, 462.68, 463]) box(cream, x, 0.021, 12.6, 0.105, 0.014, 12.2);
    for (const z of [-22, -45]) geo(stamp(), plane, 456, 0.03, z, 10.8, 10.8, 1, 0, -half);
    for (const x of [449, 449.32, 462.68, 463]) box(cream, x, 0.02, -30, 0.105, 0.014, 73);
    for (const x of [399, 492.85]) {
        for (let z = 7; z >= -89; z -= 3) {
            if (x > 490 && z > -45 && z < -23) continue;
            box(wood, x, -0.25, z, 0.29, 3.16, 0.29);
            box(gold, x, 1.36, z, 0.34, 0.15, 0.34);
            if (z % 4 === 1 || z % 4 === -3) geo(lit, globe, x, 1.53, z, 0.155, 0.155, 0.155);
        }
        for (const y of [0.55, 1.13]) {
            if (x < 490) box(teal, x, y, -41, 0.147, 0.14, 98);
            else {
                box(teal, x, y, -7.5, 0.147, 0.14, 29);
                box(teal, x, y, -67.5, 0.147, 0.14, 45);
            }
        }
    }
    for (const y of [0.4, 1.16]) box(teal, 446, y, -89.43, 94, 0.11, 0.16);
    for (let x = 399; x <= 492; x += 3) box(wood, x, -0.25, -89.43, 0.31, 3.2, 0.31);
    // Twin ticket towers and outlined illuminated bridge.
    const logo = gateway(),
        boothSign = sign("TICKETS", "R I D E S   •   G A M E S", "#842537");
    const subtitle = sign("THE NORTH RIVER", "A M U S E M E N T S");
    for (const s of sides) {
        const x = 456 + 11 * s;
        box(wine, x, 3.1, -4.4, 3.93, 6.2, 4);
        box(teal, x, 6.65, -4.4, 3.65, 8.9, 3.66);
        for (const y of [0.27, 1.23, 3.17, 5.2, 8.18, 10.86, 11.34]) {
            box(gold, x, y, -4.4, 4.14, 0.24, 4.12);
            box(y === 3.17 ? lit : bulbs[1], x, y + 0.16, -4.4, 4.18, 0.07, 4.2);
        }
        for (let i = -3; i <= 3; i++) box(i % 2 === 0 ? gold : bulbs[0], x + 0.45 * i, 7.82, -2.47, 0.128, 5.4, 0.18);
        box(ink, x, 2.17, -2.33, 3.03, 1.75, 0.15);
        for (const dx of [-1.5, -0.75, 0, 0.75, 1.5]) box(gold, x + dx, 2.2, -2.2, 0.048, 1.84, 0.11);
        box(cream, x, 1.34, -2.16, 3.67, 0.18, 0.66);
        geo(boothSign, plane, x, 4.26, -2.31, 3.84, 1.21);
        cyl(wine, x, 12.38, -4.4, 1.1, 2.17, 2, 8);
        cyl(lit, x, 13.45, -4.4, 1.1, 1.26, 0.19, 8);
        geo(bulbs[0], globe, x, 14.23, -4.4, 0.77, 0.9, 0.77);
        cyl(gold, x, 15.5, -4.4, 0.01, 0.155, 2.1);
        for (let i = 0; i < 5; i++)
            box(i % 2 ? lit : bulbs[2], x + s * (2.12 + i * 0.31), 9.94 - i * 0.37, -4, 0.9 + i * 0.52, 0.17, 0.41);
        const yaw = s === 1 ? 0 : Math.PI;
        geo(logo, plane, 456, 8.78, -4 + s * 0.56, 19.7, 4.18, 1, yaw);
        geo(subtitle, plane, 456, 5.91, -4 + s * 0.33, 7.7, 1.5, 1, yaw);
        for (let i = -19; i <= 19; i++)
            for (const y of [6.56, 11])
                geo(i % 2 === 0 ? lit : bulbs[0], bead, 456 + i * 0.49, y, -4 + s * 0.6, 0.115, 0.115, 0.115);
    }
    box(ink, 456, 8.78, -4, 20, 4.64, 1.05);
    box(wine, 456, 5.89, -4, 8, 1.68, 0.61);
    for (let i = 0; i < 15; i++) {
        const a = (i * Math.PI) / 14;
        line(
            bulbs[i % 3],
            456 + Math.cos(a) * 1.7,
            10.94 + Math.sin(a) * 1.7,
            -4,
            456 + Math.cos(a) * 3.84,
            10.94 + Math.sin(a) * 3.84,
            -4,
            0.12,
        );
    }
    for (const [x, z] of lamps) pole(x, z);
    for (const x of [444, 468]) {
        for (const [from, to] of [
            [-11, -25],
            [-25, -53],
            [-53, -64],
        ])
            bunting(x, from, x, to, 5.48, 1.07, true);
        bunting(x, -11, x < 456 ? 445 : 467, -4, 6, 1, false);
    }
    for (const z of [-11, -25, -53, -64]) bunting(444, z, 468, z, 5.52, 1.14, false);
    for (const [x, z] of benches) {
        const dir = x < 456 ? -1 : 1;
        for (const dz of [-1.44, 1.44]) box(black, x, 0.36, z + dz, 0.85, 0.68, 0.154);
        for (let i = -2; i <= 2; i++) box(wood, x + i * 0.18, 0.73, z, 0.162, 0.14, 3.87);
        for (let i = 0; i < 4; i++) box(i === 3 ? gold : teal, x + dir * 0.43, 0.9 + i * 0.184, z, 0.16, 0.16, 3.87);
    }
    // Lacquered kiosks, striped awnings, bakery trays, bottles and striped cartons.
    const menus = [
        ["SALT WATER TAFFY", "CHERRY  •  MINT  •  LEMON"],
        ["POP CORN", "FRESH ROASTED    10¢"],
        ["CHERRY SODA", "ICE COLD   •   5¢"],
        ["PENNY CANDY", "SWEETS   •   TREATS"],
    ];
    for (const [k, [x, z]] of booths.entries()) {
        const color = k % 2 ? red : teal;
        box(color, x, 0.68, z, 8, 1.35, 4.6);
        box(cream, x, 1.34, z, 8.12, 0.16, 4.73);
        for (let i = -8; i <= 8; i++) {
            const X = x + i * 0.47;
            box(i % 2 === 0 ? color : cream, X, 3.95, z, 0.473, 1.16, 4.9);
            for (const s of sides) {
                geo(i % 2 === 0 ? cream : color, globe, X, 3.42, z + s * 2.42, 0.242, 0.25, 0.117);
                box(i % 2 === 0 ? cream : color, X, 0.65, z + s * 2.29, 0.456, 1.21, 0.08);
                cyl([red, cream, teal][(i + 8) % 3], X, 1.67, z + s * 1.9, 0.151, 0.123, 0.47, 9);
                cyl(cream, X, 1.914, z + s * 1.9, 0.17, 0.17, 0.052, 9);
                cyl(red, X + 0.03, 2.04, z + s * 1.9, 0.018, 0.018, 0.24, 6);
            }
        }
        const label = sign(...menus[k], k % 2 ? "#9e1d33" : "#0a4448");
        for (const s of sides) {
            for (const t of sides) box(gold, x + s * 3.87, 2.38, z + t * 2.17, 0.15, 2.24, 0.15);
            geo(label, plane, x, 4.85, z + s * 2.53, 7.5, 1.69, 1, s === 1 ? 0 : Math.PI);
            box(ink, x, 4.88, z + s * 2.41, 7.72, 1.88, 0.21);
            box(lit, x, 3.29, z + s * 1.9, 7.81, 0.08, 0.131);
        }
        person(x + 0.25, z + 0.64, 0.1, k % 2 ? "vendor" : "waitress");
    }
    for (const [x, z, a, o] of [
        [448, -20, -1, "lady"],
        [447, -20.4, 1.2, "salesman"],
        [437, -25, -2.2, "clerk"],
        [466, -41, 0, "vendor"],
        [462, -59, 3, "socialite"],
        [486, -31, 1.7, "hood"],
        [448, -50, 0.4, "clerk"],
    ])
        person(x, z, a, o);
    for (const [x, z] of [
        [451, -28],
        [464, -36],
        [440, -13],
    ])
        person(x, z, 0, x === 464 ? "salesman" : "lady", "walk");
    for (const mesh of b.flush(parent)) {
        mesh.name = "Comet Pier • midway";
        mesh.userData.noShadow = true;
    }
    let current = -1;
    return ({ t, reduced, crowdOn, theme, daylight }) => {
        if (current !== theme) {
            current = theme;
            bulbs.forEach((mat, i) => mat.color.set(themes[theme].colors[i]).multiplyScalar(2.5));
        }
        halo.opacity = 0.65 - daylight * 0.52;
        for (const { h, anim, x, z } of visitors) {
            h.visible = !!crowdOn;
            if (!h.visible || reduced) continue;
            if (anim === "walk") {
                const phase = t * 0.135 + x;
                h.position.z = z + 9 * Math.sin(phase);
                h.rotation.y = Math.atan2(Math.sin(phase) * 0.12, Math.cos(phase));
            }
            animateHuman(h, t, { mode: anim });
        }
    };
}
