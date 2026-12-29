/* People of 1954 Midtown. Each person is ONE skinned mesh: sculpted lathe bodies, faces, hair, hats and
   tailoring merged into a shared geometry (cached per silhouette), coloured per person by a small palette
   shader, and driven by the same named joints the rest of the game animates. */
import * as THREE from "three";
import { addPortrait } from "./portrait.js";

// ---------------------------------------------------------------- palette slots
const S = { skin: 0, top: 1, bottom: 2, hair: 3, shoes: 4, accent: 5, white: 6, iris: 7, shirt: 8, hat: 9, lips: 10, metal: 11, brow: 12, lining: 13, pupil: 14, eye: 15, rose: 16, inner: 17, wave: 18, lapel: 19, piping: 20 };
const SLOTS = 21;
const ROUGH = [0.62, 0.86, 0.84, 0.5, 0.24, 0.55, 0.14, 0.08, 0.72, 0.8, 0.38, 0.28, 0.75, 0.88, 0.19, .34, .7, .7, .5, .6, .72];
// Fabric slots get a soft sheen and a slow tone variation in the shader.
const CLOTH = [S.top, S.bottom, S.shirt, S.hat, S.lining, S.accent, S.lapel, S.piping];
let DETAIL = "high";
/** Low uses a standard material and fewer segments on curved surfaces. */
export function setPersonDetail(level) { DETAIL = level === "low" ? "low" : "high"; }

// ---------------------------------------------------------------- outfits
const OUTFITS = {
    dj: { top: 0x111118, bottom: 0x16161e, accent: 0xff2ea6, hat: "none", extra: "headphones", shoes: 0x111111, cut: "tee" },
    bartender: { top: 0x153835, bottom: 0x191e25, accent: 0xc9a227, hat: "none", extra: "bowtie", shoes: 0x111111, cut: "vest" },
    raver: { top: 0x1a0a18, bottom: 0x12121a, accent: 0xff00aa, hat: "none", extra: "glowstick", shoes: 0x111111, cut: "tee" },
    host: { top: 0x2a1840, bottom: 0x1a1228, accent: 0xc77dff, hat: "none", extra: "none", shoes: 0x221122, cut: "jacket" },
    singer: { top: 0x791538, bottom: 0x6d1634, accent: 0xd4a017, hat: "none", extra: "pearls", shoes: 0x2c1815, dress: true, gown: true },
    lounge: { top: 0x1c1a16, bottom: 0x1c1a16, accent: 0xc9a227, hat: "fedora", extra: "tie", shoes: 0x111111, cut: "suit" },
    socialite: { top: 0x6b1d3a, bottom: 0x6b1d3a, accent: 0xe8d5a3, hat: "none", extra: "pearls", shoes: 0x111111, dress: true },
    salesman: { top: 0x2c3a4a, bottom: 0x1a2430, accent: 0x8b1e1e, hat: "fedora", extra: "tie", shoes: 0x111111, cut: "suit" },
    hood: { top: 0x2a241c, bottom: 0x1a1814, accent: 0x4a3a28, hat: "fedora", extra: "none", shoes: 0x1a1a1a, cut: "trench" },
    cop: { top: 0x1a2744, bottom: 0x1a2744, accent: 0xc9a227, hat: "cop", extra: "badge", shoes: 0x111111, cut: "tunic" },
    waitress: { top: 0xaf2738, bottom: 0x942033, accent: 0xc45c6a, hat: "none", extra: "apron", shoes: 0x662021, dress: true },
    cabbie: { top: 0x3a2a1c, bottom: 0x2a241c, accent: 0xc9a227, hat: "cabbie", extra: "none", shoes: 0x111111, cut: "jacket" },
    newsboy: { top: 0x4a3a2a, bottom: 0x2a241c, accent: 0x8b1e1e, hat: "newsboy", extra: "papers", shoes: 0x1a1a1a, cut: "jacket" },
    lady: { top: 0x244263, bottom: 0x203654, accent: 0xc9a227, hat: "none", extra: "none", shoes: 0x30201b, dress: true, coat: true },
    vendor: { top: 0x3a3428, bottom: 0x2a241c, accent: 0x6a5a3a, hat: "fedora", extra: "none", shoes: 0x111111, cut: "overcoat" },
    clerk: { top: 0x34465a, bottom: 0x1a2430, accent: 0xc9a227, hat: "none", extra: "tie", shoes: 0x201a18, cut: "suit" },
    pedestrian: { top: 0x2a2430, bottom: 0x1a1a22, accent: 0x4a3a28, hat: "fedora", extra: "none", shoes: 0x111111, cut: "overcoat" },
    barber: { top: 0xf0ece4, bottom: 0x1a1a22, accent: 0xb82828, hat: "none", extra: "none", shoes: 0x111111, cut: "tunicShort" },
    pharmacist: { top: 0xe8e4dc, bottom: 0x2a2a32, accent: 0x66ffe0, hat: "none", extra: "tie", shoes: 0x111111, cut: "labcoat" },
    usher: { top: 0x6b1d3a, bottom: 0x1a1018, accent: 0xe0b25a, hat: "none", extra: "tie", shoes: 0x111111, cut: "jacket" },
    cook: { top: 0xf2eee0, bottom: 0x2a241c, accent: 0xc45c28, hat: "none", extra: "apron", shoes: 0x111111, cut: "tunicShort" },
    bellhop: { top: 0x8b1e1e, bottom: 0x1a1010, accent: 0xc9a227, hat: "bellhop", extra: "none", shoes: 0x111111, cut: "jacket" },
    florist: { top: 0x3a4a32, bottom: 0x2a241c, accent: 0xff6b9a, hat: "none", extra: "apron", shoes: 0x111111, cut: "cardigan" },
    bouncer: { top: 0x171d2f, bottom: 0x11141f, accent: 0xf2eee6, hat: "none", extra: "bowtie", shoes: 0x0a0a0a, cut: "suit" },
};

// Jacket lengths, below the spine joint (spine sits 12 cm above the hips joint).
const CUTS = {
    suit: { len: 0.24, open: true, lapels: true },
    jacket: { len: 0.2, open: true, lapels: true },
    overcoat: { len: 0.6, open: true, lapels: true, wide: 1.05 },
    trench: { len: 0.62, open: true, lapels: true, wide: 1.06, belt: true },
    tunic: { len: 0.3, open: false, lapels: false, belt: true },
    tunicShort: { len: 0.16, open: false, lapels: false },
    labcoat: { len: 0.5, open: true, lapels: true },
    cardigan: { len: 0.14, open: true, lapels: false },
    vest: { len: 0.1, open: true, lapels: false, sleeves: "shirt" },
    tee: { len: 0.08, open: false, lapels: false, sleeves: "short" },
};

const BONES = ["hips", "spine", "head", "eyeL", "eyeR", "lClav", "lUpper", "lFore", "lHand", "rClav", "rUpper", "rFore", "rHand", "lHip", "lThigh", "lShin", "rHip", "rThigh", "rShin", "jaw", "skirt", "lFoot", "rFoot", "browL", "browR"];

function rig() {
    const b = {};
    const bone = (name, parent, x, y, z) => {
        const o = new THREE.Bone();
        o.name = name;
        o.position.set(x, y, z);
        if (parent) b[parent].add(o);
        b[name] = o;
    };
    bone("hips", null, 0, 0.95, 0);
    bone("spine", "hips", 0, 0.12, 0);
    bone("head", "spine", 0, 0.6, 0);
    bone("jaw", "head", 0, 0, 0);
    bone("browL", "head", 0, 0, 0);
    bone("browR", "head", 0, 0, 0);
    bone("eyeL", "head", -0.036, 0.016, 0);
    bone("eyeR", "head", 0.036, 0.016, 0);
    bone("lClav", "spine", -0.2, 0.4, 0);
    bone("lUpper", "lClav", 0, 0, 0);
    bone("lFore", "lUpper", 0, -0.28, 0);
    bone("lHand", "lFore", 0, -0.26, 0);
    bone("rClav", "spine", 0.2, 0.4, 0);
    bone("rUpper", "rClav", 0, 0, 0);
    bone("rFore", "rUpper", 0, -0.28, 0);
    bone("rHand", "rFore", 0, -0.26, 0);
    bone("lHip", "hips", -0.09, -0.06, 0);
    bone("lThigh", "lHip", 0, 0, 0);
    bone("lShin", "lThigh", 0, -0.4, 0);
    bone("rHip", "hips", 0.09, -0.06, 0);
    bone("rThigh", "rHip", 0, 0, 0);
    bone("rShin", "rThigh", 0, -0.4, 0);
    bone("skirt", "hips", 0, -.06, 0);
    bone("lFoot", "lShin", 0, -.41, 0);
    bone("rFoot", "rShin", 0, -.41, 0);
    return b;
}

// ---------------------------------------------------------------- geometry helpers
const _m = new THREE.Matrix4(), _nm = new THREE.Matrix3(), _v = new THREE.Vector3(), _n = new THREE.Vector3();
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();

function lathe(profile, segments = 18, sx = 1, sz = 1) {
    // LatheGeometry faces outward only for profiles that climb; limb, sleeve and skirt profiles are written
    // top-down, which used to turn them inside out (lit from the wrong side, skirts showing their lining).
    const climbs = profile[profile.length - 1][1] >= profile[0][1];
    const pts = (climbs ? profile : [...profile].reverse()).map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
    // The skirt needs four samples per pleat on every tier. Other rings
    // can lose their intermediate points without changing the seam positions.
    const count = DETAIL === "low" && segments < 40 ? Math.max(5, Math.round(segments * .74)) : segments;
    const g = new THREE.LatheGeometry(pts, count);
    if (sx !== 1 || sz !== 1) g.scale(sx, 1, sz);
    return g;
}
/** Radius of a lathe profile at height y (for placing details on a surface). */
function radiusAt(profile, y) {
    for (let i = 0; i < profile.length - 1; i++) {
        const [r0, y0] = profile[i], [r1, y1] = profile[i + 1];
        if ((y >= Math.min(y0, y1)) && (y <= Math.max(y0, y1)) && y0 !== y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0));
    }
    return profile[0][0];
}
function sphere(r, w = 14, h = 10) {
    if (DETAIL === "low") return new THREE.SphereGeometry(r, Math.max(5, Math.round(w * .75)), Math.max(3, Math.round(h * .74)));
    return new THREE.SphereGeometry(r, w, h);
}
function capsule(r, len, seg = 8) { return new THREE.CapsuleGeometry(r, len, 3, seg); }
function shaped(geo, fn) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); fn(_v); p.setXYZ(i, _v.x, _v.y, _v.z); }
    geo.computeVertexNormals();
    return geo;
}
function roundBox(w, h, d, r, seg = 2) {
    const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg), c = new THREE.Vector3();
    return shaped(g, (v) => {
        c.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)));
        v.sub(c).normalize().multiplyScalar(r).add(c);
    });
}
/** The same surface seen from inside: skirts and coat hems are open at the bottom. */
function inside(geo, shrink = 0.994) {
    const g = geo.clone();
    g.scale(shrink, 1, shrink);
    const idx = g.index.array;
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    return g;
}
/** Collects parts bound to bones (rigidly, with optional blend toward the parent joint) into one geometry. */
class Builder {
    constructor(bones) { this.b = bones; this.pos = []; this.nor = []; this.slot = []; this.si = []; this.sw = []; this.idx = []; this.n = 0; }
    add(geometry, boneName, slot, o = {}) {
        const bone = this.b[boneName];
        const sx = o.sx ?? o.s ?? 1, sy = o.sy ?? o.s ?? 1, sz = o.sz ?? o.s ?? 1;
        _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(sx, sy, sz));
        _m.premultiply(bone.matrixWorld);
        _nm.getNormalMatrix(_m);
        const P = geometry.attributes.position, N = geometry.attributes.normal;
        const bi = BONES.indexOf(boneName), pi = o.blendTo ? BONES.indexOf(o.blendTo) : bi;
        for (let i = 0; i < P.count; i++) {
            _v.fromBufferAttribute(P, i);
            const ly = _v.y * sy + (o.y || 0);
            let w = 1;
            if (o.weight) w = o.weight(ly, _v.x * sx);
            else if (o.blend && ly > -o.blend) w = 0.55 + 0.45 * Math.min(1, -ly / o.blend);
            _v.applyMatrix4(_m);
            this.pos.push(_v.x, _v.y, _v.z);
            _n.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize();
            this.nor.push(_n.x, _n.y, _n.z);
            this.slot.push(slot);
            this.si.push(bi, pi, 0, 0);
            w = THREE.MathUtils.clamp(w, 0, 1);
            this.sw.push(w, 1 - w, 0, 0);
        }
        if (geometry.index) for (const k of geometry.index.array) this.idx.push(this.n + k);
        else for (let k = 0; k < P.count; k++) this.idx.push(this.n + k);
        this.n += P.count;
        geometry.dispose();
    }
    /** Ambient occlusion from the body's own parts: under the chin, the armpits, between the legs, at the feet. */
    bakeAO() {
        const w = (n) => this.b[n].getWorldPosition(new THREE.Vector3());
        const parts = [];
        const cap = (a, b, r, bones) => parts.push({ a, b, r, bones });
        const hips = w("hips"), spine = w("spine"), head = w("head");
        cap(spine.clone().setY(spine.y - 0.08), spine.clone().setY(spine.y + 0.38), 0.15, ["spine"]);
        cap(hips.clone().setY(hips.y - 0.05), hips.clone().setY(hips.y + 0.02), 0.145, ["hips"]);
        cap(head.clone().setY(head.y - 0.08), head.clone().setY(head.y - 0.02), 0.045, ["spine"]);
        cap(head.clone().setY(head.y + 0.005), head.clone().setY(head.y + 0.03), 0.1, ["head", "eyeL", "eyeR", "jaw", "browL", "browR"]);
        // Limb capsules stop short of each joint and stay inside the limb, so a segment never shades the
        // first ring of the next one (no dark bands under knees and elbows).
        const trim = (a, b, ka, kb) => { const d = b.clone().sub(a).normalize(); return [a.clone().addScaledVector(d, ka), b.clone().addScaledVector(d, -kb)]; };
        for (const s of ["l", "r"]) {
            const u = w(`${s}Upper`), f = w(`${s}Fore`), h = w(`${s}Hand`), t = w(`${s}Thigh`), k = w(`${s}Shin`);
            cap(...trim(u, f, 0.03, 0.06), 0.036, [`${s}Upper`, `${s}Clav`]);
            cap(...trim(f, h, 0.05, 0.03), 0.028, [`${s}Fore`]);
            cap(h.clone().setY(h.y - 0.03), h.clone().setY(h.y - 0.08), 0.03, [`${s}Hand`]);
            cap(...trim(t, k, 0.05, 0.08), 0.058, [`${s}Thigh`, `${s}Hip`]);
            cap(...trim(k, k.clone().setY(0.08), 0.07, 0.02), 0.042, [`${s}Shin`]);
        }
        const P = this.pos, N = this.nor, ao = new Float32Array(this.n), c = new THREE.Vector3(), p = new THREE.Vector3(), nrm = new THREE.Vector3(), ab = new THREE.Vector3();
        for (let i = 0; i < this.n; i++) {
            p.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
            nrm.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]);
            const own = BONES[this.si[i * 4]];
            let occ = 0;
            for (const q of parts) {
                if (q.bones.includes(own)) continue;
                ab.subVectors(q.b, q.a);
                const t = Math.max(0, Math.min(1, c.subVectors(p, q.a).dot(ab) / Math.max(1e-6, ab.lengthSq())));
                c.copy(q.a).addScaledVector(ab, t).sub(p);
                const d = c.length();
                if (d < q.r * 0.98) { occ += 0.3; continue; }
                const cos = c.dot(nrm) / d;
                if (cos > 0) occ += Math.min(0.6, (q.r * q.r) / (d * d)) * cos;
            }
            if (p.y < 0.28) occ += Math.pow(1 - p.y / 0.28, 2) * 0.45 * (0.5 - nrm.y * 0.5);
            ao[i] = 1 - Math.min(0.5, occ * 0.6);
        }
        return ao;
    }
    build() {
        const g = new THREE.BufferGeometry();
        g.setAttribute("ao", new THREE.Float32BufferAttribute(this.bakeAO(), 1));
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
        g.setAttribute("slot", new THREE.Float32BufferAttribute(this.slot, 1));
        g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(this.si, 4));
        g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(this.sw, 4));
        g.setIndex(this.n > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
        g.computeBoundingSphere();
        return g;
    }
}

