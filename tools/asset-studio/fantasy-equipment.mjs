import * as T from 'three';
// Experimental fitted geometry. Shares authored skin weights/morphs, never moves or scales the underlying body.
const palette={steel:[73,84,94],bronze:[134,100,57],leather:[62,39,29]};
function surface(name,metalness,roughness){const rgb=palette[name],size=128,data=new Uint8Array(size*size*4);let seed=193;for(let i=0;i<size*size;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=(seed/4294967296-.5)*20,x=i%size,y=Math.floor(i/size);const brush=4*Math.sin(x*1.7+y*.11);for(let k=0;k<3;k++)data[4*i+k]=Math.max(0,Math.min(255,rgb[k]+noise+brush));data[4*i+3]=255}const map=new T.DataTexture(data,size,size);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;return new T.MeshStandardMaterial({map,metalness,roughness})}
export function createFantasyKit(root){
 const outfit=root.getObjectByName('male_casualsuit01');if(!outfit)throw Error('Missing fitted underlayer');const parts=[];outfit.traverse(o=>{if(o.isSkinnedMesh)parts.push(o)});if(!parts.length)throw Error('Missing skinned outfit');
 const steel=surface('steel',.82,.36),bronze=surface('bronze',.76,.45),leather=surface('leather',.08,.84);
 const pieces=[],regionNames=new Set();let triangles=0;
 const regions=[['Breastplate',(x,y,z)=>Math.abs(x)<.19&&y>1.02&&y<1.36,steel,.014],['Bracers',(x,y,z)=>Math.abs(x)>.34&&y>.98&&y<1.23,bronze,.011],['Greaves',(x,y,z)=>Math.abs(x)>.065&&Math.abs(x)<.25&&y>.13&&y<.44,steel,.012],['Waist guard',(x,y,z)=>Math.abs(x)<.22&&y>.84&&y<.99,bronze,.013]];
 for(const mesh of parts){const src=mesh.geometry,pos=src.attributes.position,normal=src.attributes.normal,idx=src.index;if(!idx||!normal)throw Error('Equipment topology missing');
 const offsets=new Float32Array(pos.count),indices=[[],[]];const mats=[steel,bronze];
 for(const [name,test,mat,offset] of regions){const selected=[];for(let i=0;i<idx.count;i+=3){const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);if([a,b,c].every(v=>test(pos.getX(v),pos.getY(v),pos.getZ(v))))selected.push(a,b,c)}if(selected.length<30)continue;
 regionNames.add(name);for(const v of selected){offsets[v]=Math.max(offsets[v],offset);indices[mats.indexOf(mat)].push(v)}triangles+=selected.length/3;
 }
 if(!indices.some(a=>a.length))continue;
 // One mesh per source primitive, two material groups. Share immutable skin/morph buffers.
 const geo=new T.BufferGeometry();for(const [name,a] of Object.entries(src.attributes))geo.setAttribute(name,name==='position'?a.clone():a);geo.morphAttributes={...src.morphAttributes};geo.morphTargetsRelative=src.morphTargetsRelative;const p=geo.attributes.position;
 for(let i=0;i<p.count;i++)if(offsets[i])p.setXYZ(i,p.getX(i)+normal.getX(i)*offsets[i],p.getY(i)+normal.getY(i)*offsets[i],p.getZ(i)+normal.getZ(i)*offsets[i]);
 geo.setIndex([...indices[0],...indices[1]]);let at=0;for(let i=0;i<indices.length;i++){if(indices[i].length)geo.addGroup(at,indices[i].length,i);at+=indices[i].length}geo.computeBoundingSphere();
 const armor=new T.SkinnedMesh(geo,mats);armor.name='Armor_fitted_shell';armor.bind(mesh.skeleton,mesh.bindMatrix.clone());armor.bindMode=mesh.bindMode;armor.position.copy(mesh.position);armor.quaternion.copy(mesh.quaternion);armor.scale.copy(mesh.scale);armor.morphTargetDictionary={...mesh.morphTargetDictionary};armor.morphTargetInfluences=mesh.morphTargetInfluences;armor.castShadow=true;armor.receiveShadow=true;armor.frustumCulled=false;mesh.parent.add(armor);pieces.push(armor);
 }
 if(regionNames.size<3)throw Error('Insufficient fitted armor regions');
 const hand=root.getObjectByName('hand_r'),finger=root.getObjectByName('middle_01_r');if(!hand?.isBone||!finger?.isBone)throw Error('Missing palm joints');root.updateMatrixWorld(true);
 const socket=new T.Group();socket.name='palm_weapon_r';const palm=hand.getWorldPosition(new T.Vector3()).lerp(finger.getWorldPosition(new T.Vector3()),.62);socket.position.copy(hand.worldToLocal(palm));hand.add(socket);
 // Stylized one-handed sword: faceted profile, distinct cutting edge, guard, grip and pommel.
 const sword=new T.Group();sword.name='Aetherblade';socket.add(sword);
 const bladePos=[],bladeIndices=[];const rings=[[.08,.027,.006],[.15,.035,.008],[.64,.025,.006],[.76,0,.001]];
 for(const [y,w,d] of rings)bladePos.push(-w,y,0,0,y,d,w,y,0,0,y,-d);
 for(let i=0;i<rings.length-1;i++)for(let k=0;k<4;k++){const a=4*i+k,b=4*i+(k+1)%4,c=a+4,d=b+4;bladeIndices.push(a,c,b,b,c,d)}
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute(bladePos,3));blade.setIndex(bladeIndices);blade.computeVertexNormals();const bladeMat=steel.clone();bladeMat.map=null;bladeMat.color.set(0xbac7d2);sword.add(new T.Mesh(blade,bladeMat));
 const add=(g,m,y)=>{const o=new T.Mesh(g,m);o.position.y=y;o.castShadow=true;sword.add(o);return o};
 const guard=add(new T.CapsuleGeometry(.014,.17,4,12),bronze,.065);guard.rotation.z=Math.PI/2;add(new T.CylinderGeometry(.016,.018,.12,12),leather,0);add(new T.IcosahedronGeometry(.027,1),bronze,-.075);
 sword.rotation.z=Math.PI/2;sword.visible=false;for(const o of pieces)o.visible=false;
 return {pieces,regionNames:[...regionNames],sword,socket,triangles,setArmor(v){for(const o of pieces)o.visible=v},setSword(v){sword.visible=v}};
}
export function disposeFantasyKit(kit){for(const o of [...kit.pieces,...kit.sword.children]){o.removeFromParent();o.geometry?.dispose()}kit.socket.removeFromParent()}
