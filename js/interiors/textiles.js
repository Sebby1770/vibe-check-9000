// Five woven designs. The long dimension of each motif follows the room,
// independent of the wall coverings and the finish on the furniture.
import * as THREE from "three";

const dyes = {
    studio:   ["#102c49","#236078","#7fc4c1","#f2d8ab","#df7948"],
    loft:     ["#392b36","#773942","#ce7663","#f7dbab","#70987a"],
    suite:    ["#410f24","#8b2c34","#e69f4b","#ffe3ad","#23282f"],
    mercer:   ["#10312e","#255e5a","#7ea079","#e5c586","#c67546"],
    parkview: ["#222536","#3e6267","#d97256","#f3ce91","#892937"],
};
const wool = new Map();
function loom(id) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 768;
    const g = canvas.getContext("2d");
    const [ground, field, secondary, silk, contrast] = dyes[id];
    g.translate(384,384);
    function block(c,half) {
        g.fillStyle=c;
        g.fillRect(-half,-half,2*half,2*half);
    }
    function oval(c,x,y,w,h,angle=0) {
        g.fillStyle=c;
        g.beginPath();
        g.ellipse(x,y,w,h,angle,0,Math.PI*2);
        g.fill();
    }
    function petal(x,y,r,count) {
        for (let i=0;i<count;i++) {
            const a=2*Math.PI*i/count;
            oval(i%2?silk:secondary,x+r*Math.cos(a),y+r*Math.sin(a),r*.89,r*.33,a);
        }
        oval(ground,x,y,r*.66,r*.66);
        oval(contrast,x,y,r*.47,r*.47);
    }
    block(ground,384);
    block(silk,375); block(field,370); block(ground,365);
    block(secondary,334); block(ground,327); block(silk,317); block(field,312);
    for(let edge=0;edge<4;edge++) {
        for(let i=-7;i<=7;i++) {
            const x=i*46;
            g.save(); g.translate(x,-350); g.rotate(Math.PI/4);
            block(i%2?silk:secondary,10);
            block(ground,6); block(contrast,3);
            g.restore();
        }
        g.rotate(Math.PI/2);
    }
    g.save();
    g.beginPath();g.rect(-311,-311,622,622);g.clip();
    if (id==="loft" || id==="mercer") {
        for(let i=-4;i<=4;i++) for(let j=-3;j<=3;j++) {
            const x=i*90,y=110*j+i%2*55;
            if (id==="loft") petal(x,y,i%2?17:12,7);
            else {
                for (const sign of [-1,1]) for (let n=0;n<3;n++)
                    oval(n%2?secondary:silk,x+sign*(9+n*6),y-15+n*18,6,17,-sign*.74);
                oval(contrast,x,y-34,5,10);
            }
        }
        oval(ground,0,0,154,202);
        oval(silk,0,0,148,196);
        oval(field,0,0,143,191);
        oval(ground,0,0,128,176);
        g.scale(.81,1.11);
        petal(0,0,76,id==="loft"?12:22);
    } else if (id==="parkview") {
        // A mid-century print with inset, off-centre discs.
        for(let i=0;i<5;i++) for(let j=0;j<4;j++) {
            const x=-248+i*124, y=-234+j*156;
            oval(ground,x,y,52,72);
            oval([secondary,silk,contrast][(i+j)%3],x,y,46,66);
            oval(ground,x,y+14,33,45);
            oval(field,x,y+14,28,40);
            oval(silk,x-10,y+7,11,16);
        }
    } else {
        for (let i=0;i<4;i++) {
            for(let k=0;k<7;k++){
                const a=290-k*21;
                g.lineWidth=k%2?4:7;
                g.strokeStyle=k===2?contrast:k%2?silk:ground;
                g.beginPath();g.moveTo(-306,-a);g.lineTo(-a,-a);
                g.lineTo(-a,-306);g.stroke();
            }
            for (let k=-6;k<=6;k++){
                const angle=k*Math.PI/28;
                g.save();g.rotate(angle);
                g.fillStyle=k%2?secondary:silk;
                g.fillRect(-3,-259+Math.abs(k)*12,6,165-9*Math.abs(k));
                g.restore();
            }
            g.rotate(Math.PI/2);
        }
        for(let i=0;i<2;i++){
            block(ground,119);block(silk,112);block(ground,106);
            g.rotate(Math.PI/4);
        }
        petal(0,0,50,id==="suite"?16:8);
    }
    g.restore();
    // Slubs and slightly irregular weft, deterministic at each reload.
    for(let y=-384;y<384;y+=2){
        g.fillStyle=y%4?"#fff4cf29":"#18081338";
        g.fillRect(-384,y,768,1);
        g.fillRect(y,-384,1,768);
        for(let n=0;n<7;n++) g.fillRect(((y+384)*77+n*121)%768-384,y,12,1.5);
    }
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    map.name=id+" • handwoven wool";
    return new THREE.MeshStandardMaterial({map,roughness:.92});
}

export function runner(root,id,x,z,w,d) {
    if (!wool.has(id)) wool.set(id,loom(id));
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(w,d),wool.get(id));
    rug.name=id+" • carpet";
    rug.rotation.x=-Math.PI/2;
    rug.position.set(x,4.552,z);
    root.add(rug);
}
