import * as T from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createPhysics} from './physics.mjs';
import './play.css';
import {makeActionClips,inStrikeRange} from './demo-actions.mjs';
import {loadTerrainMaterial,applyTerrainWeights} from './terrain-material.mjs';
import {fresh,paint} from './scene-data.mjs';
import {createWorld} from './world.mjs';
import {loadSavedScene} from './saved-world.mjs';
import {readProfile,applyProfile,retargetLocomotion} from './creator-profile.mjs';
const customMode=new URLSearchParams(location.search).get('custom')==='1';let customProfile=null,customApplied=null;
const savedMode=new URLSearchParams(location.search).get('saved')==='1';
let savedLayer=null,spawn={x:0,y:.86,z:0};
const worldMode=new URLSearchParams(location.search).get('world')==='1';
const $=id=>document.getElementById(id),state=$('state'),status=$('status');
const scene=new T.Scene();scene.background=new T.Color(0x9faeb5);scene.fog=new T.Fog(0x9faeb5,30,90);
const camera=new T.PerspectiveCamera(50,1,.05,120),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;$('game').append(renderer.domElement);
const pm=new T.PMREMGenerator(renderer),env=new RoomEnvironment();scene.environment=pm.fromScene(env,.04).texture;env.dispose();pm.dispose();
const sun=new T.DirectionalLight(0xffe5c3,3);sun.position.set(-7,12,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:40});scene.add(sun,new T.HemisphereLight(0xcce4ff,0x535a43,1.4));
const loader=new GLTFLoader(),keys=new Set(),stick={x:0,y:0},target=new T.Vector3(),look=new T.Vector3(),motion=new T.Vector3(),dir=new T.Vector3();
let worldLayer=null,attackTime=0,hitDone=false,landTime=0,attackQueued=false,interactQueued=false,inventory=0,attacks=0,lastHit=null,groundTextures=0,groundLayer=null,noticeTime=0;let yaw=worldMode?0:.25,pitch=.32,run=false,jump=false,ready=false,grounded=false,vertical=0,actor,mixer,active,actions={},physics,body,collider,cc,props=[],time=0,frames=0,last=null,debt=0,steps=0,inputSteps=0;
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
function animation(name){const a=actions[name]||actions.idle;if(!a||a===active)return;if(active)active.fadeOut(.16);a.reset().fadeIn(.09).play();active=a;}
function visual(gltf,scale=1){const g=gltf.scene;g.scale.setScalar(scale);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});g.updateMatrixWorld(true);return g}
function fitHeight(g,h){const b=new T.Box3().setFromObject(g,true),s=b.getSize(new T.Vector3());g.scale.multiplyScalar(h/Math.max(s.y,.01));g.updateMatrixWorld(true);const c=new T.Box3().setFromObject(g,true);g.position.y-=c.min.y;g.updateMatrixWorld(true)}
function spawnProp(gltf,x,z,height){const v=visual({scene:gltf.scene.clone(true)});fitHeight(v,height);const box=new T.Box3().setFromObject(v,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());v.position.x+=x-center.x;v.position.z+=z-center.z;scene.add(v);
 const c=physics.world.createCollider(RAPIER.ColliderDesc.cuboid(Math.max(.1,size.x/2),Math.max(.1,size.y/2),Math.max(.1,size.z/2)).setTranslation(x,size.y/2,z));props.push({visual:v,collider:c});}
