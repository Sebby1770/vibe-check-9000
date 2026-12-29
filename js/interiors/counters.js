/* Counter dressing on 47th. The middle of each worktop is reserved for story props.
   Counter faces, taps and seats all use the original interaction coordinates. */
import {workshop, brass, chrome, jade, walnut, burgundy, cream, opal, black, glow, neon, mint, metal} from './workshop.js';
import { shopExhibits } from './shop-exhibits.js';

const right=Math.PI/2, back=Math.PI, chalk=0xeedfc2;
const glass=[0x1c634f,0x87441f,0x953c44,0x283e6d,0x629791];

function fascia(t,x,z,w,h,c,trim=brass) {
  const {box}=t;
  box(c,x,h*.51,z,w,h-.08,.095);
  for(const y of [.19,h-.08])box(trim,x,y,z-.06,w,.046,.04);
  const n=Math.ceil(w/.84), spacing=w/n;
  for(let i=0;i<n;i++){
    const xx=x-w/2+spacing*(i+.5);
    box(black,xx,h*.5+.054,z-.051,spacing-.066,h-.408,.021);
    box(c,xx,h*.5+.054,z-.066,spacing-.14,h-.475,.019);
    box(trim,xx,h*.5+.054,z-.092,.088,.088,.025,0,0,.785);
  }
  t.shadow(x,.093,z,w*1.4,2);
}

function bottle(t,x,y,z,c,i,facing=back){
  const {cyl}=t,r=.082+i%3*.009;
  t.bottle(metal(c),x,y,z,r);
  cyl(i%2?brass:burgundy,x,y+.37,z,.046,.047,.046,8);
  cyl(i%3?cream:0xd18d50,x,y+.114,z,r+.004,.107,r+.004,8);
  // Enamel shield and neck foil. The seal faces the aisle on side shelving.
  t.box(i%2?burgundy:jade,x+Math.sin(facing)*(r+.005),y+.114,z+Math.cos(facing)*(r+.005),
        .054,.054,.008,facing,0,Math.PI/4);
  cyl(brass,x,y+.305,z,.051,.019,.051,8);
}

