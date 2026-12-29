/* Eastern shop fixtures and stock. Room size comes from district-layout, so these
   align with the passage, main counter and existing shelf collision volumes. */
import {workshop, brass, chrome, jade, walnut, burgundy, cream, opal, black, glow, neon, mint} from './workshop.js';
import { shopExhibits } from './shop-exhibits.js';

const right=Math.PI/2, back=Math.PI;
function bookshop(t,x,z,rear) {
  const {box,cyl,oval,shadow,pool}=t;
  for(const side of [-1,1]){
    const a=x+side*1.166;
    if(side<0){
      // Pull-chain banker's lamp.
      cyl(brass,a,1.303,z,.175,.076,.214);
      cyl(brass,a,1.508,z,.021,.441);
      box(brass,a,1.701,z-.106,.045,.043,.256);
      cyl(jade,a,1.738,z-.173,.136,.524,.136,16,0,0,right);
      box(opal,a,1.62,z-.173,.458,.036,.19);
      box(brass,a-.199,1.56,z-.21,.009,.225,.009);
      oval(brass,a-.199,1.421,z-.21,.031,.052,.031);
      pool(0xffb048,a,1.269,z-.189,1.18,.7);
    }else{
      t.stack(a,1.262,z,4,.29);
      t.stack(a-.45,1.262,z-.254,2,-.28);
      t.print('novel',a-.505,1.665,z+.114,.32,.414,back);
      box(brass,a-.505,1.377,z+.115,.036,.245,.035);
    }
    t.sconce(x+side*3.45,1.857,rear-.31,back);
    t.stack(x+side*2.994,.888,rear-1.523,3);
    shadow(x+side*2.6,.075,rear-1.36,3.64,2.16);
  }
  // Stitched ledger opened on the counter.
  for(const dir of [-1,1]){
    box(walnut,x+.148*dir,1.284,z,.31,.051,.409,0,0,-dir*.09);
    box(cream,x+.148*dir,1.312,z,.295,.031,.384,0,0,-dir*.09);
    for(let n=-3;n<=3;n++)box(jade,x+.151*dir,1.331,z+.044*n,.215,.004,.006,0,0,-dir*.09);
  }
  t.carpet(0x935533,x,.096,z+6.06,3.59,7.702);
}

function bakery(t,x,z,rear) {
  const {box,cyl,oval,hoop}=t;
  // Cakes in the existing glass display. Keep the gap at face height.
  for(const side of [-1,1]){
    const a=x+side*1.031;
    cyl(cream,a,1.314,z,.346,.088,.282,20);
    for(let i=0;i<2;i++){
      const h=1.445+i*.126;
      cyl(side>0?0xa65431:0xe79758,a,h,z,.281,.117,.282,20);
      cyl(side>0?0x54271f:0xdd7778,a,h+.059,z,.293,.047,.293,20);
    }
    for(let k=0;k<9;k++){
      const a1=k*2*Math.PI/9,xx=a+.207*Math.cos(a1),zz=z+.207*Math.sin(a1);
      oval(0xffe6b4,xx,1.678,zz,.066,.064,.067);
      if(k%2===0)oval(burgundy,xx,1.741,zz,.034,.043,.034);
    }
    for(const rz of [z-.304,z+.31])box(brass,x+side*1.58,1.609,rz,.05,.644,.05);
    t.print(side>0?'bakery':'coffee',x+side*3.714,1.38,rear-.22,1.522,1.793,back);
  }
  for(let i=0;i<3;i++){
    const xx=x-.392+i*.398;
    cyl(chrome,xx,1.307,z,.204,.037);
    for(let k=0;k<2;k++){
      hoop(0xb16b31,xx,1.35+k*.091,z,.133);
      cyl(i===1?burgundy:0xce8d43,xx,1.354+k*.091,z,.134,.101,.174,18);
      cyl(i===1?0xdb835f:cream,xx,1.408+k*.091,z,.126,.038,.137,18);
    }
    oval(i===1?cream:burgundy,xx,1.555,z,.059,.065,.058);
  }
  box(opal,x,1.918,z-.12,3.018,.023,.052);
  for(let i=-8;i<=8;i++)box(i%2?cream:burgundy,x+i*.193,2.019,z,.19,.054,.791);
  // Scored loaves on wooden trays.
  for(const side of [-1,1]){
    const shelf=x+side*4.743;
    for(let zz=rear-13.916;zz<rear-1.6;zz+=1.2)for(let i=0;i<3;i++){
      const y=.266+i*.62;
      box(walnut,shelf,y,zz,.412,.046,1.056);
      for(const dx of [-.094,.094]){
        oval(i===0?0xb85422:0xc77937,shelf+dx,y+.125,zz,.106,.132,.429);
        for(const k of [-1,0,1])box(0xf3c680,shelf+dx,y+.249,zz+k*.126,.108,.024,.033,.4);
      }
    }
  }
}

