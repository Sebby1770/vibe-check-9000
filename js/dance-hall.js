import * as THREE from "three";
import { boxBatch } from "./interiors/batch.js";

export function mirrorBall(world) {
    // A single vertex-colour mesh. A thin dark core shows through the grout.
    const b = boxBatch();
    const material = new THREE.MeshBasicMaterial({vertexColors:true});
    const plane = new THREE.PlaneGeometry(1,1);
    const swatches = [0x415474,0xfec6cd,0x243449,0x98d9cd,0x53426e,0xffeaaf,0x745576,0xb7cdf8,0xfdfaff];
    const tints = swatches.map(c=>({material,tint:new THREE.Color(c)}));
    for (let j=0;j<20;j++){
        const angle = ((j+.5)/20-.5)*Math.PI;
        const r = .515*Math.cos(angle), n = Math.round(80*r);
        for(let i=0;i<n;i++){
            const phi = 2*Math.PI*(i+.5*(j%2))/n;
            const tint = tints[(i*i+3*j+5*i*j+13*i)%9];
            b.geo(tint,plane,r*Math.sin(phi),.515*Math.sin(angle),r*Math.cos(phi),
                5.9*r/n,.076,1,phi,-angle);
        }
    }
    b.geo({material,tint:new THREE.Color(0x171323)},new THREE.SphereGeometry(.512,40,26),0,0,0);
    const [ball] = b.flush(world);
    ball.name="Mirror ball";
    ball.matrixAutoUpdate = true;
    ball.position.set(0,3.55,0);
    const brass = new THREE.MeshStandardMaterial({color:0xbf9050,roughness:.32,metalness:.66});
    b.cyl(brass,0,6.1,0,.013,.015,4.15,8);
    b.cyl(brass,0,4.1,0,.085,.134,.12);
    b.flush(world);
    return ball;
}

export function booth(world) {
    const b = boxBatch();
    const black = new THREE.MeshStandardMaterial({color:0x111019,roughness:.22});
    const brass = new THREE.MeshStandardMaterial({color:0xfac68f,metalness:.65,roughness:.3});
    const gold = new THREE.MeshBasicMaterial({color:0xffbe75});
    const mint = new THREE.MeshBasicMaterial({color:0x6affdf});
    for (const x of [-.86,.86]) {
        b.box(black,x,1.63,-10.53,.78,.09,.54);
        b.cyl(brass,x,1.692,-10.53,.246,.246,.031,40);
        b.cyl(black,x,1.711,-10.53,.234,.234,.014,40);
        b.cyl(x<0?gold:mint,x,1.72,-10.53,.063,.063,.005,24);
        b.cyl(brass,x+.29,1.718,-10.4,.038,.04,.091,12);
        b.box(brass,x+.217,1.77,-10.52,.016,.015,.287,.55);
        b.box(black,x+.143,1.748,-10.64,.038,.046,.054,.55);
    }
    b.box(black,0,1.627,-10.53,.69,.09,.53);
    for(let i=-3;i<=3;i++) {
        b.box(brass,i*.081,1.675,-10.61,.009,.008,.21);
        b.box(gold,i*.081,1.69,-10.61+.076*Math.sin(i*5),.055,.028,.03);
        for(let j=0;j<2;j++) b.cyl(j===1?brass:mint,i*.081,1.694,-10.44+.074*j,.019,.019,.04,10);
    }
    for(const d of [-1,1]) {
        for(let j=0;j<3;j++) {
            b.box(j===1?gold:brass,d*(1.26-j*.128),1.144,-10.21,.029,.78-j*.11,.02);
            b.box(brass,d*(1.4-j*.063),1.144,-10.21,.028,.78,.022);
        }
        for(let k=0;k<5;k++) b.box(k%2?brass:mint,d*(.63+.076*k),1.133,-10.212,.027,.19+k*.06,.02);
    }
    for(let j=0;j<2;j++) b.geo(j?gold:brass,new THREE.TorusGeometry(.3+j*.05,.013,6,42),0,1.132,-10.204);
    for(const d of [-1,1]) b.box(gold,d*.071,1.13,-10.193,.044,.324,.015,0,0,-d*.44);
    b.flush(world);
}

