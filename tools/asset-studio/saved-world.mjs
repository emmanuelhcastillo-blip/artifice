import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {validate,GRID,SIZE,sample} from './scene-data.mjs';
export async function loadSavedScene(scene,physics,renderer){
 const raw=localStorage.getItem('artifice-world-v1');if(!raw)throw Error('Guarda una escena primero en World Builder');
 const data=validate(JSON.parse(raw)),library=(await new GLTFLoader().loadAsync('./architecture-assets/fort.gltf')).scene;
 const material=new T.MeshStandardMaterial({roughness:1,color:0xa2a293});
 const tex=await new T.TextureLoader().loadAsync('./lab-assets/grass.jpg');tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(16,16);tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());material.map=tex;
 const geometry=new T.PlaneGeometry(SIZE,SIZE,GRID-1,GRID-1);geometry.rotateX(-Math.PI/2);const pos=geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,data.terrain[i]);pos.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();const terrain=new T.Mesh(geometry,material);terrain.receiveShadow=true;scene.add(terrain);physics.fixedMesh(terrain);
 let colliders=1,triangles=geometry.index.count/3;for(const a of data.objects){const source=library.getObjectByName('modular_fort_01_'+a.kind);if(!source)throw Error('Missing saved module '+a.kind);const v=source.clone(true);v.position.set(a.x,a.y,a.z);v.rotation.set(0,a.angle,0);scene.add(v);v.updateMatrixWorld(true);v.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;physics.fixedMesh(m,{maxTriangles:60000});colliders++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3}})}
 // Pick a start location away from placed objects, on the sculpted surface.
 const candidates=[[0,0],[0,5],[5,0],[-5,0],[0,-5],[10,10],[-10,10],[15,15],[-15,-15],[25,25],[-25,-25]];
 const p=candidates.find(([x,z])=>data.objects.every(o=>Math.hypot(o.x-x,o.z-z)>8));if(!p)throw Error('No clear spawn in saved scene');
 const spawn={x:p[0],y:sample(data,...p)+.90,z:p[1]};
 return {spawn,objects:data.objects.length,colliders,triangles,terrainVertices:pos.count,terrainHeight:sample(data,...p)};
}
