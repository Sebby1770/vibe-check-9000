import assert from "node:assert/strict";
import {resolveMovement} from "../js/collision.js";
import {bakeInterior, interiorPlans} from "../js/interiors/illumination.js";
import {banks} from "../js/interiors/power-house.js";
import {SITES,openWorldColliders} from "../js/openworld/layout.js";
import {buildColliders, SHOPS, SECOND_Y, SUBWAY_Y} from "../js/zones.js";
import {HOME_BOUNDS,HOMES} from "../js/life.js";
import {DISTRICT_BUILDINGS} from "../js/district-layout.js";

const plans = interiorPlans();
for (const zone of ["diner","hotel","club","lounge","suite","mercer","parkview","subway",
    "meridian","plaza","studio","lanes","palace","boatclub",
    ...SHOPS.map(s=>s.id), ...DISTRICT_BUILDINGS.filter(b=>b.id).map(b=>b.id)]) {
    assert.ok(plans[zone]?.lights.length, "missing fixture plan for "+zone);
}
assert.equal(plans.subway.floor,SUBWAY_Y);
assert.equal(plans.suite.floor,SECOND_Y);
assert.equal(plans.subway.polishY,SUBWAY_Y);
assert.equal(plans.lanes.polishY,plans.lanes.floor + .05);
assert.equal(plans.hotel.polishY,.065);
assert.equal(plans.palace.gloss,0);
assert.equal(plans.boatclub.gloss,0);
assert.equal(plans.lounge,plans.club);
assert.equal(plans.hotel.direction,-1);
assert.equal(plans.boatclub.direction,0);
assert.equal(plans.records.direction,1);
assert.equal(plans.suite.windows.length,HOMES.filter(h=>h.floorY===undefined).length);
let bytes=0;
for (const plan of new Set(Object.values(plans))) {
    const {width,height,data}=bakeInterior(plan);
    assert.ok(width>0 && height>0 && width<=320 && height<=320);
    assert.equal(data.length,width*height*4);
    let brightest=0, darkest=255, sunlight=0;
    for (let k=0;k<data.length;k+=4) {
        brightest=Math.max(brightest,data[k],data[k+1],data[k+2]);
        darkest=Math.min(darkest,data[k],data[k+1],data[k+2]);
        if(data[k+3]) sunlight++;
    }
    assert.ok(brightest>darkest+48 && darkest>0,"preserve detail in the brightest and darkest areas");
    assert.equal(!!sunlight,!!plan.windows.length);
    assert.ok(sunlight < width*height*.7,"casements should not wash out the entire room");
    bytes+=data.byteLength;
}
assert.ok(bytes<6*1024*1024);
assert.deepEqual(bakeInterior(plans.studio),bakeInterior(plans.studio),"repeatable lighting");
console.log("ok  all interior light maps, window projections and memory budget");

const boxes=openWorldColliders();
const m=SITES.meridian;
for(const {x,z,w,d} of banks){
    assert.ok(boxes.some(b=>b.minX===m.x+x-w/2 && b.maxX===m.x+x+w/2 &&
        b.minZ===m.z+z-d/2 && b.maxZ===m.z+z+d/2 && b.maxY>2));
    assert.ok(Math.abs(z)-d/2>6,"generators clear the centre aisle");
}
console.log("ok  generator footprints match the Meridian hall layout");

for (const h of HOMES.filter(h=>h.floorY===0)) {
    const r=HOME_BOUNDS.find(r=>r.id===h.id);
    const x=r.maxX-2.13;
    const p={x,y:1.7,z:r.maxZ-.25};
    resolveMovement(p,{x,z:r.maxZ-1.1},buildColliders([]));
    assert.ok(p.z<=r.maxZ-.62,h.id+" library keeps the camera clear of its shelves");
}
console.log("ok  both built-in libraries block movement");
