import { registerLamp } from './render/street-lights.js';
import { brickTex, darkBrickTex, stoneTex, windowPaneTex } from './textures.js';
import { windowDisplays } from './openworld/windows.js';
import { boxBatch } from './interiors/batch.js';
import { waterTowers } from './roofline.js';
import { buildEastInterior } from './east-interiors.js';
import * as THREE from 'three';
import { addBox, unitBox } from './kit.js';
import { printedCard } from './shop-art.js';
import { createHuman, animateHuman } from './human.js';
import { DISTRICT_BUILDINGS, DISTRICT_PARKS, DISTRICT_SEATS } from './district-layout.js';

export function buildDistrict(scene) {
  const root=new THREE.Group();root.name='East district';scene.add(root);
  const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.86,...extra});
  const stone=mat(0xaca18e),road=mat(0x333e43),grass=mat(0x4c684c),iron=mat(0x2c4240),wood=mat(0x775039),cream=mat(0xd4bfa0),leaf=mat(0x43684d),trunk=mat(0x58463b);
  road.userData.wet='asphalt'; // shines in the rain (render/weather.js)
  const box=(m,x,y,z,w,h,d)=>addBox(root,unitBox,m,x,y,z,w,h,d);
  function sign(lines,x,y,z,w,h,rotation=0,paper='#274b49') {
    const texture=printedCard(lines,{ink:'#efe2bf',paper,width:768,height:192});
    texture.name=lines.join(' · ');
    const backing=box(iron,x-Math.sin(rotation)*.085,y,z-Math.cos(rotation)*.085,w+.16,h+.16,.15);backing.rotation.y=rotation;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}));
    mesh.position.set(x,y,z);mesh.rotation.y=rotation;root.add(mesh);return mesh;
  }
  // Continuous foundations; raised walks stay low enough for ground-level controls.
  box(stone,114,-.15,23,120,.25,106);
  box(road,132,-.005,22.8,84,.06,8.2);
  box(road,109,0,22,10,.065,104);
  box(road,141.5,.005,56,75,.07,8);
  for(let x=94;x<174;x+=7) if(x<102||x>116)box(cream,x,.05,22.8,3,.02,.12);
  for(let z=-25;z<74;z+=7)if(Math.abs(z-22.8)>6&&Math.abs(z-56)>6)box(cream,109,.05,z,.12,.02,3);
  for(let x=120;x<174;x+=7)box(cream,x,.06,56,3,.02,.12);
  for(const z of [17,29,50,62])for(let i=0;i<7;i++)box(cream,105+i*1.3,.06,z,.7,.02,2.2);
  // Shared instance batches keep the larger neighborhood inexpensive to draw.
  const trim=[],tanks=[],detail=boxBatch(),displays=windowDisplays();
  const brass=mat(0xc6a96e,{metalness:.55,roughness:.35});
  const glow=new THREE.MeshBasicMaterial({color:0xffdea0});
  const cladding=[brickTex(),stoneTex(),darkBrickTex()].map(map=>mat(0xede0cd,{map}));
  const palettes=['#71343a','#1f4c45','#27364c','#544737'];
  const canvas=palettes.map(p=>mat(p));
  const panes=['off','on','warm'].map(kind=>{
    const map=windowPaneTex(kind);
    return mat(0xffffff,{map,emissiveMap:map,emissive:0xffffff,roughness:.32});
  });
  const glass=new THREE.PlaneGeometry();
  let bay=0;
  function windowAt(x,y,z,yaw) {
    const i=(bay++*47+Math.round(y)*3)%13;
    const side=Math.abs(Math.sin(yaw))>.5;
    detail.geo(panes[i<6?0:i<10?1:2],glass,x,y,z,1.28,1.8,1,yaw);
    trim.push([x,y-1,z,side?.34:1.56,.13,side?1.56:.34]);
  }
  DISTRICT_BUILDINGS.forEach((b,index)=>{
    box(cladding[index%3],b.x,4+(b.h-4)/2,b.z,b.w,b.h-4,b.d);
    if(b.id)buildEastInterior(root,b);
    else box(stone,b.x,2,b.z,b.w+.15,4,b.d+.15);
    trim.push([b.x,b.h,b.z,b.w+.66,.36,b.d+.66],[b.x,b.h-.43,b.z,b.w+.29,.18,b.d+.29]);
    for(let y=5.97;y<b.h-1.42;y+=3.1) {
      for(let x=b.x-b.w/2+1.5;x<b.x+b.w/2-1;x+=2.6)for(const side of [-1,1])
        windowAt(x,y,b.z+side*(b.d/2+.035),side>0?0:Math.PI);
      for(let z=b.z-b.d/2+1.6;z<b.z+b.d/2-1;z+=2.8)for(const side of [-1,1])
        windowAt(b.x+side*(b.w/2+.035),y,z,side*Math.PI/2);
    }
    for(const facing of b.z===40?[-1,1]:[b.z<10?1:-1]) {
      const front=b.z+facing*(b.d/2+.12),yaw=facing<0?Math.PI:0;
      const palette=index%palettes.length;
      const stock=b.id==='books'?0:b.id==='bakery'?12:b.id==='arcade'?14:b.name==='PARKSIDE FLORAL'?13:15;
      // Respect the full 2.6 m opening at every walk-in address.
      const span=b.w/2-1.78,count=Math.max(1,Math.round(span/4.6)),unit=span/count;
      for(const side of [-1,1]){
        for(let i=0;i<count;i++){
          const x=b.x+side*(1.48+(i+.5)*unit);
          displays.window(detail,stock,x,1.66,front+facing*.032,unit-.15,2.22,yaw);
          detail.box(canvas[palette],x,.29,front,unit,.55,.17);
          detail.box(brass,x,.55,front+facing*.1,unit,.065,.17);
          for(const d of [-1,1])detail.box(brass,x+d*unit*.16,1.65,front+facing*.07,.05,2.2,.09);
          detail.box(cream,x+side*unit/2,1.59,front,.23,3.17,.3);
        }
        const edge=b.x+side*1.45;
        detail.box(iron,edge,1.56,front,.26,3.12,.31);
        detail.box(brass,edge,2.08,front+facing*.18,.19,1.07,.24);
        detail.box(glow,edge,2.08,front+facing*.27,.14,.88,.16);
        detail.box(cream,b.x+side*(b.w/2-.16),(b.h+4)/2,front-.11*facing,.29,b.h-4,.23);
      }
      if(!b.id||facing===1){
        detail.box(iron,b.x,1.52,front,2.72,3.04,.12);
        for(const d of [-1,1]){
          detail.box(wood,b.x+d*.63,1.39,front+facing*.066,1.19,2.78,.08);
          detail.box(brass,b.x+d*.63,1.68,front+facing*.11,.94,1.8,.04);
          detail.box(iron,b.x+d*.63,1.68,front+facing*.14,.83,1.68,.04);
        }
      }
      detail.box(canvas[palette],b.x,3.38,front+facing*.71,b.w-.4,.12,1.72,yaw,.18);
      detail.box(canvas[palette],b.x,3.16,front+facing*1.5,b.w-.4,.19,.09);
      detail.box(brass,b.x,3.07,front+facing*1.5,b.w-.38,.04,.11);
      detail.box(glow,b.x,3.27,front+facing*.53,b.w-1,.04,.11);
      sign([b.name,'EAST SIDE · MIDTOWN'],b.x,4.15,front+facing*.1,Math.min(b.w-1,9),1.1,yaw,palettes[palette]);
    }
    if(index%3===1)tanks.push([b.x,b.h+.18,b.z]);
    else detail.box(wood,b.x,b.h+1.1,b.z,2.2,2.2,2.2);
  });
  waterTowers(root,tanks);
  detail.flush(root);
  function batch(geo,material,items) {
    const mesh=new THREE.InstancedMesh(geo,material,items.length),dummy=new THREE.Object3D();
    items.forEach((p,i)=>{dummy.position.set(...p.slice(0,3));dummy.scale.set(...p.slice(3));dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);return mesh;
  }
  batch(unitBox,cream,trim);
  const trees=[],stems=[],lamps=[],bulbs=[];
  const fountainWater=[];
  DISTRICT_PARKS.forEach(p=>{
    box(grass,p.x,-.01,p.z,p.w,.1,p.d);
    box(stone,p.x,.055,p.z,4,.06,p.d);
    box(stone,p.x,.06,p.z,p.w,.06,3);
    const basin=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.4,.45,24),stone);basin.position.set(p.x,.24,p.z);root.add(basin);
    const water=new THREE.Mesh(new THREE.CircleGeometry(2.12,24),mat(0x518d94,{metalness:.35,roughness:.22}));water.rotation.x=-Math.PI/2;water.position.set(p.x,.475,p.z);root.add(water);fountainWater.push(water);
    const fountain=new THREE.Mesh(new THREE.CylinderGeometry(.25,.5,1.25,12),cream);fountain.position.set(p.x,.9,p.z);root.add(fountain);
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.95,.25,.2,16),stone);bowl.position.set(p.x,1.5,p.z);root.add(bowl);
    sign([p.name.toUpperCase(),'PUBLIC GARDEN · TAKE A SEAT'],p.x+6,1.5,p.z+p.d/2,7,1.25);
    for(const dx of [3,9])box(iron,p.x+dx,.65,p.z+p.d/2,.08,1.3,.08);
    for(const dx of [-p.w/2+3,-8,8,p.w/2-3])for(const dz of [-p.d/2+3,p.d/2-3]){
      const x=p.x+dx,z=p.z+dz;stems.push([x,1.8,z,.32,3.6,.32]);trees.push([x,4.25,z,2.1,2.6,2.1]);
    }
    // Open pergola along the rear garden path.
    for(const dx of [-5,5])for(const dz of [-1,1])box(wood,p.x+dx,1.4,p.z-7+dz,.16,2.8,.16);
    for(let dx=-5;dx<=5;dx++)box(wood,p.x+dx,2.85,p.z-7,.14,.18,3.2);
  });
  for(const s of DISTRICT_SEATS){
    box(wood,s.x,.49,s.z,2.5,.16,.65);box(wood,s.x,.96,s.z+.3,2.5,.64,.12);
    for(const dx of [-.95,.95])box(iron,s.x+dx,.27,s.z,.12,.5,.65);
  }
  for(let x=62;x<174;x+=14)for(const z of [17.2,29.4]){lamps.push([x,2.05,z,.1,4.1,.1]);bulbs.push([x,4.2,z,.38,.48,.38]);}
  for(let z=-20;z<75;z+=15)for(const x of [101,117]){lamps.push([x,2.05,z,.1,4.1,.1]);bulbs.push([x,4.2,z,.38,.48,.38]);}
  for(let x=125;x<174;x+=15)for(const z of [50,62]){lamps.push([x,2.05,z,.1,4.1,.1]);bulbs.push([x,4.2,z,.38,.48,.38]);}
  for(const [x,y,z] of bulbs)registerLamp(x,y,z);
  batch(unitBox,trunk,stems);batch(new THREE.IcosahedronGeometry(1,1),leaf,trees);
  const streetGlow=mat(0xffd69b,{emissive:0xffb856,emissiveIntensity:1.5});
  batch(unitBox,iron,lamps);batch(unitBox,streetGlow,bulbs);
  sign(['EAST AVENUE','HAWTHORNE PARK →  ·  48TH ST ↑'],100,3,28,7,1.2,Math.PI);
  sign(['47TH STREET','← CLUB & SHOPS  ·  GARDENS →'],59,2.5,15,6,1.2);
  sign(['48TH STREET','THE EASTERN BLOCK'],118,3.4,62,6,1.2,Math.PI);
  for(const [x,y,z] of [[100,3,28],[59,2.5,15],[118,3.4,62]])for(const side of [-1,1])box(iron,x+side*2,y/2-.2,z,.1,y-.4,.1);
  const peds=Array.from({length:8},(_,i)=>{
    const person=createHuman({outfit:i%2?'lady':'salesman',color:i%2?'#947269':'#5c747a',umbrella:i%3===0,scale:.94+(i%3)*.035,skin:[0xb87853,0xe2b899,0x744b38,0xc78e68][i%4],hair:[0x211b19,0x624332,0xa18b70][i%3]});
    person.position.set(65+i*13,0,i%2?29.6:16);person.rotation.y=i%2?Math.PI/2:-Math.PI/2;root.add(person);return person;
  });
  return {root,peds,seats:DISTRICT_SEATS,update(t,reduced,p,daylight=0){
    streetGlow.emissiveIntensity=.08+(1-daylight)*1.42;
    // By day the rooms behind the glass fall dark; the panes read as glass, not lamps.
    panes[0].emissiveIntensity=.22;
    for(let i=1;i<panes.length;i++){
      panes[i].color.setScalar(.3+(1-daylight)*.7);
      panes[i].emissiveIntensity=.045+(1-daylight)*.77;
    }
    displays.material.emissiveIntensity=.05+(1-daylight)*.72;
    peds.forEach((person,i)=>{if(!person.visible||person.position.distanceToSquared(p)>55*55)return;animateHuman(person,t,{mode:reduced?'idle':'walk',bpm:100});person.position.x=65+i*13+Math.sin(t*.12+i)*3;person.rotation.y=Math.cos(t*.12+i)>0?Math.PI/2:-Math.PI/2;});
    fountainWater.forEach(w=>{w.material.roughness=reduced?.25:.22+Math.sin(t*1.4)*.07;});
  }};
}