export function glassTile() {
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=128;
    const g=canvas.getContext("2d");
    const gradient = g.createRadialGradient(64,64,0,64,64,87);
    gradient.addColorStop(0,"#848484");
    gradient.addColorStop(.8,"#bdbdbd");
    gradient.addColorStop(1,"#eee");
    g.fillStyle=gradient;
    g.fillRect(0,0,128,128);
    g.strokeStyle="#fff";
    g.lineWidth=3;
    g.strokeRect(2,2,124,124);
    g.strokeStyle="#686868";
    g.lineWidth=1;
    g.strokeRect(8,8,112,112);
    const tex=new THREE.CanvasTexture(canvas);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=8;
    return tex;
}

export function showCard(g, title, sub, foot, hue, t, bass) {
    g.fillStyle="#140b1d";
    g.fillRect(0,0,768,224);
    g.strokeStyle="#ca884c";
    g.lineWidth=2;
    for(const i of [6,12]) g.strokeRect(i,i,768-2*i,224-2*i);
    for(let i=0;i<11;i++){
        const h = 14+ Math.abs(Math.sin(t*2+i*.31))*92*(.42+Math.min(.85,bass));
        g.fillStyle=i%3===0?hue:"#ffb268";
        for(const s of [-1,1]) g.fillRect(382+s*(270+i*8),112-h/2,4,h);
    }
    g.textAlign="center";
    g.font="bold 56px Georgia,serif";
    g.fillStyle="#ffe2b0";
    g.fillText(title,384,100,510);
    g.fillStyle="#8eebda";
    g.font="bold 23px Georgia,serif";
    g.fillText(sub,384,141,504);
    g.fillStyle="#df9f78";
    g.font="bold 16px sans-serif";
    g.fillText(foot,384,186,500);
    g.fillRect(260,39,248,2);
}

// Ground the stationary crowds on the mirrored tiles and carpet. These receive
// no sun shadows indoors. A soft footprint follows each seating or dance mark.
export function contactShadows(world, actors) {
    if (!actors.length) return () => {};
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=64;
    const g=canvas.getContext("2d"), grad=g.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,"rgba(0,0,0,.87)");
    grad.addColorStop(.48,"rgba(0,0,0,.52)");
    grad.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=grad;g.fillRect(0,0,64,64);
    const b=boxBatch(), plane=new THREE.PlaneGeometry(1,1);
    const shadow=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false});
    for (const actor of actors) {
        const {x,y,z}=actor.position;
        const dance=Math.abs(x)<8 && Math.abs(z)<8 && y<1;
        b.geo(shadow,plane,x,y+(dance?.05:.017),z,.91,.65,1,actor.rotation.y,-Math.PI/2);
    }
    const [mesh] = b.flush(world);
    mesh.name = "Club contact shadows";
    // boxBatch appends one quad per actor in order. Keep every vertex in
    // place and compact just the indices when the crowd setting or phase
    // changes. Named performers keep their marks even with crowds off.
    const geometry = mesh.geometry;
    const index = geometry.index.setUsage(THREE.DynamicDrawUsage);
    const quad = plane.index.array, stride = plane.attributes.position.count;
    function syncContactShadows() {
        let count = 0, changed = false;
        for (let i = 0; i < actors.length; i++) {
            if (!actors[i].visible) continue;
            const start = i * stride;
            if (index.array[count] !== start + quad[0]) {
                for (let k = 0; k < quad.length; k++) index.array[count + k] = start + quad[k];
                changed = true;
            }
            count += quad.length;
        }
        if (changed) index.needsUpdate = true;
        geometry.setDrawRange(0, count);
    }
    syncContactShadows();
    return syncContactShadows;
}
