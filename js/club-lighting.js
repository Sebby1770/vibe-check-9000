/* The floor and the light rig share one coordinate system. Re-project the
   painted ceiling and the halo onto each glass tile without a second camera. */
import * as THREE from "three";

export function polishFloor(material, skylight) {
    material.onBeforeCompile = shader => {
        shader.uniforms.celestialGlass = { value: skylight };
        shader.vertexShader = shader.vertexShader
            .replace("#include <common>", `#include <common>
                varying vec3 tilePos;`)
            .replace("#include <project_vertex>", `#include <project_vertex>
                tilePos = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;`);
        shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", `#include <common>
                varying vec3 tilePos;
                uniform sampler2D celestialGlass;`)
            .replace("#include <color_fragment>", `#include <color_fragment>
                vec3 ray = tilePos - cameraPosition;
                vec2 slope = ray.xz / max(.1, -ray.y);
                // The narrow sloping bevel catches a slightly different part
                // of the ceiling. Fade the reflection across the leaded seam.
                vec2 edge = vMapUv - .5;
                float bevel = smoothstep(.39, .49, max(abs(edge.x), abs(edge.y)));
                slope += bevel * vec2(edge.x, -edge.y) * .085;
                vec2 projected = tilePos.xz + 7.92 * slope - vec2(0., -1.1);
                vec2 uvGlass = vec2(.5) + projected / 11.6;
                vec3 glass = texture2D(celestialGlass, uvGlass, 2.45).rgb;
                float mask = 1. - smoothstep(5.65, 5.88, length(projected));
                vec2 halo = tilePos.xz + 3.91 * slope;
                float ring = abs(length(halo) - 6.2);
                float band = 1. - smoothstep(.0, .27, ring);
                float lamp = .5 + .5 * cos(8. * atan(halo.y, halo.x));
                float gloss = .19 - .093 * bevel;
                diffuseColor.rgb += gloss * (mask * glass * .82
                    + band * vec3(1., .62, .32) * (.26 + 1.08 * pow(1. - lamp, 8.)));
            `);
    };
}

// A cone with a smooth profile in camera space. Looking tangentially through
// the beam catches less haze than looking through its centre. No hard edge
// when the player walks into the beam or looks down from the balcony.
export function beamMaterial(color) {
    const material = new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
        depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    });
    material.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader
            .replace("#include <common>", `#include <common>
                varying vec3 haze;`)
            .replace("#include <project_vertex>", `#include <project_vertex>
                vec3 eye = -mvPosition.xyz;
                haze = vec3(dot(normalize(eye), normalize(normalMatrix * normal)), uv.y, length(eye));`);
        shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", `#include <common>
                varying vec3 haze;`)
            .replace("#include <opaque_fragment>", `
                float density = smoothstep(.04, .94, abs(haze.x));
                diffuseColor.a *= density * density * smoothstep(.05, 1.4, haze.z)
                    * smoothstep(.15, .95, haze.y) * 1.75;
                #include <opaque_fragment>`);
    };
    return material;
}

export function falloff() {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const g = c.getContext("2d");
    const halo = g.createRadialGradient(48,48,0,48,48,48);
    for (const [r, alpha] of [[0,1],[.24,.75],[.55,.24],[.83,.036],[1,0]])
        halo.addColorStop(r, `rgba(255,255,255,${alpha})`);
    g.fillStyle = halo;
    g.fillRect(0, 0, 96, 96);
    return new THREE.CanvasTexture(c);
}

export function houseLights(world, { lasers, hangLeds, washes, rig, updatePanorama }) {
    const spill = new THREE.MeshBasicMaterial({
        transparent: true, blending: THREE.AdditiveBlending, map: falloff(), depthWrite: false,
    });
    const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), spill, lasers.length);
    pools.name = "Velvet Tuesday · moving light pools";
    pools.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // All beam pivots lie on the same ring. This encloses the tilted footprint
    // of every light without having to recalculate the bounds every frame.
    pools.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 17);
    pools.setColorAt(0, new THREE.Color(0));
    pools.instanceColor.setUsage(THREE.DynamicDrawUsage);
    world.add(pools);
    const aim = new THREE.Vector3(), pose = new THREE.Object3D(), color = new THREE.Color();
    const opal = new THREE.Color(0xffdc9a);
    let level = 0;
    return (dt, t, { bass, reduced, sceneColor, sceneAccent, zone, daylight }) => {
        updatePanorama(daylight);
        const inRoom = zone === "club" || zone === "lounge";
        pools.visible = inRoom;
        level = reduced ? 0 : THREE.MathUtils.damp(level, Math.min(1, bass), 8, dt);
        const accent = reduced ? .28 : .32 + .28 * level;
        rig.color.copy(opal).lerp(sceneAccent, accent).multiplyScalar(1.24 + .48 * level);
        hangLeds.forEach((mat, i) => {
            const wave = reduced ? 0 : Math.sin(t * 1.65 - i * Math.PI / 4);
            mat.color.copy(i % 2 ? sceneAccent : sceneColor).lerp(opal, .24 + .18 * wave)
                .multiplyScalar(1.3 + level * .67);
        });
        for (const m of washes) {
            if (reduced) m.opacity = Math.min(.19, m.opacity);
        }
        if (!inRoom) return;
        lasers.forEach(({ pivot, mat }, i) => {
            if (reduced) {
                // Keep a fixed, low-contrast fan when motion is reduced.
                const a = i * Math.PI / 4;
                pivot.rotation.set(.24 * Math.sin(a), 0, -.24 * Math.cos(a));
            }
            aim.set(0, -1, 0).applyQuaternion(pivot.quaternion);
            const distance = (pivot.position.y - .047) / -aim.y;
            pose.position.copy(pivot.position).addScaledVector(aim, distance);
            const diameter = .05 + .356 * distance;
            pose.scale.set(diameter, diameter / -aim.y, 1);
            pose.rotation.set(-Math.PI / 2, Math.atan2(aim.x, aim.z), 0, "YXZ");
            pose.updateMatrix();
            pools.setMatrixAt(i, pose.matrix);
            pools.setColorAt(i, color.copy(mat.color).multiplyScalar(mat.opacity * 3.1));
        });
        pools.instanceMatrix.needsUpdate = true;
        pools.instanceColor.needsUpdate = true;
    };
}
