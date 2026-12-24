/* The portrait is sculpted in millimetres around the existing head joint. Projecting
   all the small features onto the same cheeks keeps them attached in profile. */
import * as THREE from "three";

const PI = Math.PI;
const gaussian = (x, y = 0) => Math.exp(-(x * x + y * y));
const mix = (a, b, f) => a + (b - a) * f;

function patch(nx, ny, point, flip = false) {
    const g = new THREE.PlaneGeometry(1, 1, nx, ny);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const v = Math.floor(i / (nx + 1)) / ny;
        const [x, y, z] = point((i % (nx + 1)) / nx, flip ? v : 1 - v);
        p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
}

// Elevation, half width, front, back, bridge projection. A separate jaw and
// cheek contour per face gives a different silhouette even under the same hat.
function sculpt(S, add, female, cut, low) {
    const square = cut === "bouncer" || cut === "cop" || cut === "hood";
    // Face proportions are tied to the same cut as the cached silhouette.
    const young = cut === "newsboy" || cut === "raver" || cut === "bellhop";
    const round = cut === "waitress" || cut === "cook" || cut === "cabbie";
    const narrow = cut === "bartender" || cut === "singer" || cut === "clerk";
    const jaw = square ? 6 : round ? 3 : female ? (narrow ? -6 : -4) : narrow ? -3 : 0;
    const nose = young ? .73 : female ? .84 : square ? .96 : narrow ? 1.13 : 1;
    const rows = [
        [-105, 0, 57, 57, 0], [-102, 21, 73, 35, 0], [-96, 35 + jaw, 81, 5, 0],
        [-88, 46 + jaw, 84, -22, 0], [-77, 56 + jaw, 82, -45, 0], [-68, 62 + jaw, 82, -60, 0],
        [-58, 67 + jaw, 85, -71, 0], [-48, 71 + jaw * .6, 85, -79, 0], [-40, 73, 84, -86, 3],
        [-35, 74, 83, -89, 16], [-31, 75, 83, -92, 24], [-25, 76, 83, -95, 26],
        [-19, 78, 83, -98, 23], [-10, 80, 84, -101, 17], [0, 81, 85, -104, 13],
        [9, 81, 85, -106, 9], [17, 80, 85, -107, 6], [24, 80, 86, -107, 4],
        [32, 80, 87, -107, 2], [41, 80, 87, -106, 0], [57, 80, 85, -103, 0],
        [75, 77, 80, -97, 0], [92, 69, 69, -85, 0], [107, 56, 53, -68, 0],
        [120, 37, 32, -45, 0], [127, 18, 12, -25, 0], [129, 0, -6, -6, 0],
    ];
    for (const row of rows) {
        if (row[0] < -60) row[0] += (round || young ? 4 : narrow ? -3 : 0) * (-60 - row[0]) / 45;
        row[1] += (round ? 5 : square ? 3 : narrow ? -2 : 0) * gaussian((row[0] + 8) / 46);
        if (row[0] < -75) row[2] += (square ? 5 : young ? -3 : 0) * gaussian((row[0] + 89) / 10);
    }
    function relief(x, y, bridge) {
        const u = Math.abs(x);
        return nose * (bridge * gaussian(u / (y < -18 ? 12 : 10))
            + 10 * gaussian((u - 13) / 6, (y + 32) / 6))
            + (round || young ? 8 : 6) * gaussian((u - 46) / 24, (y + 9) / 20)
            - (young ? 0 : 2.7) * gaussian((u - 39) / 12, (y + 42) / 18)
            - 1.4 * gaussian((u - 26) / 5, (y + 54) / 7)
            - 1.4 * gaussian(u / 4, (y + 47) / 5)
            - 6 * gaussian((u - 34) / 22, (y - 16) / 11)
            + (female ? 2 : 4) * gaussian((u - 32) / 27, (y - 33) / 9)
            + 2 * gaussian(u / 25, (y + 57) / 14);
    }
    // Concentrate faces around the bridge and lips rather than the back of the skull.
    add(patch(low ? 32 : 40, rows.length - 1, (u, v) => {
        const [y, r, front, back, bridge] = rows[Math.round(v * (rows.length - 1))];
        const a = (u - .5) * 2, angle = PI * a * (.41 + .59 * Math.abs(a));
        const x = r * Math.sin(angle), c = Math.cos(angle);
        const z = mix(back, front, .5 + .5 * c) + (c > 0 ? relief(x, y, bridge) : 0);
        return [x, y, z];
    }), S.skin);

    return function surface(x, y) {
        const i = rows.findIndex(row => row[0] >= y);
        const a = rows[i - 1], b = rows[i];
        const at = k => mix(a[k], b[k], (y - a[0]) / (b[0] - a[0]));
        const c = Math.sqrt(Math.max(0, 1 - (x / at(1)) ** 2));
        return mix(at(3), at(2), .5 + .5 * c) + relief(x, y, at(4));
    };
}

