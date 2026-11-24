import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=id=>document.getElementById(id),scene=new T.Scene();scene.background=new T.Color(0x39454d);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;$('view').append(renderer.domElement);
const camera=new T.PerspectiveCamera(38,1,.03,100),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
const pm=new T.PMREMGenerator(renderer),env=new RoomEnvironment();scene.environment=pm.fromScene(env,.04).texture;env.dispose();pm.dispose();
const sun=new T.DirectionalLight(0xffead3,3);sun.position.set(-3,5,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:15});scene.add(sun,new T.HemisphereLight(0xd2e9ff,0x625346,1.2));const rim=new T.DirectionalLight(0xb9d5ff,2);rim.position.set(3,3,-4);scene.add(rim);
const floor=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({color:0x414b4e,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const loader=new GLTFLoader();let root,mixer,active,helper,helmet,head,ready=false,metrics={},materials=[],meshes=[],generation=0;
const pos=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();
function dispose(o){const g=new Set(),m=new Set(),tex=new Set(),sk=new Set();o.traverse(x=>{if(x.geometry)g.add(x.geometry);if(x.skeleton)sk.add(x.skeleton);for(const a of Array.isArray(x.material)?x.material:x.material?[x.material]:[]){m.add(a);for(const t of Object.values(a))if(t?.isTexture)tex.add(t)}});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());tex.forEach(x=>x.dispose());sk.forEach(x=>x.dispose())}
function clear(){ready=false;active=null;if(mixer){mixer.stopAllAction();if(root)mixer.uncacheRoot(root)}mixer=null;if(helper){scene.remove(helper);helper.dispose();helper=null}if(root){scene.remove(root);dispose(root)}root=head=helmet=null;materials=[];meshes=[]}
function frame(close=false){controls.target.set(.13,close?1.58:.9,0);camera.position.set(close?.65:1.9,close?1.65:1.55,close?1.05:3.25);controls.update()}
function boneName(x){return x.name.toLowerCase().replace(/[^a-z]/g,'')}
function setEquipment(){if(helmet)helmet.visible=$('equipment').checked}
function setRig(){if(helper)helper.visible=$('rig').checked}
function animation(i){if(!mixer)return;const clip=root.userData.clips[i];if(!clip)return;const a=mixer.clipAction(clip);if(active===a)return;if(active)active.fadeOut(.2);a.reset().fadeIn(.2).play();active=a;}
async function load(name){const epoch=++generation;clear();$('status').textContent='Importando '+name+'…';try{
 const [a,e]=await Promise.all([loader.loadAsync('./character-assets/'+name+'.glb'),loader.loadAsync('./character-assets/DamagedHelmet.glb')]);if(epoch!==generation){dispose(a.scene);dispose(e.scene);return}
 root=new T.Group();root.add(a.scene);a.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(a.scene,true),height=b.getSize(new T.Vector3()).y;a.scene.scale.multiplyScalar(1.8/height);a.scene.updateMatrixWorld(true);b.setFromObject(a.scene,true);a.scene.position.y-=b.min.y;scene.add(root);root.updateMatrixWorld(true);
 const bones=new Set(),mats=new Set(),tex=new Set();let vertices=0,triangles=0,skinned=0,morphs=0;const names=[];
 a.scene.traverse(x=>{if(x.isBone)bones.add(x);if(!x.isMesh)return;meshes.push(x);names.push(x.name);x.castShadow=true;x.receiveShadow=true;vertices+=x.geometry.attributes.position.count;triangles+=(x.geometry.index?.count??x.geometry.attributes.position.count)/3;if(x.isSkinnedMesh){skinned++;x.skeleton.bones.forEach(b=>bones.add(b))}morphs+=x.morphTargetInfluences?.length??0;for(const m of Array.isArray(x.material)?x.material:[x.material]){mats.add(m);for(const t of Object.values(m))if(t?.isTexture)tex.add(t)}});
 head=[...bones].find(b=>/head$/.test(boneName(b)))||[...bones].find(b=>/head/.test(boneName(b)));if(!head)throw Error('No compatible head socket');
 // Keep source helmet geometry; normalize in world scale, then convert into joint space.
 const equip=e.scene;equip.updateMatrixWorld(true);const eb=new T.Box3().setFromObject(equip,true),ec=eb.getCenter(new T.Vector3()),es=eb.getSize(new T.Vector3());const holder=new T.Group();holder.add(equip);equip.position.sub(ec);holder.scale.setScalar(.26/Math.max(es.x,es.y,es.z));holder.position.copy(head.getWorldPosition(new T.Vector3())).add(new T.Vector3(0,.075,0));scene.add(holder);holder.updateMatrixWorld(true);head.attach(holder);helmet=holder;helmet.visible=false;helmet.traverse(x=>{if(x.isMesh)x.castShadow=true});
 root.userData.clips=a.animations;mixer=new T.AnimationMixer(a.scene);
 $('clip').replaceChildren(...a.animations.map((x,i)=>new Option(x.name||('Clip '+i),String(i))));if(a.animations.length)animation(0);
 materials=[...mats];$('material').replaceChildren(...materials.map((m,i)=>new Option(m.name||('Material '+(i+1)),String(i))));
 $('morphs').replaceChildren();for(const x of meshes){for(const [name,i] of Object.entries(x.morphTargetDictionary||{})){const l=document.createElement('label'),range=document.createElement('input');l.textContent=name;range.type='range';range.min='0';range.max='1';range.step='.01';range.value=x.morphTargetInfluences[i]||0;range.oninput=()=>{x.morphTargetInfluences[i]=Number(range.value)};l.append(range);$('morphs').append(l)}}
 helper=new T.SkeletonHelper(a.scene);helper.visible=false;scene.add(helper);metrics={name,vertices,triangles,bones:bones.size,skinned,meshes:meshes.length,materials:mats.size,textures:tex.size,morphs,animations:a.animations.length,head:head.name};
 $('stats').replaceChildren();for(const [k,n] of Object.entries(metrics)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=n;$('stats').append(dt,dd)}
 $('meshes').textContent=names.join(' · ');$('equipment').checked=false;$('rig').checked=false;$('tint').value='#ffffff';frame();ready=true;$('status').textContent='Malla y esqueleto activos';
 }catch(err){$('status').textContent=err.message;console.error(err)}}
 $('model').onchange=()=>load($('model').value);$('clip').onchange=()=>animation(Number($('clip').value));$('material').onchange=()=>{const m=materials[Number($('material').value)];if(m?.color)$('tint').value='#'+m.color.getHexString()};$('tint').oninput=()=>{const m=materials[Number($('material').value)];m?.color?.set($('tint').value)};$('equipment').onchange=setEquipment;$('rig').onchange=setRig;$('portrait').onclick=()=>frame(true);$('full').onclick=()=>frame(false);
 function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();let last=0;
 renderer.setAnimationLoop(t=>{mixer?.update(Math.min(.05,Math.max(0,(t-last)/1000)));last=t;controls.update();renderer.render(scene,camera)});
 if(new URLSearchParams(location.search).get('qa')==='1')window.__characterQA={snapshot:()=>({ready,metrics,draws:renderer.info.render.calls,glError:renderer.getContext().getError(),equipment:helmet?.visible,attached:helmet?.parent===head,headPosition:head?.getWorldPosition(pos).toArray(),helmetPosition:helmet?.getWorldPosition(new T.Vector3()).toArray(),localEquipment:helmet?.position.toArray(),color:materials[Number($('material').value)]?.color?.getHexString(),clip:active?.getClip().name,animationTime:active?.time})};
 load('Michelle');
