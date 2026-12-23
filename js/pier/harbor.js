import * as THREE from "three";
import { artwork } from "../openworld/belmont-art.js";
import { boxBatch } from "../interiors/batch.js";

// Lamps on the far shore break into little dancing reflections. Use the
// viewing ray so each streak stays underneath its building as the train banks.
export function harbor(root) {
    let seed = 8671;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const b = boxBatch();
    const windows = artwork(256, 512, (g, w, h, r) => {
        g.fillStyle = "#172231";
        g.fillRect(0, 0, w, h);
        for (let x = 6; x < 250; x += 20)
            for (let y = 8; y < 500; y += 25) {
                g.fillStyle = r() > 0.39 ? "#1d2e40" : r() > 0.46 ? "#ffb76d" : "#fff5b8";
                g.fillRect(x, y, 10, 14);
            }
    });
    const block = new THREE.MeshBasicMaterial({ map: windows, color: 0xffead1 });
    const quay = new THREE.MeshStandardMaterial({ color: 0x19233a });
    const beacon = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.3, 0.13) });
    const lamps = [];
    for (const [x, z, w, d] of [
        [553, 165, 340, 44],
        [707, -46, 51, 466],
        [548, -228, 320, 42],
    ]) {
        b.box(quay, x, -1.8, z, w, 6, d);
        const across = w > d;
        for (let i = 0; i < 20; i++) {
            const s = (i - 9.5) / 20,
                X = x + (across ? s * w : rand() * 24 - 12),
                Z = z + (!across ? s * d : rand() * 24 - 12);
            const h = 18 + rand() ** 2 * 52;
            b.box(block, X, h / 2, Z, 13 + rand() * 5, h, 14 + rand() * 5);
            if (i % 4 === 2) {
                b.box(quay, X, h + 2, Z, 10, 4, 10);
                b.box(quay, X, h + 6, Z, 0.6, 8, 0.6);
                b.box(beacon, X, h + 10, Z, 1, 1, 1);
            }
        }
    }
    for (const [x, z] of [
        [422, 142],
        [478, 142],
        [553, 142],
        [608, 142],
        [669, 142],
        [681, 82],
        [679, -5],
        [680, -96],
        [681, -169],
        [596, -205],
        [515, -205],
        [450, -205],
    ]) {
        b.box(beacon, x, 1.6, z, 1.8, 1.2, 1.8);
        lamps.push(new THREE.Vector2(x, z));
    }
    b.flush(root);
    const material = new THREE.ShaderMaterial({
        uniforms: { clock: { value: 0 }, lamps: { value: lamps }, night: { value: 1 } },
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec3 v;
        void main(){ vec4 p=modelMatrix*vec4(position,1.); v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p; }`,
        fragmentShader: `uniform float clock,night;uniform vec2 lamps[12];varying vec3 v;
        void main(){
            vec2 p=v.xz;vec2 dir=normalize(p-cameraPosition.xz);
            float phase=sin(p.x*.68+clock)+cos(p.y*.46-clock*.8);
            float ripple=sin(p.y*8.+p.x*2.+clock*2.+phase)+sin(p.y*4.-p.x+clock)+cos(p.y*13.+p.x+clock*1.7+phase);
            float edge=1.-smoothstep(118.,164.,abs(p.y+30.));
            vec3 color=vec3(.013,.043,.066)*(.56+.10*ripple);
            for(int i=0;i<12;i++){
                vec2 delta=lamps[i]-p;
                float width=abs(dot(delta,vec2(-dir.y,dir.x)) + ripple*3.);
                float strength=smoothstep(0.,1.,dot(delta,dir))*(1.-smoothstep(.1,5.,width))*max(0.,ripple-.22);
                color+=(i==4||i==7||i==11?vec3(.11,.63,.95):vec3(1.,.32,.06))*strength*.20;
            }
            gl_FragColor=vec4(color*night*edge,1.);
        }`,
    });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(305, 390), material);
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(533, -1.356, -15);
    root.add(sea);
    return ({ t, reduced, daylight }) => {
        material.uniforms.clock.value = reduced ? 0 : t;
        material.uniforms.night.value = 1 - daylight * 0.84;
    };
}
