/* Large venues. Furniture footprints are registered by the corresponding room.
   The open side faces the street (positive Z), including both window bays. */
import { HOTEL_CHANDELIERS } from './hotel-layout.js';
import { astoriaHall } from './astoria-hall.js';
import { diningRoom } from './dining-room.js';
import {pieCase, concierge} from './booths.js';
import {workshop, brass, chrome, jade, walnut, burgundy, cream, opal, black, neon} from './workshop.js';

const right=Math.PI/2;
function serviceRail(t,x,z,w,h) {
  const {box,cyl,shadow}=t;
  for(const side of [-1,1]){
    const edge=z+side*.04;
    box(chrome,x,h,edge,w,.093,.078);
    box(neon,x,h-.08,edge,w,.028,.043);
    for(let k=0;k<4;k++) box(chrome,x,.22+k*.17,edge,w,.018,.04);
    for(let dx=-w/2+.06;dx<=w/2;dx+=.51)box(chrome,x+dx,h/2,edge,.035,h-.06,.038);
    cyl(chrome,x,.31,z+side*.185,.035,w,.035,10,0,0,right);
  }
  shadow(x,.08,z,w*1.6,1.5);
}

function coffee(t,x,y,z) {
  t.cyl(cream,x,y+.025,z,.17,.035);
  t.cyl(cream,x,y+.134,z,.106,.19,.081);
  t.hoop(cream,x+.11,y+.14,z,.059,0,0);
  t.cyl(0x4c2119,x,y+.23,z,.094,.006);
}

function diner(t,lamp) {
  const {box,cyl,oval,hoop,shadow,pool,print}=t;
  box(jade,-22.8,.74,7.21,8.43,1.4,.07);
  box(burgundy,-25.5,.58,2.48,14.18,1.1,.034);
  box(jade,-25.5,.58,4.92,14.18,1.1,.05);
  for(const z of [2.43,4.98])serviceRail(t,-25.5,z,14.18,1.05);
  serviceRail(t,-22.8,7.28,8.35,1.32);
  box(cream,-22.8,1.436,6.4,8.61,.085,1.79);
  // Suspended double-sided menu canopy with its own chrome drip edge.
  for(const x of [-31.3,-28.1,-24.9,-21.7,-19.7]){
    cyl(chrome,x,3.58,3.71,.033,.85);
    box(opal,x,2.487,3.72,1.28,.06,.44);
    pool(0xffb252,x,1.201,3.7,3.2,2.4);
  }
  diningRoom(t,lamp);
  // Double coffee urns with brass lids, glass level indicators and stopcocks.
  for(const x of [-24.4,-23.62]){
    cyl(black,x,1.54,6.42,.3,.123);cyl(chrome,x,1.939,6.42,.26,.71,.26,18);
    for(const h of [1.62,2.25])cyl(brass,x,h,6.42,.273,.04,.273,18);
    oval(chrome,x,2.3,6.42,.28,.128,.28);cyl(black,x,2.45,6.42,.063,.09);
    box(opal,x,1.957,6.685,.055,.42,.024);
    cyl(brass,x,1.71,6.76,.043,.24,.043,8,0,right);
    box(black,x,1.735,6.85,.065,.15,.055);
  }
  for(let i=0;i<6;i++)cyl(cream,-25.13,1.505+i*.037,6.76,.22,.035,.19);
  for(const x of [-31.45,-29.35,-26.92,-21,-19.38]){
    for(const [i,c] of [0xd83627,0xf7b735].entries()){
      cyl(c,x+i*.17,1.33,3.15,.067,.28,.08);
      cyl(cream,x+i*.17,1.49,3.15,.024,.079,.055);
    }
    box(chrome,x-.24,1.315,3.15,.218,.247,.14);
    box(cream,x-.24,1.33,3.079,.154,.133,.012);coffee(t,x,1.19,2.68);
  }
  pieCase(t);
  // Fresh pies and sodas on the entrance display.
  for(const x of [-26.3,-21.92,-21.22,-20.55]){
    cyl(chrome,x,1.52,6.86,.27,.066);
    cyl(0xb45e2c,x,1.608,6.86,.236,.126,.206);
    for(let i=-2;i<=2;i++)box(cream,x+i*.084,1.677,6.86,.028,.014,.428-Math.abs(i)*.059);
    oval(0xd73828,x,1.714,6.86,.044,.042,.044);
  }
  for(const x of [-31,-28.6,-27,-23,-21]){
    hoop(chrome,x,.57,1.65,.295); hoop(chrome,x,.34,1.65,.217);
    shadow(x,.081,1.65,1.37,1.11);
  }
  // Streamlined diner trim continues around both sides of the room.
  for(const [x,dir] of [[-38.26,1],[-17.03,-1]]){
    for(const y of [1.67,3.61,3.73])box(y===3.61?neon:chrome,x,y,-2,.053,.054,28);
    for(const z of [-11,-4,3,9]){
      if(dir>0||z<3)print(z===-11?'liner':z===-4?'coffee':z===3?'soda':'skyline',x,2.6,z,2.64,1.53,dir*right,chrome);
      if(z!==9)t.sconce(x,2.62,z+2.88,dir*right);
    }
    for(const z of [-12.2,-6.2,1.2,8.6])pool(0xffb152,x+dir*.22,.083,z,4.6,5.4);
  }
  for(const x of [-30,-24]) {
    const bulb=lamp(x,-5,0xffd6a1,29);bulb.position.y=3.08;bulb.distance=13;
  }
}

