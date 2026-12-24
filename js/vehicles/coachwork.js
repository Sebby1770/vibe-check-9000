/* Bodywork is lofted through cross sections. A narrow rolled shoulder catches the moving
   street lamps, and the same profile defines the shut lines, chrome and painted badges. */
import * as THREE from "three";

const { lerp } = THREE.MathUtils;
const { PI, sin, cos, abs } = Math;
const range = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));

/** Rows of xyz samples. Keep shared vertices until finish so the curved surfaces shade smoothly. */
export function loft(rows, reverse = false) {
    const width = rows[0].length,
        index = [];
    for (let i = 1; i < rows.length; i++)
        for (let j = 1; j < width; j++) {
            const a = (i - 1) * width + j - 1,
                b = a + width;
            index.push(a, b, a + 1, b, b + 1, a + 1);
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(rows.flat(2), 3));
    g.setIndex(reverse ? index.reverse() : index);
    g.computeVertexNormals();
    return g;
}

export function bar(a, b, width, depth = width) {
    const p = new THREE.Vector3(...a),
        q = new THREE.Vector3(...b);
    const direction = q.clone().sub(p);
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), direction.clone().normalize());
    return new THREE.BoxGeometry(direction.length(), width, depth)
        .applyQuaternion(rotation)
        .translate(...p.lerp(q, 0.5).toArray());
}

// Transport a small polygon along a polyline without the spline overshoot of a Catmull-Rom tube.
export function piping(points, radius, sides = 5) {
    const path = points.map((p) => new THREE.Vector3(...p));
    const binormal = new THREE.Vector3(0, 0, 1),
        normal = new THREE.Vector3(),
        tangent = new THREE.Vector3();
    const rows = path.map((p, i) => {
        tangent.subVectors(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]).normalize();
        if (abs(tangent.dot(binormal)) > 0.985) binormal.set(0, 1, 0);
        normal.crossVectors(binormal, tangent).normalize();
        binormal.crossVectors(tangent, normal).normalize();
        return range(sides, (t) =>
            p
                .clone()
                .addScaledVector(normal, cos(t * 2 * PI) * radius)
                .addScaledVector(binormal, sin(t * 2 * PI) * radius)
                .toArray(),
        );
    });
    return loft(rows, true);
}

export function oval(x, y, z, sx, sy, sz, n = 12) {
    return new THREE.SphereGeometry(1, n, 5).scale(sx, sy, sz).translate(x, y, z);
}

export function paint(g, hex) {
    const c = new THREE.Color(hex);
    const data = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < data.length; i += 3) c.toArray(data, i);
    return g.setAttribute("color", new THREE.BufferAttribute(data, 3));
}

