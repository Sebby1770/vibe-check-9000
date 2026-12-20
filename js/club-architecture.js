/* Velvet Tuesday's balcony, staircase and illuminated glasswork. All the
   metalwork shares the existing room batches. The walkable ramp and stairwell
   stay in sync with the same positions used by collision and navigation. */
import * as THREE from "three";
import { ATRIUM, SECOND_Y, STAIRS } from "./zones.js";

const pi = Math.PI, tau = 2 * pi, fy = SECOND_Y;

export function grandStair(b, m) {
    const { zBottom, zTop } = STAIRS;
    const x = 14.75, run = zBottom - zTop, rise = fy;
    const count = 24, tread = run / count, step = rise / count;
    const length = Math.hypot(run, rise), angle = Math.atan2(rise, run);
    const center = (zBottom + zTop) / 2;
    for (let i = 0; i < count; i++) {
        const y = (i + 1) * step, z = zBottom - (i + .5) * tread;
        b.box(m.marble, x, y - step / 2, z, 2.95, step, tread);
        b.box(m.carpet, x, y + .005, z, 1.93, .01, tread);
        b.box(m.velvet, x, y - step / 2, z + tread / 2, 1.93, step, .012);
        b.cyl(m.gilt, x, y - .009, z + tread / 2, .019, .019, 2.96, 8, 0, 0, pi / 2);
        for (const s of [-1, 1]) {
            b.box(m.cove, x + s * 1.22, y - .052, z + tread / 2, .31, .028, .018);
            b.box(m.gilt, x + s * .86, y - step / 2, z + tread / 2 + .009, .037, step, .009);
        }
    }
    // The rake rises towards -Z. Keep both newels outside the centre lane.
    for (const post of [13.22, 16.28]) {
        b.box(m.walnut, post, rise / 2 - .025, center, .13, .27, length, 0, angle);
        for (const y of [.11, .89, 1.03]) {
            b.box(m.gilt, post, rise / 2 + y, center, .064, .044, length, 0, angle);
        }
        b.box(m.walnut, post, rise / 2 + 1.08, center, .102, .072, length, 0, angle);
        for (let i = 0; i <= count; i++) {
            const y = step * i, z = zBottom - i * tread;
            if (i % 8 === 0) {
                b.box(m.walnut, post, y + .52, z, .145, 1.07, .145);
                for (const h of [.095, .22, .93, 1.1]) b.box(m.gilt, post, y + h, z, .173, .047, .173);
                b.cyl(m.glowWarm, post, y + 1.25, z, .095, .065, .238, 8);
                b.cyl(m.gilt, post, y + 1.395, z, .028, .11, .061, 8);
            } else {
                b.box(m.brass, post, y + .53, z, .035, .98, .035);
                b.box(m.gilt, post, y + .64, z, .06, .19, .06);
            }
        }
    }
}

// One railing design turned through the four sides of the well. The inlaid
// fascia faces the floor. Its lower edge stays clear of the suspended halo.
export function balcony(b, m) {
    const { minX, maxX, minZ, maxZ } = ATRIUM;
    for (const [x, z, span, yaw] of [
        [0, minZ - .12, maxX - minX, 0], [0, maxZ + .12, maxX - minX, pi],
        [minX - .12, (minZ + maxZ) / 2, maxZ - minZ, pi / 2],
        [maxX + .12, (minZ + maxZ) / 2, maxZ - minZ, -pi / 2],
    ]) {
        const dx = Math.cos(yaw), dz = -Math.sin(yaw);
        const bar = (mat, u, y, depth, w, h, d, turn = 0) =>
            b.box(mat, x + u * dx - depth * dz, fy + y, z + u * dz + depth * dx, w, h, d, yaw, 0, turn);
        bar(m.marble, 0, .08, 0, span, .16, .3);
        bar(m.gilt, 0, .162, 0, span, .025, .31);
        bar(m.gilt, 0, .91, 0, span, .024, .08);
        bar(m.walnut, 0, .98, 0, span + .12, .09, .132);
        bar(m.gilt, 0, 1.03, 0, span + .12, .014, .137);
        bar(m.lacquer, 0, -.153, .041, span + .24, .404, .155);
        for (const h of [-.365, -.313, -.04]) bar(m.gilt, 0, h, .132, span, .024, .041);
        bar(m.cove, 0, -.388, .134, span, .019, .044);
        const sections = Math.round(span / 1.45);
        const width = span / sections;
        for (let i = 0; i < sections; i++) {
            const u = (i + .5) * width - span / 2;
            bar(m.brass, u - width / 2, .55, 0, .043, .82, .043);
            for (let j = -2; j <= 2; j++) {
                bar(m.gilt, u + j * .156, .535, .002, .028, .816 - Math.abs(j) * .143, .036);
                bar(m.cove, u + j * .095, -.168, .132, .027, .181 - Math.abs(j) * .055, .018);
            }
            for (const side of [-1, 1]) {
                for (const dir of [-1, 1])
                    bar(m.brass, u + side * width / 4, .54 + dir * .178, .017,
                        Math.hypot(width / 2, .356), .031, .031, -side * dir * Math.atan2(.356, width / 2));
                for (let j = 0; j < 3; j++)
                    bar(m.brass, u + side * (.38 + j * .059), -.167, .136, .392, .019, .018, side * .29);
            }
        }
    }
    const orb = new THREE.SphereGeometry(.104, 10, 8);
    for (const x of [minX - .12, maxX + .12]) for (const z of [minZ - .12, maxZ + .12]) {
        b.box(m.gilt, x, fy + .51, z, .166, 1.11, .166);
        b.geo(m.glowWarm, orb, x, fy + 1.17, z);
        b.box(m.gilt, x, fy + 1.061, z, .21, .061, .21);
    }
}

