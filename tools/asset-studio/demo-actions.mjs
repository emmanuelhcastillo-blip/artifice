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
