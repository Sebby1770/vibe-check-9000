import {banks} from "./power-house.js";
// Pier 47. The bench instruments and the big transmitter use the same palette
// of black enamel, copper windings, porcelain insulators and phosphor glass.
import * as THREE from "three";
import { boxBatch } from "./batch.js";

const H = Math.PI/2;
function artwork(w,h,draw) {
    const canvas=document.createElement("canvas");
    canvas.width=w;canvas.height=h;
    draw(canvas.getContext("2d"),w,h);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return new THREE.MeshBasicMaterial({ map });
}
function controlPanel() {
    return artwork(384,576,(g,w,h)=>{
        g.fillStyle="#222f31"; g.fillRect(0,0,w,h);
        g.strokeStyle="#74857e";g.lineWidth=3; g.strokeRect(6,6,w-12,h-12);
        g.font="bold 20px sans-serif";g.textAlign="center";
        g.fillStyle="#d6c9a9";g.fillText("M R C    •    TYPE  124",w/2,44);
        for(let i=0;i<2;i++){
            const x=106+i*172;
            g.fillStyle="#111514";g.fillRect(x-79,64,158,104);
            g.fillStyle="#eac992";g.fillRect(x-71,72,142,88);
            g.save();g.translate(x,158);
            for(let j=-8;j<=8;j++){
                g.save();g.rotate(j*.107);g.fillStyle=j<6?"#3b2921":"#ba2220";
                g.fillRect(-1,-76,2,j%4?9:15);g.restore();
            }
            g.rotate(i?.3:-.44);g.fillStyle="#ab3b17";g.fillRect(-2,-71,4,71);g.restore();
        }
        g.fillStyle="#0b2220";g.fillRect(39,196,306,158);
        g.fillStyle="#144238";
        for(let x=40;x<345;x+=16) g.fillRect(x,196,1,158);
        for(let y=198;y<354;y+=16) g.fillRect(39,y,306,1);
        g.beginPath();
        for(let x=0;x<306;x++) g.lineTo(x+39,270+Math.sin(x*.09)*42*Math.sin(x*.023));
        g.strokeStyle="#8ff4be";g.stroke();
        for(let j=0;j<8;j++) {
            g.fillStyle=j%3?"#fd9e47":"#4bcf91";g.fillRect(40+j*39,385,27,12);
            g.fillStyle="#121716";g.fillRect(40+j*39,413,27,59);
            g.fillStyle="#abb8a7";g.fillRect(47+j*39,430+(j%2)*21,13,7);
        }
        g.fillStyle="#0e1716";
        for(let j=0;j<5;j++)g.fillRect(34,496+j*11,316,5);
    });
}
function brand() {
    return artwork(1536,192,(g,w,h)=>{
        g.fillStyle="#142929";g.fillRect(0,0,w,h);
        g.strokeStyle="#c07736";g.lineWidth=4;g.strokeRect(9,9,w-18,h-18);
        g.textAlign="center";g.fillStyle="#ffe4aa";g.font="bold 92px Georgia,serif";
        g.fillText("M E R I D I A N    R A D I O",768,106);
        g.fillStyle="#df9956";g.font="bold 29px sans-serif";
        g.fillText("P I E R   4 7      •      E X P E R I M E N T A L    D I V I S I O N",768,157);
    });
}

function wash(color,opacity,shadow=false){
    const m=artwork(128,128,(g,w,h)=>{
        const grad=g.createRadialGradient(64,64,0,64,64,64);
        grad.addColorStop(0,"#fff");grad.addColorStop(.38,"rgba(255,255,255,.53)");grad.addColorStop(1,"rgba(255,255,255,0)");
        g.fillStyle=grad;g.fillRect(0,0,w,h);
    });
    m.color.setHex(color);m.transparent=true;m.opacity=opacity;m.depthWrite=false;
    if(!shadow) m.blending=THREE.AdditiveBlending;
    return m;
}

