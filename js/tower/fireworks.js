import * as THREE from "three";

const duration = 18;
const gold = 0xffb442,
    pearl = 0xffefd5,
    rose = 0xff477b,
    ice = 0x70daff;
const turquoise = 0x42f5c4,
    violet = 0xb383ff,
    copper = 0xff6334;

// Burst time, position over Midtown, radius, outer stars, pistil, form.
// An ascending pair, a wheel, a sequence of crossing comets, then a curtain of gold.
const score = [
    [1.42, -11, 14, -49, 6.4, gold, pearl, "peony"],
    [2.63, 13, 16, -51, 7.5, turquoise, rose, "peony"],
    [3.52, -25, 19, -60, 6.8, rose, gold, "ring"],
    [3.91, 26, 19, -61, 6.8, ice, gold, "ring"],
    [4.86, 0, 13, -58, 9.3, violet, pearl, "wheel"],
    [5.94, -14, 22, -51, 9.7, gold, copper, "willow"],
    [6.28, 15, 21, -55, 9.7, gold, turquoise, "willow"],
    [7.65, -28, 12, -53, 5.8, ice, pearl, "peony"],
    [7.98, -14, 15, -52, 6.2, turquoise, pearl, "peony"],
    [8.31, 0, 17, -56, 6.7, gold, pearl, "ring"],
    [8.64, 14, 15, -52, 6.2, rose, pearl, "peony"],
    [8.97, 28, 12, -53, 5.8, violet, ice, "peony"],
    [10.26, 0, 22, -65, 13.2, turquoise, gold, "willow"],
    [11.24, -24, 19, -47, 7.4, copper, gold, "wheel"],
    [11.43, 24, 19, -47, 7.4, violet, pearl, "wheel"],
    [12.49, -11, 13, -51, 6.8, ice, pearl, "ring"],
    [12.82, 11, 13, -51, 6.8, rose, pearl, "ring"],
    [13.62, -31, 20, -58, 9.3, gold, rose, "willow"],
    [13.81, 31, 20, -58, 9.3, gold, turquoise, "willow"],
    [14.38, -15, 18, -52, 10, pearl, rose, "peony"],
    [14.54, 15, 18, -52, 10, pearl, turquoise, "peony"],
    [14.98, 0, 20, -61, 13, gold, pearl, "willow"],
];

// All trails use delayed samples of the same trajectory as their leading star.
// Luminous embers left behind by a star keep falling as the head moves ahead.
const vertexShader = /* glsl */ `
    uniform float clock;
    uniform float still;
    attribute vec3 velocity;
    attribute vec3 tint;
    attribute vec4 timing;  // emission, life, delay, launch flag
    attribute vec4 style;   // brightness, width, phase, still-frame age
    varying vec3 energy;
    void main() {
        float elapsed = mix(clock - timing.x, style.w, still);
        float age = elapsed - timing.z;
        if (age <= 0. || age > timing.y || (still > .5 && style.w < 0.)) {
            gl_Position = vec4(2., 2., 2., 1.);
            gl_PointSize = 1.;
            energy = vec3(0.);
            return;
        }
        float t = age / timing.y;
        vec3 p;
        float shine;
        if (timing.w > .5) {
            // The shell is parametrised backwards from its known burst point.
            float remaining = timing.y - age;
            p = position - velocity * remaining;
            p.y -= 4.9 * remaining * remaining;
            shine = smoothstep(0., .22, t) * (1. - smoothstep(.92, 1., t));
        } else {
            float drag = .93;
            float travel = (1. - exp(-drag * age)) / drag;
            p = position + velocity * travel;
            p.y -= 6.9 * (age - travel) / drag;
            p.x += .54 * (age - travel);
            shine = smoothstep(.035, .24, age) * (1. - smoothstep(.44, 1., t));
        }
        // Low-amplitude, asynchronous colour variation on the embers only.
        float glimmer = .84 + .16 * sin(style.z + 9. * elapsed);
        p.y -= timing.z * timing.z * 2.2;
        p.x += timing.z * .52 * sin(style.z);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float span = projectionMatrix[1][1] * 52. / max(1., -mv.z);
        gl_PointSize = clamp(style.y * span, 1., 34.);
        float fade = smoothstep(0., .65, clock) * (1. - smoothstep(16.7, 18., clock));
        energy = tint * style.x * shine * glimmer * fade * mix(1., .52, still);
    }
`;

const fragmentShader = /* glsl */ `
    varying vec3 energy;
    void main() {
        vec2 uv = gl_PointCoord * 2. - 1.;
        float r2 = dot(uv, uv);
        float core = exp(-28. * r2);
        float halo = .20 * exp(-4.9 * r2);
        vec2 axis = abs(uv);
        float rays = .11 * exp(-16. * min(axis.x, axis.y) - 3. * max(axis.x, axis.y));
        gl_FragColor = vec4(energy * (core + halo + rays), 1.);
    }
`;

