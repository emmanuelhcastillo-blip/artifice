import * as T from 'three';
const V=()=>new T.Vector3();
const chain=['pelvis','spine_01','spine_02','spine_03','neck_01','head'];
const joints=['upperarm','lowerarm','hand','thigh','calf','foot'];
const maxAngles={head:32,neck_01:25,spine_01:28,spine_02:28,spine_03:28,clavicle:35,upperarm:95,lowerarm:125,hand:45,thigh:85,calf:125,foot:55,ball:35};
const rad=Math.PI/180;
function named(root,n){const b=root.getObjectByName(n);if(!b?.isBone)throw Error('Missing joint '+n);return b}
function wp(b){return b.getWorldPosition(V())}
function capture(root){const b=new Map();root.traverse(o=>{if(o.isBone)b.set(o,{q:o.quaternion.clone(),p:o.position.clone(),s:o.scale.clone()})});return b}
function restore(root,state){for(const [b,v] of state){b.quaternion.copy(v.q);b.position.copy(v.p);b.scale.copy(v.s)}root.updateMatrixWorld(true)}
export function validateRest(root,{maxBindError=.001}={}){
 root.updateMatrixWorld(true);const b=[...chain,...['l','r'].flatMap(s=>joints.map(n=>n+'_'+s))].map(n=>named(root,n));const h=wp(b[5]),p=wp(b[0]),n=wp(b[4]);
 if(h.y<=n.y||n.y<=p.y)throw Error('Rest skeleton: invalid head/neck alignment');
 let max=0,vertices=0,meshes=0;
 root.traverse(o=>{if(!o.isSkinnedMesh)return;meshes++;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const v=V().fromBufferAttribute(a,i);const actual=o.applyBoneTransform(i,v.clone());const d=v.distanceTo(actual);if(!Number.isFinite(d))throw Error('Nonfinite skin');max=Math.max(max,d);vertices++}});
 if(meshes<1||max>maxBindError)throw Error('Rest bind mismatch '+max);
 const lengths={};for(const s of ['l','r'])for(const [a,c] of [['upperarm','lowerarm'],['lowerarm','hand'],['thigh','calf'],['calf','foot']]){const d=wp(named(root,a+'_'+s)).distanceTo(wp(named(root,c+'_'+s)));if(d<.025||d>.8)throw Error('Invalid limb segment '+a);lengths[a+'_'+s]=d}
 return {meshes,vertices,maxBindError:max,lengths,headHeight:h.y,neckHeight:n.y};
}
export function inspectClip(root,clip,{samples=17,maxEdgeRatio=2.8,maxShrink=.25}={}){
 const state=capture(root),mixer=new T.AnimationMixer(root),fail=new Set(),restEdges=[];let worstAngle=0,worstStretch=1,smallestStretch=1;
 root.updateMatrixWorld(true);
 const head=named(root,'head'),neck=named(root,'neck_01'),pelvis=named(root,'pelvis'),shoulders=['l','r'].map(s=>named(root,'upperarm_'+s));
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&o.geometry.index)meshes.push(o)});
 for(const mesh of meshes){const idx=mesh.geometry.index;const step=Math.max(3,Math.floor(idx.count/1800/3)*3);for(let i=0;i+2<idx.count;i+=step){const a=idx.getX(i),b=idx.getX(i+1);const dist=mesh.getVertexPosition(a,V()).distanceTo(mesh.getVertexPosition(b,V()));if(dist>.002)restEdges.push({mesh,a,b,dist})}}
 const action=mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
 try{for(let i=0;i<samples;i++){mixer.setTime(clip.duration*i/(samples-1)*.99999);root.updateMatrixWorld(true);
  const h=wp(head),n=wp(neck),p=wp(pelvis),s=shoulders.map(wp);if(h.y<n.y-.01||h.y<Math.max(...s.map(v=>v.y))+.055||h.y<p.y+.3)fail.add('head/neck collapse');
  for(const [b,base] of state){const key=b.name.replace(/_[lr]$/,'');const limit=maxAngles[b.name]??maxAngles[key]??(key.match(/^(thumb|index|middle|ring|pinky)/)?105:45);const angle=base.q.angleTo(b.quaternion)/rad;worstAngle=Math.max(worstAngle,angle);if(!Number.isFinite(angle)||angle>limit)fail.add('joint range '+b.name);if(b.position.distanceTo(base.p)>.003||b.scale.distanceTo(base.s)>.003)fail.add('bone translation/scale '+b.name)}
  for(const e of restEdges){const ratio=e.mesh.getVertexPosition(e.a,V()).distanceTo(e.mesh.getVertexPosition(e.b,V()))/e.dist;worstStretch=Math.max(worstStretch,ratio);smallestStretch=Math.min(smallestStretch,ratio);if(!Number.isFinite(ratio)||ratio>maxEdgeRatio||ratio<maxShrink)fail.add('skin strain '+e.mesh.name)}
 }}finally{mixer.stopAllAction();mixer.uncacheRoot(root);restore(root,state)}
 return {name:clip.name,pass:fail.size===0,reasons:[...fail],samples,worstAngle,worstStretch,smallestStretch,sampledEdges:restEdges.length};
}
// Native bounded breathing, no cross-rig retarget or artificial root motion.
export function makeStudioIdle(root){const times=[0,1.5,3,4.5,6],tracks=[];for(const [name,axis,amp] of [['spine_02','x',.012],['spine_03','x',.009],['neck_01','z',.009],['head','y',.022],['clavicle_l','z',.008],['clavicle_r','z',-.008]]){const b=named(root,name),v=[];for(const t of times){const e=new T.Euler();e[axis]=amp*Math.sin(t*Math.PI/3);b.quaternion.clone().multiply(new T.Quaternion().setFromEuler(e)).normalize().toArray(v,v.length)}tracks.push(new T.QuaternionKeyframeTrack(name+'.quaternion',times,v))}return new T.AnimationClip('studioIdle',6,tracks)}