// ---------------------------------------------------------------- dressmaking
// Each placket, facing, collar point and pocket follows the same torso section.
// Rows are [height, left edge, right edge], rising from the bottom of a panel.
function tailor(B, o, spec, cut, female) {
    const coat = !o.dress && cut.len > .12;
    const long = coat && cut.len > .4;
    const depth = female ? .722 : .674;
    const hem = coat ? long ? -.144 : -cut.len : o.dress ? -.036 : -.016;
    const lower = coat ? [[long ? .207 : .215, hem], [.204, Math.min(-.109, hem + .065)], [.193, -.035]]
        : [[female ? .14 : .165, hem]];
    const body = female
        ? [[.124, .04], [.117, .098], [.136, .17], [.158, .245], [.172, .307], [.167, .375], [.172, .404], [.153, .432]]
        : [[.163, .04], [.158, .098], [.173, .17], [.194, .245], [.208, .307], [.22, .375], [.218, .404], [.181, .432]];
    const profile = [...lower, ...body, [.106, .457], [.054, .474], [.03, .48]];
    const weight = y => THREE.MathUtils.clamp((y + .135) / .15, 0, 1);
    const cloth = { blendTo: "hips", weight };
    const front = (x, y) => depth * Math.sqrt(Math.max(0, radiusAt(profile, y) ** 2 - x * x));
    const insert = (slot, rows, lift = .003, mirror = 1) => {
        // Split at the underlying rings so the cloth stays in front even where the chest curves sharply.
        const count = DETAIL === "low" ? 4 : 6;
        const g = new THREE.PlaneGeometry(1, 1, count, rows.length - 1), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const [y, l, r] = rows[rows.length - 1 - Math.floor(i / (count + 1))], f = (i % (count + 1)) / count;
            const x = mirror * THREE.MathUtils.lerp(l, r, mirror < 0 ? 1 - f : f);
            const roll = slot === S.lapel && !o.dress ? .006 : slot === S.shirt ? .0035 : .0015;
            p.setXYZ(i, x, y, front(x, y) + lift + roll * Math.sin(f * Math.PI));
        }
        g.computeVertexNormals();
        B.add(g, "spine", slot, cloth);
    };
    const button = (x, y, slot, size = .008, dz = .004) =>
        B.add(sphere(size, 7, 4), "spine", slot, { ...cloth, x, y, z: front(x, y) + dz, sz: .65 });
    const belt = (y, height, slot) => {
        B.add(lathe([[radiusAt(profile, y) + .005, y], [radiusAt(profile, y + height) + .005, y + height]], 24, 1, depth + .012), "spine", slot, cloth);
    };
    const evening = o.extra === "pearls";
    const tunic = lathe(profile, 24, 1, depth);
    // Ease across the back and small puckers under a cinched waist. The
    // front remains on the pattern so the inset collars fit every size.
    B.add(shaped(tunic, v => {
        const fold = Math.cos(8 * Math.atan2(v.x, v.z)) * Math.exp(-55 * (v.y - .025) ** 2);
        if (v.z < 0) v.z *= 1 + .054 * fold;
        if (Math.abs(v.x) > .144) v.x *= 1 + .018 * fold;
    }), "spine", S.top, cloth);
    B.add(lathe([[.051, .41], [.044, .47], [.037, .51], [.04, .545], [.047, .58]], 16, female ? .91 : 1, 1.03), "spine", S.skin, { z: -.012 });

    const diner = spec.outfitName === "waitress";
    if (diner) {
        for (const side of [-1, 1]) {
            insert(S.white, [[.352, .058, .069], [.375, .052, .08], [.404, .04, .093],
                [.432, .01, .093], [.457, .021, .069], [.474, .03, .049]], .012, side);
            insert(S.white, [[.31, .058, .079], [.375, .077, .099], [.404, .084, .105],
                [.432, .08, .104], [.449, .066, .086]], .012, side);
        }
        insert(S.skin, [[.415, -.002, .002], [.454, -.04, .04], [.475, -.04, .04], [.48, -.032, .032]], .009);
        for (const y of [.369, .398]) button(0, y, S.white, .006);
    } else if (evening) {
        // Sweetheart neckline and a single graduated strand of pearls.
        const neckline = [[.332, -.002, .002], [.375, -.068, .068], [.404, -.088, .088], [.432, -.091, .091],
            [.457, -.072, .072], [.474, -.052, .052], [.48, -.03, .03]];
        insert(S.lapel, neckline, .004);
        insert(S.skin, [[.343, -.001, .001], ...neckline.slice(1).map(([y, a, b]) => [y, a + .009, b - .009])], .009);
        for (let i = -7; i <= 7; i++) {
            const x = i * .009, y = .403 + i * i * .00112;
            button(x, y, S.white, .0064 - Math.abs(i) * .00025, .015);
        }
        // Pendant and twin folded satin bands at the natural waist.
        const setting = { ...cloth, y: .385, z: front(0, .385) + .022, sy: 1.29, sz: .48 };
        B.add(new THREE.OctahedronGeometry(.014), "spine", S.metal, setting);
        B.add(new THREE.OctahedronGeometry(.01), "spine", S.accent, { ...setting, z: setting.z + .004 });
        for (const side of [-1, 1]) {
            insert(S.lapel, [[.11, 0, .008], [.13, 0, .087], [.166, .037, .121], [.19, .106, .13]], .008, side);
            insert(S.metal, [[.114, 0, .008], [.13, .072, .087], [.166, .112, .121]], .012, side);
        }
    } else if (cut?.open || o.coat || cut === CUTS.tee) {
        const tee = cut === CUTS.tee;
        const vest = cut === CUTS.vest;
        const edges = [[.17, -.002, .002], [.245, -.028, .028], [.307, -.047, .047], [.375, -.061, .061],
            [.404, -.066, .066], [.432, -.066, .066], [.457, -.057, .057], [.474, -.045, .045]];
        insert(tee ? S.skin : S.shirt, tee ? [[.365, -.001, .001], ...edges.slice(4)] : edges, .004);
        if (o.extra === "tie") {
            insert(S.accent, [[.184, -.001, .001], [.245, -.022, .022], [.307, -.019, .019], [.375, -.014, .014],
                [.404, -.013, .013], [.432, -.023, .023], [.44, -.019, .019]], .015);
            insert(S.metal, [[.291, -.02, .02], [.298, -.02, .02]], .02);
        }
        if (vest) {
            // The Albert chain falls in an arc from a waistcoat button.
            const path = [];
            for (let i = 0; i <= 8; i++) {
                const t = i / 8, x = -.124 * t, y = .139 - .067 * t - .041 * Math.sin(Math.PI * t);
                path.push(new THREE.Vector3(x, y, front(x, y) + .011));
            }
            insert(S.lapel, [[.05, -.143, -.062], [.072, -.139, -.062]], .006);
            B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 10, .0026, 4, false), "spine", S.metal, cloth);
        }
        for (const side of [-1, 1]) {
            if (tee) {
                insert(S.lapel, [[.052, .047, .099], [.098, .048, .101], [.17, .055, .106], [.245, .063, .117],
                    [.307, .071, .127], [.375, .078, .129], [.404, .073, .119], [.432, .057, .108]], .004, side);
                insert(S.accent, [[.052, .045, .05], [.098, .046, .051], [.17, .053, .058], [.245, .061, .066],
                    [.307, .069, .074], [.375, .076, .081], [.404, .071, .076]], .008, side);
            } else if (cut?.lapels || o.coat) {
                insert(S.lapel, [[.151, 0, .002], [.17, .002, .023], [.245, .024, .076], [.307, .043, .106],
                    [.349, .052, .136], [.36, .055, .099], [.375, .056, .129], [.404, .06, .104],
                    [.432, .055, .081], [.457, .043, .062]], .012, side);
                insert(S.lining, [[.156, 0, .003], [.245, .022, .028], [.307, .041, .047],
                    [.375, .054, .06], [.404, .059, .066], [.432, .054, .061]], .017, side);
            }
            if (tee) insert(S.accent, [[.368, .04, .041], [.404, .025, .061], [.432, .008, .071],
                [.457, .028, .056], [.474, .038, .051]], .014, side);
        }
        if (o.extra === "bowtie") {
            for (const side of [-1, 1]) insert(S.accent, [[.397, .056, .057], [.411, .005, .059], [.425, .004, .059],
                [.44, .056, .057]], .024, side);
            button(0, .418, S.accent, .014, .029);
            for (const y of [.355, .302, .249]) button(0, y, S.shoes, .0045, .011);
        }
        if (cut?.lapels || vest) {
            insert(S.accent, [[.292, -.156, -.104], [.307, -.15, -.108], [.323, -.139, -.136]], .005);
            insert(S.lapel, [[.279, -.161, -.097], [.294, -.161, -.097]], .01);
        }
        if (o.hat === "bellhop" || spec.outfitName === "usher") {
            for (const side of [-1, 1]) {
                for (const y of [-.023, .065, .153, .241]) button(side * .061, y, S.metal, .009);
                insert(S.accent, [[-.05, .081, .087], [.098, .081, .087], [.17, .081, .087], [.245, .081, .087], [.3, .081, .087]], .007, side);
            }
        } else {
            for (const y of (tee ? [.127, .193, .258, .321] : vest ? [.014, .076, .139] : [.013, .112])) button(0, y, tee ? S.shirt : S.metal, tee ? .005 : .0075);
        }
    } else {
        for (const y of [.06, .16, .26, .36]) button(0, y, S.metal);
    }

    if (!evening && !diner) {
        const polo = cut === CUTS.tee;
        // Roll the collar up the neck. Stop the closed band at the folded points.
        if (!polo) B.add(lathe([[.072, .45], [.059, .469], [.051, .491], [.045, .491]],
            20, 1, 1.09), "spine", S.shirt, { z: -.008 });
        if (cut?.lapels || cut === CUTS.vest || o.coat) {
            const line = [[.369, .041, .042], [.404, .018, .068], [.43, .006, .077],
                [.457, .023, .063], [.474, .035, .055]];
            for (const side of [-1, 1]) {
                insert(S.piping, line.slice(0, 4), .012, side);
                insert(S.shirt, line.map(([y, l, r]) => [y + .004, l, Math.max(l, r - .003)]), .021, side);
            }
        }
        if (cut?.lapels && cut.len >= .15 && !cut.belt) {
            for (const side of [-1, 1]) {
                insert(S.lining, [[-.03, .074, .162], [-.002, .07, .16]], .008, side);
                insert(S.lapel, [[-.024, .074, .162], [.004, .07, .16]], .012, side);
            }
        }
    }
    if (!diner && (cut?.belt || o.dress || cut?.sleeves)) {
        const y = o.dress ? .052 : -.016;
        belt(y, .036, o.dress ? S.lapel : S.shoes);
        insert(S.metal, [[y + .002, -.026, .026], [y + .034, -.026, .026]], .011);
        insert(o.dress ? S.accent : S.shoes, [[y + .008, -.02, .02], [y + .028, -.02, .02]], .015);
    }
    if (o.extra === "badge") {
        insert(S.metal, [[.273, -.119, -.117], [.3, -.146, -.09], [.337, -.146, -.09], [.345, -.127, -.109]], .007);
        button(-.118, .316, S.top, .016, .011);
        button(-.118, .316, S.metal, .011, .018);
        for (const side of [-1, 1]) {
            insert(S.lapel, [[.235, .071, .168], [.259, .071, .168]], .006, side);
            button(side * .119, .248, S.metal, .0065, .012);
        }
    }
    if (o.extra === "apron") {
        insert(S.white, [[diner ? -.036 : -.074, -.104, .104], [.04, -.108, .108], [.098, -.096, .096], [.17, -.085, .085],
            [.245, -.082, .082], [.307, -.075, .075], [.351, -.066, .066]], .012);
        if (diner) {
            insert(S.top, [[.326, -.071, .071], [.334, -.07, .07]], .018);
            // An order pencil tucked into the piped apron pocket.
            insert(S.metal, [[.14, -.044, -.034], [.205, -.049, -.039]], .015);
            insert(S.top, [[.149, -.058, .058], [.157, -.058, .058]], .02);
            insert(S.white, [[.072, -.044, .044], [.095, -.058, .058], [.15, -.058, .058]], .019);
            for (const x of [-.058, .058]) button(x, .34, S.metal, .006, .019);
            belt(.025, .059, S.white);
        } else belt(.047, .036, S.accent);
    }
    if (spec.scarf !== false && (o.hat === "fedora" || spec.outfitName === "lady" || spec.outfitName === "lounge")) {
        B.add(new THREE.TorusGeometry(.054, .016, 6, 16), "spine", S.accent, { y: .478, rx: Math.PI / 2 - .17 });
        if (o.extra !== "tie") {
            insert(S.accent, [[.226, .11, .115], [.245, .062, .116], [.307, .045, .104], [.375, .036, .093],
                [.404, .032, .084], [.432, .028, .075], [.457, .015, .064], [.474, .007, .052]], .03);
        }
    }
}

