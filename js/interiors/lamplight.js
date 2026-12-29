// Axial light shafts. Each quad turns only around its vertical axis so the
// pool stays directly beneath the shade as the camera tilts. The depth test
// clips the light against the bar, customers, tables and the plane of the floor.
import * as THREE from "three";
import { HOTEL_CHANDELIERS } from "./hotel-layout.js";
import { BOOTHS } from "./diner-layout.js";
import { SUB_STAIRS, SUBWAY_Y, PLATFORM } from "../zones.js";

export function lamplight(parent, sources) {
    const vertices=[],uvs=[],colors=[],indices=[],sizes=[];
    for(const [x,y,z,r,h,color=0xffcb88,intensity=1] of sources) {
        const c=new THREE.Color(color).multiplyScalar(intensity);
        const n=vertices.length/3;
        for(let i=0;i<4;i++){
            vertices.push(x,y,z);
            colors.push(c.r,c.g,c.b);
            sizes.push(r,h);
        }
        uvs.push(-1,0,1,0,-1,1,1,1);
        indices.push(n,n+1,n+2,n+2,n+1,n+3);
    }
    const g=new THREE.BufferGeometry();
    for(const [key,data,n] of [["position",vertices,3],["uv",uvs,2],["size",sizes,2],["hue",colors,3]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(data,n));
    g.setIndex(indices);
    g.computeBoundingSphere();
    g.boundingSphere.radius+=Math.max(...sources.map(s=>s[3]+s[4]));
    const m=new THREE.ShaderMaterial({
        blending:THREE.AdditiveBlending, transparent:true, depthWrite:false,
        vertexShader:`
            attribute vec2 size;
            attribute vec3 hue;
            varying vec3 tint;
            varying vec2 lamp;
            void main(){
                vec3 origin=(modelMatrix*vec4(position,1.)).xyz;
                vec3 delta=cameraPosition-origin;
                vec3 axis=vec3(delta.z,0.,-delta.x)/max(.01,length(delta.xz));
                vec3 p=origin + axis*size.x*uv.x;
                p.y -= (1.-uv.y)*size.y;
                tint=hue*smoothstep(.25,1.45,length(delta.xz));
                lamp=uv;
                gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
            }`,
        fragmentShader:`
            varying vec3 tint;
            varying vec2 lamp;
            void main(){
                float t=1.-lamp.y;
                float l=lamp.x/(.22+.78*t);
                float shaft=pow(max(0.,1.-l*l),2.)*lamp.y*lamp.y;
                float aura=exp(-4.8*abs(lamp.x)-11.*t);
                float edge=smoothstep(0.,.067,t);
                gl_FragColor=vec4(tint, (.063*shaft+.28*aura)*edge);
                #include <colorspace_fragment>
            }`
    });
    const mesh=new THREE.Mesh(g,m);
    mesh.name="Light through the shades";
    parent.add(mesh);
    return mesh;
}

export function houseLamps(scene) {
    const sources={
        hotel: HOTEL_CHANDELIERS.map(([x,z])=>[x,3.28,z,2.46,3.16]),
        suite: [[21.2,6.98,7.5,1.98,2.49],[31.1,6.98,8.1,1.98,2.49]],
        diner: BOOTHS.map(b=>[b.x,2.89,b.z,1.47,2.22,0xffb585,.7]),
        rivoli: [[-2,3.14,35.8,1.99,3],[13,3.14,35.8,1.99,3]],
        lounge: [[-11.2,6.4],[10.6,6.2],[-10.8,-4.5],[10.4,-5.2],[-11,1],[10.5,1.2]]
            .map(([x,z])=>[x,7.22,z,1.81,2.63,0xffb87c,.88]),
        lanes: [-15,-9,-4.5,4.5,9,15].map(x=>[65+x,21.8,185,2.25,3.6,0xffc98b,.87]),
        books: [], bakery: [], plaza: [],
        studio: [-6,-3,0,3,6].map((x,i)=>[65+x,38.82,166.33,1.92,4.45,i%2?0xff9882:0xffe9b8]),
        subway: [],
        meridian: [],
        palace: [[421,4.46,-45,3.46,4.38]],
        boatclub: [],
    };
    for (const s of [-1,1]) {
        for (const z of [35.83,40.53,45.23]) {
            sources.books.push([124+s*2.636,2.75,z,1.44,2.61]);
            sources.bakery.push([138+s*2.636,2.75,z,1.44,2.61]);
        }
        for (const z of [-8,0,8]) sources.plaza.push([65+s*10.16,5.01,175+z,2.45,4.99]);
        for (const z of [-10.2,6.9]) sources.palace.push([421+s*9,5.4,-45+z,2.97,5.31]);
    }
    for(let x=PLATFORM.minX+.12+1.6;x<PLATFORM.maxX;x+=3.2) {
        if(x>SUB_STAIRS.minX-.1 && x<SUB_STAIRS.maxX+.1) continue;
        if(x+1.6<SUB_STAIRS.minX-.4 || x+1.6>SUB_STAIRS.maxX+.4)
            sources.subway.push([x+1.6,SUBWAY_Y+2.119,28.3,1.42,2.08,0xffefcf,.59]);
    }
    for (let x=329;x<368;x+=10) for(const z of [-16.5,1.5])
        sources.meridian.push([x,6.76,z,3.6,6.72,0xbce8ff,1.08]);
    for(const x of [497.71,502.5,507.29]) for(const z of [17.22,23,28.78])
        sources.boatclub.push([x,3.45,z,2.15,3.39,0xffd295,.73]);
    const group=new THREE.Group();
    scene.add(group);
    let last;
    const cache=new Map();
    function update(zone) {
        if(last===zone) return;
        last=zone;
        group.visible=!!sources[zone]?.length;
        if(!group.visible) return;
        if(!cache.has(zone)) cache.set(zone,lamplight(group,sources[zone]));
        for(const [id,m] of cache) m.visible=id===zone;
    }
    return {group,update};
}
