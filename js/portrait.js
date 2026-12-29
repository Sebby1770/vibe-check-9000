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
    const jaw = square ? 8 : round ? 3 : female ? (narrow ? -8 : -6) : narrow ? -4 : 0;
    const nose = young ? .77 : female ? .88 : square ? 1.05 : narrow ? 1.18 : 1;
    const rows = [
        [-105, 0, 57, 57, 0], [-102, 21, 73, 35, 0], [-96, 35 + jaw, 81, 5, 0],
        [-88, 46 + jaw, 84, -22, 0], [-77, 56 + jaw, 82, -45, 0], [-68, 62 + jaw, 82, -60, 0],
        [-58, 67 + jaw * .7, 85, -71, 0], [-48, 71 + jaw * .4, 85, -79, 0], [-40, 73, 84, -86, 3],
        [-35, 74, 83, -89, 16], [-31, 75, 83, -92, 24], [-25, 76, 83, -95, 26],
        [-19, 78, 83, -98, 23], [-10, 80, 84, -101, 17], [0, 81, 85, -104, 13],
        [9, 81, 85, -106, 9], [17, 80, 85, -107, 6], [24, 80, 86, -107, 4],
        [32, 80, 87, -107, 2], [41, 80, 87, -106, 0], [57, 80, 85, -103, 0],
        [75, 77, 80, -97, 0], [92, 69, 69, -85, 0], [107, 56, 53, -68, 0],
        [120, 37, 32, -45, 0], [127, 18, 12, -25, 0], [129, 0, -6, -6, 0],
    ];
    for (const row of rows) {
        if (row[0] < -60) row[0] += (round || young ? 6 : narrow ? -5 : square ? -4 : 0) * (-60 - row[0]) / 45;
        row[1] += (round ? 5 : square ? 3 : narrow ? -3 : 0) * gaussian((row[0] + 8) / 46);
        if (row[0] < -75) row[2] += (square ? 5 : young ? -3 : 0) * gaussian((row[0] + 89) / 10);
    }
    function relief(x, y, bridge) {
        const u = Math.abs(x);
        return nose * (bridge * gaussian(u / (y < -18 ? 13 : 11))
            + 11 * gaussian((u - 13) / 6, (y + 32) / 6)
            + 3.2 * gaussian(u / 7, (y + (young || female ? 25 : 30)) / 6))
            + (round || young ? 9 : 7.5) * gaussian((u - 46) / 24, (y + 9) / 20)
            - (young || round ? .6 : female ? 2.1 : 3) * gaussian((u - 39) / 16, (y + 42) / 21)
            - 2 * gaussian((u - 26) / 5, (y + 54) / 7)
            - 2.1 * gaussian(u / 21, (y + 73) / 6)
            - 1.4 * gaussian(u / 4, (y + 47) / 5)
            - 7 * gaussian((u - 34) / 23, (y - 16) / 12)
            + (female ? 2.5 : 5.2) * gaussian((u - 32) / 27, (y - 33) / 9)
            + 2 * gaussian(u / 25, (y + 57) / 14);
    }
    // Concentrate faces around the bridge and lips rather than the back of the skull.
    add(patch(low ? 32 : 42, rows.length - 1, (u, v) => {
        const [y, r, front, back, bridge] = rows[Math.round(v * (rows.length - 1))];
        const a = (u - .5) * 2, angle = PI * a * (.35 + .65 * Math.abs(a));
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

function eyes(S, add, surface, female, stern, spec) {
    const young = ["raver", "newsboy", "bellhop"].includes(spec.outfitName);
    const glamorous = ["lady", "singer", "socialite", "host"].includes(spec.outfitName);
    const aperture = stern ? .82 : young ? 1.17 : female ? 1.12 : 1;
    const width = young || female ? 17.7 : 16.9;
    for (const s of [-1, 1]) {
        const anchor = s < 0 ? "eyeL" : "eyeR";
        const center = 34 * s;
        const lid = u => 16 + (glamorous ? 2.9 : female ? 2 : stern ? 1.7 : .6) * s * u;
        const arch = u => Math.max(0, 1 - u * u);
        // A convex cornea fills the socket. Only the outer corners follow the slope of the cheek.
        const eyeball = (x, y, dz) => surface(x, 16) + 2.4 + 5.5 * arch((x - center) / width)
            - .033 * (y - 16) ** 2 + dz;
        // Iris, pupil and wet catchlights share the eye's curved surface. A blink closes
        // the whole aperture around its centre without detaching the pupil in profile.
        const eye = (g, slot) => add(g, slot, { x: -s * .036, y: -.016 }, anchor);
        eye(patch(12, 4, (f, v) => {
            const u = 2 * f - 1, x = center + width * u, y = lid(u) + (v * 13.4 - 5.8) * arch(u) * aperture;
            return [x, y, eyeball(x, y, 0)];
        }), S.eye);
        // Curved edges and a soft crease under the brow.
        for (const edge of [-1, 1]) {
            eye(patch(12, 2, (f, v) => {
                const u = 2 * f - 1, x = center + (width + 2 * v) * u;
                const y = lid(u) + edge * ((edge > 0 ? 7.5 : 5.7) * aperture + v * (edge > 0 ? 6 : 4)) * arch(u);
                const depth = mix(eyeball(x, y, .2), surface(x, y) + .7, v) + Math.sin(v * PI) * 1.8;
                return [x, y, depth];
            }, edge < 0), S.skin);
        }
        eye(patch(12, 1, (f, v) => {
            const u = 2 * f - 1, tail = ((1 + s * u) * .5) ** 6;
            const x = center + width * u + s * tail * (glamorous ? 6 : 2);
            const y = lid(u) + 7.2 * aperture * arch(u)
                + (v - .35) * (1 + (female ? 3.6 : 2.1) * arch(u)) + (glamorous ? 4 : 1) * tail;
            return [x, y, Math.max(eyeball(x, y, 1.65), surface(x, y) + 1.7)];
        }), S.pupil);
        // A fine brow-bone crease and a graduated, slightly asymmetric arch.
        add(patch(10, 1, (f, v) => {
            const u = 2 * f - 1, x = center + width * u;
            const y = lid(u) + 1.1 + (6 + 7.5 * aperture + v * 1.35) * arch(u);
            return [x, y, surface(x, y) + 1.26];
        }), S.rose);
        add(patch(10, 1, (f, v) => {
            const u = f * 2 - 1, k = u * s;
            const x = center + 22 * u, y = (stern ? 28 : 33) + (stern ? 6 : young ? -2 : .42) * k
                + (glamorous ? 9 : female ? 7 : 4.4) * arch(k - .27)
                + (v - .5) * (female ? 5.2 : stern ? 9.2 : 7) * arch(k) ** .65 * (1 - .49 * k)
                + (stern ? .56 : 1.4) * s;
            return [x, y, surface(x, y) + 1.35];
        }), S.brow, {}, s < 0 ? "browL" : "browR");
        // Ear and inset fold, set behind the cheekbone.
        add(new THREE.SphereGeometry(1, 8, 6), S.skin, { x: s * .081, y: -.003, z: -.004, sx: .011, sy: .027, sz: .015, rz: -s * .2 });
        add(new THREE.SphereGeometry(1, 7, 4), S.rose, { x: s * .086, y: -.002, z: .004, sx: .006, sy: .018, sz: .006 });
        if (female) {
            add(new THREE.SphereGeometry(6, 8, 5), S.metal, { x: s * .082, y: -.025, z: .009 });
            add(new THREE.SphereGeometry(5, 8, 5), S.white, { x: s * .082, y: -.035, z: .009, sy: .0015 });
        }
        if (spec.glasses) {
            const frame = { x: s * .035, y: .016, z: .097, ry: s * .21, sy: .00081 };
            add(new THREE.TorusGeometry(24, 1.6, 4, 18), S.metal, frame);
            add(new THREE.TorusGeometry(24, 3.2, 5, 10, PI), S.lining, frame);
            add(new THREE.BoxGeometry(3.8, 4, 91), S.lining, { x: s * .071, y: .022, z: .049, ry: -s * .29, rx: -.035 });
            add(new THREE.BoxGeometry(5, 4, 3), S.metal, { x: s * .06, y: .023, z: .095 });
        }
    }
    if (spec.glasses) add(new THREE.BoxGeometry(23, 3.5, 4), S.metal, { y: .02, z: .101 });
}

function mouth(S, add, surface, spec, female, stern) {
    for (const s of [-1, 1]) {
        const x = s * 10;
        add(new THREE.SphereGeometry(1, 7, 4), S.rose, { x: x * .001, y: -.036, z: .001 * surface(x, -36), sx: .004, sy: .0018, sz: .002 });
    }
    if (spec.mouth === false) return;
    const bright = ["waitress", "dj", "raver", "singer", "bellhop", "florist"].includes(spec.outfitName);
    const width = (female ? 24 : 25) + (bright ? 3 : 0);
    const smile = u => -57 + (stern ? -1.3 : bright ? 7 : female ? 4 : 2.5) * u * u + (stern ? 0 : 1.8 * u);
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
    band(S.lips, () => .7, a => (female ? 6.1 : 4) + (female ? 2.3 : 1.4) * gaussian((a - .32) / .18), 1.7);
    band(S.lips, () => female ? -7.4 : -5.2, () => -.7, 1.8, "jaw", { weight: (_, x) => jaw(x), blendTo: "head" });
    if (spec.moustache) {
        band(S.hair, a => 6.2 - 7 * a, a => 12.5 - 4 * a - 3.5 * gaussian(a / .092), 3.9);
    }
}

// A continuous, undercut hairline runs from the temple around the nape.
// The part and the swept front are sculpted into the crown so even a
// side view reads as a single hairdo, with no open ends at the temples.
function coiffure(S, add, style, female, hat, low, cut) {
    const long = style === "waves" || style === "bob";
    const victory = style === "victory";
    const bun = style === "updo" || victory;
    const cropped = style === "crew" || hat !== "none" || cut === "bouncer";
    const pomp = style === "pompadour";
    const loft = cropped ? 2 : pomp ? 28 : female ? 14 : 7;
    const bands = low ? 11 : 16;
    const part = pomp || victory ? .59 : .43;
    add(patch(low ? 32 : 44, bands, (u, v) => {
        const a = 2 * PI * (u - .5), c = Math.cos(a);
        const wave = gaussian((a + .37) / .94);
        const line = (cropped ? 76 : 68) - 88 * ((1 - c) * .5) ** 1.03
            - (female ? 19 : 39) * gaussian((Math.abs(a) - 1.22) / .22)
            - (long ? (style === "waves" ? 113 : 78) : 40) * Math.max(0, -c)
            - (cropped ? 0 : 16 * wave - 15 * gaussian((a - part) / .26));
        const t = Math.max(0, (v * bands - 1) / (bands - 1));
        const roll = (cropped ? 0 : 1) * gaussian((a - part + t * .25) / .123, (t - .28) / .54);
        const lift = wave * Math.sin(PI * t) ** .9;
        const h = mix(line, cropped ? 135 : 144, Math.sin(t * PI / 2))
            + loft * lift - 5 * roll;
        const nape = THREE.MathUtils.clamp((-h + 5) / 62, 0, 1);
        const curl = Math.sin(10 * a + h * .053 + Math.sin(11 * a + .04 * h));
        const volume = (long ? 7 : cropped ? 1.2 : 2.8) * curl * (1 - .83 * wave);
        const crown = Math.sqrt(Math.max(0, 1 - (Math.max(0, h - loft * lift - 33) / (cropped ? 102 : 111)) ** 2));
        const taper = long ? 1 - .05 * nape : 1 - .38 * nape ** 2;
        const r = (cropped ? 88 : female ? 95 : 92) + volume + (pomp ? 20 : 8) * lift - 9 * roll;
        const radius = crown * taper * (v === 0 ? .57 : 1);
        return [Math.sin(a) * r * radius, h, -10 + c * (r + 14) * radius];
    }), S.hair);
    if (cropped) return;

    // Cross sections are closed, tapered and combed along the curve. Tubes
    // start and finish within the main mass of hair.
    function lock(path, radius, slot, wave = 0) {
        const curve = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p)));
        const g = new THREE.TubeGeometry(curve, low ? 8 : 14, radius, low ? 6 : 10, false);
        const p = g.attributes.position, center = new THREE.Vector3(), v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {
            const u = g.attributes.uv.getX(i), a = g.attributes.uv.getY(i) * 2 * PI;
            curve.getPointAt(u, center);
            const w = 1 + wave * Math.cos(3 * a - 2.2 * u);
            v.fromBufferAttribute(p, i).sub(center).multiplyScalar(w * Math.sin(u * PI) ** .58).add(center);
            p.setXYZ(i, v.x, v.y, v.z);
        }
        g.computeVertexNormals();
        add(g, slot);
    }
    // The rolled forelock rises on one side, brushes the temple on the
    // other and dips over the brow. Pin curls for the evening hairstyles.
    const height = pomp ? 25 : victory ? 19 : female ? 9 : 0;
    lock([[52, 101, 20], [28, 104 + height, 51], [-8, 96 + height, 73],
        [-48, 78 + .7 * height, 62], [-75, 64, 29], [-67, 37, -11]],
        (pomp || victory ? 35 : female ? 28 : 23), S.wave, .056);
    lock([[37, 76, 44], [52, 84, 67], [79, 69, 43], [87, 41, 10], [55, 26, -32]],
        female ? 21 : 14, S.hair, .12);
    if (long || victory) {
        for (const s of [-1, 1]) {
            const x = s * 92, end = style === "bob" ? -61 : victory ? -55 : -108;
            lock([[s * 56, 94, 27], [x, 52, 38], [x * .94, 7, 23],
                [x * 1.07, end * .6, 30], [x * .94, end, 12], [x * .76, end + 27, -42]],
                style === "bob" ? 22 : 25, S.wave, .15);
        }
    }
    if (bun) {
        // A fluted chignon and a small gilt comb, tucked behind the wave.
        add(patch(low ? 12 : 18, low ? 6 : 9, (u, v) => {
            const a = 2 * PI * u, h = PI * (v - .5);
            const r = Math.cos(h) * (1 + .075 * Math.sin(8 * a + h));
            return [Math.sin(a) * 72 * r, 89 + 67 * Math.sin(h), -81 + 58 * Math.cos(a) * r];
        }), S.wave);
    }
    if (female && cut !== "waitress") {
        for (const k of [-1, 0, 1]) {
            add(new THREE.SphereGeometry(1, 6, 4), k ? S.metal : S.accent,
                { x: .091 + k * .004, y: .074 - k * .009, z: .051, sx: .005, sy: .011, sz: .006, rz: .88 + k * .23 });
        }
    }
}

export function addPortrait(B, S, spec, outfit, female, low = false) {
    const add = (g, slot, opts = {}, bone = "head") => B.add(g, bone, slot, { s: .001, ...opts });
    const firm = spec.outfitName === "bouncer" || spec.outfitName === "cop";
    const surface = sculpt(S, add, female, spec.outfitName, low);
    eyes(S, add, surface, female, firm, spec);
    mouth(S, add, surface, spec, female, firm);
    coiffure(S, add, spec.hairStyle, female, outfit.hat, low, spec.outfitName);
    if (spec.outfitName === "waitress") {
        // Starched crown, cherry band and turned-up crescent of the uniform cap.
        const cap = (u, v) => {
            const a = (u - .5) * 2.52;
            return [106 * Math.sin(a), 104 + v * (52 + 16 * Math.cos(a)) - a * 12,
                -20 + (131 + v * 9) * Math.cos(a) - 12 * v];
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