function eyes(S, add, surface, female, stern, glasses) {
    for (const s of [-1, 1]) {
        const anchor = s < 0 ? "eyeL" : "eyeR";
        const center = 34 * s;
        const lid = u => 16 + (female ? 2.35 : 1.25) * s * u;
        const arch = u => Math.max(0, 1 - u * u);
        const ball = (x, y, dz) => surface(x, y) + 1.65 + 3.4 * arch((x - center) / 17) + dz;
        const eyeball = (x, y, dz) => ball(x, y, dz) - .02 * (y - 16) ** 2;
        // Iris, pupil and wet catchlights share the eye's curved surface. A blink closes
        // the whole aperture around its centre without detaching the pupil in profile.
        const eye = (g, slot) => add(g, slot, { x: -s * .036, y: -.016 }, anchor);
        eye(patch(12, 4, (f, v) => {
            const u = 2 * f - 1, x = center + 16 * u, y = lid(u) + (v * 12.8 - 5.6) * arch(u);
            return [x, y, eyeball(x, y, 0)];
        }), S.eye);
        // Curved edges and a soft crease under the brow.
        for (const edge of [-1, 1]) {
            eye(patch(12, 2, (f, v) => {
                const u = 2 * f - 1, x = center + (16 + 2 * v) * u;
                const y = lid(u) + edge * ((edge > 0 ? 7.1 : 5.55) + v * (edge > 0 ? 6 : 4)) * arch(u);
                const depth = mix(eyeball(x, y, .2), surface(x, y) + .7, v) + Math.sin(v * PI) * 1.2;
                return [x, y, depth];
            }, edge < 0), S.skin);
        }
        eye(patch(12, 1, (f, v) => {
            const u = 2 * f - 1, x = center + 16 * u + (female ? s * 4 * ((1 + s * u) * .5) ** 6 : 0);
            const y = lid(u) + 6.6 * arch(u) + (v - .35) * (1 + (female ? 2.9 : 1.8) * arch(u))
                + (female ? 3 * ((1 + s * u) * .5) ** 5 : 0);
            return [x, y, eyeball(x, y, 1.4)];
        }), S.pupil);
        add(patch(10, 1, (f, v) => {
            const u = f * 2 - 1, k = u * s;
            const x = center + 21 * u, y = (stern ? 30 : 33) + (stern ? 5 : .35) * k
                + (female ? 7.8 : 4.8) * arch(k - .22) + (v - .5) * (female ? 4.9 : 7.4) * arch(k) * (1 - .45 * k);
            return [x, y, surface(x, y) + 1.35];
        }), S.brow, {}, s < 0 ? "browL" : "browR");
        // Ear and inset fold, set behind the cheekbone.
        add(new THREE.SphereGeometry(1, 8, 6), S.skin, { x: s * .081, y: -.003, z: -.004, sx: .011, sy: .027, sz: .015, rz: -s * .2 });
        add(new THREE.SphereGeometry(1, 7, 4), S.rose, { x: s * .086, y: -.002, z: .004, sx: .006, sy: .018, sz: .006 });
        if (female) {
            add(new THREE.SphereGeometry(6, 8, 5), S.metal, { x: s * .082, y: -.025, z: .009 });
            add(new THREE.SphereGeometry(5, 8, 5), S.white, { x: s * .082, y: -.035, z: .009, sy: .0015 });
        }
        if (glasses) {
            add(new THREE.TorusGeometry(22, 2, 4, 18), S.lining, { x: s * .035, y: .016, z: .097, ry: s * .21, sy: .00085 });
            add(new THREE.BoxGeometry(3.8, 4, 91), S.lining, { x: s * .07, y: .023, z: .049, ry: -s * .29, rx: -.035 });
        }
    }
    if (glasses) add(new THREE.BoxGeometry(29, 3.5, 4), S.metal, { y: .02, z: .101 });
}