function artGlass(name, w, h, draw) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.name = name;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map: tex });
}

function star(g, x, y, r) {
    g.beginPath();
    for (let i = 0; i < 16; i++) {
        const a = i * pi / 8, size = r * (i % 2 ? .18 : i % 4 ? .49 : 1);
        g.lineTo(x + size * Math.cos(a), y + size * Math.sin(a));
    }
    g.fill();
}

// The painted glass is recessed into the ceiling. Raised metal ribs and a
// stepped drum give the skylight a silhouette even at a shallow viewing angle.
export function skylight(b, m) {
    const enamel = artGlass("Celestial glass", 768, 768, (g, w) => {
        g.translate(w / 2, w / 2);
        const field = g.createRadialGradient(0, 0, 50, 0, 0, 384);
        for (const [radius, color] of [[0,"#fac389"],[.24,"#943e48"],[.44,"#291d41"],[.78,"#12344a"],[1,"#56a4aa"]])
            field.addColorStop(radius, color);
        g.fillStyle = field;
        g.fillRect(-384, -384, 768, 768);
        for (let i = 0; i < 32; i++) {
            g.save();
            g.rotate(i * tau / 32);
            g.fillStyle = i % 2 ? "#ffe092" : "#ffb769";
            g.beginPath();
            g.moveTo(-10, 77);
            g.lineTo(0, i % 2 ? 192 : 239);
            g.lineTo(10, 77);
            g.fill();
            g.strokeStyle = "#f2b874";
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(-30, 326);
            g.quadraticCurveTo(0, 312, 0, 257);
            g.quadraticCurveTo(0, 312, 30, 326);
            g.lineTo(31, 361);
            g.lineTo(-31, 361);
            g.closePath();
            g.fillStyle = i % 2 ? "#266173" : "#13304c";
            g.fill();
            g.stroke();
            g.fillStyle = "#ffe5ae";
            star(g, 0, 339, 13);
            g.restore();
        }
        for (let i = 0; i < 100; i++) {
            const a = i * 2.39996, r = 149 + (i * 133 % 141);
            star(g, Math.cos(a) * r, Math.sin(a) * r, i % 6 ? 1.8 : 6);
        }
        for (const r of [76, 98, 248, 253, 358, 369]) {
            g.beginPath();
            g.arc(0, 0, r, 0, tau);
            g.strokeStyle = "#ffc378";
            g.stroke();
        }
    });
    const z = -1.1;
    b.geo(enamel, new THREE.CircleGeometry(5.8, 96), 0, 7.965, z, 1, 1, 1, 0, pi / 2);
    for (const [r, y, tube, mat] of [
        [1.17, 7.9, .062, m.gilt], [1.5, 7.92, .019, m.cove],
        [5.58, 7.91, .036, m.cove], [5.77, 7.84, .064, m.gilt],
        [5.92, 7.815, .031, m.glowWarm], [6.07, 7.78, .064, m.gilt],
    ]) b.geo(mat, new THREE.TorusGeometry(r, tube, 6, 96), 0, y, z, 1, 1, 1, 0, pi / 2);
    b.geo(m.walnut, new THREE.CylinderGeometry(6.12, 6.12, .24, 96, 1, true), 0, 7.93, z);
    // Only the annular soffit surrounds the glass, keep the centre open.
    b.geo(m.lacquer, new THREE.RingGeometry(5.76, 6.12, 96), 0, 7.795, z, 1, 1, 1, 0, pi / 2);
    for (let i = 0; i < 16; i++) {
        const a = i * tau / 16 + pi / 32;
        b.box(m.gilt, 3.47 * Math.cos(a), 7.918, z + 3.47 * Math.sin(a), 4.6, .06, .043, -a);
    }
    return enamel.map;
}

