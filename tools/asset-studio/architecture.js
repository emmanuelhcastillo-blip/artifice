import * as T from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createPhysics} from './physics.mjs';
import './architecture.css';
const $=id=>document.getElementById(id);
const scene=new T.Scene();scene.background=new T.Color(0xb6c3c7);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.35,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;$('view').append(renderer.domElement);
const camera=new T.PerspectiveCamera(45,1,.1,400),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;camera.position.set(35,24,35);
const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pm.fromScene(room,.04).texture;room.dispose();pm.dispose();
const sun=new T.DirectionalLight(0xffe2bb,3.2);sun.position.set(-40,65,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-50,right:50,top:50,bottom:-50,near:1,far:150});scene.add(sun,new T.HemisphereLight(0xc8e3ff,0x544c3c,1.35));
let root,physics,box,ready=false,metrics={},checks=null;
const ray=new T.Raycaster(),v=new T.Vector3(),direction=new T.Vector3();
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
function fit(){if(!box)return;const c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3()),d=Math.max(s.x,s.y,s.z);controls.target.copy(c);camera.position.copy(c).add(new T.Vector3(.72,.47,.85).multiplyScalar(d));camera.far=d*12;camera.near=.05;camera.updateProjectionMatrix();controls.update();}
function check(){
 if(!ready)return null;
 const s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());let compared=0,maxError=0,misses=0;
 // Vertical sampling across actual architecture; compare Three ray hits to independent Rapier mesh geometry.
 for(let ix=0;ix<16;ix++)for(let iz=0;iz<16;iz++){
  v.set(box.min.x+s.x*(ix+.5)/16,box.max.y+3,box.min.z+s.z*(iz+.5)/16);direction.set(0,-1,0);ray.set(v,direction);ray.far=s.y+6;
  const visible=ray.intersectObject(root,true)[0];const hit=physics.world.castRay(new RAPIER.Ray({x:v.x,y:v.y,z:v.z},{x:0,y:-1,z:0}),ray.far,true);
  if(visible&&hit){compared++;maxError=Math.max(maxError,Math.abs(visible.distance-hit.timeOfImpact));}else if(visible||hit)misses++;
 }
 checks={compared,maxError,misses,samples:256};$('result').textContent=compared+' impactos comparados · error máximo '+maxError.toFixed(4)+' m · discrepancias '+misses;
 return checks;
}
$('fit').onclick=fit;$('collision').onclick=check;
async function start(){try{
 physics=await createPhysics();
 const gltf=await new GLTFLoader().loadAsync('./architecture-assets/fort.gltf');root=gltf.scene;scene.add(root);root.updateMatrixWorld(true);box=new T.Box3().setFromObject(root,true);
 const c=box.getCenter(new T.Vector3());root.position.x-=c.x;root.position.z-=c.z;root.position.y-=box.min.y;root.updateMatrixWorld(true);box.setFromObject(root,true);
 const mats=new Set(),textures=new Set();let meshes=0,triangles=0,colliders=0;
 root.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  for(const m of(Array.isArray(o.material)?o.material:[o.material])){mats.add(m);for(const x of Object.values(m))if(x?.isTexture)textures.add(x);m.side=T.DoubleSide;}
  physics.fixedMesh(o,{maxTriangles:60000});colliders++;
 });
 physics.tick(1/60);metrics={meshes,triangles,materials:mats.size,textures:textures.size,normalMaps:[...mats].filter(m=>m.normalMap).length,colliders};for(const [k,n] of Object.entries(metrics)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=n.toLocaleString();$('stats').append(dt,dd)}
 fit();ready=true;$('status').textContent='Modelo original · geometría física activa';check();
 }catch(e){$('status').textContent='ERROR: '+e.message;console.error(e)}}
renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)});
if(new URLSearchParams(location.search).get('qa')==='1')window.__architectureQA={snapshot:()=>({ready,metrics,checks,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,glError:renderer.getContext().getError()})};
start();