// Keep an inner facing on the lower pleats so seated poses show the lining.
function skirt(B, o) {
    const hem = o.gown ? -.855 : -.568;
    const width = o.gown ? .315 : .292;
    const profile = [[width - .009, hem], [width, hem + .01], [width - .005, hem + .035], [.248, hem * .67],
        [.206, -.159], [.174, -.042], [.151, .066], [.128, .156]];
    const pleat = v => {
        const angle = Math.atan2(v.z, v.x);
        const flare = Math.max(0, -v.y / -hem);
        v.x *= 1 + flare * .072 * Math.cos(angle * 10);
        v.z *= .843 + flare * .095 * Math.cos(angle * 10);
        v.y += flare * .008 * Math.sin(10 * angle);
    };
    const skirtCloth = { blendTo: "hips", weight: y => THREE.MathUtils.clamp((.065 - y) * 4.6, 0, 1) };
    const fabric = shaped(lathe(profile, 40), pleat);
    // Dark inset underside keeps the dress opaque from a seated viewpoint.
    B.add(shaped(lathe([[0, -.31], [.21, -.31], [.2, -.285]], 40), pleat), "skirt", S.lining, skirtCloth);
    B.add(inside(shaped(lathe(profile.slice(0, 6), 40), pleat)), "skirt", S.lining, skirtCloth);
    B.add(fabric, "skirt", S.bottom, skirtCloth);
    B.add(shaped(lathe(profile.slice(1, 3), 40), pleat), "skirt", S.lapel, { ...skirtCloth, sx: 1.009, sz: 1.009 });
    if (o.extra === "apron") {
        // Both the skirt and bib follow the same pleated silhouette through a step.
        const panel = (rows, slot, offset) => {
            const g = new THREE.LatheGeometry(rows.map(y => new THREE.Vector2(radiusAt(profile, y) + offset, y)), 16, -.84, 1.68);
            B.add(shaped(g, pleat), "skirt", slot, { ...skirtCloth, sz: 1.05 });
        };
        panel([-.341, -.315, -.159, -.042, .066, .136, .156], S.white, .018);
        panel([-.326, -.317], S.top, .023);
        panel([-.308, -.303], S.top, .023);
    }
}

// Each trouser leg opens into half of one waistband. Above the fork the two
// centre edges share bind positions and weights, including through a deep step.
function trousers(side) {
    const rings = [
        // y, half width, depth, transition from circular leg to waist
        [.181, .158, .107, 1], [.112, .174, .111, 1], [.053, .181, .114, 1],
        [.005, .183, .114, 1], [-.038, .18, .109, 1], [-.072, .171, .096, 1],
        [-.097, .086, .094, 0], [-.165, .082, .091, 0], [-.256, .074, .084, 0],
        [-.353, .065, .075, 0], [-.397, .064, .075, 0], [-.42, .048, .055, 0],
    ];
    const g = new THREE.PlaneGeometry(1, 1, 16, rings.length - 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const [y, r, depth, waist] = rings[Math.floor(i / 17)];
        const u = side === "r" ? (i % 17) / 16 : 1 - (i % 17) / 16;
        const a = waist ? Math.PI * u : Math.PI * (u * 2 - .5);
        const x = r * Math.sin(a) - (waist ? .09 : 0);
        const press = waist ? 0 : .009 * Math.abs(Math.cos(a)) ** 18;
        p.setXYZ(i, side === "r" ? x : -x, y, Math.cos(a) * (depth + press));
    }
    g.computeVertexNormals();
    return g;
}

// Last sections are [height, half width, heel, toe]. The leather and welt
// meet all the way around each shoe, including at the raised toe.
function oxford(B, foot, side) {
    const segments = DETAIL === "low" ? 10 : 14;
    const leather = [
        [-.064, .058, -.078, .185], [-.049, .059, -.077, .184],
        [-.034, .058, -.074, .169], [-.022, .055, -.071, .123],
        [.011, .05, -.064, .072], [.027, .041, -.053, .044],
    ];
    const section = (rows, slot) => {
        const g = new THREE.PlaneGeometry(1, 1, segments, rows.length - 1), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const [y, r, back, front] = rows[rows.length - 1 - Math.floor(i / (segments + 1))];
            const a = i % (segments + 1) * Math.PI * 2 / segments;
            const t = (1 + Math.cos(a)) * .5;
            const z = THREE.MathUtils.lerp(back, front, t);
            const x = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .67 * r * (.87 + .15 * t);
            p.setXYZ(i, x - side * .007 * t ** 3, y + .008 * t ** 5, z);
        }
        g.computeVertexNormals();
        B.add(g, foot, slot);
    };
    section(leather, S.shoes);
    section([[-.08, 0, .052, .052], [-.08, .058, -.078, .185], [-.068, .061, -.08, .187], leather[0]], S.pupil);
}

function legs(B, o, female) {
    const long = CUTS[o.cut]?.len > .4;
    if (long) {
        const profile = [[.234, -CUTS[o.cut].len + .12], [.222, -.308], [.207, -.091], [.196, .026], [.181, .091]];
        const drape = { weight: y => THREE.MathUtils.clamp((.005 - y) * 5, 0, 1), blendTo: "hips" };
        B.add(lathe(profile, 24, 1, .745), "skirt", S.top, drape);
        B.add(inside(lathe(profile, 24, 1, .745)), "skirt", S.lining, drape);
        const seam = new THREE.PlaneGeometry(.008, 1, 1, profile.length - 1);
        const p = seam.attributes.position;
        for (let i = 0; i < p.count; i++) {
            const [r, y] = profile[profile.length - 1 - Math.floor(i / 2)];
            p.setXYZ(i, p.getX(i), y, .745 * r + .002);
        }
        seam.computeVertexNormals();
        B.add(seam, "skirt", S.lining, drape);
        for (const [r, y] of profile.slice(1, 3)) B.add(sphere(.008, 7, 4), "skirt", S.metal,
            { ...drape, y, z: r * .745 + .004, sz: .65 });
    }
    if (o.dress) skirt(B, o);
    const shin = o.dress
        ? [[.025, .031], [.046, .004], [.05, -.08], [.045, -.159], [.031, -.29], [.025, -.381], [.029, -.44]]
        : [[.022, .034], [.057, .02], [.064, .0], [.065, -.087], [.062, -.213], [.06, -.346], [.062, -.392], [.06, -.406]];
    for (const side of ["l", "r"]) {
        const hip = side + "Thigh", knee = side + "Shin", ankle = side + "Foot";
        if (!o.dress && !long) B.add(trousers(side), hip, S.bottom, {
            weight: y => THREE.MathUtils.clamp((-.071 - y) * 9.8, 0, 1), blendTo: "hips",
        });
        if (long || o.dress) B.add(lathe([[.048, -.227], [.055, -.304], [.049, -.4]], 12), hip, o.dress ? S.skin : S.bottom);
        B.add(sphere(o.dress ? .046 : .063, 9, 5), knee, o.dress ? S.skin : S.bottom);
        const calf = lathe(shin, 14, 1, o.dress ? 1 : 1.18);
        if (!o.dress) shaped(calf, v => {
            const fold = Math.exp(-((v.y + .06) ** 2) * 130) * Math.sin(51 * v.y + v.x * 19);
            v.z *= 1 + .11 * fold + .115 * Math.exp(-((v.x / .012) ** 2));
        });
        B.add(calf, knee, o.dress ? S.skin : S.bottom, { blend: .065, blendTo: hip });
        if (o.dress && female) {
            B.add(shaped(roundBox(.082, .06, .208, .022, 3), v => {
                if (v.z > .03) v.x *= 1 - (v.z - .03) * 2;
                v.y -= .26 * v.z;
            }), ankle, S.shoes, { z: .033, y: -.026 });
            B.add(new THREE.CylinderGeometry(.018, .011, .047, 8), ankle, S.shoes, { y: -.057, z: -.047 });
        } else {
            B.add(lathe([[.063, -.366], [.064, -.375], [.064, -.411], [.05, -.414]], 14, 1, 1.18), knee, S.bottom);
            oxford(B, ankle, side === "l" ? -1 : 1);
        }
    }
}

