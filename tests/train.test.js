import assert from "node:assert/strict";
import {register} from "node:module";
const three = new URL("../vendor/three/build/three.module.js", import.meta.url).href;
const hook = `export async function resolve(s,c,n) { return s==="three" ? { url:${JSON.stringify(three)},shortCircuit:true } : n(s,c); }`;
register("data:text/javascript," + encodeURIComponent(hook));
const { trainMotion } = await import("../js/local-train.js");
const { PLATFORM } = await import("../js/zones.js");

const stop = trainMotion(7);
assert.deepEqual(stop, {x:-15, open:1});
assert.deepEqual(trainMotion(26), stop);
assert.ok(trainMotion(0).x+18 < PLATFORM.minX);
assert.ok(trainMotion(18.999).x-18 > PLATFORM.maxX);
let last=-Infinity;
for(let frame=0;frame<19*120;frame++){
    const {x,open} = trainMotion(frame/120);
    assert.ok(Number.isFinite(x) && x>=last, "train only travels east");
    assert.ok(open>=0 && open<=1, "door travel stays in the pocket");
    if(open>0) assert.equal(x,stop.x,"doors open only after braking");
    last=x;
}
console.log("Rivoli local brakes, dwells, closes all doors before leaving and resets out of sight.");
