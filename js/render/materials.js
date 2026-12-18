/* One pass over the finished world: PBR maps at real-world scale, physically sensible wet surfaces, painted
   lane lines, and light from signs and lamps smeared across the wet road. */
import * as THREE from "three";
import { lamps } from "./street-lights.js";

/** Maps a material's textures by world position (planar by dominant normal), so bricks, slabs and asphalt
    keep their real size on every box, batch and instance. */
function worldUV(material, tile) {
    const inv = new THREE.Vector2(1 / tile[0], 1 / tile[1]);
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uWorldTile = { value: inv };
        shader.vertexShader = shader.vertexShader
            .replace("#include <common>", "#include <common>\nuniform vec2 uWorldTile;")
            .replace("#include <uv_vertex>", `#include <uv_vertex>
            {
                vec4 wpw = vec4( position, 1.0 );
                #ifdef USE_INSTANCING
                    wpw = instanceMatrix * wpw;
                #endif
                wpw = modelMatrix * wpw;
                vec3 aw = abs( normalize( mat3( modelMatrix ) * normal ) );
                vec2 wuv = aw.y > max( aw.x, aw.z ) ? wpw.xz : ( aw.x > aw.z ? vec2( wpw.z, wpw.y ) : wpw.xy );
                wuv *= uWorldTile;
                #ifdef USE_MAP
                    vMapUv = wuv;
                #endif
                #ifdef USE_NORMALMAP
                    vNormalMapUv = wuv;
                #endif
                #ifdef USE_ROUGHNESSMAP
                    vRoughnessMapUv = wuv;
                #endif
                #ifdef USE_EMISSIVEMAP
                    vEmissiveMapUv = wuv;
                #endif
            }`);
    };
    material.customProgramCacheKey = () => "vc9k-world-uv";
    material.needsUpdate = true;
}

export function upgradeMaterials(scene) {
    const seen = new Set();
    scene.traverse((o) => {
        if (!o.isMesh) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            if (!m || seen.has(m) || !m.isMeshStandardMaterial) continue;
            seen.add(m);
            const pbr = m.map?.userData?.pbr;
            if (pbr) {
                m.normalMap = pbr.normalMap;
                m.normalScale = new THREE.Vector2(1, 1);
                m.roughnessMap = pbr.roughnessMap;
                if (pbr.worldTile) worldUV(m, pbr.worldTile);
                m.needsUpdate = true;
            }
            // Asphalt and standing water are not metals: wetness lives in roughness and Fresnel.
            if (m.metalness > 0.5 && m.roughness < 0.35 && !m.map && m.color.r + m.color.g + m.color.b < 0.12) { m.metalness = 0; m.roughness = Math.min(m.roughness, 0.06); m.envMapIntensity = 1.4; }
            if (pbr && pbr.worldTile?.[0] === 7) { m.metalness = 0; m.roughness = 1; m.color.multiplyScalar(0.75); m.envMapIntensity = 0.9; m.normalScale.set(0.6, 0.6); }
        }
    });
}

/** Double yellow centre line and white lane edges along 47th, broken at the crossings. */
export function addRoadMarkings(scene) {
    const yellow = new THREE.MeshStandardMaterial({ color: 0xc9971f, roughness: 0.55, metalness: 0 });
    const white = new THREE.MeshStandardMaterial({ color: 0xcfcabd, roughness: 0.6, metalness: 0 });
    const group = new THREE.Group();
    group.name = "Road markings";
    const crossings = [-28.5, -0.8, 24];
    const runs = [];
    let x = -95;
    for (const c of [...crossings, 183]) { runs.push([x, c - 3.2]); x = c + 3.2; }
    const strip = (x0, x1, z, w, mat, dash = 0) => {
        if (!dash) {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, w), mat);
            m.rotation.x = -Math.PI / 2;
            m.position.set((x0 + x1) / 2, 0.038, z);
            m.receiveShadow = true;
            group.add(m);
            return;
        }
        for (let d = x0; d < x1 - dash; d += dash * 2) strip(d, d + dash, z, w, mat);
    };
    for (const [a, b] of runs) {
        strip(a, b, 22.68, 0.11, yellow);
        strip(a, b, 22.92, 0.11, yellow);
        strip(a, b, 19.25, 0.1, white, 3);
        strip(a, b, 26.35, 0.1, white, 3);
    }
    scene.add(group);
    return group;
}

/* One reflection plane for 47th Street. Two strips in a texture represent the illuminated faces
   of the shops on either side of the street. Reflecting the eye ray into those strips means the
   lettering moves in perspective as you walk. No extra camera or second scene render. */
