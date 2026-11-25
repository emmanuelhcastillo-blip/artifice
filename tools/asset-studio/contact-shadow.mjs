import * as T from 'three';
// Cheap non-shadow-map ground contact cue for mobile modes.
let geometry,material;
export function contactShadow(scene,radius=.38){
 if(!geometry){geometry=new T.PlaneGeometry(2,2);const n=64,buf=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot((x+.5)/n*2-1,(y+.5)/n*2-1);const i=(y*n+x)*4;buf[i]=buf[i+1]=buf[i+2]=0;buf[i+3]=Math.round(Math.max(0,1-r)**1.8*95)}const map=new T.DataTexture(buf,n,n);map.needsUpdate=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-2})}
 const mesh=new T.Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;mesh.position.y=.018;mesh.scale.setScalar(radius*2);mesh.renderOrder=1;scene.add(mesh);
 return {mesh,update(x,z,height=0){mesh.position.set(x,.018,z);mesh.visible=height<2;mesh.scale.setScalar(radius*2*(1+Math.min(1,Math.max(0,height))*.3))}};
}
