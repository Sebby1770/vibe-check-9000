// Millwork, bedding and window dressing. All five homes share the same
// local floor datum, including the two with a translated ground-floor root.
import { brass, cream, opal, black, walnut, glow, metal } from "./workshop.js";

const tau=Math.PI*2;
const alabaster=glow(0xffda90);
export function suiteFittings(t,home,r,wall,fabric,accent,trim) {
    const {box,cyl,oval,padded,hoop,pool,stack,shadow}=t;
    const {minX:x0,maxX:x1,minZ:z0,maxZ:z1}=r;
    const x=(x0+x1)*.5,z=(z0+z1)*.5,w=x1-x0,d=z1-z0;
    const royal=home.id==="suite", garden=home.id==="loft" || home.id==="mercer";
    const bed=x0+1.6,bz=z0+1.95;
    const dark=home.id==="studio"?0x1f354e:garden?0x213d36:0x562336;

    // Recessed ceiling, fluted central light and the room's signature canopy.
    for (const side of [-1,1]) {
        for (const [v,y,h,thick,c] of [[.24,7.61,.14,.22,dark],[.38,7.56,.04,.055,trim],[.54,7.64,.05,.035,alabaster]]) {
            box(c,x, y,z+side*(d/2-v),w-v*2+thick,h,thick);
            box(c,x+side*(w/2-v),y,z,thick,h,d-v*2);
        }
    }
    cyl(dark,x,7.645,z,1.22,.064,1.18,48);
    for(const radius of [1.17,.91,.55]) cyl(trim,x,7.57+(radius*.027),z,radius,.021,radius,48);
    for(const radius of [1.09,.83]) cyl(dark,x,7.57+(radius*.026),z,radius,.033,radius,48);
    for(let i=0;i<24;i++){
        const a=tau*i/24, dx=Math.sin(a), dz=Math.cos(a);
        box(i%2?accent:opal,x+dx*.848,7.55,z+dz*.848,.035,.042,i%2?.255:.42,a);
        if(i%2===0) oval(trim,x+dx*.618,7.426,z+dz*.618,.034,.124,.034);
    }
    cyl(wall,x,7.233,z,.59,.146,.48,32);
    cyl(trim,x,7.16,z,.505,.035,.501,32);
    for(const side of [-1,1]) {
        for(let n=0;n<11;n++) {
            const a=n/10;
            const xx=x+side*(1.24+.057*n);
            const zz=z0+.35+.051*Math.sin(n*2.2);
            // Deep, paired folds pulled back at the sash, not painted stripes.
            cyl(n%2?dark:wall,xx,6.92,zz,.079,.99,.051,8,0,0,-side*.24*(1-a));
            cyl(n%2?wall:fabric,xx,5.67,zz,.052,1.59,.097,8,0,0,side*.096*(1-a));
            cyl(trim,xx,6.407,zz,.077,.082,.079,8);
        }
        for(const dx of [1.22,1.88]) {
            const xx=x+side*dx;
            cyl(trim,xx,6.247,z0+.455,.012,.317);
            oval(trim,xx,6.081,z0+.455,.04,.064,.04);
            cyl(accent,xx,5.981,z0+.455,.03,.137,.069);
        }
    }
    box(dark,x,7.351,z0+.329,4.12,.22,.42);
    for (const y of [7.255,7.42]) box(trim,x,y,z0+.544,4.15,.025,.049);
    for(let n=-8;n<=8;n++){
        const h=.061+(8-Math.abs(n))*.012;
        box(n%2?trim:accent,x+n*.213,7.35,z0+.551,.108,h,.046,0,0,Math.PI/4);
    }

    // Roll the edges of the blanket over the original mattress and stitch
    // individual down channels along the runner at the foot of the bed.
    padded(fabric,bed,5.201,bz+.462,2.292,.346,1.693);
    for (let n=-7;n<=7;n++){
        const xx=bed+n*.149;
        padded(n%2?accent:dark,xx,5.354,bz+.91,.163,.092,.576);
        padded(n%2?accent:dark,xx,5.189,bz+1.295,.164,.387,.091);
        for(const v of [.656,1.151]) box(trim,xx,5.402,bz+v,.15,.01,.019);
    }
    box(dark,bed,4.797,bz+1.301,2.21,.487,.054);
    for(const sign of [-1,1]){
        for(const y of [4.632,4.827,4.994]) {
            box(trim,bed,y,bz+1.339,2.236,.026,.025);
            box(trim,bed+sign*1.116,y,bz,.024,.026,2.67);
        }
        padded(cream,bed+sign*.526,5.505,bz-.849,.98,.283,.59,sign*.063,.36);
        padded(accent,bed+sign*.451,5.518,bz-.522,.69,.465,.203,0,-.211,sign*.096);
        oval(brass,bed+sign*.451,5.53,bz-.413,.026,.026,.015);
    }
    for(let n=-5;n<=5;n++){
        const y=5.972+(royal?.54:garden?.24:.34)*(1-Math.pow(Math.abs(n)/5,1.65));
        padded(n%2?dark:wall,bed+n*.213,(y+5.213)*.5,bz-1.146,.222,y-5.213,.15);
        box(trim,bed+n*.213,y,bz-1.117,.212,.038,.116);
        oval(trim,bed+n*.213,y-.156,bz-1.062,.018,.018,.015);
    }
    // A miniature library and ceramic vases over the desk.
    const shelfX=x1-.91;
    for(const h of [6.59,7.142]) {
        box(walnut,shelfX,h,z0+.236,1.27,.067,.288);
        box(trim,shelfX,h,z0+.39,1.26,.029,.032);
    }
    for(let n=0;n<7;n++) {
        const h=.28+((n*17)%6)*.026;
        const xx=shelfX-.515+n*.093;
        box([accent,dark,cream,wall][n%4],xx,6.62+h/2,z0+.263,.089,h,.213);
        box(trim,xx,6.682,z0+.374,.076,.018,.012);
    }
    for(const dx of [.249,.468]) {
        oval(metal(accent),shelfX+dx,6.739,z0+.265,.104,.129,.103);
        cyl(trim,shelfX+dx,6.887,z0+.265,.053,.122,.042);
    }
    // A glass of water and a book sit on a small built-in bedside shelf.
    const xx=bed+1.453, zz=bz-.78;
    padded(walnut,xx,4.944,zz,.592,.806,.557);
    box(trim,xx,5.319,zz,.609,.033,.583);
    for (const h of [4.78,5.101]) {
        box(dark,xx,h,zz+.288,.49,.24,.048);
        box(trim,xx,h,zz+.328,.142,.03,.039);
    }
    stack(xx,5.345,zz,2,.17);
    cyl(cream,xx+.048,5.615,zz,.069,.166,.05);
    shadow(xx,4.562,zz,1.61,1.46);
    // Hanging reading light stays over the mattress edge, clear of the walk path.
    cyl(trim,xx,6.964,zz,.018,1.278);
    cyl(trim,xx,6.422,zz,.079,.17,.125);
    oval(alabaster,xx,6.16,zz,.174,.217,.174);
    for(const h of [6.07,6.145,6.22]) cyl(trim,xx,h,zz,.185,.014,.185,22);
    pool(0xffbd58,xx,5.351,zz,1.77,1.74);
    if(garden) {
        // Clusters of magnolia above the floral swags.
        for(const sign of [-1,1]) for(let k=0;k<4;k++) {
            const a=x+sign*(1.51+k*.13), b=7.189-.178*(k%2);
            oval(0x568150,a,b,z0+.39,.115,.156,.055,0,0,sign*.55);
            for (let n=0;n<5;n++) oval(n%2?0xd77a75:cream,a+.057*Math.sin(n*1.257),b+.055*Math.cos(n*1.257),z0+.455,.042,.047,.034);
        }
    }
    if (royal) {
        // Sunburst crest, with brass and amber spokes, over the suite's bed.
        for(let i=0;i<23;i++) {
            const a=(i-11)*.121;
            box(i%2?trim:opal,bed+Math.sin(a)*.639,6.33+Math.cos(a)*.626,bz-1.295,.037,i%2?.415:.567,.05,0,0,-a);
        }
        hoop(brass,bed,6.372,bz-1.26,.395,0,0);
        cyl(dark,bed,6.372,bz-1.27,.391,.044,.391,32,0,Math.PI/2);
    }
    // Timber wainscot, with flush insets below the existing picture rail.
    for(let n=0;n<7;n++) {
        const v=z0+.19+(d-.38)/7*(n+.5), span=(d-.38)/7-.069;
        box(dark,x0+.116,5.018,v,.044,.552,span);
        box(wall,x0+.144,5.018,v,.018,.469,span-.106);
        box(trim,x0+.157,5.212,v,.013,.012,span-.15);
    }
}

