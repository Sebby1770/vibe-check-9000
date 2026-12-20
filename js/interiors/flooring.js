/* Glazed tile and Wilton carpet. Each sample spans a few metres. Repeating in world
   space gives the diner the same grout scale as the much smaller barber shop. */
import * as THREE from 'three';
import { withPbr } from '../textures.js';

function diamond(g, x, y, radius, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y - radius);
  g.lineTo(x + radius, y);
  g.lineTo(x, y + radius);
  g.lineTo(x - radius, y);
  g.fill();
}

function mosaic(g, id, random) {
  const hotel = id === 'hotel-lobby';
  const soda = id === 'pharmacy';
  const palette = {
    diner:         ['#274345','#cebfa5'],
    'hotel-lobby': ['#948674','#c7bfa7'],
    barber:        ['#253236','#d8cdb7'],
    pharmacy:      ['#75978e','#c7d3c4'],
  }[id];
  g.fillStyle = '#55483f';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = 128 * i, y = 128 * j;
    g.fillStyle = palette[(i+j) % 2];
    g.fillRect(x+1, y+1, 126, 126);
    const sheen = g.createLinearGradient(x,y,x+100,y+128);
    sheen.addColorStop(0, 'rgba(255,246,211,.13)');
    sheen.addColorStop(1, 'rgba(14,6,0,.11)');
    g.fillStyle = sheen;
    g.fillRect(x+1, y+1, 126, 126);
    if (hotel) {
      // A different grain direction in each marble slab.
      g.save();
      g.translate(x+64,y+64);
      g.beginPath(); g.rect(-63,-63,126,126); g.clip();
      g.rotate(random()*Math.PI);
      for (let n=0; n<6; n++) {
        let h=random()*146-73;
        g.beginPath();
        for (let u=-92; u<96; u+=4) {
          h+=random()*5-2.5;
          g.lineTo(u,h+Math.sin(u*.05)*5);
        }
        g.strokeStyle=n%2?'#fdfad934':'#1b211b22';
        g.lineWidth=1.7;g.stroke();
        g.lineWidth=8;g.globalAlpha=.4;g.stroke();g.globalAlpha=1;
      }
      g.restore();
    }
    g.strokeStyle = '#fff1ce66';
    g.lineWidth = 1.2;
    g.strokeRect(x+2,y+2,124,124);
  }
  if (hotel || soda) for (let x=0; x<=512; x+=128) for (let y=0; y<=512; y+=128) {
    diamond(g,x,y,hotel?28:19,'#d9c48f');
    diamond(g,x,y,hotel?24:16,hotel?'#163531':'#27564c');
    if (hotel) diamond(g,x,y,8,'#d3a963');
  }
  for (let i=0; i<8200; i++) {
    g.fillStyle = i%2 ? '#29151220' : '#fff0c025';
    g.fillRect(random()*512,random()*512,random()*3+1,random()*2+1);
  }
}

function wilton(g) {
  g.fillStyle='#541127';
  g.fillRect(0,0,512,512);
  for(let i=-1; i<9; i++) for(let j=-1; j<9; j++) {
    const x=i*64+(j%2)*32, y=j*64;
    g.fillStyle='#7a2132';
    g.beginPath();g.arc(x,y,32,Math.PI,Math.PI*2);g.fill();
    for (let a=-3; a<=3; a++) {
      g.beginPath();g.moveTo(x,y+22);
      g.lineTo(x+Math.sin(a*.42)*31,y-Math.cos(a*.42)*31);
      g.strokeStyle='#451530';g.lineWidth=3;g.stroke();
    }
    diamond(g,x,y,6,'#d19053');
  }
  g.fillStyle='#250f223d';
  for(let n=0;n<512;n+=3)g.fillRect(0,n,512,1);
}

export function floorMaterial(id) {
  const sample=document.createElement('canvas');
  sample.width=sample.height=512;
  const g=sample.getContext('2d'), rug=id==='rivoli';
  let seed=47;
  if (rug) wilton(g);
  else mosaic(g,id,()=> (seed=seed*16807%2147483647)/2147483647);
  const tex=new THREE.CanvasTexture(sample);
  tex.name=id+' • '+(rug?'Wilton weave':'inlaid floor');
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.anisotropy=8;
  const scale={diner:2.05,'hotel-lobby':3.36,barber:1.68,pharmacy:1.95,rivoli:2.56}[id];
  const map=withPbr(tex,{worldTile:[scale,scale],strength:rug ? .11 : .26,rough:rug?[.89,.06]:[.28,.13],size:128});
  return new THREE.MeshStandardMaterial({map,roughness:1,metalness:rug?0:.07});
}
