/* One detachable driver's console, shared between all parked vehicles. Off the dashboard
   camera it takes no draws, even when dozens of cars are visible. Local origin is the eye. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bar, oval, paint } from "./coachwork.js";
const PI = Math.PI;
const swing = 1.17;
const mph = 2.236936;

function instruments() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const g = c.getContext("2d");
    const cream = "#fff5cf",
        sea = "#77ffd6",
        gold = "#ffc576",
        midnight = "#08171e";
    const background = g.createLinearGradient(0, 0, 0, c.height);
    background.addColorStop(0, "#132e37");
    background.addColorStop(1, midnight);
    g.fillStyle = background;
    g.fillRect(0, 0, c.width, c.height);
    g.textAlign = "center";
    g.textBaseline = "middle";
    function line(x, y, a, b, color, width) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(a, b);
        g.strokeStyle = color;
        g.lineWidth = width;
        g.stroke();
    }
    function text(str, x, y, size, color, width) {
        g.fillStyle = color;
        g.font = "700 " + size + "px 'Arial Narrow', Arial, sans-serif";
        g.fillText(str, x, y, width);
    }
    // The scale matches the needle pivot in metres. Sixty tiny divisions read in mph.
    const sx = 360,
        sy = 337;
    for (const [radius, color, w] of [
        [325, cream, 4],
        [315, sea, 2],
        [175, sea, 2],
        [167, gold, 2],
    ]) {
        g.beginPath();
        g.arc(sx, sy, radius, -PI / 2 - swing, -PI / 2 + swing);
        g.strokeStyle = color;
        g.lineWidth = w;
        g.stroke();
    }
    for (let i = 0; i <= 60; i++) {
        const a = 2 * swing * (i / 60 - 0.5),
            major = i % 10 === 0,
            min = i % 5 === 0;
        const x = Math.sin(a),
            y = -Math.cos(a),
            r = major ? 254 : min ? 272 : 290;
        const color = i > 50 ? "#ff7a56" : major ? cream : sea;
        line(sx + x * r, sy + y * r, sx + x * 305, sy + y * 305, color, major ? 10 : min ? 6 : 3);
        if (major) text(i, sx + x * 213, sy + y * 213, 49, color, 68);
    }
    text("M P H", sx, 238, 25, sea, 100);
    for (const [x, t] of [
        [122, "OIL"],
        [598, "AMP"],
    ]) {
        line(x - 61, 285, x + 61, 285, sea, 4);
        for (let j = -2; j <= 2; j++) line(x + j * 29, 265, x + j * 29, 281, cream, 4);
        line(x + 2, 301, x + 23, 254, "#ff633e", 7);
        text(t, x, 329, 28, gold, 105);
    }
    // Refresh the AM dial only on a station change. The same call sign and frequency
    // are used by the car radio and its on-screen caption.
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    let previous;
    function tune(station) {
        if (previous === station) return;
        previous = station;
        const frequency = Number(station.match(/\b(\d{3,4})\b/)?.[1]);
        const callSign = frequency ? station.split(" ")[0] : "OFF";
        g.fillStyle = "#301815";
        g.fillRect(730, 0, 294, 512);
        text(callSign.split("").join(" "), 877, 57, 40, gold, 220);
        line(743, 101, 1011, 101, gold, 3);
        for (let j = 0; j < 31; j++) line(750 + 8.5 * j, 109, 750 + 8.5 * j, j % 5 ? 130 : 146, cream, 3);
        if (frequency) {
            const x = 750 + 255 * THREE.MathUtils.clamp((frequency - 550) / 1050, 0, 1);
            line(x, 88, x, 218, "#ff523e", 6);
        }
        text("55    75    90    125   160", 877, 185, 25, cream, 277);
        map.needsUpdate = true;
    }
    const face = (x, y, z, w, h, u, v, tw, th) => {
        const geo = new THREE.PlaneGeometry(w, h).rotateY(-PI / 2).translate(x, y, z);
        const uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (u + uv.getX(i) * tw) / 1024, 1 - (v + (1 - uv.getY(i)) * th) / 512);
        return geo;
    };
    const scale = 0.366 / 720;
    const panel = face(0.558, -0.239, 0, 0.366, 376 * scale, 0, 0, 720, 376);
    const radio = face(0.522, -0.306, 0.399, 0.231, 0.103, 736, 0, 282, 226);
    const dials = new THREE.Mesh(mergeGeometries([panel, radio]), new THREE.MeshBasicMaterial({ map }));
    const pointer = new THREE.Mesh(
        new THREE.BoxGeometry(0.002, 0.142, 0.005).translate(0, 0.066, 0),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(3.8, 0.181, 0.045) }),
    );
    pointer.position.set(0.551, -0.239 - (sy - 188) * scale, 0);
    return { dials, pointer, tune };
}

function combine(parts, details) {
    const geometries = parts.map((g) => {
        g.deleteAttribute("uv");
        return g.index ? g.toNonIndexed() : g;
    });
    return new THREE.Mesh(
        mergeGeometries(geometries),
        new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.337,
            metalness: 0.34,
            ...details,
        }),
    );
}

export function createDashboard() {
    const root = new THREE.Group();
    root.name = "Midtown dashboard";
    const bone = 0xfff0ce,
        chrome = 0xdde6e6,
        dark = 0x291a15,
        jet = 0x0b2126,
        brass = 0xe4b265,
        red = 0x751f1b;
    const cabin = [],
        wheel = [];
    const add = (g, color) => cabin.push(paint(g, color));
    const box = (x, y, z, w, h, d, r, color) => add(new RoundedBoxGeometry(w, h, d, 2, r).translate(x, y, z), color);
    const tube = (a, b, r, color) => add(bar(a, b, r), color);
    // Cushioned dash cap, two-tone enamel fascia and segmented Bakelite push buttons.
    box(0.5, -0.475, -0.407, 1.28, 0.377, 0.098, 0.028, jet);
    box(0.5, -0.284, -0.407, 1.28, 0.053, 0.098, 0.017, dark);
    tube([-0.102, -0.308, -0.357], [0.63, -0.308, -0.357], 0.015, chrome);
    box(0.765, -0.421, 0.38, 0.36, 0.244, 1.644, 0.041, jet);
    box(0.77, -0.327, 0.38, 0.374, 0.074, 1.63, 0.031, dark);
    box(0.606, -0.445, 0.38, 0.095, 0.087, 1.618, 0.027, bone);
    tube([0.55, -0.386, -0.424], [0.55, -0.386, 1.154], 0.012, chrome);
    box(0.632, -0.248, 0, 0.137, 0.239, 0.431, 0.033, dark);
    box(0.599, -0.239, 0, 0.075, 0.207, 0.386, 0.012, chrome);
    box(0.552, -0.31, 0.399, 0.045, 0.133, 0.272, 0.012, chrome);
    for (const z of [0.252, 0.546]) {
        add(oval(0.536, -0.321, z, 0.026, 0.028, 0.028), brass);
        add(oval(0.514, -0.321, z, 0.012, 0.022, 0.022), dark);
    }
    for (let i = 0; i < 6; i++) box(0.523, -0.392, 0.297 + i * 0.041, 0.046, 0.027, 0.032, 0.004, bone);
    for (let j = 0; j < 6; j++) tube([0.565, -0.346 - j * 0.012, 0.628], [0.565, -0.346 - j * 0.012, 1.062], 0.005, chrome);
    add(oval(0.554, -0.33, 0.845, 0.015, 0.014, 0.064), brass);
    const { dials, pointer, tune } = instruments();
    const pivot = pointer.position;
    add(oval(0.55, pivot.y, 0, 0.012, 0.016, 0.016), brass);

    // The thin horn ring turns on the steering column along with the rim and spokes.
    const column = new THREE.Group();
    column.position.set(0.316, -0.249, 0);
    column.rotation.z = -0.399;
    const ring = (r, w, x, color) =>
        wheel.push(paint(new THREE.TorusGeometry(r, w, 9, 54).rotateY(PI / 2).translate(x, 0, 0), color));
    ring(0.19, 0.013, 0, bone);
    ring(0.173, 0.0035, 0, brass);
    wheel.push(
        paint(
            new THREE.TorusGeometry(0.118, 0.0045, 7, 28, PI)
                .rotateZ(PI)
                .rotateY(PI / 2)
                .translate(-0.011, 0, 0),
            chrome,
        ),
    );
    for (const a of [PI, 1.71, -1.71]) {
        const y = Math.cos(a),
            z = Math.sin(a);
        wheel.push(paint(bar([0.014, 0, 0], [0, 0.178 * y, 0.178 * z], 0.019, 0.013), bone));
        wheel.push(paint(bar([-0.001, 0, 0], [-0.009, 0.178 * y, 0.178 * z], 0.006), chrome));
    }
    wheel.push(paint(oval(0.003, 0, 0, 0.031, 0.049, 0.049), chrome));
    wheel.push(paint(oval(-0.023, 0, 0, 0.016, 0.036, 0.036), red));
    ring(0.038, 0.0035, -0.032, brass);
    wheel.push(paint(bar([-0.04, 0, -0.026], [-0.04, 0, 0.026], 0.005), brass));
    const moving = combine(wheel, { emissive: 0x342b24 });
    column.add(moving);

    // The mirror picks up the live street environment, without another scene render.
    const mirror = new THREE.Group();
    mirror.add(
        combine([
            paint(new RoundedBoxGeometry(0.028, 0.068, 0.211, 2, 0.015), dark),
            paint(bar([0, 0.02, 0], [0.017, 0.148, 0], 0.009), chrome),
        ]),
    );
    mirror.add(
        new THREE.Mesh(
            new RoundedBoxGeometry(0.007, 0.053, 0.191, 2, 0.003).translate(-0.016, 0, 0),
            new THREE.MeshStandardMaterial({ metalness: 0.94, roughness: 0.155, color: 0xadcacf, envMapIntensity: 1.41 }),
        ),
    );
    mirror.rotation.y = 0.24;
    // A weatherstrip seals the curved roof against the windscreen. The van's tall,
    // forward cab has separate inner pillars and a deep roof.
    const seal = new THREE.Mesh(
        new RoundedBoxGeometry(0.093, 0.057, 1.512, 2, 0.022),
        new THREE.MeshStandardMaterial({ color: 0x211e1e, roughness: 0.71 }),
    );
    const van = new THREE.Group();
    van.add(
        combine([
            paint(new THREE.BoxGeometry(1.4, 0.124, 1.88).translate(0.06, 0.493, 0.38), dark),
            paint(new THREE.BoxGeometry(0.2, 0.38, 1.78).translate(1.026, -0.45, 0.38), jet),
            ...[-0.41, 1.17].map((z) => paint(bar([1.122, -0.28, z], [0.538, 0.39, z], 0.08), dark)),
        ]),
    );
    // Both blades move along the slope of the glass, parking together at the bottom.
    const blades = [];
    for (const z of [-0.237, 0.441]) {
        const mount = new THREE.Group();
        const blade = combine([
            paint(bar([0, 0, 0], [0, 0.011, 0.292], 0.009), chrome),
            paint(bar([0, 0.011, 0.134], [0, 0.011, 0.488], 0.013), 0x120f0d),
            paint(bar([0, 0.019, 0.141], [0, 0.019, 0.483], 0.004), chrome),
        ]);
        mount.position.set(0.946, -0.229, z);
        mount.add(blade);
        root.add(mount);
        blades.push(blade);
    }
    root.add(seal, van, combine(cabin, { emissive: 0x201917 }), dials, column, pointer, mirror);
    let phase = 0;
    function attach(car) {
        const s = car.userData.spec;
        car.add(root);
        root.position.copy(s.driverSeat);
        van.visible = car.userData.kind === "van";
        seal.position.set(s.screenX + 0.033, s.screenY + 0.011, 0.38);
        mirror.position.set(s.screenX - 0.028, Math.min(s.screenY - 0.049, 0.248), 0.374);
        for (const blade of blades) blade.parent.rotation.z = s.rake;
    }
    function update(dt, speed, steer, rain, station = "RADIO OFF") {
        tune(station);
        moving.rotation.x = -2.64 * steer;
        pointer.rotation.x = swing * (Math.min(1, (Math.abs(speed) * mph) / 60) * 2 - 1);
        if (rain > 0.18 || phase > 0) {
            phase += dt * (0.49 + rain * 0.51);
            if (phase >= 1) phase = rain > 0.18 ? phase % 1 : 0;
        }
        const angle = -0.027 - 0.758 * (1 - Math.cos(phase * 2 * PI));
        for (const b of blades) b.rotation.x = angle;
    }
    return { root, attach, update };
}
