import * as T from 'three';
const countTriangles=g=>(g.index?.count??g.attributes.position.count)/3;
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
export function createVegetation(scene,full,far,{budget=180000,near=14,range=45}={}){
 full.updateMatrixWorld(true);far.updateMatrixWorld(true);const box=new T.Box3().setFromObject(full,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 const normalize=new T.Matrix4().makeScale(1/size.y,1/size.y,1/size.y).multiply(new T.Matrix4().makeTranslation(-center.x,-box.min.y,-center.z));
 const points=[[-11,2,1.4],[11,2,1.6],[-23,-5,1.7],[23,-6,1.7],[-10,-24,1.3],[10,-24,1.5]].map(([x,z,h],i)=>({x,z,h,angle:i*1.3}));
 const random=rng(17431);
 for(let i=0;i<84;i++){const x=(random()<.5?-1:1)*(10+random()*24),z=-36+random()*48;if(z<-9&&z>-30&&Math.abs(x)<24)continue;if(points.some(p=>Math.hypot(p.x-x,p.z-z)<2.1))continue;points.push({x,z,h:.65+random()*.95,angle:random()*Math.PI*2});}
 function level(root,shadow){
  const batches=[];let triangles=0;
  root.traverse(o=>{if(!o.isMesh)return;const m=new T.InstancedMesh(o.geometry,o.material,points.length);m.count=0;m.castShadow=shadow;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);batches.push({m,base:normalize.clone().multiply(o.matrixWorld)});triangles+=countTriangles(o.geometry)});
  if(!batches.length||!triangles)throw Error('Missing vegetation geometry');
  return {batches,triangles};
 }
 const hi=level(full,true),lo=level(far,false);
 if(lo.triangles>=hi.triangles)throw Error('LOD has no triangle reduction');
 const metrics={available:points.length,fullTriangles:hi.triangles,lodTriangles:lo.triangles,near:0,far:0,visible:0,submittedTriangles:0,budget,instancedBatches:hi.batches.length+lo.batches.length};
 const matrix=new T.Matrix4(),transform=new T.Matrix4(),pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3(),up=new T.Vector3(0,1,0),last=new T.Vector3(Infinity,0,0);
 function fill(level,list){for(const {m,base} of level.batches){m.count=list.length;m.visible=list.length>0;for(let i=0;i<list.length;i++){const p=list[i];pos.set(p.x,0,p.z);rot.setFromAxisAngle(up,p.angle);scale.setScalar(p.h);transform.compose(pos,rot,scale);matrix.multiplyMatrices(transform,base);m.setMatrixAt(i,matrix)}m.instanceMatrix.needsUpdate=true;if(list.length){m.computeBoundingBox();m.computeBoundingSphere()}}}
 function update(camera){if(last.distanceToSquared(camera)<.8)return;last.copy(camera);const sorted=points.map(p=>({p,d:Math.hypot(camera.x-p.x,camera.z-p.z)})).filter(x=>x.d<=range).sort((a,b)=>a.d-b.d);const close=[],distant=[];let used=0;
  for(const {p,d} of sorted){if(d<near&&used+hi.triangles<=budget*.48){close.push(p);used+=hi.triangles}else if(used+lo.triangles<=budget){distant.push(p);used+=lo.triangles}}
  fill(hi,close);fill(lo,distant);Object.assign(metrics,{near:close.length,far:distant.length,visible:close.length+distant.length,submittedTriangles:used});
 }
 return {metrics,update};
}