// A built-in library across the unused end of the living room, above the
// breakfast setting. The glazed firebox sits to the right of its footprint.
export function library(t,r,home,wall,accent){
    const {box,padded,oval,stack,cyl,pool}=t;
    const x=r.maxX-2.13,z=r.maxZ-.288;
    const ink=home.id==="mercer"?0x233b38:0x48212a;
    box(walnut,x,6.014,z,3.58,2.92,.235);
    box(ink,x,6.066,z-.137,3.48,2.71,.054);
    for(const y of [4.67,5.468,6.131,6.735,7.395]){
        box(walnut,x,y,z-.117,3.58,.071,.412);
        box(brass,x,y,z-.335,3.54,.02,.032);
    }
    for(const dx of [-1.722,-.513,.513,1.722]) {
        box(walnut,x+dx,6.046,z-.103,.091,2.736,.423);
        box(brass,x+dx,6.046,z-.319,.022,2.704,.022);
    }
    for(const side of [-1,1]){
        for(let shelf=0;shelf<3;shelf++){
            const base=[5.509,6.172,6.776][shelf];
            for(let k=0;k<9;k++){
                const xx=x+1.113*side+(k-4)*.117;
                const h=.337+.029*((shelf*7+k*3+side)%7);
                box([wall,accent,cream,ink,0x426182][(9+k+shelf+side)%5],xx,base+h/2,z-.181,.103,h,.226);
                for (const v of [.069,h-.052]) box(brass,xx,base+v,z-.304,.101,.019,.019);
            }
        }
        box(wall,x+side*1.117,5.067,z-.191,1.057,.706,.136);
        box(ink,x+side*1.117,5.067,z-.264,.98,.613,.023);
        oval(brass,x+side*.732,5.113,z-.301,.042,.042,.039);
    }
    box(black,x,5.051,z-.218,.923,.656,.117);
    box(glow(0xb63413),x,4.885,z-.281,.776,.183,.026);
    for (let i=-5;i<=5;i++) {
        oval(i%2?glow(0xf98335):glow(0xd0531c),x+.067*i,4.886,z-.302,.049,.068+.07*Math.abs(i%3),.024);
        box(brass,x+.084*i,5.035,z-.336,.015,.59,.016);
    }
    pool(0xff672a,x,4.565,z-.422,2.05,1.67);
    stack(x,5.501,z-.155,3,.05);
    cyl(brass,x,6.209,z-.135,.121,.092,.178);
    oval(metal(accent),x,6.411,z-.178,.198,.219,.157);
    cyl(brass,x,6.631,z-.168,.092,.072,.075);
    for(const sign of [-1,1])padded(cream,x+sign*.196,6.999,z-.147,.264,.37,.141,0,0,sign*.12);
}
