import * as T from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createVegetation} from './vegetation.mjs';
const loader=new GLTFLoader();
const rootDir='./world-assets/';
export async function createWorld({scene,physics,human,renderer}){
 const [fort,barrels,crate,tree,fox,civil,sky,lod]=await Promise.all([
 loader.loadAsync(rootDir+'fort/fort.gltf'),loader.loadAsync(rootDir+'barrels/fort.gltf'),loader.loadAsync(rootDir+'crate/fort.gltf'),loader.loadAsync(rootDir+'tree/fort.gltf'),
 loader.loadAsync(rootDir+'Fox.glb'),loader.loadAsync(rootDir+'CesiumMan.glb'),new RGBELoader().loadAsync(rootDir+'sky.hdr'),loader.loadAsync(rootDir+'tree/lod.glb')]);
 sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky;
 const pm=new T.PMREMGenerator(renderer);const old=scene.environment;scene.environment=pm.fromEquirectangular(sky).texture;pm.dispose();old?.dispose();scene.environmentIntensity=.85;scene.backgroundIntensity=.8;
 const metrics={architecturePieces:0,staticColliders:0,props:0,npcs:0,species:0,triangles:0,materials:0,textures:0,sky:true};
 const mats=new Set(),tex=new Set(),npcs=[];
 function track(o){o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;metrics.triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;for(const a of Array.isArray(m.material)?m.material:[m.material]){mats.add(a);for(const t of Object.values(a))if(t?.isTexture)tex.add(t)}});}
 function piece(name,x,z,angle=0){
  const original=fort.scene.getObjectByName('modular_fort_01_'+name);if(!original)throw Error('Missing modular piece '+name);
  const v=original.clone(true);v.position.set(x,0,z);v.rotation.set(0,angle,0);scene.add(v);v.updateMatrixWorld(true);track(v);v.traverse(m=>{if(m.isMesh){physics.fixedMesh(m,{maxTriangles:60000});metrics.staticColliders++}});metrics.architecturePieces++;
 }
 const q=Math.PI/2;
 // Original asset is a kit; compose its authored modules into a coherent courtyard.
 piece('wall_thin_gate_01',-3.705,-12,q);
 piece('wall_thin_straight_01',-18.525,-12,q);piece('wall_thin_straight_01',3.705,-12,q);
 piece('wall_thin_straight_01',-18.525,-26,0);piece('wall_thin_straight_01',15.975,-26,0);
 piece('wall_thin_straight_01',-18.525,-27,q);piece('wall_thin_straight_01',-3.705,-27,q);piece('wall_thin_straight_04',11.115,-27,q);
 piece('tower_round',-18,-13,0);piece('tower_round',18,-13,0);
 function prop(model,x,z,h,angle=0,collision=true){
  const v=model.scene.clone(true);v.rotation.y=angle;v.updateMatrixWorld(true);let b=new T.Box3().setFromObject(v,true),s=b.getSize(new T.Vector3());v.scale.multiplyScalar(h/Math.max(.01,s.y));v.updateMatrixWorld(true);b.setFromObject(v,true);let c=b.getCenter(new T.Vector3());v.position.add(new T.Vector3(x-c.x,-b.min.y,z-c.z));scene.add(v);v.updateMatrixWorld(true);b.setFromObject(v,true);s=b.getSize(new T.Vector3());c=b.getCenter(new T.Vector3());track(v);
  if(collision){const width=Math.min(s.x/2,h*.5),depth=Math.min(s.z/2,h*.5);physics.world.createCollider(RAPIER.ColliderDesc.cuboid(Math.max(.07,width),Math.max(.1,h*.5),Math.max(.07,depth)).setTranslation(c.x,c.y,c.z));metrics.staticColliders++}metrics.props++;
 }
 for(const [x,z,a] of [[-6,-5,.2],[7,-7,1.2],[-8,-20,.5],[9,-22,2]])prop(barrels,x,z,1.35,a);
 for(const [x,z,a] of [[-5,-5,.8],[7,-9,.2],[-9,-21,1.5],[9,-23,.4]])prop(crate,x,z,.8,a);
 const vegetation=createVegetation(scene,tree.scene,lod.scene);vegetation.update(new T.Vector3(0,2,4));metrics.vegetation=vegetation.metrics;metrics.props+=6;
 function npc(model,x,z,h,route,kind,speed){
  const original=clone(model.scene);original.updateMatrixWorld(true);const b=new T.Box3().setFromObject(original,true),s=b.getSize(new T.Vector3());original.scale.multiplyScalar(h/Math.max(.01,s.y));original.updateMatrixWorld(true);b.setFromObject(original,true);original.position.y-=b.min.y;const v=new T.Group();v.add(original);v.position.set(x,.025,z);scene.add(v);track(v);
  const mix=new T.AnimationMixer(original),clip=model.animations.find(a=>/walk/i.test(a.name))||model.animations.find(a=>/run|survey/i.test(a.name))||model.animations[0];if(!clip)throw Error('Missing NPC animation '+kind);mix.clipAction(clip).play();
  const half=kind==='fox'?.12:.55,r=kind==='fox'?.18:.28,offset=half+r;
  const body=physics.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(x,offset+.025,z));const collider=physics.world.createCollider(RAPIER.ColliderDesc.capsule(half,r),body);const cc=physics.world.createCharacterController(.025);cc.enableSnapToGround(.12);
  npcs.push({v,mix,body,collider,cc,route,index:0,offset,speed,kind,distance:0});
 }
 npc(human,-3,-5,1.8,[[-3,-8],[-8,-8],[-8,-3],[-3,-3]],'guard',1.2);
 npc(human,4,-6,1.8,[[4,-9],[9,-9],[9,-3],[4,-3]],'guard',1.25);
 npc(civil,-4,-20,1.8,[[-4,-23],[3,-23],[3,-19],[-4,-19]],'civil',.9);
 npc(civil,4,-2,1.75,[[4,2],[8,2],[8,-3],[4,-3]],'civil',.85);
 npc(fox,-7,1,.65,[[-7,4],[-3,4],[-3,1],[-7,1]],'fox',1.1);
 npc(fox,6,-20,.65,[[6,-18],[2,-18],[2,-21],[6,-21]],'fox',1);
 metrics.npcs=npcs.length;metrics.actorTypes=3;metrics.materials=mats.size;metrics.textures=tex.size;
 function beforeStep(dt){for(const a of npcs){const p=a.body.translation(),t=a.route[a.index],dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz);if(d<.22){a.index=(a.index+1)%a.route.length;continue}const speed=Math.min(a.speed*dt,d);a.cc.computeColliderMovement(a.collider,{x:dx/d*speed,y:-.04,z:dz/d*speed});const m=a.cc.computedMovement();a.body.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});a.distance+=Math.hypot(m.x,m.z);a.v.rotation.y=Math.atan2(dx,dz)+Math.PI;a.mix.update(dt);}}
 function afterStep(){for(const a of npcs){const p=a.body.translation();a.v.position.set(p.x,p.y-a.offset,p.z);}}
 return {metrics,beforeStep,afterStep,updateGraphics:vegetation.update,snapshot:()=>({metrics,npcs:npcs.map(a=>({kind:a.kind,position:a.v.position.toArray(),distance:a.distance,routeIndex:a.index}))})};
}