function sleeves(B, o, cut, female) {
    const bare = o.dress && !o.coat;
    const short = bare || cut?.sleeves === "short";
    const slot = cut?.sleeves === "shirt" ? S.shirt : S.top;
    const width = short ? female ? .88 : 1 : female ? .95 : 1.11;
    const arm = [[0, .051], [.037, .046], [.057, .027], [.063, -.01], [.059, -.074], [.053, -.158], [.043, -.24], [.0385, -.276], [.031, -.297], [0, -.313]];
    const forearm = [[0, .024], [.028, .019], [.0385, 0], [.045, -.048], [.041, -.124], [.034, -.207], [.032, -.243], [.028, -.258], [.021, -.266], [0, -.27]];
    for (const s of ["l", "r"]) {
        const upper = s + "Upper", fore = s + "Fore", hand = s + "Hand", side = s === "l" ? -1 : 1;
        const sleeve = shaped(lathe(arm, 14, width, width * 1.14), v => {
            if (short && v.y > (bare ? -.052 : -.133)) { v.x *= .8; v.z *= .8; }
            if (v.y > -.08) v.x -= side * (.08 + v.y) * (female ? .35 : .19);
            if (!short) {
                v.y -= .18 * Math.max(0, side * v.x);
                v.z *= 1 + .061 * Math.cos(47 * v.y + 24 * v.x);
            }
        });
        B.add(sleeve, upper, short ? S.skin : slot, { blend: .082, blendTo: s + "Clav" });
        if (short) {
            const cuff = bare ? -.052 : -.133;
            B.add(shaped(lathe([[0, .058], [.042, .051], [.064, .027], [.069, -.025], [.063, cuff], [.044, cuff]], 14, width, width * 1.14),
                v => { if (v.y > -.08) v.x -= side * (.08 + v.y) * (female ? .3 : .17); }),
                upper, S.top, { blend: .082, blendTo: s + "Clav" });
            B.add(shaped(lathe([[.063, cuff - .004], [.068, cuff], [.069, cuff + .013]], 14, width, width * 1.14),
                v => { if (v.y > -.08) v.x -= side * (.08 + v.y) * (female ? .3 : .17); }),
                upper, o.extra === "apron" ? S.white : bare ? S.lapel : S.accent, { blend: .082, blendTo: s + "Clav" });
        }
        const lower = lathe(forearm, 14, width, width * 1.14);
        if (!short) shaped(lower, v => {
            const fold = Math.sin(57 * v.y + 23 * v.x) * Math.exp(-((v.y + .08) ** 2) * 110);
            v.x *= 1.056 + .112 * fold;
            v.z *= 1.056 + .089 * fold;
        });
        B.add(lower, fore, short ? S.skin : slot, { blend: .065, blendTo: upper });
        // Rolled elbow and wrist surfaces remain closed when sharply flexed.
        B.add(sphere(.0445 * width, 10, 6), fore, short ? S.skin : slot);
        B.add(sphere(.028 * width, 8, 5), hand, S.skin);
        if (!short) {
            B.add(lathe([[.041, -.224], [.039, -.25], [.032, -.253], [.019, -.253]], 14, width, width * 1.14), fore, S.shirt);
            if (o.hat === "cop" || o.hat === "bellhop") {
                for (const y of [-.218, -.194]) B.add(lathe([[.042, y], [.043, y + .011]], 14, width, width * 1.14), fore, S.metal);
            }
            B.add(sphere(.006, 6, 4), fore, S.metal, { x: side * .037 * width, y: -.239, z: .01 });
        }
        if (s === "r" && o.extra === "pearls") {
            // A sliding pair of narrow bangles.
            for (const y of [-.235, -.221]) {
                B.add(new THREE.TorusGeometry(.04, .003, 5, 15), fore, S.metal,
                    { y, rx: Math.PI / 2 + (y + .226) * 8, sx: width, sy: width * 1.12 });
            }
        } else if (s === "l" && o.extra === "headphones") {
            B.add(lathe([[.036, -.205], [.035, -.229]], 14, 1.05, 1.19), fore, S.shoes);
            B.add(new THREE.CylinderGeometry(.019, .019, .008, 12), fore, S.metal,
                { x: -.037, y: -.217, rz: Math.PI / 2 });
            B.add(new THREE.CylinderGeometry(.015, .015, .002, 12), fore, S.white,
                { x: -.042, y: -.217, rz: Math.PI / 2 });
            B.add(new THREE.BoxGeometry(.002, .013, .002), fore, S.shoes, { x: -.0435, y: -.222, rx: .39 });
        }
        // Turn the palm inward and curl each fingertip more than the preceding
        // knuckle. The thumb crosses the palm, leaving the index finger free.
        B.add(lathe([[0, .017], [.026, .014], [.032, -.025], [.035, -.06], [.029, -.077], [.014, -.088], [0, -.089]],
            10, width * .72, width * 1.19), hand, S.skin);
        for (let i = 0; i < 4; i++) {
            const len = [.047, .058, .065, .061][i];
            const finger = shaped(lathe([[0, .005], [.0097, 0], [.0101, -.018],
                [.0087, -len * .66], [.008, -len], [.0057, -len - .005], [0, -len - .008]], 6), v => {
                const curl = Math.max(0, -v.y / len);
                v.x -= side * (.007 + .016 * curl * curl) * (1.2 - .15 * i);
                v.z += (i - 1.5) * (.017 + .0025 * curl);
            });
            B.add(finger, hand, S.skin, { y: -.066, s: width });
        }
        B.add(capsule(.0115, .038, 6), hand, S.skin, { x: -side * .016, y: -.044, z: .035, rz: -side * .56, rx: -.34 });
    }
}

function hatParts(hat) {
    const p = [];
    if (hat === "fedora") {
        // The underside rolls inward to meet the temples. Leaving this annulus
        // open showed daylight between the hair and the brim from below.
        const brim = shaped(lathe([[.058, -.008], [.085, -.008], [.104, 0], [.144, .001], [.157, .009], [.158, .015], [.144, .008], [.099, .009]], 26), (v) => {
            if (v.z > 0.08) v.y -= (v.z - 0.08) * 0.32;   // snap brim dips at the front
            if (v.z < -0.08) v.y += (-v.z - 0.08) * 0.18;
        });
        const crown = shaped(lathe([[0.106, 0], [0.11, 0.05], [0.104, 0.1], [0.075, 0.122], [0.02, 0.118], [0, 0.11]], 22), (v) => {
            if (v.y > 0.095 && Math.abs(v.x) < 0.035) v.y -= 0.018 * (1 - Math.abs(v.x) / 0.035); // centre crease
            if (v.z > 0.04 && v.y > 0.06) v.x *= 0.86;                                               // front pinch
        });
        const fit = { y: .067, rx: .022, rz: -.041, sx: .94 };
        p.push([brim, S.hat, fit], [crown, S.hat, fit]);
        p.push([lathe([[.109, .008], [.111, .034]], 22), S.accent, fit]);
        p.push([lathe([[.111, .031], [.112, .034]], 22), S.lining, fit]);
        p.push([new THREE.OctahedronGeometry(.013), S.metal, { x: -.081, y: .092, z: .069, ry: -.84, sz: .46 }]);
        p.push([sphere(.01, 7, 5), S.accent, { x: -.092, y: .11, z: .057, sy: 3.2, sz: .58, ry: -.84, rz: .52 }]);
    } else if (hat === "cop") {
        p.push([lathe([[0, 0], [0.11, 0], [0.114, 0.045], [0.135, 0.085], [0.135, 0.098], [0, 0.098]], 22), S.top, { y: 0.07, rx: -0.05 }]);
        p.push([new THREE.CylinderGeometry(0.12, 0.12, 0.008, 18, 1, false, -Math.PI / 2, Math.PI), S.shoes, { y: 0.075, z: 0.02, rx: 0.25 }]);
        p.push([lathe([[0.112, 0], [0.114, 0.022]], 20), S.accent, { y: 0.08, rx: -0.05 }]);
        p.push([sphere(0.016, 8, 6), S.metal, { y: 0.135, z: 0.115, sz: 0.4 }]);
    } else if (hat === "cabbie" || hat === "newsboy") {
        p.push([sphere(0.117, 18, 12), S.hat, { y: .091, z: .014, sy: .465, sz: 1.12, rx: .115 }]);
        p.push([new THREE.CylinderGeometry(0.084, 0.084, 0.009, 16, 1, false, -Math.PI / 2, Math.PI), S.hat, { y: .059, z: .081, rx: .16 }]);
        p.push([lathe([[.101, .044], [.108, .061]], 20, 1, 1.09), S.lining, { rx: .091 }]);
        p.push([sphere(.012, 8, 4), S.lapel, { y: .149, sy: .43 }]);
    } else if (hat === "bellhop") {
        const tilt = { y: .089, rz: -.094 };
        p.push([lathe([[0, 0], [.093, 0], [.095, .088], [.088, .094], [0, .094]], 20), S.top, tilt]);
        for (const y of [.004, .077]) p.push([lathe([[.096, y], [.096, y + .008]], 20), S.metal, tilt]);
        p.push([new THREE.OctahedronGeometry(.019), S.metal, { y: .133, z: .096, sy: 1.31, sz: .31 }]);
    } else if (hat === "cloche") {
        p.push([lathe([[0.135, -0.02], [0.125, 0.02], [0.118, 0.06], [0.1, 0.1], [0.05, 0.125], [0, 0.13]], 22), S.hat, { y: 0.03 }]);
    }
    return p;
}

// ---------------------------------------------------------------- build one silhouette
const GEO_CACHE = new Map();

function silhouetteKey(o, spec, female) {
    return [DETAIL, spec.outfitName, female ? "f" : "m", spec.hairStyle, o.hat, o.extra, spec.scarf !== false && (o.hat === "fedora" || spec.outfitName === "lady" || spec.outfitName === "lounge"),
        spec.mouth !== false, spec.glasses ? 1 : 0, spec.moustache ? 1 : 0].join("|");
}

function buildGeometry(o, spec, female) {
    const key = silhouetteKey(o, spec, female);
    if (GEO_CACHE.has(key)) return GEO_CACHE.get(key);
    const bones = rig();
    bones.hips.updateMatrixWorld(true);
    const B = new Builder(bones);
    const cut = o.dress ? null : CUTS[o.cut || "suit"];
    tailor(B, o, spec, cut, female);
    legs(B, o, female);
    sleeves(B, o, cut, female);
    addPortrait(B, S, spec, o, female, DETAIL === "low");
    for (const [g, slot, opt] of hatParts(o.hat)) B.add(g, "head", slot, opt);
    const geometry = B.build();
    GEO_CACHE.set(key, geometry);
    return geometry;
}

// ---------------------------------------------------------------- palette material (one program for everyone)
// Designs in the unposed model's coordinates follow the fabric as the actor moves.
const WEAVE = { salesman: 1, lounge: 1, clerk: 1, bartender: 1, vendor: 2, cabbie: 2,
    pedestrian: 2, newsboy: 2, lady: 2, singer: 3, socialite: 4, host: 4, dj: 5, raver: 5,
    waitress: 6, barber: 7, bellhop: 8, usher: 8 };
