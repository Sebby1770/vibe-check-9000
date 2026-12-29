import {lamplight} from "../interiors/lamplight.js";
import * as THREE from "three";
import { boxBatch } from "../interiors/batch.js";
import { panel, velvet, glow, medallion } from "./decoration.js";

const pi = Math.PI;
const W = 15.6,
    H = 7.8,
    screenZ = -12;
const rowZ = (i) => -5.5 + i * 1.32;
const rise = (i) => 0.145 * i + 0.008 * i * i;
const chairPitch = 0.955;
function chairs(scene, low, box) {
    // One upholstered seat, instanced across three banks. The central
    // seats match the camera origins, just forward of the backrest.
    const b = boxBatch();
    const leather = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 13, specular: 0x45211d });
    const cloth = (h) => ({ material: leather, tint: new THREE.Color(h) });
    const red = cloth(0x730d22),
        wine = cloth(0x521421);
    const wood = cloth(0x260f14),
        brass = cloth(0xd4964f);
    b.box(wood, 0, 0.28, 0, 0.45, 0.55, 0.36);
    b.box(red, 0, 0.49, -0.035, 0.78, 0.14, 0.67);
    const back = new THREE.Shape();
    back.moveTo(-0.406, -0.33);
    back.lineTo(-0.406, 0.2);
    back.bezierCurveTo(-0.4, 0.39, 0.4, 0.39, 0.406, 0.2);
    back.lineTo(0.406, -0.33);
    back.closePath();
    const cushion = new THREE.ExtrudeGeometry(back, {
        depth: 0.115,
        bevelThickness: 0.045,
        bevelSize: 0.018,
        bevelSegments: 1,
        curveSegments: low ? 6 : 12,
    });
    b.geo(red, cushion, 0, 0.745, 0.215, 1, 1, 1, 0, 0.115);
    if (!low) b.geo(wine, cushion, 0, 0.735, 0.297, 0.962, 0.96, 0.6, 0, 0.115);
    b.box(brass, 0, 0.918, 0.427, 0.139, 0.051, 0.018);
    if (!low) b.box(wood, 0, 0.918, 0.44, 0.105, 0.029, 0.008);
    for (const s of [-1, 1]) {
        b.box(wood, s * 0.437, 0.456, 0, 0.085, 0.485, 0.52);
        if (!low) b.box(brass, s * 0.437, 0.673, 0, 0.094, 0.021, 0.601);
        b.box(wine, s * 0.437, 0.727, 0, 0.114, 0.073, 0.628);
    }
    const [unit] = b.flush(new THREE.Group());
    // Soft falloff across a chair, strongest inside the row below.
    const { position, color, normal } = unit.geometry.attributes;
    for (let j = 0; j < position.count; j++) {
        const y = position.getY(j);
        const x = position.getX(j);
        const light = (0.15 + Math.max(0, y - 0.56) * 1.85) * (0.94 - 0.52 * x * x);
        const piping = y > 1.009 && normal.getZ(j) > 0.22 && position.getZ(j) < 0.4;
        for (let channel = 0; channel < 3; channel++) color.array[3 * j + channel] *= piping ? 1.35 : light;
    }
    cushion.dispose();
    const positions = [];
    for (let i = 0; i < 17; i++) {
        const y = rise(i),
            z = rowZ(i);
        box(0x280f19, 0, y - 0.31, z, 26, 0.62, 1.321);
        for (const sign of [-1, 1]) {
            const x = sign * 5.1;
            box(0x691424, x, y + 0.004, z, 1.55, 0.014, 1.32);
            for (const side of [-1, 1]) {
                box(0xb57536, x + 0.64 * side, y + 0.015, z, 0.036, 0.014, 1.32);
                box(0xffc064, x + 0.53 * side, y + 0.017, z - 0.54, 0.141, 0.023, 0.049);
            }
        }
        for (let j = -4; j <= 4; j++) positions.push([j * chairPitch, y, z]);
        for (let j = 0; j < 7; j++) for (let s of [-1, 1]) positions.push([s * (6.38 + j * chairPitch), y, z]);
    }
    const bank = new THREE.InstancedMesh(unit.geometry, leather, positions.length);
    const transform = new THREE.Matrix4();
    positions.forEach(([x, y, z], i) => {
        transform.makeRotationY(0.013 * x);
        transform.setPosition(x, y, z);
        bank.setMatrixAt(i, transform);
        const light = 0.53 + 0.47 * Math.pow(Math.cos(0.25 * x), 2) + 0.14 * Math.sin(0.68 * z + 0.21 * x);
        bank.setColorAt(i, new THREE.Color(light, light, light));
    });
    bank.name = "Royal • velvet orchestra seats";
    scene.add(bank);
}

