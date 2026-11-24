import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {readGLB,audit} from './audit.mjs';
import './style.css';
const $=id=>document.getElementById(id),view=$('viewport'),status=$('status');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x252b36);
const camera=new THREE.PerspectiveCamera(43,1,.01,2000);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;view.prepend(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer),env=new RoomEnvironment();scene.environment=pmrem.fromScene(env,.04).texture;env.dispose();pmrem.dispose();
const hemi=new THREE.HemisphereLight(0xdde9ff,0x62554a,1.1),key=new THREE.DirectionalLight(0xffe9cf,3);key.position.set(4,7,4);key.castShadow=true;scene.add(hemi,key,key.target);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0x4c5361,roughness:.88}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;camera.position.set(3,2,4);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);const draco=new DRACOLoader();draco.setDecoderPath('./draco/');loader.setDRACOLoader(draco);
let root=null,mixer=null,clips=[],helpers=[],boundsHelper=null,epoch=0,frame=0,start=null,last=null,box=null;
function dispose(obj){const geom=new Set(),mats=new Set(),tex=new Set(),skeletons=new Set();obj.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)skeletons.add(o.skeleton);if(o.geometry)geom.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){mats.add(m);for(const x of Object.values(m))if(x?.isTexture)tex.add(x)}});geom.forEach(x=>x.dispose());mats.forEach(x=>x.dispose());tex.forEach(x=>x.dispose());skeletons.forEach(x=>x.dispose())}
function clear(){if(mixer){mixer.stopAllAction();if(root)mixer.uncacheRoot(root);mixer=null;}for(const h of helpers){scene.remove(h);dispose(h)}helpers=[];if(boundsHelper){scene.remove(boundsHelper);dispose(boundsHelper);boundsHelper=null}if(root){scene.remove(root);dispose(root);root=null}box=null;clips=[];$('clips').replaceChildren(new Option('Sin animaciones',''));$('clips').disabled=true;}
function quality(){const q=$('quality').value;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='high'?2:q==='mobile'?1.35:1));renderer.shadowMap.enabled=q!=='low';key.shadow.mapSize.set(q==='high'?2048:1024,q==='high'?2048:1024);if(key.shadow.map){key.shadow.map.dispose();key.shadow.map=null}resize()}
function resize(){const w=view.clientWidth,h=view.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}
new ResizeObserver(resize).observe(view);quality();$('quality').onchange=quality;
function fit(){if(!box)return;const c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3()),d=Math.max(s.x,s.y,s.z,.1);controls.target.copy(c);camera.position.copy(c).add(new THREE.Vector3(1,.65,1.3).multiplyScalar(d*1.15));camera.near=Math.max(.001,d/1000);camera.far=Math.max(100,d*80);camera.updateProjectionMatrix();controls.update();floor.position.y=box.min.y-Math.max(.003,d*.001);floor.scale.setScalar(d*.025);key.position.copy(c).add(new THREE.Vector3(2,4,3).multiplyScalar(d));key.target.position.copy(c);const k=key.shadow.camera;k.left=k.bottom=-d*1.5;k.right=k.top=d*1.5;k.near=.01;k.far=d*15;k.updateProjectionMatrix()}
function toggles(){for(const h of helpers)h.visible=$('bones').checked;if(boundsHelper)boundsHelper.visible=$('collider').checked;root?.traverse(o=>{if(o.isMesh)for(const m of (Array.isArray(o.material)?o.material:[o.material]))m.wireframe=$('wire').checked})}
for(const id of ['bones','collider','wire'])$(id).onchange=toggles;$('reset').onclick=fit;
$('clips').onchange=()=>{mixer?.stopAllAction();const i=Number($('clips').value);if(mixer&&clips[i])mixer.clipAction(clips[i]).reset().play()};
function stats(a,bytes){const vals={'Vértices':a.vertices,'Triángulos':a.triangles,'Primitivas':a.primitives,'Materiales':a.materials,'Texturas':a.textures,'Mapas normales':a.maps.normal,'Materiales alpha':a.maps.alpha,'Huesos':a.joints,'Animaciones':a.animations,'Tamaño MiB':(bytes/1048576).toFixed(2)};$('stats').replaceChildren();for(const [k,v] of Object.entries(vals)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=typeof v==='number'?v.toLocaleString('es'):v;$('stats').append(dt,dd)}$('warnings').textContent=a.warnings.join(' · ')}
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const ticket=++epoch;status.textContent='Inspeccionando '+f.name;try{if(f.size>100*1024*1024)throw Error('Límite de inspección: 100 MiB');const data=await f.arrayBuffer(),a=audit(readGLB(data).json,f.size);if(a.errors.length)throw Error(a.errors.join('; '));const gltf=await loader.parseAsync(data,'');if(ticket!==epoch){dispose(gltf.scene);return}clear();root=gltf.scene;root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(root);root.updateMatrixWorld(true);box=new THREE.Box3().setFromObject(root,true);if(box.isEmpty())throw Error('Modelo sin geometría visible');const hasSkin=root.getObjectsByProperty('isSkinnedMesh',true).length;if(hasSkin){const h=new THREE.SkeletonHelper(root);scene.add(h);helpers.push(h)}boundsHelper=new THREE.Box3Helper(box,0x78e8a8);scene.add(boundsHelper);clips=gltf.animations||[];if(clips.length){mixer=new THREE.AnimationMixer(root);$('clips').replaceChildren(...clips.map((x,i)=>new Option(x.name||'Clip '+i,i)));$('clips').disabled=false;mixer.clipAction(clips[0]).play()}fit();toggles();stats(a,f.size);$('empty').style.display='none';status.textContent=f.name+' · importado';}catch(err){if(ticket===epoch)status.textContent='Error: '+err.message}};
renderer.setAnimationLoop(t=>{if(start===null)start=t;const dt=last===null?0:Math.min((t-last)/1000,.1);last=t;mixer?.update(Math.max(dt,0));controls.update();renderer.render(scene,camera);if(++frame&&t-start>=1000){$('fps').textContent=Math.round(frame*1000/(t-start))+' FPS';frame=0;start=t}});