export function transmitter(root,site) {
    const room=new THREE.Group();
    room.name="Meridian transmitter hall";
    room.position.set(site.x,0,site.z);
    room.userData.interiorDetail={x:site.x,y:3,z:site.z,range:85};
    root.add(room);
    const b=boxBatch();
    const steel=new THREE.MeshStandardMaterial({color:0x21353b,emissive:0x071314,metalness:.4,roughness:.57});
    const copper=new THREE.MeshStandardMaterial({color:0xbd612b,emissive:0x55240e,metalness:.5,roughness:.34});
    const cream=new THREE.MeshStandardMaterial({color:0xddc3a5,roughness:.3});
    const black=new THREE.MeshStandardMaterial({color:0x15191a,roughness:.64});
    const mint=new THREE.MeshBasicMaterial({color:0x85fff3});
    const lamp=new THREE.MeshBasicMaterial({color:0xffc172});
    const paint=new THREE.MeshStandardMaterial({color:0xd89131,emissive:0x311b08,roughness:.8});
    const glow=wash(0x36ffed,.45),shade=wash(0x000000,.94,true);
    const face=new THREE.PlaneGeometry(1,1);
    const controls=controlPanel();
    const tube=new THREE.TorusGeometry(1,.037,6,56);
    // A resonant loop behind the central coil, in the plane of the end wall.
    b.cyl(steel,24.41,4.74,0,4.64,4.64,.18,72,0,0,H);
    for(const [r,m] of [[4.38,copper],[4.09,black],[3.65,copper],[3.55,mint],[2.69,black],[2.48,mint]]) {
        b.geo(m,new THREE.TorusGeometry(r,m===mint?.035:.102,8,72),24.18,4.74,0,1,1,1,-H);
    }
    for(let i=0;i<72;i++){
        const angle=Math.PI*i/36;
        b.box(i%6?lamp:mint,24.08,4.74+3.92*Math.cos(angle),3.92*Math.sin(angle),.075,i%6?.18:.48,.055,0,angle);
        if(i%3===0) b.box(black,24.09,4.74+3.04*Math.cos(angle),3.04*Math.sin(angle),.12,.71,.21,0,angle);
    }
    b.geo(glow,face,23.87,4.74,0,11.5,11.5,1,-H);
    b.geo(brand(),face,24.36,10.29,0,15.8,1.98,1,-H);
    b.box(steel,24.455,10.29,0,.18,16/8,16);
    // Outer power cabinets, lit VU meters, patch panels and overcurrent lamps.
    for(const s of [-1,1]) {
        for(let i=0;i<4;i++){
            const z=s*(5.22+i*1.14);
            b.box(steel,24.14,1.815,z,.79,3.51,1.105);
            for(const h of [1.045,2.61]) b.geo(controls,face,23.729,h,z,1.008,1.512,1,-H);
            b.cyl(i%3?lamp:mint,24.11,3.728,z,.081,.099,.23);
            b.cyl(copper,24.128,5.58,z+.22,.061,.061,4.05);
        }
        // Load-bearing brackets and perforated overhead maintenance walk.
        b.box(steel,23.13,4.21,s*11.61,2.42,.24,14);
        for(let k=0;k<=9;k++) {
            const z=s*(4.69+k*1.53);
            b.box(steel,21.945,4.86,z,.066,1.26,.066);
            if(k%2===0)b.box(steel,23.1,3.45,z,2.64,.15,.15,0,0,-.53);
        }
        for(const h of [4.82,5.47])b.box(paint,21.93,h,s*11.61,.071,.063,14);
        for(let k=0;k<12;k++)b.box(k%2?steel:paint,21.909,4.195,s*(5.06+k*1.16),.045,.248,1.17);
        // Cable ladder and long copper water feeds along both walls.
        for(let k=0;k<3;k++) b.box(k===1?copper:steel,0,5.32+k*.36,s*18.9,49,.219,.23);
        for(let i=0;i<8;i++){
            const x=-21+i*6;
            b.box(steel,x,5.64,s*19.08,.187,11.22,.27);
            b.box(steel,x,9.32,s*17,.168,.16,4.96,0,-s*.57);
            b.box(steel,x,5.24,s*18.93,.16,.123,1.18);
        }
        // The bridge crane spans the aisle, supported on the roof trusses.
        b.box(steel,0,8.3,s*6,48.6,.51,.37);
        for(let i=0;i<8;i++) b.box(steel,-21+6*i,9.11,s*6,.22,1.65,.24);
        b.box(paint,-5,7.78,s*5.9,2.29,.51,.64);
        for(const x of [-5.7,-4.3]) b.box(steel,x,7.78,s*5.9,.29,.545,.65);
        if(s===1) b.box(paint,-5,7.24,0,1.12,.64,13.45);
        for(let i=0;i<14;i++)b.box(black,-5.566,7.24,s*(.252+i*.47),.022,.64,.184,0,-.336);
        // Mark the safe walking lane, stop line, and instrument pads.
        b.box(paint,-4,.052,s*2.63,39,.01,.091);
        b.box(paint,-4,.052,s*2.872,39,.01,.034);
        for(let k=0;k<7;k++)b.box(black,-22+k*5.56,.056,s*2.63,.24,.006,.092);
        for(let i=0;i<5;i++){
            const x=-21+i*6;
            if(s===1) b.box(steel,x,8.59,0,.094,.092,12);
            b.cyl(black,x,8.064,s*5.66,.025,.025,.976,8);
            b.cyl(steel,x,7.495,s*5.66,.09,.38,.29,12);
            b.cyl(lamp,x,7.326,s*5.66,.331,.263,.078,16);
        }
        for(const h of [.56,2.76,4.96]) {
            b.box(steel,14.74,h,s*.914,.192,.882,.194);
            for(let r=0;r<6;r++) b.cyl(cream,14.59,h-.338+r*.13,s*.914,.128,.106,.055);
        }
    }
    b.box(steel,-5,7.07,.84,1.87,.466,1.55);
    for(const dz of [.65,1.02]) b.cyl(black,-5,6.298,dz,.035,.035,1.34,6);
    b.geo(copper,new THREE.TorusGeometry(.218,.068,6,20,Math.PI*1.68),-5,5.39,.84,1,1,1,-H,2.63);
    // Multiple copper windings and glass insulators around the original tower.
    for(let j=0;j<6;j++){
        const y=1+1.1*j;
        for(const dh of [-.147,.147])b.geo(copper,tube,16,y+dh,0,1.706,1.706,1,0,H);
        b.box(steel,14.785,y-.49,0,.11,.56,1.43);
        for(let i=-4;i<=4;i++)b.box((i+j)%3?mint:lamp,14.72,y-.49,i*.147,.032,.247,.07);
    }
    for(const h of [7.08,8.63]) b.cyl(copper,16,h,0,.35,.46,.127,20);
    for(let k=0;k<6;k++) b.cyl(mint,16,7.32+k*.21,0,.249,.249,.063,24);
    b.geo(glow,face,15.59,7.865,0,4.8,4.8,1,-H);
    b.geo(glow,face,14.38,3.52,0,3.81,8.3,1,-H);
    for(const [x,z,w,d] of [[16,0,9,9],[10,-12.5,14,6],[5,12.5,12,6],[-12.6,17,8,5]])b.geo(shade,face,x,.057,z,w,d,1,0,-H);
    b.geo(glow,face,14,.062,0,10,11,1,0,-H);
    for(const r of [3.31,3.6]) b.geo(paint,new THREE.TorusGeometry(r,.024,5,68),16,.052,0,1,1,1,0,H);
    // Insulated floor leads, flush enough to step over.
    for(const s of [-1,1]){
        for(let i=0;i<3;i++){
            const path=new THREE.CatmullRomCurve3([[16,.095,s*1.05],[16+i*.18,.078,s*5],[14-i*.49,.077,s*8.71],[s>0?8:13,.097,s*(11.87+i*.19)]].map(a=>new THREE.Vector3(...a)));
            b.geo(i===1?copper:black,new THREE.TubeGeometry(path,28,.041,6,false),0,0,0);
        }
    }
    // Two mirrored pairs of motor-generators. Glazed control desks face
    // the central path and raised ducts carry the feeds over the aisle.
    const fan=new THREE.TorusGeometry(1,.062,6,32);
    const spine=new THREE.TorusGeometry(1,.15,6,20,Math.PI);
    for (const {x,z,w,d} of banks) {
        const side=Math.sign(z);
        b.geo(shade,face,x,.061,z,w*1.87,d*1.88,1,0,-H);
        b.box(black,x,.203,z,w,.32,d);
        b.box(paint,x,.362,z,w-.05,.086,d-.05);
        b.box(steel,x,.556,z,w-.12,.332,d-.15);
        for(let n=-3;n<=3;n++) {
            b.box(paint,x+n*.568,.751,z,.267,.038,2.86,0,0,.04);
        }
        const changes=side===1?mint:lamp;
        for (const i of [-1,1]) {
            const xx=x+i*1.056;
            b.cyl(steel,xx,1.349,z,.843,.862,1.427,24);
            for (const h of [.812,1.361,1.84,2.067,2.385])
                b.cyl(h===1.361?changes:copper,xx,h,z,.876,.876,.082,24);
            b.cyl(black,xx,2.26,z,.722,.819,.55,24);
            b.cyl(cream,xx,3.338,z,.394,.46,1.84,18);
            for(let n=0;n<11;n++) {
                b.cyl(n%2?copper:changes,xx,2.605+n*.145,z,.551,.562,.074,18);
            }
            b.cyl(steel,xx,4.262,z,.578,.586,.246,20);
            b.cyl(paint,xx,4.481,z,.207,.44,.24,20);
            b.cyl(black,xx,6.347,z,.095,.095,3.59,10);
            b.geo(glow,face,xx,3.249,z-side*.623,2.03,3.81,1,side>0?Math.PI:0);
            const desk=z-side*1.21;
            b.box(steel,xx,1.553,desk,1.651,1.88,.627);
            b.box(copper,xx,2.477,desk,1.699,.112,.655);
            b.box(changes,xx,2.39,desk-side*.326,1.555,.047,.037);
            b.geo(controls,face,xx,1.55,desk-side*.323,1.013,1.563,1,side>0?Math.PI:0);
            for(const k of [-1,1]) {
                b.box(cream,xx+k*.614,1.603,desk-side*.332,.037,1.527,.021);
                b.cyl(steel,xx+k*.721,1.07,desk-side*.337,.063,.064,.38,7);
            }
        }
        b.geo(copper,spine,x,4.361,z,1.063,1.036,1);
        // Intake fans on the short sides of each bank.
        for (const i of [-1,1]) {
            const xx=x+i*2.173;
            b.box(steel,xx,1.513,z,.29,1.95,1.938);
            b.cyl(black,xx+i*.163,1.54,z,.839,.839,.05,24,0,0,H);
            for (const r of [.826,.54,.199]) b.geo(r===.54?changes:copper,fan,xx+i*.206,1.539,z,r,r,1,H);
            for(let k=0;k<10;k++){
                const a=k*Math.PI/5;
                b.box(steel,xx+i*.192,1.54+Math.cos(a)*.45,z+Math.sin(a)*.45,.057,.623,.197,0,a+.32);
            }
        }
    }
    for (const x of [-13,-1]) {
        for (const side of [-1,1]) {
            const xx=x+side*1.056;
            b.cyl(copper,xx,8.104,0,.158,.158,17.53,12,0,H);
            for (const z of [-8.62,-7,-5.21,5.21,7,8.62]) b.cyl(cream,xx,8.104,z,.204,.204,.109,12,0,H);
        }
        // Enamel instrument number over the aisle, framed in backlit brass.
        b.box(steel,x,6.73,0,.159,1.33,5.24);
        b.geo(controls,face,x-.093,6.73,0,.81,1.216,1,-H);
        for (const s of [-1,1]) {
            b.box(copper,x,7.438,s*1.98,.097,1.399,.129);
            b.box(lamp,x-.1,6.272,s*1.47,.028,.055,1.77);
            for(let i=0;i<14;i++){
                const height=.26+.442*Math.abs(Math.sin(i*.72));
                b.box(i%4?mint:lamp,x-.11,6.396+height/2,s*(.627+i*.131),.031,height,.078);
            }
        }
    }
    b.flush(room);
}
