import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import R from '@dimforge/rapier3d-compat';
import {createPhysics} from './physics.mjs';
import {createFrameGovernor,PROFILES} from './mobile-performance.mjs';
import {inStrikeRange} from './demo-actions.mjs';
test('mobile budget governor backs off on sustained slow frames and recovers within profile',()=>{
 const g=createFrameGovernor('balanced');for(let i=0;i<220;i++)g.sample(45);assert(g.scale<.65&&g.scale>=.48);for(let i=0;i<1000;i++)g.sample(16);assert(g.scale>.75&&g.scale<=PROFILES.balanced.scale);
});
test('melee direction and range: front hit, rear miss, out of range miss',()=>{
 const o={x:0,z:0},f={x:0,z:-1};assert(inStrikeRange(o,f,{x:0,z:-1.4},2.05));assert(!inStrikeRange(o,f,{x:0,z:1.4},2.05));assert(!inStrikeRange(o,f,{x:0,z:-3},2.05));
});
test('actual kinematic player capsule cannot cross a fixed obstacle',async()=>{
 const p=await createPhysics();try{p.floor();const obstacle=new T.Mesh(new T.BoxGeometry(1.2,1.4,1.2));obstacle.position.set(0,.7,-2);p.fixedMesh(obstacle);const body=p.world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,.86,0));const c=p.world.createCollider(R.ColliderDesc.capsule(.55,.3),body);const cc=p.world.createCharacterController(.025);cc.enableAutostep(.18,.2,false);cc.enableSnapToGround(.16);for(let i=0;i<180;i++){cc.computeColliderMovement(c,{x:0,y:-.03,z:-4.8/60},R.QueryFilterFlags.EXCLUDE_SENSORS);const m=cc.computedMovement(),v=body.translation();body.setNextKinematicTranslation({x:v.x+m.x,y:v.y+m.y,z:v.z+m.z});p.world.step()}const v=body.translation();assert(v.z> -1.43&&v.z<-.7,JSON.stringify(v));console.log('COLLISION BLOCK',v.z);p.world.removeCharacterController(cc)}finally{p.dispose()}
});
test('kinematic capsule pushes dynamic box without passing through its center',async()=>{
 const p=await createPhysics();try{p.floor();const b=p.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,.5,-2));const box=p.world.createCollider(R.ColliderDesc.cuboid(.5,.5,.5).setDensity(2),b);const player=p.world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,.86,0));const c=p.world.createCollider(R.ColliderDesc.capsule(.55,.3),player);const cc=p.world.createCharacterController(.025);cc.enableAutostep(.18,.2,false);cc.setApplyImpulsesToDynamicBodies(true);cc.setCharacterMass(65);let minGap=Infinity;for(let i=0;i<90;i++){cc.computeColliderMovement(c,{x:0,y:-.02,z:-2/60},R.QueryFilterFlags.EXCLUDE_SENSORS);const m=cc.computedMovement(),v=player.translation();player.setNextKinematicTranslation({x:v.x+m.x,y:v.y+m.y,z:v.z+m.z});p.world.step();minGap=Math.min(minGap,Math.abs(player.translation().z-b.translation().z))}assert(b.translation().z< -2.02);assert(minGap>.25,JSON.stringify({minGap,player:player.translation(),box:b.translation()}));console.log('DYNAMIC CONTACT',JSON.stringify({minGap,box:b.translation()}));p.world.removeCharacterController(cc)}finally{p.dispose()}
});
