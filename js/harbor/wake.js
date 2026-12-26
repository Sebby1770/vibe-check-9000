import * as THREE from "three";
import { seaLevel } from "./navigation.js";

// The trail is one continuous, world-space strip. Cross-sections remember
// the heading, speed and steering of the hull as it crossed each point.
const wakeVertex = /* glsl */ `
uniform float waveTime;
uniform vec2 cell;
attribute vec4 path;
varying vec4 track;
float wave(vec2 p) {
    return .055*sin(dot(p,vec2(.52,.83))+waveTime*1.7)
         + .036*sin(dot(p,vec2(.87,-.32))-waveTime*1.41);
}
// Sample the same triangle as the coarse water sheet. A continuous sine
// sampled directly at the vertices of the foam would dip through the waves.
float heightAt(vec2 xz) {
    vec2 p = xz - vec2(380.,-550.);
    vec2 uv = fract(p/cell);
    vec2 corner = xz - uv*cell;
    if (uv.x+uv.y>1.) { corner+=cell;uv-=1.; }
    return (1.-abs(uv.x)-abs(uv.y))*wave(corner)
        +abs(uv.x)*wave(corner+vec2(sign(uv.x)*cell.x,0.))
        +abs(uv.y)*wave(corner+vec2(0.,sign(uv.y)*cell.y));
}
void main() {
    track=path;
    vec3 v=position;
    v.y+=heightAt(position.xz);
    gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
}`;
const wakeFragment = /* glsl */ `
uniform sampler2D grain;
uniform float day, drift, lengthRun;
varying vec4 track;
float noise(vec2 p){return texture2D(grain,p/128.).r;}
void main(){
    // track.x is signed lateral distance, y is distance behind the bow,
    // z is the radius of the advancing bow wave and w its remaining energy.
    float s=track.y, r=track.z;
    vec2 p=vec2(track.x,lengthRun-s);
    float rolls=noise(p*vec2(1.55,1.2)+vec2(.08,.39)*drift);
    float splash=noise(p*vec2(5.4,4.2)+rolls*2.2-vec2(.19,.58)*drift);
    float fine=noise(p*vec2(27.,21.)+splash*1.6+drift);
    float bubbles=noise(p*vec2(59.,39.)+rolls*3.8-drift);
    float turbulence=rolls*.38+splash*.35+fine*.14+bubbles*.13;
    float width=.26+.08*r;
    float sideways=abs(p.x)+(rolls-.5)*width*1.63+(splash-.5)*.36;
    float off=(sideways-r)/width;
    float crest=1.-smoothstep(.08,1.18,abs(off));
    float curl=1.-smoothstep(.11,.69,abs(off+1.45+.25*sin(s*2.)));
    float prop=1.-smoothstep(.28,.856,sideways/(.62+.28*r));
    float mid=1.-smoothstep(.16,.95,sideways/r);
    float froth=sin(p.y*4.8+abs(p.x)*2.2+rolls*4.+.44*drift);
    float propWash=smoothstep(3.59,4.25,s)*(.52*prop+.25*mid)*(.84+.16*froth);
    float wake=(crest*.86+curl*.42)*smoothstep(.0,1.35,s)+propWash;
    float foam=smoothstep(.16,.54,wake*.31+turbulence*1.28-.46);
    float edge=smoothstep(-.01,.42,wake);
    float density=(.37*wake+.68*edge*foam)*track.w;
    vec3 water=mix(vec3(.024,.105,.16),vec3(.094,.41,.54),day);
    vec3 white=mix(vec3(.25,.46,.64),vec3(.99,1.18,1.23),day);
    vec3 colour=mix(water,white,foam*(.35+.38*fine+.27*bubbles));
    gl_FragColor=vec4(colour,clamp(density,0.,.93));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;

const sprayVertex = /* glsl */ `
attribute vec2 drop;
uniform float height;
varying float alpha;
void main(){
    vec4 eye=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(drop.x*height*.5*projectionMatrix[1][1]/max(-eye.z,.01),1.,56.);
    alpha=drop.y*smoothstep(0.,.75,-eye.z);
}`;
const sprayFragment = /* glsl */ `
varying float alpha;
uniform float day;
void main(){
    vec2 xy=2.*gl_PointCoord-1.;
    float falloff=1.-smoothstep(.035,1.,dot(xy,xy));
    gl_FragColor=vec4(mix(vec3(.32,.56,.76),vec3(1.1,1.21,1.24),day),alpha*falloff);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}`;
const { sin, cos, min, max, abs, hypot } = Math;
const { clamp } = THREE.MathUtils;
const attr = (count, n) => new THREE.BufferAttribute(new Float32Array(count * n), n).setUsage(THREE.DynamicDrawUsage);

export function createWake(root, low = false) {
    let seed = 725;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const field = Uint8Array.from({ length: 128 * 128 }, () => random() * 256);
    const grain = new THREE.DataTexture(field, 128, 128, THREE.RedFormat);
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
    grain.magFilter = THREE.LinearFilter;
    grain.generateMipmaps = true;
    grain.minFilter = THREE.LinearMipmapLinearFilter;
    grain.needsUpdate = true;

    const segments = low ? 12 : 22,
        rows = low ? 60 : 96,
        width = segments + 1,
        samples = width * rows;
    const day = { value: 0 };
    const uniforms = {
        day,
        grain: { value: grain },
        waveTime: { value: 0 },
        lengthRun: { value: 0 },
        drift: { value: 0 },
        cell: { value: low ? new THREE.Vector2(6, 6) : new THREE.Vector2(900 / 340, 1200 / 420) },
    };
    const strip = new THREE.BufferGeometry(),
        pos = attr(samples, 3),
        path = attr(samples, 4),
        index = [];
    strip.setAttribute("position", pos);
    strip.setAttribute("path", path);
    for (let j = 1; j < rows; j++)
        for (let i = 0; i < segments; i++) {
            const k = j * width + i;
            index.push(k - width, k, k + 1, k - width, k + 1, k + 1 - width);
        }
    strip.setIndex(index);
    const translucent = { transparent: true, depthWrite: false };
    const ribbon = new THREE.Mesh(
        strip,
        new THREE.ShaderMaterial({
            uniforms,
            vertexShader: wakeVertex,
            fragmentShader: wakeFragment,
            side: THREE.DoubleSide,
            ...translucent,
        }),
    );
    ribbon.material.forceSinglePass = true;
    ribbon.renderOrder = 3;
    ribbon.frustumCulled = false;
    ribbon.name = "Bluebird • prop wash";

    const capacity = low ? 154 : 448;
    const points = new THREE.BufferGeometry(),
        xyz = attr(capacity, 3),
        drop = attr(capacity, 2);
    points.setAttribute("position", xyz);
    points.setAttribute("drop", drop);
    const size = { value: 800 },
        bufferSize = new THREE.Vector2();
    const mist = new THREE.Points(
        points,
        new THREE.ShaderMaterial({
            uniforms: { day, height: size },
            vertexShader: sprayVertex,
            fragmentShader: sprayFragment,
            ...translucent,
        }),
    );
    mist.onBeforeRender = (renderer) => {
        size.value = renderer.getDrawingBufferSize(bufferSize).y;
    };
    mist.renderOrder = 4;
    mist.frustumCulled = false;
    mist.name = "Bluebird • spray";
    root.add(ribbon, mist);

    const droplets = Array.from({ length: capacity }, () => ({ life: 0 }));
    const trail = Array.from({ length: rows - 8 }, () => ({}));
    let count, head, length, age, carry, next, sign, lastX, lastZ;
    function reset() {
        count = head = length = age = carry = next = 0;
        sign = 1;
        lastX = lastZ = NaN;
        for (const d of droplets) d.life = 0;
        strip.setDrawRange(0, 0);
        points.setDrawRange(0, 0);
        ribbon.visible = mist.visible = false;
    }
    reset();
    function section(j, x, z, rx, rz, s, radius, power) {
        const half = radius * 1.32 + 0.64;
        for (let i = 0; i < width; i++) {
            const k = j * width + i,
                dx = ((i / segments) * 2 - 1) * half;
            const crest = max(0, 1 - abs(abs(dx) - radius) / (0.33 + 0.06 * radius));
            pos.setXYZ(k, x + rx * dx, seaLevel + 0.042 + crest * power * 0.128, z + rz * dx);
            path.setXYZW(k, dx, s, radius, power);
        }
    }
    function update(boat, t, dt, reduced = false, daylight = 0) {
        const { x, z, yaw, speed, steer = 0 } = boat;
        const v = abs(speed),
            heading = speed < 0 ? -1 : 1;
        const distance = hypot(x - lastX, z - lastZ);
        if (distance > 6 || (heading !== sign && v > 0.15)) reset();
        if (v > 0.15) sign = heading;
        if (Number.isFinite(lastX)) length += distance;
        lastX = x;
        lastZ = z;
        age += dt;
        const fx = sin(yaw) * sign,
            fz = -cos(yaw) * sign,
            rx = -fz,
            rz = fx;
        const energy = min(1, v * 0.2) * (0.4 + 0.6 * min(1, v / 18)) * (reduced ? 0.62 : 1);
        const halfAngle = 0.105 + 0.139 * min(v / 17, 1);
        const cut = 3.99,
            bow = 1.23;
        const aftX = x - fx * (cut - bow),
            aftZ = z - fz * (cut - bow);
        const last = trail[head];
        if (v > 0.24 && (!count || length - last.distance > (low ? 0.98 : 0.62) || age - last.at > 0.112)) {
            head = (head + 1) % trail.length;
            count = min(trail.length, count + 1);
            Object.assign(trail[head], {
                x: aftX,
                z: aftZ,
                rx,
                rz,
                at: age,
                distance: length,
                energy,
                halfAngle,
                // Limit the inner wave on tight turns to avoid folding the
                // trailing edge across the centre of a changing wake.
                limit: clamp(v / (0.02 + 1.65 * abs(steer)), 2.35, 14),
            });
        }
        const life = reduced ? 1.42 : 2.88;
        while (count && age - trail[(head + trail.length + 1 - count) % trail.length].at > life) count--;
        ribbon.visible = count > 0 || v > 0.24;
        day.value = daylight;
        uniforms.waveTime.value = reduced ? 0 : t;
        uniforms.drift.value = reduced ? 0 : age;
        uniforms.lengthRun.value = length;
        if (ribbon.visible) {
            for (let j = 0; j < 8; j++) {
                const s = (cut * j) / 7;
                section(j, x + fx * (bow - s), z + fz * (bow - s), rx, rz, s, 0.76 + halfAngle * s, energy);
            }
            for (let i = 0; i < count; i++) {
                const old = trail[(head + trail.length - i) % trail.length],
                    elapsed = age - old.at;
                const s = cut + length - old.distance,
                    fade = 1 - elapsed / life;
                const radius = min(old.limit, 0.76 + old.halfAngle * (cut + min(s - cut, 22 * elapsed)) + 0.16 * elapsed);
                section(
                    i + 8,
                    old.x,
                    old.z,
                    old.rx,
                    old.rz,
                    s,
                    radius,
                    old.energy * fade * fade * min(1, (count - 1 - i) * 0.33),
                );
            }
            strip.setDrawRange(0, (count + 7) * segments * 6);
            pos.needsUpdate = path.needsUpdate = true;
        }
        if (reduced) {
            if (mist.visible) for (const d of droplets) d.life = 0;
            mist.visible = false;
            return;
        }
        // Emit in world coordinates. Each droplet retains a fraction of the
        // boat's velocity, plus the lateral impulse of the chine or screws.
        carry += dt * capacity * 1.76 * energy;
        for (; carry >= 1; carry--) {
            const d = droplets[next],
                s = random() < 0.5 ? -1 : 1,
                prop = random() < 0.26;
            next = (next + 1) % capacity;
            const q = random(),
                ahead = prop ? -2.85 : 1.29 - 3.18 * q;
            const right = s * (prop ? 0.26 + random() * 0.38 : 0.855 + 0.194 * q);
            const vx = s * (prop ? 1.35 : 1.82 + 1.99 * random()) * energy - steer * energy;
            const along = prop ? -2.5 * energy : v * (0.08 + 0.24 * random());
            d.x = x + fx * ahead + rx * right;
            d.z = z + fz * ahead + rz * right;
            d.vx = fx * along + rx * vx;
            d.vz = fz * along + rz * vx;
            d.vy = (0.96 + random() * 2.82) * energy;
            d.life = 0.11 + (2 * d.vy) / 9.81;
            d.time = 0;
            d.size = 0.019 + pow2(random()) * (prop ? 0.257 : 0.164);
            d.power = (d.size < 0.082 ? 0.89 : 0.47) * energy;
        }
        let n = 0;
        for (const d of droplets) {
            if (d.time >= d.life || !d.life) continue;
            const a = d.time;
            xyz.setXYZ(n, d.x + d.vx * a, seaLevel + 0.076 + d.vy * a - 4.905 * a * a, d.z + d.vz * a);
            drop.setXY(n, d.size * (1 + 0.61 * a), d.power * (1 - pow2(a / d.life)));
            d.time += dt;
            n++;
        }
        mist.visible = n > 0;
        if (n) {
            points.setDrawRange(0, n);
            xyz.needsUpdate = drop.needsUpdate = true;
        }
    }
    return { reset, update };
}
const pow2 = (x) => x * x;
