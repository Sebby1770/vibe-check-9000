import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { randomPedestrian, animateHuman } from "../human.js";
import { clubOrigin } from "./club-layout.js";
import { clubArt, clubFloor } from "./club-art.js";

const pi = Math.PI,
    quarter = pi / 2,
    turn = 2 * pi,
    sides = [-1, 1];

// A warm baked fill on the side of the building facing away from the city.
// All the trim uses the same vertex-colour batches as the room furniture.
function finishes() {
    const enamel = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.51 });
    const brass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.55 });
    const lit = new THREE.MeshBasicMaterial({ vertexColors: true });
    for (const material of [enamel, brass]) {
        material.onBeforeCompile = (program) => {
            program.fragmentShader = program.fragmentShader.replace(
                "#include <opaque_fragment>",
                "outgoingLight += vColor.rgb * vec3(.32, .24, .19);\n#include <opaque_fragment>",
            );
        };
    }
    const coat = (hex, material = enamel, n = 1) => ({ material, tint: new THREE.Color(hex).multiplyScalar(n) });
    return {
        navy: coat(0x132644),
        ocean: coat(0x14416a),
        teal: coat(0x147a7f),
        cream: coat(0xffe3ac),
        red: coat(0xd43829),
        wine: coat(0x881e27),
        wood: coat(0x843e22),
        edge: coat(0x49231c),
        dark: coat(0x130f15),
        gold: coat(0xffba5b, brass, 1.35),
        silver: coat(0xffefce, brass),
        amber: coat(0xffb54d, lit, 2.3),
        white: coat(0xffdf9b, lit, 3),
        signal: coat(0xff2813, lit, 3),
        mint: coat(0x46f7de, lit, 2.4),
    };
}

