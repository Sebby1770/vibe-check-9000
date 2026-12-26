import * as THREE from "three";

// A half-resolution view from under the waterline supplies the moving image of
// the actual boats, coasters and skyline. All wave phases are in world space.
const sea = -1.4;
const vertex = `
varying vec3 p;
uniform float clock;
void main() {
    p=(modelMatrix*vec4(position,1.)).xyz;
    p.y += .055*sin(dot(p.xz,vec2(.52,.83))+clock*1.7)
         + .036*sin(dot(p.xz,vec2(.87,-.32))-clock*1.41);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const fragment = `
varying vec3 p;
uniform sampler2D mirror;
uniform mat4 reflection;
uniform float day, clock;
uniform vec3 haze;
float hash(vec2 v) {
    vec3 q=fract(v.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p);
    f*=f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main() {
    vec3 ray=cameraPosition-p;
    float d=max(length(ray),.01);
    vec3 v=ray/d;
    vec2 q=p.xz;
    float t=clock;
    vec2 pan=vec2(.4,-.71)*t;
    float wave=noise(q*.46+pan*.48);
    float swell=noise(q*vec2(1.4,.91)-pan*.75+wave);
    vec2 surface=q+.27*wave+.15*swell;
    float ripples=(noise(surface*vec2(3.4,6.1)+pan*2.)-.5)*(1.-.86*smoothstep(11.,50.,d));
    float detail=(noise(surface*vec2(13.,18.)-t*2.)-.5)*(1.-smoothstep(16.,57.,d));
    vec2 n=vec2(wave-.5,swell-.5)*vec2(.8,.6)+vec2(ripples,detail)*.28;
    float costheta=clamp(dot(v,normalize(vec3(n.x*.4,1.,n.y*.4))),0.,1.);
    float fresnel=pow(1.-costheta,3.);
    vec4 m=reflection*vec4(p,1.);
    vec2 uv=.5+.5*m.xy/max(m.w,.001);
    float distort=.019+.077*min(1.,14./d);
    uv+=distort*vec2((n.x+detail*.15)*.22,n.y+n.x*.39+ripples*.46+detail*.28);
    vec2 off=vec2(.001,distort*(.035+ripples*.048));
    vec2 lo=vec2(.002),hi=vec2(.998);
    vec3 tint=texture2D(mirror,clamp(uv,lo,hi)).rgb*.52;
    tint+=texture2D(mirror,clamp(uv+off,lo,hi)).rgb*.26;
    tint+=texture2D(mirror,clamp(uv-off,lo,hi)).rgb*.22;
    float shimmer=.8+.48*wave+.75*ripples+.3*detail;
    vec3 marine=mix(vec3(.004,.024,.046),vec3(.014,.106,.143),day);
    float strength=(.32+.46*fresnel)*shimmer;
    vec3 colour=marine*(.55+wave+.57*ripples)+min(tint,vec3(4.))*strength;
    colour+=haze*.07*fresnel;
    gl_FragColor=vec4(colour,1.);
}`;

export function createRiver(mesh, quality) {
    const original = mesh.material,
        geometry = mesh.geometry;
    const material = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
            clock: { value: 0 },
            day: { value: 0 },
            haze: { value: new THREE.Color() },
            mirror: { value: null },
            reflection: { value: new THREE.Matrix4() },
        },
    });
    const u = material.uniforms;
    const mirror = new THREE.PerspectiveCamera(),
        f = new THREE.Vector3(),
        clip = new THREE.Vector4(),
        q = new THREE.Vector4();
    const normal = new THREE.Vector3(0, 1, 0),
        plane = new THREE.Plane();
    let sheet, target, current;
    return function draw(renderer, scene, camera, ctx, omit) {
        if (!ctx || renderer.xr.isPresenting || camera.position.y < sea + 0.14) {
            mesh.geometry = geometry;
            mesh.material = original;
            return;
        }
        if (!target) {
            const width = quality.low ? 352 : quality.gtao ? 1024 : 720;
            target = new THREE.WebGLRenderTarget(width, Math.round(width * 0.65), { type: THREE.HalfFloatType });
            sheet = new THREE.PlaneGeometry(900, 1200, quality.low ? 150 : 340, quality.low ? 200 : 420);
            u.mirror.value = target.texture;
        }
        mesh.geometry = sheet;
        mesh.material = material;
        u.day.value = ctx.daylight;
        u.clock.value = ctx.reduced ? 0 : ctx.t;
        u.haze.value.copy(scene.fog.color);
        const dir = camera.getWorldDirection(f);
        mirror.position.copy(camera.position);
        mirror.position.y = 2 * sea - camera.position.y;
        mirror.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
        mirror.up.y *= -1;
        dir.y *= -1;
        mirror.lookAt(dir.add(mirror.position));
        mirror.updateMatrixWorld();
        // Widen the reflection a little so small ripples at the edge still sample the scene.
        const projection = mirror.projectionMatrix.copy(camera.projectionMatrix),
            e = projection.elements;
        e[0] *= 0.9;
        e[5] *= 0.85;
        u.reflection.value.multiplyMatrices(projection, mirror.matrixWorldInverse);
        // Use the river as the near plane. Keep piles and hulls below it out of the reflection.
        plane.set(normal, -sea + 0.1).applyMatrix4(mirror.matrixWorldInverse);
        clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
        q.set(Math.sign(clip.x) / e[0], Math.sign(clip.y) / e[5], -1, (1 + e[10]) / e[14]);
        const divisor = clip.dot(q);
        if (divisor < 0.001) {
            mesh.material = original;
            mesh.geometry = geometry;
            return;
        }
        clip.multiplyScalar(2 / divisor);
        e[2] = clip.x;
        e[6] = clip.y;
        e[10] = clip.z + 1;
        e[14] = clip.w;
        mirror.projectionMatrixInverse.copy(projection).invert();
        current = renderer.getRenderTarget();
        const shadow = renderer.shadowMap.autoUpdate;
        const hidden = omit.filter((o) => o?.visible);
        try {
            mesh.visible = false;
            for (const o of hidden) o.visible = false;
            renderer.shadowMap.autoUpdate = false;
            renderer.setRenderTarget(target);
            renderer.render(scene, mirror);
        } finally {
            renderer.setRenderTarget(current);
            renderer.shadowMap.autoUpdate = shadow;
            mesh.visible = true;
            for (const o of hidden) o.visible = true;
        }
    };
}
