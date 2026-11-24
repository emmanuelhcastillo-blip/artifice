// Physics core shared by the inspector and future game adapters.
// Visual geometry never determines character body mass or bone hitbox dimensions.
import RAPIER from '@dimforge/rapier3d-compat';
import {Vector3,Quaternion} from 'three';
let init;
export async function createPhysics(opts={}){
 await (init??=RAPIER.init());
 const dt=1/60,world=new RAPIER.World({x:0,y:opts.gravity??-9.81,z:0});world.timestep=dt;
 let debt=0,closed=false;
 const hitboxes=new Map(),staticColliders=new Set();
 const requireOpen=()=>{if(closed)throw Error('Physics world disposed')};
 const finite=v=>Number.isFinite(v);
 const positive=(x,name)=>{if(!finite(x)||x<=0)throw Error('Invalid '+name);return x};
 const vector=(v,name)=>{if(!Array.isArray(v)||v.length!==3||!v.every(finite))throw Error('Invalid '+name);return {x:v[0],y:v[1],z:v[2]}};
 const group=(member,mask)=>((member&65535)<<16)|(mask&65535);
 // 1: world/body physics; 2: anatomical damage sensors, excluded from body contacts.
 const solid=group(1,1),damage=group(2,0);
 const pv=new Vector3(),qv=new Quaternion(),sv=new Vector3();
 function fixedMesh(mesh,{maxTriangles=30000}={}){
  requireOpen();if(!mesh?.isMesh||mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.geometry?.morphAttributes?.position?.length)throw Error('Static collision requires a rigid non-morph mesh');
  mesh.updateWorldMatrix(true,false);
  const p=mesh.geometry.attributes.position,idx=mesh.geometry.index;
  if(!p||p.itemSize<3)throw Error('Missing collider POSITION');
  const count=idx?.count??p.count;
  if(count<3||count%3!==0||count/3>maxTriangles)throw Error('Invalid collider triangle count; use authored low-poly collision mesh');
  const vertices=new Float32Array(p.count*3),indices=new Uint32Array(count);
  for(let i=0;i<p.count;i++){pv.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);if(!pv.toArray().every(finite))throw Error('Non-finite collider vertex');vertices.set(pv.toArray(),i*3);}
  for(let i=0;i<count;i++){const v=idx?idx.getX(i):i;if(!Number.isInteger(v)||v<0||v>=p.count)throw Error('Invalid collider index');indices[i]=v;}
  if(mesh.matrixWorld.determinant()<0)for(let i=0;i<count;i+=3){const a=indices[i];indices[i]=indices[i+2];indices[i+2]=a;}
  const c=world.createCollider(RAPIER.ColliderDesc.trimesh(vertices,indices).setCollisionGroups(solid));staticColliders.add(c);return c;
 }
 function floor(y=0,halfExtent=90){requireOpen();if(!finite(y))throw Error('Invalid floor');positive(halfExtent,'floor extent');
  const c=world.createCollider(RAPIER.ColliderDesc.cuboid(halfExtent,.2,halfExtent).setTranslation(0,y-.2,0).setCollisionGroups(solid));staticColliders.add(c);return c;
 }
 function bodyCapsule({position=[0,2,0],radius=.3,halfHeight=.55}={}){
  requireOpen();const p=vector(position,'position');positive(radius,'radius');positive(halfHeight,'halfHeight');
  const b=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setCcdEnabled(true));
  const c=world.createCollider(RAPIER.ColliderDesc.capsule(halfHeight,radius).setCollisionGroups(solid).setFriction(.6),b);
  return {body:b,collider:c};
 }
 function boneHitbox(bone,{id,center=[0,0,0],radius=.1,halfHeight=.12}={}){
  requireOpen();if(!bone?.isBone||typeof id!=='string'||!id||hitboxes.has(id))throw Error('Unique bone hitbox ID required');
  const local=vector(center,'center');positive(radius,'radius');positive(halfHeight,'halfHeight');
  bone.updateWorldMatrix(true,false);bone.matrixWorld.decompose(pv,qv,sv);
  if(Math.max(sv.x,sv.y,sv.z)-Math.min(sv.x,sv.y,sv.z)>1e-3||Math.min(sv.x,sv.y,sv.z)<=0)throw Error('Hitboxes require positive uniform bone scale');
  const scale=sv.x;
  const b=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased());
  const c=world.createCollider(RAPIER.ColliderDesc.capsule(halfHeight*scale,radius*scale).setSensor(true).setCollisionGroups(damage),b);
  const entry={id,bone,body:b,collider:c,local,scale};hitboxes.set(id,entry);
  sync(entry,true);return entry;
 }
 function sync(e,initial=false){
  e.bone.updateWorldMatrix(true,false);e.bone.matrixWorld.decompose(pv,qv,sv);
  if(Math.max(Math.abs(sv.x-e.scale),Math.abs(sv.y-e.scale),Math.abs(sv.z-e.scale))>1e-3)throw Error('Animated bone scale requires rebuilt hitboxes');
  pv.set(e.local.x,e.local.y,e.local.z).applyMatrix4(e.bone.matrixWorld);
  const p={x:pv.x,y:pv.y,z:pv.z},q={x:qv.x,y:qv.y,z:qv.z,w:qv.w};
  if(initial){e.body.setTranslation(p,true);e.body.setRotation(q,true)}
  e.body.setNextKinematicTranslation(p);e.body.setNextKinematicRotation(q);
 }
 function tick(seconds){
  requireOpen();if(!finite(seconds)||seconds<0)throw Error('Invalid timestep');
  debt=Math.min(debt+seconds,dt*5);let steps=0;
  while(debt+1e-9>=dt){for(const e of hitboxes.values())sync(e);world.step();debt-=dt;steps++}
  return steps;
 }
 function raycast(origin,direction,maxDistance=100){
  requireOpen();const a=vector(origin,'ray origin'),d=vector(direction,'ray direction');const len=Math.hypot(d.x,d.y,d.z);positive(len,'ray direction');positive(maxDistance,'ray length');
  const ray=new RAPIER.Ray(a,{x:d.x/len,y:d.y/len,z:d.z/len});
  // Use an explicit predicate instead of collision groups: damage sensors are queryable but do not push bodies.
  const hit=world.castRay(ray,maxDistance,true,undefined,undefined,undefined,undefined,c=>hitboxes.size>0&&[...hitboxes.values()].some(e=>e.collider.handle===c.handle));
  if(!hit)return null;const box=[...hitboxes.values()].find(e=>e.collider.handle===hit.collider.handle);
  return box?{id:box.id,distance:hit.timeOfImpact}:null;
 }
 function removeHitbox(id){requireOpen();const e=hitboxes.get(id);if(!e)return false;world.removeRigidBody(e.body);hitboxes.delete(id);return true;}
 function removeStatic(c){requireOpen();if(!staticColliders.delete(c))return false;world.removeCollider(c,true);return true;}
 function dispose(){if(closed)return;closed=true;hitboxes.clear();staticColliders.clear();world.free();}
 return {world,dt,floor,fixedMesh,bodyCapsule,boneHitbox,tick,raycast,removeHitbox,removeStatic,dispose};
}
