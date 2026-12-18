// The Velvet Tuesday upstairs trio. All instrument dimensions are in metres
// relative to the top of the rostrum. Static parts merge by finish.
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";
import { printMaterial } from "./print-shop.js";

const half = Math.PI / 2;
const finish = (color, metalness = .15, roughness = .38) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });

function grand(b, { black, gilt, ivory, wine, wood }) {
    const x = -2, z = -12.55;
    // Straight bass rim, curved treble rim. The raised lid pivots on the bass side.
    const outline = new THREE.Shape();
    outline.moveTo(-.73, 0);
    outline.lineTo(.73, 0);
    outline.lineTo(.73, .28);
    outline.bezierCurveTo(.73, .89, .13, .64, .03, 1.26);
    outline.bezierCurveTo(-.05, 1.62, -.73, 1.61, -.73, 1.28);
    outline.lineTo(-.73, 0);
    const shell = depth => new THREE.ExtrudeGeometry(outline, {depth, curveSegments: 10, bevelEnabled: false});
    b.geo(black, shell(.28), x, .68, z, 1, 1, 1, 0, -half);
    b.geo(wood, shell(.014), x, .963, z, .955, .962, 1, 0, -half);
    const angle = .48;
    const lid = shell(.045).rotateX(-half).translate(.73, 0, 0).rotateZ(angle);
    b.geo(black, lid, x - .73, .99, z);
    b.box(gilt, x + .49, 1.299, z - .18, .019, .67, .019, 0, 0, -.18);
    for (let i = 0; i < 32; i++) {
        const len = i < 15 ? 1.27 : 1.27 - (i - 14) * .052;
        b.box(gilt, x - .63 + i * .04, .981, z - len / 2 - .06, .006, .005, len);
    }
    for (const [dx, dz] of [[-.64,0],[.64,0],[-.4,-1.27]]) {
        b.cyl(black,x+dx,.37,z+dz,.066,.038,.68,8);
        b.cyl(gilt,x+dx,.057,z+dz,.046,.043,.1);
    }
    b.box(gilt,x,.36,z-.04,.038,.61,.04);
    for(const d of [-.06,0,.06]) b.box(gilt,x+d,.08,z+.025,.036,.032,.23);
    b.box(black,x,.671,z+.105,1.46,.092,.27);
    b.box(gilt,x,.68,z+.245,1.47,.012,.01);
    b.box(wine,x,.733,z+.026,1.36,.04,.02);
    // 52 naturals from A to C and the corresponding 36 accidentals.
    const step = 1.34 / 52;
    for (let i = 0; i < 52; i++) {
        const k = x + (i - 25.5) * step;
        b.box(ivory,k,.749,z+.132,step-.0015,.052,.195);
        if (i < 51 && i%7 !== 1 && i%7 !== 4) b.box(black,k+step/2,.79,z+.091,.014,.03,.112);
    }
    for (const d of [-.7,.7]) b.box(black,x+d,.759,z+.12,.064,.18,.24);
    b.box(black,x,.44,z+.49,.78,.1,.29);
    b.box(wine,x,.512,z+.49,.77,.065,.285);
    for(const d of [-.32,.32]) for(const f of [.4,.58]) b.box(black,x+d,.205,z+f,.048,.41,.048);
    // Music rack with a folded score.
    b.box(black,x,1.10,z-.03,.72,.31,.025,0,-.29);
    for(const d of [-1,1]){
        b.box(ivory,x+d*.142,1.115,z-.004,.275,.30,.008,d*.06,-.29);
        for(let i=0;i<8;i++) b.box(black,x+d*.142,1.21-i*.027,z-.019+i*.008,.23,.002,.003,0,-.29);
    }
}

