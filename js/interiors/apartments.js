/* Each property owns its finish and print selection. Coordinates are local to the
   existing home group (Mercer Row applies its 4.4 metre offset at the group level). */
import {workshop, brass, chrome, cream, jade, black, walnut, opal, metal, burgundy} from './workshop.js';

const designs = {
  studio:   [0x47738b,0x769eb0,0xc48657,'night','swing'],
  loft:     [0x436750,0x97ae72,0xb65e50,'garden','roses'],
  suite:    [0x84442e,0xd59e54,0x783440,'liner','skyline'],
  mercer:   [0x43695e,0x98b193,0xb97649,'garden','novel'],
  parkview: [0x944f42,0xc3896c,0x285967,'skyline','coffee'],
};

export function furnishHome(room,r,home) {
  const {minX:x0,maxX:x1,minZ:z0,maxZ:z1}=r;
  const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
  const park=home.floorY===0;
  const t=workshop(room,home.id,x,park?1.7:6.1,z,21);
  const {box,cyl,oval,shadow,pool,carpet,paper,print,sconce}=t;
  const [wall,fabric,accent,scene,study]=designs[home.id];
  const trim=home.id==='studio'?chrome:brass;
  t.parquet(x,4.517,z,w-.2,d-.2);
  carpet(fabric,x+.4,4.552,z+.25,w*.62,d*.55);
  paper(wall,x0+.086,6.03,z,d-.2,3.08,Math.PI/2);
  paper(wall,x,6.03,z1-.086,w-.2,3.08,Math.PI);
  for(const h of [4.72,5.36,7.43]){
    box(h===5.36?trim:walnut,x0+.12,h,z,.054,.069,d-.16);
    box(h===5.36?trim:walnut,x,h,z1-.119,w-.18,.069,.053);
  }
  for(const side of [-1,1]){
    const xx=x+side*(w/4+.717);
    paper(wall,xx,6.058,z0+.089,w/2-1.44,3.11);
    cyl(trim,x+side*1.93,7.38,z0+.22,.056,.118);
    for(let i=0;i<7;i++){
      const offset=x+side*(1.545+i*.065);
      cyl(i%2?fabric:wall,offset,6.365,z0+.176+(i%2)*.04,.06,1.95,.066,8);
      cyl(trim,offset,6.02,z0+.176+(i%2)*.04,.073,.067,.073,8);
    }
    sconce(x+side*2.19,6.55,z0+.23);
  }
  // Chalky ceramic sill, tiebacks and a faint patch of reflected window light.
  box(cream,x,5.756,z0+.226,3.18,.055,.332);
  pool(0x9ccec9,x,4.563,z0+1.15,4.5,3.6);
  pool(0xffa954,x,4.567,z,3.65,3.65);
  pool(0xffbe6e,x,7.65,z,3.06,3.06,0,Math.PI/2);
  cyl(trim,x,7.338,z,.198,.102,.121);
  cyl(trim,x,6.976,z,.396,.038,.396,22);

  cyl(opal,x,6.947,z,.351,.026,.351,22);
  for(const side of [-1,1]){
    const start=side<0?z0+.12:home.doorZ+.86;
    const end=side<0?home.doorZ-.86:z1-.12;
    const zz=(start+end)/2;
    paper(wall,x1-.09,6.03,zz,end-start,3.06,-Math.PI/2);
    for(const y of [4.68,5.36,7.433])box(y===5.36?trim:walnut,x1-.122,y,zz,.047,.076,end-start);
    box(walnut,x1-.117,5.762,home.doorZ+side*.882,.098,2.663,.114);
  }
  box(walnut,x1-.116,7.129,home.doorZ,.111,.146,1.902);
  // Give the tucked blanket a drop, ticking and a contrasting folded foot throw.
  const bed=x0+1.6, bz=z0+1.95;
  shadow(bed,4.564,bz,3.72,4.12);
  box(fabric,bed,5.161,bz+.47,2.225,.326,1.593);
  for(const dz of [.645,.77,1.095])box(cream,bed,5.173,bz+dz,2.23,.328,.038);
  box(accent,bed,5.177,bz+.927,2.239,.34,.223);
  for(let k=-4;k<=4;k++) {
    box(wall,bed+.257*k,5.39,bz-1.165,.242,.949,.09);
    oval(trim,bed+.257*k,5.765,bz-1.116,.025,.025,.023);
  }
  box(walnut,bed,5.912,bz-1.202,2.49,.089,.173);
  for(const side of [-1,1]) {
    oval(0xf3dfbe,bed+side*.524,5.421,bz-.826,.528,.19,.371,side*.068,.23);
    oval(accent,bed+side*.511,5.472,bz-.468,.397,.241,.122,0,-.29);
  }
  // Paintings, wall washers and writing accessories. Leave the optional turntable clear.
  const px=park?x0+2.1:x0+.122;
  if(park){
    print(study,px,6.684,z0+.102,1.651,1.315);
    print(scene,x,6.437,z1-.157,3.1,1.56,Math.PI);
    for(const sign of [-1,1])sconce(x+sign*2,6.48,z1-.177,Math.PI);
  }else{
    const artZ=z0+d*.4;
    print(scene,px,6.519,artZ,d*.415,1.517,Math.PI/2);
    print(study,x1-1.41,6.494,z1-.155,1.25,1.534,Math.PI);
    sconce(x0+.167,6.439,z1-1.26,Math.PI/2);
  }
  const desk=x1-1.25;
  box(walnut,desk,5.088,z0+.701,1.66,.207,.626);
  for(const dx of [-.394,.394]){
    box(wall,desk+dx,5.086,z0+1.024,.754,.18,.061);
    box(trim,desk+dx,5.106,z0+1.073,.176,.036,.046);
  }
  t.stack(desk-.699,5.318,z0+.7,3,.46);
  pool(0xffa358,desk+.55,5.324,z0+.69,1.65,1.04);
  shadow(desk,4.561,z0+.7,2.78,1.73);
  // The original reading table and chair have flat undersides. Turned feet and arms
  // keep them clear of optional furniture slots and support the collectible lamp.
  cyl(trim,x0+2.35,4.728,z1-1.05,.051,.481);
  cyl(walnut,x0+2.35,4.573,z1-1.05,.224,.097,.256);
  for(const dz of [-1.647,-.553])box(wall,x0+1.111,5.181,z1+dz,1.12,.324,.146);
  oval(accent,x0+.83,5.398,z1-1.1,.142,.305,.415,0,0,-.242);
  shadow(x0+1.38,4.568,z1-1.1,3.22,2.57);
  if(park){
    // Radio, buttoned chesterfield and a fully dressed enamel range in the park flats.
    for(let i=-1;i<=1;i++){
      box(fabric,x+i*.889,5.083,z1-1.123,.852,.169,.749);
      box(wall,x+i*.889,5.346,z1-.814,.859,.659,.213);
      for(const n of [-1,1])oval(trim,x+i*.889+n*.235,5.398,z1-.924,.024,.024,.024);
    }
    for(const sign of [-1,1]){
      oval(accent,x+sign*1.02,5.379,z1-1.1,.281,.304,.132,0,.2,-sign*.264);
      cyl(walnut,x+sign*1.28,4.619,z1-1.42,.05,.212);
    }
    t.stack(x+.389,5.036,z1-2.8,2);
    box(walnut,x-.394,5.216,z1-2.8,.525,.354,.245);
    box(black,x-.394,5.227,z1-2.931,.481,.278,.024);
    for(let i=0;i<6;i++)box(trim,x-.56+i*.037,5.222,z1-2.951,.016,.216,.017);
    box(opal,x-.25,5.288,z1-2.951,.131,.05,.02);
    for(const dx of [-.31,-.213])cyl(trim,x+dx,5.182,z1-2.963,.034,.056,.034,10,0,Math.PI/2);
    shadow(x,4.568,z1-1.1,5,2.88);shadow(x,4.571,z1-2.8,3.13,1.87);
    t.pendant(x,7.01,z1-2.74,.677,accent);
    for(const sign of [-1,1]){
      box(cream,x0+.284,6.821,z+sign*.653,.407,1.074,1.285);
      for(const n of [-1,1]){
        const a=z+sign*.653+n*.322;
        box(wall,x0+.52,6.836,a,.088,.979,.602);
        box(fabric,x0+.565,6.836,a,.021,.81,.482);
        box(trim,x0+.613,6.58,a-n*.192,.046,.169,.035);
        box(wall,x0+1.029,5.025,a,.066,.891,.615);
        box(trim,x0+1.075,5.329,a,.042,.042,.233);
      }
      box(opal,x0+.391,6.264,z+sign*.653,.074,.036,.902);
      pool(0xffb75c,x0+.66,5.595,z+sign*.653,1.35,1.78);
    }
    oval(metal(accent),x0+.526,5.755,z-.81,.178,.149,.178);
    t.hoop(black,x0+.526,5.873,z-.81,.136,Math.PI/2,0);
    cyl(chrome,x0+.301,5.771,z+.639,.027,.422);
    box(chrome,x0+.41,5.959,z+.639,.244,.046,.051);
    box(chrome,x0+.52,5.91,z+.639,.052,.11,.051);
    print('garden',x0+.113,6.364,z1-1.07,1.214,1.415,Math.PI/2);
  }
  t.flush();
}

export function vestibule(parent,h){
  const x=h.entryX, t=workshop(parent,h.id+' entrance',x,1.7,37,26);
  const {print,paper,box}=t, west=h.doorX+.11;
  t.parquet(x,.093,38.12,3.76,11.95);
  t.carpet(0x7d5b4c,x,.14,37.59,2.05,7.66);
  paper(jade,x+1.885,1.698,38.088,12.24,3.195,-Math.PI/2);
  for(const y of [.28,1.025,3.077]) box(walnut,x+1.85,y,38.08,.056,.123,12.04);
  for(const [index,z] of [34.281,38,41.71].entries()){
    print(['skyline','night','liner'][index],x+1.822,2.08,z,2.124,1.438,-Math.PI/2);
    t.pendant(x,2.668,z,.563,burgundy);
  }
  print(h.id==='mercer'?'garden':'skyline',x,1.928,44.272,2.618,1.624,Math.PI);
  for(const dz of [-1.261,1.261])t.sconce(west,2.1,h.doorZ+dz,Math.PI/2);
  t.flush();
}