/* Test-only instrumentation, enabled explicitly in the URL. No effect on normal UI. */
if(new URLSearchParams(location.search).get('qa')==='1'){
 window.__assetQA={
  snapshot(){
   const materials=new Set(), skinned=[];let meshes=0;
   root?.traverse(o=>{if(o.isMesh){meshes++;for(const m of(Array.isArray(o.material)?o.material:[o.material]))materials.add(m)}if(o.isSkinnedMesh)skinned.push(o)});
   renderer.render(scene,camera);const gl=renderer.getContext(),sample=new Uint8Array(32*32*4);gl.readPixels(Math.max(0,Math.floor(gl.drawingBufferWidth/2)-16),Math.max(0,Math.floor(gl.drawingBufferHeight/2)-16),32,32,gl.RGBA,gl.UNSIGNED_BYTE,sample);
   const colors=new Set();for(let i=0;i<sample.length;i+=4)colors.add(sample[i]+','+sample[i+1]+','+sample[i+2]);
   const ms=[...materials];return {gpuMemory:{geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures},meshes,skinned:skinned.length,joints:skinned.reduce((n,o)=>n+o.skeleton.bones.length,0),clips:clips.map(x=>x.name),maps:ms.filter(m=>m.map).length,normals:ms.filter(m=>m.normalMap).length,roughness:ms.filter(m=>m.roughnessMap||m.metalnessMap).length,alpha:ms.filter(m=>m.alphaTest>0||m.transparent).length,alphaTextured:ms.filter(m=>(m.alphaTest>0||m.transparent)&&(m.map||m.alphaMap)).length,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,colors:colors.size,glError:gl.getError(),camera:camera.position.toArray(),target:controls.target.toArray(),pixelRatio:renderer.getPixelRatio(),shadow:renderer.shadowMap.enabled,bonesVisible:helpers.some(h=>h.visible),boundsVisible:!!boundsHelper?.visible,wire:ms.some(m=>m.wireframe)};
  },
  deformation(){
   if(!mixer||!clips.length)return 0;
   const objects=[];root.traverse(o=>{if(o.isSkinnedMesh)objects.push(o)});
   const capture=()=>{root.updateMatrixWorld(true);const out=[];for(const o of objects){o.skeleton.update();const p=o.geometry.attributes.position,step=Math.max(1,Math.floor(p.count/512));for(let i=0;i<p.count;i+=step){const v=new THREE.Vector3().fromBufferAttribute(p,i);o.applyBoneTransform(i,v);out.push(...v.toArray())}}return out};
   mixer.setTime(0);const a=capture();mixer.setTime(Math.min(.42,clips[Number($('clips').value)||0].duration*.35));const b=capture();return a.reduce((n,x,i)=>Math.max(n,Math.abs(x-b[i])),0);
  }
 };
}