function paletteMaterial(colors, glow, weave, features) {
    const palette = colors.map((c, i) => new THREE.Vector4(c.r, c.g, c.b, ROUGH[i]));
    const physical = DETAIL !== "low";
    const m = physical
        ? new THREE.MeshPhysicalMaterial({ roughness: 0.6, metalness: 0.0, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xffffff) })
        : new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.0 });
    m.userData.palette = palette;
    m.userData.glow = { value: glow };
    // XY carries the gaze in mm, Z is the jaw's opening for the inside of the mouth.
    m.userData.gaze = { value: new THREE.Vector3() };
    const cloth = CLOTH.map((k) => `si == ${k}`).join(" || ");
    m.onBeforeCompile = (shader) => {
        shader.uniforms.palette = { value: palette };
        shader.uniforms.glow = m.userData.glow;
        shader.uniforms.gaze = m.userData.gaze;
        shader.uniforms.features = { value: features };
        shader.uniforms.weave = { value: weave };
        shader.vertexShader = shader.vertexShader
            .replace("#include <common>", "#include <common>\nattribute float slot;\nattribute float ao;\nvarying float vSlot;\nvarying float vAo;\nvarying vec3 vObj;")
            .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSlot = slot;\nvAo = ao;\nvObj = position;");
        shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", `#include <common>
uniform vec4 palette[${SLOTS}];
uniform float glow;
uniform vec3 gaze;
uniform vec3 features; // palette seed, cosmetics, beard shadow
uniform int weave;
varying float vSlot;
varying float vAo;
varying vec3 vObj;
float portraitSquare(float x) { return x * x; }
// Fade stitches before their repeat distance falls below a pixel.
float stitch(float u, float w, float aa) {
    float d = abs(fract(u + .5) - .5);
    return (1.0 - smoothstep(w - aa, w + aa + .001, d)) * (1.0 - smoothstep(.23, .6, aa));
}
// Four-point starburst embroidery, centred on an individual motif.
float star(vec2 p, float aa) {
    vec2 f = abs(p);
    float d = f.x + f.y + 5.5 * f.x * f.y;
    return (1.0 - smoothstep(.34 - aa, .34 + aa, d)) * (1.0 - smoothstep(.18, .5, aa));
}
float pnoise(vec3 p) {
    ${physical ? `
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float n = dot(i, vec3(1.0, 57.0, 113.0));
    vec4 a = fract(sin(vec4(n, n + 1.0, n + 57.0, n + 58.0)) * 43758.5453);
    vec4 b = fract(sin(vec4(n + 113.0, n + 114.0, n + 170.0, n + 171.0)) * 43758.5453);
    vec4 c = mix(a, b, f.z);
    vec2 d = mix(c.xy, c.zw, f.y);
    return mix(d.x, d.y, f.x);` : "return .5;"}
}`)
            .replace("vec4 diffuseColor = vec4( diffuse, opacity );", `int si = int(vSlot + 0.5);
vec4 pc = palette[si];
vec3 base = pc.rgb;
float glint = 0.0;
vec3 footprint = fwidth(vObj);
if (si == ${S.eye}) {
    // The bind coordinates contract with each lid, keeping the limbal ring
    // clipped to the almond-shaped opening. Units here and for gaze are mm.
    vec2 eye = 1000.0 * (vObj.xy - vec2(sign(vObj.x) * .034, 1.687));
    vec2 p = eye - gaze.xy;
    float r = length(p);
    float edge = clamp(360.0 * max(footprint.x, footprint.y), .21, 2.2);
    float shadow = 1.0 - smoothstep(-.5, 6.7, eye.y + .015 * eye.x * eye.x) * .61;
    base *= vec3(.92, .87, .86) * (1.0 - .53 * smoothstep(7.0, 17.0, abs(eye.x)));
    vec3 iris = palette[${S.iris}].rgb * (1.37 - .15 * p.y) + vec3(.014, .011, .008);
    iris *= 1.0 - .9 * smoothstep(5.2, 7.0, r);
    iris = mix(vec3(.001, .001, .002), iris, smoothstep(3.8 - edge, 3.8 + edge, r));
    base = mix(base, iris, 1.0 - smoothstep(7.25 - edge, 7.25 + edge, r)) * shadow;
    glint = 1.0 - smoothstep(1.25 - edge, 1.37 + edge, length(p - vec2(-2.5, 2.3)))
          + (1.0 - smoothstep(.23, .98 + edge, length(p - vec2(2.9, -2.45)))) * .47;
} else if (si == ${S.inner}) {
    // The upper edge of the aperture catches light from the teeth during speech.
    float x = vObj.x * 1000.0;
    float top = smoothstep(-57.9, -56.6, vObj.y * 1000.0 - .009 * x * x - .048 * x);
    float open = smoothstep(.13, .63, gaze.z);
    base = mix(base, vec3(.72, .62, .5), top * open * (1.0 - smoothstep(9.0, 20.0, abs(x))));
} else if (si == ${S.skin}) {
    // Flushed cheeks, nose and ears; a faint shadow under the eyes; pores and freckle-scale variation.
    vec3 h = vObj - vec3(0.0, 1.67, 0.0); // the head joint in bind pose: hips 0.95 + spine 0.12 + head 0.6
    float cheeks = exp(-portraitSquare((abs(h.x) - 0.043) / 0.022) - portraitSquare((h.y + 0.02) / 0.026)) * smoothstep(.024, .062, h.z);
    float nose = exp(-dot(h - vec3(0.0, -0.032, 0.095), h - vec3(0.0, -0.032, 0.095)) / 0.0004);
    float ears = exp(-portraitSquare((abs(h.x) - 0.085) / 0.012) - portraitSquare(h.y / 0.035));
    float under = exp(-portraitSquare((abs(h.x) - 0.031) / 0.014) - portraitSquare((h.y - 0.002) / 0.007)) * smoothstep(.041, .076, h.z);
    base *= vec3(1.0) + vec3(.16, -.32, -.26) * clamp(cheeks * (.38 + .35 * features.y) + nose * .48 + ears * .63, 0.0, .91);
    float socket = exp(-portraitSquare((abs(h.x) - .035) / .022) - portraitSquare((h.y - .024) / .012)) * smoothstep(.04, .067, h.z);
    float chin = exp(-portraitSquare(h.y / .056 + 2.2)) * step(-.06, h.z);
    base *= vec3(1.0) - under * .19 - socket * vec3(.34, .47, .39) - chin * .38;
    if (h.y > -.112 && h.y < .08 && h.z > -.025) {
        float beard = smoothstep(.045, .064, -h.y + .35 * abs(h.x)) * smoothstep(-.112, -.093, h.y);
        float grain = pnoise(vObj * 548.0);
        base *= 1.0 - features.z * vec3(.51, .37, .27) * beard * (.56 + grain);
        float freckles = smoothstep(.8, .88, grain) * cheeks * smoothstep(.76, .96, features.x);
        base *= 1.0 - .27 * freckles;
    }
    base *= .963 + .074 * pnoise(vObj * 180.0);
} else if (${cloth}) {
    base *= 0.91 + 0.18 * pnoise(vObj * 9.0 + float(si) * 3.1);
    float aa = max(.00001, max(footprint.x + .34 * footprint.z, footprint.y));
    float warp = vObj.x + .34 * vObj.z;
    if (si == ${S.top} || si == ${S.bottom}) {
        if (weave == 1) {
            float line = stitch(warp * 42.0, .039, 23.0 * aa);
            base = mix(base, vec3(.66, .63, .59), .073 * line);
        } else if (weave == 2) {
            // Broad windowpane wool, two narrow overchecks.
            vec2 check = vec2(warp, vObj.y) * 9.7;
            float band = stitch(check.x, .173, 6.0 * aa) + stitch(check.y, .173, 6.0 * aa);
            float thread = stitch(check.x + .5, .022, 6.0 * aa) + stitch(check.y + .5, .022, 6.0 * aa);
            float highlight = stitch(check.x - .175, .019, 6.0 * aa) + stitch(check.y - .175, .019, 6.0 * aa);
            base = mix(base * (1.0 - .29 * band), palette[${S.accent}].rgb, .129 * thread);
            base += vec3(.028, .022, .016) * highlight;
        } else if (weave == 3 || weave == 4) {
            // Register the beadwork to the pleats, including around the back.
            float x = atan(vObj.x, vObj.z) * (10.0 / PI);
            float y = vObj.y;
            if (weave == 3) {
                // A beaded sunburst border and scallops over a garnet ombré.
                float scallop = y - .037 * cos(2.0 * PI * x);
                float hem = 1.0 - smoothstep(.155, .278, scallop);
                float piping = stitch((scallop - .17) * 3.0, .012, 3.0 * aa) +
                    stitch((scallop - .189) * 3.0, .006, 3.0 * aa);
                float starlet = star(vec2(fract(x) - .5, (scallop - .244) * 5.1), aa * 11.0);
                float fan = stitch(5.0 * x + .55 * sin(scallop * 14.0), .043, aa * 32.0);
                float diamond = star(fract(vec2(x + .5, y * 7.0)) - .5, aa * 13.0);
                base *= mix(vec3(.42, .44, .67), vec3(1.1, 1.0, 1.0), smoothstep(.02, .97, y));
                float bead = .72 * starlet + .63 * piping * hem + .4 * fan * hem
                    + (.22 * diamond + .098 * stitch(scallop * 7.0, .031, aa * 9.0))
                    * (1.0 - smoothstep(1.33, 1.46, y));
                base = mix(base, palette[${S.metal}].rgb, min(bead, .96));
                pc.a = mix(.52, .29, min(bead, .96));
            } else {
                float diamond = stitch(x + y * 9.0, .032, 13.0 * aa) + stitch(x - y * 9.0, .032, 13.0 * aa);
                float foil = star(fract(vec2(x + .5, y * 9.0 + .5)) - .5, aa * 12.0);
                base = mix(base * (1.0 + .44 * diamond), palette[${S.metal}].rgb, .45 * foil);
            }
        } else if (weave == 6 && si == ${S.bottom}) {
            vec2 dotUV = vec2(atan(vObj.x, vObj.z) * (19.0 / PI), vObj.y * 19.0);
            dotUV.x += .5 * mod(floor(dotUV.y), 2.0);
            float dotR = length(fract(dotUV) - .5);
            float ink = (1.0 - smoothstep(.117 - 12.0 * aa, .117 + 12.0 * aa, dotR)) * (1.0 - smoothstep(.009, .024, aa));
            base = mix(base, vec3(.94, .89, .77), ink * .8);
        } else if (weave == 7 && si == ${S.top} && vObj.y < 1.07) {
            float trim = 1.0 - smoothstep(.002, .007, abs(vObj.y - .934));
            base = mix(base, palette[${S.accent}].rgb, trim);
        }
    } else if (si == ${S.accent} && (weave == 1 || weave == 2) && vObj.y < 1.53) {
        float diagonal = (vObj.y + vObj.x * .61) * 19.0;
        float pin = stitch(diagonal, .06, 12.0 * aa) + stitch(diagonal + .18, .026, 12.0 * aa);
        base = mix(base, vec3(.95, .85, .64), .43 * pin);
    } else if (weave == 5 && si == ${S.lapel}) {
        float lane = abs(vObj.x) - .082 - .1 * (vObj.y - 1.237);
        float flare = star(vec2(lane * 21.0, fract(vObj.y * 11.0) - .5), aa * 18.0);
        float stripe = stitch((lane + .024) * 21.0, .053, 11.0 * aa);
        base = mix(base, palette[${S.accent}].rgb, .125 + .65 * stripe + .75 * flare);
    } else if (weave == 8 && si == ${S.lapel}) {
        base = mix(base, palette[${S.metal}].rgb, .21);
    }
} else if (si == ${S.hair} || si == ${S.wave} || si == ${S.brow}) {
    float comb = vObj.y - .24 * vObj.x + .49 * vObj.z + 3.2 * vObj.x * vObj.x;
    vec3 strand = vec3(vObj.x * 28.0, comb * 570.0, vObj.z * 28.0);
    float fine = stitch(comb * 160.0, .23, 96.0 * (footprint.x + footprint.y + footprint.z));
    base *= (.63 + .81 * pnoise(strand) + .35 * fine) * mix(.68, 1.32, smoothstep(1.63, 1.81, vObj.y));
}
vec4 diffuseColor = vec4( base * mix(1.0, vAo, 0.8), opacity );`)
            .replace("#include <roughnessmap_fragment>", "float roughnessFactor = pc.a;")
            .replace("#include <metalnessmap_fragment>", `float metalnessFactor = si == ${S.metal} ? 0.85 : 0.0;`)
            .replace("vec3 totalEmissiveRadiance = emissive;", `vec3 totalEmissiveRadiance = emissive + (si == ${S.accent} ? pc.rgb * glow : vec3(0.0));
// Light scatters under skin: a little warmth survives in shadow.
if (si == ${S.skin} || si == ${S.lips}) totalEmissiveRadiance += base * vec3(.15, .098, .082) * vAo;
if (si == ${S.metal}) totalEmissiveRadiance += base * .09;
if (si == ${S.eye}) totalEmissiveRadiance += base * .13 + vec3(1.5, 1.41, 1.25) * glint;`);
        if (physical) shader.fragmentShader = shader.fragmentShader.replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>
#ifdef USE_SHEEN
material.sheenColor = (${cloth}) ? mix(base, vec3(1.0), 0.10) * 0.46 : vec3(0.0);
material.sheenRoughness = 0.5;
#endif`);
    };
    m.customProgramCacheKey = () => (physical ? "vc9k-person-p" : "vc9k-person");
    return m;
}

export function nameSprite(label, hex) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const g = c.getContext("2d");
    // A stepped brass marquee, cut to fit the name. Leave enough padding
    // around the lettering for its mip levels to stay legible across a room.
    g.translate(256, 64);
    g.font = "700 45px Georgia, serif";
    const w = THREE.MathUtils.clamp(g.measureText(label).width * .5 + 57, 118, 248);
    g.beginPath();
    g.moveTo(-w + 18, -39);
    for (const [x, y] of [[w - 18, -39], [w - 18, -30], [w - 8, -30], [w - 8, -19],
        [w, -19], [w, 19], [w - 8, 19], [w - 8, 30], [w - 18, 30], [w - 18, 39],
        [-w + 18, 39], [-w + 18, 30], [-w + 8, 30], [-w + 8, 19], [-w, 19],
        [-w, -19], [-w + 8, -19], [-w + 8, -30], [-w + 18, -30]]) g.lineTo(x, y);
    g.closePath();
    const enamel = g.createLinearGradient(0, -39, 0, 39);
    enamel.addColorStop(0, "rgba(38,42,47,.9)");
    enamel.addColorStop(1, "rgba(8,9,16,.88)");
    g.fillStyle = enamel;
    g.fill();
    g.strokeStyle = "#e1bb77";
    g.lineWidth = 2.4;
    g.stroke();
    g.fillStyle = hex;
    for (const side of [-1, 1]) {
        const x = (w - 28) * side;
        g.beginPath();
        g.moveTo(x, -11);
        g.lineTo(x + 6, 0);
        g.lineTo(x, 11);
        g.lineTo(x - 6, 0);
        g.fill();
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = hex;
    g.shadowBlur = 4;
    g.fillText(label, 0, 2, w * 2 - 94);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    spr.scale.set(1.35, 0.34, 1);
    spr.position.y = 2.015;
    return spr;
}

const MATS = new Map();
function mat(color, extra = {}) {
    const key = `${color}|${extra.roughness ?? 0.62}|${extra.metalness ?? 0.08}|${extra.side ?? 0}`;
    let m = MATS.get(key);
    if (!m) {
        m = new THREE.MeshStandardMaterial({ color, roughness: extra.roughness ?? 0.62, metalness: extra.metalness ?? 0.08, side: extra.side ?? THREE.FrontSide });
        MATS.set(key, m);
    }
    return m;
}