function mouth(S, add, surface, spec, female, stern) {
    for (const s of [-1, 1]) {
        const x = s * 10;
        add(new THREE.SphereGeometry(1, 7, 4), S.rose, { x: x * .001, y: -.036, z: .001 * surface(x, -36), sx: .004, sy: .0018, sz: .002 });
    }
    if (spec.mouth === false) return;
    const width = female ? 24 : 26;
    const smile = u => -57 + (stern ? -1 : female ? 4 : 2.8) * u * u + (stern ? 0 : 1.35 * u);
    function band(slot, low, high, lift, bone = "head", options = {}) {
        add(patch(14, 2, (f, v) => {
            const u = f * 2 - 1, a = Math.abs(u), x = u * width;
            const y = smile(u) + mix(low(a), high(a), v) * (1 - u * u);
            return [x, y, surface(x, y) + 1.6 + (1 - u * u) * (lift + 1.5 * Math.sin(PI * v))];
        }), slot, options, bone);
    }
    // Keep the corners fixed to the cheek as the mouth opens. The lower lip
    // and the opening share the jaw's displacement along their common edge.
    const jaw = x => Math.max(0, 1 - (x * 1000 / width) ** 2);
    band(S.inner, () => -1.9, () => 1.8, 0, "jaw", {
        weight: (y, x) => THREE.MathUtils.clamp((smile(x * 1000 / width) - 1000 * y + 1.8 * jaw(x)) / 3.7, 0, 1),
        blendTo: "head",
    });
    band(S.lips, () => .7, a => (female ? 6.5 : 4.8) + 2.6 * gaussian((a - .32) / .18), 1.9);
    band(S.lips, () => female ? -7.7 : -6, () => -.7, 1.8, "jaw", { weight: (_, x) => jaw(x), blendTo: "head" });
    if (spec.moustache) band(S.hair, a => 6.8 - 4 * a, a => 15 - 5 * a, 3.5);
}

