import * as THREE from "three";
const tau = Math.PI * 2;

// The stepped crown, girdle and pavilion use individual triangle normals.
// Small rotations run a sharp specular glint across each cut in succession.
function brilliant() {
    const sectors = 14,
        points = [];
    function row(y, r, shift = 0) {
        return Array.from({ length: sectors }, (_, i) => {
            const a = ((i + shift) * tau) / sectors;
            return [Math.cos(a) * r, y, Math.sin(a) * r];
        });
    }
    const rows = [
        row(0.195, 0.125),
        row(0.133, 0.251, 0.5),
        row(0.047, 0.335),
        row(0.023, 0.335),
        row(-0.119, 0.175, 0.5),
        row(-0.276, 0.002),
    ];
    for (let i = 0; i < sectors; i++) {
        const k = (i + 1) % sectors;
        points.push(0, 0.195, 0, ...rows[0][k], ...rows[0][i]);
        for (let j = 0; j < rows.length - 1; j++) {
            const above = rows[j],
                below = rows[j + 1];
            if (j === 0 || j === 3) points.push(...above[i], ...above[k], ...below[i], ...below[i], ...above[k], ...below[k]);
            else points.push(...above[i], ...above[k], ...below[k], ...above[i], ...below[k], ...below[i]);
        }
    }
    const shape = new THREE.BufferGeometry();
    shape.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    shape.computeVertexNormals();
    return shape;
}

function sparkle() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const g = canvas.getContext("2d");
    g.translate(64, 64);
    const gradient = g.createRadialGradient(0, 0, 1, 0, 0, 64);
    gradient.addColorStop(0, "white");
    gradient.addColorStop(0.2, "#fff8cf98");
    gradient.addColorStop(1, "#fffad600");
    g.fillStyle = gradient;
    g.fillRect(-64, -64, 128, 128);
    g.rotate(0.24);
    g.fillStyle = "white";
    for (let n = 0; n < 4; n++) {
        g.beginPath();
        g.moveTo(-3, 0);
        g.lineTo(0, -61);
        g.lineTo(3, 0);
        g.fill();
        g.rotate(tau / 4);
    }
    return new THREE.CanvasTexture(canvas);
}
export function revealJewel(scene, hinge, barrier) {
    const color = new THREE.Color("#76d8f7");
    const facets = new THREE.ShaderMaterial({
        uniforms: { tint: { value: color } },
        vertexShader: `
        varying vec3 n,v,p;
        void main(){
            vec4 pos=modelViewMatrix*vec4(position,1.);
            n=normalMatrix*normal;v=-pos.xyz;p=position;
            gl_Position=projectionMatrix*pos;
        }`,
        fragmentShader: `
        varying vec3 n,v,p;
        uniform vec3 tint;
        void main(){
            vec3 ray=normalize(v);
            vec3 r=reflect(-ray,normalize(n));
            float f=.5+.5*cos(dot(r,vec3(13.,7.,1.)));
            float g=.5+.5*sin(dot(r,vec3(-5.,-8.,7.))+4.*p.y);
            float glint=pow(max(0.,dot(r,normalize(vec3(.65,.57,.61)))),19.);
            float fire=pow(1.-abs(f-g),9.);
            float edge=pow(1.-abs(dot(ray,n)),3.);
            vec3 light=tint*(.04+f*f*1.7+fire*1.04+edge*2.)+vec3(1.,.97,.92)*(2.1*glint+pow(g,15.)*.49+edge*.27);
            gl_FragColor=vec4(light,1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
        }`,
    });
    const jewel = new THREE.Mesh(brilliant(), facets);
    jewel.position.set(1.8, 1.416, 4.037);
    scene.add(jewel);
    const stars = [];
    const map = sparkle();
    for (const [x, y] of [
        [-0.17, 0.14],
        [0.26, 0.036],
        [0.036, -0.124],
    ]) {
        const star = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false, blending: THREE.AdditiveBlending }));
        star.position.set(1.8 + x, 1.416 + y, 3.685);
        stars.push(star);
        scene.add(star);
    }
    let opened = null;
    return (t, reduced, unlocked, file) => {
        if (!unlocked) opened = null;
        else if (opened === null) opened = t;
        const elapsed = unlocked ? t - opened : 0;
        const k = unlocked ? (reduced ? 1 : THREE.MathUtils.smoothstep(elapsed, 0, 1.26)) : 0;
        hinge.rotation.y = 2.11 * k;
        barrier[0] = k > 0.61 ? 0.435 : 0.91;
        barrier[2] = k > 0.3 ? 2.42 : 3.45;
        jewel.visible = k > 0.07;
        if (jewel.visible) {
            color.set(file?.tint || "#76d8f7");
            jewel.rotation.set(-0.247, reduced ? 0.47 : t * 0.43, 0.037, "XYZ");
        }
        for (const [i, glint] of stars.entries()) {
            glint.visible = k > 0.51;
            const size = reduced ? 0.125 - i * 0.044 : 0.215 * Math.pow(0.5 + 0.5 * Math.cos(3.74 * t + i * 2.78), 14);
            glint.scale.set(size, size, 1);
        }
    };
}