const _c = new THREE.Color();
const _hsl = { h: 0, s: 0, l: 0 };
/** Cartoon skin hexes (very saturated yellow-oranges) become believable complexions: less saturation, a touch redder. */
function naturalSkin(hex) {
    _c.setHex(hex).getHSL(_hsl);
    _c.setHSL(Math.max(0, _hsl.h - 0.012), _hsl.s * 0.62, _hsl.l * (_hsl.l > 0.6 ? 0.97 : 1));
    return _c.getHex();
}
function lin(hex) { return _c.setHex(hex).clone(); }
function shade(hex, k) { return _c.setHex(hex).multiplyScalar(k).clone(); }

export function createHuman(spec = {}) {
    const outfitName = OUTFITS[spec.outfit] ? spec.outfit : "pedestrian";
    const o = { ...OUTFITS[outfitName] };
    if (spec.accent) o.accent = typeof spec.accent === "string" ? new THREE.Color(spec.accent).getHex() : spec.accent;
    if (spec.fabric != null) {
        o.top = spec.fabric;
        if (o.dress) o.bottom = spec.fabric;
    }
    const female = spec.body ? spec.body === "f" : !!(o.dress || spec.hairStyle === "updo" || spec.hairStyle === "victory" || spec.hairStyle === "bob" || spec.hairStyle === "waves");
    const hairStyle = spec.hairStyle || (female ? "victory" : "short");
    const seed = Math.abs(Math.sin((spec.skin ?? 7) * 12.9898 + (spec.hair ?? 3) * 78.233 + outfitName.length * 3.7)) % 1;
    const moustache = spec.moustache ?? (!female && seed > .72 && !["dj", "raver", "newsboy", "bellhop"].includes(outfitName));
    const glasses = spec.glasses ?? (outfitName === "clerk" || outfitName === "pharmacist" || outfitName === "salesman");
    const geometry = buildGeometry(o, { ...spec, outfitName, hairStyle, moustache, glasses }, female);

    const skinC = naturalSkin(spec.skin ?? 0xc68642);
    const hairC = spec.hair ?? 0x1a1208;
    const colors = new Array(SLOTS);
    colors[S.skin] = lin(skinC).multiplyScalar(1.025).addScalar(.006);
    colors[S.top] = lin(o.top);
    colors[S.bottom] = lin(o.bottom);
    colors[S.hair] = lin(hairC);
    colors[S.shoes] = lin(o.shoes);
    colors[S.accent] = lin(o.accent);
    colors[S.white] = lin(0xf2eee6);
    colors[S.iris] = lin([0x59371d, 0x382118, 0x315d71, 0x45613e][Math.floor(seed * 4)]);
    colors[S.shirt] = lin(0xf9f1df);
    colors[S.hat] = lin(spec.hatColor ?? (o.hat === "fedora" ? [0x2a241c, 0x1a1612, 0x3a3428, 0x28303a][Math.floor(seed * 4)] : 0x1a1612));
    colors[S.lips] = female ? lin(0x932339) : lin(skinC).multiply(new THREE.Color(.87, .565, .64));
    colors[S.metal] = lin(o.extra === "badge" ? 0xffcb3a : 0xdcb574);
    colors[S.brow] = shade(hairC, 0.64);
    colors[S.lining] = shade(o.top, 0.55);
    colors[S.pupil] = lin(0x050404);
    colors[S.eye] = lin(0xf6f1e9);
    colors[S.rose] = lin(skinC).multiply(new THREE.Color(.52, .28, .27));
    colors[S.inner] = lin(0x32161a);
    colors[S.wave] = shade(hairC, 1.22).addScalar(.006);
    colors[S.lapel] = shade(o.top, 1.45).addScalar(.008);
    colors[S.piping] = lin(0xb4aaa0);
    const glow = outfitName === "raver" || outfitName === "dj" ? 0.6 : 0;

    const root = new THREE.Group();
    const b = rig();
    const stubble = !female && ["bouncer", "hood", "cabbie", "vendor", "cop"].includes(outfitName);
    const features = new THREE.Vector3(seed, female ? 1 : 0, stubble ? .52 : 0);
    const mesh = new THREE.SkinnedMesh(geometry, paletteMaterial(colors, glow, WEAVE[outfitName] || 0, features));
    mesh.add(b.hips);
    mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(BONES.map((n) => b[n])));
    // A generous fixed bound: no per-vertex skinning pass to cull, and raised arms stay inside it.
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.25);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = spec.name || outfitName;
    root.add(mesh);

    b.lUpper.rotation.z = -0.12;
    b.rUpper.rotation.z = 0.12;

    if (o.extra === "glowstick") {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), new THREE.MeshBasicMaterial({ color: spec.color || o.accent }));
        stick.position.set(0, -0.04, 0.03);
        b.rHand.add(stick);
        root.userData.stick = stick;
    }
    if (o.extra === "papers") {
        const paper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.02), mat(0xd8c9a4, { roughness: 0.9 }));
        paper.position.set(0.04, -0.06, 0.04);
        b.lHand.add(paper);
    }
    if (spec.umbrella) {
        const umb = new THREE.Group();
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.92, 6), mat(0x2a241c, { roughness: 0.4, metalness: 0.35 }));
        shaft.position.y = 0.36;
        // Eight gored panels on ribs, with a slight scallop between them.
        const canopyGeo = shaped(new THREE.ConeGeometry(0.56, 0.24, 16, 2, true), (v) => {
            const a = Math.atan2(v.z, v.x), rim = Math.max(0, 1 - (v.y + 0.12) / 0.24);
            v.y -= Math.abs(Math.sin(a * 4)) * 0.025 * rim;
        });
        const canopy = new THREE.Mesh(canopyGeo, mat(spec.umbrellaColor || o.accent || 0x1a2438, { roughness: 0.55, side: THREE.DoubleSide }));
        canopy.position.y = 0.86;
        umb.add(shaft, canopy);
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 10, Math.PI), mat(0x725038));
        handle.position.set(0.045, -0.1, 0);
        handle.rotation.z = Math.PI;
        umb.add(handle);
        b.lHand.add(umb);
        root.userData.umbrella = umb;
    }
    if (spec.name && spec.color) root.add(nameSprite(spec.name, spec.color));

    const scale = spec.scale || 1;
    root.scale.setScalar(scale);
    // Broader or slighter frames: the torso widens and the shoulders move out, while the clavicles undo the
    // spine's scale so arms (which never rotate their clavicles) keep their length in every pose.
    const build = spec.build ?? (outfitName === "bouncer" ? 1.17 : female ? .935 + seed * .12 : .962 + seed * .176);
    b.spine.scale.set(build, 1, build);
    for (const c of [b.head, b.lClav, b.rClav]) c.scale.set(1 / build, 1, 1 / build);
    b.head.scale.multiply(new THREE.Vector3(.971 + .115 * seed, 1.059 - .081 * seed, 1.044 - .045 * seed));
    root.userData.joints = { hips: b.hips, spine: b.spine, head: b.head, lUpper: b.lUpper, rUpper: b.rUpper, lFore: b.lFore, rFore: b.rFore, lThigh: b.lThigh, rThigh: b.rThigh, lShin: b.lShin, rShin: b.rShin, lHand: b.lHand, rHand: b.rHand };
    root.userData.performer = spec.name === "REXA" || spec.id === "rexa" ? "REXA"
        : spec.name === "VELMA" || spec.id === "velma" ? "VELMA" : null;
    root.userData.character = outfitName;
    root.userData.cadence = seed;
    root.userData.jaw = b.jaw;
    root.userData.brows = [b.browL, b.browR];
    root.userData.gaze = mesh.material.userData.gaze.value;
    root.userData.skirt = o.dress || CUTS[o.cut]?.len > .4 ? b.skirt : null;
    root.userData.feet = [b.lFoot, b.rFoot];
    root.userData.eyelids = [b.eyeL, b.eyeR];
    root.userData.body = mesh;
    root.userData.phase = Math.random() * Math.PI * 2;
    root.userData.mode = spec.anim || "idle";
    root.userData.kind = "human";
    if (spec.umbrella || root.userData.performer) animateHuman(root, 0, { mode: root.userData.mode });
    return root;
}

export function createCat(color = 0xcfc8bc) {
    const g = new THREE.Group();
    const fur = mat(color, { roughness: 0.85, metalness: 0 });
    const dark = mat(0x1a1210);
    const body = new THREE.Mesh(sphere(0.16, 14, 10), fur);
    body.scale.set(1.45, 0.75, 0.8);
    body.position.y = 0.2;
    const head = new THREE.Mesh(sphere(0.1, 14, 10), fur);
    head.position.set(0.18, 0.3, 0);
    head.scale.set(1, 0.9, 1.05);
    const earG = new THREE.ConeGeometry(0.04, 0.08, 4);
    const le = new THREE.Mesh(earG, fur);
    le.position.set(0.14, 0.4, 0.05);
    const re = le.clone();
    re.position.z = -0.05;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.32, 6), fur);
    tail.position.set(-0.24, 0.3, 0);
    tail.rotation.z = 0.9;
    const nose = new THREE.Mesh(sphere(0.02, 6, 6), dark);
    nose.position.set(0.27, 0.28, 0);
    const eyeM = mat(0x9ac43a, { roughness: 0.2 });
    for (const z of [-0.035, 0.035]) {
        const e = new THREE.Mesh(sphere(0.014, 8, 6), eyeM);
        e.position.set(0.265, 0.32, z);
        g.add(e);
    }
    for (const x of [-0.12, 0.12]) for (const z of [-0.07, 0.07]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.14, 6), fur);
        leg.position.set(x, 0.07, z);
        g.add(leg);
    }
    g.add(body, head, le, re, tail, nose);
    g.userData.kind = "cat";
    g.userData.tail = tail;
    g.userData.phase = Math.random() * 6;
    const tag = nameSprite("SOCKS", "#d8d0c4");
    tag.position.y = 0.72;
    tag.scale.set(0.9, 0.22, 1);
    g.add(tag);
    return g;
}

// Two-bone arm reach in the actor's space. A pole vector picks the elbow side.
// These temporary vectors are shared by both principals.
const down = new THREE.Vector3(0, -1, 0);
const target = new THREE.Vector3(), pole = new THREE.Vector3(), elbow = new THREE.Vector3();
const chain = new THREE.Quaternion(), inverse = new THREE.Quaternion();
function reach(j, side, x, y, z, bendX, bendY, bendZ, dx, dy, dz) {
    const upper = side < 0 ? j.lUpper : j.rUpper;
    const fore = side < 0 ? j.lFore : j.rFore;
    const hand = side < 0 ? j.lHand : j.rHand;
    const shoulder = upper.parent.position;
    chain.copy(j.hips.quaternion).multiply(j.spine.quaternion);
    inverse.copy(chain).invert();
    target.set(x, y, z).sub(j.hips.position).applyQuaternion(_q.copy(j.hips.quaternion).invert())
        .sub(j.spine.position).applyQuaternion(_q.copy(j.spine.quaternion).invert())
        .sub(_v.copy(shoulder).multiply(j.spine.scale));
    const distance = THREE.MathUtils.clamp(target.length(), .021, .54);
    _v.copy(target).normalize();
    pole.set(bendX, bendY, bendZ).applyQuaternion(inverse);
    pole.addScaledVector(_v, -pole.dot(_v)).normalize();
    const along = (.28 ** 2 - .26 ** 2 + distance ** 2) / (2 * distance);
    elbow.copy(_v).multiplyScalar(along).addScaledVector(pole, Math.sqrt(Math.max(0, .28 ** 2 - along ** 2)));
    upper.quaternion.setFromUnitVectors(down, _v.copy(elbow).normalize());
    _q.setFromUnitVectors(down, target.sub(elbow).normalize());
    fore.quaternion.copy(upper.quaternion).invert().multiply(_q);
    hand.quaternion.copy(_q).invert().multiply(inverse)
        .multiply(chain.setFromUnitVectors(down, _v.set(dx, dy, dz).normalize()));
}

