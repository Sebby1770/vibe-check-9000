/* Original screen prints. Each plate occupies a cell of a single shared sheet.
   Lettering is part of the artwork and never contains gameplay instructions. */
import * as THREE from 'three';

const ink = '#112535', pine = '#15464c', coral = '#e45537', sky = '#6fadb0';
const gold = '#f3b64f', paper = '#ffebc4', claret = '#86283b', blue = '#294060';
const plates = ['skyline', 'liner', 'garden', 'night', 'swing', 'barber', 'roses', 'coffee',
                'picture', 'soda', 'rye', 'dottie', 'bakery', 'novel', 'arcade', 'mirror'];

function print(g, id) {
  const box = (c, ...p) => { g.fillStyle = c; g.fillRect(...p); };
  const oval = (c, x, y, w, h = w, a = 0) => {
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w, h, a, 0, Math.PI * 2); g.fill();
  };
  function path(c, ...p) {
    g.beginPath(); g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fillStyle = c; g.fill();
  }
  function words(c, title, y, size, font = 'Georgia, serif') {
    g.font = 'bold ' + size + 'px ' + font; g.fillStyle = c;
    g.textAlign = 'center'; g.fillText(title, 256, y, 442);
  }
  function star(x, y, s, c = paper) {
    path(c,x,y-s,x+s*.19,y-s*.19,x+s,y,x+s*.19,y+s*.19,x,y+s,x-s*.19,y+s*.19,x-s,y,x-s*.19,y-s*.19);
  }
  function town(y, color, windows) {
    for (let k = 0; k < 14; k++) {
      const x = k * 39 - 8, top = y - (45 + k * 53 % 101);
      box(color,x,top,42,178); box(color,x+6,top-12,26,24);
      if (k % 3 === 0) box(color,x+16,top-45,4,36);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++)
        if ((k+j*2+i*3)%7<3) box(windows,x+4+i*9,top+8+j*14,4,6);
    }
  }
  function rays(x, y, c, count = 18) {
    g.save(); g.translate(x,y);
    for (let i = 0; i < count; i++) { g.rotate(Math.PI * 2 / count); path(c,0,0,750,0,730,84); }
    g.restore();
  }
  function leaf(x, y, a, s, c) {
    g.save(); g.translate(x,y); g.rotate(a); g.scale(s,s);
    oval(c,0,-48,24,58); path('rgba(5,32,34,.38)',0,20,-3,-92,3,-3);
    g.restore();
  }
  function blossom(x, y, s, c) {
    g.save(); g.translate(x,y); g.scale(s,s);
    for (let k=0;k<7;k++) {
      g.rotate(2*Math.PI/7); oval(c,0,-32,21,37); oval('#ffffff33',6,-38,9,20);
    }
    oval(claret,0,0,24); oval(gold,0,0,16); g.restore();
  }
  const night = ['night','novel','picture'].includes(id);
  box(night || id==='arcade' ? ink : pine,0,0,512,512);
  if (['skyline','liner'].includes(id) || night) {
    if (!night) {
      box(sky,0,0,512,512); rays(198,210,'#91bfaf');
      oval(paper,198,211,76,128);
    } else {
      oval(gold,359,144,87);
      for (let i=0;i<24;i++) star((i*127)%499,32+(i*43)%245,i%3===0?12:4);
    }
    town(349,night ? blue : pine,night ? gold : sky);
    town(413,ink,paper); box(night?blue:pine,0,358,512,154);
    for(let n=0;n<70;n++) box(n%5 ? sky : paper,(n*53)%505,361+(n*97)%114,10+n%22,2);
    if(id==='liner') {
      path(ink,53,331,270,331,473,245,402,406,97,406);
      path(coral,75,377,423,348,402,406,97,406);
      for(let k=0;k<3;k++){
        box(paper,78+k*28,302-k*27,265-k*46,29);
        for(let j=0;j<11-k*2;j++)box(blue,83+k*28+j*23,308-k*27,13,9);
        box(claret,143+k*58,186,31,62); box(ink,143+k*58,182,31,21);
      }
      path(paper,334,337,447,121,453,117,398,289);
      words(paper,'THE HUDSON',470,48);
    } else if (id==='picture') {
      path(ink,45,490,103,313,190,262,243,253,296,272,332,363,480,514);
      oval(ink,217,196,68,87); oval(ink,222,156,144,19,-.13);
      path(ink,142,154,167,75,267,67,299,147);
      path(coral,182,274,234,300,260,259,240,374);
      words(paper,'NEON IN THE RAIN',459,52); words(gold,'A  R I V O L I  P I C T U R E',492,18);
    } else if (id==='novel') {
      box(coral,0,348,512,164); words(paper,'LAST TRAIN',432,65); words(ink,'T O   M I D T O W N',480,32);
    } else {
      const c = night ? ink : claret;
      for(const [w,y] of [[76,206],[50,156],[26,121],[12,86],[4,32]])box(c,273-w/2,y,w,340-y);
      for(let i=0;i<9;i++)box(gold,240+i*8,215,2,110);
      path(ink,0,509,36,349,70,347,149,397,238,419,447,366,467,332,509,284,512,512);
      box(gold,0,455,512,5);
    }
  } else if(id==='garden' || id==='roses'){
    if(id==='garden') { box('#e7bd83',0,0,512,512); oval(coral,350,113,70); }
    for(let i=0;i<21;i++)leaf(246,430,Math.sin(i*1.7)*1.29,1.8+i%5*.45,[pine,sky,ink,'#42745d'][i%4]);
    for(const [x,y,r,c] of [[165,194,.87,paper],[336,278,.9,gold],[278,136,.99,coral],[189,331,.67,claret],[90,303,.65,coral],[357,185,.56,paper]])
      blossom(x,y,r,c);
    if(id==='roses'){box(pine,0,405,512,107);words(paper,'L I L Y ’ S',478,62);}
  } else if(id==='swing'){
    box(claret,0,0,512,512); oval(coral,277,224,176);rays(260,204,'#e96f41');
    for(let i=0;i<11;i++){g.save();g.translate(i*60-134,298);g.rotate(-.37);box(paper,0,0,50,225);box(ink,-14,0,27,123);g.restore();}
    oval(ink,160,142,60);path(ink,0,244,116,167,213,207,241,512,0,512);
    path(gold,178,160,351,155,423,96,434,245,354,189,178,172);
    oval(claret,427,171,19,75,-.05); star(444,102,39);
    for(let i=0;i<3;i++) box(paper,254+i*24,142,11,86);
    words(paper,'SWING',469,96);
  } else if(id==='barber'){
    box(paper,0,0,512,512);
    for(let i=-2;i<10;i++) path(i%2?claret:blue,0,100*i,512,100*i-326,512,100*i-265,0,100*i+61);
    oval(paper,256,255,194);oval(ink,256,255,177);
    for(const a of [-.49,.49]){
      g.save();g.translate(256,237);g.rotate(a);oval(gold,0,83,25,33);oval(ink,0,83,16,24);
      path(paper,-6,65,-13,-112,4,-136,6,65);g.restore();
    }
    oval(coral,256,237,11);box(ink,0,397,512,86);words(paper,'CUT  &  SHAVE',455,42);
  } else if(['coffee','soda','rye','bakery'].includes(id)){
    const soda=id==='soda', rye=id==='rye', bread=id==='bakery';
    box(rye?claret:soda?pine:coral,0,0,512,512);
    rays(256,236,'#ffffff21');oval(soda?sky:gold,256,231,185);
    oval(ink,247,363,170,24);
    if(rye || soda){
      for(let j=-1;j<=1;j++){
        g.save();g.translate(253+j*94,350);g.scale(1,j===0?1:.83);
        box(rye?ink:claret,-37,-165,74,170);oval(rye?ink:claret,0,-162,37,39);
        box(rye?ink:claret,-15,-257,30,76);box(paper,-18,-258,36,17);
        box(paper,-31,-144,62,107);star(0,-94,31,coral);
        g.restore();
      }
    }else if(bread){
      for(let k=0;k<3;k++){
        g.save();g.translate(202+k*59,222);g.rotate((k-1)*.51);
        oval('#984324',0,0,49,156);oval('#d98138',4,0,41,151);
        for(let j=-2;j<3;j++)oval(paper,1,j*47,30,8,-.5);
        g.restore();
      }
    } else {
      oval(paper,255,342,184,32);oval(pine,389,244,57,64);oval(gold,399,242,32,42);
      path(pine,112,184,392,184,348,339,159,339);oval(paper,252,182,140,29);oval(ink,252,182,130,22);
      star(250,269,54,paper);
      for(let j=0;j<3;j++) path(paper,213+j*37,167,193+j*37,102,231+j*37,24,217+j*37,108);
    }
    words(paper,rye?'MIDTOWN RYE':soda?'CHERRY POP':bread?'SUNRISE':'HOT COFFEE',469,56);
  } else if(id==='dottie'){
    box('#143739',0,0,512,512);
    for(let y of [43,68,440,465])box(sky,0,y,512,8);
    for(const [x,y] of [[52,140],[428,358],[464,163],[111,362]])star(x,y,40,gold);
    g.save();g.translate(6,30);g.transform(1,-.18,0,1,0,0);
    g.font='italic bold 143px Georgia,serif';g.textAlign='center';g.fillStyle=coral;g.fillText('Dottie’s',257,290,406);
    g.fillStyle=paper;g.fillText('Dottie’s',253,279,406);g.restore();
    words(gold,'O P E N   A L L   N I G H T',395,22);
  } else if(id==='arcade'){
    rays(276,246,blue);oval(coral,259,242,163);
    for(let i=0;i<19;i++)star((i*73)%469,42+(i*113)%305,i%2?14:28,gold);
    g.save();g.translate(272,232);g.rotate(.61);
    path(gold,-40,98,0,239,39,98);path(ink,-44,46,-96,180,0,118,93,180,41,46);
    oval(paper,0,0,54,146);path(coral,-47,-81,0,-188,47,-81);oval(pine,0,-20,32);oval(sky,0,-20,24);g.restore();
    words(gold,'ROCKET  RUN',475,64);
  } else {
    const grad=g.createLinearGradient(45,0,400,512);
    ['#536d76','#bed0c6','#82949a','#52494c'].forEach((c,i)=>grad.addColorStop(i/3,c));
    box(grad,0,0,512,512);g.globalAlpha=.29;
    for(const x of [165,228,462])path(paper,x,0,x+44,0,x-139,512,x-178,512);
  }
}

let stock;
export function gallery() {
  if(stock) return stock;
  const sheet = document.createElement('canvas'), cells = {};
  sheet.width = sheet.height = 2048;
  const g = sheet.getContext('2d');
  plates.forEach((id,i) => {
    const x = i%4*512, y = (i>>2)*512;
    g.save(); g.translate(x,y); g.beginPath(); g.rect(0,0,512,512); g.clip();
    print(g,id);
    const shade = g.createRadialGradient(256,225,100,256,225,350);
    shade.addColorStop(0,'#130e1600'); shade.addColorStop(1,'#130e1666');
    g.fillStyle=shade;g.fillRect(0,0,512,512);g.restore();
    const plane = new THREE.PlaneGeometry(1,1);
    const uv = plane.attributes.uv;
    for(let n=0;n<4;n++)uv.setXY(n, (x+4+uv.getX(n)*504)/2048, 1-(y+508-uv.getY(n)*504)/2048);
    cells[id] = plane;
  });
  const map = new THREE.CanvasTexture(sheet);
  map.name = 'Midtown screen prints'; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  stock={cells, material:new THREE.MeshBasicMaterial({map})};
  return stock;
}