function cabinets(t,cx,soda) {
  const {box,cyl,print,pool}=t;
  const trim=soda?chrome:brass,wood=soda?jade:walnut;
  // Lit back bar, stock stoppers, labels, bullnose shelf lips.
  box(wood,cx,2.182,39.834,7.67,1.868,.065);
  for(let row=0;row<4;row++){
    const y=1.335+row*.43;
    box(wood,cx,y,39.635,7.67,.051,.324);
    box(trim,cx,y,39.461,7.68,.034,.039);
    box(soda?mint:opal,cx,y+.036,39.593,7.62,.021,.054);
    pool(soda?0x96ffde:0xff9e52,cx,y+.17,39.796,9.29,.62,back,0);
    for(let i=0;i<16;i++){
      const k=i+row*7;
      bottle(t,cx-3.49+i*.466,y+.027,39.63,glass[k%5],k);
    }
  }
  for(const dx of [-3.81,-1.86,0,1.86,3.81]) box(trim,cx+dx,2.18,39.479,.036,1.702,.048);
  for(const sign of [-1,1]){
    const x=cx+sign*(soda?3.6:3.4);
    t.pendant(cx+sign*2.14,2.879,35.64,.817,wood,1.12);
    pool(soda?0x6bffcd:0xff9f49,cx+sign*2.14,.094,35.64,3.04,3.04);
    box(wood,x,2.67,35.8,.74,.115,4.71);
    box(opal,x-sign*.346,2.586,35.8,.065,.04,4.665);
    for(const dz of [-2.26,-.685,.85,2.236])box(trim,x-sign*.328,1.47,35.8+dz,.047,2.265,.048);
    for(let row=0;row<5;row++){
      const y=(soda?.55:.25)+row*(soda?.42:.45);
      box(trim,x-sign*.319,y,35.8,.062,.042,4.601);
      if(soda && row<2) continue;
      for(let i=0;i<11;i++){
        const k=i+row*3, z=33.7+i*.42;
        if(soda){
          const a=x-sign*.065;
          cyl(chalk,a,y+.2,z,.115,.312,.113,10);
          cyl(wood,a,y+.201,z,.118,.143,.118,10);
          cyl(brass,a,y+.37,z,.123,.051,.123,10);
          box(cream,a-sign*.119,y+.214,z,.019,.061,.113);
        }else bottle(t,x-sign*.09,y+.034,z,glass[k%5],k,-sign*right);
      }
    }
    t.shadow(x,.092,35.8,2.08,6.4);
    print(soda?'soda':'rye',x-sign*.359,1.83,36.56,.858,1.265,-sign*right,trim);
  }
  fascia(t,cx,37.492,8.4,1.106,wood,trim);
  for(const dx of [-2.976,2.976]){
    const x=cx+dx;
    // Slatted juice and spirits crates.
    for(const z of [38.68,38.92])for(const xx of [-.4,-.2,0,.2,.4]){
      bottle(t,x+xx,1.18,z,glass[(Math.round(xx*10)+4)%5],0);
    }
    for(const y of [1.232,1.364]){
      box(walnut,x,y,38.546,1.14,.08,.064);
      for(const sign of [-1,1])box(walnut,x+sign*.542,y,38.792,.05,.08,.498);
    }
  }
  if(!soda){
    t.parquet(cx,.056,36,9.64,7.632);
    t.carpet(0xa46149,cx,.079,35.22,2.5,4.621);
    // Copper barrel, supported on two chocks and bound in wide hoops.
    for(const x of [23.12,26.141]){
      for(const dx of [-.194,.194])box(walnut,x+dx,1.267,38.073,.123,.166,.73);
      cyl(walnut,x,1.592,38.089,.363,.702,.363,18,0,right);
      for(const z of [37.85,38.331])cyl(brass,x,1.592,z,.375,.044,.375,18,0,right);
      cyl(brass,x,1.538,37.698,.037,.16,.037,10,0,right);
      box(brass,x,1.541,37.635,.174,.043,.041);
      // End-grain barrel head with black iron bands and a recessed centre.
      cyl(black,x,1.592,37.728,.357,.026,.357,22,0,right);
      cyl(0x9f5e33,x,1.592,37.708,.321,.022,.321,22,0,right);
      for(const dx of [-.20,-.1,0,.1,.20]){
        box(walnut,x+dx,1.592,37.693,.009,2*Math.sqrt(.318**2-dx*dx),.006);
      }
      for(let k=0;k<12;k++)t.oval(brass,x+Math.cos(k*.524)*.337,1.592+Math.sin(k*.524)*.337,37.708,.012,.012,.011);
    }
  }else{
    for(const [k,x] of [-24.6,-24.23,-23.86].entries()){
      t.oval([mint,neon,opal][k],x,1.57,33.59,.084,.09,.084);
      cyl(0xcc4862,x+.053,1.324,33.25,.062,.015);
      cyl(cream,x+.058,1.377,33.25,.008,.119,.008,6,0,.168);
    }
    for(const x of [-23.1,-20.572]){
      cyl(chrome,x,1.224,38.003,.152,.063);
      cyl(0xcf7c79,x,1.419,38.003,.17,.354,.104,16);
      for(let i=0;i<5;i++)t.oval(i%3?cream:chalk,x+.08*Math.sin(i*2),1.615,38.003+.069*Math.cos(i*2),.087,.101,.087);
      cyl(burgundy,x+.029,1.741,38.003,.018,.356,.018,7,0,.2,-.24);
      t.oval(0xc72e28,x-.061,1.709,38.003,.04,.042,.04);
    }
  }
}

function bouquet(t,x,z,index,base=0) {
  const {cyl,oval}=t;
  const colors=[0xe64666,0xf69c54,0xffdfb3,0xab729a];
  cyl(index%2?jade:0xb0583b,x,base+.37,z,.309,.652,.207,12);
  cyl(brass,x,base+.669,z,.326,.064,.32);
  for(let i=0;i<9;i++){
    const a=i*2.399,dx=Math.sin(a),dz=Math.cos(a),h=base+1.051+i%3*.111;
    const xx=x+dx*.213,zz=z+dz*.213;
    cyl(0x47723e,x+dx*.126,(h+base+.578)/2,z+dz*.126,.015,h-base-.58,.017,5,a,.39);
    oval(i%2?0x467343:0x648849,xx,h-.139,zz,.09,.241,.054,a,.86);
    for(let k=0;k<4;k++){
      oval(colors[(i+index)%4],xx+Math.sin(k*right)*.056,h,zz+Math.cos(k*right)*.055,.061,.079,.061);
    }
    oval(0xf6b335,xx,h+.047,zz,.051,.041,.049);
  }
  t.shadow(x,base+.071,z,1.46,1.39);
}