function perform(data, j, t, beat, ph) {
    if (data.performer === "REXA") {
        // REXA is on a 1.06 scale riser. Cue the right headphone while
        // tapping the mixer with the other hand, then ride the fader.
        const tap = Math.sin(beat), scan = Math.sin(.125 * beat);
        j.hips.position.x *= .38;
        j.spine.rotation.set(.148 + .029 * tap, -.065 + .056 * scan, .027 * scan);
        j.head.rotation.set(.078 + .077 * tap, -.082 + .133 * scan, -.093);
        reach(j, -1, -.235 + .079 * scan, 1.061 + .033 * tap, .263 + .036 * Math.sin(beat / 4),
            -.5, -1, .13, -.12, -.46, 1);
        // The ear moves with the head. Track its location through the complete pose.
        _p.set(.163, -.065, .045).applyQuaternion(j.head.quaternion).add(j.head.position)
            .applyQuaternion(j.spine.quaternion).add(j.spine.position)
            .applyQuaternion(j.hips.quaternion).add(j.hips.position);
        reach(j, 1, _p.x, _p.y, _p.z, .99, -.79, .42, -.26, 1, -.22);
    } else {
        // Velma's body sways past the stand while the left hand stays on its yoke.
        const bar = t * Math.PI * .8 + ph, rock = Math.sin(bar), line = Math.cos(.5 * bar);
        j.hips.position.x = -.019 + .032 * rock;
        j.spine.rotation.set(.068 + .034 * line, -.186 + .072 * rock, .081 + .052 * rock);
        j.head.rotation.set(-.117 + .055 * Math.cos(bar), -.102 - .127 * rock, -.062 + .048 * line);
        data.jaw.position.y = -.002 - .009 * Math.abs(Math.sin(t * 6 + ph) * line);
        data.gaze.z = -data.jaw.position.y / .011;
        reach(j, -1, -.182, 1.323, .272, -.4, -1, .1, 0, .19, 1);
        j.rUpper.rotation.set(-.127 - .134 * line, -.41, .25 + .086 * rock);
        j.rFore.rotation.set(-1.05 + .47 * Math.sin(.5 * bar), 0, -.125);
        j.rHand.rotation.set(-.17 * rock, -.57, .19 + .115 * line);
    }
}

// Support the body on the straighter leg. The measured distances below are the
// knee and ankle pivots in rig(). Sole counter-rotation keeps shoes on the floor.
function support(j, feet, mode) {
    let length = 0;
    for (let side = 0; side < 2; side++) {
        const a = (side ? j.rThigh : j.lThigh).rotation;
        const b = (side ? j.rShin : j.lShin).rotation;
        const roll = j.hips.rotation.z + a.z;
        const heel = mode === "walk" ? Math.max(0, b.x - .35) * .78 : 0;
        feet[side].rotation.set(heel - a.x - b.x, 0, -roll);
        if (mode === "sit") continue;
        const reach = .4 * Math.cos(a.x) + .41 * Math.cos(a.x + b.x);
        length = Math.max(length, reach * Math.cos(roll) - (side ? .09 : -.09) * j.hips.rotation.z);
    }
    if (mode !== "sit") j.hips.position.y = .14 + length;
}

// Two-beat rock step. The lead knee changes on alternate beats, shoulders
// answer the hips a fraction later, and the seven couples vary the arm figure.
function swing(j, data, beat, ph) {
    const step = Math.sin(beat * .5 + ph);
    const sync = Math.sin(beat * .5 + ph - .37);
    const backbeat = Math.sin(beat - .42);
    const dip = .5 + .5 * Math.cos(beat);
    const turn = Math.sin(beat * .25 + ph * .7);
    const style = (data.danceStyle || 0) % 7;
    const bend = .11 + (.15 + .019 * style) * dip;
    const shift = .052 * step;
    j.hips.position.x = shift;
    j.hips.rotation.set(0, .16 * step, .027 * sync);
    j.spine.rotation.set(.03 + .073 * dip, -.33 * sync, -.094 * step);
    j.head.rotation.set(-.065 + backbeat * .057, .12 * turn + .1 * sync, .059 * backbeat);
    j.lThigh.rotation.set(-bend + .088 * step, -.06, -.085 - shift);
    j.rThigh.rotation.set(-bend - .088 * step, .06, .085 - shift);
    j.lShin.rotation.set(2 * bend + Math.max(0, -step) * .16, 0, 0);
    j.rShin.rotation.set(2 * bend + Math.max(0, step) * .16, 0, 0);
    // Upper arm sweeps, elbow flexion and relaxed rotating wrists. Positive Z
    // moves a hanging limb to the right, so the left elbow needs negative Z.
    for (let i = 0; i < 2; i++) {
        const sign = i ? 1 : -1;
        const upper = i ? j.rUpper : j.lUpper;
        const fore = i ? j.rFore : j.lFore;
        const wrist = i ? j.rHand : j.lHand;
        let reach = -.24 + sign * .24 * sync;
        let spread = .21 + .09 * dip;
        let flex = -.84 - .37 * backbeat * sign;
        let twist = .21 * sign;
        switch (style) {
        case 0: // Charleston swing
            reach = .07 + sign * step * .61;
            flex = -.52 - sign * .32 * sync;
            break;
        case 1: // One hand on the mix, the other keeping time
            reach = i ? -.13 + turn * .2 : -.69 + sync * .085;
            flex = i ? -1.45 + .34 * backbeat : -.53 + .15 * backbeat;
            spread = i ? .49 + .16 * dip : .08;
            break;
        case 2: // Hand jive
            reach = -.64 + sign * .15 * backbeat;
            spread = .06;
            twist = -.55 * sign;
            flex = -1.01 + sign * .35 * sync;
            break;
        case 3: // Open turn
            spread = .69 + .32 * turn * sign;
            flex = -.65 - dip * .35;
            break;
        case 4: // Snap on the backbeat
            reach = -.06;
            spread = .35 + .13 * step * sign;
            flex = -1.79 - .36 * Math.sin(beat + sign * .45);
            break;
        case 5: // Swing out
            spread = .57 + .31 * turn * sign;
            reach = -.19 - .45 * sign * step;
            flex = -.42;
            break;
        case 6: // Low shuffle
            reach = .13 + .21 * step * sign;
            flex = -.92 - .58 * dip;
            break;
        }
        upper.rotation.set(reach, twist, sign * spread);
        fore.rotation.set(flex, 0, -sign * .17);
        wrist.rotation.set(-.15 + .21 * backbeat, sign * (.44 + .21 * sync), .14 * sign * turn);
    }
    if (data.stick) data.stick.rotation.z = .43 + backbeat * .54;
}

// Short fixations separated by quick glances. Speakers look toward the
// listener, while the DJ looks down at the desk between glances at the crowd.
function expression(data, t, ph, mode, talking) {
    const blink = (t + ph) % (3.56 + 2.08 * data.cadence);
    const openness = blink < .16 ? Math.max(.08, Math.abs(blink - .08) / .08) : 1;
    for (const lid of data.eyelids) lid.scale.y = openness;
    const syllable = Math.abs(Math.sin(13 * t + ph) * Math.cos(3 * t));
    data.jaw.position.y = talking ? -.009 * syllable : 0;
    const hold = t * (.53 + .25 * data.cadence) + ph;
    const tick = Math.floor(hold);
    const turn = THREE.MathUtils.smoothstep(hold - tick, 0, .087);
    const glance = THREE.MathUtils.lerp(Math.sin(2.1 * tick + ph), Math.sin(2.1 * (tick + 1) + ph), turn);
    const vertical = data.performer === "REXA" && mode === "dance" && !talking
        ? -1.95 + Math.sin(.73 * t) : -.32 + .78 * Math.sin(1.4 * hold);
    data.gaze.set((talking ? .65 : 2.15) * glance, vertical, talking ? syllable : 0);
    const lift = talking ? .0019 + .0022 * Math.sin(4.3 * t) : .00094 * glance;
    data.brows[0].position.y = lift;
    data.brows[1].position.y = lift + (talking ? .0015 * syllable : .00042 * Math.cos(hold));
}

