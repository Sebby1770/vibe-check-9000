import assert from 'node:assert/strict';
import {resolveMovement} from '../js/collision.js';
import {buildColliders} from '../js/zones.js';
import {BROADCAST_TOWER, onStreet, SIDEWALK} from '../js/openworld/layout.js';
const c=buildColliders();
for(const dx of [.18,.29,1.5,8]){
 const p={x:24.62-dx,y:6.1,z:-3.3};resolveMovement(p,{x:24.62,z:-3.3},c);
 assert.ok(p.x>=24.58,'locked apartment gate blocks an entire step');
}
const unlocked={...c,boxes:c.boxes.filter(b=>b.homeGate!=='studio')};
const p={x:23.9,y:6.1,z:-3.3};resolveMovement(p,{x:25.6,z:-3.3},unlocked);assert.equal(p.x,23.9);
const simple={bounds:{minX:-10,maxX:10,minZ:-10,maxZ:10},boxes:[{minX:0,maxX:.02,minZ:-5,maxZ:5,minY:0,maxY:3}]};
assert.deepEqual(resolveMovement({x:2,y:1.7,z:3},{x:-2,z:0},simple),{x:0,y:1.7,z:3},'thin wall blocks x while allowing sliding');
assert.equal(resolveMovement({x:2,y:4,z:3},{x:-2,z:0},simple).x,2,'different floors remain separate');
const entry={x:124,y:1.7,z:34};resolveMovement(entry,{x:124,z:30.8},c);assert.equal(entry.z,34,'open storefront remains enterable');
const counter={x:124,y:1.7,z:37};resolveMovement(counter,{x:124,z:33.8},c);assert.ok(counter.z<=35.1,'cannot jump through new counter');
console.log('ok  swept movement prevents thin-door and counter tunneling, preserves sliding and purchased entry');
for (const [z, from, to, expected] of [[-7.5, 319, 338, 338], [-7.5, 356, 365, 361.8], [0, 366, 371, 370.68]]) {
 const p = resolveMovement({x:to,y:1.7,z}, {x:from,y:1.7,z}, c);
 assert.ok(Math.abs(p.x - expected) < .001, 'Meridian entry stays clear and the equipment is solid');
}
console.log('ok  Meridian gateway, coil and transmission banks');
for (const z of [-110, -170, -230]) {
 for (const lane of [-1.9, 1.9]) {
  const from = {x:49, y:1.7, z:z + lane};
  const p = resolveMovement({...from, x:71}, from, c);
  assert.equal(p.x, 71, 'El supports leave both cross-street lanes open');
 }
}
const tower=BROADCAST_TOWER;
for(const dx of [-4.9,0,4.9])for(const dz of [-2,0,2])
 assert.ok(!onStreet(tower.x+dx,tower.z+dz,-SIDEWALK),'Times Square tower stays off both roads');
assert.ok(resolveMovement({x:tower.x,y:1.7,z:tower.z},{x:tower.x,y:1.7,z:tower.z-5},c).z < tower.z-1.8);
console.log('ok  El and Times Square supports clear the traffic lanes');

// A continuous walk from 47th to the map board and back, including both
// lateral exits. Use the same eye height and floor hint as the player.
for (const direction of [-1,1]) {
 const traveler={x:-22.4,y:1.7,z:26.62};
 let floor=0;
 function move(dx,dz,count) {
   for(let i=0;i<count;i++){
     const prev={...traveler};
     traveler.x+=dx;traveler.z+=dz;
     resolveMovement(traveler,prev,c);
     const next=c.getFloorY(traveler.x,traveler.z,floor);
     assert.ok(Math.abs(next-floor)<.15,'no abrupt jump on the stair landing');
     traveler.y=next+1.7;floor=next;
   }
 }
 move(0,.05,52);
 assert.equal(floor,-5.2);
 move(.05*direction,0,60);
 assert.ok(Math.abs(traveler.x+22.4)>2.95,'both platform exits are clear');
 move(-.05*direction,0,60);
 move(0,-.05,52);
 assert.ok(Math.abs(floor)<.01 && traveler.z<26.7,'climb back to the pavement');
}
console.log('ok  Rivoli stair, level platform crossing and return to the street');