export function addStreetReflections(scene, city) {
    const c = document.createElement("canvas");
    const scale = 16;
    c.width = 104 * scale; c.height = 32 * scale;
    const g = c.getContext("2d");
    const signs = [];
    scene.updateMatrixWorld(true);
    city.root.traverse((o) => {
        const m = o.material;
        if (!o.isMesh || o.isInstancedMesh || !m?.isMeshBasicMaterial || !m.map?.isCanvasTexture || m.transparent ||
            m.map.name.startsWith("board:") || o.geometry.type !== "PlaneGeometry") return;
        const { x, y, z } = o.getWorldPosition(new THREE.Vector3());
        const w = o.geometry.parameters.width * o.scale.x, h = o.geometry.parameters.height * o.scale.y;
        const facing = o.getWorldDirection(new THREE.Vector3()).z;
        if (w < 1 || y < 1.5 || y > 13 || Math.abs(x) > 50 || z < 12 || z > 33 || Math.abs(facing) < .92) return;
        signs.push({ m, x, y, w, h, facing });
    });
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const sources = lamps().filter(l => l.z > 12 && l.z < 32 && Math.abs(l.x) < 51);
    let lastBill, lastZipper;
    function paint() {
        g.fillStyle = "#010103";
        g.fillRect(0, 0, c.width, c.height);
        for (const { m, x, y, w, h, facing } of signs) {
            g.save();
            g.translate(c.width / 2 + x * scale, (facing > 0 ? c.height : c.height / 2) - y * scale);
            g.scale(facing > 0 ? scale : -scale, scale);
            g.drawImage(m.map.image, -w / 2, -h / 2, w, h);
            g.restore();
        }
        // Extend the vertical spill of the lamps beyond the small bright core.
        g.globalCompositeOperation = "lighter";
        for (const l of sources) {
            g.save();
            g.translate(c.width / 2 + l.x * scale, (l.z < 22.8 ? c.height : c.height / 2) - l.y * scale);
            g.scale(scale, scale * 2.6);
            const glow = g.createRadialGradient(0, 0, 0, 0, 0, 1.8);
            glow.addColorStop(0, "#ffda91"); glow.addColorStop(.22, "#d87830"); glow.addColorStop(1, "#62250900");
            g.fillStyle = glow;
            g.fillRect(-1.8, -1.8, 3.6, 3.6);
            g.restore();
        }
        g.globalCompositeOperation = "source-over";
        lastBill = city.marquee.material.map;
        lastZipper = city.titlePlane.material.map;
        map.needsUpdate = true;
    }
    paint();

    // Two scales of repeatable noise break up the light into little pools. Mipmaps keep
    // the water stable in the distance. The grain stays put when the rain stops.
    const data = new Uint8Array(128 * 128 * 4);
    let seed = 1954;
    for (let i = 0; i < data.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        data[i] = seed >>> 24;
    }
    const noise = new THREE.DataTexture(data, 128, 128);
    noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
    noise.magFilter = THREE.LinearFilter;
    noise.minFilter = THREE.LinearMipmapLinearFilter;
    noise.generateMipmaps = true;
    noise.needsUpdate = true;
    const uniforms = { street: { value: map }, grain: { value: noise }, strength: { value: 0 }, rain: { value: 0 }, time: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `
            varying vec3 point;
            void main() {
                point = (modelMatrix * vec4(position, 1.)).xyz;
                gl_Position = projectionMatrix * viewMatrix * vec4(point, 1.);
            }`,
        fragmentShader: `
            varying vec3 point;
            uniform sampler2D street, grain;
            uniform float strength, rain, time;
            void main() {
                vec3 eye = point - cameraPosition;
                float side = step(0., eye.z);
                float depth = abs(point.z - mix(13.2, 31.55, side));
                float distanceToSign = depth / max(.06, abs(eye.z));
                vec2 hit = vec2(point.x, 0.) + vec2(eye.x, -eye.y) * distanceToSign;
                vec3 pools = texture2D(grain, point.xz * vec2(.012, .028)).rgb;
                vec3 grit = texture2D(grain, point.xz * vec2(.18, .52)).rgb - .5;
                vec2 ripple = texture2D(grain, point.xz * .43 + vec2(.024, .06) * time).rg - .5;
                vec2 disturbance = grit.xy + .54 * (pools.xy - .5) + .52 * ripple * rain;
                hit += disturbance * vec2(1.25, 7.) * (1.5 - pools.z);
                vec2 uv = vec2(hit.x / 104. + .5, (hit.y / 16. + side) * .5);
                float edge = smoothstep(0., 2., hit.y) * (1. - smoothstep(12., 15.8, hit.y));
                edge *= 1. - smoothstep(47., 51., abs(hit.x));
                edge *= 1. - smoothstep(40., 50., abs(point.x));
                float fresnel = smoothstep(.36, .98, 1. + normalize(eye).y);
                float gloss = (.15 + .85 * smoothstep(.16, .82, pools.z)) * (1. + grit.z * .95);
                // Use an explicit blur here. Derivatives of a rippled UV would wash out the neon.
                vec3 light = textureLod(street, uv, 1.4 + 2. * (1. - pools.z)).rgb;
                gl_FragColor = vec4(light, strength * edge * fresnel * gloss);
            }`,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(100, 18.3), mat);
    plane.name = "47th Street reflected signs";
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(0, .043, 22.38);
    plane.userData.noShadow = true;
    plane.renderOrder = 2;
    scene.add(plane);
    return {
        update(daylight, outside, wet, time, rain) {
            uniforms.strength.value = (1 - .93 * daylight) * (outside ? 1 : .25) * wet;
            uniforms.time.value = time;
            uniforms.rain.value = rain;
            plane.visible = uniforms.strength.value > .01;
            if (plane.visible && (lastBill !== city.marquee.material.map || lastZipper !== city.titlePlane.material.map)) paint();
        },
    };
}
