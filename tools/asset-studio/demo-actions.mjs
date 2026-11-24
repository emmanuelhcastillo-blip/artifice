import * as T from 'three';
// Local skeletal poses for the demo. These are authored procedural clips,
// not motion capture. Use the idle clip's first sample as the neutral pose.
const aliases={pelvis:['Hips','pelvis'],spine:['Spine1','spine_02'],head:['Head','head'],leftArm:['LeftArm','upperarm_l'],rightArm:['RightArm','upperarm_r'],leftFore:['LeftForeArm','lowerarm_l'],rightFore:['RightForeArm','lowerarm_r'],leftThigh:['LeftUpLeg','thigh_l'],rightThigh:['RightUpLeg','thigh_r'],leftShin:['LeftLeg','calf_l'],rightShin:['RightLeg','calf_r'],leftFoot:['LeftFoot','foot_l'],rightFoot:['RightFoot','foot_r']};
const norm=n=>n.replace(/^mixamorig[:_]?/i,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
export function makeActionClips(root,idle){
 const bones=new Map();root.traverse(o=>{if(o.isBone)bones.set(norm(o.name),o)});
 function make(name,times,poses){const tracks=[];for(const [role,names] of Object.entries(aliases)){const b=names.map(n=>bones.get(norm(n))).find(Boolean);if(!b)continue;const base=b.quaternion.clone(),track=idle?.tracks.find(t=>t.name.endsWith('.quaternion')&&norm(t.name.slice(0,-11))===norm(b.name));if(track)base.fromArray(track.values,0);const values=[];for(const pose of poses){const e=pose[role]||[0,0,0];base.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(...e,'XYZ'))).normalize().toArray(values,values.length)}tracks.push(new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,values))}if(tracks.length<9)throw Error('Insufficient action bones');return new T.AnimationClip(name,times.at(-1),tracks)}
 const crouch={spine:[.18,0,0],leftThigh:[-.45,0,0],rightThigh:[-.45,0,0],leftShin:[.75,0,0],rightShin:[.75,0,0],leftArm:[-.28,0,.12],rightArm:[-.28,0,-.12]};
 const air={spine:[-.12,0,0],leftThigh:[-.7,0,0],rightThigh:[-.35,0,0],leftShin:[.9,0,0],rightShin:[.65,0,0],leftArm:[.35,0,.22],rightArm:[.35,0,-.22],leftFore:[.35,0,0],rightFore:[.35,0,0]};
 const fall={spine:[.05,0,0],leftThigh:[-.24,0,0],rightThigh:[-.24,0,0],leftShin:[.4,0,0],rightShin:[.4,0,0],leftArm:[.2,0,.35],rightArm:[.2,0,-.35]};
 return [make('jump',[0,.11,.34,.64,.94],[crouch,crouch,air,fall,crouch]),make('land',[0,.1,.26],[crouch,crouch,{}]),make('attack',[0,.15,.31,.48,.7],[{}, {spine:[0,-.25,0],rightArm:[-.45,.15,-.35],rightFore:[.9,0,0]}, {spine:[.08,.35,0],rightArm:[.65,0,-.7],rightFore:[.08,0,0],leftArm:[-.2,0,.25]}, {rightArm:[.3,0,-.35],rightFore:[.4,0,0]},{}])];
}
export function facingYaw(dx,dz,offset=0){return Math.atan2(dx,dz)+offset}
export function inStrikeRange(origin,forward,target,range=1.8){const dx=target.x-origin.x,dz=target.z-origin.z,d=Math.hypot(dx,dz);return d>.01&&d<=range&&(dx*forward.x+dz*forward.z)/d>=.35}

