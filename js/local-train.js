// A short-bodied enamel local. Only the two sets of door leaves move relative
// to the consist. Each side shares its geometry and travels along one rail.
import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";

export function trainMotion(t) {
    // Start and finish out of sight beyond the portal walls. Braking and
    // launching have zero velocity at the platform, with a dwell in between.
    const s = t % 19;
    const edge = Math.max(0, Math.min(1, (s - 4.4)/.83, (11.8 - s)/.83));
    return {
        x: -15 + (s < 4 ? -52 * ((4-s)/4)**2 : s < 12.2 ? 0 : 52 * ((s-12.2)/4)**2),
        open: edge*edge*(3-2*edge),
    };
}
function print(w,h,draw) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"),w,h);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map });
}
function decal(text, color = "#ffdfa5", bg = "#152020") {
    return print(512,112,(g,w,h)=>{
        g.fillStyle = bg;
        g.fillRect(0,0,w,h);
        g.fillStyle = color;
        g.textAlign = "center";
        g.font = "bold 72px Georgia,serif";
        g.fillText(text,w/2,82,w-32);
    });
}
function passengers() {
    // Six window bays, orange bench backs, poles and commuters in silhouette.
    return print(1536,256,(g,w,h)=>{
        const gradient = g.createLinearGradient(0,0,0,h);
        gradient.addColorStop(0,"#faf1c3");gradient.addColorStop(.64,"#c39263");gradient.addColorStop(1,"#86564a");
        g.fillStyle=gradient;g.fillRect(0,0,w,h);
        for(let i=0;i<6;i++){
            const x=256*i;
            g.fillStyle="#886b4c";g.fillRect(x,14,256,8);
            g.fillStyle="#634938";g.fillRect(x+174,0,6,h);
            g.fillStyle="#ae5437";g.fillRect(x,174,256,82);
            g.fillStyle="#40302c";g.fillRect(x,227,256,4);
            if(i===2) continue;
            g.save();
            g.translate(x+(i%2?95:145),i===3?108:154);
            g.scale(i%2?1:-1,1);
            g.fillStyle=i%3?"#2b3432":"#3f3235";
            g.beginPath();g.ellipse(0,8,39,54,0,0,7);
            g.moveTo(31,6);g.lineTo(49,22);g.lineTo(32,27);g.fill();
            g.fillRect(-23,33,42,31);
            g.beginPath();g.ellipse(-3,134,80,78,0,0,7);g.fill();
            if(i%2){
                g.fillRect(-44,-58,85,48);g.fillRect(-68,-21,144,11);
            } else {
                g.beginPath();g.arc(-25,-5,45,0,7);g.fill();
                g.fillStyle="#dda15d";g.beginPath();g.arc(2,28,5,0,7);g.fill();
            }
            g.restore();
        }
        g.fillStyle="rgba(255,244,206,.12)";
        for(let x=-100;x<w;x+=265){
            g.beginPath();g.moveTo(x,0);g.lineTo(x+25,0);g.lineTo(x+170,h);g.lineTo(x+145,h);g.fill();
        }
    });
}
function panel(b, mat, x,y,z,w,h,flip=false,segment) {
    const geo = new THREE.PlaneGeometry(w,h);
    if(segment!==undefined) {
        const uv=geo.attributes.uv;
        for(let i=0;i<uv.count;i++) uv.setX(i,(segment+.01+uv.getX(i)*.98)/6);
    }
    b.geo(mat,geo,x,y,z,1,1,1,flip?Math.PI:0);
}

