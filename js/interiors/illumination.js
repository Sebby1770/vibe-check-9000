// Local indirect light, in metres. These plans follow the fixture positions so
// the colour stays attached to the room as the viewer and the crowd move.
import { CLUB, DINER, HOTEL, PLATFORM, SECOND_Y, SHOPS, SUBWAY_Y } from "../zones.js";
import { DISTRICT_BUILDINGS } from "../district-layout.js";
import { HOME_BOUNDS, HOMES } from "../life.js";
import { SITES } from "../openworld/layout.js";
import { ARCADE } from "../pier/arcade-layout.js";
import { clubOrigin } from "../harbor/club-layout.js";
import { HOTEL_CHANDELIERS } from "./hotel-layout.js";
import { BOOTHS, JUKEBOX } from "./diner-layout.js";
import { FLOORS } from "../tower/pass.js";

const amber = [1, .69, .41], pearl = [.82, .9, 1], jade = [.14, .82, .89];
const coral = [1, .29, .2], blue = [.18, .47, 1], rose = [1, .29, .64];
const rect = ({minX, maxX, minZ, maxZ}) => ({
    x:(minX + maxX)/2, z:(minZ + maxZ)/2, w:maxX-minX, d:maxZ-minZ
});
// Gloss is measured at the top of the actual boards or tile, above the
// navigation floor. A mat laid over the same floor should stay matte.
function room(bounds, floor, height, gloss = 0, surface = 0) {
    const { x, z, w, d } = bounds.w ? bounds : rect(bounds);
    const lights = [], windows = [];
    return {
        x, z, w, d, floor, height, gloss, polishY:floor + surface, lights, windows,
        pool(x, z, rx, rz, color, power = 1) { lights.push({ x,z,rx,rz,color,power }); },
        // Wall opening, source Z, width, height, direction into the room.
        window(x, z, w, h, dir = 1, sill = .32) { windows.push({x,z,w,h,dir,sill}); },
    };
}

export function interiorPlans() {
    const rooms = {};
    const hues = { records:rose, pharmacy:jade, florist:rose, rivoli:coral, liquor:amber,
        barber:pearl, books:jade, bakery:coral, arcade:blue };
    const finishes = { pharmacy:[.17,.075], barber:[.18,.085], florist:[.06,.052], bakery:[.08,.065] };
    for (const shop of [...SHOPS, ...DISTRICT_BUILDINGS.filter(b=>b.id)]) {
        const { id } = shop;
        const r = rooms[id] = room(shop, 0, 4, ...(finishes[id] ?? []));
        const {x,z,w,d,pool} = r;
        const back = z+d/2-1.45, front = z-d/2;
        if (shop.doorX) {
            for (const s of [-1,1]) r.window(x+s*w*.29,front,w*.29,2.45,1,.59);
        } else r.window(x,front,2.54,3,1,.04);
        pool(x,front+.2,w*.72,3.45,blue,.85);
        pool(x,back,w*.48,2.9,amber,1.07);
        for (const s of [-1,1]) {
            pool(x+s*w*.34,z+.62,w*.27,3.6,hues[id],.93);
            if (d>10) pool(x+s*3.6,z-3.8,2.9,3.15,amber,.95);
        }
        if (id === "rivoli") pool(13,39.3,6,4,pearl,1.1);
        if (id === "arcade") pool(163,68,4.2,2.8,rose);
        if (id === "records") pool(-35.5,36,2.3,2.7,jade,.82);
        if (id === "liquor") pool(24.6,38,3,2.3,coral,.69);
        if (id === "barber") pool(35.8,35.55,4,2.1,amber,.9);
    }

    const diner = rooms.diner = room(DINER,0,4.1,.19,.073);
    for (const {x,z} of BOOTHS) diner.pool(x,z,2.7,2.6,amber,.93);
    diner.pool(JUKEBOX.x,JUKEBOX.z,4,4,rose,1.45);
    diner.pool(-27,3.9,9.5,4.8,pearl,1.03);
    diner.pool(-27,6,8,2.6,coral,.66);
    for (const x of [-35,-31,-23,-19]) {
        diner.window(x,DINER.maxZ,3.35,2.25,-1,.7);
        diner.pool(x,11.6,4,5,jade,.73);
    }
    const hotel = rooms.hotel = room(HOTEL,0,4.14,.19,.065);
    for (const [x,z] of HOTEL_CHANDELIERS) hotel.pool(x,z,5.5,5.4,amber,1.23);
    hotel.pool(26,4,7,3.6,pearl,.87);
    for (const x of [20,31.7]) {
        hotel.window(x,HOTEL.maxZ,4,2.75,-1,.65);
        hotel.pool(x,11.8,5,6,blue,1.18);
    }
    const upper = rooms.suite = room(HOTEL,SECOND_Y,3.4);
    for (const x of [21,31]) upper.pool(x,8,5.8,5.3,amber,1.17);
    for (const z of [-8,-3,2]) upper.pool(29,z,2.8,3.55,pearl,.81);
    for (const h of HOME_BOUNDS) {
        const home = HOMES.find(item=>item.id===h.id), {x,z,w} = rect(h);
        const garden = home.floorY === 0;
        const r = garden ? rooms[h.id] = room({x:home.doorX-5,z:38.15,w:18,d:12.7},0,3.44) : upper;
        r.window(x,h.minZ,2.9,1.57,1,1.32);
        r.pool(x,h.minZ+.25,3.72,4,blue,1.43);
        r.pool(x,z,w*.48,3.4,amber,.8);
        r.pool(h.minX+1.68,h.minZ+1.46,2.32,2.6,amber,.97);
        r.pool(h.maxX-.75,h.minZ+.75,2.15,1.86,amber,1.28);
        r.pool(h.minX+.74,h.maxZ-1.22,2.69,2.86,amber,.89);
        if (garden) {
            for (const v of [34.28,38,41.71]) r.pool(home.entryX,v,2.35,2.58,amber,.87);
            r.pool(h.minX+.67,z,2.6,3,jade,.93);
            r.pool(x,h.maxZ-1.6,4,3.9,amber,1.09);
        }
    }
    // The club has an open atrium. Keep a single lighting field on the stairs.
    const club = rooms.club = rooms.lounge = room(CLUB,0,8.5);
    club.pool(0,-1,9.8,10,pearl,.79);
    for (const s of [-1,1]) {
        club.pool(s*12,0,5.5,12,s<0?rose:jade,.85);
        for (const z of [-12,9]) club.pool(s*8,z,8,5.5,amber,.92);
    }
    const station = rooms.subway = room(PLATFORM,SUBWAY_Y,2.36,.07);
    for (let x=-35;x<7;x+=5) station.pool(x,29.1,3.42,3.69,pearl,1.16);
    const radio = rooms.meridian = room(SITES.meridian,0,12,.07,.042);
    radio.pool(367,-7.5,11,12,jade,1.75);
    for (const x of [329,341,353]) for (const z of [-21,6]) radio.pool(x,z,7.4,8,blue,1.28);
    for (const x of [328,343,356]) radio.pool(x,-7.5,8.5,8.5,amber,.86);

    const plaza = rooms.plaza = room(SITES.plaza,0,10,.2,.026);
    plaza.pool(65,171,10,12,amber,1.58);
    plaza.pool(65,185,14,8,blue,1.16);
    for (const s of [-1,1]) for (const z of [165,175,185]) {
        plaza.pool(65+s*15,z,7,7,z===175?jade:amber,1.2);
        plaza.pool(65+s*27,z,7.9,8,pearl,1.13);
    }
    for (const {id,y} of FLOORS) {
        if (id!=="studio" && id!=="lanes") continue;
        const studio = id === "studio";
        const r = rooms[id] = room(SITES.plaza,y,8,studio?0:.13,.05);
        for (let i=-3;i<=3;i++) {
            r.pool(65+9*i,171,7,12,studio ? (i%2 ? coral : amber) : (i%2 ? jade : pearl),1.04);
            r.pool(65+9*i,184,7,7,i%2 ? blue : amber,.93);
        }
    }
    const palace = rooms.palace = room({...ARCADE,w:ARCADE.width,d:ARCADE.depth},0,7);
    for (const s of [-1,1]) {
        palace.pool(421+s*9,-48,7.8,8,s===1?coral:jade,1.42);
        palace.pool(421+s*13,-39,5.2,5.8,amber,.96);
    }
    palace.pool(421,-43,6.5,10,amber,1.21);
    const boat = rooms.boatclub = room({...clubOrigin,w:15,d:18},0,5);
    boat.pool(503,23,6,6,amber,1.21);
    for (const z of [15,31]) {
        boat.pool(502,z,10,4.8,blue,1.5);
        boat.window(502.5,z,12,2.46,z<23?1:-1,.96);
    }
    // Opposite window walls (the Boat Club) project toward the centre.
    for (const plan of Object.values(rooms)) {
        const sign = plan.windows[0]?.dir ?? 1;
        plan.direction = plan.windows.every(w=>w.dir===sign) ? sign : 0;
    }
    return rooms;
}