function front(b, f, print) {
    const { box, cyl, geo } = b,
        { navy, cream, ocean, teal, red, gold, amber, white, mint, wine, signal } = f;
    const globe = new THREE.SphereGeometry(1, 12, 8);
    // Curved stepped eaves sweep back from the paired entrance pillars.
    const rim = (y, w, z, d, h, mat) => {
        box(mat, 0, y, z, w, h, d);
        for (const s of sides) cyl(mat, (s * w) / 2, y, z, d * 0.5, d * 0.5, h, 26);
    };
    rim(4.66, 16.2, 7.55, 3.07, 1.16, navy);
    for (const [h, m] of [
        [4.04, gold],
        [4.14, mint],
        [5.14, amber],
        [5.24, gold],
    ])
        rim(h, 16.22, 7.55, 3.11, 0.07, m);
    print(b, "marquee", 0, 4.65, 9.11, 15.6, 1.9, 1);
    box(ocean, 0, 5.56, 6.99, 6.5, 0.91, 1.75);
    for (const [i, width] of [9.5, 7.9, 6.5, 5.1].entries()) {
        const y = 5.41 + i * 0.22;
        box(gold, 0, y, 7.85, width, 0.18, 0.21);
        box(amber, 0, y, 7.97, width - 0.11, 0.036, 0.02);
    }
    // A marine clock with brass wings, visible on approach.
    for (const [r, d, m, z] of [
        [1.29, 0.95, navy, 7.59],
        [1.2, 0.31, gold, 8.18],
        [1.16, 0.14, mint, 8.3],
        [1.11, 0.15, navy, 8.36],
    ])
        cyl(m, 0, 6.37, z, r, r, d, 48, 0, quarter);
    print(b, "clock", 0, 6.37, 8.46, 2.13, 2.13, 1);
    for (const s of sides) {
        for (let j = 0; j < 3; j++) {
            const h = 1.55 - j * 0.28,
                x = s * (1.81 + j * 0.29);
            box(ocean, x, 5.9 + h * 0.5, 7.64, 0.24, h, 1.02);
            box(amber, x, 5.9 + h * 0.5, 8.17, 0.075, h, 0.04);
        }
        // Ribbed verandah posts with lit brass collars.
        for (const [x, z, h] of [
            [s * 2.1, 9.24, 3.51],
            [s * 8.7, 7.54, 4.12],
        ]) {
            cyl(teal, x, h / 2, z, 0.23, 0.25, h, 18);
            for (const y of [0.16, 0.48, h - 0.68, h - 0.26]) cyl(gold, x, y, z, 0.28, 0.28, 0.12, 18);
            for (let i = 0; i < 8; i++) {
                const a = (i * pi) / 4;
                cyl(i % 2 ? amber : gold, x + 0.24 * Math.cos(a), h * 0.48, z + 0.24 * Math.sin(a), 0.024, 0.024, h - 1.05, 6);
            }
        }
        for (const h of [1.02, 2.82]) box(gold, s * 5.27, h, 7.57, 7.45, 0.09, 0.12);
        for (let j = 0; j < 5; j++) {
            const x = s * (1.55 + j * 1.76);
            box(cream, x, 1.94, 7.45, 0.12, 1.78, 0.21);
            box(gold, x, 1.94, 7.581, 0.048, 1.79, 0.03);
        }
        for (let j = 0; j < 3; j++) box(j === 1 ? amber : gold, s * 5.22, 0.35 + 0.16 * j, 7.59, 7.35, 0.052, 0.068);
        // Nautical awnings above the lobby windows, with a striped valance.
        for (let j = 0; j < 17; j++) {
            const x = s * (2.53 + j * 0.35),
                m = j % 2 ? cream : red;
            box(m, x, 3.31, 8.03, 0.352, 0.077, 1.48, 0, 0.46);
            box(j % 2 ? cream : wine, x, 2.89, 8.69, 0.347, 0.24, 0.088);
            cyl(m, x, 2.774, 8.695, 0.17, 0.17, 0.092, 12, 0, quarter);
        }
        for (const x of [s * 3.9, s * 6.7]) {
            cyl(gold, x, 1.17, 7.74, 0.198, 0.236, 0.29, 16);
            geo(white, globe, x, 1.51, 7.74, 0.24, 0.24, 0.24);
        }
        for (const z of [5.18, 0, -5.18]) {
            box(cream, s * 8.94, 2.15, z, 0.31, 4.3, 0.34);
            box(gold, s * 9.13, 2.08, z, 0.095, 4.13, 0.086);
        }
        for (const y of [0.26, 1.04, 3.35, 3.49, 4.32]) box(y === 3.49 ? amber : gold, 9.08 * s, y, 0, 0.13, 0.07, 15.22);
        for (let j = -5; j <= 5; j++) box(gold, s * 8.94, 2.26, 1.25 * j, 0.115, 2.34, 0.069);
        box(gold, s * 8.93, 2.88, 0, 0.137, 0.047, 14.88);
        for (const y of [4.11, 4.74, 4.91]) box(y === 4.74 ? mint : gold, s * 9.17, y, -0.15, 0.17, 0.084, 15.63);
        cyl(gold, s * 8.84, 5.48, -7.22, 0.081, 0.123, 1.25);
        geo(s === 1 ? mint : signal, globe, s * 8.84, 6.21, -7.22, 0.19, 0.28, 0.19);
    }
    rim(3.73, 3.86, 8.48, 2.92, 0.54, teal);
    for (const h of [3.48, 3.75, 3.98]) rim(h, 3.87, 8.48, 2.98, 0.063, amber);
    for (let i = -4; i <= 4; i++) cyl(white, i * 0.43, 3.433, 9.6, 0.066, 0.066, 0.066, 8);
    // Backlit transom and a second sign readable from a passing boat.
    box(navy, 0, 4.03, -7.56, 17.99, 1.36, 0.33);
    for (const y of [3.39, 4.7, 4.88]) box(y === 4.7 ? amber : gold, 0, y, -7.78, 18, 0.086, 0.12);
    print(b, "marquee", 0, 4.014, -7.81, 12.66, 1.45, 1, pi);
    for (const s of sides) {
        box(wine, 7.69 * s, 4.02, -7.78, 1.35, 1.19, 0.19);
        print(b, "pennant", s * 7.69, 4.02, -7.89, 1.22, 1.09, 1, pi);
    }
}

