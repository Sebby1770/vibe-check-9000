/* Paint the face at its installed aspect ratio. A secondary line fits below the
   shop name on tall panels and splits the ends of a low horizontal transom. */
import * as THREE from 'three';
import { printedCard } from '../shop-art.js';

export function enamelSign(lines, w, h, colors={}) {
  const aspect=w/h;
  if (aspect<3.3) return printedCard(lines,colors);
  const {ink='#ffe2ae',paper='#243332',trim='#d8aa63'}=colors;
  const c=document.createElement('canvas');
  const W=c.width=1024, H=c.height=Math.round(W/aspect);
  const g=c.getContext('2d');
  g.fillStyle=paper;
  g.fillRect(0,0,W,H);
  for (const offset of [.025,.085]) {
    const d=H*offset;
    g.strokeStyle=trim;
    g.lineWidth=Math.max(1,H*(offset<.05 ? .048 : .01));
    g.strokeRect(d,d,W-2*d,H-2*d);
  }
  function type(line,x,y,size,space,primary) {
    g.font=primary?'bold '+size+'px Georgia,serif':'bold '+size+'px Arial,sans-serif';
    const measured=g.measureText(line);
    const width=Math.min(measured.width,space);
    const baseline=y+(measured.actualBoundingBoxAscent-measured.actualBoundingBoxDescent)/2;
    g.textAlign='center';
    if(primary){
      g.fillStyle='#130a0999';
      g.fillText(line,x+H*.019,baseline+H*.027,space);
    }
    g.fillStyle=primary?ink:trim;
    g.fillText(line,x,baseline,space);
    return width;
  }
  const [name,subtitle='']=lines;
  if(aspect>14){
    const span=type(name,W/2,H/2,H*.78,W*.49,true);
    const room=(W-span)/2-H*.6;
    const [left,right=left]=subtitle.split(' • ');
    type(left,room/2+.25*H,H*.5,H*.44,room*.85,false);
    type(right,W-room/2-.25*H,H*.5,H*.44,room*.85,false);
  } else {
    const title=type(name,W/2,H*.375,H*.49,W*.83,true);
    const sub=type(subtitle,W/2,H*.756,H*.227,W*.81,false);
    const gap=(W-Math.max(title,sub))/2;
    for(const side of [-1,1]){
      g.save();g.translate(side===1?0:W,H*.5);g.scale(side,1);
      g.fillStyle=trim;
      for(let i=-1;i<=1;i++){
        const edge=gap*(i?.38:.22);
        g.fillRect(edge,H*(i*.1-.016),gap*.76-edge,H*.032);
      }
      g.translate(gap*.82,0);g.scale(.8,1.6);g.rotate(Math.PI/4);
      const r=Math.min(H*.061,gap*.11);
      g.fillRect(-r,-r,2*r,2*r);g.restore();
    }
  }
  const tex=new THREE.CanvasTexture(c);
  tex.name=lines.join(' / ');
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=8;
  return tex;
}
