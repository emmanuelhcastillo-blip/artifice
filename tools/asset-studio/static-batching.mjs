import * as T from 'three';
// Group only identical, opaque, rigid, single-material mesh instances in small
// spatial cells. Preserve world-space transforms, original PBR maps and culling.
// Physics is generated from the original nodes before their render visibility changes.
export function batchStaticMeshes(scene,roots,{cellSize=16}={}){
 const buckets=new Map(),sources=new Set();let eligible=0;
 for(const root of roots){root.updateWorldMatrix(true,true);root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.visible||Array.isArray(o.material)||!o.material||o.material.transparent||o.geometry.morphAttributes?.position?.length||o.matrixWorld.determinant()<=0||sources.has(o))return;
  sources.add(o);const center=new T.Vector3();o.geometry.computeBoundingSphere();center.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
  const key=[o.geometry.uuid,o.material.uuid,o.castShadow?1:0,o.receiveShadow?1:0,Math.floor(center.x/cellSize),Math.floor(center.z/cellSize)].join(':');
  if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);eligible++;
 })}
 let batches=0,replaced=0;const instances=[];
 for(const meshes of buckets.values()){if(meshes.length<2)continue;const first=meshes[0],batch=new T.InstancedMesh(first.geometry,first.material,meshes.length);
  batch.name='ARTIFICE static batch';batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;batch.frustumCulled=true;
  for(let i=0;i<meshes.length;i++){batch.setMatrixAt(i,meshes[i].matrixWorld);meshes[i].visible=false}
  batch.instanceMatrix.needsUpdate=true;batch.computeBoundingBox();batch.computeBoundingSphere();scene.add(batch);instances.push(batch);batches++;replaced+=meshes.length;
 }
 return {instances,metrics:{eligible,batches,replaced,savedDraws:replaced-batches}};
}
