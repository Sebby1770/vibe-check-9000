import * as THREE from "three";

// A closed cubic B-spline. The last component describes the inward cant
// (degrees to the right of travel). The station is the flat run at x=502.
const stations = [
    [502, 1.1, -34],
    [502, 1.1, -41],
    [502, 1.1, -49],
    [502, 5.0, -57],
    [502, 26.6, -90],
    [502, 34.5, -103],
    [502, 35.4, -113, 3],
    [505, 34.6, -124, 11],
    [514, 33.2, -134, 17],
    [527, 31.2, -138, 15],
    [539, 30, -138, 11],
    [552, 28.8, -138, 16],
    [566, 27, -134, 26],
    [575, 26.7, -124, 32],
    [578, 26.2, -114, 21],
    [578, 25.6, -104, 0],
    // First drop onto the river, rising to the south turnaround.
    [578, 17.8, -94],
    [578, 4.3, -80],
    [578, 1.5, -68],
    [578, 4.3, -56],
    [578, 16.2, -42],
    [578, 19.9, -31, 8],
    [578, 20.5, -23, 28],
    [577.6, 20.6, -16, 48],
    [573.5, 20.3, -10, 53],
    [567.8, 19.9, -6.5, 54],
    [561, 19.6, -6.5, 55],
    [555, 19.0, -10, 56],
    [551.4, 18.3, -16, 48],
    [551, 16.2, -23, 27],
    [551, 13.3, -29, 9],
    // Rolling out-and-back pair of hills.
    [551, 5.9, -39],
    [551, 3.6, -48],
    [551, 6.2, -58],
    [551, 15.4, -72],
    [551, 16.1, -83, -7],
    [551, 16, -91, -28],
    [550.8, 15.7, -97.5, -52],
    [547.3, 15.4, -103, -57],
    [542, 15, -106.5, -59],
    [535.5, 14.6, -106.5, -60],
    [530.2, 14, -103, -60],
    [526.7, 12.8, -97.5, -56],
    [526.5, 10.5, -91, -31],
    [526.5, 5.1, -82],
    [526.5, 3.9, -74],
    [526.5, 6.7, -63],
    [526.5, 10.2, -54],
    [526.5, 10.8, -45],
    [526.5, 9.4, -36],
    // Trim brakes and station approach.
    [526.5, 8.4, -23, 9],
    [526.5, 7, -15, 29],
    [523, 5.5, -7, 35],
    [515, 4.5, -4.4, 38],
    [507, 3.6, -6, 35],
    [502, 2.1, -13, 24],
    [502, 1.1, -19, 3],
    [502, 1.1, -27],
];

const gravity = 9.81,
    liftSpeed = 6.25;
const { degToRad, clamp } = THREE.MathUtils;

function spline(index, u) {
    const controls = [-1, 0, 1, 2].map((i) => stations[(i + index + stations.length) % stations.length]);
    const w = [(1 - u) ** 3, 4 - 6 * u * u + 3 * u ** 3, 1 + 3 * u + 3 * u * u - 3 * u ** 3, u ** 3];
    const p = [0, 0, 0, 0];
    for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) p[j] += ((controls[k][j] || 0) * w[k]) / 6;
    return { point: new THREE.Vector3(p[0], p[1], p[2]), bank: degToRad(p[3]), index };
}

function span(samples, key, value) {
    let a = 0,
        b = samples.length - 1;
    while (a + 1 < b) {
        const m = (a + b) >> 1;
        if (samples[m][key] <= value) a = m;
        else b = m;
    }
    const t = (value - samples[a][key]) / (samples[b][key] - samples[a][key]);
    return [samples[a], samples[b], clamp(t, 0, 1)];
}

// Pre-integrate the run in metres, then interpolate by elapsed time. This avoids
// a numerical dependency on frame rate at the crest and through the brakes.
export function riptideTrack() {
    const samples = [];
    const subdivisions = 54;
    for (let i = 0; i < stations.length; i++) for (let j = 0; j < subdivisions; j++) samples.push(spline(i, j / subdivisions));
    const basis = new THREE.Matrix4(),
        count = samples.length;
    for (let i = 0; i < count; i++) {
        const here = samples[i];
        const f = samples[(i + 1) % count].point
            .clone()
            .sub(samples[(i + count - 1) % count].point)
            .normalize();
        const right = new THREE.Vector3(-f.z, 0, f.x).normalize().applyAxisAngle(f, here.bank);
        const up = right.clone().cross(f);
        here.rotation = new THREE.Quaternion().setFromRotationMatrix(basis.makeBasis(right, up, f.negate()));
    }
    samples.push({ ...samples[0] });
    const first = samples[0];
    first.s = first.speed = first.t = 0;
    let head = 0,
        crest = 0;
    for (let i = 1; i <= count; i++) {
        const a = samples[i - 1],
            b = samples[i];
        const ds = b.point.distanceTo(a.point);
        b.s = a.s + ds;
        if (b.point.y > samples[crest].point.y) crest = i;
    }
    const length = samples[count].s;
    for (let i = 1; i <= count; i++) {
        const a = samples[i - 1],
            b = samples[i],
            ds = b.s - a.s;
        const remaining = length - b.s;
        if (i <= crest) {
            b.speed = Math.min(liftSpeed, Math.sqrt(5 * b.s));
            head = b.point.y + b.speed ** 2 / (2 * gravity);
        } else {
            head -= ds * (0.008 + 0.0018 * (head - a.point.y)); // rolling resistance and quadratic drag
            let speed = Math.sqrt(2 * gravity * Math.max(1, head - b.point.y));
            if (remaining < 85) {
                // Trim before the final bank. The last 22m are the station brakes.
                const target = Math.sqrt(81 + 2 * 3.5 * Math.max(0, remaining - 55));
                speed = Math.min(speed, target, Math.sqrt(4 * remaining));
                head = b.point.y + speed ** 2 / (2 * gravity);
            }
            b.speed = speed;
        }
        b.t = a.t + (2 * ds) / (a.speed + b.speed);
    }
    const duration = samples[count].t;
    return {
        length,
        duration,
        crest: samples[crest].s,
        at(s) {
            const [a, b, u] = span(samples, "s", ((s % length) + length) % length);
            return { point: a.point.clone().lerp(b.point, u), rotation: a.rotation.clone().slerp(b.rotation, u) };
        },
        run(t) {
            const [a, b, u] = span(samples, "t", clamp(t, 0, duration));
            const speed = a.speed + (b.speed - a.speed) * u;
            return { s: a.s + (a.speed + speed) * 0.5 * u * (b.t - a.t), speed };
        },
    };
}