function hall(b, f, print, low) {
    const { box, geo, cyl } = b,
        { wood, edge, navy, teal, cream, red, gold, amber, mint, white, dark } = f;
    // Deck planking meets an inset runner. The two rows of windows stay
    // clear so the fairground and river remain visible from the chart desk.
    geo(clubFloor(low), new THREE.PlaneGeometry(), 0, 0.025, 0, 18, 15, 1, 0, -quarter);
    box(navy, 0, 4.54, 0, 18.46, 0.9, 15.56);
    box(cream, 0, 4.072, 0, 17.92, 0.061, 15);
    for (const side of sides) {
        box(navy, 5.25 * side, 0.5, 7.43, 7.5, 1, 0.25);
        box(teal, 5.25 * side, 3.47, 7.43, 7.5, 1.28, 0.25);
        box(wood, side * 1.53, 1.58, 7.43, 0.115, 3.16, 0.32);
        box(wood, side * 8.92, 0.54, 0, 0.25, 1.08, 15);
        box(teal, side * 8.92, 3.74, 0, 0.26, 0.74, 15);
        box(wood, side * 8.73, 1.043, 0, 0.36, 0.096, 15.11);
        for (const h of [0.2, 0.875, 3.49, 3.98]) {
            box(gold, side * 8.734, h, 0, 0.13, 0.056, 14.8);
            box(gold, side * 5.18, h, 7.23, 7.27, 0.056, 0.19);
        }
    }
    box(wood, 0, 3.61, 7.43, 3.12, 0.96, 0.32);
    box(wood, -2.425, 2.055, -7.435, 13.15, 4.11, 0.22);
    box(wood, 7.925, 2.055, -7.435, 2.15, 4.11, 0.22);
    box(teal, 5.5, 3.645, -7.435, 2.71, 0.93, 0.22);
    box(amber, 5.5, 3.145, -7.29, 2.8, 0.061, 0.08);
    print(b, "exit", 5.5, 3.506, -7.286, 2.61, 0.445, 1);
    for (const x of [4.15, 6.85]) {
        box(gold, x, 1.61, -7.36, 0.09, 3.22, 0.41);
        box(mint, x, 1.6, -7.15, 0.035, 3.14, 0.03);
        box(gold, x, 1.61, -7.61, 0.08, 3.22, 0.09);
    }
    for (const x of [-8.56, -3.19, 3.19, 8.56, 7.2]) box(gold, x, 2.06, -7.295, 0.056, 4.12, 0.13);
    box(gold, 0, 2.334, -7.26, 6.32, 3.11, 0.174);
    box(navy, 0, 2.334, -7.157, 6.174, 2.96, 0.06);
    print(b, "boat", 0, 2.334, -7.107, 6.08, 2.81, 1);
    // Recessed geometric ceiling with ribbed brass-edged fluorescent fittings.
    for (const x of [-8.44, -3.12, 3.12, 8.44]) {
        box(navy, x, 3.973, 0, 0.34, 0.14, 14.92);
        for (const s of sides) box(gold, x + s * 0.133, 3.873, 0, 0.043, 0.064, 14.92);
    }
    for (const z of [-7.01, -2.47, 2.47, 7.01]) {
        box(navy, 0, 3.974, z, 17.5, 0.14, 0.24);
        box(gold, 0, 3.874, z, 17.41, 0.052, 0.048);
    }
    for (const x of [-5.78, 0, 5.78])
        for (const z of [-4.79, 0, 4.79]) {
            const size = x ? 0.69 : 1;
            cyl(teal, x, 3.999, z, 1.51 * size, 1.51 * size, 0.09, 28);
            for (const [h, r, m, d] of [
                [3.938, 1.37, gold, 0.076],
                [3.859, 1.17, amber, 0.136],
                [3.765, 1.24, gold, 0.046],
                [3.704, 0.99, white, 0.136],
                [3.611, 0.94, navy, 0.066],
                [3.576, 0.84, amber, 0.041],
                [3.53, 0.69, white, 0.067],
                [3.481, 0.23, gold, 0.067],
            ])
                cyl(m, x, h, z, r * size, r * size, d, 32);
            for (let i = 0; i < 10; i++) {
                const a = (i * turn) / 10;
                box(gold, x + Math.sin(a) * 1.1 * size, 3.784, z + Math.cos(a) * 1.1 * size, 0.048, 0.347, 0.094, a);
            }
        }
    // Thin smoke-blue window glass on the exterior. The open front and
    // boarding passage remain the only traversable openings.
    const glass = new THREE.MeshBasicMaterial({ color: 0x70e4f3, transparent: true, opacity: 0.07, depthWrite: false });
    const plane = new THREE.PlaneGeometry();
    for (const s of sides) {
        geo(glass, plane, 5.25 * s, 1.92, 7.45, 7.3, 1.79, 1);
        geo(glass, plane, s * 8.95, 2.22, 0, 14.8, 2.29, 1, s * quarter);
    }
    // Mooring-side portholes on the rear panel.
    for (const [x, width] of [
        [-2.46, 13.2],
        [7.97, 2.07],
    ]) {
        box(navy, x, 0.616, -7.59, width, 1.23, 0.13);
        for (const h of [0.19, 0.976, 1.12, 2.955, 3.09]) box(h === 1.12 ? amber : gold, x, h, -7.675, width, 0.042, 0.08);
    }
    for (const x of [-8.79, -3.91, 4.1, 6.89, 8.79]) box(gold, x, 1.7, -7.686, 0.078, 3.4, 0.118);
    box(gold, -6.268, 1.945, -7.637, 3.576, 2.084, 0.185);
    box(navy, -6.268, 1.945, -7.747, 3.467, 1.997, 0.067);
    print(b, "sail", -6.268, 1.945, -7.789, 3.381, 1.907, 1, pi);
    lifering(b, f, 0, 1.915, -7.88, 0.99);
    print(b, "badge", 0, 0.64, -7.701, 2.93, 0.397, 1, pi);
    for (const side of sides) {
        const x = side * 2.45;
        for (const [r, z, m] of [
            [0.67, -7.57, gold],
            [0.55, -7.619, navy],
            [0.49, -7.634, amber],
            [0.376, -7.65, dark],
        ])
            cyl(m, x, 1.98, z, r, r, 0.028, 26, 0, quarter);
    }
}

