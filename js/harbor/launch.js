/* The Bluebird. Local -Z runs toward the bow, the loaded waterline is y=0. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { boxBatch } from "../interiors/batch.js";
import { createHuman, animateHuman } from "../human.js";
import { loft, oval, piping } from "../vehicles/coachwork.js";
import { mahogany, nameplate } from "./launch-art.js";

const { PI, sin, cos, pow, abs, max } = Math,
    { lerp, clamp } = THREE.MathUtils;
const sides = [-1, 1],
    finishes = [0x00b8b2, 0xe84927, 0x173169];
const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tint = (material, color) => ({ material, tint: new THREE.Color(color) });
function surface(n, m, f, uv = (x, y, z, u, v) => [u, v]) {
    const rows = range(m, (v) => range(n, (u) => f(u, v)));
    const g = loft(rows);
    g.setAttribute(
        "uv",
        new THREE.Float32BufferAttribute(
            rows.flatMap((row, j) => row.flatMap(([x, y, z], i) => uv(x, y, z, i / n, j / m))),
            2,
        ),
    );
    return g;
}
const section = (x, y, w, h) => (a, b, c, u, v) => [(x + u * w) / 1024, 1 - (y + (1 - v) * h) / 1024];
const deckUV = (x, y, z) => [0.5 + x / 2.22, 0.5 - z / 6.44];
const stripUV = (x, y, z) => [0.69 - y / 2.22, 0.5 - z / 6.44];

export function createLaunch({ low = false } = {}) {
    const root = new THREE.Group();
    root.name = "Bluebird • 1954 runabout";
    const helm = V(-0.403, 1.061, 0.439);
    const b = boxBatch();
    const standard = (props) => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, ...props });
    const timber = mahogany(low),
        art = new THREE.MeshBasicMaterial({ map: nameplate(low), side: THREE.DoubleSide });
    const woodProps = {
        map: timber,
        roughness: 0.24,
        metalness: 0.08,
        emissiveMap: timber,
        emissive: 0x704734,
        side: THREE.DoubleSide,
        vertexColors: true,
    };
    const wood = low
        ? standard(woodProps)
        : new THREE.MeshPhysicalMaterial({ ...woodProps, clearcoat: 0.85, clearcoatRoughness: 0.17 });
    const upholstery = standard({ roughness: 0.56, emissive: 0x100c0a });
    const enamel = standard({ roughness: 0.28, metalness: 0.13 });
    const steel = standard({ roughness: 0.19, metalness: 0.61, envMapIntensity: 1.85, emissive: 0x373333 });
    const lights = new THREE.MeshBasicMaterial({ vertexColors: true });
    const chrome = tint(steel, 0xe4eff9),
        gold = tint(steel, 0xffc573),
        ivory = tint(upholstery, 0xffecc9),
        rubber = tint(upholstery, 0x16191e),
        teak = tint(wood, 0xcea07c),
        red = tint(lights, 0xff3616);
    const solid = (m, g) => b.geo(m, g, 0, 0, 0);
    const tube = (m, points, r) => solid(m, piping(points, r, low ? 5 : 8));
    const cushion = (m, x, y, z, w, h, d, r, rx = 0) =>
        b.geo(m, new RoundedBoxGeometry(w, h, d, 1, r), x, y, z, 1, 1, 1, 0, rx);
    // The sheer line rises at the stem. The chine is narrowed near the water
    // and the keel sweeps aft, to leave a raked bow rather than a vertical cutoff.
    const bow = -3.14,
        stern = 2.86,
        forward = -0.76,
        aft = 1.55;
    const beam = (z) => 1.055 - 1.026 * pow(max(0, -z) / 3.14, 2.28) - 0.163 * pow(max(z, 0) / 2.86, 2.3);
    const sheer = (z) => 0.734 + 0.179 * pow(max(0, -z) / 3.14, 2.5) - (0.081 * max(z, 0)) / 2.86;
    const crown = (z, x) => sheer(z) + 0.064 * (1 - (x / 1.055) ** 2);
    const chine = (z, k, s) => [
        s * beam(z) * (1 - 0.049 * k - 0.36 * pow(max(0, k - 0.68), 2)),
        sheer(z) - k * (sheer(z) + 0.172),
        z + 0.38 * pow(max(0, -z) / 3.14, 4) * k - ((0.061 * max(0, z)) / 2.86) * k,
    ];
    const stations = low ? 22 : 38;
    for (const side of sides) {
        // White boot stripe and a fine gold pinstripe above the painted flank.
        for (const [m, a, d] of [
            [wood, 0, 0.249],
            [ivory, 0.249, 0.277],
            [enamel, 0.277, 0.314],
            [gold, 0.314, 0.328],
            [enamel, 0.328, 0.702],
            [ivory, 0.702, 0.778],
            [rubber, 0.778, 1],
        ]) {
            solid(
                m,
                surface(stations, 2, (u, v) => chine(lerp(bow, stern, u), lerp(a, d, v), side), stripUV),
            );
        }
        for (const k of [0, 0.25, 0.78])
            tube(
                k === 0 ? chrome : gold,
                range(stations, (u) => chine(lerp(bow, stern, u), k, side)),
                k === 0 ? 0.023 : 0.009,
            );
        // Flared spray rails.
        tube(
            chrome,
            range(16, (u) => chine(lerp(-2.88, 2.78, u), 0.48 + 0.209 * Math.sqrt(u), side)),
            0.016,
        );
        solid(
            rubber,
            surface(stations, 1, (u, v) => {
                const [x, y, z] = chine(lerp(bow, stern, u), 1, side);
                return [x * v, y - 0.198 * (1 - v), z];
            }),
        );
    }
    for (const end of [bow, stern]) {
        solid(
            wood,
            surface(
                2,
                10,
                (u, v) => {
                    const [x, y, z] = chine(end, v, 1);
                    return [(2 * u - 1) * x, y, z];
                },
                (x, y) => [0.68 - y / 2.22, 0.5 + x / 4],
            ),
        );
        solid(
            wood,
            surface(
                12,
                1,
                (u, v) => {
                    const x = (2 * u - 1) * beam(end);
                    return [x, lerp(sheer(end), crown(end, x), v), end];
                },
                (x, y) => [0.68 - y / 2.22, 0.5 + x / 4],
            ),
        );
        for (const s of sides)
            tube(
                chrome,
                range(10, (v) => chine(end, v, s)),
                0.018,
            );
        tube(chrome, [chine(end, 0, -1), chine(end, 0, 1)], 0.016);
    }
    tube(
        chrome,
        range(6, (u) => {
            const [, y, z] = chine(bow, u, 1);
            return [0, y, z];
        }),
        0.044,
    );
    // Two open wells for the helm chairs and rear bench. A continuous
    // bookmatched border runs around the planking and along the hatch.
    const width = 0.839;
    function deck(z0, z1, left, right, segments) {
        solid(
            wood,
            surface(
                8,
                segments,
                (u, v) => {
                    const z = lerp(z0, z1, v),
                        x = lerp(left(z), right(z), u);
                    return [x, crown(z, x), z];
                },
                deckUV,
            ),
        );
    }
    deck(bow, forward, (z) => -beam(z), beam, stations);
    deck(aft, stern, (z) => -beam(z), beam, 14);
    solid(
        teak,
        surface(
            10,
            1,
            (u, v) => {
                const x = (2 * u - 1) * width;
                return [x, crown(aft, x) * v, aft];
            },
            (x, y) => [0.68 - y / 2.22, 0.5 + x / 4],
        ),
    );
    for (const side of sides) {
        deck(
            forward,
            aft,
            () => side * width,
            (z) => side * beam(z),
            16,
        );
        for (const k of [0.945, 0.91])
            tube(
                gold,
                range(stations, (u) => {
                    const z = lerp(bow, stern, u),
                        x = side * k * beam(z);
                    return [x, crown(z, x) + 0.003, z];
                }),
                0.005,
            );
        solid(
            teak,
            surface(
                1,
                8,
                (u, v) => {
                    const z = lerp(forward, aft, v);
                    return [side * width, lerp(-0.03, crown(z, width), u), z];
                },
                stripUV,
            ),
        );
        tube(
            ivory,
            range(9, (u) => {
                const z = lerp(forward, aft, u);
                return [width * side, crown(z, width), z];
            }),
            0.025,
        );
        cushion(enamel, side * 0.824, 0.408, 0.41, 0.078, 0.519, 2.14, 0.038);
        for (let i = 0; i < 2; i++)
            tube(
                gold,
                [
                    [side * 0.78, 0.409 - 0.029 * i, -0.62],
                    [side * 0.78, 0.409 - 0.029 * i, 1.39],
                ],
                0.005,
            );
        // Chrome side badges on the hull. The relief follows the tapered flank.
        const panel = (u, v) => {
            const [x, y, z] = chine(1.43 + u * 0.934, 0.385 + 0.221 * v, side);
            return [x + side * 0.008, y, z];
        };
        solid(
            art,
            surface(8, 1, (u, v) => panel(side > 0 ? 1 - u : u, 1 - v), section(0, 454, 1024, 271)),
        );
        for (let i = 0; i < 3; i++) {
            const stripe = 0.4 + 0.08 * i;
            tube(
                gold,
                range(7, (u) => chine(lerp(0.62 + i * 0.18, 1.35, u), stripe, side)),
                0.008,
            );
        }
        tube(
            chrome,
            [
                [side * 0.774, 0.51, -0.481],
                [side * 0.744, 0.51, -0.44],
                [side * 0.744, 0.51, -0.17],
                [side * 0.774, 0.51, -0.126],
            ],
            0.015,
        );
        // Dished engine vents and retaining hinges on the sun deck.
        for (const z of [1.727, 2.52]) {
            const y = crown(z, 0.57);
            b.box(gold, side * 0.57, y + 0.009, z, 0.116, 0.019, 0.058, 0, 0, -side * 0.066);
            b.cyl(chrome, side * 0.57, y + 0.019, z, 0.011, 0.011, 0.078, 8, PI / 2, PI / 2);
            for (const x of [0.535, 0.605]) b.cyl(chrome, side * x, crown(z, x) + 0.02, z, 0.008, 0.008, 0.004, 7);
        }
        for (let j = 0; j < 7; j++) {
            const z = 1.82 + j * 0.088,
                y = crown(z, 0.343);
            solid(chrome, oval(side * 0.343, y + 0.003, z, 0.175, 0.032, 0.044));
            solid(rubber, oval(side * 0.343, y + 0.002, z + 0.015, 0.158, 0.021, 0.044));
        }
        tube(
            rubber,
            [
                [side * 0.571, crown(1.648, 0.571), 1.648],
                [side * 0.571, crown(2.612, 0.571), 2.612],
            ],
            0.007,
        );
        for (const z of [-1.32, 2.36]) {
            const x = (beam(z) - 0.097) * side,
                y = crown(z, x);
            for (const off of [-0.047, 0.047]) b.cyl(chrome, x, y + 0.026, z + off, 0.012, 0.021, 0.054, 9);
            solid(chrome, oval(x, y + 0.057, z, 0.024, 0.015, 0.125));
        }
        for (const z of [1.816, 2.399]) b.cyl(gold, side * 0.683, crown(z, 0.683) + 0.049, z, 0.013, 0.022, 0.105, 9);
        tube(
            chrome,
            range(13, (u) => {
                const z = 1.786 + u * 0.642;
                return [side * 0.683, crown(z, 0.683) + 0.1, z];
            }),
            0.013,
        );
        for (const z of [1.786, 2.428]) solid(chrome, oval(side * 0.683, crown(z, 0.683) + 0.1, z, 0.013, 0.013, 0.014));
        // Bow grab rail, short enough to stay below the pilot's sight line.
        tube(
            chrome,
            range(16, (u) => {
                const z = -2.35 + u * 0.875,
                    x = (beam(z) - 0.082) * side;
                return [x, crown(z, x) + 0.117 * Math.pow(Math.sin(u * PI), 0.46), z];
            }),
            0.014,
        );
        b.cyl(chrome, side * 0.696, 0.282, 2.861, 0.076, 0.063, 0.159, 16, 0, PI / 2);
        b.cyl(rubber, side * 0.696, 0.282, 2.944, 0.06, 0.06, 0.008, 16, 0, PI / 2);
        for (const r of [0.813, 0.736])
            tube(
                chrome,
                [
                    [side * r, 0.05, 2.858],
                    [side * r, 0.471, 2.855],
                    [side * r, 0.645, 2.832],
                ],
                0.014,
            );
        // Split navigation lanterns at the stem.
        solid(
            tint(lights, side < 0 ? 0xff1526 : 0x10ef9c),
            oval(0.044 * side, crown(-2.645, 0) + 0.046, -2.645, 0.048, 0.04, 0.074),
        );
    }
    for (const z of [1.648, 2.612])
        tube(
            rubber,
            range(14, (u) => {
                const x = (2 * u - 1) * 0.571;
                return [x, crown(z, x) + 0.002, z];
            }),
            0.005,
        );
    for (const s of sides) {
        // Coachline and countersunk brass catches alongside the king plank.
        tube(
            ivory,
            range(20, (u) => {
                const z = lerp(-2.88, -0.821, u),
                    x = s * 0.063;
                return [x, crown(z, x), z];
            }),
            0.007,
        );
        for (const z of [-2.356, -1.699, -1.044]) b.cyl(gold, s * 0.036, crown(z, 0.036) + 0.004, z, 0.012, 0.012, 0.008, 8);
    }
    solid(chrome, oval(0, crown(-2.645, 0) + 0.082, -2.645, 0.086, 0.028, 0.095));
    for (const [z, r] of [
        [-2.82, 0.057],
        [2.02, 0.039],
    ]) {
        const y = crown(z, 0);
        b.cyl(chrome, 0, y + r, z, r * 0.62, r * 0.78, r * 2.1);
        b.cyl(gold, 0, y + r * 2, z, r, r, 0.025);
    }
    tube(
        chrome,
        range(19, (u) => {
            const z = lerp(bow, forward, u);
            return [0, crown(z, 0), z];
        }),
        0.016,
    );
    for (const z of [forward, aft, stern])
        tube(
            chrome,
            range(15, (u) => {
                const x = (u * 2 - 1) * (z === stern ? beam(z) : width);
                return [x, crown(z, x), z];
            }),
            0.013,
        );
    b.box(rubber, 0, 0.047, 0.392, width * 2, 0.158, 2.274);
    for (const side of sides) {
        for (let i = 0; i < 7; i++) {
            const x = side * (0.175 + i * 0.075);
            b.box(tint(upholstery, 0x35312e), x, 0.125, -0.31, 0.052, 0.016, 0.662);
        }
    }
    // Piped and pleated upholstery.
    function seat(x, z, w, pleats) {
        cushion(ivory, x, 0.181, z - 0.219, w, 0.231, 0.537, 0.072);
        cushion(enamel, x, 0.292, z - 0.216, w - 0.066, 0.094, 0.434, 0.042);
        cushion(ivory, x, 0.494, z, w, 0.547, 0.15, 0.069, 0.168);
        cushion(enamel, x, 0.502, z - 0.03, w - 0.093, 0.45, 0.147, 0.07, 0.168);
        for (let i = 0; i < pleats; i++) {
            const span = (w - 0.145) / pleats;
            cushion(ivory, x + (i - (pleats - 1) * 0.5) * span, 0.516, z - 0.09, span - 0.005, 0.333, 0.074, 0.034, 0.168);
        }
        tube(
            gold,
            [
                [x - w * 0.343, 0.686, z + 0.12],
                [x + w * 0.343, 0.686, z + 0.12],
            ],
            0.009,
        );
        if (z < aft - 0.2) {
            cushion(enamel, x, 0.513, z + 0.089, w - 0.126, 0.28, 0.042, 0.02, 0.168);
            tube(
                gold,
                [
                    [x - w * 0.318, 0.617, z + 0.137],
                    [x + w * 0.318, 0.617, z + 0.137],
                ],
                0.006,
            );
            for (let i = 0; i < 5; i++)
                b.box(ivory, x, 0.585 - 0.033 * i, z + 0.126 - 0.006 * i, 0.255 - i * 0.042, 0.012, 0.012);
        }
    }
    seat(-0.403, 0.636, 0.737, 7);
    seat(0.403, 0.636, 0.737, 7);
    seat(0, 1.459, 1.559, 16);
    // Cambered compound windshield, with a polished metal frame.
    const glass = new THREE.MeshStandardMaterial({
        color: 0x99edff,
        opacity: 0.12,
        roughness: 0.09,
        metalness: 0.17,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
    });
    function screen(u, v) {
        const s = u * 2 - 1,
            x = s * (0.962 - 0.051 * v),
            side = abs(s);
        const z = -0.927 + 0.205 * side ** 2 + 0.54 * side ** 7 + 0.225 * v;
        return [x, crown(z, x) + v * (0.482 - 0.46 * side ** 6), z];
    }
    solid(glass, surface(36, 6, screen));
    for (const k of [0, 1])
        tube(
            chrome,
            range(36, (u) => screen(u, k)),
            k === 0 ? 0.021 : 0.014,
        );
    for (const u of [0.08, 0.5, 0.92])
        tube(
            chrome,
            range(5, (v) => screen(u, v)),
            0.015,
        );
    // The transom badge is set proud of the raked timber.
    solid(
        art,
        surface(1, 1, (u, v) => [(u - 0.5) * 1.118, 0.298 + 0.29 * v, stern - 0.013 + 0.017 * v], section(0, 454, 1024, 271)),
    );
    tube(
        gold,
        [
            [0.014, 0.705, 2.74],
            [0.014, 1.369, 2.833],
        ],
        0.014,
    );
    solid(gold, oval(0.014, 1.373, 2.834, 0.034, 0.034, 0.034));
    const pennant = new THREE.Mesh(
        surface(16, 2, (u, v) => [0.014, v, 2.83 + u * 0.52], section(0, 731, 1024, 293)),
        art,
    );
    pennant.frustumCulled = false;
    root.add(pennant);
    const cloth = pennant.geometry.attributes.position;

    // A lacquered dashboard with four ivory pull knobs and a brass throttle.
    solid(
        wood,
        surface(
            16,
            1,
            (u, v) => {
                const x = (2 * u - 1) * width;
                return [x, crown(forward, x) * v, forward];
            },
            (x, y) => [0.68 - y / 2.22, 0.5 + x / 4],
        ),
    );
    tube(
        steel,
        range(13, (u) => {
            const x = (2 * u - 1) * width;
            return [x, crown(forward, x), forward + 0.024];
        }),
        0.019,
    );
    tube(
        gold,
        [
            [-0.801, 0.414, -0.643],
            [0.801, 0.414, -0.643],
        ],
        0.008,
    );
    cushion(enamel, 0, 0.585, -0.69, 1.619, 0.347, 0.081, 0.032);
    cushion(steel, 0.338, 0.581, -0.643, 0.789, 0.278, 0.041, 0.016);
    cushion(wood, 0.338, 0.581, -0.632, 0.739, 0.238, 0.047, 0.014);
    solid(
        art,
        surface(1, 1, (u, v) => [0.338 + (u - 0.5) * 0.511, 0.628 + (v - 0.5) * 0.137, -0.604], section(462, 290, 552, 154)),
    );
    tube(
        chrome,
        [
            [-0.721, 0.775, -0.706],
            [0.721, 0.775, -0.706],
        ],
        0.009,
    );
    for (let i = 0; i < 5; i++) {
        const x = 0.13 + 0.1 * i;
        b.cyl(gold, x, 0.514, -0.59, 0.021, 0.019, 0.055, 10, 0, PI / 2);
        solid(i === 2 ? red : ivory, oval(x, 0.514, -0.564, 0.03, 0.03, 0.015));
    }
    cushion(chrome, -0.036, 0.308, 0.19, 0.112, 0.22, 0.321, 0.04);
    tube(
        chrome,
        [
            [-0.036, 0.41, 0.204],
            [-0.036, 0.51, 0.103],
        ],
        0.008,
    );
    solid(ivory, oval(-0.036, 0.51, 0.103, 0.027, 0.027, 0.024));
    const pointers = [];
    const ring = (r, d) => new THREE.TorusGeometry(r, d, low ? 5 : 8, low ? 28 : 46);
    const face = (x, y, r, sx, sy, s) => {
        b.cyl(chrome, x, y, -0.651, r * 1.12, r * 1.1, 0.083, low ? 20 : 40, 0, PI / 2);
        const plate = new THREE.CircleGeometry(r, low ? 22 : 48);
        const uv = plate.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
            uv.setXY(i, (sx + s * (2 * uv.getX(i) - 1)) / 1024, 1 - (sy + s * (1 - 2 * uv.getY(i))) / 1024);
        }
        b.geo(art, plate, x, y, -0.605);
        b.geo(gold, ring(r * 1.038, r * 0.055), x, y, -0.607);
        solid(chrome, oval(x, y, -0.586, r * 0.114, r * 0.114, 0.009));
        const needle = new THREE.Mesh(
            new THREE.BoxGeometry(r * 0.055, r, 0.005).translate(0, r * 0.349, 0),
            new THREE.MeshBasicMaterial({ color: 0xff4827 }),
        );
        needle.position.set(x, y, -0.592);
        root.add(needle);
        pointers.push(needle);
    };
    face(helm.x, 0.614, 0.129, 225, 225, 220);
    face(helm.x - 0.229, 0.612, 0.073, 590, 145, 140);
    face(helm.x + 0.229, 0.612, 0.073, 879, 145, 140);
    // Narrow horn ring and three cast spokes. The column leans forward
    // while the steering wheel turns on its own local axis.
    const column = new THREE.Group(),
        rim = new THREE.Group();
    column.position.set(helm.x, 0.545, -0.114);
    column.rotation.x = -0.388;
    root.add(column);
    column.add(rim);
    tube(rubber, [[helm.x, 0.342, -0.707], column.position.toArray()], 0.032);
    const wheeler = boxBatch();
    const wheelMat = standard({ roughness: 0.24, metalness: 0.29, emissive: 0x26180c });
    const horn = tint(wheelMat, 0xfefcdd),
        bronze = tint(wheelMat, 0xe9ac58),
        nickel = tint(wheelMat, 0xbcc4bf);
    for (const [m, r, d, z] of [
        [horn, 0.209, 0.019, 0],
        [bronze, 0.211, 0.005, 0.016],
        [nickel, 0.144, 0.005, 0.011],
    ]) {
        wheeler.geo(m, ring(r, d), 0, 0, z);
    }
    for (const a of [PI / 2, PI - 0.169, 0.169]) {
        for (const y of [-0.009, 0, 0.009]) {
            wheeler.box(y === 0 ? bronze : nickel, 0.121 * cos(a), -0.121 * sin(a) + y, 0.002, 0.177, 0.006, 0.012, 0, 0, -a);
        }
        wheeler.geo(bronze, oval(0.183 * cos(a), -0.183 * sin(a), 0.002, 0.018, 0.022, 0.014), 0, 0, 0);
    }
    for (const [m, r, z] of [
        [nickel, 0.061, 0.012],
        [bronze, 0.053, 0.032],
        [horn, 0.043, 0.039],
        [tint(wheelMat, 0xa52615), 0.034, 0.041],
    ]) {
        wheeler.cyl(m, 0, 0, z, r, r, 0.028, 21, 0, PI / 2);
    }
    for (const s of sides) wheeler.box(horn, 0.012 * s, 0, 0.057, 0.025, 0.005, 0.004, 0, 0, s * 0.43);
    wheeler.flush(rim);

    const driver = createHuman({
        outfit: "cabbie",
        anim: "sit",
        scale: 0.97,
        skin: 0xc48658,
        hair: 0x1f140d,
        hatColor: 0xffeed0,
        fabric: 0x263649,
        accent: 0xefbd65,
        moustache: false,
    });
    driver.userData.sitHips = 0.474;
    driver.rotation.y = PI;
    driver.position.set(helm.x, -0.033, 0.412);
    root.add(driver);
    const j = driver.userData.joints;
    b.flush(root);
    const update = ({ t = 0, speed = 0, steer = 0, night = 1, paint = 0, reduced = false, cockpit = false } = {}) => {
        const u = clamp(abs(speed) / 23, 0, 1),
            a = clamp(steer, -1, 1);
        enamel.color.setHex(finishes[paint] ?? finishes[0]);
        enamel.emissive.copy(enamel.color).multiplyScalar(0.08 + 0.18 * night);
        lights.color.setScalar(1.4 + night * 2.45);
        art.color.setScalar(0.84 + 0.46 * night);
        pointers[0].rotation.z = 2.23 - 4.46 * clamp((abs(speed) * 2.236936) / 60, 0, 1);
        pointers[1].rotation.z = 2.23 - 4.46 * (0.11 + 0.81 * u);
        pointers[2].rotation.z = 2.23 - 4.46 * (0.43 + 0.205 * u);
        rim.rotation.z = -a * 1.65;
        driver.visible = !cockpit;
        if (driver.visible) {
            animateHuman(driver, reduced ? 0 : t, { mode: "sit" });
            j.head.rotation.y -= a * 0.31;
            j.spine.rotation.set(0.115, 0, a * 0.061);
            j.rUpper.rotation.set(-0.709 + a * 0.19, 0, -0.031);
            j.lUpper.rotation.set(-0.709 - a * 0.19, 0, 0.031);
            j.rFore.rotation.set(-0.967 - a * 0.094, 0, 0);
            j.lFore.rotation.set(-0.967 + a * 0.094, 0, 0);
        }
        // A sewn burgee droops in harbour and pulls straight as airspeed rises.
        for (let i = 0; i < cloth.count; i++) {
            const q = (i % 17) / 16,
                v = Math.floor(i / 17) / 2;
            const wave = sin(9 * q - (reduced ? 0 : t * (5 + u * 18)));
            cloth.setXYZ(
                i,
                0.014 + (wave * 0.047 + 0.201 + 0.147 * (1 - u)) * q,
                1.34 - (1 - v) * 0.256 * (1 - 0.74 * q) - q * 0.167 * (1 - u) + 0.021 * q * wave,
                2.831 + q * (0.308 + 0.229 * u) - (1 - v) * 0.037,
            );
        }
        cloth.needsUpdate = true;
    };
    update();
    return { root, helm, update };
}