export function localTrain(root, y) {
    const train = new THREE.Group();
    train.name = "47th Street local";
    train.position.set(-15,y,30.23);
    const enamel = new THREE.MeshStandardMaterial({color:0x1b514a,roughness:.34,metalness:.28,emissive:0x051a16});
    const steel = new THREE.MeshStandardMaterial({color:0xa9a395,roughness:.34,metalness:.54});
    const dark = new THREE.MeshStandardMaterial({color:0x151a20});
    const stripe = new THREE.MeshBasicMaterial({color:0xe5bc73});
    const light = new THREE.MeshBasicMaterial({color:0xffe6aa});
    const windows = passengers();
    const route = decal("UPTOWN   •   LOCAL");
    const trim = boxBatch(), leaves = [boxBatch(), boxBatch()];
    for (let car=0;car<4;car++){
        const x = (car-1.5)*8.72;
        trim.box(enamel,x,1.054,0,8.56,1.88,1.3);
        trim.box(dark,x,.1,0,8.655,.13,1.24);
        trim.box(steel,x,2.011,0,8.54,.11,1.35);
        trim.box(dark,x,2.089,0,8.43,.056,1.12);
        for(const h of [.39,.785,1.806]) trim.box(stripe,x,h,-.657,8.5,h===.785?.067:.019,.014);
        for(let j=0;j<6;j++){
            const px=x+[-3.768,-1.47,-.49,.49,1.47,3.768][j];
            trim.box(steel,px,1.334,-.663,.864,.833,.027);
            trim.box(dark,px,1.334,-.68,.805,.775,.016);
            panel(trim,windows,px,1.337,-.695,.755,.721,true,(j+car)%6);
            trim.box(steel,px,1.613,-.704,.789,.023,.014);
        }
        panel(trim,route,x,.578,-.673,1.36,.302,true);
        for(let i=0;i<36;i++) trim.box(steel,x-4.15+i*.237,.23,-.66,.017,.017,.012);
        for (const side of [-1,1]) {
            const dx=x+2.625*side;
            trim.box(dark,dx,1.009,-.691,1.244,1.795,.074);
            trim.box(steel,dx,.166,-.744,1.226,.057,.128);
            trim.box(light,dx,1.845,-.735,.922,.03,.021);
            // A lit vestibule beyond the pocket doors.
            trim.box(enamel,dx,1.007,-.731,1.149,1.588,.004);
            trim.box(dark,dx,1.264,-.74,.94,.71,.006);
            trim.box(light,dx,1.264,-.748,.833,.607,.003);
            trim.box(steel,dx,1.007,-.753,.036,1.58,.004);
            for(const d of [-1,1]) {
                const b=leaves[(d+1)/2], px=dx+d*.295;
                b.box(enamel,px,1.013,-.765,.578,1.672,.019);
                b.box(steel,px,1.312,-.776,.408,.78,.02);
                b.box(light,px,1.312,-.791,.348,.717,.011);
                b.box(stripe,px,.787,-.784,.576,.061,.012);
                b.box(steel,px-d*.237,1.02,-.794,.021,1.601,.01);
            }
            trim.box(steel,x+side*4.26,1.072,0,.046,1.82,1.35);
            for(const dz of [-.35,.35]){
                trim.box(dark,x+side*4.30,1.343,dz,.04,.76,.52);
                trim.box(light,x+side*4.323,1.343,dz,.012,.656,.41);
                trim.cyl(light,x+side*4.323,.68,dz,.087,.089,.06,14,0,0,Math.PI/2);
            }
        }
    }
    trim.flush(train);
    const doors=leaves.map((b,i)=>{
        const g = new THREE.Group();
        g.name=i?"East doors":"West doors";
        b.flush(g); train.add(g);
        return g;
    });
    root.add(train);
    return { train, doors, elapsed:3 };
}

export function ticketOffice(root, y) {
    const b = boxBatch(), x=-8.4;
    const enamel = new THREE.MeshStandardMaterial({color:0x10463c,roughness:.37});
    const brass = new THREE.MeshStandardMaterial({color:0xc09969,metalness:.55,roughness:.35,emissive:0x38250e});
    const amber = new THREE.MeshBasicMaterial({color:0xffecc2});
    b.box(enamel,x,y+.518,28.615,2.17,1.036,.135);
    b.box(brass,x,y+1.037,28.648,2.285,.067,.293);
    b.box(enamel,x,y+2.015,28.175,2.302,.311,1.139);
    b.box(amber,x,y+1.89,28.477,1.73,.031,.424);
    panel(b,decal("TOKENS","#093532","#ffe6bc"),x,y+2.02,28.756,1.144,.237);
    panel(b,decal("F A R E   15¢"),x,y+.605,28.694,1.072,.233);
    for(const s of [-1,1]){
        b.box(enamel,x+s*1.035,y+.529,28.136,.104,1.058,1.014);
        for(const z of [27.663,28.643]) b.box(brass,x+s*1.038,y+1.423,z,.068,1.01,.066);
        for(let i=0;i<6;i++) b.box(brass,x+s*(.485+i*.103),y+1.457,28.67,.014,.781,.015);
        b.box(brass,x+s*.898,y+.51,28.691,.028,.89,.015);
        b.geo(brass,new THREE.TorusGeometry(.117,.012,5,20),x+s*.742,y+1.454,28.694);
    }
    b.flush(root);
}