function lifering(b, f, x, y, z, s, yaw = 0) {
    const band = new THREE.TorusGeometry(0.615, 0.157, 8, 6, pi / 4);
    for (let i = 0; i < 8; i++) b.geo(i % 2 ? f.red : f.cream, band, x, y, z, s, s, s, yaw, 0, pi * (i * 0.25 - 0.125));
    b.geo(f.gold, new THREE.TorusGeometry(0.855, 0.023, 5, 32), x, y, z, s, s, s, yaw);
    for (const side of sides) {
        const d = side * s * 0.776;
        b.box(f.red, x + d * Math.cos(yaw), y, z - d * Math.sin(yaw), 0.173 * s, 0.105 * s, 0.083 * s, yaw);
        b.box(f.red, x, y + d, z, 0.105 * s, 0.173 * s, 0.083 * s, yaw);
    }
}

function pier(b, f, print) {
    const { box, cyl, geo } = b,
        { teal, navy, wood, edge, gold, amber, mint, white, red, cream, dark } = f;
    // Pontoon lip beyond the guard rail. Set the boarding station inland of
    // the lip so the player never crosses the pier's collision boundary.
    box(edge, 5.5, -0.34, -19.1, 5.2, 0.59, 3.35);
    for (let j = 0; j < 14; j++) box(j % 2 ? wood : edge, 5.5, -0.038, -17.62 - j * 0.235, 5.16, 0.11, 0.223);
    for (const side of sides) {
        const x = 5.5 + 1.45 * side;
        cyl(navy, x, 1.6, -15.96, 0.12, 0.14, 3.2, 14);
        for (const y of [0.29, 2.33, 3.11]) cyl(gold, x, y, -15.96, 0.16, 0.16, 0.14);
        geo(white, new THREE.SphereGeometry(0.195, 14, 8), x, 3.34, -15.96);
        const X = 5.5 + side * 2;
        for (let j = 0; j < 4; j++) {
            const z = -12.6 - 1.52 * j;
            cyl(teal, X, 0.49, z, 0.072, 0.091, 0.98);
            cyl(gold, X, 1, z, 0.087, 0.087, 0.11);
        }
        for (const y of [0.35, 0.7, 1]) cyl(y === 1 ? gold : cream, X, y, -14.88, 0.029, 0.029, 4.6, 10, 0, quarter);
        for (const z of [-18, -20.24]) {
            cyl(navy, X, -0.57, z, 0.18, 0.18, 2.11);
            cyl(red, X, 0.36, z, 0.19, 0.19, 0.19);
            cyl(amber, X, 0.516, z, 0.13, 0.13, 0.16);
            geo(dark, new THREE.TorusGeometry(0.29, 0.094, 6, 14), X + side * 0.48, -0.71, z, 1, 1, 1, quarter);
        }
    }
    lifering(b, f, 3.363, 0.69, -13.36, 0.612, quarter);
    box(gold, 5.5, 2.916, -15.96, 2.9, 0.574, 0.21);
    box(navy, 5.5, 2.916, -15.96, 2.8, 0.486, 0.249);
    print(b, "boarding", 5.5, 2.916, -15.82, 2.69, 0.41, 1);
    print(b, "boarding", 5.5, 2.916, -16.1, 2.69, 0.41, 1, pi);
    box(teal, 5.5, 0.5, -16.5, 1.18, 1, 0.6);
    box(gold, 5.5, 1.029, -16.5, 1.24, 0.106, 0.634);
    print(b, "chart", 5.5, 1.085, -16.5, 0.81, 0.54, 1, 0, -quarter);
    box(mint, 5.5, 0.893, -16.186, 1.12, 0.052, 0.04);
    print(b, "pennant", 5.5, 0.491, -16.18, 0.69, 0.59, 1);
}