export function coachwork(s, kind, { shell, chrome, trim, glass, enamel, decal }) {
    const { front, rear, wheels, wheelR, roof, belt } = s;
    const [back, backTop, frontTop, nose] = s.cab;
    const cab = kind === "checker",
        cop = kind === "police",
        formal = kind === "limo";
    const W = s.wid / 2,
        H = s.cabW / 2;
    const mid = cab ? -0.48 : -0.42;
    const radius = wheelR + 0.048;
    // Wheel arch lower silhouette, ordered from the trunk towards the nose.
    const arch = (x) => range(12, (t) => [x - radius * cos(PI * t), wheelR + radius * sin(PI * t)]);
    const sill = [
        [rear, 0.39],
        [rear + 0.085, 0.335],
        [rear + 0.29, 0.31],
        ...arch(wheels[1]),
        [wheels[1] + radius + 0.07, 0.296],
        [-0.6, 0.287],
        [0, 0.287],
        [0.61, 0.287],
        [nose - 0.084, 0.29],
        [nose, 0.296],
        ...arch(wheels[0]),
        [front - 0.29, 0.31],
        [front - 0.085, 0.335],
        [front, 0.39],
    ];
    const taper = (x) => Math.pow(Math.max(0, abs(x) - front + 0.7) / 0.7, 2);
    const width = (x) => W + 0.007 * cos((PI * x) / front) - 0.113 * taper(x);
    const fender = (x) => 0.037 * Math.exp(-((abs(x) - wheels[0]) ** 2) * 1.52);
    const crown = (x) => belt + fender(x) + (x < 0 ? s.fins || 0 : 0) * taper(x) - 0.069 * taper(x);
    const upper = (x, y, side) => [x, y, side * (W + 0.012)];
    const ends = {};
    for (const side of [-1, 1]) {
        // Closed lower shell, with a recessed sill and a rolled edge at the bonnet.
        const sections = sill.map(([x, y]) => {
            const z = width(x),
                h = crown(x),
                lip = Math.min(0.034, (h - y) * 0.21);
            const low = 0.72;
            const cabin = x > back + 0.012 && x < nose - 0.012;
            return [
                [x, y + 0.015, side * (z - 0.155)],
                [x, y, side * (z - 0.034)],
                [x, y + lip, side * (z - 0.014)],
                [x, lerp(y, h, low), side * z],
                [x, h - 0.062, side * (z - 0.006)],
                [x, h - 0.025, side * (z - 0.035)],
                [x, h - 0.004, side * (z - 0.087)],
                [x, h, side * (z - 0.151)],
                [x, lerp(h, belt + 0.014 - 0.102 * taper(x), 0.52), side * (z - 0.24)],
                [x, cabin ? 0.418 : belt + 0.014 - 0.102 * taper(x), side * (z - 0.257)],
                [x, cabin ? 0.418 : belt + 0.041 - 0.112 * taper(x), 0],
            ];
        });
        // Keep the crown's lateral tangent monotone at the wheel openings.
        for (const row of sections) row[3][1] = Math.min(row[3][1], row[4][1] - 0.022);
        shell.push(loft(sections, side < 0));
        ends[side] = [sections[0], sections[sections.length - 1]];
        for (const wx of wheels) {
            const lip = arch(wx).map(([x, y]) => [x, y + 0.026, side * (width(x) - 0.004)]);
            chrome.push(piping(lip, 0.012, 4));
        }
        // Continuous brightwork highlights the length of each fender. The taxi checks sit on the same curve.
        const bandY = belt - 0.133;
        const along = (x, y) => upper(x, y, side);
        const strip = (y, offset = 0) =>
            range(16, (t) => {
                const x = lerp(rear + 0.19, front - 0.19, t);
                return [x, y + 0.022 * cos((t - 0.5) * PI) + offset, side * (width(x) + 0.005)];
            });
        chrome.push(piping(strip(bandY, cab ? -0.013 : 0.028), cab ? 0.009 : 0.016));
        if (cab) {
            chrome.push(piping(strip(bandY, 0.087), 0.009));
            const low = strip(bandY),
                high = strip(bandY, 0.082);
            decal(
                "checks",
                low.map((p, i) => [p, high[i]]),
                side < 0,
            );
            const x = 0.035;
            decal(
                "cab",
                [
                    [along(x - 0.226, 0.443), along(x - 0.226, 0.838)],
                    [along(x + 0.226, 0.443), along(x + 0.226, 0.838)],
                ],
                side < 0,
            );
        }
        if (cop) {
            const door = range(7, (t) => {
                const x = lerp(-0.992, 0.84, t);
                return [
                    [x, 0.367, side * (W + 0.012)],
                    [x, 0.845, side * (W + 0.012)],
                ];
            });
            enamel.push(loft(door, side < 0));
            decal(
                "shield",
                [
                    [
                        [-0.14, 0.424, side * (W + 0.014)],
                        [-0.14, 0.789, side * (W + 0.014)],
                    ],
                    [
                        [0.23, 0.424, side * (W + 0.014)],
                        [0.23, 0.789, side * (W + 0.014)],
                    ],
                ],
                side < 0,
            );
        }
        chrome.push(bar([-0.94, 0.335, side * (W - 0.006)], [0.95, 0.335, side * (W - 0.006)], 0.024, 0.026));
        for (const x of [mid + 0.16, mid - 0.41]) {
            chrome.push(oval(x, 0.79, side * (W + 0.032), 0.078, 0.015, 0.021, 9));
            chrome.push(bar([x - 0.037, 0.79, side * (W - 0.007)], [x - 0.037, 0.79, side * (W + 0.029)], 0.019));
        }
        for (const x of [mid, nose - 0.04]) {
            trim.push(paint(bar([x, 0.355, side * (W - 0.001)], [x, 0.945, side * (W + 0.005)], 0.009, 0.015), 0x221b17));
        }

        // Curved side windows slant in towards the rain gutters. The thin vent posts
        // interrupt their reflection and frame the triangular quarter glass.
        const sideWindow = (a, b, t) => [
            lerp(a, b, t),
            lerp(belt + 0.015, roof - 0.038, t),
            side * (H - 0.098 * t + 0.029 * sin(t * PI)),
        ];
        const rearPost = (t) => sideWindow(back, backTop, t),
            frontPost = (t) => sideWindow(nose, frontTop, t);
        const sideRows = range(4, (t) => [rearPost(t), frontPost(t)]);
        glass.push(loft(sideRows, side > 0));
        const profile = (position, r) => range(4, (t) => position(t).map((p, i) => (i === 2 ? p + side * r : p)));
        for (const [position, r] of [
            [rearPost, 0.062],
            [frontPost, 0.034],
            [(t) => sideWindow(mid, mid + 0.016, t), 0.038],
        ]) {
            const post = profile(position, 0.008);
            shell.push(piping(post, r, 7));
            chrome.push(piping(profile(position, r + 0.006), 0.012, 4));
        }
        const quarter = (t) => sideWindow(nose - 0.24, frontTop - 0.085, t);
        chrome.push(piping(profile(quarter, 0.005), 0.011, 4));
        chrome.push(bar([back - 0.04, belt + 0.033, side * H], [nose + 0.05, belt + 0.033, side * H], 0.027, 0.046));
        trim.push(
            paint(
                bar(
                    [backTop - 0.04, roof - 0.03, side * (H - 0.081)],
                    [frontTop + 0.045, roof - 0.03, side * (H - 0.081)],
                    0.071,
                    0.06,
                ),
                0x241c1b,
            ),
        );
        chrome.push(
            bar(
                [backTop - 0.04, roof - 0.045, side * (H - 0.049)],
                [frontTop + 0.045, roof - 0.045, side * (H - 0.049)],
                0.019,
                0.018,
            ),
        );
        chrome.push(bar([nose - 0.23, belt + 0.063, side * H], [nose - 0.21, belt + 0.143, side * (W + 0.079)], 0.022));
        chrome.push(oval(nose - 0.21, belt + 0.143, side * (W + 0.079), 0.036, 0.055, 0.068, 8));
    }
    for (const i of [0, 1]) {
        // Close each end along the very same sections used for the fenders.
        const perimeter = [...ends[-1][i].slice(1), ...ends[1][i].slice(1, -1).reverse()];
        const pts = perimeter.map(([x, y, z]) => new THREE.Vector2(z, y));
        const panel = new THREE.ShapeGeometry(new THREE.Shape(pts));
        panel.rotateY(i ? PI / 2 : -PI / 2).translate(i ? front : rear, 0, 0);
        shell.push(panel);
    }
    // Convex windscreen and rear window. One-sided glass stays clear from the driver's seat.
    for (const isFront of [false, true]) {
        const a = isFront ? nose : back,
            b = isFront ? frontTop : backTop;
        const profile = (t) =>
            range(8, (u) => [
                lerp(a, b, t) + (isFront ? 1 : -1) * sin(u * PI) * (0.082 + 0.032 * sin(PI * t)),
                lerp(belt + 0.015, roof - 0.037, t),
                (u * 2 - 1) * (H - 0.098 * t + 0.029 * sin(t * PI)),
            ]);
        glass.push(loft(range(4, profile), !isFront));
        chrome.push(piping(profile(0.025), 0.015), piping(profile(0.985), 0.016));
    }
    // Crown and sloped edges of the roof.
    const roofSurface = range(10, (t) => {
        const edge = abs(t * 2 - 1),
            u = H - 0.064;
        return range(12, (q) => {
            const r = q * 2 - 1;
            return [
                lerp(backTop - 0.022, frontTop + 0.022, t) + (t * 2 - 1) * (0.119 * (1 - r * r) + 0.012),
                roof + 0.086 - 0.11 * r ** 6 - 0.052 * edge ** 4 - 0.021 * r * r,
                u * r * (1 - 0.019 * edge ** 4),
            ];
        });
    });
    const roofFinish = formal ? shell : enamel;
    roofFinish.push(loft(roofSurface, true));
    // The headliner is its own inward face. It shades the windows without double-sided glass.
    trim.push(paint(loft(roofSurface.map((row) => row.map(([x, y, z]) => [x, y - 0.017, z]))), 0x302625));
    for (const [edge, outward] of [
        [roofSurface[0], false],
        [roofSurface[10], true],
    ]) {
        roofFinish.push(
            loft(
                edge.map(([x, y, z]) => [
                    [x, roof - 0.049, z],
                    [x, y, z],
                ]),
                outward,
            ),
        );
    }
    for (const side of [-1, 1]) {
        const gutter = roofSurface.map((row) => row[side > 0 ? 12 : 0]);
        roofFinish.push(
            loft(
                gutter.map(([x, y, z]) => [
                    [x, roof - 0.06, z],
                    [x, y, z],
                ]),
                side < 0,
            ),
        );
        chrome.push(piping(gutter, 0.014, 4));
    }

    // Seats, valance, boot lid ornament and the long raised hood spear.
    const leather = cab ? 0x633725 : 0x692423;
    for (const x of [mid, back + 0.172]) {
        trim.push(paint(oval(x, belt + 0.012, 0, 0.093, 0.165, H - 0.064, 12), leather));
        trim.push(paint(new THREE.BoxGeometry(0.118, 0.13, 2 * H - 0.24).translate(x, belt + 0.038, 0), leather));
        chrome.push(bar([x - 0.065, belt + 0.093, -H + 0.17], [x - 0.065, belt + 0.093, H - 0.17], 0.012));
        trim.push(paint(new THREE.BoxGeometry(0.128, 0.459, 2 * H - 0.194).translate(x, belt - 0.195, 0), leather));
        trim.push(paint(new THREE.BoxGeometry(0.45, 0.123, 2 * H - 0.177).translate(x + 0.175, 0.531, 0), leather));
    }
    trim.push(paint(new THREE.BoxGeometry(0.247, 0.357, 2 * H - 0.196).translate(nose - 0.21, belt - 0.165, 0), 0x241b1b));
    trim.push(paint(new THREE.BoxGeometry(s.len - 0.39, 0.15, s.wid - 0.4).translate(0, 0.31, 0), 0x111014));
    chrome.push(
        piping(
            range(9, (t) => {
                const x = lerp(nose + 0.07, front - 0.09, t);
                return [x, belt + 0.049 - 0.112 * taper(x), 0];
            }),
            0.014,
        ),
    );
    chrome.push(oval(front - 0.34, belt + 0.074, 0, 0.147, 0.026, 0.027));
    chrome.push(bar([front - 0.342, belt + 0.063, -0.108], [front - 0.342, belt + 0.063, 0.108], 0.014, 0.024));
    chrome.push(bar([rear - 0.025, 0.772, -0.378], [rear - 0.025, 0.772, 0.378], 0.032, 0.047));
    chrome.push(oval(rear - 0.055, 0.772, 0, 0.025, 0.056, 0.094, 9));
    chrome.push(bar([rear - 0.072, 0.77, 0], [rear - 0.072, 0.68, 0.133], 0.019));
    chrome.push(bar([rear - 0.072, 0.77, 0], [rear - 0.072, 0.68, -0.133], 0.019));
}

