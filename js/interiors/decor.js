import * as THREE from 'three';
import {cushion} from './workshop.js';
import {boxBatch} from './batch.js';
import {woodTex,plasterTex} from '../textures.js';
import {enamelSign} from './lettering.js';
import {addBox,unitBox} from '../kit.js';

// Reusable architectural pieces: merged by material, so a furnished room stays inexpensive.
export function roomDecor(root,{fabric=0x57786f,wall=0xe0d5bb}={}){
 const batch=boxBatch(),mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.75,...extra});
 const m={wood:mat(0x694932,{map:woodTex()}),wall:mat(wall,{map:plasterTex()}),ivory:mat(0xf1e4c8),brass:mat(0xc7a568,{metalness:.65,roughness:.33}),dark:mat(0x263e3b),fabric:mat(fabric),leaf:mat(0x54755a),glow:mat(0xffe6bc,{emissive:0xffd698,emissiveIntensity:.6})};
 const b=(material,x,y,z,w,h,d,ry=0)=>batch.box(material,x,y,z,w,h,d,ry);
 const cyl=(material,x,y,z,r,h,rb=r)=>batch.cyl(material,x,y,z,r,rb,h,16);
 const sphere=new THREE.SphereGeometry(1,12,8);
 // Splayed parlour palm in a spun-brass planter.
 function plant(x,y,z,scale=1){
  cyl(m.brass,x,y+.3*scale,z,.30*scale,.56*scale,.215*scale);
  cyl(m.dark,x,y+.58*scale,z,.28*scale,.045*scale);
  cyl(m.brass,x,y+.57*scale,z,.32*scale,.037*scale);
  for(let i=0;i<17;i++){
   const a=i*2.4,lean=.25+(i%6)*.21;
   const h=scale*(.5-.034*(i%6)),r=h*Math.sin(lean);
   const dx=Math.sin(a),dz=Math.cos(a);
   batch.cyl(m.leaf,x+.1*dx*scale,y+.76*scale,z+.1*dz*scale,.009*scale,.016*scale,.42*scale,5,a,.51);
   batch.geo(m.leaf,sphere,x+(.19*scale+r)*dx,y+(.92*scale+h*Math.cos(lean)),z+(.19*scale+r)*dz,
     .105*scale,h,.024*scale,a,lean);
  }
 }
 // Channel-tufted upholstery, rolled arms, covered buttons and welt seams.
 function sofa(x,y,z,w=2.8,ry=0){
  const sn=Math.sin(ry),cs=Math.cos(ry);
  const part=(ma,dx,dy,dz,sx,sy,sz)=>b(ma,x+dx*cs+dz*sn,y+dy,z-dx*sn+dz*cs,sx,sy,sz,ry);
  const pad=(ma,dx,dy,dz,sx,sy,sz,tilt=0,roll=0)=>
    batch.geo(ma,cushion,x+dx*cs+dz*sn,y+dy,z-dx*sn+dz*cs,sx,sy,sz,ry,tilt,roll);
  part(m.wood,0,.24,0,w-.06,.22,1);
  part(m.brass,0,.348,0,w-.055,.027,1.005);
  part(m.fabric,0,.89,-.448,w-.05,1.04,.155);
  const count=w>2?3:2, spacing=(w-.34)/count;
  for(let i=0;i<count;i++){
   const dx=spacing*(i-(count-1)/2);
   pad(m.fabric,dx,.51,.072,spacing-.012,.318,.91);
   for(let k=-1;k<=1;k++){
    const xpos=dx+spacing*k/3;
    pad(m.fabric,xpos,1.024,-.328,spacing/3-.008,.88,.221,-.08);
    part(m.brass,xpos,1.06,-.214,.03,.031,.023);
   }
  }
  for(const side of [-1,1]){
   const arm=side*(w/2-.102);
   pad(m.fabric,arm,.78,0,.21,.73,1.044);
   pad(m.fabric,arm,1.083,0,.243,.149,1.071);
   part(m.brass,arm,1.015,.01,.22,.015,1.026);
   part(m.brass,side*(w/2-.25),.13,0,.07,.26,.7);
   if(w>2){
    pad(m.ivory,side*(w/2-.54),.875,-.052,.472,.467,.223,-.21,.21*side);
    pad(m.fabric,side*(w/2-.445),.83,.013,.317,.36,.19,-.23,.24*side);
   }
  }
 }
 function table(x,y,z,w=1.3,d=.8){b(m.wood,x,y+.59,z,w,.12,d);for(const dx of [-w*.38,w*.38])for(const dz of [-d*.32,d*.32])b(m.brass,x+dx,y+.29,z+dz,.045,.55,.045);}
 function lamp(x,y,z){
  cyl(m.brass,x,y+.035,z,.2,.07);
  cyl(m.brass,x,y+.4,z,.027,.72);
  batch.geo(m.dark,sphere,x,y+.30,z,.14,.254,.14);
  for(const dy of [.11,.48])cyl(m.brass,x,y+dy,z,.12,.051);
  batch.cyl(m.glow,x,y+.86,z,.22,.37,.36,24);
  for(const [h,r] of [[.68,.374],[1.04,.224]])cyl(m.brass,x,y+h,z,r,.023);
  cyl(m.glow,x,y+.68,z,.26,.022);
 }
 function frame(lines,x,y,z,w,h,ry=0,colors={}){
  // Keep the frame separate from its wall/furniture so mounting audits can distinguish them.
  const holder=new THREE.Group();holder.name=lines.join(' / ');root.add(holder);
  const backing=addBox(holder,unitBox,m.brass,x,y,z,w+.12,h+.12,.1);backing.rotation.y=ry;
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:enamelSign(lines,w,h,{paper:'#304e48',ink:'#e4cca0',...colors})}));
  pane.position.set(x+Math.sin(ry)*.058,y,z+Math.cos(ry)*.058);pane.rotation.y=ry;holder.add(pane);return pane;
 }
 function rug(x,y,z,w,d){b(m.fabric,x,y,z,w,.018,d);for(const dx of [-w/2+.12,w/2-.12])b(m.brass,x+dx,y+.012,z,.045,.009,d-.24);for(const dz of [-d/2+.12,d/2-.12])b(m.brass,x,y+.012,z+dz,w-.24,.009,.045);}
 return {m,b,cyl,plant,sofa,table,lamp,frame,rug,flush(){const meshes=batch.flush(root);sphere.dispose();return meshes;}};
}
