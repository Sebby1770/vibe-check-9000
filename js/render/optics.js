// Read the real scene depth before the bloom passes overwrite it. The colour and
// depth attachments come from the same draw, including moving cars and crowds.
import * as THREE from "three";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { interiorPlans, bakeInterior } from "../interiors/illumination.js";

const fragmentShader = /* glsl */ `
    varying vec2 tex;
    uniform sampler2D tDiffuse, depthMap;
    uniform mat4 lens, viewWorld;
    uniform vec2 clipRange, stepUV;
    uniform float gloss, pavement, occlusion, seconds, rain, focus, aperture;
    uniform sampler2D bounceLight;
    uniform vec4 roomRect;
    uniform vec4 roomLight;
    // Positive view-axis distance in metres.
    float depthAt(vec2 uv) {
        float z = texture2D(depthMap, uv).r;
        return clipRange.x * clipRange.y / mix(clipRange.y, clipRange.x, z);
    }
    // Opposite samples cancel on a sloping floor. Discard steps too large
    // to be a real corner (the skyline, a doorway across the street).
    float horizon(vec2 uv, float d, float radius) {
        float delta = d - depthAt(uv);
        return clamp(delta / radius, -1., 1.) * (1. - smoothstep(.46, 1.35, abs(delta)));
    }
    float contact(float d) {
        float ao = 0.;
        vec2 arm = vec2(.9487, .3162);
        for (int i = 0; i < 6; ++i) {
            float r = (.052 + .044 * float(i)) * lens[1][1];
            vec2 uv = arm * stepUV * clamp(.5 * r / (d * stepUV.y), 1.6, 26.);
            float h = horizon(tex + uv, d, r) + horizon(tex - uv, d, r);
            ao += max(h - .045, 0.);
            arm = mat2(.5, .866025, -.866025, .5) * arm;
        }
        return 1. - occlusion * min(.58, ao * .103) * (1. - smoothstep(14., 38., d));
    }
    // Reconstruct the room coordinate from opaque scene depth. This also
    // shades moving people in the same light as the props beside them.
    vec3 indirect(vec3 col, vec3 pos, float depth) {
        vec2 uv = (pos.xz - roomRect.xy) / roomRect.zw + .5;
        float h = pos.y - roomLight.x;
        vec2 border = min(uv, 1. - uv) * roomRect.zw;
        float inRoom = smoothstep(-.12, .08, min(border.x, border.y))
                     * smoothstep(-.16, .0, min(h, roomLight.y - h))
                     * smoothstep(.42, .9, depth);
        vec4 field = texture2D(bounceLight, uv);
        // Project the mullions back towards the sill as surfaces rise.
        float side = roomLight.w == 0. ? sign(.5 - uv.y) : roomLight.w;
        vec2 shift = vec2(.49, side) * max(0., h) / (.56 * roomRect.zw);
        float sun = texture2D(bounceLight, uv + shift).a;
        sun *= (1. - smoothstep(.25, 1.39, h)) * (.14 + roomLight.z * 1.5);
        vec3 bulb = field.rgb * 2.4;

        float rim = smoothstep(.66, 1., h / roomLight.y);
        vec3 light = mix(bulb, vec3(.84,.9,1.1), .24 + .16*rim);
        light += mix(vec3(.32,.66,1.35),vec3(1.1,.97,.68),roomLight.z) * sun;
        // Keep luminous signs, filament bulbs and white highlights legible.
        float luma = dot(col, vec3(.2126,.7152,.0722));
        float diffuse = 1. - smoothstep(.51, 1.48, luma);
        vec3 shaded = col * light + (.022 * max(bulb - .82, 0.) + .048 * sun);
        return mix(col, shaded, inRoom * diffuse);
    }
    float hash(vec2 p) {
        vec3 h = fract(vec3(p.xyx) * .1031);
        h += dot(h, h.yzx + 33.33);
        return fract((h.x + h.y) * h.z);
    }
    float grain(vec2 p) {
        vec2 a = floor(p), f = fract(p); f *= f * (3. - 2. * f);
        return mix(mix(hash(a), hash(a + vec2(1,0)), f.x),
                   mix(hash(a + vec2(0,1)), hash(a + vec2(1,1)), f.x), f.y);
    }
    // Trace the mirrored ray against the depth buffer, then bisect the
    // crossing. Offscreen reflections fade into the material's sky probe.
    vec3 bounce(vec3 pos, vec3 local, float d, vec3 up) {
        vec2 p = pos.xz;
        float pool = grain(p * vec2(1.85, .93)) * .57 + grain(p * 5.4) * .43;
        vec2 grit = vec2(grain(p * 37.), grain(p * 22. + 3.)) - .5;
        grit += rain * .29 * (grain(p * 14. + seconds * 2.9) - .5);
        vec3 dir = reflect(local, up);
        dir.xy += grit * vec2(.018,.067) * (.18 + smoothstep(.1,.84,1. - pool));
        // A grazing ray can travel several blocks. More samples near the
        // surface keep reflected shoes and wheels connected to their owners.
        float t = .05, prev = 0.;
        vec2 uv;
        float found = 0.;
        for (int i = 0; i < 16; ++i) {
            vec3 q = local * d + dir * t;
            if(q.z >= -.06) break;
            uv = .5 - .5 * vec2(lens[0][0],lens[1][1]) * q.xy / q.z;
            if(any(lessThan(uv, vec2(.001))) || any(greaterThan(uv, vec2(.999)))) break;
            float gap = -q.z - depthAt(uv);
            if(gap > .015) {
                if (gap > 1.4 + .39 * t) break;
                found = 1.; break;
            }
            prev = t;
            t = t * 1.39 + .087;
        }
        if (found < .5) return vec3(0.);
        for (int i = 0; i < 4; ++i) {
            float mid = .5 * (t + prev);
            vec3 q = local * d + dir * mid;
            uv = .5 - .5 * vec2(lens[0][0],lens[1][1]) * q.xy / q.z;
            if (-q.z > depthAt(uv)) t = mid;
            else prev = mid;
        }
        vec2 edge = min(uv, 1. - uv);
        float visibility = smoothstep(.0, .082, min(edge.x, edge.y));
        float footprint = 1. - smoothstep(.18, .65, abs(dot(normalize(local), up)));
        float intensity = (.24 + .76 * smoothstep(.1,.82,pool)) * (.25 + .75 * footprint);
        vec3 light = texture2D(tDiffuse, uv).rgb;
        return min(light, vec3(2.45)) * visibility * intensity * gloss;
    }
    // A thin-lens blur in dioptres, used only while the viewfinder is open.
    vec3 defocus(float d, vec3 base) {
        float radius = min(1., abs(1./max(d,.24) - 1./focus) * 3.2) * aperture;
        if (radius < .6) return base;
        vec3 col = base;
        vec2 ray = vec2(.1, 0.);
        float n = 1.;
        for (int i=0; i<32; ++i) {
            ray = mat2(-.73737,.67549,-.67549,-.73737) * ray;
            vec2 at = tex + stepUV * radius * ray * sqrt(3.125 * (float(i)+1.));
            float w = smoothstep(.70, .97, depthAt(at) / d);
            col += texture2D(tDiffuse, at).rgb * w;
            n += w;
        }
        return col / n;
    }
    void main() {
        vec4 src = texture2D(tDiffuse, tex);
        float d = depthAt(tex);
        vec3 col = src.rgb;
        if (aperture > .0) col = defocus(d, col);
        if (occlusion > 0. && d < 38.) col *= contact(d);
        if (roomLight.y > .0 || (gloss > .005 && d < 52.)) {
            vec3 ray = vec3((tex * 2. - 1.) / vec2(lens[0][0],lens[1][1]), -1.);
            vec3 pos = (viewWorld * vec4(ray * d,1.)).xyz;
            vec3 up = vec3(viewWorld[0].y,viewWorld[1].y,viewWorld[2].y);
            if (roomLight.y > .0) col = indirect(col, pos, d);
            // A door may frame a dry sidewalk. Only trace the interior's
            // polished layer, excluding raised runners and lane carpet.
            bool inside = roomLight.y > 0.;
            bool onFloor = !inside || all(lessThan(abs(pos.xz - roomRect.xy), roomRect.zw * .5));
            if (onFloor && gloss > .005 && d < 52. && abs(pos.y - pavement) < (inside ? .008 : .095) && dot(ray,up) < -.021)
                col += bounce(pos, ray, d, up) * (1. - smoothstep(32.,52.,d));
        }
        gl_FragColor = vec4(col, src.a);
    }
`;