function florist(t){
  t.parquet(-12.2,.052,36,6.09,7.62);
  t.carpet(0x899d7e,-12.2,.061,35.2,1.644,4.96);
  for(const sign of [-1,1]){
    const x=-12.2+sign*3.076;
    t.paper(0x93aea0,x,2.35,36.038,7.54,2.526,-sign*right);
    for(const [k,z] of [33.746,34.98,36.31].entries())bouquet(t,-12.2+sign*1.927,z,k+(sign>0?1:0));
    t.print('garden',x-sign*.117,2.218,35.919,1.943,1.523,-sign*right);
    for(const z of [33.819,38.049])t.sconce(x-sign*.075,2.084,z,-sign*right);
    // Asparagus fern, ivy and wisteria spilling out of each hanging basket.
    for(const z of [33.8,36,38.2]){
      const cx=-12.2+sign*2;
      t.hoop(brass,cx,3.29,z,.232);
      for(let i=0;i<6;i++){
        const a=i*2.4;
        const px=cx+Math.sin(a)*.29,pz=z+Math.cos(a)*.29;
        const drop=.32+(i%3)*.142;
        t.cyl(0x396249,px,3.079-drop*.5,pz,.008,drop,.007,5);
        for (let j=0;j<5;j++){
          const lean=j%2?1:-1,h=3.09-j*drop*.215;
          t.oval(j%2?0x437348:0x83a052,px+lean*.049,h,pz,.058,.094,.027,a,.36,lean*.67);
        }
        if(i%2===0)for(let j=0;j<4;j++){
          const r=.067-j*.011;
          t.oval(j%2?0xa470a5:0xcf98c5,px,3.12-drop-j*.055,pz,r,r,r);
        }
      }
    }
    for(const j of [0,1,2])t.box(jade,-12.2+sign*(1.08+j*.69),3.569,36,.063,.066,7.5);
  }
  for(let i=0;i<8;i++)t.box(jade,-12.2,3.502,32.6+i*.951,5.912,.064,.069);
  t.print('roses',-11.806,2.197,39.789,2.304,1.818,back);
  fascia(t,-12.2,37.68,4.726,.862,0x47654c);
  // Arrange tied stems in the refrigerated display.
  for(const x of [-14.58,-13.63])for(const y of [1.298,1.998,2.698]){
    t.oval(0x819247,x-.093,y,38.871,.089,.173,.057,0,0,.5);
    t.oval(0xf28d84,x,y+.099,38.871,.115,.114,.098);
  }
  for(const x of [-13.65,-10.851]) t.pendant(x,2.728,37.12,.783,jade,.934);
}

function barber(t){
  const {box,oval,cyl,print,shadow}=t;
  fascia(t,35.9,37.48,7.579,1.275,walnut);
  for(const x of [34.15,37]){
    print('mirror',x,2.1,39.758,1.569,1.394,back,brass);
    shadow(x,.093,35.55,2.33,2.22);
    cyl(chrome,x,.122,35.55,.419,.089,.469,20);
    cyl(black,x,.332,35.55,.147,.333);
    cyl(chrome,x,.47,35.55,.234,.104,.18);
    t.padded(chrome,x,.569,35.55,.696,.104,.643);
    t.padded(burgundy,x,.665,35.55,.671,.199,.641);
    t.padded(burgundy,x,1.003,35.836,.692,.61,.172,0,.117);
    for(let k=-2;k<=2;k++){
      t.padded(0xb5353b,x+k*.122,1.012,35.767,.117,.551,.079,0,.117);
      t.padded(0xb5353b,x+k*.122,.663,35.245,.117,.139,.055);
    }
    for(const dx of [-.371,.371]){
      for(const dz of [-.221,.261])cyl(chrome,x+dx,.704,35.55+dz,.029,.405);
      box(chrome,x+dx,.884,35.569,.112,.063,.712);
      t.padded(burgundy,x+dx,.951,35.569,.138,.092,.72);
      for(const dy of [.69,1.25])cyl(chrome,x+dx*.9,dy,35.839,.034,.14,.034,10);
      box(chrome,x+dx*.716,.374,35.164,.048,.496,.066,0,.716);
    }
    box(chrome,x,.184,34.973,.617,.051,.228);
    for(let i=-3;i<4;i++)box(black,x+.073*i,.211,34.973,.036,.012,.175);
    cyl(chrome,x,1.286,35.89,.038,.379);
    oval(burgundy,x,1.433,35.894,.22,.101,.085);
    for(const dx of [-.68,.62]){
      cyl(jade,x+dx,1.38,37.653,.063,.223);
      cyl(chrome,x+dx,1.54,37.653,.033,.094);
    }
    for(const side of [-1,1]){
      const px=x+side*.906;
      box(brass,px,2.11,39.71,.069,1.14,.09);
      t.pool(0xffc890,px,2.1,39.638,.65,1.6,back,0);
      for(const h of [1.7,2.1,2.5])cyl(brass,px,h,39.63,.068,.104,.068,10,0,right);
    }
    t.pendant(x,2.896,35.547,.819,burgundy,.928);
  }
  for(const [x,ry] of [[31.41,right],[40.376,-right]]){
    t.paper(0x768f91,x,2.305,36,7.37,2.5,ry);
    print('barber',x,2.38,35.94,1.536,1.9,ry);
    for(const z of [33.739,38.1])print('mirror',x,2.052,z,1.43,1.33,ry);
  }
}