async function start(){
 try{physics=await createPhysics();if(!savedMode){physics.floor();const grass=await new T.TextureLoader().loadAsync('./lab-assets/grass.jpg');grass.colorSpace=T.SRGBColorSpace;grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(36,36);grass.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());const floor=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({map:grass,roughness:1}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);groundTextures=1;if(worldMode){const data=fresh();for(let z=-31;z<=30;z+=2)paint(data,0,z,3.8,1,.85);for(let x=-16;x<=16;x+=3)for(let z=-24;z<=-16;z+=3)paint(data,x,z,3.5,2,.65);const geometry=new T.PlaneGeometry(64,64,64,64);geometry.rotateX(-Math.PI/2);applyTerrainWeights(geometry,data);const material=await loadTerrainMaterial(renderer);groundLayer=new T.Mesh(geometry,material);groundLayer.position.y=.012;groundLayer.receiveShadow=true;scene.add(groundLayer);groundTextures=10;}}
 const [human,lantern,helmet]=await Promise.all([loader.loadAsync('./lab-assets/Soldier.glb'),loader.loadAsync('./lab-assets/Lantern.glb'),loader.loadAsync('./lab-assets/DamagedHelmet.glb')]);
 let chosen=human,clips=human.animations;if(customMode){chosen=await loader.loadAsync('./creator-assets/dressed-human.glb');clips=retargetLocomotion(human.scene,chosen.scene,human.animations);customProfile=readProfile();customApplied=applyProfile(chosen.scene,customProfile)}
 const g=visual(chosen);fitHeight(g,1.8);actor=new T.Group();actor.add(g);scene.add(actor);mixer=new T.AnimationMixer(g);
 for(const clip of clips){const n=clip.name.toLowerCase();if(/idle|walk|run/.test(n))actions[n.match(/idle|walk|run/)[0]]=mixer.clipAction(clip);}
 if(!actions.idle||!actions.walk||!actions.run)throw Error('The fixture must contain Idle, Walk and Run clips: '+human.animations.map(a=>a.name));
 for(const clip of makeActionClips(g,actions.idle.getClip())){const a=mixer.clipAction(clip);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;actions[clip.name]=a;}
 animation('idle');
 if(savedMode){savedLayer=await loadSavedScene(scene,physics,renderer);spawn=savedLayer.spawn;}else if(worldMode){worldLayer=await createWorld({scene,physics,human,renderer,lantern,helmet});$('status').textContent='Fortaleza · mundo vivo';}
 else for(const [x,z] of [[-3,-3],[3,-4],[0,-6]])spawnProp(lantern,x,z,1.25);if(!worldMode&&!savedMode)spawnProp(helmet,1.2,-2,.75);
 body=physics.world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(spawn.x,spawn.y,spawn.z));collider=physics.world.createCollider(RAPIER.ColliderDesc.capsule(.55,.3),body);cc=physics.world.createCharacterController(.025);cc.enableSnapToGround(.16);cc.enableAutostep(.24,.15,true);
 actor.position.set(spawn.x,spawn.y-.85,spawn.z);camera.position.set(spawn.x+2,spawn.y+1.7,spawn.z+4);ready=true;status.textContent=savedMode?'ESCENA EDITADA · colisiones activas':worldMode?'FORTALEZA · mundo experimental':'Modelo texturizado · física activa';
 }catch(e){status.textContent='ERROR: '+e.message;console.error(e)}
}
function reset(){if(!ready)return;body.setTranslation(spawn,true);body.setNextKinematicTranslation(spawn);vertical=0;actor.position.set(spawn.x,spawn.y-.85,spawn.z);}
$('reset').onclick=reset;addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space'&&!e.repeat){jump=true;e.preventDefault()}if(e.code==='KeyF'&&!e.repeat)attackQueued=true;if(e.code==='KeyE'&&!e.repeat)interactQueued=true});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();stick.x=stick.y=0;run=false;jump=false});
const pad=$('stick');let pid=null;function padMove(e){const r=pad.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.36),dy=(e.clientY-r.top-r.height/2)/(r.height*.36),l=Math.max(1,Math.hypot(dx,dy));stick.x=dx/l;stick.y=-dy/l;$('thumb').style.transform='translate('+stick.x*34+'px,'+(-stick.y*34)+'px)'}
pad.onpointerdown=e=>{if(pid!==null)return;pid=e.pointerId;pad.setPointerCapture(pid);padMove(e)};pad.onpointermove=e=>{if(e.pointerId===pid)padMove(e)};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===pid){pid=null;stick.x=stick.y=0;$('thumb').style.transform=''}};
$('run').onpointerdown=e=>{run=true;e.currentTarget.setPointerCapture(e.pointerId)};$('run').onpointerup=$('run').onpointercancel=$('run').onlostpointercapture=()=>run=false;$('jump').onpointerdown=()=>jump=true;$('attack').onpointerdown=()=>attackQueued=true;$('interact').onpointerdown=()=>interactQueued=true;function notify(s){$('notice').textContent=s;noticeTime=3}
let lookId=null,lx=0,ly=0;const canvas=renderer.domElement;canvas.onpointerdown=e=>{if(lookId!==null)return;lookId=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(lookId)};canvas.onpointermove=e=>{if(e.pointerId!==lookId)return;yaw-=(e.clientX-lx)*.008;pitch=T.MathUtils.clamp(pitch+(e.clientY-ly)*.005,.10,1.0);lx=e.clientX;ly=e.clientY};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===lookId)lookId=null};
function fixed(dt){
 let x=stick.x+(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),z=stick.y+(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),mag=Math.min(1,Math.hypot(x,z));
 const n=Math.max(1,Math.hypot(x,z));x/=n;z/=n;const fast=run||keys.has('ShiftLeft')||keys.has('ShiftRight'),speed=fast?4.8:2.0;
 motion.set((x*Math.cos(yaw)-z*Math.sin(yaw))*speed,0,(-x*Math.sin(yaw)-z*Math.cos(yaw))*speed);
 const wasGrounded=grounded;if(jump&&grounded&&attackTime<=0){vertical=5.1;grounded=false;landTime=0;animation('jump')}jump=false;if(attackQueued&&grounded&&attackTime<=0){attackTime=.7;hitDone=false;attacks++;animation('attack')}attackQueued=false;vertical=Math.max(-20,vertical-9.81*dt);
 cc.computeColliderMovement(collider,{x:motion.x*dt,y:vertical*dt,z:motion.z*dt});const m=cc.computedMovement(),p=body.translation();body.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});worldLayer?.beforeStep(dt,actor.position);physics.world.step();worldLayer?.afterStep();grounded=cc.computedGrounded();if(grounded&&vertical<0)vertical=0;if(grounded&&!wasGrounded){landTime=.26;animation('land')}const t=body.translation();actor.position.set(t.x,t.y-.85,t.z);
 if(mag>.05){inputSteps++;const desired=Math.atan2(motion.x,motion.z)+Math.PI;let delta=Math.atan2(Math.sin(desired-actor.rotation.y),Math.cos(desired-actor.rotation.y));actor.rotation.y+=delta*Math.min(1,dt*13)}if(attackTime>0){attackTime=Math.max(0,attackTime-dt);animation('attack');if(!hitDone&&attackTime<=.39){hitDone=true;const forward={x:-Math.sin(actor.rotation.y),z:-Math.cos(actor.rotation.y)};lastHit=worldLayer?.strike(actor.position,forward)||null;notify(lastHit?'Impacto: '+lastHit.kind+' · '+lastHit.hp+' PV':'Golpe al aire')}}else if(!grounded)animation('jump');else if(landTime>0){landTime=Math.max(0,landTime-dt);animation('land')}else animation(mag>.05?(fast?'run':'walk'):'idle');if(interactQueued){const item=worldLayer?.interact(actor.position);if(item?.collected){inventory++;$('inventory').textContent='Objetos: '+inventory}notify(item?.message||'Acércate a un objeto o personaje');interactQueued=false}if(noticeTime>0&&(noticeTime-=dt)<=0)$('notice').textContent='';mixer.update(dt);steps++;
 state.textContent=(grounded?'SUELO':'AIRE')+' · '+(mag>.05?(fast?'CORRER':'CAMINAR'):'REPOSO');
}
renderer.setAnimationLoop(t=>{if(last===null)last=t;const dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(ready){debt=Math.min(debt+dt,5/60);while(debt>=1/60){fixed(1/60);debt-=1/60}target.copy(actor.position).add(new T.Vector3(0,1.25,0));dir.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));const ray=new RAPIER.Ray({x:target.x,y:target.y,z:target.z},{x:dir.x,y:dir.y,z:dir.z});const hit=physics.world.castRay(ray,4.2,true,undefined,undefined,collider,body);const distance=hit?Math.max(.45,hit.timeOfImpact-.2):4.2;look.copy(target).addScaledVector(dir,distance);camera.position.lerp(look,1-Math.exp(-dt*(hit?24:10)));camera.lookAt(target);worldLayer?.updateGraphics(camera.position)}renderer.render(scene,camera);frames++;time+=dt;if(time>=1){$('fps').textContent=Math.round(frames/time)+' FPS';frames=0;time=0}});
if(new URLSearchParams(location.search).get('qa')==='1')window.__playQA={snapshot:()=>({ready,steps,inputSteps,grounded,position:actor?.position.toArray(),camera:camera.position.toArray(),animation:active?.getClip().name,skinned:actor?.getObjectsByProperty('isSkinnedMesh',true).length,props:props.length,world:worldLayer?.snapshot(),saved:savedLayer,custom:customProfile,customApplied,groundTextures,inventory,attacks,lastHit,attackTime,landTime,triangles:renderer.info.render.triangles,draws:renderer.info.render.calls,glError:renderer.getContext().getError()})};
start();