function cityGlass() {
    // One continuous panorama wraps across the six backlit panels behind
    // the marquee. Restrict the palette to etched gold and smoky blues.
    return artGlass("Manhattan in amber", 2048, 256, (g, w, h) => {
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#0d223e");
        sky.addColorStop(.48, "#477893");
        sky.addColorStop(.85, "#eb9b81");
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#ffe0a9";
        for (let i = 0; i < 110; i++) star(g, (i * 337) % w, (i * 97) % 161, i % 4 ? 1.77 : 5);
        g.beginPath();
        g.ellipse(859, 63, 23, 36, 0, 0, tau);
        g.fill();
        for (let layer = 0; layer < 3; layer++) {
            const stride = 32 + layer * 14;
            for (let i = 0; i * stride < w; i++) {
                const x = i * stride, tower = layer === 1 && i % 5 === 2;
                const y = tower ? 68 + i % 19 : 96 + (i * 67) % 70 + layer * 36;
                g.fillStyle = ["#345471","#233950","#101f33"][layer];
                g.fillRect(x, y, stride, h - y);
                for (let j = 0; j < 3; j++) {
                    const inset = 5 + j * 4;
                    g.fillRect(x + inset, y - j * 12, stride - inset * 2, 24);
                }
                if (tower) {
                    g.fillRect(x + stride / 2 - 1, y - 53, 2, 34);
                    g.fillStyle = "#fca35b";
                    g.fillRect(x + stride / 2 - 2, y - 56, 4, 4);
                }
                for (let k = 4; k < stride - 4; k += 8) for (let j = 0; y + j < h; j += 12) {
                    g.fillStyle = (i * 7 + k * 3 + j) % 11 < 6 ? "#ffc37a" : "#58708a";
                    g.fillRect(x + k, y + j + 5, 3, 6);
                }
            }
        }
    });
}

export function panorama(b, m, drape) {
    const art = cityGlass();
    const z = 12.347, y = fy + 1.831;
    b.box(m.walnut, 0, fy + .43, z, 32.72, .86, .116);
    for (const h of [.17, .75, 3.31, 3.48]) b.box(m.brass, 0, fy + h, z - .064, 32.7, .044, .063);
    for (const x of [-12, -7.5, -3, 3, 7.5, 12]) {
        const pane = new THREE.PlaneGeometry(3.55, 2.12);
        const uv = pane.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setX(i, .5 + ((uv.getX(i) - .5) * 3.55 - x) / 28);
        b.geo(art, pane, x, y, z, 1, 1, 1, pi);
        for (const side of [-1, 1]) {
            b.box(m.gilt, x + side * 1.77, y, z - .042, .08, 2.2, .092);
            b.box(m.brass, x + side * .88, y, z - .058, .035, 2.1, .072);
            b.box(m.gilt, x, y + side * 1.06, z - .045, 3.64, .082, .11);
            b.geo(m.velvetDeep, drape, x + side * 1.773, y + .06, z - .164);
            b.box(m.gilt, x + side * 1.773, y - .12, z - .166, .388, .088, .178);
        }
        b.box(m.brass, x, y + .649, z - .053, 3.55, .048, .066);
        b.box(m.marble, x, y - 1.084, z - .115, 3.98, .09, .269);
        b.box(m.lacquer, x, y + 1.223, z - .132, 4.077, .225, .247);
        b.box(m.cove, x, y + 1.123, z - .249, 4.113, .026, .053);
        b.box(m.gilt, x, y + 1.33, z - .136, 4.22, .055, .299);
    }
    return daylight => art.color.setRGB(1.1 + .5 * daylight, 1.04 + .56 * daylight, .97 + .74 * daylight);
}
