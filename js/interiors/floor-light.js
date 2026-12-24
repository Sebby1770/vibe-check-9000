/* A single small light atlas per room. Red holds soft contact shadows, green
   marks cloth and blue records luminous fixtures seen in the polished floor.
   The reflection is reprojected for the eye without a second scene render. */
import * as THREE from 'three';
import { BOOTHS } from './diner-layout.js';
import { HOTEL_CHANDELIERS } from './hotel-layout.js';
import { NPCS } from '../people.js';

const floors = {
  // centre X/Z, finish height, width, depth, polish, colour of indirect light
  'hotel-lobby':    [27.65,-2,.111,21.8,28.4,.33,0xffcd85],
  'hotel-upstairs': [25.9,7.06,4.50,17.86,10.12,.18,0xffc77c],
  diner:    [-27.65,-2,.087,21.7,28.3,.36,0xffb385],
  records:  [-33.2,36,.044,9.9,7.9,.17,0xf2a9d5],
  pharmacy: [-21.8,36,.084,9.6,7.6,.33,0x96ffe2],
  florist:  [-12.2,36,.067,6.09,7.62,.18,0xffc39e],
  rivoli:   [5.1,36,.061,25.6,7.6,0,0xffdb9e],
  liquor:   [24.6,36,.085,9.64,7.632,.16,0xffbd63],
  barber:   [35.9,36,.09,9,7.6,.34,0xffdfab],
};

function paintAtlas(id, colliders, x, z, y, w, d) {
  const c=document.createElement('canvas');
  const scale=w>15?17:30;
  c.width=Math.ceil(w*scale); c.height=Math.ceil(d*scale);
  const g=c.getContext('2d');
  g.fillStyle='#000'; g.fillRect(0,0,c.width,c.height);
  g.setTransform(c.width/w,0,0,c.height/d,c.width/2-x*c.width/w,c.height/2-z*c.height/d);
  g.globalCompositeOperation='lighter';
  function radial(a,b,rx,rz,color,core=.1) {
    g.save();
    g.translate(a,b); g.scale(rx,rz);
    const grad=g.createRadialGradient(0,0,core,0,0,1);
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
    g.fillStyle=grad; g.fillRect(-1,-1,2,2);
    g.restore();
  }
  function shade(a,b,sx,sz) {
    // Successively softer rings model the falloff away from the plinth.
    for(let i=0;i<16;i++) {
      const t=i/16,pad=.028+1.03*t*t;
      g.fillStyle='rgba(255,0,0,'+(.067*(1-t))+')';
      g.beginPath();
      g.roundRect(a-sx/2-pad,b-sz/2-pad,sx+2*pad,sz+2*pad,pad);
      g.fill();
    }
  }
  function cloth(a,b,sx,sz) {
    g.fillStyle='#00ff00'; g.fillRect(a-sx/2,b-sz/2,sx,sz);
  }
  function pendant(a,b,s=1) {
    radial(a,b,1.22*s,1.22*s,'#000047');
    radial(a,b,.55*s,.55*s,'#0000c0',.31);
  }
  for (const r of colliders) {
    if (id==='barber' && r.minZ<37) continue; // round plinths
    shade((r.minX+r.maxX)/2,(r.minZ+r.maxZ)/2,r.maxX-r.minX,r.maxZ-r.minZ);
  }
  // Named shopkeepers turn in place. Mobile shoppers are deliberately omitted.
  for(const p of NPCS) if(Math.abs(p.y-y)<.2 && Math.abs(p.x-x)<w/2 && Math.abs(p.z-z)<d/2) {
    radial(p.x,p.z,.64,.55,'#620000');
    radial(p.x,p.z,.32,.23,'#8c0000',.15);
  }
  // Ambient occlusion where floors meet the skirting.
  for (const side of [-1,1]) {
    shade(x+side*(w/2+.1),z,.38,d);
    shade(x,z+side*(d/2+.1),w,.38);
  }
  if (id==='diner') {
    for(const b of [-11,-5,1,8]) for(const a of [-31,-24]) pendant(a,b);
    for(const booth of BOOTHS)pendant(booth.x,booth.z);
    for(const a of [-31,-28.6,-27,-23,-21])radial(a,1.65,.65,.64,'#c00000',.31);
    for(const a of [-31.3,-28.1,-24.9,-21.7,-19.7])radial(a,3.71,1.54,.64,'#0000ad',.32);
  } else if (id==='hotel-lobby') {
    for (const [a,b] of HOTEL_CHANDELIERS) {
      pendant(a,b,1.54);
      for(let i=0; i<10; i++)pendant(a+Math.sin(i*.628)*.95,b+Math.cos(i*.628)*.95,.29);
    }
    cloth(25,9.5,4.8,5.6);cloth(22.6,-5.8,8.2,10);cloth(31.7,-5.2,6,7);
    for(const [a,b] of [[18.1,10.7],[34.4,10.7],[18,-11],[34,-13.8]])radial(a,b,.81,.81,'#c10000');
  } else if(id==='hotel-upstairs') {
    pendant(21.2,7.5,1.56);pendant(31.1,8.1,1.56);
    cloth(21.2,8.9,6.2,5.7);cloth(25.8,5,17.4,1.7);cloth(29.4,-3.6,2.15,20.3);
  } else if(id==='barber') {
    for(const a of [34.15,37]){
      pendant(a,35.55);
      radial(a,35.55,.82,.82,'#c70000',.55);
    }
  } else if(id==='records') {
    cloth(-33.2,35.25,1.7,3.9);cloth(-29.925,34.25,3.15,4.1);
    pendant(-34.6,35.6);pendant(-35.9,38);pendant(-30.5,38);
    radial(-34.95,35.95,.95,.87,'#7e0000',.36);
  } else if(id==='florist') {
    cloth(-12.2,35.2,1.644,4.96);
    for(const side of [-1,1]) {
      pendant(x+side*1.4,37.12);
      for(const b of [33.746,34.98,36.31])radial(x+side*1.927,b,.65,.62,'#ba0000',.25);
    }
  } else if(id==='rivoli') {
    for(const [a,b] of [[-5.2,34.4],[1.2,34.4],[11.2,34.4],[15.6,34.4],[-2.2,35.2],[8.4,35.2],[17,36.6]])shade(a,b,1.7,.64);
  } else {
    for(const side of [-1,1]){
      shade(x+side*(id==='liquor'?3.4:3.6),35.8,.58,4.6);
      pendant(x+side*2.14,35.64);
    }
    if(id==='liquor')cloth(x,35.22,2.5,4.621);
    else shade(-24.2,33.6,1.6,.7);
  }
  const map=new THREE.CanvasTexture(c);
  map.name=id+' • floor lighting';
  return map;
}