export function animateHuman(obj, t, ctx = {}) {
    if (!obj) return;
    if (obj.userData.kind === "cat") {
        const tail = obj.userData.tail;
        if (tail) tail.rotation.y = Math.sin(t * 3 + obj.userData.phase) * 0.5;
        obj.position.y = 0.02 + Math.sin(t * 2 + obj.userData.phase) * 0.01;
        obj.rotation.y += Math.sin(t * 0.4) * 0.002;
        return;
    }
    const j = obj.userData.joints;
    if (!j) return;
    const mode = ctx.mode || obj.userData.mode || "idle";
    const bpm = ctx.bpm || 128;
    const ph = obj.userData.phase || 0;
    expression(obj.userData, t, ph, mode, !!ctx.talking);
    const beat = t * (bpm / 60) * Math.PI * 2 + ph;

    j.hips.position.x = 0;
    j.lHand.rotation.set(0, 0, 0);
    j.rHand.rotation.set(0, 0, 0);
    if (mode === "walk") {
        // The foot swings past the planted leg, lifting the heel before the
        // thigh comes through. Shorter strides keep a long hem clear.
        const w = t * (6.25 + .42 * obj.userData.cadence) + ph;
        const step = Math.sin(w), pass = Math.cos(w);
        const stride = obj.userData.skirt ? .226 : .337;
        j.hips.position.x = -.017 * pass;
        j.hips.rotation.set(0, step * .061, -.026 * pass);
        j.spine.rotation.set(.035, -step * .145, pass * .04);
        const glance = Math.sin(t * .76 + ph);
        j.head.rotation.set(-.025 + .019 * Math.cos(2 * w), step * .064 + .16 * glance ** 5, -pass * .013);
        j.lHand.rotation.set(.055 * pass, -.18 + .16 * step, .06);
        j.rHand.rotation.set(-.055 * pass, .18 + .16 * step, -.06);
        j.lThigh.rotation.set(-step * stride - .094 - .16 * Math.max(0, pass), -.04, -.018 + .027 * pass);
        j.rThigh.rotation.set(step * stride - .094 - .16 * Math.max(0, -pass), .04, .018 + .027 * pass);
        j.lShin.rotation.set(Math.max(0, pass) * .68 + .175, 0, 0);
        j.rShin.rotation.set(Math.max(0, -pass) * .68 + .175, 0, 0);
        j.lUpper.rotation.set(.119 + step * .279, -.043, -.134);
        j.rUpper.rotation.set(.119 - step * .279, .043, .134);
        j.lFore.rotation.set(-.24 - Math.max(0, -step) * .16, 0, .045);
        j.rFore.rotation.set(-.24 - Math.max(0, step) * .16, 0, -.045);
    } else if (mode === "dance") {
        swing(j, obj.userData, beat, ph);
    } else if (mode === "sit") {
        const sitY = obj.userData.sitHips ?? 0.54;
        const breath = Math.sin(t * 1.15 + ph) * 0.006;
        j.hips.position.y = sitY + breath;
        j.hips.rotation.set(0, 0, 0);
        j.spine.rotation.set(0.08, Math.sin(t * 0.22 + ph) * 0.035, 0);
        j.head.rotation.set(0.02, Math.sin(t * 0.18 + ph) * 0.07, 0);
        j.lThigh.rotation.set(-1.45, 0, -.04);
        j.rThigh.rotation.set(-1.4, 0, .04);
        j.lShin.rotation.set(1.38, 0, 0);
        j.rShin.rotation.set(1.34, 0, 0);
        j.lUpper.rotation.set(-.49, .06, -.113);
        j.rUpper.rotation.set(-.53, -.06, .113);
        const gesture = Math.max(0, Math.sin(t * .83 + ph)) ** 3 * (.14 + obj.userData.cadence * .54);
        j.lFore.rotation.set(-.83, 0, .27);
        j.rFore.rotation.set(-.78 - gesture, 0, -.27 + gesture * .24);
        j.rHand.rotation.set(.07 + gesture * .42, -.34, .14 * gesture);
        j.lHand.rotation.y = .34;
    } else if (mode === "sax") {
        j.hips.rotation.set(0, 0, 0); j.spine.rotation.set(0, 0, 0); j.head.rotation.set(0, 0, 0);
        if (!obj.userData.saxPose) {
            // Two-bone reach: fingers rest on the key stack, with elbows bent out.
            // Targets are on the sax, in the spine's space; the arm works in the clavicle's, which undoes the
            // spine's build scale. Measured from the shoulder, a spine-space offset is scaled by the build.
            const pose = (upper, rawTarget, side) => {
                const shoulder = upper.parent.position, build = upper.parent.parent.scale;
                const target = rawTarget.clone().sub(shoulder).multiply(build).add(shoulder);
                const delta = target.clone().sub(shoulder), distance = delta.length();
                const direction = delta.clone().normalize(), bend = new THREE.Vector3(side, -.4, 0);
                bend.addScaledVector(direction, -bend.dot(direction)).normalize();
                const along = (.28 ** 2 - .26 ** 2 + distance ** 2) / (2 * distance);
                const elbow = shoulder.clone().addScaledVector(direction, along).addScaledVector(bend, Math.sqrt(Math.max(0, .28 ** 2 - along ** 2)));
                const down = new THREE.Vector3(0, -1, 0);
                const arm = new THREE.Quaternion().setFromUnitVectors(down, elbow.clone().sub(shoulder).normalize());
                const fore = new THREE.Quaternion().setFromUnitVectors(down, target.clone().sub(elbow).normalize());
                return [arm, arm.clone().invert().multiply(fore)];
            };
            obj.userData.saxPose = [pose(j.lUpper, new THREE.Vector3(-.055, .27, .44), -1), pose(j.rUpper, new THREE.Vector3(.005, .15, .42), 1)];
        }
        j.lUpper.quaternion.copy(obj.userData.saxPose[0][0]); j.lFore.quaternion.copy(obj.userData.saxPose[0][1]);
        j.rUpper.quaternion.copy(obj.userData.saxPose[1][0]); j.rFore.quaternion.copy(obj.userData.saxPose[1][1]);
        j.lThigh.rotation.set(0, 0, .03); j.rThigh.rotation.set(0, 0, -.03);
        j.lShin.rotation.set(.03, 0, 0); j.rShin.rotation.set(.03, 0, 0);
    } else if (mode === "hail") {
        // Standing at the kerb with an arm up for a cab, the hand giving a little wave.
        const breath = Math.sin(t * 1.35 + ph) * 0.01;
        j.hips.position.x = breath;
        j.hips.rotation.set(0, 0, 0.02);
        j.spine.rotation.set(-0.04, 0.12, -0.03);
        j.head.rotation.set(-0.06, 0.25 + Math.sin(t * 0.7 + ph) * 0.12, 0);
        j.rUpper.rotation.set(-2.27, 0, .44 + Math.sin(t * 5 + ph) * 0.1);
        j.rFore.rotation.set(-0.35 - Math.sin(t * 5 + ph) * 0.12, 0, 0);
        j.lUpper.rotation.set(0.05, 0, -.12);
        j.lFore.rotation.set(-0.15, 0, 0);
        j.lThigh.rotation.set(0.02, 0, 0.04); j.rThigh.rotation.set(-0.03, 0, -0.04);
        j.lShin.rotation.set(0.04, 0, 0); j.rShin.rotation.set(0.1, 0, 0);
    } else if (mode === "lean") {
        const breath = Math.sin(t * 1.25 + ph) * 0.008;
        j.hips.position.x = breath;
        j.hips.rotation.set(0, 0, 0);
        j.spine.rotation.set(0.22, Math.sin(t * 0.22 + ph) * 0.04, 0);
        j.head.rotation.set(0.04, Math.sin(t * 0.28 + ph) * 0.12, 0);
        j.lUpper.rotation.set(-0.7, 0, -.18);
        j.rUpper.rotation.set(-0.15, 0, .12);
        j.lFore.rotation.set(-0.55, 0, 0);
        j.rFore.rotation.set(-0.2, 0, 0);
        j.lThigh.rotation.set(-0.06, 0, 0.04);
        j.rThigh.rotation.set(0.04, 0, -0.03);
        j.lShin.rotation.set(0.12, 0, 0);
        j.rShin.rotation.set(0.04, 0, 0);
    } else {
        // Standing: weight drifts between the feet, the free knee softens, the chest rises with each breath.
        const breath = Math.sin(t * 1.35 + ph) * 0.01;
        const shift = Math.sin(t * 0.55 + ph) * 0.03;
        j.hips.position.x = shift * .71;
        j.hips.rotation.set(0, shift * 0.4, shift * 0.45);
        j.spine.rotation.set(-breath * 0.5, Math.sin(t * 0.32 + ph) * 0.08, -shift * 0.35);
        j.head.rotation.set(Math.sin(t * 0.45 + ph) * 0.03, Math.sin(t * 0.23 + ph) * 0.12, shift * 0.2);
        j.lUpper.rotation.set(.056, 0, -.132 + shift * .6);
        j.rUpper.rotation.set(.072, 0, .13 - shift * .6);
        j.lFore.rotation.set(-0.12, 0, 0);
        j.rFore.rotation.set(-0.12, 0, 0);
        j.lThigh.rotation.set(-.057 + shift, -.09, -.024 - shift);
        j.rThigh.rotation.set(-.027 - shift, .09, .024 - shift);
        j.lShin.rotation.set(0.04 + Math.max(0, -shift) * 2.2, 0, 0);
        j.rShin.rotation.set(0.04 + Math.max(0, shift) * 2.2, 0, 0);
        const character = obj.userData.character;
        if (character === "bouncer") {
            // Bruno stands watch, one wrist clasped over the other.
            j.lUpper.rotation.set(-.38, .65, -.14);
            j.rUpper.rotation.set(-.33, -.65, .14);
            j.lFore.rotation.set(-.59, 0, .66);
            j.rFore.rotation.set(-.49, 0, -.68);
        } else if (character === "bartender" || character === "waitress") {
            j.rUpper.rotation.set(-.17, -.47, .13);
            const offer = Math.sin(t * 1.24 + ph) * .14;
            j.rFore.rotation.set(-1.17 + offer, 0, -.26 + offer * .48);
            j.rHand.rotation.set(.112 - offer, -.91 + offer, .2);
        } else if (character === "cop" || character === "hood") {
            // Scan the street, pausing at each end of the block.
            const scan = Math.sin(.64 * t + ph);
            j.head.rotation.y += .37 * scan * (1.5 - .5 * scan * scan);
            j.head.rotation.x += .034;
        } else if (character === "bellhop" || character === "usher") {
            // An open-handed invitation and a small nod in the same beat.
            const offer = (.5 + .5 * Math.cos(t * 1.26 + ph)) ** 4;
            j.lUpper.rotation.set(-.08 - .19 * offer, -.62, -.15 - .27 * offer);
            j.lFore.rotation.set(-.23 - .97 * offer, -.17, .05);
            j.lHand.rotation.set(-.07, 1.1 * offer, -.19 * offer);
            j.head.rotation.x += .096 * offer;
            j.spine.rotation.x += .072 * offer;
        } else if (character === "lady" || character === "socialite") {
            j.head.rotation.z += .062 * Math.sin(.84 * t + ph);
        } else if (obj.userData.cadence > .68) {
            // A bent elbow and offset gaze break up the queues and bar crowds.
            j.lUpper.rotation.set(-.08, .53, -.168);
            j.lFore.rotation.set(-.85 + .089 * Math.sin(t + ph), 0, .19);
            j.head.rotation.y += .08 * Math.sin(t * .8 + ph);
        }
        if (ctx.talking) {
            // Clear any idle arm pose before a spoken gesture. Each person's
            // hand and head follow their own phrasing.
            const phrase = t * (2.4 + .75 * obj.userData.cadence) + ph;
            const stress = Math.max(0, Math.sin(phrase));
            j.head.rotation.set(-.05 + .064 * stress, .085 * Math.sin(.73 * phrase), .038 * Math.cos(phrase));
            j.lUpper.rotation.set(-.08, .34, -.15);
            j.lFore.rotation.set(-.36 + Math.sin(phrase + 1) * .17, 0, .19);
            j.lHand.rotation.set(0, .3, 0);
            j.rUpper.rotation.set(-.27, -.23, .14 + .11 * stress);
            j.rFore.rotation.set(-.6 - .57 * stress, 0, -.2);
            j.rHand.rotation.set(-.12 + .25 * stress, -.67 - .35 * stress, .15 * Math.cos(phrase));
            j.spine.rotation.x = 0.06;
        }
    }
    support(j, obj.userData.feet, mode);
    if (mode === "idle" && !ctx.talking && !obj.userData.umbrella?.visible) {
        const character = obj.userData.character, shift = j.hips.position.x;
        if (character === "lady" || character === "socialite") {
            // Rest one hand over the other clear of the pleats as the hips sway.
            reach(j, -1, shift - .065, 1.089, .164, -.7, -1, -.11, 1, -.55, -.02);
            reach(j, 1, shift + .062, 1.102, .202, .7, -1, -.11, -1, -.47, -.06);
        } else if (character === "cop" || character === "hood") {
            reach(j, 1, shift + .146, 1.092, .113, .71, -.53, -.62, -.71, -.6, .13);
        }
    }
    if (!ctx.talking && ((mode === "dance" && obj.userData.performer === "REXA") || (mode === "idle" && obj.userData.performer === "VELMA"))) {
        perform(obj.userData, j, t, beat, ph);
    }
    if (obj.userData.skirt) {
        const skirt = obj.userData.skirt;
        const sway = mode === "dance" ? Math.sin(.5 * beat + ph - .49) : 0;
        const step = j.lThigh.rotation.x - j.rThigh.rotation.x;
        skirt.rotation.set(mode === "sit" ? -1.464 : Math.min(0, .26 * (j.lThigh.rotation.x + j.rThigh.rotation.x)),
            .18 * step, -.091 * sway);
        skirt.scale.z = mode === "sit" ? .81 : 1 + .48 * Math.abs(step);
        skirt.scale.y = mode === "sit" ? (obj.userData.character === "singer" ? .64 : .92) : 1;
        skirt.scale.x = mode === "sit" ? .86 : 1;
    }
    if (obj.userData.umbrella?.visible && mode !== "sit") {
        j.lUpper.rotation.set(-.36, 0, -.097);
        j.lFore.rotation.set(-1.22, 0, 0);
        // Counter the arm hierarchy: the shaft passes through the grip and stays upright.
        obj.userData.umbrella.quaternion.copy(j.hips.quaternion).multiply(j.spine.quaternion)
            .multiply(j.lUpper.quaternion).multiply(j.lFore.quaternion).multiply(j.lHand.quaternion).invert();
    }
}

const PED_SKINS = [0x8d5524, 0xc68642, 0xe0ac69, 0xf1c27d, 0x5c3317, 0x3b2219, 0xd8a47f, 0xa86b45];
const PED_HAIR = [0x1a1208, 0x3b2219, 0x0d0d0d, 0x6b2a18, 0x2a2010, 0x4a3a28, 0x8a6a40, 0x9a9590];
// Period menswear, jewel-tone evening clothes and contrast pocket squares.
const WORSTED = [0x36495a, 0x563731, 0x2b403b, 0x303141, 0x62452c, 0x434756, 0x483d45, 0x32363e];
const SILK = [0x813146, 0x245859, 0x512e50, 0x2b415d, 0x763a2c, 0x37534c, 0x643353, 0x3d3658];
const TRIM = [0xc57944, 0xe0b66f, 0xba4f50, 0x80b2af, 0xe8d1ad, 0xd7988c];
const PED_OUTFITS = ["salesman", "lady", "hood", "clerk", "cabbie", "pedestrian", "lounge", "lady", "vendor"];
const MEN_HAIR = ["short", "pompadour", "crew"];
const WOMEN_HAIR = ["victory", "bob", "updo", "waves"];

export function randomPedestrian(seed = Math.random(), extra = {}) {
    const i = Math.floor(seed * 97);
    const walk = (extra.anim || "walk") === "walk";
    const outfit = extra.outfit || PED_OUTFITS[i % PED_OUTFITS.length];
    const female = OUTFITS[outfit]?.dress;
    const weave = Math.floor(seed * 167);
    const custom = female || PED_OUTFITS.includes(outfit) || outfit === "raver" || outfit === "host";
    return createHuman({
        outfit,
        skin: extra.skin || PED_SKINS[i % PED_SKINS.length],
        hair: extra.hair || PED_HAIR[(i * 3) % PED_HAIR.length],
        hairStyle: extra.hairStyle || (female ? WOMEN_HAIR[i % WOMEN_HAIR.length] : MEN_HAIR[i % MEN_HAIR.length]),
        scale: extra.scale || (female ? 0.9 : 0.95) + (i % 5) * 0.022,
        anim: extra.anim || "walk",
        color: extra.color,
        fabric: extra.fabric ?? (custom ? (female || outfit === "raver" ? SILK : WORSTED)[weave % 8] : null),
        accent: extra.accent ?? (custom ? TRIM[weave % TRIM.length] : null),
        body: extra.body,
        umbrella: extra.umbrella ?? (walk && i % 3 !== 1),
        umbrellaColor: extra.umbrellaColor || [0x1a2744, 0x8b1e1e, 0x2a3040, 0x3a2418][i % 4],
    });
}

const RAVER_OUTFITS = ["raver", "socialite", "host", "raver", "socialite", "dj", "host"];
const LOUNGE_OUTFITS = ["lounge", "socialite", "singer", "lady", "salesman", "clerk"];

export function randomRaver(seed = Math.random(), extra = {}) {
    const i = Math.floor(seed * 131);
    const neon = ["#ea679f", "#40dfd8", "#bbdd91", "#f0ab45", "#b998ec"][i % 5];
    const outfit = extra.outfit || RAVER_OUTFITS[i % RAVER_OUTFITS.length];
    return randomPedestrian(seed, {
        outfit,
        anim: extra.anim || "dance",
        hairStyle: extra.hairStyle || (OUTFITS[outfit]?.dress ? WOMEN_HAIR[i % 4] : MEN_HAIR[i % 3]),
        color: neon,
        accent: neon,
        ...extra,
    });
}

export function randomLounge(seed = Math.random(), extra = {}) {
    return randomPedestrian(seed, {
        outfit: extra.outfit || LOUNGE_OUTFITS[Math.floor(seed * 90) % LOUNGE_OUTFITS.length],
        anim: extra.anim || "idle",
        ...extra,
    });
}