// The commercial fleet uses a more upright profile. Keep the arches in front-to-back order
// around the sill so that the triangulator never connects the top corners across the wheels.
export function commercial(s, kind, { shell, trim, chrome, enamel, decal }) {
    const bus = kind === "bus",
        { front, rear, roof, wheelR } = s,
        w = s.wid / 2;
    const upper = bus
        ? [
              [rear, 0.33],
              [rear, 2.72],
              [rear + 0.1, 2.91],
              [rear + 0.3, 2.98],
              [front - 0.32, 2.98],
              [front - 0.18, 2.92],
              [front - 0.1, 2.83],
              [front - 0.06, 1.5],
              [front - 0.06, 0.33],
          ]
        : [
              [rear, 0.33],
              [rear, 1.93],
              [rear + 0.08, 2.027],
              [rear + 0.27, 2.061],
              [0.21, 2.061],
              [0.45, 1.986],
              [0.51, 1.907],
              [1.04, 1.22],
              [2.04, 1.12],
              [2.23, 1.065],
              [front - 0.061, 0.9],
              [front - 0.061, 0.33],
          ];
    const arch = (x) => range(12, (t) => [x + cos(t * PI) * (wheelR + 0.096), wheelR + sin(t * PI) * (wheelR + 0.096)]);
    const outline = [...upper, ...arch(s.wheels[0]), ...arch(s.wheels[1])];
    const body = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(...p))), {
        depth: s.wid - 0.12,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 3,
    });
    shell.push(body.translate(0, 0, -w + 0.06));
    trim.push(paint(new THREE.BoxGeometry(s.len - 0.45, 0.17, s.wid - 0.39).translate(0, 0.31, 0), 0x191619));
    const frame = (a, b) => chrome.push(bar(a, b, 0.021));
    for (const side of [-1, 1]) {
        const z = side * (w + 0.021);
        if (bus) {
            enamel.push(new THREE.BoxGeometry(s.len - 0.23, 1.174, 0.012).translate(0, 2.196, side * (w + 0.008)));
            for (let i = 0; i < 9; i++) {
                const x = -4.65 + i * 1.075;
                const door = i === 8 || i === 3;
                const height = door ? 1.98 : 0.884,
                    y = door ? 1.613 : 2.193;
                trim.push(paint(new THREE.BoxGeometry(0.975, height, 0.015).translate(x, y, z), 0x162329));
                for (const sign of [-1, 1]) {
                    frame([x + sign * 0.48, y - height / 2, z], [x + sign * 0.48, y + height / 2, z]);
                    frame([x - 0.48, y + (sign * height) / 2, z], [x + 0.48, y + (sign * height) / 2, z]);
                }
                frame([x - 0.48, 2.375, z], [x + 0.48, 2.375, z]);
                if (door) frame([x, 0.625, z], [x, 2.61, z]);
                else trim.push(paint(new THREE.BoxGeometry(0.893, 0.073, 0.017).translate(x, 2.52, z + side * 0.005), 0xdabc83));
            }
            const tx = -0.31;
            decal(
                "express",
                [tx - 0.27, tx + 0.27].map((x) => [
                    [x, 0.963, z],
                    [x, 1.5, z],
                ]),
                side < 0,
            );
            for (const dy of [1.575, 1.67, 2.762]) frame([rear + 0.07, dy, z], [front - 0.07, dy, z]);
            for (const x of [-4.7, -0.1, 2.7])
                for (let i = 0; i < 4; i++) frame([x - 0.45, 0.412 + i * 0.087, z], [x + 0.45, 0.412 + i * 0.087, z]);
        } else {
            const four = [
                [0.067, 1.309],
                [0.067, 1.927],
                [0.461, 1.914],
                [0.89, 1.308],
            ];
            const points = four.map(([x, y]) => [x, y, z]);
            trim.push(
                paint(
                    loft(
                        [
                            [points[0], points[1]],
                            [points[3], points[2]],
                        ],
                        side < 0,
                    ),
                    0x152632,
                ),
            );
            chrome.push(piping([...points, points[0]], 0.02));
            frame([0.575, 1.302, z], [0.34, 1.922, z]);
            frame([-0.04, 0.349, z], [-0.04, 1.98, z]);
            frame([-0.007, 1.156, z], [0.156, 1.156, z]);
            frame([rear + 0.08, 0.89, z], [front - 0.16, 0.89, z]);
            frame([rear + 0.08, 0.991, z], [front - 0.16, 0.991, z]);
            decal(
                "delivery",
                [-2.17, -0.172].map((x) => [
                    [x, 1.098, z],
                    [x, 1.893, z],
                ]),
                side < 0,
            );
        }
        trim.push(
            paint(new THREE.BoxGeometry(0.03, 0.521, w - 0.18).translate(rear - 0.079, roof - 0.49, side * (w * 0.49)), 0x202422),
        );
        frame([rear - 0.087, 0.454, 0], [rear - 0.087, roof - 0.14, 0]);
    }
    const topX = bus ? front - 0.025 : 0.548,
        lowX = bus ? front + 0.034 : 1.137;
    const topY = bus ? 2.63 : 1.966,
        lowY = bus ? 1.669 : 1.323;
    const window = [-1, 1].map((i) => [
        [lowX, lowY, i * (w - 0.157)],
        [topX, topY, i * (w - 0.157)],
    ]);
    trim.push(paint(loft(window, true), 0x11212e));
    for (const [a, b] of window) frame(a, b);
    for (const i of [0, 1]) frame(window[0][i], window[1][i]);
    frame([topX, topY, 0], [lowX, lowY, 0]);
    if (bus) trim.push(paint(new THREE.BoxGeometry(0.14, 0.283, 1.89).translate(front - 0.057, 2.782, 0), 0x171a1e));
}