// Encode linear indirect colour in RGB and a projected casement mask in A.
// The highest resolution is 320². Allocate once, only when the room is visited.
export function bakeInterior(plan) {
    const {x,z,w,d,lights,windows} = plan;
    const scale = Math.min(20,320/Math.max(w,d));
    const width = Math.ceil(w*scale), height = Math.ceil(d*scale);
    const data = new Uint8Array(width*height*4);
    const left=x-w/2, top=z-d/2;
    const clamp = a=>Math.min(1,Math.max(0,a));
    // Drop fixtures outside each row before sampling. This bounds the
    // cost of entering the much larger hotel and warehouse the first time.
    const row = [];
    for (let j=0;j<height;j++) {
        const pz=top+(j+.5)*d/height;
        row.length=0;
        for (const l of lights) if (Math.abs(l.z-pz)<l.rz) row.push(l);
        for (let i=0;i<width;i++) {
            const px=left+(i+.5)*w/width;
            let red=.49, green=.53, blue=.69;
            for (const light of row) {
                const dx=(px-light.x)/light.rx, dz=(pz-light.z)/light.rz;
                const f=1-dx*dx-dz*dz;
                if (f<=0) continue;
                const a=f*f*light.power;
                red+=light.color[0]*a; green+=light.color[1]*a; blue+=light.color[2]*a;
            }
            const edge=Math.min(w/2-Math.abs(px-x),d/2-Math.abs(pz-z));
            const trim=1-.39*clamp(1-edge/.83)**2;
            let beam=0;
            for (const win of windows) {
                const t=(pz-win.z)*win.dir;
                const u=px-win.x-t*.49, v=t*.56-win.sill;
                if (Math.abs(u)>win.w*.5 || v<0 || v>win.h) continue;
                const bar=Math.abs((u/win.w+.625)% .25-.125)*win.w;
                const frame=Math.min(bar-.026,Math.abs(v-win.h*.62)-.05,win.w*.5-Math.abs(u),v,win.h-v);
                beam=Math.max(beam,clamp(frame*9)*(1-.45*v/win.h));
            }
            const k=(j*width+i)*4;
            data[k]=255*clamp(red*trim/2.4);
            data[k+1]=255*clamp(green*trim/2.4);
            data[k+2]=255*clamp(blue*trim/2.4);
            data[k+3]=255*beam;
        }
    }
    return {width,height,data};
}
