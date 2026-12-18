import assert from 'node:assert/strict';
import {register} from 'node:module';

// The game resolves bare imports with a browser import map.
const three=new URL('../vendor/three/build/three.module.js',import.meta.url).href;
const hook=`export async function resolve(s,c,n) { return s==='three' ? {url:${JSON.stringify(three)},shortCircuit:true} : n(s,c); }`;
register('data:text/javascript,'+encodeURIComponent(hook));
const THREE=await import('three');
const {boxBatch}=await import('../js/interiors/batch.js');

const root=new THREE.Group();
const b=boxBatch(), paint=new THREE.MeshStandardMaterial({vertexColors:true,color:0xc8c8c8});
const blue=new THREE.Color(0x2057ab), cherry=new THREE.Color(0xcf4220);
b.box({material:paint,tint:blue},-2,0,0);
b.cyl({material:paint,tint:cherry},2,0,0,.3,.5,1,8);
b.box(paint,0,2,0);
const printed=new THREE.MeshBasicMaterial();
b.geo(printed,new THREE.PlaneGeometry(1,1),0,0,-1);
const [fixture,label]=b.flush(root);
assert.equal(root.children.length,2,'many colors, one draw per material');
assert.equal(fixture.material,paint);
const {position,color}=fixture.geometry.attributes;
assert.equal(position.count,color.count);
for(let i=0;i<position.count;i++){
  const x=position.getX(i);
  const expected=x<-1?blue:x>1?cherry:new THREE.Color(0xffffff);
  const actual=new THREE.Color().fromBufferAttribute(color,i);
  for(const key of ['r','g','b'])assert.ok(Math.abs(actual[key]-expected[key])<1e-6,'linear per-vertex tint');
}
assert.equal(label.geometry.attributes.color,undefined,'ordinary geometry does not allocate colors');
assert.equal(b.count,0);
assert.deepEqual(b.flush(root),[],'flush does not replay old geometry');
console.log('ok  mixed solid and tinted interior batches share geometry and preserve linear colors');
