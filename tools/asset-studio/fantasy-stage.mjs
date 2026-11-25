import * as T from 'three';
import {createAethercaster} from './demo-prop.mjs';
export function makeFantasyStage(scene){
 const group=new T.Group();group.name='Aether sanctum';scene.add(group);
 const stone=new T.MeshStandardMaterial({color:0x222833,roughness:.9,metalness:.08}),trim=new T.MeshStandardMaterial({color:0x736044,roughness:.48,metalness:.65}),glow=new T.MeshBasicMaterial({color:0x55b9d5});
 const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;group.add(o);return o};
 const disk=add(new T.CylinderGeometry(1.14,1.27,.14,64),stone,0,-.07,0);disk.receiveShadow=true;
 for(const [r,y] of [[1.05,.008],[.82,.009]]){const ring=add(new T.TorusGeometry(r,.012,6,96),trim,0,y,0);ring.rotation.x=-Math.PI/2}
 const floor=add(new T.CircleGeometry(18,64),stone,0,-.145,0);floor.rotation.x=-Math.PI/2;
 // Dark stone colonnade, kept behind the turntable and outside normal orbit.
 for(let i=0;i<10;i++){const a=Math.PI*2*i/10,x=Math.cos(a)*4.1,z=Math.sin(a)*4.1;add(new T.CylinderGeometry(.23,.31,4.8,12),stone,x,2.25,z);for(const y of [.08,2.8,4.5])add(new T.CylinderGeometry(.35,.35,.15,12),trim,x,y,z)}
 for(let i=0;i<5;i++){const a=(i-2)*.55,x=Math.sin(a)*3.6,z=-Math.cos(a)*3.6;const arch=add(new T.TorusGeometry(.77,.10,8,24,Math.PI),stone,x,2.75,z);arch.rotation.y=-a}
 const portal=add(new T.TorusGeometry(1.1,.023,8,80),glow,0,2.25,-3.55);
 const aura=new T.Group();aura.name='Aether preview';group.add(aura);for(let i=0;i<3;i++){const mesh=new T.Mesh(new T.TorusGeometry(.62+i*.17,.007,5,64),glow);mesh.rotation.x=Math.PI/2;mesh.position.y=.1+i*.03;aura.add(mesh)}aura.visible=false;
 const update=t=>{if(aura.visible)aura.rotation.y=t*.4};
 return {group,aura,update};
}
export function attachArtifact(root){const hand=root.getObjectByName('hand_r');if(!hand?.isBone)throw Error('Missing right hand socket');const socket=new T.Group();socket.name='socket_weapon_r';hand.add(socket);const prop=createAethercaster();prop.scale.setScalar(.55);prop.rotation.set(Math.PI/2,0,0);socket.add(prop);socket.visible=false;return socket}