// Direction-aware two-bone arm solving; targets are in model-relative world space.
// Unlike raw Euler shoulder offsets, actual wrist position is the constraint.
export function makeCombatClips(root,idle){
 const all=new Map();root.traverse(b=>{if(b.isBone)all.set(norm(b.name),b)});
 const get=role=>aliases[role].map(n=>all.get(norm(n))).find(Boolean);
 const rig={};for(const k of Object.keys(aliases))rig[k]=get(k);
 const hands={left:all.get('lefthand')||all.get('handl'),right:all.get('righthand')||all.get('handr')};
 if(!hands.left||!hands.right||!rig.leftArm||!rig.rightArm||!rig.leftFore||!rig.rightFore)throw Error('Combat arm chains absent');
 const saved=new Map([...all.values()].map(b=>[b,b.quaternion.clone()]));const base=new Map(saved);
 for(const b of all.values()){const t=idle?.tracks.find(t=>t.name.endsWith('.quaternion')&&norm(t.name.slice(0,-11))===norm(b.name));if(t)base.set(b,new T.Quaternion().fromArray(t.values,0))}
 const restore=()=>{for(const [b,q] of base)b.quaternion.copy(q);root.updateWorldMatrix(true,true)};
 const worldpos=b=>b.getWorldPosition(new T.Vector3());
 function aim(b,child,target){const from=worldpos(child).sub(worldpos(b)).normalize(),to=target.clone().sub(worldpos(b)).normalize();const q=new T.Quaternion().setFromUnitVectors(from,to).multiply(b.getWorldQuaternion(new T.Quaternion()));const parent=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.copy(parent.invert().multiply(q)).normalize();root.updateWorldMatrix(true,true)}
 function solve(side,reach,height,lateral){const a=rig[side+'Arm'],b=rig[side+'Fore'],h=hands[side],s=worldpos(a),e=worldpos(b),w=worldpos(h);const l1=s.distanceTo(e),l2=e.distanceTo(w),L=l1+l2;
  const model=root.getWorldQuaternion(new T.Quaternion());const f=new T.Vector3(0,0,all.has('pelvis')?1:-1).applyQuaternion(model),up=new T.Vector3(0,1,0).applyQuaternion(model),right=new T.Vector3(side==='right'?1:-1,0,0).applyQuaternion(model);
  const target=s.clone().addScaledVector(f,L*reach).addScaledVector(up,L*height).addScaledVector(right,L*lateral);
  const axis=target.clone().sub(s),d=Math.max(Math.abs(l1-l2)+.0001,Math.min(L*.97,axis.length()));axis.normalize();target.copy(s).addScaledVector(axis,d);
  const pole=right.clone().addScaledVector(up,-.65);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const along=(l1*l1-l2*l2+d*d)/(2*d),off=Math.sqrt(Math.max(0,l1*l1-along*along)),elbow=s.clone().addScaledVector(axis,along).addScaledVector(pole,off);
  aim(a,b,elbow);aim(b,h,target);
 }
 const plans=[
 ['attack','right',.58,[0,.13,.26,.38,.58],[ [.30,-.18,.21],[.12,-.16,.32],[.91,-.04,.02],[.55,-.09,.10],[.30,-.18,.21] ]],
 ['attack2','left',.52,[0,.10,.23,.34,.52],[ [.30,-.18,.21],[.15,-.12,.34],[.93,-.06,.03],[.52,-.1,.13],[.30,-.18,.21] ]],
 ['attack3','right',.76,[0,.19,.37,.50,.76],[ [.30,-.18,.21],[.09,-.22,.44],[.78,.15,-.21],[.53,.04,-.13],[.30,-.18,.21] ]]
 ];
 const clips=[];try{for(const [name,side,duration,times,targets] of plans){const selected=new Set(Object.values(rig).filter(Boolean));const values=new Map([...selected].map(b=>[b,[]]));for(let i=0;i<times.length;i++){restore();if(i>0&&i<times.length-1){const sign=side==='right'?1:-1;rig.pelvis?.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(0,sign*(i===1?-.18:.24),0)));rig.spine?.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(i===1?-.08:.12,sign*(i===1?-.25:.42),0)));root.updateWorldMatrix(true,true)}solve(side,...targets[i]);solve(side==='right'?'left':'right',.33,-.12,.13);for(const b of selected)b.quaternion.toArray(values.get(b),values.get(b).length)}
 clips.push(new T.AnimationClip(name,duration,[...values].map(([b,v])=>new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,v))))}}
 finally{for(const [b,q] of saved)b.quaternion.copy(q);root.updateWorldMatrix(true,true)}
 return clips;
}
