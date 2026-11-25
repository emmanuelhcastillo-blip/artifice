import * as T from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {batchStaticMeshes} from './static-batching.mjs';
import {contactShadow} from './contact-shadow.mjs';
import {createPhysicsLab} from './physics-lab.mjs';
import {facingYaw,inStrikeRange} from './demo-actions.mjs';
import {createVegetation} from './vegetation.mjs';
const loader=new GLTFLoader();
const rootDir='./world-assets/';
export async function createWorld({scene,physics,human,renderer,lantern,helmet,customHuman,quality={vegetation:70000,near:0,range:38,npcRange:23,shadows:false}}){
 const [fort,barrels,crate,tree,fox,civil,sky,lod,performer]=await Promise.all([
 loader.loadAsync(rootDir+'fort/fort.gltf'),loader.loadAsync(rootDir+'barrels/fort.gltf'),loader.loadAsync(rootDir+'crate/fort.gltf'),loader.loadAsync(rootDir+'tree/fort.gltf'),
 loader.loadAsync(rootDir+'Fox.glb'),loader.loadAsync(rootDir+'CesiumMan.glb'),new RGBELoader().loadAsync(rootDir+'sky.hdr'),loader.loadAsync(rootDir+'tree/lod.glb'),loader.loadAsync(rootDir+'Michelle.glb')]);
 sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky;
 const pm=new T.PMREMGenerator(renderer);const old=scene.environment;scene.environment=pm.fromEquirectangular(sky).texture;pm.dispose();old?.dispose();scene.environmentIntensity=.85;scene.backgroundIntensity=.8;
 const metrics={architecturePieces:0,staticColliders:0,props:0,npcs:0,species:0,triangles:0,materials:0,textures:0,sky:true};
 const mats=new Set(),tex=new Set(),npcs=[],items=[],staticRoots=[];
 function track(o){o.traverse(m=>{if(!m.isMesh)return;m.castShadow=quality.shadows;m.receiveShadow=quality.shadows;metrics.triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;for(const a of Array.isArray(m.material)?m.material:[m.material]){mats.add(a);for(const t of Object.values(a))if(t?.isTexture)tex.add(t)}});}
 function piece(name,x,z,angle=0){
  const original=fort.scene.getObjectByName('modular_fort_01_'+name);if(!original)throw Error('Missing modular piece '+name);
  const v=original.clone(true);v.position.set(x,0,z);v.rotation.set(0,angle,0);scene.add(v);v.updateMatrixWorld(true);track(v);staticRoots.push(v);v.traverse(m=>{if(m.isMesh){physics.fixedMesh(m,{maxTriangles:60000});metrics.staticColliders++}});metrics.architecturePieces++;
 }
 const q=Math.PI/2;
 // Original asset is a kit; compose its authored modules into a coherent courtyard.
 piece('wall_thin_gate_01',-3.705,-12,q);
 piece('wall_thin_straight_01',-18.525,-12,q);piece('wall_thin_straight_01',3.705,-12,q);
 piece('wall_thin_straight_01',-18.525,-26,0);piece('wall_thin_straight_01',15.975,-26,0);
 piece('wall_thin_straight_01',-18.525,-27,q);piece('wall_thin_straight_01',-3.705,-27,q);piece('wall_thin_straight_04',11.115,-27,q);
 piece('tower_round',-18,-13,0);piece('tower_round',18,-13,0);
 function prop(model,x,z,h,angle=0,collision=true){
  const v=model.scene.clone(true);v.rotation.y=angle;v.updateMatrixWorld(true);let b=new T.Box3().setFromObject(v,true),s=b.getSize(new T.Vector3());v.scale.multiplyScalar(h/Math.max(.01,s.y));v.updateMatrixWorld(true);b.setFromObject(v,true);let c=b.getCenter(new T.Vector3());v.position.add(new T.Vector3(x-c.x,-b.min.y,z-c.z));scene.add(v);v.updateMatrixWorld(true);b.setFromObject(v,true);s=b.getSize(new T.Vector3());c=b.getCenter(new T.Vector3());track(v);staticRoots.push(v);
  if(collision){v.traverse(m=>{if(!m.isMesh)return;const bounds=new T.Box3().setFromObject(m,true),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());if(size.y<.06)return;physics.world.createCollider(RAPIER.ColliderDesc.cuboid(Math.max(.035,size.x/2),Math.max(.035,size.y/2),Math.max(.035,size.z/2)).setTranslation(center.x,center.y,center.z));metrics.staticColliders++})}metrics.props++;
 }
 for(const [x,z,a] of [[-6,-5,.2],[7,-7,1.2],[-8,-20,.5],[9,-22,2]])prop(barrels,x,z,1.35,a);
 for(const [x,z,a] of [[-5,-5,.8],[7,-9,.2],[-9,-21,1.5],[9,-23,.4]])prop(crate,x,z,.8,a);
 for(const [x,z,a] of [[-3,-10,.7],[4,-11,1.2],[-15,-18,0],[13,-19,2],[-13,3,.7],[13,3,.5]])prop(crate,x,z,.75,a);for(const [x,z,a] of [[-4,-11,.7],[5,-11,1.2],[-15,-20,0],[13,-21,2]])prop(barrels,x,z,1.25,a);
 function collectible(model,name,x,z,h){const v=model.scene.clone(true);v.updateMatrixWorld(true);const b=new T.Box3().setFromObject(v,true);v.scale.multiplyScalar(h/b.getSize(new T.Vector3()).y);v.updateMatrixWorld(true);b.setFromObject(v,true);const c=b.getCenter(new T.Vector3());v.position.add(new T.Vector3(x-c.x,.03-b.min.y,z-c.z));scene.add(v);track(v);items.push({name,v,collected:false})}
 collectible(lantern,'Farol',.8,-.7,.42);collectible(helmet,'Yelmo',-2,-2,.45);collectible(lantern,'Farol',-8,-17,.42);collectible(helmet,'Yelmo',8,-23,.45);metrics.collectibles=items.length;
 const lab=createPhysicsLab({scene,physics,crate,barrels});metrics.dynamicObjects=lab.snapshot().objects;
 const vegetation=createVegetation(scene,tree.scene,lod.scene,{budget:quality.vegetation,near:quality.near,range:quality.range});vegetation.update(new T.Vector3(0,2,4));metrics.vegetation=vegetation.metrics;metrics.props+=6;
 function npc(model,x,z,h,route,kind,speed){
  const original=clone(model.scene);original.updateMatrixWorld(true);const b=new T.Box3().setFromObject(original,true),s=b.getSize(new T.Vector3());original.scale.multiplyScalar(h/Math.max(.01,s.y));original.updateMatrixWorld(true);b.setFromObject(original,true);original.position.y-=b.min.y;const v=new T.Group();v.add(original);v.position.set(x,.025,z);scene.add(v);track(v);
  const mix=new T.AnimationMixer(original),clip=model.animations.find(a=>/walk/i.test(a.name))||model.animations.find(a=>/run|survey/i.test(a.name))||model.animations[0];if(!clip)throw Error('Missing NPC animation '+kind);const action=mix.clipAction(clip).play();const idleClip=model.animations.find(a=>/idle|survey/i.test(a.name));const idle=idleClip&&idleClip!==clip?mix.clipAction(idleClip):null;
  const half=kind==='fox'?.12:.55,r=kind==='fox'?.18:.28,offset=half+r;
  const body=physics.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(x,offset+.025,z));const collider=physics.world.createCollider(RAPIER.ColliderDesc.capsule(half,r),body);const cc=physics.world.createCharacterController(.025);cc.enableSnapToGround(.12);
  npcs.push({v,mix,shadow:quality.shadows?null:contactShadow(scene,kind==='fox'?.24:.35),body,collider,cc,route,index:0,offset,speed,kind,distance:0,action,idle,forwardOffset:0,hp:100,state:'patrol',stuck:0,wait:0,alert:0,headingDot:1,animDebt:0,hitTime:0,hitCount:0,hitDir:new T.Vector3(),staggerTilt:0});
 }
 npc(human,-3,-5,1.8,[[-3,-8],[-8,-8],[-8,-3],[-3,-3]],'guard',1.2);
 npc(human,4,-6,1.8,[[4,-9],[9,-9],[9,-3],[4,-3]],'guard',1.25);
 npc(civil,-4,-20,1.8,[[-4,-23],[3,-23],[3,-19],[-4,-19]],'civil',.9);
 npc(civil,4,-2,1.75,[[4,2],[8,2],[8,-3],[4,-3]],'civil',.85);
 npc(fox,-7,1,.65,[[-7,4],[-3,4],[-3,1],[-7,1]],'fox',1.1);
 npc(fox,6,-20,.65,[[6,-18],[2,-18],[2,-21],[6,-21]],'fox',1);
 npc(performer,2,-7,1.7,[[2,-7]],'performer',0);
 if(customHuman){npc(customHuman,-8,3,1.8,[[-8,3],[-8,7],[-5,7],[-5,3]],'traveler',.9);npc(customHuman,10,-18,1.8,[[10,-18],[10,-20],[7,-20],[7,-18]],'traveler',1.0);}
 metrics.batching=batchStaticMeshes(scene,staticRoots).metrics;metrics.npcs=npcs.length;metrics.actorTypes=customHuman?5:4;metrics.materials=mats.size;metrics.textures=tex.size;
 function beforeStep(dt,player){for(const a of npcs){const p=a.body.translation();let t=a.route[a.index],speed=a.speed;const pd=player?Math.hypot(p.x-player.x,p.z-player.z):Infinity;a.alert=Math.max(0,a.alert-dt);a.wait=Math.max(0,a.wait-dt);a.state='patrol';a.hitTime=Math.max(0,a.hitTime-dt);
 if(a.hp<=0){a.state='down';speed=0;}else if(a.hitTime>0){a.state='hit';t=[p.x+a.hitDir.x,p.z+a.hitDir.z];speed=2.3}else if(player&&((a.kind==='fox'&&pd<2.7)||a.alert>0)){a.state='flee';const dx=p.x-player.x,dz=p.z-player.z,d=Math.max(.1,pd);t=[p.x+dx/d*4,p.z+dz/d*4];speed*=1.65}
 else if(player&&a.kind==='guard'&&pd<3.2&&a.distance>1){a.state='observe';t=[player.x,player.z];speed=0}
 else if(a.wait>0){a.state='wait';speed=0}
 let dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz);if(d<.22&&a.state==='patrol'){a.index=(a.index+1)%a.route.length;a.wait=.3;speed=0}
 const step=Math.min(speed*dt,d);a.cc.computeColliderMovement(a.collider,{x:d>.001?dx/d*step:0,y:-.04,z:d>.001?dz/d*step:0});const m=a.cc.computedMovement();a.body.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});const traveled=Math.hypot(m.x,m.z);a.distance+=traveled;
 if((traveled>.0002||a.state==='observe')&&a.state!=='hit'&&a.state!=='down'){const vx=traveled>.0002?m.x:dx,vz=traveled>.0002?m.z:dz;const yaw=facingYaw(vx,vz,a.forwardOffset);const delta=Math.atan2(Math.sin(yaw-a.v.rotation.y),Math.cos(yaw-a.v.rotation.y));a.v.rotation.y+=delta*Math.min(1,dt*14);a.headingDot=(Math.sin(a.v.rotation.y-a.forwardOffset)*vx+Math.cos(a.v.rotation.y-a.forwardOffset)*vz)/Math.max(.00001,Math.hypot(vx,vz))}
 if(step>.001&&traveled<step*.1)a.stuck+=dt;else a.stuck=0;if(a.stuck>1){a.index=(a.index+1)%a.route.length;a.stuck=0;a.wait=.2}
 if(a.state==='hit'||a.state==='down'){a.v.rotation.x=T.MathUtils.lerp(a.v.rotation.x,a.state==='down'?1.35:-.24,.22);a.action.paused=true;if(a.idle)a.idle.paused=true}else{a.v.rotation.x=T.MathUtils.lerp(a.v.rotation.x,0,.18);a.action.paused=false;if(a.idle)a.idle.paused=false}if(a.idle&&a.state!=='hit'&&a.state!=='down'){if(speed===0&&!a.idle.isRunning()){a.action.fadeOut(.15);a.idle.reset().fadeIn(.15).play()}else if(speed>0&&!a.action.isRunning()){a.idle.fadeOut(.15);a.action.reset().fadeIn(.15).play()}}a.action.timeScale=a.state==='hit'||a.state==='down'?0:a.kind==='performer'?1:speed>0?Math.max(.4,speed/Math.max(.01,a.speed)):0;a.animDebt+=dt;const interval=pd>quality.npcRange?1/8:pd>10?1/24:1/60;if(a.animDebt>=interval){a.mix.update(a.animDebt);a.animDebt=0}
 }}
 function react(a,origin,damage){a.hp=Math.max(0,a.hp-damage);a.hitTime=.36;a.hitCount++;a.alert=5;a.hitDir.copy(a.v.position).sub(origin);a.hitDir.y=0;if(a.hitDir.lengthSq()<.001)a.hitDir.set(0,0,1);a.hitDir.normalize();if(a.hp<=0)a.collider.setEnabled(false)}
 function strike(origin,forward){const a=npcs.filter(a=>a.hp>0&&inStrikeRange(origin,forward,a.v.position,2.05)).sort((a,b)=>a.v.position.distanceTo(origin)-b.v.position.distanceTo(origin))[0];if(!a)return null;const delta=a.v.position.clone().sub(origin);delta.y=0;const length=delta.length();if(length>.01){delta.normalize();const ray=new RAPIER.Ray({x:origin.x,y:origin.y+.9,z:origin.z},{x:delta.x,y:0,z:delta.z});const obstruction=physics.world.castRay(ray,length,true,RAPIER.QueryFilterFlags.ONLY_FIXED);if(obstruction&&obstruction.timeOfImpact<length-.25)return null}react(a,origin,20);return {kind:a.kind,hp:a.hp,hitCount:a.hitCount}}
 function contextAction(origin){if(!origin)return null;if(lab.isHolding)return 'throw';if(items.some(i=>!i.collected&&i.v.position.distanceTo(origin)<2)||lab.canEquip(origin))return 'pickup';if(lab.canGrab(origin))return 'carry';if(npcs.some(a=>a.v.position.distanceTo(origin)<2.5))return 'talk';return null}
 function interact(origin,actor){const i=items.find(i=>!i.collected&&i.v.position.distanceTo(origin)<2);if(i){i.collected=true;i.v.visible=false;return {collected:true,message:'Recogido: '+i.name}}if(lab.equip(origin,actor))return {collected:true,message:'Aethercaster equipado · DISPARAR para probar pulsos',weapon:true};const a=npcs.find(a=>a.v.position.distanceTo(origin)<2.5);if(a){a.wait=3;return {collected:false,message:a.kind==='guard'?'Guardia: Explora la fortaleza.':a.kind==='fox'?'El zorro se mantiene alerta.':'Viajero: Hay objetos junto a las murallas.'}}return null}

 function afterStep(){for(const a of npcs){const p=a.body.translation();a.v.position.set(p.x,p.y-a.offset,p.z);a.shadow?.update(p.x,p.z,Math.max(0,p.y-a.offset));}}
 function damageFromPulse(handle){const a=npcs.find(n=>n.collider.handle===handle);if(a&&a.hp>0){react(a,new T.Vector3(a.v.position.x,a.v.position.y,a.v.position.z+1),10)}}
 return {metrics,beforeStep,afterStep,strike,interact,contextAction,lab,damageFromPulse,updateGraphics:camera=>{vegetation.update(camera);for(const a of npcs){a.v.visible=a.v.position.distanceToSquared(camera)<(quality.npcRange+12)**2;if(a.shadow)a.shadow.mesh.visible=a.v.visible&&a.hp>0}},snapshot:()=>({metrics,physicsLab:lab.snapshot(),npcs:npcs.map(a=>({kind:a.kind,position:a.v.position.toArray(),distance:a.distance,routeIndex:a.index,state:a.state,hp:a.hp,hitCount:a.hitCount,hitTime:a.hitTime,headingDot:a.headingDot,rotation:a.v.rotation.y}))})};
}