function arcade(t,x,z,rear){
  const {box,oval,hoop,print,pool}=t;
  const colors=[neon,mint,glow(0xf985ce),opal];
  // Tin backglasses on the wall of arcade machines. The four colored bulbs echo Signal Match.
  for(const side of [-1,1]){
    const sx=x+side*8.695;
    for(let i=0;i<4;i++){
      const zz=rear-8+i*1.75, color=colors[i];
      box(i%2?burgundy:jade,sx+side*.098,.471,zz,.17,.816,1.302);
      box(color,sx,.832,zz,.034,.026,1.284);
      box(color,sx,1.944,zz,.047,.051,1.211);
      for(const dz of [-.601,.601])box(chrome,sx,1.204,zz+dz,.083,1.736,.061);
      print(i%2?'arcade':'skyline',sx-side*.038,1.491,zz,.769,.643,-side*right,null);
      box(brass,sx,.631,zz,.061,.217,.132);
      box(black,sx-side*.039,.641,zz,.028,.114,.023);
      for(let k=0;k<3;k++)oval(colors[(i+k)%4],sx-side*.178,1.043,zz-.25+k*.23,.062,.047,.062);
    }
  }
  // Light chases, prize stacks and tin rockets at Lenny's counter.
  for(const side of [-1,1]){
    const a=x+side*.953, color=colors[side>0?0:1];
    for(let i=0;i<3;i++){
      box(i%2?burgundy:jade,a,1.321+i*.133,z,.681,.12,.392);
      box(cream,a,1.321+i*.133,z-.203,.369,.054,.019);
    }
    oval(color,a,1.924,z,.102,.284,.102);
    for(const dx of [-.099,.099])oval(chrome,a+dx,1.816,z,.055,.161,.043,0,0,dx*2.88);
    oval(black,a,1.952,z-.096,.045,.05,.01);
    print('arcade',x+side*5.853,2.085,rear-.196,2.016,2.733,back);
    for(let i=0;i<3;i++){
      const c=colors[(i+(side>0?1:0))%colors.length];
      box(c,x+side*(2.036+i*.338),3.674,z+2.072,.081,.06,9.089);
      box(c,x+side*(2.036+i*.338),.089,z+2.072,.044,.013,9.087);
      box(c,x+side*(4.184+i*.245),2.117,rear-.234,.046,3.119,.056);
    }
    for(const zz of [z-.4,z+1.677,z+3.8]){
      for(const i of [-1,1]){
        const xx=x+side*(6.657+i*.424);
        box(chrome,xx,3.375,zz,.028,.969,.028);
      }
      box(black,x+side*6.657,2.802,zz,2.185,.301,.216);
      box(color,x+side*6.657,2.75,zz,2.174,.094,.232);
    }
    pool(side>0?0x8f4277:0x339b9e,x+side*3.373,.091,z+2,4.027,8.07);
  }
  for(let i=0;i<4;i++){
    const xx=x-.377+i*.25;
    t.cyl(chrome,xx,1.295,z,.102,.042);
    t.cyl(colors[i],xx,1.354,z,.085,.078);
  }
  for(const y of [.309,1.135])box(mint,x,y,z-.415,3.232,.018,.039);
  hoop(neon,x,3.323,z+2.121,1.461);
  hoop(opal,x,3.309,z+2.121,1.237);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,xx=x+Math.sin(a)*1.357,zz=z+2.121+Math.cos(a)*1.357;
    oval(colors[i%4],xx,3.301,zz,.104,.143,.104);
    if(i%4===0)box(chrome,xx,3.622,zz,.028,.632,.028);
  }
  for(let i=-6;i<=6;i++)box(colors[(i+6)%4],x+i*.662,3.591,rear-.224,.555,.037,.08);
}

export function eastRoom(root,b,counter){
  const {x,z,w,d,id}=b, rear=z+d/2, front=z-d/2, books=id==='books', bread=id==='bakery';
  const t=workshop(root,id,x,1.7,z,34);
  const {box,print,shadow,pool}=t;
  if(books||bread) {
    t.parquet(x,.065,z,w-.439,d-.491);
    if(bread){
      for(const sign of [-1,1]) {
        box(burgundy,x+sign*1.82,.086,z,.089,.015,d-1.019);
        for(let k=0;k<11;k++)box(jade,x+sign*1.541,.093,front+.893+k*1.372,.21,.016,.21,Math.PI/4);
      }
    }
    for(const side of [-1,1]){
      const sx=x+side*(w/2-1.183);
      box(walnut,sx,2.207,z,.224,.182,d-2.853);
      box(opal,sx-side*.122,2.157,z,.048,.04,d-2.912);
      for(let zz=front+1.581;zz<rear-1;zz+=2.565){
        box(books?walnut:jade,sx-side*.113,1.16,zz,.149,2.236,.085);
        box(brass,sx-side*.196,1.166,zz,.017,2.249,.046);
      }
      for(const [i,zz] of [front+3.3,z,rear-3.3].entries()){
        const xx=x+side*(w/2-.354);
        if(i!==1)print(books?(i?'novel':'swing'):(i?'coffee':'bakery'),xx,2.968,zz,1.729,1.223,-side*right);
        t.pendant(x+side*2.636,2.887,zz+.53,.957,books?jade:burgundy,1.172);
        pool(0xffc04f,x+side*2.67,.099,zz+.53,3.47,3.887);
      }
    }
  }
  shadow(x,.098,counter.z,5.123,2.061);
  for(const dx of [-1.562,1.562])box(brass,x+dx,.628,counter.z-.41,.042,1.123,.037);
  if(books)bookshop(t,x,counter.z,rear);
  else if(bread)bakery(t,x,counter.z,rear);
  else arcade(t,x,counter.z,rear);
  shopExhibits(t, root, id, x, counter.z, z);
  t.flush();
}