export function createPalace({ film, low }) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x10060d);
    const seats = [6, 9, 14].map((i) => new THREE.Vector3(0, rise(i) + 1.35, rowZ(i) - 0.095));
    const aim = new THREE.Vector3(0, 6, screenZ);
    const b = boxBatch();
    const base = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 23, specular: 0x351c0b });
    const lit = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    const box = (h, ...args) => b.box({ material: h === 0xffc064 ? lit : base, tint: new THREE.Color(h) }, ...args);
    const mat = (map, alpha = false) =>
        new THREE.MeshBasicMaterial({
            map,
            transparent: alpha,
            depthWrite: !alpha,
            toneMapped: false,
            blending: alpha ? THREE.AdditiveBlending : THREE.NormalBlending,
        });
    const plate = mat(panel(low)),
        ceiling = mat(medallion(low)),
        cloth = mat(velvet(low)),
        halo = mat(glow(), true);
    const plane = new THREE.PlaneGeometry(1, 1);
    const face = (m, x, y, z, w, h, ry = 0, rx = 0) => b.geo(m, plane, x, y, z, w, h, 1, ry, rx);
    const lamp = 0xffc064,
        gold = 0xe5a651,
        bronze = 0x885020,
        lacquer = 0x250d18,
        rust = 0x5d191c;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat(film));
    screen.position.copy(aim);
    scene.add(screen);
    const key = new THREE.DirectionalLight(0xffc997, 1.22);
    key.position.set(2, 7, 5);
    const bounce = new THREE.DirectionalLight(0xc3deff, 1.1);
    bounce.position.set(-3, 4, -9);
    scene.add(key, bounce, new THREE.HemisphereLight(0xffe0bd, 0xb66968, 0.93));
    chairs(scene, low, box);
    for (let i = 1; i < 17; i += 2)
        for (const s of [-1, 1]) {
            const x = s * 5.75,
                z = rowZ(i);
            box(bronze, x, rise(i) + 0.16, z, 0.16, 0.32, 0.18);
            box(lamp, x, rise(i) + 0.32, z, 0.16, 0.035, 0.18);
            face(halo, x, rise(i) + 0.31, z + 0.11, 0.89, 0.76);
        }

    // Stepped wall boxes with fans of light and a run of brass footlights.
    // Keep the picture completely free of spill from every seat.
    const boxes = [];
    for (const s of [-1,1]) for(let n=0;n<4;n++) {
        const x=12.67*s,z=-7.75+n*5.02, y=1.58+n*.83;
        box(lacquer,x,y,z,.66,1.33,3.78);
        for (const h of [-.59,.55,.67]) box(gold,x-s*.055,y+h,z,.81,.065,3.87);
        for (let i=-6;i<=6;i++) {
            const t=i*.269;
            box(i%3?bronze:gold,x-s*.373,y,z+t,.074,.974,.034);
            box(lamp,x-s*.426,y+.48,z+t,.046,.054,.068);
        }
        for(const k of [-1,1]) {
            const at=z+k*1.74;
            box(gold,x,y+1.063,at,.147,.915,.147);
            box(lamp,x,y+1.635,at,.245,.455,.245);
            box(gold,x,y+1.897,at,.308,.082,.308);
            boxes.push([x,y+1.54,at,.63,1.28,0xffac5f,.71]);
        }
    }
    lamplight(scene,boxes);

    // Picture frame, scalloped valances and pleated side curtains.
    box(lacquer, 0, 7, -12.5, 28, 16, 0.5);
    box(0x130816, 0, 6, -12.13, 16.27, 8.25, 0.14);
    box(lacquer, 0, 0.15, -9.5, 27, 1.5, 6);
    cloth.side = THREE.DoubleSide;
    for (const side of [-1, 1]) {
        const drape = new THREE.PlaneGeometry(1, 1, low ? 64 : 128, 18);
        const p = drape.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const u = p.getX(i) + 0.5,
                v = p.getY(i) + 0.5;
            const pleat = Math.cos(u * 16 * pi);
            const tuck = 0.47 * Math.sin((1 - v) * pi);
            p.setXYZ(
                i,
                side * (8.034 + 3.16 * u + tuck * (1 - u)),
                0.91 + v * 10.5 + 0.075 * pleat,
                -11.54 + 0.12 * pleat + 0.42 * u,
            );
        }
        b.geo(cloth, drape, 0, 0, 0);
        drape.dispose();
        for (const d of [0, 0.125, 0.217]) {
            box(d === 0 ? lamp : gold, side * (7.88 + d), 6, -11.98, 0.032, 8.01 + 0.5 * d, 0.062);
            box(d === 0 ? gold : bronze, 0, 6 + side * (4 + d), -11.98, 15.8 + 0.5 * d, 0.043, 0.064);
        }
    }
    for (let j = -2; j <= 2; j++) {
        const swag = new THREE.PlaneGeometry(1, 1, low ? 32 : 80, 12);
        const p = swag.attributes.position;
        for (let k = 0; k < p.count; k++) {
            const u = p.getX(k),
                v = p.getY(k);
            p.setXYZ(k, u * 4.53, 11.4 + v * 2.17 + u * u * 4.6 * (0.5 - v), -11.09 + 0.056 * Math.cos(u * 16 * pi));
        }
        b.geo(cloth, swag, j * 4.47, 0, 0);
        swag.dispose();
    }
    // Dark stepped mouldings take the amber spill below the screen.
    for (let i = 0; i < 3; i++) {
        box(i % 2 === 0 ? bronze : rust, 0, 1.14 + 0.18 * i, -11.83, 15.92 - i * 0.61, 0.08, 0.11);
        box(lacquer, 0, 1.23 + 0.18 * i, -11.84, 15.92 - i * 0.61, 0.1, 0.11);
    }
    // Gold silk tiebacks hang free of the folds, in front of the velvet.
    const rope = { material: base, tint: new THREE.Color(gold) };
    for (const s of [-1, 1]) {
        for (const h of [0, 0.085]) {
            const curve = new THREE.QuadraticBezierCurve3(
                new THREE.Vector3(s * 8.57, 5.17 + h, -11.155),
                new THREE.Vector3(s * 9.77, 3.87 + h, -10.95),
                new THREE.Vector3(s * 11.02, 5.14 + h, -10.712),
            );
            const cord = new THREE.TubeGeometry(curve, 24, 0.044, 6, false);
            b.geo(rope, cord, 0, 0, 0);
            cord.dispose();
        }
        for (let i = 0; i < 2; i++) {
            const x = s * (9.66 + i * 0.225),
                y = 4.55 - i * 0.17;
            b.cyl(rope, x, y - 0.05, -10.886, 0.041, 0.037, 1.125, 7);
            b.cyl(rope, x, y - 0.543, -10.88, 0.111, 0.102, 0.11, 10);
            b.cyl(rope, x, y - 0.837, -10.88, 0.082, 0.152, 0.47, 10);
        }
    }
    for (const y of [0.128, 0.64, 0.77, 0.89]) box(y === 0.77 ? lamp : gold, 0, y, -6.48, 26, 0.041, 0.054);
    for (let i = -29; i <= 29; i++) box(bronze, i * 0.424, 0.38, -6.462, 0.063, 0.44, 0.089);
    for (let i = -12; i <= 12; i++) {
        box(lamp, i, 0.916, -6.56, 0.21, 0.05, 0.095);
        face(halo, i, 0.93, -6.45, 1, 0.82);
    }
    for (const s of [-1, 1]) {
        // Stepped organ pipes at each edge of the proscenium.
        for (let j = 0; j < 5; j++) {
            const x = s * (11.1 + j * 0.447),
                height = 12.8 - j * 0.38;
            const goldPipe = { material: base, tint: new THREE.Color(j % 2 === 0 ? bronze : gold) };
            b.cyl(goldPipe, x, height / 2, -10.93, 0.25, 0.25, height, 12);
            box(lamp, x, height / 2, -10.66, 0.033, height - 0.36, 0.035);
            for (let level of [1.25, 1.4, height - 0.22, height - 0.1]) box(gold, x, level, -10.91, 0.53, 0.08, 0.62);
        }
        // Light boxes stand proud of the silk wall panels.
        box(lacquer, s * 13.61, 7.5, 3, 0.3, 16, 32);
        for (let i = 0; i < 6; i++) {
            const z = -8 + i * 5;
            const lift = i * 0.83;
            const x = 13.395 * s;
            for (let j = 0; j < 3; j++) box(j === 0 ? gold : bronze, x, 14.89 - 0.22 * j, z, 0.168, 0.05, 5);
            face(plate, x, 6.5 + lift, z, 4.92, 9.98, (-s * pi) / 2);
            box(bronze, x, 7.1, z - 2.5, 0.21, 14.2, 0.19);
            box(gold, x - 0.12 * s, 7.1, z - 2.5, 0.081, 14.2, 0.04);
            for (const y of [1.25, 1.41, 11.58]) box(gold, x, y + lift, z, 0.2, 0.058, 4.97);
            for (let j = -2; j <= 2; j++) {
                const a = 1.75 - 0.19 * Math.abs(j);
                box(lamp, 13.11 * s, 4.41 + lift, z + 0.17 * j, 0.28, a, 0.147);
                for (const side of [-1, 1])
                    box(bronze, 13.11 * s, 4.41 + lift + side * a * 0.5, z + 0.17 * j, 0.32, 0.132, 0.17);
            }
            face(halo, 12.85 * s, 4.4 + lift, z, 4.2, 5.4, (-s * pi) / 2);
        }
    }

    // Stepped crown and a rising fan of chased brass over the screen.
    box(0x281421, 0, 15.66, 4, 28, 0.36, 34);
    box(lacquer, 0, 8, 19.44, 28, 16, 0.3);
    for (let j = 0; j <= 5; j++) {
        const w = 22 - j * 2.25;
        box(j % 2 ? gold : bronze, 0, 12.3 + j * 0.32, -11.3, w, 0.119, 0.31);
    }
    for (let i = -13; i <= 13; i++) {
        const angle = i * 0.102,
            radius = 2.38 + 0.39 * Math.cos(i * 0.41);
        box(
            i % 4 === 0 ? lamp : gold,
            Math.sin(angle) * radius * 0.5,
            12.12 + Math.cos(angle) * radius * 0.5,
            -10.89,
            0.094,
            radius,
            0.12,
            0,
            0,
            -angle,
        );
    }
    face(halo, 0, 12.28, -10.72, 5.2, 4.8);
    for (let j = 0; j < 3; j++) {
        const top = 15.42 - j * 0.215;
        box(rust, 0, top, -10.7 - j * 0.43, 27, 0.22, 0.52);
        box(j === 0 ? lamp : gold, 0, top - 0.09, -10.47 - j * 0.43, 27, 0.047, 0.092);
    }
    for (let i = -2; i <= 2; i++) {
        const side = i < 0 ? -1 : 1,
            x = i * 5.5;
        box(rust, x, 15.43, 3, 5.39, 0.17, 32);
        for (let s of [-1, 1]) {
            box(bronze, x + s * 2.65, 15.27, 3, 0.24, 0.23, 32);
            box(gold, x + s * 2.41, 15.32, 3, 0.049, 0.066, 32);
        }
        for (let j = 0; j < 6; j++) {
            face(ceiling, x, 15.322, -8 + 5 * j, 4.72, 4.86, (side * pi) / 2, pi / 2);
            box(bronze, x, 15.22, -10.49 + 5 * j, 5.34, 0.119, 0.089);
        }
    }
    b.flush(scene);
    plane.dispose();

    // Faint light in the air above the audience. Place the dust in
    // the narrowing throw of the projector and keep movement gradual.
    const beam = new THREE.BufferGeometry();
    beam.setAttribute(
        "position",
        new THREE.Float32BufferAttribute([0, 10, 18, -7.8, 9.9, -11.9, 7.8, 9.9, -11.9, -7.8, 2.1, -11.9, 7.8, 2.1, -11.9], 3),
    );
    beam.setIndex([0, 1, 2, 0, 3, 1, 0, 4, 3, 0, 2, 4]);
    // Fade the cone near the screen where the beam has spread out.
    beam.setAttribute("color", new THREE.Float32BufferAttribute([1, 1, 1, ...Array(12).fill(0.06)], 3));
    const glowMat = new THREE.MeshBasicMaterial({
        color: 0xdeedff,
        transparent: true,
        vertexColors: true,
        opacity: 0.028,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
    glowMat.forceSinglePass = true;
    scene.add(new THREE.Mesh(beam, glowMat));
    const points = new THREE.BufferGeometry();
    const dust = [];
    for (let i = 0; i < (low ? 100 : 420); i++) {
        const f = Math.random();
        dust.push((Math.random() - 0.5) * 15 * f, 10 - Math.random() * 7.8 * f, 18 - 29.3 * f);
    }
    points.setAttribute("position", new THREE.Float32BufferAttribute(dust, 3));
    const motes = new THREE.Points(
        points,
        new THREE.PointsMaterial({ color: 0xffedc0, size: 0.029, transparent: true, opacity: 0.34, depthWrite: false }),
    );
    scene.add(motes);
    // A tiny contact print of the locally drawn reel drives light
    // reflected back onto the audience. Never read from the GL canvas.
    const probe = document.createElement("canvas");
    probe.width = 4;
    probe.height = 2;
    const meter = probe.getContext("2d", { willReadFrequently: true });
    const spill = new THREE.Color();
    const tint = new THREE.Color(0xc3deff);
    let last = -1,
        previousTime = 0;
    const reflected = tint.clone();
    function update(t, reduced) {
        if (!low && !reduced && film.isCanvasTexture && Math.abs(t - last) >= 0.2) {
            last = t;
            meter.drawImage(film.image, 0, 0, 4, 2);
            const a = meter.getImageData(0, 0, 4, 2).data;
            spill.setScalar(0);
            for (let i = 0; i < a.length; i += 4) {
                spill.r += a[i];
                spill.g += a[i + 1];
                spill.b += a[i + 2];
            }
            spill.multiplyScalar(1 / (8 * 255));
            reflected.copy(tint).multiplyScalar(0.32).add(spill.multiplyScalar(1.35));
        }
        if (reduced || low) bounce.color.copy(tint);
        else bounce.color.lerp(reflected, 1 - Math.exp(-4 * Math.abs(t - previousTime)));
        previousTime = t;
        glowMat.color.copy(bounce.color);
        const time = reduced ? 0 : t;
        glowMat.opacity = 0.042 + 0.003 * Math.sin(time * 8);
        motes.position.set(0.21 * Math.sin(time * 0.49), 0.21 * Math.cos(time * 0.28), 0);
    }
    function dispose() {
        probe.width = probe.height = 1;
        const mats = new Set();
        scene.traverse((o) => {
            if (o.isInstancedMesh) o.dispose();
            o.geometry?.dispose();
            if (o.material) mats.add(o.material);
        });
        for (const m of mats) {
            if (m.map !== film) m.map?.dispose();
            m.dispose();
        }
        scene.clear();
    }
    return { scene, seats, aim, update, dispose };
}
