import {test} from 'node:test';import assert from 'node:assert/strict';
import {Bone,Group,Mesh,BoxGeometry,SkinnedMesh,MeshBasicMaterial} from 'three';
import {createPhysics} from './physics.mjs';
const near=(a,b,eps)=>assert(Math.abs(a-b)<eps,JSON.stringify({actual:a,expected:b,eps}));
test('fixed-step capsule contacts a real authored mesh, not its bounding box',async()=>{
 const p=await createPhysics();try{
  const g=new Group();g.position.set(2,0,0);
  // A platform with a 1.2m opening. The AABB covers the gap but triangles do not.
  for(const x of [-1.2,1.2]){const m=new Mesh(new BoxGeometry(1.2,.3,4));m.position.set(x,1,0);g.add(m);p.fixedMesh(m)}
  p.floor(0);
  const a=p.bodyCapsule({position:[.8,4,0],radius:.2,halfHeight:.3});
  const b=p.bodyCapsule({position:[2,4,0],radius:.2,halfHeight:.3});
  for(let i=0;i<300;i++)p.tick(1/60);
  near(a.body.translation().y,1.65,.12);near(b.body.translation().y,.5,.12);
  assert(Math.abs(a.body.linvel().y)<.15&&Math.abs(b.body.linvel().y)<.15);
  console.log('Platform and open gap contact heights',a.body.translation().y,b.body.translation().y);
 }finally{p.dispose()}
});
test('bone-following damage sensor raycast changes with skeletal transform',async()=>{
 const p=await createPhysics({gravity:0});try{
  const root=new Group(),b=new Bone();root.add(b);b.position.set(0,1,0);
  p.boneHitbox(b,{id:'head',radius:.2,halfHeight:.1});p.tick(1/60);
  const h=p.raycast([0,1,3],[0,0,-1],10);assert.equal(h?.id,'head');near(h.distance,2.8,.05);
  b.position.x=2;p.tick(1/60);p.tick(1/60);
  assert.equal(p.raycast([0,1,3],[0,0,-1],10),null);
  assert.equal(p.raycast([2,1,3],[0,0,-1],10)?.id,'head');
  assert(p.removeHitbox('head'));p.tick(1/60);assert.equal(p.raycast([2,1,3],[0,0,-1],10),null);
 }finally{p.dispose()}
});
test('anatomical sensors do not block physical body',async()=>{
 const p=await createPhysics();try{const b=new Bone();b.position.y=2;p.boneHitbox(b,{id:'torso',radius:.4,halfHeight:.5});p.floor();const c=p.bodyCapsule({position:[0,5,0],radius:.2,halfHeight:.3});for(let i=0;i<240;i++)p.tick(1/60);near(c.body.translation().y,.5,.12);}finally{p.dispose()}
});
test('budget, types, timestep and cleanup enforced',async()=>{
 const p=await createPhysics();const g=new BoxGeometry(1,1,1),m=new Mesh(g,new MeshBasicMaterial());try{
 assert.throws(()=>p.fixedMesh(m,{maxTriangles:1}),/triangle count/);
 assert.throws(()=>p.fixedMesh(new SkinnedMesh(g)),/rigid/);
 assert.throws(()=>p.tick(-1),/timestep/);assert.equal(p.tick(10),5);
 const c=p.fixedMesh(m);assert(p.removeStatic(c));assert(!p.removeStatic(c));
 }finally{p.dispose();p.dispose();g.dispose();m.material.dispose()}
 assert.throws(()=>p.tick(1),/disposed/);
});