/* Arreglos de jugabilidad (8-dic-2026), tras las capturas del APK en teléfono:
   1. Los coches no tenían colisión con el jugador ni con la gente: se atravesaban.
   2. Al morir en Matanzas se reaparecía en (22,22) a altura 0, una coordenada del mapa viejo
      que en la ciudad real cae dentro de una manzana: el jugador quedaba atrapado.
   3. Rescate: si el cuerpo queda dentro de un sólido más de 1 s, se le saca a la calle libre más cercana. */

/* 1. caja orientada de cada vehículo (ancho ext.w, largo ext.d, alto ext.h) */
function vehEmpuja(o,r,y){let hit=false;
 for(const v of vehs){if(v===o||v===P.veh&&o===P)continue;const ex=v.it&&v.it.ext;if(!ex)continue;
  const vy=v.y||0,alto=ex.h||1.7;if(y!=null&&(y>vy+alto-.15||y<vy-1.6))continue;
  const dx=o.x-v.x,dz=o.z-v.z,hw=(ex.w||2)/2,hd=(ex.d||4)/2;if(dx*dx+dz*dz>(hw+hd+r)*(hw+hd+r))continue;
  const c=Math.cos(v.yaw||0),s=Math.sin(v.yaw||0),lx=dx*c-dz*s,lz=dx*s+dz*c;
  const qx=Math.max(-hw,Math.min(hw,lx)),qz=Math.max(-hd,Math.min(hd,lz));let ox=lx-qx,oz=lz-qz,d2=ox*ox+oz*oz;
  if(d2>=r*r)continue;hit=true;let nx,nz;
  if(d2>1e-8){const d=Math.sqrt(d2),k=(r-d)/d;nx=lx+ox*k;nz=lz+oz*k}
  else{const px=hw-Math.abs(lx),pz=hd-Math.abs(lz);if(px<pz){nx=(lx<0?-1:1)*(hw+r);nz=lz}else{nx=lx;nz=(lz<0?-1:1)*(hd+r)}}
  o.x=v.x+nx*c+nz*s;o.z=v.z-nx*s+nz*c}
 return hit}
{const f=pushOut;pushOut=function(o,r,y,permitePortal=true){let hit=f(o,r,y,permitePortal);
 /* permitePortal=false lo usan el propio movimiento de vehículos y la salida del coche: ahí no */
 if(permitePortal!==false&&vehs.length)try{if(vehEmpuja(o,r,y))hit=true}catch(e){LOGE(e)}return hit}}

/* busca la calle libre más cercana a (x,z) en Matanzas */
function puntoLibreCerca(x,z,rmax){for(let r=0;r<=(rmax||80);r+=1.5)for(let k=0,n=Math.max(1,Math.round(r*2));k<n;k++){const a=k/n*6.2832,xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;
  if(freeSpot(xx,zz,Math.max(.6,P.r||.5))&&!solidAt(xx,terrenoY(xx,zz)+1,zz))return[xx,zz]}return null}

/* 2. reaparición segura cerca de donde se cayó */
{const f=die;die=function(...a){const mr=typeof mrActivo==='function'&&mrActivo(),px=P.x,pz=P.z,r=f(...a);
 if(mr&&G.open&&G.state==='play'&&P.hp>0){try{const p=puntoLibreCerca(px,pz,90)||puntoLibreCerca(0,0,90);if(p){P.x=p[0];P.z=p[1];P.y=terrenoY(p[0],p[1])+.05;P.vx=P.vz=P.vy=0}}catch(e){LOGE(e)}}
 return r}}

/* 3. rescate si el jugador queda dentro de una pared o un edificio */
{let tR=0,dentro=0;const f=updEvents;updEvents=function(dt){f(dt);tR-=dt;if(tR>0)return;tR=.35;
 if(G.state!=='play'||G.paused||P.veh||P.fly||P.hp<=0||!(typeof mrActivo==='function'&&mrActivo())){dentro=0;return}
 if(solidAt(P.x,P.y+1.1,P.z)&&solidAt(P.x,P.y+.5,P.z)){if(++dentro>=3){dentro=0;const p=puntoLibreCerca(P.x,P.z,60);
   if(p){P.x=p[0];P.z=p[1];P.y=terrenoY(p[0],p[1])+.05;P.vx=P.vz=P.vy=0;toast('Te saqué a la calle: estabas atrapado dentro de un edificio',2500)}}}else dentro=0}}