export function buildClub(parent, quality) {
    const room = new THREE.Group();
    room.name = "North River Boat Club";
    room.position.set(clubOrigin.x, 0, clubOrigin.z);
    room.rotation.y = -quarter;
    parent.add(room);
    const b = boxBatch(),
        f = finishes(),
        print = clubArt(quality.low);
    front(b, f, print);
    hall(b, f, print, quality.low);
    pier(b, f, print);
    b.flush(room);
    const fixtures = new THREE.Group();
    room.add(fixtures);
    furnishings(b, f, print);
    b.flush(fixtures);
    const agent = randomPedestrian(0.235, { outfit: "clerk", anim: "idle", umbrella: false });
    agent.position.set(0.085, 0.032, -4.92);
    fixtures.add(agent);
    const hands = [0.41, 0.69].map((length) => {
        const arm = new THREE.BoxGeometry(0.068, length, 0.041).translate(0, length * 0.37, 0);
        const hand = new THREE.Mesh(arm, new THREE.MeshBasicMaterial({ color: 0x1b1823 }));
        hand.position.set(0, 6.37, 8.5);
        room.add(hand);
        return hand;
    });
    return ({ t = 0, crowdOn = true, reduced = false, seconds = 79200 }, p) => {
        fixtures.visible = !p || Math.hypot(p.x - clubOrigin.x, p.z - clubOrigin.z) < (quality.low ? 36 : 58);
        agent.visible = crowdOn;
        if (fixtures.visible && crowdOn && !reduced) animateHuman(agent, t, { mode: "idle" });
        hands[0].rotation.z = (-seconds * turn) / 43200;
        hands[1].rotation.z = (-seconds * turn) / 3600;
    };
}

