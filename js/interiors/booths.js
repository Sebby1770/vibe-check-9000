/* Working objects on Dottie's backbar and the Astoria desk. The entrance faces
   positive Z in both rooms. All parts join the existing room batches. */
import { brass, chrome, jade, cream, opal, black, neon, mint, walnut, burgundy } from './workshop.js';

const right=Math.PI/2;
function star(t,x,y,z,r){
  for(let n=0;n<8;n++) {
    const angle=n*Math.PI/4;
    const len=n%2 ? .43 : .68;
    t.box(brass,x+Math.sin(angle)*r*.57,y+Math.cos(angle)*r*.57,z,.024,r*len,.028,0,0,-angle);
  }
  t.cyl(black,x,y,z+.015,r*.36,.028,r*.36,24,0,right);
  t.cyl(opal,x,y,z+.036,r*.25,.022,r*.25,24,0,right);
}

export function pieCase(t) {
  const {box,cyl,oval,hoop,padded,pool}=t;
  // Heated display with lit chrome rails and two tiers of pastries.
  const x=-21.23,z=6.841;
  for (const edge of [x-1.066,x+1.066]){
    for(const dz of [-.35,.35])cyl(chrome,edge,1.941,z+dz,.028,.93);
    box(chrome,edge,1.943,z,.041,.045,.734);
  }
  for(const h of [1.492,1.948,2.398]){
    padded(chrome,x,h,z,2.224,.059,.769);
    box(h<2?opal:mint,x,h,z+.385,2.155,.022,.016);
    if(h>1.5)box(opal,x,h-.034,z,1.91,.016,.283);
  }
  box(jade,x,1.961,z-.351,2.065,.879,.043);
  for(const h of [1.516,1.985])pool(0xffbc69,x,h+.011,z,2.23,.81);
  for(const dx of [-.688,0,.688]){
    const base=x+dx;
    cyl(cream,base,2.011,z,.265,.054,.182,20);
    for(let i=0;i<3;i++){
      cyl(i%2?0xdba662:0x7b3426,base,2.08+i*.068,z,.203,.052,.203,22);
      cyl(cream,base,2.115+i*.068,z,.205,.019,.205,22);
    }
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4;
      oval(k%2?cream:0xe04142,base+Math.cos(a)*.151,2.29,z+Math.sin(a)*.151,.045,.04,.045);
    }
  }
  // Striped syrup tins by the serving end.
  for(let i=0;i<4;i++){
    const a=-19.88+i*.29;
    cyl(i%2?jade:burgundy,a,1.736,6.68,.102,.49,.126,16);
    for(const h of [1.56,1.855,1.963])cyl(chrome,a,h,6.68,.128,.033,.128,12);
    cyl(chrome,a,2.014,6.68,.021,.126);
    box(chrome,a,2.078,6.756,.049,.036,.169);
  }
  // Chrome and bakelite insignia on the customer side of the case.
  for(const a of [-25.33,-20.27]){
    cyl(chrome,a,.804,7.403,.4,.048,.4,36,0,right);
    cyl(burgundy,a,.804,7.433,.383,.038,.383,36,0,right);
    hoop(mint,a,.804,7.457,.32,0,0);
    star(t,a,.804,7.473,.316);
    for(const side of [-1,1])for(let n=-1;n<=1;n++){
      const w=.978-.203*Math.abs(n);
      box(chrome,a+side*(.383+w/2),.804+n*.09,7.39,w,.049,.033);
    }
  }
  // Light spilling from the red neon and the heated pie case.
  pool(0xfa6041,-23,.088,7.592,10.2,1.58);
  for(const a of [-32.1,-18.95])for(const b of [2.49,4.96]){
    for(const y of [.38,.843])box(neon,a,y,b,.654,.022,.064);
  }
}

export function concierge(t){
  const {box,cyl,oval,padded,pool}=t;
  // A Bakelite telephone, finger stops, dial ring and handset.
  const x=22.6,z=6.35;
  padded(black,x,1.49,z,.554,.227,.397);
  padded(black,x,1.59,z-.093,.37,.188,.211);
  cyl(brass,x,1.485,z+.2,.148,.04,.148,24,0,right);
  cyl(cream,x,1.485,z+.227,.072,.019,.072,16,0,right);
  for(let k=0;k<10;k++){
    const a=k*.57-.4;
    cyl(black,x+Math.cos(a)*.11,1.485+Math.sin(a)*.11,z+.225,.021,.01,.021,8,0,right);
  }
  padded(black,x,1.721,z-.056,.616,.092,.105);
  for(const sign of [-1,1]){
    const dx=sign*.292;
    oval(black,x+dx,1.666,z-.056,.085,.106,.103);
    cyl(brass,x+dx,1.61,z-.056,.09,.025);
  }
  // Register, brass binding, pen stand and bell.
  box(burgundy,24.3,1.346,6.55,.82,.036,.522);
  for(const dx of [-.192,.192]){
    box(cream,24.3+dx,1.378,6.55,.371,.031,.485);
    for(let j=0;j<9;j++)box(walnut,24.3+dx,1.395,6.37+j*.044,.315,.003,.005);
  }
  cyl(jade,23.631,1.362,6.56,.086,.094,.127,10);
  cyl(brass,23.566,1.552,6.56,.011,.363,.02,8,0,0,.41);
  oval(brass,26,1.464,6.5,.141,.117,.141);
  cyl(black,26,1.593,6.5,.043,.023);
  // Tall floral arrangement and light catching the polished marble.
  const vase=28.301;
  cyl(jade,vase,1.507,6.57,.178,.367,.125,12);
  for(const h of [1.381,1.657])cyl(brass,vase,h,6.57,h<1.5 ? .152 : .183,.046);
  for(let i=0;i<12;i++){
    const a=i*2.4,p=Math.sin(a),q=Math.cos(a),r=.135+i%3*.086;
    const h=1.94+.051*(i%4);
    cyl(0x476f52,vase+p*r*.5,(h+1.63)/2,6.57+q*r*.5,.008,Math.hypot(r,h-1.63),.008,6,a,Math.atan2(r,h-1.63));
    oval(0x385746,vase+p*r*.72,h-.115,6.57+q*r*.72,.053,.168,.023,a,.816);
    for(let k=0;k<4;k++)oval(i%3?0xa3313b:cream,vase+p*r+Math.sin(k*right)*.032,h,6.57+q*r+Math.cos(k*right)*.032,.044,.069,.044);
  }
  pool(0xffba6a,27.7,1.324,5.9,1.92,1.94);
  // Deco screens turning the gold reception pillars into an archway.
  for(const side of [-1,1]){
    for(let i=1;i<12;i++){
      const a=i*Math.PI/24;
      const xx=25.2+side*(3.5-Math.sin(a)*.836);
      const yy=3.19-Math.cos(a)*.836;
      box(brass,xx,yy,5.276,.036,1.46,.045,0,0,-side*a);
      box(brass,25.2+side*(3.5-Math.sin(a)*1.552),3.19-Math.cos(a)*1.552,5.276,
          .215,.046,.071,0,0,-side*a);
    }
    const center=25.2+side*3.5;
    cyl(jade,center,1.935,5.29,.27,.891,.283,20);
    for(const y of [1.54,2.32,2.41])cyl(brass,center,y,5.29,.299,.066,.299,20);
    star(t,25.2+side*2.66,.72,7.283,.43);
  }
}