function rivoli(t){
  const {box,cyl,print,shadow,pool}=t;
  fascia(t,6,36.803,4.78,1.37,burgundy);
  for(const x of [3.75,8.25]){
    cyl(brass,x,2.249,37.34,.068,1.749);
    for(const y of [1.51,2.861])cyl(brass,x,y,37.34,.142,.121);
  }
  box(burgundy,6,2.999,37.291,4.931,.258,1.125);
  for(let i=0;i<20;i++)t.oval(opal,3.726+i*.239,2.982,36.717,.052,.056,.052);
  for(const [i,x] of [-5,-2.9,-.8].entries())print(['picture','novel','swing'][i],x,2,39.67,1.391,1.794,back,null);
  for(const x of [9.044,17.075]){
    for(let k=0;k<7;k++){
      const xx=x-.352+k*.119;
      cyl(k%2?0x8a2233:0x64132e,xx,1.927,39.339,.113,3.489,.135,8);
    }
    t.sconce(x,2.436,39.116,back);
  }
  for(let i=0;i<7;i++){
    t.oval(burgundy,10.013+i*.992,3.737,39.319,.654,.248,.173);
    box(brass,10.013+i*.992,3.504,39.342,1.013,.035,.088);
  }
  box(black,13,3.58,39.158,6.55,.227,.089);
  // Narrow aisles with inset brass guide lights. Keep the projected film exposed.
  for(const x of [10,13.5,16.762]){
    box(brass,x,.065,36,.033,.013,6.24);
    for(let n=0;n<6;n++)box(opal,x,.076,33.13+n*1.046,.061,.031,.262);
  }
  for(const [x,z] of [[-5.2,34.4],[1.2,34.4],[11.2,34.4],[15.6,34.4],[-2.2,35.2],[8.4,35.2],[17,36.6]]){
    for(const dx of [-.824,0,.824]){
      box(walnut,x+dx,.313,z,.074,.531,.611);
      box(brass,x+dx,.627,z,.067,.064,.627);
      box(burgundy,x+dx,.678,z,.092,.063,.627);
    }
    box(brass,x,.912,z-.44,1.84,.046,.032);
    shadow(x,.068,z,3,1.77);
  }
  for(const [x,dir] of [[-7.866,1],[18.068,-1]]){
    t.paper(0xa7424a,x,2.295,36,7.484,2.47,dir*right);
    for(const z of [33.83,36.06,38.374])print(z<35?'novel':z>37?'swing':'picture',x+dir*.16,2.168,z,1.428,1.991,dir*right);
    for(const z of [34.969,37.194]){
      for(const h of [.32,.43,3.25,3.372])box(brass,x+dir*.153,h,z,.296,.064,.227);
      t.sconce(x+dir*.08,2.19,z,dir*right);
    }
  }
  for(const x of [-2,6,13])pool(0xff9c47,x,.078,35.8,5.716,4.415);
  // The old blank board intersected Walter at the door. Move the programme behind him.
  print('picture',7.314,1.956,36.501,1.103,1.463,back);
  box(brass,7.314,1.19,36.551,.058,2.339,.055);
  cyl(brass,7.314,.101,36.551,.253,.075);
}

function records(t){
  const violet=glow(0xff84cb);
  for(const x of [-34.72,-31.68]){
    t.print(x<-33?'swing':'night',x,2.371,39.776,.916,1.574,back);
    for(const dx of [-.557,.557])t.box(violet,x+dx,2.398,39.686,.018,1.827,.022);
  }
  for(const x of [-36.58,-29.74]){
    t.pool(0xf18553,x,2.631,39.882,2.77,1.63,back,0);
    t.shadow(x,.031,37.957,4.4,2.24);
  }
  for(let i=0;i<3;i++){
    const z=33.799+i*1.348;
    t.pool(0xa333a6,-33.2,.057,z,1.873,2.332);
    for(const dx of [-.761,.761])t.box(violet,-33.2+dx,.04,z,.012,.011,1.339);
  }
}

export function dressShop(root,id,rect) {
  const t=workshop(root,id,rect.doorX,1.7,36,34);
  if(id==='pharmacy'||id==='liquor')cabinets(t,rect.doorX,id==='pharmacy');
  else ({florist,barber,rivoli,records})[id](t);
  shopExhibits(t, root, id, rect.doorX, 36);
  t.flush();
}