function chandelier(t,x,y,z,r) {
  const {cyl,oval,hoop,pool}=t;
  cyl(brass,x,y+.27,z,.04,.65);
  for(const [i,scale] of [1,.69,.38].entries()){
    const h=y-.2*i;
    cyl(brass,x,h,z,r*scale,.094,r*scale,32);
    cyl(opal,x,h-.052,z,r*scale*.952,.025,r*scale*.952,32);
    hoop(brass,x,h+.1,z,r*scale*.96);
    const count=18-i*4;
    for(let k=0;k<count;k++){
      const a=k*2*Math.PI/count;
      oval(k%2?opal:cream,x+r*scale*.95*Math.cos(a),h-.119,z+r*scale*.95*Math.sin(a),.044,.19-.018*i,.044);
    }
  }
  pool(0xffba51,x,y+.47,z,4.64,4.64,0,Math.PI/2);
}

function foyer(t) {
  astoriaHall(t);
  const {box,cyl,oval,shadow,pool,paper,carpet,print}=t;
  const color=0x547a6d;
  for(const [x,z,w,d] of [[25,9.5,4.8,5.6],[22.6,-5.8,8.2,10],[31.7,-5.2,6,7]]){
    carpet(color,x,.099,z,w-.12,d-.12);
  }
  for(const [x,dir] of [[16.84,1],[38.36,-1]]){
    paper(0x517871,x,2.62,-2,28.08,2.74,dir*right);
    for(const [i,z] of [-10,-2,6].entries()){
      print(['liner','skyline','night'][dir>0?i:2-i],x+dir*.1,2.59,z,4.35,2.04,dir*right);
      for(const dz of [-2.77,2.77]){
        if(dir<0 && z+dz>1 && z+dz<4)continue;
        t.sconce(x+dir*.105,2.5,z+dz,dir*right);
      }
    }
  }
  // A pair of ribbed columns grows out of either end of the reception desk.
  for(const x of [21.7,28.7]){
    cyl(walnut,x,2.61,5.29,.208,2.64,.233,16);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      cyl(brass,x+Math.sin(a)*.208,2.6,5.29+Math.cos(a)*.208,.029,2.48,.029,6);
    }
    for(const [y,r] of [[1.37,.33],[1.49,.27],[3.73,.26],[3.84,.33],[3.96,.42]])cyl(brass,x,y,5.29,r,.115,r,16);
    cyl(opal,x,3.6,5.29,.255,.17,.255,16);
  }
  box(jade,25.2,3.44,5.27,6.79,.57,.22);
  for(const y of [3.15,3.72])box(brass,25.2,y,5.27,6.94,.062,.28);
  for(const x of [22.85,27.55])for(let j=-1;j<=1;j++)box(opal,x,3.43+j*.086,5.396,1.26-.3*Math.abs(j),.016,.034);
  // A starburst clock and lidded key cubbies.
  for(let n=0;n<24;n++){
    const a=n*Math.PI/12;
    box(brass,25.2+Math.sin(a)*.58,3.42+Math.cos(a)*.58,5.444,.046,n%2?.21:.46,.035,0,0,-a);
  }
  cyl(brass,25.2,3.42,5.48,.486,.092,.486,32,0,right);
  cyl(opal,25.2,3.42,5.54,.429,.036,.429,32,0,right);
  for(let i=0;i<12;i++)box(black,25.2+.365*Math.sin(i*Math.PI/6),3.42+.365*Math.cos(i*Math.PI/6),5.563,.024,.067,.01,0,0,-i*Math.PI/6);
  box(black,25.28,3.498,5.59,.031,.26,.016,0,0,-.76);
  box(black,25.09,3.53,5.59,.025,.343,.017,0,0,.76);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    box(cream,21.91+i*.44,1.724+j*.42,5,.192,.062,.04);
    if((i+j)%3)oval(brass,21.91+i*.44,1.526+j*.42,5.038,.054,.065,.017);
  }
  concierge(t);
  // The rear of the property stand faces the main entrance.
  print('skyline',28.9,.86,9.083,1.23,1.02);
  box(jade,28.9,1.72,8.833,1.78,.91,.042);
  print('night',28.9,1.72,8.86,1.53,.68);
  for(const [x,z,w,d] of [[25.2,5.9,12,6.1],[31.8,-3.4,3.2,2.12],[31.8,-5.7,5.6,2.9],[22.6,-5.9,3,2.3],[20.3,-5.9,2.55,5.3],[23.2,-9.1,5.6,2.8]]){
    shadow(x,.107,z,w,d);
  }
  for(const [x,z] of HOTEL_CHANDELIERS) {
    const near=z>7;
    chandelier(t,x,3.48,z,near?.71:.91);
    pool(0xffb250,x,.105,z,4.95,4.95);
  }
  for(const x of [17.14,23.1,29.1,35.2]){
    for(const dz of [-.14,.14])box(brass,x+dz,3.98,-2,.053,.05,28);
  }
  for(const z of [-15.8,-9.4,-3,3.4,11.9]){
    for(const dz of [-.18,.18])box(brass,26.1,3.96,z+dz,18.64,.071,.045);
  }
}