function shellGeometry() {
    let state = 1954;
    const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
    const position = [],
        velocity = [],
        tint = [],
        timing = [],
        style = [];
    const paint = new THREE.Color(),
        whiteHot = new THREE.Color(pearl),
        ember = new THREE.Color(gold);
    for (const [index, [burst, x, y, z, r, outer, inner, kind]] of score.entries()) {
        const willow = kind === "willow";
        const ascent = 1.25 + 0.006 * y;
        // Reduced motion shows five stationary, evenly spaced bouquets.
        const frozen = [17, 18, 19, 20, 21].includes(index) ? (willow ? 1.38 : 0.89) : -1;
        function trail(vx, vy, vz, colour, life, launch = false) {
            const count = launch ? 24 : willow ? 17 : 10;
            const phase = random() * Math.PI * 2;
            const brightness = 0.66 + 0.46 * random();
            for (let k = 0; k < count; k++) {
                const fraction = k / count;
                const lag = k === 0 ? 0 : ((k + random() * 0.36) / count) * (launch ? 0.51 : willow ? 0.95 : 0.46);
                const width = k === 0 ? (launch ? 15 : 9) : 5.1 - 2.4 * fraction;
                const power = k === 0 ? (launch ? 2.6 : 1.42) : (0.22 + 0.55 * random()) * (1 - fraction);
                position.push(x, y, z);
                velocity.push(vx, vy, vz);
                paint.setHex(colour);
                if (k === 0) paint.lerp(whiteHot, 0.14);
                else if (willow || launch) paint.lerp(ember, fraction * 0.8);
                tint.push(paint.r, paint.g, paint.b);
                timing.push(launch ? burst - ascent : burst, life, lag, launch ? 1 : 0);
                style.push(brightness * power, width, phase + k * 0.11, launch ? -1 : frozen);
            }
        }
        trail((x * 0.37 + (index % 2 ? -3 : 3)) / ascent, (y + 5 - 4.9 * ascent * ascent) / ascent, -2.2, gold, ascent, true);
        const count = willow ? 116 : kind === "peony" ? 97 : 74;
        for (let i = 0; i < count; i++) {
            const a = (i * Math.PI * 2) / count;
            const speed = 1.53 * r * (0.89 + random() * 0.16);
            if (kind === "ring" || kind === "wheel") {
                const radius = kind === "wheel" && i % 2 ? 0.65 : 1;
                trail(
                    Math.cos(a) * speed * radius,
                    Math.sin(a) * speed * radius + 2.37,
                    2 * Math.sin(a * 2),
                    i % 3 ? outer : inner,
                    1.6 + random() * 0.27,
                );
            } else {
                const h = 1 - (2 * (i + 0.5)) / count;
                const horizontal = Math.sqrt(1 - h * h) * speed;
                const phi = i * 2.39996323;
                trail(
                    Math.sin(phi) * horizontal,
                    h * speed + (willow ? 4.52 : 2.27),
                    Math.cos(phi) * horizontal,
                    i % 7 ? outer : inner,
                    (willow ? 2.28 : 1.43) + random() * 0.48,
                );
            }
        }
        for (let i = 0; i < 23; i++) {
            const a = random() * Math.PI * 2;
            const radius = r * (0.24 + 0.63 * random());
            trail(Math.cos(a) * radius, 1.82 + Math.sin(a) * radius, random() * 4 - 2, inner, 0.96 + random() * 0.39);
        }
    }
    const geo = new THREE.BufferGeometry();
    for (const [name, values, size] of [
        ["position", position, 3],
        ["velocity", velocity, 3],
        ["timing", timing, 4],
        ["style", style, 4],
        ["tint", tint, 3],
    ]) {
        geo.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
    }
    return geo;
}

export function makeFireworks(root) {
    const uniforms = { clock: { value: 0 }, still: { value: 0 } };
    let show,
        elapsed = duration;
    return {
        start() {
            if (!show) {
                const material = new THREE.ShaderMaterial({
                    uniforms,
                    vertexShader,
                    fragmentShader,
                    transparent: true,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending,
                });
                show = new THREE.Points(shellGeometry(), material);
                show.name = "Starlight Gardens · last chorus";
                show.frustumCulled = false;
                root.add(show);
            }
            elapsed = uniforms.clock.value = 0;
            show.visible = true;
        },
        update(dt, reduced) {
            if (elapsed >= duration) return;
            elapsed = Math.min(duration, elapsed + dt);
            uniforms.clock.value = elapsed;
            uniforms.still.value = reduced ? 1 : 0;
            show.visible = elapsed < duration;
        },
        get active() {
            return elapsed < duration;
        },
    };
}
