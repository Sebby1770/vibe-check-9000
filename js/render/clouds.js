// Two wind layers on a sky dome. A single tile of value noise is reused for
// the billows, a sun-facing edge and the lower storm deck.
import * as THREE from "three";

export function cloudDeck(scene, dusk, moon) {
    const pixels = new Uint8Array(256 * 256);
    let seed = 11254;
    for (let i = 0; i < pixels.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
        pixels[i] = seed >>> 24;
    }
    const noise = new THREE.DataTexture(pixels, 256, 256, THREE.RedFormat);
    noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
    noise.magFilter = THREE.LinearFilter;
    noise.generateMipmaps = true;
    noise.minFilter = THREE.LinearMipmapLinearFilter;
    noise.needsUpdate = true;
    for (const o of [dusk.sun, dusk.glow, moon]) o.renderOrder = -1;
    const uniforms = {
        atlas: { value: noise },
        wind: { value: 0 },
        day: { value: 0 },
        rain: { value: 0 },
        flash: { value: 0 },
        sun: { value: new THREE.Vector3() },
        luna: { value: new THREE.Vector3() },
    };
    const mat = new THREE.ShaderMaterial({
        uniforms,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec3 skyRay;
        void main(){skyRay=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `
        varying vec3 skyRay;
        uniform sampler2D atlas;
        uniform vec3 sun,luna;
        uniform float day,wind,rain,flash;
        float n(vec2 p){return texture2D(atlas,p/256.).r;}
        float cloud(vec2 p){
            mat2 twist=mat2(1.7,1.26,-1.26,1.7);
            float c=.49*n(p); p=twist*p;
            c+=.255*n(p); p=twist*p;
            c+=.142*n(p);p=twist*p;
            return c+.078*n(p)+.035*n(twist*p);
        }
        void main(){
            vec3 v=normalize(skyRay);
            float altitude=max(.0,v.y);
            vec2 p=3.05*v.xz/(altitude+.073)+vec2(wind,.31*wind);
            float haze=1.-smoothstep(.01,.55,altitude);
            float density=cloud(p)+rain*.215;
            float lower=cloud(p*.78+vec2(39.,wind*.41)+73.);
            float cover=smoothstep(.425,.69,density)*smoothstep(-.005,.10,v.y);
            vec3 light=mix(luna,sun,day);
            float silver=clamp(.5+(density-cloud(p+light.xz*.23))*3.,0.,1.);
            float dusk=(1.-smoothstep(.02,.29,abs(sun.y)));
            float edge=smoothstep(.28,.92,lower);
            float sol=clamp(dot(sun,v),0.,1.);
            float moon=clamp(dot(luna,v),0.,1.);
            float halo=(pow(sol,8.)+.54*pow(sol,70.))*day+(.6*pow(moon,12.)+1.1*pow(moon,160.))*(1.-day);
            vec3 slate=mix(vec3(.012,.027,.068),vec3(.43,.58,.75),day);
            vec3 rim=mix(vec3(.051,.097,.185),vec3(1.15,1.18,1.19),day);
            vec3 c=mix(slate,rim,clamp(1.34-density+.23*silver-.51*rain-.5*edge,0.,1.));
            c=mix(c,vec3(.92,.32,.19),dusk*(.28+.55*sol)*(.63+.37*silver));
            c+=vec3(.115,.055,.052)*haze*(.3+.7*(1.-day));
            c+=vec3(.56,.64,.85)*flash;
            c+=mix(vec3(.19,.26,.41),vec3(.98,.82,.57),day)*halo;
            gl_FragColor=vec4(c, clamp(cover*(.69+.28*rain)+halo*.31,0.,.94));
        }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(275, 40, 24), mat);
    sky.name = "Clouds above Midtown";
    sky.frustumCulled = false;
    sky.renderOrder = -0.5;
    scene.add(sky);
    return {
        sky,
        update(p, dt, look, wx, reduced, outside) {
            sky.visible = outside;
            if (!outside) return;
            sky.position.copy(p);
            uniforms.sun.value.set(look.sunX, look.sunY, look.sunZ).normalize();
            uniforms.luna.value.set(look.moonX, look.moonY, look.moonZ).normalize();
            uniforms.day.value = look.daylight;
            uniforms.rain.value = wx.rain;
            uniforms.flash.value = wx.flash;
            if (!reduced) uniforms.wind.value += dt * (0.013 + wx.rain * 0.042);
            moon.material.opacity = look.moonOp * (1 - 0.75 * wx.rain);
            dusk.sun.material.opacity = look.sunOp * (1 - 0.81 * wx.rain);
        },
    };
}