export function floorLight(root, room) {
  const [x,z,y,w,d,polish,tint]=floors[room.id];
  const map=paintAtlas(room.id,room.mod.colliders(),x,z,y,w,d);
  const material=new THREE.ShaderMaterial({
    uniforms:{
      atlas:{value:map}, size:{value:new THREE.Vector2(w,d)},
      glint:{value:new THREE.Color(tint).multiplyScalar(polish)}
    },
    transparent:true, depthWrite:false, premultipliedAlpha:true,
    vertexShader:`
      varying vec3 eye;
      varying vec2 tc;
      void main() {
        vec4 p = modelMatrix * vec4(position,1.);
        eye = cameraPosition - p.xyz;
        tc = uv;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader:`
      varying vec3 eye;
      varying vec2 tc;
      uniform sampler2D atlas;
      uniform vec2 size;
      uniform vec3 glint;
      void main() {
        vec2 shade = texture2D(atlas,tc).rg;
        // Project the reflected ray up to the fixture plane, about 3 m up.
        vec2 ceiling = tc - eye.xz * vec2(1.,-1.) * (2.95/max(eye.y,.08)) / size;
        float lamp = texture2D(atlas,ceiling).b;
        float fade = 1.-smoothstep(21.,30.,length(eye));
        float specular = (1.-shade.g)*(1.-shade.r)*lamp;
        gl_FragColor = vec4(glint * specular, shade.r*.93) * fade;
      }`,
  });
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);
  plane.rotation.x=-Math.PI/2;
  plane.position.set(x,y,z);
  plane.name=room.id+' • reflected fixtures';
  plane.userData.interiorDetail={x,y,z,range:30+Math.hypot(w,d)*.5};
  root.add(plane);
}