export function createOptics(camera, quality) {
    const params = {
        bounceLight: null,
        roomRect: new THREE.Vector4(),
        roomLight: new THREE.Vector4(),
        tDiffuse: null,
        depthMap: null,
        lens: camera.projectionMatrix,
        viewWorld: camera.matrixWorld,
        clipRange: new THREE.Vector2(),
        stepUV: new THREE.Vector2(),
        gloss: 0,
        pavement: 0,
        occlusion: 0,
        seconds: 0,
        rain: 0,
        focus: 6,
        aperture: 0,
    };
    const uniforms = Object.fromEntries(Object.entries(params).map(([k, value]) => [k, { value }]));
    const material = new THREE.ShaderMaterial({
        name: "Street optics",
        uniforms,
        depthWrite: false,
        depthTest: false,
        fragmentShader,
        vertexShader: `varying vec2 tex; void main(){tex=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    });
    const pass = new ShaderPass(material);
    const draw = pass.render.bind(pass);
    pass.render = (renderer, write, read) => {
        uniforms.stepUV.value.set(1 / read.width, 1 / read.height);
        uniforms.depthMap.value = read.depthTexture;
        uniforms.clipRange.value.set(camera.near, camera.far);
        draw(renderer, write, read);
    };
    const plans = interiorPlans();
    const fields = new Map();
    function lightMap(room) {
        if (!fields.has(room)) {
            const {width, height, data} = bakeInterior(room);
            const map = new THREE.DataTexture(data, width, height);
            map.magFilter = map.minFilter = THREE.LinearFilter;
            map.needsUpdate = true;
            fields.set(room,map);
        }
        return fields.get(room);
    }
    const dispose = pass.dispose.bind(pass);
    pass.dispose = () => {
        for (const map of fields.values()) map.dispose();
        fields.clear();
        dispose();
    };
    pass.update = (zone, outdoors, wx, day, t, reduced) => {
        const id = zone === "mercerrow" ? (camera.position.x < 73 ? "mercer" : "parkview") : zone;
        const room = !outdoors && plans[id];
        if (room) {
            uniforms.bounceLight.value = lightMap(room);
            uniforms.roomRect.value.set(room.x, room.z, room.w, room.d);
            uniforms.roomLight.value.set(room.floor, room.height, day, room.direction);
        } else uniforms.roomLight.value.set(0,0,0,0);
        const pavement = outdoors && zone !== "roof" && camera.position.y < 8;
        const pier = zone === "comet" || zone === "pier";
        uniforms.gloss.value =
            reduced || quality.low ? 0 : pavement ? wx.wet * (pier ? 0.21 : 0.32) * (1 - 0.58 * day) : room?.gloss || 0;
        uniforms.occlusion.value = quality.gtao || reduced || quality.low ? 0 : 0.84;
        uniforms.pavement.value = pavement ? 0.034 : room?.polishY ?? 0;
        uniforms.seconds.value = reduced ? 0 : t;
        uniforms.rain.value = pavement ? wx.rain : 0;
        pass.enabled = !!(room || uniforms.gloss.value || uniforms.occlusion.value || uniforms.aperture.value);
    };
    return pass;
}
