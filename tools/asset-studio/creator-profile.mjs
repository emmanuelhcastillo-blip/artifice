import * as T from 'three';
const APPEARANCE=new WeakMap();
export async function loadAppearanceAssets(root,base='./creator-assets/appearance/'){
 const response=await fetch(base+'manifest.json');if(!response.ok)throw Error('Catálogo de apariencia no disponible');const manifest=await response.json();
 if(!Array.isArray(manifest.hair)||manifest.hair.length<3||!Array.isArray(manifest.skins)||manifest.skins.length<3)throw Error('Catálogo incompleto');
 const valid=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]+$/.test(id);
 if(!manifest.hair.every(valid)||!manifest.skins.every(s=>valid(s.id)&&/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg)$/i.test(s.file)))throw Error('Catálogo inválido');
 const loader=new T.TextureLoader(),textures=new Map();
 await Promise.all(manifest.skins.map(async s=>{const t=await loader.loadAsync(base+s.file);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4;textures.set(s.id,t)}));
 APPEARANCE.set(root,{manifest,textures});return manifest;
}
export const PROFILE_KEY='artifice-creator-v1';
export const FEATURES={nose:'nose-scale-horiz',chin:'chin-width',mouth:'mouth-scale-horiz',face:'head-fat',torso:'torso-scale-horiz',noseDepth:'nose-scale-depth',noseHeight:'nose-scale-vert',chinHeight:'chin-height',upperLip:'mouth-upperlip-volume',lowerLip:'mouth-lowerlip-volume',cheek:['l-cheek-bones','r-cheek-bones'],jaw:'chin-bones',jawProjection:'chin-prognathism',jawDrop:'chin-jaw-drop',earSize:['l-ear-scale','r-ear-scale']};
const NEW_FIELDS=['noseDepth','noseHeight','chinHeight','upperLip','lowerLip','cheek','pointedEars','jaw','jawProjection','jawDrop','earSize'];
export const PRESETS={neutral:{},angular:{face:-.55,chin:.45,cheek:.55,chinHeight:.25,noseDepth:.25},soft:{face:.55,chin:-.35,cheek:-.35,upperLip:.35,lowerLip:.4},elfInspired:{face:-.45,chin:-.35,cheek:.45,pointedEars:1,noseDepth:-.25},broad:{face:.45,chin:.65,nose:.45,torso:.6,muscle:.65},orcInspired:{face:.40,chin:.65,jaw:.85,jawProjection:.65,jawDrop:.45,earSize:.45,pointedEars:.6,torso:.6,muscle:.75},dwarfInspired:{face:.6,chin:.6,jaw:.6,nose:.65,noseDepth:.35,earSize:-.25,torso:.75,muscle:.65}};
export function presetProfile(name,previous=freshProfile()){if(!Object.hasOwn(PRESETS,name))throw Error('Preset desconocido');const old=validateProfile(previous);return validateProfile({...freshProfile(),name:old.name,skin:old.skin,hair:old.hair,clothes:old.clothes,hairStyle:old.hairStyle,skinStyle:old.skinStyle,...PRESETS[name]})}
export const DEFAULT_COLORS={skin:'#ffffff',hair:'#ffffff',clothes:'#ffffff'};
export const freshProfile=()=>({version:1,name:'Aventurero',hairStyle:'short01',skinStyle:'young_caucasian_male',nose:0,chin:0,mouth:0,face:0,torso:0,muscle:0,...Object.fromEntries(NEW_FIELDS.map(k=>[k,0])),...DEFAULT_COLORS});
export function validateProfile(p){if(!p||p.version!==1)throw Error('Versión de perfil incompatible');const q=freshProfile();if(typeof p.name!=='string'||p.name.length>40||!p.name.trim())throw Error('Nombre inválido');q.name=p.name.trim();for(const k of ['hairStyle','skinStyle']){if(!Object.hasOwn(p,k))continue;if(typeof p[k]!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(p[k]))throw Error('Variante inválida: '+k);q[k]=p[k]}for(const k of [...Object.keys(FEATURES),'muscle','pointedEars']){const v=NEW_FIELDS.includes(k)&&!Object.hasOwn(p,k)?0:p[k];if(!Number.isFinite(v)||v<(['muscle','pointedEars'].includes(k)?0:-1)||v>1)throw Error('Rasgo inválido: '+k);q[k]=v}for(const k of Object.keys(DEFAULT_COLORS)){if(typeof p[k]!=='string'||!/^#[0-9a-f]{6}$/i.test(p[k]))throw Error('Color inválido: '+k);q[k]=p[k].toLowerCase()}return q}
export function profileWeights(p){p=validateProfile(p);const result={};for(const [k,names] of Object.entries(FEATURES)){for(const n of Array.isArray(names)?names:[names]){result[n+'-incr']=Math.max(0,p[k]);result[n+'-decr']=Math.max(0,-p[k])}}result['l-ear-shape-pointed']=p.pointedEars;result['r-ear-shape-pointed']=p.pointedEars;result['l-upperarm-muscle-incr']=p.muscle;result['r-upperarm-muscle-incr']=p.muscle;return result}
export function readProfile(){try{const s=localStorage.getItem(PROFILE_KEY);return s?validateProfile(JSON.parse(s)):freshProfile()}catch{return freshProfile()}}
export function saveProfile(p){localStorage.setItem(PROFILE_KEY,JSON.stringify(validateProfile(p)))}
export function applyProfile(root,p){p=validateProfile(p);const weights=profileWeights(p);let affected=0;const tintMaterials={skin:new Set(),hair:new Set(),clothes:new Set()};const appearance=APPEARANCE.get(root);const hairNames=appearance?.manifest.hair??['short01'];const chosenHair=hairNames.includes(p.hairStyle)?p.hairStyle:hairNames[0];const chosenSkin=appearance?.textures.get(p.skinStyle)??appearance?.textures.get(appearance.manifest.skins[0].id);const roles={Artifice_Anatomy_Base:'skin',male_casualsuit01:'clothes',...Object.fromEntries(hairNames.map(n=>[n,'hair']))};for(const n of hairNames){const ob=root.getObjectByName(n);if(ob)ob.visible=n===chosenHair}
 root.traverse(m=>{if(!m.isMesh)return;if(m.morphTargetInfluences){for(const [n,w] of Object.entries(weights)){const i=m.morphTargetDictionary?.[n];if(Number.isInteger(i))m.morphTargetInfluences[i]=w}affected++}
 let role=null;for(let o=m;o&&!role;o=o.parent)role=roles[o.name];if(role)for(const a of Array.isArray(m.material)?m.material:[m.material])if(a?.map&&a.color)tintMaterials[role].add(a)});
 for(const [role,materials] of Object.entries(tintMaterials))for(const m of materials){m.color.set(p[role]);if(role==='skin'&&chosenSkin&&m.map!==chosenSkin){m.map=chosenSkin;m.needsUpdate=true}if(role==='hair'){if(m.alphaTest!==.28||m.transparent||!m.alphaToCoverage){m.alphaTest=.28;m.alphaToCoverage=true;m.transparent=false;m.depthWrite=true;m.side=T.DoubleSide;m.roughness=.64;m.needsUpdate=true}}}return {affected,hairStyle:chosenHair,skinStyle:appearance?.textures.has(p.skinStyle)?p.skinStyle:appearance?.manifest.skins[0].id,materials:Object.fromEntries(Object.entries(tintMaterials).map(([k,v])=>[k,v.size]))}
}
const MAP={pelvis:'Hips',spine_01:'Spine',spine_02:'Spine1',spine_03:'Spine2',neck_01:'Neck',head:'Head',clavicle_l:'LeftShoulder',clavicle_r:'RightShoulder',upperarm_l:'LeftArm',upperarm_r:'RightArm',lowerarm_l:'LeftForeArm',lowerarm_r:'RightForeArm',hand_l:'LeftHand',hand_r:'RightHand',thigh_l:'LeftUpLeg',thigh_r:'RightUpLeg',calf_l:'LeftLeg',calf_r:'RightLeg',foot_l:'LeftFoot',foot_r:'RightFoot',ball_l:'LeftToeBase',ball_r:'RightToeBase'};
for(const [side,long] of [['l','Left'],['r','Right']])for(const [finger,source] of [['thumb','Thumb'],['index','Index'],['middle','Middle'],['ring','Ring'],['pinky','Pinky']])for(let i=1;i<=3;i++)MAP[finger+'_0'+i+'_'+side]=long+'Hand'+source+i;
const norm=n=>n.replace(/^mixamorig[:_]?/i,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
function bones(root){const a=new Map();root.traverse(o=>{if(o.isBone)a.set(o.name,o)});return a}
export function retargetLocomotion(source,target,clips){
 source.updateMatrixWorld(true);target.updateMatrixWorld(true);
 const sb=bones(source),tb=bones(target),byName=new Map([...sb].map(([n,b])=>[norm(n),b]));const output=[];
 for(const clip of clips){const mode=clip.name.toLowerCase().match(/idle|walk|run/)?.[0];if(!mode)continue;const tracks=[];
  for(const [name,srcName] of Object.entries(MAP)){const a=byName.get(norm(srcName)),b=tb.get(name);if(!a||!b)continue;const track=clip.tracks.find(t=>t.name.endsWith('.quaternion')&&norm(t.name.slice(0,-11))===norm(a.name));if(!track||track.getValueSize()!==4)continue;
   const aRest=a.quaternion.clone(),bRest=b.quaternion.clone(),A=a.getWorldQuaternion(new T.Quaternion()),B=b.getWorldQuaternion(new T.Quaternion());
   const c=B.clone().invert().multiply(A),ci=c.clone().invert(),inv=aRest.clone().invert(),values=new Float32Array(track.values.length),v=new T.Quaternion();
   for(let i=0;i<track.values.length;i+=4){v.fromArray(track.values,i);const delta=inv.clone().multiply(v);const q=bRest.clone().multiply(c).multiply(delta).multiply(ci).normalize();q.toArray(values,i)}
   tracks.push(new T.QuaternionKeyframeTrack(name+'.quaternion',track.times.slice(),values));
  }
  if(tracks.length<18)throw Error('Retarget insuficiente '+clip.name+': '+tracks.length);
  output.push(new T.AnimationClip(mode,clip.duration,tracks));
 }
 if(!['idle','walk','run'].every(n=>output.some(c=>c.name===n)))throw Error('Faltan clips de locomoción');
 return output;
}