function salon(t) {
  const {box,shadow,paper,carpet,print,pool}=t;
  t.parquet(25.9,4.438,7.06,17.86,10.12);
  carpet(0x9b6152,21.2,4.482,8.9,6,5.5);
  carpet(0x965649,29.4,4.483,-3.6,2.1,20.2);
  carpet(0xab6b57,25.8,4.489,5,17.34,1.67);
  paper(0x487076,16.84,6.56,6.4,11.6,2.07,right);
  paper(0x487076,20.8,6.01,.49,7.24,3.19);
  for(const [i,z] of [3.06,6.48,9.9].entries()){
    print(['liner','night','swing'][i],16.91,6.49,z,2.24,1.62,right);
    if(i<2)t.sconce(16.96,6.6,z+1.7,right);
  }
  print('skyline',20.8,6.33,.5,4.27,1.85);
  for(const x of [18.09,23.51])t.sconce(x,6.4,.58);
  for(const y of [4.63,5.41,7.46])box(walnut,20.8,y,.523,7.25,.092,.065);
  for(const [x,z] of [[21.2,7.5],[31.1,8.1]]){
    shadow(x,4.494,z,4.6,2.67);chandelier(t,x,7.07,z,1.01);pool(0xffb260,x,4.497,z,4.5,4.5);
  }
  for(const z of [-10,-4,2]) t.pendant(26,6.98,z,.672,burgundy,1.06);
  // Velvet-lined coffers over the second-floor reading rooms. The upper
  // hall and the staircase are kept clear through the east column line.
  for(const x of [21.2,31.1]){
    const z=x<25?7.5:8.1;
    for(const [r,y,ma] of [[2.29,7.558,jade],[2.2,7.534,brass],[2.14,7.511,0x142b32],
                           [1.52,7.487,brass],[1.465,7.463,burgundy],[1.39,7.442,jade]]){
      t.cyl(ma,x,y,z,r,.038,r,40);
    }
    for(let k=0;k<32;k++){
      const a=k*Math.PI/16;
      box(k%2?brass:opal,x+1.82*Math.sin(a),7.47,z+1.82*Math.cos(a),.037,.027,k%2?.43:.61,a);
    }
  }
  for(const z of [3.35,5.59,10.68]){
    box(jade,25.74,7.556,z,17.69,.245,.204);
    box(brass,25.74,7.423,z,17.72,.04,.16);
    box(opal,25.74,7.393,z,17.71,.03,.041);
  }
  for(const x of [17.18,24.07,28.16,34.28]){
    box(jade,x,7.555,7.21,.145,.268,10.11);
    box(brass,x,7.433,7.21,.209,.054,10.18);
  }
  for(const z of [-7,-1,2.55]){
    box(jade,29.4,7.36,z,4.6,.449,.284);
    for(const side of [-1,1]){
      box(brass,29.4,7.159,z+side*.143,4.61,.051,.049);
      box(brass,29.4+side*1.883,6.981,z,.967,.11,.267,0,0,side*.449);
    }
    t.cyl(brass,29.4,7.152,z,.21,.197,.269);
    t.oval(opal,29.4,7.011,z,.211,.135,.211);
  }
  t.stack(21.55,5.06,10.32);
}

export function grandRoom(root,id,lamp){
  const t=workshop(root,id,id==='diner'?-27:26,id==='hotel-upstairs'?6.1:1.7,1,45);
  if(id==='diner')diner(t,lamp);
  else if(id==='hotel-lobby')foyer(t);
  else salon(t);
  t.flush();
}
