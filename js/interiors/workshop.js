/* Small, shared material library. An entire room uses one draw per finish, regardless of
   the number of accents, framed prints, individual products, contact shadows or light pools. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {boxBatch} from './batch.js';
import {gallery} from './murals.js';
import {venueArt} from './venue-art.js';

const paint = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62});
const enamel = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.42});
const light = new THREE.MeshBasicMaterial({vertexColors:true});
const sphere = new THREE.SphereGeometry(1,10,6), plane = new THREE.PlaneGeometry(1,1);
const smallSphere = new THREE.SphereGeometry(1,7,4);
const ring = new THREE.TorusGeometry(1,.074,5,22);
export const cushion = new RoundedBoxGeometry(1,1,1,1,.155);
const glassProfile = new THREE.LatheGeometry([
  [0,0],[1,0],[1,.24],[.48,.297],[.48,.358],[0,.358],
].map(([x,y])=>new THREE.Vector2(x,y)),8);
const palette = new Map();
function colored(material, color) {
  if (!palette.has(material)) palette.set(material,new Map());
  const chart = palette.get(material);
  if (!chart.has(color)) chart.set(color,{material,tint:new THREE.Color(color)});
  return chart.get(color);
}
const solid = color => typeof color === 'object' ? color : colored(paint,color);
export const metal = color => colored(enamel,color);
export const glow = color => colored(light,color);
export const brass = metal(0xd5a659), chrome = metal(0xc4d4d2), walnut = 0x653b29;
export const jade = 0x234442, cream = 0xefd4a3, black = 0x192129, burgundy = 0x92333c;
export const opal = glow(0xffdfa5), neon = glow(0xff5843), mint = glow(0x77efd0);

function texture(size, name, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'),size);
  const map = new THREE.CanvasTexture(c);
  map.name = name; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy=4;
  return map;
}

let finishes;
function fabrics() {
  if(finishes) return finishes;
  const roll = texture(256,'Scalloped silk',g=>{
    g.fillStyle='#d9d0b7';g.fillRect(0,0,256,256);
    for(let j=-1;j<6;j++) for(let i=-1;i<=4;i++){
      const x=i*64+(j%2)*32,y=64*j;
      g.fillStyle='#a89981';g.beginPath();g.arc(x,y,32,Math.PI,Math.PI*2);g.fill();
      g.strokeStyle='#fff4d5';g.lineWidth=1.5;g.stroke();
      for(let a=-4;a<=4;a++){
        g.beginPath();g.moveTo(x,y+28);g.lineTo(x+Math.sin(a*.32)*28,y-Math.cos(a*.32)*29);g.stroke();
      }
    }
  });
  const wood = texture(512,'Block parquet',g=>{
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      g.save();g.translate(32+64*i,32+64*j);if((i+j)%2)g.rotate(Math.PI/2);
      for(let k=0;k<4;k++){
        g.fillStyle=['#8a502c','#be8151','#a6663e','#ae784a','#653d27'][(i*17+j*7+k*13)%5];
        g.fillRect(-32,k*16-32,64,16);g.fillStyle='#29151455';g.fillRect(-32,k*16-32,64,1);
        for(let n=0;n<6;n++){
          g.fillStyle=n%2?'#f6d89a2a':'#29151422';
          g.fillRect((n*i*17+k*5)%18-32,k*16+n*2-30,23+(j+n)%22,1);
        }
      }
      g.restore();
    }
  });
  for(const map of [wood,roll])map.wrapS=map.wrapT=THREE.RepeatWrapping;
  const rug = texture(512,'Woven medallion',g=>{
    g.fillStyle='#351c26';g.fillRect(0,0,512,512);
    for(const [n,c] of [[5,'#eec480'],[11,'#793b33'],[16,'#c77950'],[19,'#161d21'],[43,'#dc9e67'],[46,'#212123'],[50,'#f6f1d5']]){
      g.fillStyle=c;g.fillRect(n,n,512-n*2,512-n*2);
    }
    function diamond(x,y,s,c) {
      g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=c;g.fillRect(-s,-s,s*2,s*2);g.restore();
    }
    for(let i=0;i<4;i++){
      for(let j=0;j<16;j++){
        diamond(31+j*30,31,7,'#e7b96b');diamond(31+j*30,31,3,'#482923');
      }
      g.translate(512,0);g.rotate(Math.PI/2);
    }
    for(let x=76;x<=436;x+=45)for(let y=76;y<=436;y+=45){
      diamond(x,y,12,'#b67756');diamond(x,y,9,'#e9d5a5');diamond(x,y,4,'#78523f');
    }
    for(const [r,c] of [[87,'#402634'],[83,'#edc480'],[76,'#873832'],[60,'#2d1d26'],[44,'#e9aa60'],[30,'#923c29'],[12,'#e9c790']]){
      diamond(256,256,r,c);g.fillStyle=c;g.fillRect(256-r,256-r,r*2,r*2);
    }
    for(let y=0;y<512;y+=3){g.fillStyle='#3017232f';g.fillRect(0,y,512,1);}
  });
  const penumbra = texture(128,'Soft contact',g=>{
    const fill=g.createRadialGradient(64,64,2,64,64,64);
    for(const [p,a] of [[0,1],[.25,.85],[.65,.31],[1,0]])fill.addColorStop(p,'rgba(255,255,255,'+a+')');
    g.fillStyle=fill;g.fillRect(0,0,128,128);
  });
  const lit = map=>new THREE.MeshStandardMaterial({map,roughness:.75,vertexColors:true});
  const blur={map:penumbra,transparent:true,depthWrite:false,vertexColors:true};
  finishes={
    wood:lit(wood),roll:lit(roll),rug:lit(rug),
    shade:new THREE.MeshBasicMaterial({...blur,opacity:.75}),
    glow:new THREE.MeshBasicMaterial({...blur,opacity:.46,blending:THREE.AdditiveBlending})
  };
  return finishes;
}

export function workshop(root,id,x,y,z,range=32) {
  const batch=boxBatch(), f=fabrics(), art=gallery(), group=new THREE.Group();
  group.name=id+' • fittings';group.userData.interiorDetail={x,y,z,range};root.add(group);
  const box=(c,...p)=>batch.box(solid(c),...p);
  const cyl=(c,x,y,z,r,h,base=r,n=12,ry=0,rx=0,rz=0)=>batch.cyl(solid(c),x,y,z,r,base,h,n,ry,rx,rz);
  const oval=(c,x,y,z,w,h,d,...angles)=>batch.geo(solid(c),Math.max(w,h,d)<.15?smallSphere:sphere,x,y,z,w,h,d,...angles);
  const padded=(c,...p)=>batch.geo(solid(c),cushion,...p);
  const bottle=(c,x,y,z,r)=>batch.geo(solid(c),glassProfile,x,y,z,r,1,r);
  const hoop=(c,x,y,z,r,ry=0,rx=Math.PI/2)=>batch.geo(solid(c),ring,x,y,z,r,r,r,ry,rx);
  function shadow(x,y,z,w,d,ry=0) {
    batch.geo(colored(f.shade,0x180c13),plane,x,y,z,w,d,1,ry,-Math.PI/2);
  }
  function pool(color,x,y,z,w,h,ry=0,rx=-Math.PI/2) {
    batch.geo(colored(f.glow,color),plane,x,y,z,w,h,1,ry,rx);
  }
  function paper(c,x,y,z,w,h,ry=0) {
    surface(f.roll,c,x,y,z,w,h,ry,0,2.5);
  }
  function parquet(x,y,z,w,d){
    surface(f.wood,0xffffff,x,y,z,w,d,0,-Math.PI/2,5);
  }
  function carpet(c,x,y,z,w,d,ry=0){
    batch.geo(colored(f.rug,c),plane,x,y,z,w,d,1,ry,-Math.PI/2);
  }
  function surface(material,c,x,y,z,w,h,ry,rx,period){
    const tile=plane.clone(),uv=tile.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/period,uv.getY(i)*h/period);
    batch.geo(colored(material,c),tile,x,y,z,w,h,1,ry,rx);
  }
  // Coordinates are the back face. Positive normals face along +Z at rotation zero.
  function print(id,x,y,z,w,h,ry=0,frame=brass) {
    const sx=Math.sin(ry),sz=Math.cos(ry);
    if(frame) {
      box(frame,x+sx*.04,y,z+sz*.04,w+.13,h+.13,.08,ry);
      box(black,x+sx*.09,y,z+sz*.09,w+.06,h+.06,.025,ry);
    }
    const d=frame ? .104 : 0;
    batch.geo(art.material,art.cells[id],x+sx*d,y,z+sz*d,w,h,1,ry);
  }
  function inlay(id,x,y,z,w,h,ry=0,rx=0) {
    const tile = venueArt();
    batch.geo(tile.material,tile.cells[id],x,y,z,w,h,1,ry,rx);
  }
  function pendant(x,y,z,length,shade=jade,s=1){
    cyl(brass,x,y+length/2,z,.018,length);
    cyl(brass,x,y+length-.05,z,.13,.1,.09);
    cyl(brass,x,y+.14*s,z,.104*s,.2*s,.084*s);
    cyl(shade,x,y,z,.105*s,.23*s,.37*s,20);
    cyl(brass,x,y-.114*s,z,.37*s,.033,.37*s,20);
    oval(opal,x,y-.118*s,z,.295*s,.125*s,.295*s);
    pool(0xffbc6e,x,y+length-.03,z,2.2*s,2.2*s,0,Math.PI/2);
  }
  function sconce(x,y,z,ry=0){
    const sx=Math.sin(ry),sz=Math.cos(ry);
    box(brass,x,y,z,.17,.88,.12,ry);
    cyl(brass,x+.17*sx,y-.27,z+.17*sz,.115,.15,.065);
    cyl(opal,x+.17*sx,y,z+.17*sz,.119,.43,.111);
    for(const dy of [-.19,.19,.25])cyl(brass,x+.17*sx,y+dy,z+.17*sz,.135,.036);
    pool(0xffad4a,x+.08*sx,y,z+.08*sz,1.39,2.45,ry,0);
  }
  function stack(x,y,z,n=3,angle=0){
    for(let i=0;i<n;i++){
      const a=angle+Math.sin(i*3.6)*.24,t=y+.047+i*.094;
      const cover=[burgundy,jade,walnut,0x46617b][i%4];
      box(cover,x,t,z,.39,.094,.276,a);box(cream,x,t,z,.393,.062,.28,a);
      box(cover,x-Math.sin(a)*.14,t,z-Math.cos(a)*.14,.4,.093,.032,a);
    }
  }
  return {box,cyl,oval,padded,bottle,hoop,shadow,pool,paper,parquet,carpet,print,inlay,pendant,sconce,stack,
    flush:()=>batch.flush(group)};
}