function rhythm(b, { black, gilt, silver, ivory, wine }) {
    const x = 1.94, z = -13.2;
    b.cyl(wine,x,.36,z,.342,.342,.54,32,0,half);
    for(const d of [-1,1]) {
        b.cyl(silver,x,.36,z+d*.274,.352,.352,.03,32,0,half);
        b.cyl(ivory,x,.36,z+d*.293,.318,.318,.01,32,0,half);
        b.box(black,x+d*.048,.405,z+.302,.027,.161,.009,0,0,d*-.47);
    }
    for(let i=0;i<10;i++){
        const a = Math.PI*i/5;
        b.box(silver,x+.345*Math.cos(a),.36+.345*Math.sin(a),z,.018,.018,.56);
    }
    for(const [dx,dz,h,r,depth] of [[-.52,-.23,.68,.2,.16],[.53,-.12,.62,.245,.41],[0,-.06,.92,.19,.2]]) {
        b.cyl(silver,x+dx,h/2,z+dz,.019,.019,h);
        b.cyl(wine,x+dx,h,z+dz,r,r,depth,20);
        for(const s of [-1,1]) b.cyl(silver,x+dx,h+s*depth/2,z+dz,r+.008,r+.008,.021,20);
        b.cyl(ivory,x+dx,h+depth/2+.012,z+dz,r-.009,r-.009,.006,20);
    }
    for(const [dx,dz,h,r] of [[-.78,0,1.18,.258],[.76,-.36,1.32,.289],[-.58,-.68,.94,.194]]) {
        const px = x+dx, pz = z+dz;
        b.cyl(silver,px,h/2,pz,.011,.015,h);
        for(let i=0;i<3;i++){
            const a=2*Math.PI*i/3;
            b.box(silver,px+.09*Math.sin(a),.122,pz+.09*Math.cos(a),.012,.015,.299,a,.90);
        }
        b.cyl(gilt,px,h,pz,.072,r,.036,32,0,0,dx*.18);
        b.cyl(gilt,px,h+.03,pz,.014,.075,.039,16);
        b.cyl(black,px,h+.06,pz,.018,.025,.03);
    }
    b.cyl(silver,x,.25,z-.76,.019,.019,.5);
    b.cyl(black,x,.49,z-.76,.195,.195,.09,16);
    // Chrome ribbon microphone and a sprung yoke.
    b.cyl(black,-.081,.025,-12.72,.132,.165,.046,20);
    b.cyl(silver,-.081,.71,-12.72,.012,.016,1.4);
    b.cyl(black,-.081,1.505,-12.72,.052,.052,.157,14);
    for(let i=0;i<7;i++) b.cyl(silver,-.081,1.43+i*.025,-12.72,.056,.056,.011,14);
    for(const d of [-1,1]) b.box(silver,-.081+d*.062,1.453,-12.72,.013,.128,.02);
    b.box(silver,-.081,1.391,-12.72,.134,.016,.02);
}

export function bandstand(world, fy) {
    const stage = new THREE.Group();
    stage.name = "Moonlight bandstand";
    stage.position.y = fy + .44;
    stage.userData.interiorDetail = { x:0, y:6, z:-13, range:33 };
    const b = boxBatch();
    const m = {black: finish(0x110e18,.23,.19), gilt: finish(0xf4b659,.62,.25),
        silver: finish(0xe0d9cd,.72,.28), wine: finish(0x9b1934), wood: finish(0x995238),
        ivory: finish(0xfff3d5,.04), light: new THREE.MeshBasicMaterial({ color:0xffca85 })};
    m.gilt.emissive.set(0x49220c);
    grand(b,m);
    rhythm(b,m);
    for (let i=0; i<3; i++) {
        const r = 1.25+i*.168;
        const rim = i === 1 ? m.light : m.gilt;
        b.geo(rim,new THREE.TorusGeometry(r,.021,6,36,Math.PI),0,1.05,-14.39,1,.81,1);
        for(const s of [-1,1]) b.box(rim,s*r,.525,-14.39,.042,1.05,.04);
    }
    for(const y of [-.025,-.37]) b.box(m.gilt,0,y,-11.896,7.24,.032,.034);
    const bulb = new THREE.SphereGeometry(.035,8,6);
    for(let i=-11;i<=11;i++) b.geo(m.light,bulb,i*.307,-.19,-11.88);
    for(const d of [-1,1]){
        for(let i=0;i<4;i++) {
            b.box(m.gilt,d*(3.48+i*.089),1.29,-14.415,.051,3.27-i*.14,.18);
            b.geo(m.light,bulb,d*(3.48+i*.089),2.93-i*.07,-14.415);
        }
        const x = d*4.79;
        b.box(m.black,x,1.268,-14.53,1.9,3.38,.144);
        b.box(m.gilt,x,1.29,-14.45,1.626,2.35,.04);
        b.geo(printMaterial(d<0?0:1,true),new THREE.PlaneGeometry(1.54,2.26),x,1.29,-14.422);
        b.box(m.gilt,x,2.637,-14.28,.84,.082,.15);
        b.box(m.light,x,2.596,-14.28,.77,.023,.1);
    }
    b.flush(stage);
    world.add(stage);
}