// The edge of the scalp rises across the forehead and wraps low around the nape.
// A rolled wave is a fan of tapered locks following a curved parting.
function coiffure(S, add, style, female, hat, low) {
    const long = style === "waves" || style === "bob";
    const tall = style === "pompadour" || style === "victory";
    const underHat = hat !== "none";
    const bands = low ? 9 : 12;
    add(patch(low ? 26 : 36, bands, (u, v) => {
        const a = 2 * PI * (u - .5), c = Math.cos(a);
        // Follow the curved back of the cranium into the nape. The old vertical
        // cylinder left a flat shelf of hair behind the ears in every side view.
        const line = 74 - 101 * Math.pow((1 - c) / 2, .87) - 31 * gaussian((Math.abs(a) - 1.25) / .19)
            - 46 * Math.max(0, -c) - 6 * Math.sin(4 * a);
        const h = mix(line - (long ? 45 * Math.max(0, .65 - c) : 0), 139, Math.sin(Math.max(0, (bands * v - 1) / (bands - 1)) * PI / 2));
        const wave = (long ? 8 : 2) * Math.sin(9 * a + h * .054);
        const loft = Math.sqrt(Math.max(0, 1 - (Math.max(0, h - 33) / 106) ** 2));
        const close = Math.min(1, Math.max(0, (-h - 12) / 69));
        const taper = 1 - (long ? .06 : .48) * close * close;
        const r = ((underHat ? 89 : female ? 93 : 90) + wave) * (v < .08 ? .84 : 1);
        return [Math.sin(a) * r * loft * taper, h, -11 + c * (r + 12) * loft * taper];
    }), S.hair);
    if (underHat || style === "crew") return;

    // Sweep back from the temple, with a visible side part and a taper at the tips.
    function lock(path, radius, slot) {
        const curve = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p)));
        const g = new THREE.TubeGeometry(curve, low ? 8 : 10, radius, low ? 5 : 7, false);
        const p = g.attributes.position, center = new THREE.Vector3(), v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {
            const u = g.attributes.uv.getX(i);
            curve.getPointAt(u, center);
            v.fromBufferAttribute(p, i).sub(center).multiplyScalar(.06 + .94 * Math.sin(u * PI) ** .6).add(center);
            p.setXYZ(i, v.x, v.y, v.z);
        }
        g.computeVertexNormals();
        add(g, slot);
    }
    // A continuous rolled wave wraps from the temple across the forehead.
    // Ripples in the cross section give it comb marks without floating strands.
    const part = tall ? .49 : .33;
    const pompadour = tall ? 28 : female ? 17 : 8;
    add(patch(low ? 15 : 22, low ? 10 : 16, (u, v) => {
        const a = mix(-1.62, part + .2, u);
        const fullness = Math.sin(PI * u) ** .6;
        const crease = Math.sin(PI * v);
        const ripples = Math.cos(8 * PI * v + .8 * Math.sin(PI * u));
        const r = 85 + 15 * fullness * crease + ripples * .96 - 13 * (1 - fullness)
            - 28 * v * v - 9 * (1 - crease) ** 7;
        const h = 44 + 22 * u + 10 * Math.sin(PI * u)
            + (51 + pompadour) * v + 9 * fullness * Math.sin(PI * v) - 23 * (1 - fullness);
        return [Math.sin(a) * r, h, -12 + Math.cos(a) * (r + 17)];
    }), S.wave);
    lock([[25, 65, 43], [49, 79, 64], [76, 64, 33], [72, 18, -18]], 15, S.hair);
    if (long || style === "victory") {
        for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
            const x = s * (k ? 95 : 86), z = k ? -11 : 26;
            lock([[s * 57, 91, z], [x, 54, z + 11], [x, 6, z - 10], [x, -47, z + 14],
                [x * .82, style === "bob" ? -70 : -100, z - 7], [x * .66, -67, -38]], 19, k ? S.hair : S.wave);
        }
    }
    if (style === "updo" || style === "victory") {
        for (let k = 0; k < 3; k++) {
            add(new THREE.SphereGeometry(1, 12, 7), k === 1 ? S.wave : S.hair,
                { x: -.019 + k * .017, y: .092 + k * .007, z: -.08, sx: .046, sy: .056, sz: .055, rz: .25 });
        }
    }
}

export function addPortrait(B, S, spec, outfit, female, low = false) {
    const add = (g, slot, opts = {}, bone = "head") => B.add(g, bone, slot, { s: .001, ...opts });
    const firm = spec.outfitName === "bouncer" || spec.outfitName === "cop";
    const surface = sculpt(S, add, female, spec.outfitName, low);
    eyes(S, add, surface, female, firm, spec.glasses);
    mouth(S, add, surface, spec, female, firm);
    coiffure(S, add, spec.hairStyle, female, outfit.hat, low);
    if (spec.outfitName === "waitress") {
        // Starched crown, cherry band and turned-up crescent of the uniform cap.
        const cap = (u, v) => {
            const a = (u - .5) * 2.52;
            return [96 * Math.sin(a), 105 + v * (52 + 16 * Math.cos(a)) - a * 12,
                -25 + (100 + v * 9) * Math.cos(a) - 12 * v];
        };
        add(patch(14, 3, cap), S.white);
        add(patch(14, 3, (u, v) => cap(1 - u, v)), S.white);
        add(patch(14, 1, (u, v) => {
            const [x, y, z] = cap(u, .77 + .1 * v);
            return [x, y, z + 1.4];
        }), S.top);
    }
    if (outfit.extra === "headphones") {
        add(new THREE.TorusGeometry(106, 7, 5, 20, PI), S.shoes, { y: .013, sy: .00132, sz: .0024 });
        add(new THREE.TorusGeometry(109, 3, 5, 20, PI), S.accent, { y: .013, sy: .00133 });
        for (const s of [-1, 1]) {
            add(new THREE.CylinderGeometry(39, 39, 25, 14), S.shoes, { x: s * .103, y: .005, rz: PI / 2 });
            add(new THREE.CylinderGeometry(30, 30, 11, 16), S.accent, { x: s * .116, y: .005, rz: PI / 2 });
            add(new THREE.CylinderGeometry(21, 21, 8, 12), S.metal, { x: s * .12, y: .005, rz: PI / 2 });
        }
    }
}