function furnishings(b, f, print) {
    const { box, cyl, geo } = b,
        { dark, wood, edge, navy, teal, ocean, cream, red, wine, gold, silver, mint, amber, white } = f;
    const sphere = new THREE.SphereGeometry(1, 10, 8);
    // Stained oak window frames, two rows of maritime signal flags and
    // paired life rings, clear of the ticket desk and the boarding passage.
    const hoop = new THREE.TorusGeometry(.546,.109,8,32);
    const wrap = new THREE.TorusGeometry(.546,.114,8,6,pi/7);
    const flag = new THREE.PlaneGeometry(1,1);
    for(const s of sides){
        for(const z of [-6.88,-4.56,-2.25,0,2.25,4.56,6.88]) {
            box(wood,s*8.771,2.17,z,.255,2.39,.132);
            box(gold,s*8.625,2.16,z,.051,2.31,.059);
        }
        for(const z of [-4.56,4.56]){
            geo(red,hoop,s*8.42,2.095,z,1,1,1,quarter);
            for(let k=0;k<4;k++)geo(cream,wrap,s*8.42,2.095,z,1,1,1,quarter,0,k*quarter-.22);
            box(gold,s*8.55,2.74,z,.13,.25,.076);
        }
        box(gold,s*8.61,3.211,0,.113,.061,14.5);
        for(let i=-6;i<=6;i++){
            const zz=i*1.051;
            const a=s<0?quarter:-quarter;
            const base=i%2?navy:cream, top=i%3?red:gold;
            const y=3.19+.173*Math.abs(i/6);
            box(gold,s*8.31,y+.376,zz,.045,.242,.049);
            geo(base,flag,s*8.31,y,zz,.651,.541,1,a);
            if(i%3) {
                geo(top,flag,s*8.287,y,zz,.179,.53,1,a);
                geo(top,flag,s*8.284,y,zz,.644,.162,1,a);
            } else geo(top,flag,s*8.29,y,zz,.316,.316,1,a,0,pi/4);
        }
    }
    // A suspended brass half-model of a racing sloop above the chart.
    const hull = new THREE.SphereGeometry(1,18,8,0,turn,quarter,quarter);
    for (const side of sides) cyl(gold,side*.69,2.968,-3.72,.012,.012,1.65,6);
    geo(wood,hull,0,2.193,-3.72,1.02,.156,.185);
    box(gold,0,2.199,-3.72,2.04,.027,.272);
    cyl(gold,-.118,2.846,-3.72,.013,.027,1.32,8);
    for(const dir of sides){
        const sail=new THREE.Shape();
        sail.moveTo(-.118+dir*.051,2.267);
        sail.lineTo(-.118+dir*.064,dir>0?3.438:3.171);
        sail.quadraticCurveTo(dir*.308,2.761,dir*.91,2.326);
        sail.lineTo(-.118+dir*.051,2.267);
        const canvas=new THREE.ShapeGeometry(sail);
        geo(dir>0?cream:red,canvas,0,0,-3.715,1,1,1);
        geo(dir>0?cream:red,canvas,0,0,-3.721,-1,1,1,pi);
    }
    // Walnut ticket desk with brass reeding, twin reading lamps, a service bell and ticket rolls.
    box(wood, 0, 0.51, -3.8, 6.5, 1.02, 1.08);
    box(navy, 0, 0.55, -3.251, 6.38, 0.81, 0.05);
    for (let i = -27; i <= 27; i++) box(i % 4 ? ocean : gold, i * 0.115, 0.55, -3.21, 0.052, 0.722, 0.062);
    for (const y of [0.16, 0.91, 1.047]) box(gold, 0, y, -3.19, 6.56, 0.053, 0.048);
    box(edge, 0, 1.038, -3.8, 6.65, 0.11, 1.18);
    box(gold, 0, 0.55, -3.17, 3.92, 0.556, 0.086);
    print(b, "ticket", 0, 0.55, -3.12, 3.81, 0.497, 1);
    for (const side of sides) {
        const x = side * 2.23;
        box(wood, side * 2.91, 0.52, -5.52, 0.8, 1.04, 2.3);
        box(edge, side * 2.91, 1.05, -5.52, 0.89, 0.1, 2.36);
        cyl(gold, x, 1.134, -3.84, 0.136, 0.201, 0.078, 16);
        cyl(gold, x, 1.351, -3.84, 0.034, 0.034, 0.42);
        cyl(white, x, 1.682, -3.84, 0.193, 0.299, 0.292, 20);
        cyl(gold, x, 1.55, -3.84, 0.303, 0.303, 0.044, 20);
        cyl(gold, x, 1.846, -3.84, 0.037, 0.065, 0.055);
        for (const i of [-1, 0, 1]) {
            const X = side * 1.58 + i * 0.148;
            cyl(i === 0 ? red : cream, X, 1.154, -3.71, 0.059, 0.059, 0.12);
            cyl(wood, X, 1.221, -3.71, 0.032, 0.032, 0.029);
        }
    }
    print(b, "chart", -0.637, 1.099, -3.715, 0.87, 0.54, 1, 0, -quarter);
    cyl(dark, 0.663, 1.127, -3.745, 0.135, 0.126, 0.064);
    geo(gold, sphere, 0.663, 1.164, -3.745, 0.105, 0.082, 0.105);
    cyl(gold, 0.663, 1.25, -3.745, 0.034, 0.019, 0.055);
    // The trophy case, with handled cups and engraved plinths on two shelves.
    const X = -5.84;
    box(navy, X, 1.59, -7.046, 4.25, 3.16, 0.53);
    for (const i of [-1, 0, 1]) box(gold, X + 2.06 * i, 1.6, -6.684, 0.088, 3.17, 0.544);
    for (const y of [0.21, 1.61, 2.999]) {
        box(wood, X, y, -6.85, 4.31, 0.16, 0.936);
        box(gold, X, y, -6.375, 4.3, 0.089, 0.043);
        box(amber, X, y - 0.093, -6.76, 4.1, 0.035, 0.095);
    }
    print(b, "trophies", X, 3.275, -6.66, 4.12, 0.42, 1);
    const handle = new THREE.TorusGeometry(0.12, 0.019, 7, 16);
    for (let y of [0.316, 1.716])
        for (let i of [-3, -1, 1, 3]) {
            const x = X + 0.51 * i,
                z = -6.596,
                h = Math.abs(i) === 1 ? 0.92 : 0.73,
                m = i * y > 2 ? gold : silver;
            box(edge, x, y + 0.084, z, 0.47, 0.161, 0.398);
            box(gold, x, y + 0.08, z + 0.201, 0.32, 0.088, 0.022);
            cyl(m, x, y + 0.212, z, 0.088, 0.197, 0.11);
            cyl(m, x, y + h * 0.41, z, 0.052, 0.061, h * 0.335);
            cyl(m, x, y + h * 0.779, z, 0.213, 0.073, h * 0.554, 21);
            cyl(gold, x, y + h * 1.057, z, 0.233, 0.233, 0.04, 23);
            for (const side of sides) geo(m, handle, x + 0.216 * side, y + h * 0.855, z, 0.81, 1.08, 1);
        }
    // Padded leather settee facing the chart station.
    box(edge, -8.018, 0.185, -1.1, 1.38, 0.37, 4.16);
    for (let i = -3; i <= 3; i++) {
        const z = -1.1 + 0.53 * i;
        box(wine, -8.54, 0.798, z, 0.24, 0.914, 0.519, 0, 0, 0.1);
        box(red, -7.892, 0.459, z, 1.004, 0.172, 0.52);
        geo(gold, sphere, -8.402, 0.839, z, 0.024, 0.027, 0.027);
    }
    for (let s of sides) box(wood, -8, 0.54, -1.1 + 1.97 * s, 1.38, 0.48, 0.17);
    // Full-size ship's wheel mounted over a mahogany plinth.
    box(edge, -8.46, 0.544, 4.7, 0.61, 1.09, 2.32);
    box(wood, -8.45, 1.47, 4.7, 0.256, 0.851, 0.317);
    for (const h of [0.162, 0.892, 1.08]) box(gold, -8.137, h, 4.7, 0.048, 0.051, 2.39);
    print(b, "badge", -8.123, 0.561, 4.7, 1.959, 0.314, 1, quarter);
    cyl(gold, -8.405, 1.825, 4.7, 0.205, 0.205, 0.655, 18, 0, 0, quarter);
    for (let r of [0.79, 0.855])
        geo(
            r > 0.81 ? gold : wood,
            new THREE.TorusGeometry(r, r > 0.81 ? 0.019 : 0.066, 8, 42),
            -8.207,
            1.825,
            4.7,
            1,
            1,
            1,
            quarter,
        );
    for (let i = 0; i < 8; i++) {
        const a = (i * turn) / 8;
        cyl(wood, -8.207, 1.825 + 0.57 * Math.cos(a), 4.7 + 0.57 * Math.sin(a), 0.043, 0.032, 1.081, 8, 0, a);
        geo(gold, sphere, -8.207, 1.825 + 1.117 * Math.cos(a), 4.7 + 1.117 * Math.sin(a), 0.065, 0.065, 0.065);
    }
    // Survey table, rolled charts, dividers and brass gimballed compass.
    for (let s of sides) for (let k of sides) cyl(wood, 6 + 1.501 * s, 0.471, 2.81 + 0.794 * k, 0.103, 0.07, 0.94);
    box(wood, 6, 0.962, 2.81, 3.63, 0.142, 2.2);
    box(gold, 6, 1.034, 2.81, 3.61, 0.027, 2.17);
    print(b, "chart", 6, 1.055, 2.81, 3.48, 2.038, 1, 0, -quarter);
    for (const x of [4.39, 7.62]) cyl(cream, x, 1.152, 2.81, 0.097, 0.097, 2.06, 14, 0, quarter);
    cyl(gold, 6.98, 1.131, 2.153, 0.234, 0.19, 0.15, 22);
    cyl(navy, 6.98, 1.215, 2.153, 0.211, 0.211, 0.024, 22);
    box(red, 6.98, 1.232, 2.153, 0.042, 0.023, 0.371, 0.428);
}
