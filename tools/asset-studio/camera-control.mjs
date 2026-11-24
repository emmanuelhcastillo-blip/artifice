import {MathUtils,Vector3} from 'three';
export const PITCH_LIMIT=1.40;
export function applyLook(yaw,pitch,dx,dy,sensitivity=1,invert=false){return {yaw:Math.atan2(Math.sin(yaw-dx*.007*sensitivity),Math.cos(yaw-dx*.007*sensitivity)),pitch:MathUtils.clamp(pitch-dy*.006*sensitivity*(invert?-1:1),-PITCH_LIMIT,PITCH_LIMIT)}}
export function cameraForward(yaw,pitch,out=new Vector3()){return out.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)).normalize()}
