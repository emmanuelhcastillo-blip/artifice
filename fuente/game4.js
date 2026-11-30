/* ===== ARTÍFICE · parte 4: mundos, demolición, portales, construcción, armas especiales ===== */
const WORLDS=[
 {n:'Tierra',sky:[.16,.5,.9],hz:[.72,.88,.98],fog:[.84,.93,.98],gnd:[1,1,1],g:1,tc:[0x7a5230,0x3fa04a,0x58bf5a],
  en:[['rata',1,0],['zombi',3,0],['paloma',2,1],['arana',2,2],['esqueleto',2,3],['slime',1.5,4],['robot',1.5,6],['perro',1,3]],boss:'dragon'},
 {n:'Tierra Espejo',sky:[.04,.02,.16],hz:[.55,.12,.6],fog:[.3,.08,.38],gnd:[.55,.45,.9],g:.8,bcol:[0x2a1a5a,0x5a1a7a,0x0f5a7a,0x7a1a5a,0x1a3a8a,0x3a1a4a],shape:'spire',deco:'neon',tc:[0x3a2a6a,0xff3aa8,0x3affd8],
  en:[['fantasma',3,0],['murcielago',2,0],['vampiro',2,2],['alien',2,3],['robot',1.5,4],['medusa',1.5,5]],boss:'demonio'},
 {n:'Marte Óxido',sky:[.42,.18,.1],hz:[.95,.6,.4],fog:[.9,.55,.4],gnd:[1.7,.85,.55],g:.55,bcol:[0xc8764a,0xd89a5a,0xa8583a,0xe0b080,0x9a4a30],shape:'step',deco:'cactus',tc:[0x8a5a36,0x6a9a3a,0x8ab84a],
  en:[['escorpion',3,0],['momia',2,0],['serpiente',2,1],['camello',1,2],['alien',2,3],['cocodrilo',1.5,5]],boss:'trex'},
 {n:'Mundo de Hielo',sky:[.4,.65,.95],hz:[.88,.95,1],fog:[.88,.95,1],gnd:[1.3,1.5,1.8],g:.9,bcol:[0xbfe3f5,0x9fd0f0,0xdff4ff,0x7ab8e0,0xeaf6ff],shape:'step',deco:'ice',tc:[0x6a5a4a,0xd8f0ff,0xffffff],
  en:[['pinguino',2,0],['lobo',3,0],['yeti',2,2],['oso',1.5,3],['zorro',1.5,1]],boss:'yeti'},
 {n:'Infierno Volcánico',sky:[.12,.01,.01],hz:[.85,.25,.05],fog:[.35,.08,.03],gnd:[.55,.3,.28],g:1.1,bcol:[0x2a2020,0x4a1a14,0x3a2a2a,0x5a2a1a],shape:'spire',deco:'lava',tc:[0x2a1a1a,0x5a1a0a,0xff6a1a],
  en:[['demonio',2,2],['esqueleto',3,0],['murcielago',2,0],['zombi',2,0],['dragon',1,5]],boss:'dragon'},
 {n:'Mundo Caramelo',sky:[.95,.55,.85],hz:[1,.85,.95],fog:[1,.82,.93],gnd:[1.5,1.1,1.4],g:.7,bcol:[0xf06aa8,0xf5d23a,0x6ad8f0,0xb08af0,0xf4a8c8,0x8af0b0],shape:'box',deco:'candy',tc:[0xc88a50,0xf06aa8,0x6ad8f0],
  en:[['slime',3,0],['peluche',2,0],['conejo',2,0],['mariposa',2,1],['payaso',2,2],['unicornio',1,3]],boss:'ogro'},
 {n:'Selva Jurásica',sky:[.25,.6,.5],hz:[.7,.9,.7],fog:[.7,.88,.72],gnd:[.8,1.1,.7],g:1,bcol:[0x6a8a5a,0x8a7a5a,0x5a7a6a],shape:'step',deco:'jungle',tc:[0x5a3a1a,0x2a8a3a,0x4ab04a],
  en:[['dinosaurio',3,0],['rana',2,0],['serpiente',2,1],['triceratops',1.5,3],['cocodrilo',1,2]],boss:'trex'}];
let WORLD=WORLDS[0];G.world=0;
const DEAD=new Map(),HPM=new Map(),blocks=[],holes=[],mines=[],PORT=[null,null],PCOL=[0x2f9bff,0xff8a1f];
let SENS=1;try{SENS=parseFloat(localStorage.getItem('art_sens'))||1}catch(e){LOGE(e)}
/* ---- atmósfera y estrellas ---- */
const DAYLEN=960;
function dayLabel(){const h=G.hour===undefined?8:G.hour,hh=Math.floor(h),mm=Math.floor((h-hh)*60),k=G.day===undefined?1:G.day;return (k>.6?'DÍA':k<.2?'NOCHE':(h<12?'AMANECER':'ATARDECER'))+' '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+(G.open&&G.zoneN?' · '+G.zoneN:'')}
function atmos(){const alt=P.veh?P.veh.y:P.y,sp=G.inSpace?1:clamp((alt-45)/250,0,1),W=WORLD,sp2=sp*sp;G.space=sp;
 const ph=(((G.time||0)/DAYLEN+.28)%1)*PI*2,sn=Math.sin(ph),k=clamp(sn*2.4+.35,0,1),dusk=clamp(1-Math.abs(sn)*3.5,0,1);G.day=k;G.hour=(6+ph/(PI*2)*24)%24;G.stars=Math.max(sp,(1-k)>.35?(1-k):0);
 const NT=[.015,.025,.08],NH=[.05,.07,.16],NF=[.04,.05,.12],DH=[.98,.5,.28];
 SUN[0]=Math.cos(ph)*.8;SUN[1]=.16+.7*Math.abs(sn);SUN[2]=.35;{const l=Math.hypot(SUN[0],SUN[1],SUN[2]);SUN[0]/=l;SUN[1]/=l;SUN[2]/=l}
 for(let c=0;c<3;c++){const top=lerp(NT[c],W.sky[c],k);let hz=lerp(NH[c],W.hz[c],k);hz=lerp(hz,DH[c],dusk*.55);let fg=lerp(NF[c],W.fog[c],k);fg=lerp(fg,hz,dusk*.35);
  SKY.top[c]=lerp(top,.005,sp2);SKY.hz[c]=lerp(hz,.01,sp2);FOGC[c]=lerp(fg,.01,sp)}}
function drawStars(){if(G.stars<.3)return;const n=110;setU(2,0,1,1,1,1,0);gl.uniformMatrix4fv(U.uM,false,Id);
 for(let i=0;i<n;i++){const a=i*2.399,b=Math.acos(1-(i+.5)/n*1.6),r=320,x=cam.x+Math.cos(a)*Math.sin(b)*r,y=cam.y+Math.cos(b)*r*.8+80,z=cam.z+Math.sin(a)*Math.sin(b)*r,s=1.8+(i%5)*.6;trs(Mt,x,y,z,0,0,s,s,s);gl.uniformMatrix4fv(U.uM,false,Mt);const c=.6+(i%3)*.2;setU(2,0,Math.min(1,(G.stars-.3)*3),c,c,1,0);unitBox.draw()}}
/* ---- ciudad por mundo ---- */
function rubble(PG,r,x,z,w,d,col){pb(PG,x,.16,z,w,.15,d,0x6a6a6a);for(let n=0;n<7;n++){const s=.7+r()*1.8;pb(PG,x+(r()-.5)*w*.8,.2,z+(r()-.5)*d*.8,s,.3+r()*1.1,s*(.6+r()*.8),shade(col,.45+r()*.5))}}
function decor(PG,bx,r,cx,cz){const k=WORLD.deco;if(!k)return;
 for(let n=0;n<3;n++){const side=r()<.5,x=side?cx+(r()<.5?-15.8:15.8):cx+(r()-.5)*28,z=side?cz+(r()-.5)*28:cz+(r()<.5?-15.8:15.8),q=r();
  if(k==='neon'){const c=[0xff3aa8,0x3affd8,0xffe03a,0x7a5aff][(q*4)|0];pb(PG,x,.16,z,.25,4+q*3,.25,0x222244);pb(PG,x,4.4+q*2,z,1.8,.3,.3,c);pb(PG,x,.2,z,1,.1,1,c)}
  else if(k==='cactus'){pb(PG,x,.16,z,.7,2.6+q,.7,0x3a8a4a);pb(PG,x+.6,1.4,z,.9,.3,.3,0x3a8a4a);pb(PG,x+.9,1.6,z,.3,1,.3,0x3a8a4a);bx.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4,h:3})}
  else if(k==='ice'){pb(PG,x,.16,z,1.2,3+q*3,1.2,0xbfe8ff);pb(PG,x,.16+3+q*3,z,.6,1.4,.6,0xeaf8ff);bx.push({x0:x-.6,x1:x+.6,z0:z-.6,z1:z+.6,h:4})}
  else if(k==='lava'){pb(PG,x,.17,z,3,.04,3,0xff6a1a);pb(PG,x,.18,z,1.8,.04,1.8,0xffd24a);pb(PG,x+1,.16,z,.6,2+q*2,.6,0x2a1a1a)}
  else if(k==='candy'){pb(PG,x,.16,z,.3,3,.3,WH);pb(PG,x,1,z,.32,.5,.32,RED);pb(PG,x,2,z,.32,.5,.32,RED);pb(PG,x+.3,3.1,z,.8,.3,.3,RED);pb(PG,x,.2,z+1,1.4,.5,1.4,[0xf06aa8,0xf5d23a,0x6ad8f0][(q*3)|0])}
  else if(k==='jungle'){pb(PG,x,.16,z,.8,4+q*3,.8,0x5a3a1a);pb(PG,x,4.4+q*3,z,3.4,.8,3.4,0x2a8a3a);pb(PG,x,5.2+q*3,z,2,.8,2,0x4ab04a);bx.push({x0:x-.5,x1:x+.5,z0:z-.5,z1:z+.5,h:5})}}}
/* ---- demolición ---- */
function chunkOf(key){const p=key.split(',');return chunks.get(p[0]+','+p[1])}
function destroyBuilding(q){const c=chunkOf(q.key);if(!c)return;const p=q.key.split(','),ck=p[0]+','+p[1];let s=DEAD.get(ck);if(!s)DEAD.set(ck,s=new Set());s.add(+p[2]);
 disposeChunk(c);const nc=genChunk(c.i,c.j,true);nc.t=1;chunks.set(ck,nc);
 const hh=q.h-.45;for(let n=0;n<90;n++)emit(q.cx+(rnd()-.5)*q.w,.5+rnd()*hh,q.cz+(rnd()-.5)*q.d,(rnd()-.5)*9,rnd()*6,(rnd()-.5)*9,1.4+rnd(),.3+rnd()*.5,shade(q.col,.5+rnd()*.7),14);
 spawnDebris(q.cx,hh*.5,q.cz,q.w,hh,q.d,q.col,Math.min(70,20+(q.w*q.d*hh/80|0)),11);spawnDebris(q.cx,hh*.2,q.cz,q.w,hh*.4,q.d,0x7a7a7a,14,7);burst(q.cx,hh*.5,q.cz,40,9,1.4,.9,[0xbbbbbb,0x888888,0x555555],-1);sfx('boom');setTimeout(()=>sfx('boom'),160);G.shake=1;
 explode(q.cx,2,q.cz,Math.max(q.w,q.d)*.55,70,'player',true,0);G.score+=40;if(G.mis&&G.mis.type==='demoler')G.mis.k++;heatAdd(.7);toast('¡Edificio derribado! +40',1800)}
function hurtBuildings(x,y,z,R,dmg){const ci=Math.round(x/BLK),cj=Math.round(z/BLK),kill=[],reg=new Set();
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=chunks.get((ci+a)+','+(cj+b));if(!c)continue;
  for(const q of c.boxes){if(q.bk===undefined||q.hp<=0)continue;const dx=Math.max(q.x0-x,0,x-q.x1),dz=Math.max(q.z0-z,0,z-q.z1),dy=Math.max(0-y,0,y-q.h),d=Math.hypot(dx,dy,dz);if(d>R)continue;
   const oh=q.hp;q.hp-=dmg*(1-d/(R+.01)*.6);HPM.set(q.key,q.hp);if(q.hp>0&&Math.floor((1-q.hp/q.mhp)*6)>Math.floor((1-oh/q.mhp)*6)){reg.add(c);spawnDebris(clamp(x,q.x0,q.x1),clamp(y,1,q.h),clamp(z,q.z0,q.z1),2.5,2.5,2.5,q.col,12,9);sfx('hit')}
   if(q.hp<=0)kill.push(q);else{burst(clamp(x,q.x0,q.x1),clamp(y,0,q.h),clamp(z,q.z0,q.z1),7,3,.9,.28,[0x999999,0xbbbbbb,0x666666],8);if(q.hp<q.mhp*.5&&rnd()<.5)emit(q.cx+(rnd()-.5)*q.w,q.h*(.5+rnd()*.5),q.cz+(rnd()-.5)*q.d,0,2,0,1.2,.5,0x444444,-1)}}}
 for(const c of reg){const k=c.i+','+c.j;if(chunks.get(k)!==c||kill.some(q=>chunkOf(q.key)===c))continue;disposeChunk(c);const nc=genChunk(c.i,c.j,true);nc.t=1;chunks.set(k,nc)}
 for(const q of kill)destroyBuilding(q);return kill.length}
const HEAVY=new Set(['tanque','excavadora','camion','camion_bomberos','autobus','tractor']);
/* ---- portales ---- */
function rayHitN(ox,oy,oz,dx,dy,dz,max){let best=max,bn=null,bb=null;if(dy<-1e-6){const t=-oy/dy;if(t>0&&t<best){best=t;bn=[0,1,0]}}
 const f=v=>1/(Math.abs(v)<1e-9?1e-9:v),ix=f(dx),iy=f(dy),iz=f(dz);
 const test=bs=>{for(const b of bs){const t=rayBox(ox,oy,oz,ix,iy,iz,b);if(t>=0&&t<best){best=t;bb=b}}};for(const c of chunks.values())test(c.boxes);test(dyn);
 if(bb){const px=ox+dx*best,py=oy+dy*best,pz=oz+dz*best,ds=[[Math.abs(px-bb.x0),[-1,0,0]],[Math.abs(px-bb.x1),[1,0,0]],[Math.abs(pz-bb.z0),[0,0,-1]],[Math.abs(pz-bb.z1),[0,0,1]],[Math.abs(py-bb.h),[0,1,0]]];ds.sort((a,b)=>a[0]-b[0]);bn=ds[0][1]}
 return{t:best,n:bn,box:bb}}
function clearPortals(){PORT[0]=PORT[1]=null;toast('Portales cerrados')}
function nextPortal(){return!PORT[0]?0:!PORT[1]?1:(P.pn=1-(P.pn||0))}
function portalShot(i){const f=fwdV(),h=rayHitN(cam.x,cam.y,cam.z,f[0],f[1],f[2],160),m=muzzleWorld();if(!h.n){toast('Apunta a una superficie');return}
 const n=h.n,px=cam.x+f[0]*h.t,py=cam.y+f[1]*h.t,pz=cam.z+f[2]*h.t,wall=Math.abs(n[1])<.5;let c,u,hu,hv;
 if(wall){const top=h.box?h.box.h:3;if(top<2.7){toast('Esa pared es muy baja');return}hu=.85;hv=1.15;c=[px+n[0]*.04,clamp(py,hv+.05,top-hv-.05),pz+n[2]*.04];u=[n[2],0,-n[0]]}
 else{if(n[1]<0)return;hu=1;hv=1;c=[px,py+.04,pz];u=[1,0,0]}
 const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],o=PORT[1-i];if(o&&Math.hypot(o.c[0]-c[0],o.c[1]-c[1],o.c[2]-c[2])<2.4){toast('Muy cerca del otro portal');return}
 PORT[i]={c,n,u,v,hu,hv,wall,born:TIME};tracers.push({a:m,b:[px,py,pz],t:.18,c:PCOL[i],w:.07});burst(px,py,pz,16,3,.5,.12,[PCOL[i],0xffffff],0);sfx('ready');
 if(PORT[0]&&PORT[1])toast('Portales abiertos: entra en uno y sales por el otro',2200)}
function portalOpen(x,y,z){if(!PORT[0]||!PORT[1])return false;for(const p of PORT){const rx=x-p.c[0],ry=y-p.c[1],rz=z-p.c[2],d=rx*p.n[0]+ry*p.n[1]+rz*p.n[2];if(d<-1.4||d>1.2)continue;
  const a=rx*p.u[0]+ry*p.u[1]+rz*p.u[2],b=rx*p.v[0]+ry*p.v[1]+rz*p.v[2];if(Math.abs(a)<p.hu-.05&&Math.abs(b)<p.hv+(p.wall?0:.3))return true}return false}
const xfv=(p,q,w)=>{const dn=w[0]*p.n[0]+w[1]*p.n[1]+w[2]*p.n[2],du=w[0]*p.u[0]+w[1]*p.u[1]+w[2]*p.u[2],dv=w[0]*p.v[0]+w[1]*p.v[1]+w[2]*p.v[2];
 return[-dn*q.n[0]-du*q.u[0]+dv*q.v[0],-dn*q.n[1]-du*q.u[1]+dv*q.v[1],-dn*q.n[2]-du*q.u[2]+dv*q.v[2]]};
/* devuelve {pos:[x,y,z],p,q} si el objeto con centro (x,y,z) cruzó un portal */
function portalCross(o,x,y,z){if(!PORT[0]||!PORT[1]){o._pd=null;return null}const nd=[0,0];let hit=null;
 for(let i=0;i<2;i++){const p=PORT[i],rx=x-p.c[0],ry=y-p.c[1],rz=z-p.c[2],d=rx*p.n[0]+ry*p.n[1]+rz*p.n[2];nd[i]=d;
  if(o._pd&&o._pd[i]>0&&d<=0&&d>-1.3){const a=rx*p.u[0]+ry*p.u[1]+rz*p.u[2],b=rx*p.v[0]+ry*p.v[1]+rz*p.v[2];
   if(Math.abs(a)<p.hu+.1&&Math.abs(b)<p.hv+.1){const q=PORT[1-i],off=q.wall?.8:1.15;hit={p,q,pos:[q.c[0]+q.n[0]*(off-d)-q.u[0]*a+q.v[0]*b,q.c[1]+q.n[1]*(off-d)-q.u[1]*a+q.v[1]*b,q.c[2]+q.n[2]*(off-d)-q.u[2]*a+q.v[2]*b]}}}}
 o._pd=hit?null:nd;return hit}
function floorHit(){const now=performance.now()/1000;if(now<(P._pcd||0)||P.vy>3)return null;for(let i=0;i<2;i++){const p=PORT[i];if(p.wall)continue;const rx=P.x-p.c[0],rz=P.z-p.c[2],ry=P.y-p.c[1];if(Math.abs(ry)>.4)continue;const a=rx*p.u[0]+rz*p.u[2],b=rx*p.v[0]+rz*p.v[2],inn=Math.abs(a)<p.hu-.1&&Math.abs(b)<p.hv-.1;if(P._sk===i){if(!inn&&Math.abs(ry)>.4||Math.hypot(rx,rz)>2.2)P._sk=-1;else continue}if(inn){const q=PORT[1-i],off=q.wall?.8:1.15;return{p,q,pos:[q.c[0]+q.n[0]*off-q.u[0]*a+q.v[0]*b,q.c[1]+q.n[1]*off-q.u[1]*a+q.v[1]*b,q.c[2]+q.n[2]*off-q.u[2]*a+q.v[2]*b]}}}return null}
function portalPlayer(){if(P.veh||!PORT[0]||!PORT[1])return;const h=portalCross(P,P.x,P.y+.9,P.z)||floorHit();if(!h)return;P._pcd=performance.now()/1000+.7;P._sk=PORT.indexOf(h.q);
 const f=fwdV(),f2=xfv(h.p,h.q,f);let v=xfv(h.p,h.q,[P.vx,P.vy,P.vz]);const s=v[0]*h.q.n[0]+v[1]*h.q.n[1]+v[2]*h.q.n[2],mn=h.q.wall?4:7;if(s<mn){v[0]+=h.q.n[0]*(mn-s);v[1]+=h.q.n[1]*(mn-s);v[2]+=h.q.n[2]*(mn-s)}
 P.x=h.pos[0];P.z=h.pos[2];P.y=Math.max(0,h.pos[1]-.9);P.vx=v[0];P.vz=v[2];P.vy=v[1];P.ground=false;P.yaw=Math.atan2(-f2[0],-f2[2]);P.pitch=clamp(Math.asin(clamp(f2[1],-1,1)),-1.4,1.4);
 burst(P.x,P.y+1,P.z,14,3,.5,.1,[PCOL[PORT.indexOf(h.q)],0xffffff],0);sfx('ready');G.shake=Math.max(G.shake,.15)}
function portalProj(p){if(!PORT[0]||!PORT[1])return;const h=portalCross(p,p.x,p.y,p.z);if(!h)return;const v=xfv(h.p,h.q,[p.vx,p.vy,p.vz]);p.x=h.pos[0];p.y=h.pos[1];p.z=h.pos[2];p.vx=v[0];p.vy=v[1];p.vz=v[2]}
function portalEnt(e){if(!PORT[0]||!PORT[1])return;const h=portalCross(e,e.x,e.y+e.h*.5,e.z);if(!h)return;const f=xfv(h.p,h.q,[-Math.sin(e.yaw),0,-Math.cos(e.yaw)]);e.x=h.pos[0];e.z=h.pos[2];e.y=Math.max(0,h.pos[1]-e.h*.5);e.yaw=Math.atan2(-f[0],-f[2]);burst(e.x,e.y+e.h*.5,e.z,8,2,.4,.1,[PCOL[PORT.indexOf(h.q)]],0)}
function drawPortals(){for(let i=0;i<2;i++){const p=PORT[i];if(!p)continue;const k=Math.min(1,(TIME-p.born)*4),W=p.hu*2*k,H=p.hv*2*k,lk=PORT[0]&&PORT[1];
  const put=(w,h,t,off,col,a)=>{Lm.fill(0);for(let j=0;j<3;j++){Lm[j]=p.u[j]*w;Lm[4+j]=p.v[j]*h;Lm[8+j]=p.n[j]*t;Lm[12+j]=p.c[j]+p.n[j]*off}Lm[15]=1;gl.uniformMatrix4fv(U.uM,false,Lm);const c=rgb(col);setU(2,0,a,c[0],c[1],c[2],0);unitBox.draw()};
  put(W+.32,H+.32,.05,.01,PCOL[i],1);const pul=.55+Math.sin(TIME*6+i*3)*.15;put(W,H,.07,.03,lk?PCOL[1-i]:0x101018,1);put(W*.8,H*.8,.08,.04,0x05060c,1);if(lk)put(W*.55,H*.55,.09,.05,PCOL[1-i],pul*.0+1);
  if(rnd()<.7){const a=rnd()*6.283,x=Math.cos(a)*p.hu,y=Math.sin(a)*p.hv;emit(p.c[0]+p.u[0]*x+p.v[0]*y,p.c[1]+p.u[1]*x+p.v[1]*y,p.c[2]+p.u[2]*x+p.v[2]*y,p.n[0]*.8,p.n[1]*.8+.3,p.n[2]*.8,.5,.09,PCOL[i],0)}}}
/* ---- construcción ---- */
const BSHAPES=[['Bloque',3,3,3],['Muro',6,3,.9],['Suelo',6,.6,6],['Columna',1.5,9,1.5],['Escalón',3,1.5,3]];let bshape=0;const BC={};
function blockItem(w,h,d,col){const key=w+'|'+h+'|'+d+'|'+col;if(BC[key])return BC[key];const it={id:'bloque',name:'Bloque',sn:'Bloque',kind:'struct',heal:0,parts:[Pt('body',[0,0,0],[Bx(0,h/2,0,w,h,d,col),Bx(0,h-.07,0,w+.04,.14,d+.04,shade(col,1.2)),Bx(0,.07,0,w+.04,.14,d+.04,shade(col,.7))])],st:{hp:250,spd:0,dmg:0,fly:0},gun:null,traits:[],size:1};finish(it);ensureMeshes(it);return BC[key]=it}
function cycleShape(){bshape=(bshape+1)%BSHAPES.length;toast('Forma: '+BSHAPES[bshape][0],1500)}
function snap(v,g){return Math.round(v/g)*g}
function buildShot(g,src){const f=fwdV(),h=rayHitN(cam.x,cam.y,cam.z,f[0],f[1],f[2],g.range||60);if(!h.n){return}
 if(G.energy<3){toast('Sin energía para construir');return}
 const[nm,w,hh,d]=BSHAPES[bshape],it0=slots[sel],col=(it0&&it0.parts[0].boxes[1]?it0.parts[0].boxes[1][6]:0xcfd6de),px=cam.x+f[0]*h.t,py=cam.y+f[1]*h.t,pz=cam.z+f[2]*h.t,n=h.n;
 let x,y,z;if(n[1]>.5){x=snap(px,1.5);z=snap(pz,1.5);y=py}else{x=px+n[0]*(w/2+.05);z=pz+n[2]*(d/2+.05);y=Math.max(0,snap(py-.2,1.5));if(h.box&&Math.abs(n[0])>.5)z=snap(z,1.5);else z=snap(z,1.5);x=snap(x,1.5)}
 if(Math.hypot(x-P.x,z-P.z)<w*.5+.8&&y<P.y+1.9&&y+hh>P.y){toast('Estás dentro: da un paso atrás');return}
 const bx={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:y+hh},it=blockItem(w,hh,d,col);G.energy-=3;dyn.push(bx);blocks.push({it,x,y,z,bx,pop:.01});
 if(blocks.length>90){const o=blocks.shift();dyn.splice(dyn.indexOf(o.bx),1)}burst(x,y+hh/2,z,8,2,.4,.12,[col,0xffffff],6);sfx('build',.6)}
function removeBlock(){const f=fwdV(),ix=1/(Math.abs(f[0])<1e-9?1e-9:f[0]),iy=1/(Math.abs(f[1])<1e-9?1e-9:f[1]),iz=1/(Math.abs(f[2])<1e-9?1e-9:f[2]);let bt=14,bi=-1;
 blocks.forEach((b,i)=>{if(NET.on&&!b.netMio)return;const t=rayBox(cam.x,cam.y,cam.z,ix,iy,iz,b.bx);if(t>=0&&t<bt){bt=t;bi=i}});if(bi<0){toast('Apunta a un bloque tuyo');return}
 const b=blocks.splice(bi,1)[0];dyn.splice(dyn.indexOf(b.bx),1);G.energy=Math.min(100,G.energy+2);burst(b.x,b.y+1,b.z,12,3,.5,.2,[0xcfd6de],10);sfx('hit')}
function groundH(x,z,y,r){let g=0;const t=y+.6,e=r*.6;for(const b of dyn)if(x>b.x0-e&&x<b.x1+e&&z>b.z0-e&&z<b.z1+e&&b.h<=t&&b.h>g)g=b.h;
 const ci=Math.round(x/BLK),cj=Math.round(z/BLK);for(let a=-1;a<=1;a++)for(let q=-1;q<=1;q++){const c=chunks.get((ci+a)+','+(cj+q));if(c)for(const b of c.boxes)if(b.bk===undefined&&x>b.x0-e&&x<b.x1+e&&z>b.z0-e&&z<b.z1+e&&b.h<=t&&b.h>g)g=b.h}return g}
/* ---- armas especiales ---- */
ELCOL.shrink=0x7affd0;ELCOL.launch=0xffffff;ELCOL.desint=0xff40ff;ELCOL.portal=0x2f9bff;
function shrinkEnt(e){if(e.shr>0){e.shr=8;return}e.shr=8;e.sc=.45;e.r*=.45;e.h*=.45;e.dmg*=.35;e.spd*=1.15;burst(e.x,e.y+e.h,e.z,10,2,.5,.1,[0x7affd0,0xffffff],0)}
function unshrink(e){e.sc=0;e.r/=.45;e.h/=.45;e.dmg/=.35;e.spd/=1.15}
function fxEnt(e,fx){if(fx.includes('shrink'))shrinkEnt(e);if(fx.includes('launch')&&!e.fly){e.vy=Math.max(e.vy||0,15);e.y=Math.max(e.y,.05)}
 if(fx.includes('desint')&&e.max<300&&e.hp>0){burst(e.x,e.y+e.h*.5,e.z,24,3,.9,.12,[0xff40ff,0x222222,0xffffff],-1);e.hp=0}}
const SPECIAL={
 portal(){portalShot(nextPortal())},
 blackhole(g,f,m){projs.push({x:m[0],y:m[1],z:m[2],vx:f[0]*22,vy:f[1]*22,vz:f[2]*22,dmg:0,team:'player',fx:[],splash:0,life:g.range/22,col:0x8a4aff,size:.55,hole:1,grav:0})},
 teleport(g,f){const h=rayHitN(cam.x,cam.y,cam.z,f[0],f[1],f[2],g.range||90),t=Math.max(0,h.t-1.3);burst(P.x,P.y+1,P.z,18,3,.6,.2,[0xff40ff,0xffffff],0);
  P.x=cam.x+f[0]*t;P.z=cam.z+f[2]*t;P.y=Math.max(h.box&&h.n&&h.n[1]>.5?h.box.h:0,cam.y+f[1]*t-1.68);const o={x:P.x,z:P.z};pushOut(o,P.r,P.y);P.x=o.x;P.z=o.z;P.vy=0;P.vx=P.vz=0;burst(P.x,P.y+1,P.z,18,3,.6,.2,[0xff40ff,0xffffff],0);G.shake=.3},
 mine(g,f){const h=rayHitN(cam.x,cam.y,cam.z,f[0],f[1],f[2],g.range||30);if(!h.n)return;const x=cam.x+f[0]*h.t,y=cam.y+f[1]*h.t,z=cam.z+f[2]*h.t;mines.push({x,y:n1(h.n)?y:Math.max(0,y-.1),z,arm:1,dmg:g.dmg});if(mines.length>12)mines.shift();sfx('click')},
 build(g){buildShot(g)}};
const n1=n=>n[1]>.5;
function updSpecial(dt){
 for(let i=holes.length-1;i>=0;i--){const h=holes[i];h.t-=dt;h.r=Math.min(1,(h.r||0)+dt*2);
  for(const e of ents){const dx=h.x-e.x,dz=h.z-e.z,d=Math.hypot(dx,dz);if(d<13&&d>.05&&!e.boss){const pull=22/(d+2);e.x+=dx/d*pull*dt;e.z+=dz/d*pull*dt;if(e.y>0||e.fly)e.y+=((h.y-e.h*.5)-e.y)*Math.min(1,dt*1.5);if(d<2.6)dmgEnt(e,60*dt,null,'player')}}
  for(const p of projs)if(p.team==='enemy'){const dx=h.x-p.x,dz=h.z-p.z,d=Math.hypot(dx,dz);if(d<10&&d>.1){p.vx+=dx/d*30*dt;p.vz+=dz/d*30*dt}}
  for(let k=0;k<4;k++){const a=rnd()*6.283,R=2+rnd()*5;emit(h.x+Math.cos(a)*R,h.y+(rnd()-.5)*2,h.z+Math.sin(a)*R,-Math.cos(a)*5-Math.sin(a)*4,0,-Math.sin(a)*5+Math.cos(a)*4,.6,.12,[0x8a4aff,0xff40ff,0x222222][k%3],0)}
  if(h.t<=0){explode(h.x,h.y,h.z,5,50,'player',true,.5);holes.splice(i,1)}}
 for(let i=mines.length-1;i>=0;i--){const m=mines[i];m.arm-=dt;if(m.arm>0)continue;for(const e of ents)if(e.team==='enemy'&&Math.hypot(e.x-m.x,e.z-m.z)<2.2+e.r&&e.y<m.y+2){explode(m.x,m.y+.3,m.z,5,m.dmg,'player',false,1.5);mines.splice(i,1);break}}
 for(const e of ents){if(e.shr>0){e.shr-=dt;if(e.shr<=0)unshrink(e)}}
 portalPlayer();for(const e of ents)portalEnt(e)}
function drawSpecial(){for(const h of holes){const s=1.4*h.r*(h.t<.6?h.t/.6:1);trs(Mt,h.x,h.y,h.z,TIME*3,TIME*2,s,s,s);gl.uniformMatrix4fv(U.uM,false,Mt);setU(2,0,1,.03,0,.07,0);unitBox.draw();
  for(let k=0;k<2;k++){trs(Mt,h.x,h.y,h.z,TIME*(2+k),k?1.2:0,s*4,.05,s*4);gl.uniformMatrix4fv(U.uM,false,Mt);setU(2,0,.9,.6,.2,1,0);unitBox.draw()}}
 for(const m of mines){trs(Mt,m.x,m.y+.08,m.z,0,0,.5,.16,.5);gl.uniformMatrix4fv(U.uM,false,Mt);const bl=m.arm<=0&&((TIME*4)|0)%2;setU(2,0,1,bl?1:.3,.05,.05,0);unitBox.draw()}
 drawPortals();drawOpen()}
/* ---- ayuda de apuntado táctil ---- */
function aimAssist(dt){if(!isTouch||!firing||P.veh)return;const it=slots[sel];if(!it||it.kind!=='weapon'||!it.gun||it.gun.proj==='melee'||it.gun.proj==='portal'||it.gun.proj==='build')return;
 const f=fwdV();let best=null,bs=.975;for(const e of ents){if(e.team!=='enemy'||e.dead||!netPuedeDañar(e))continue;const dx=e.x-cam.x,dy=e.y+e.h*.55-cam.y,dz=e.z-cam.z,l=Math.hypot(dx,dy,dz);if(l>it.gun.range||l<1)continue;const d=(dx*f[0]+dy*f[1]+dz*f[2])/l;if(d>bs&&rayWorld(cam.x,cam.y,cam.z,dx/l,dy/l,dz/l,l)>=l-.1){bs=d;best={dx,dy,dz,l}}}
 if(best){const ty=Math.atan2(-best.dx,-best.dz),tp=Math.asin(best.dy/best.l);let dy=ty-P.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const k=Math.min(1,dt*5);P.yaw+=dy*k;P.pitch+=(tp-P.pitch)*k}}
/* ---- viajar a otros mundos ---- */
function enterWorld(idx,quiet){resetEvents();const hadM=G.mis;G.mis=null;G.heat=0;SHOPS.clear();DB.length=0;WORLD=WORLDS[idx];G.world=idx;for(const c of chunks.values())disposeChunk(c);chunks.clear();DEAD.clear();HPM.clear();
 ents.length=0;projs.length=0;tracers.length=0;structs.length=0;dyn.length=0;blocks.length=0;holes.length=0;mines.length=0;PORT[0]=PORT[1]=null;const keep=P.veh;vehs.length=0;if(keep)vehs.push(keep);
 P.x=22;P.z=22;P.vx=P.vz=0;if(!keep){P.y=0}else{keep.x=22;keep.z=22;keep.y=70;G.hintSp=0;keep.speed=0}streamChunks(true);G.energy=100;G.toSpawn=0;G.nextWave=4;if(G.open&&idx>0)alienStart();else if(hadM&&G.open)toast('Tu misión se canceló al cambiar de mundo',3000);
 if(!quiet){toast('Aterrizas en: '+WORLD.n.toUpperCase()+(keep?' · MONTAR para bajar':''),5000);sfx('ready')}}
function startWarp(){if(G.warp)return;G.warp={t:0,sw:false};toast('Saliendo de la atmósfera…',2500)}
function updWarp(dt){const w=G.warp;const ov=$('#warp');if(!w){if(ov&&ov.style.opacity!=='0')ov.style.opacity='0';if(P.veh&&P.veh.space&&P.veh.y>70&&!G.hintSp){G.hintSp=1;toast('Sigue subiendo… el espacio te espera',3000)}else if(P.veh&&P.veh.y>=330)startWarp();return}
 w.t+=dt;const a=w.sw?clamp(1-(w.t-w.t0)/1.2,0,1):clamp(w.t/1.2,0,1);ov.style.opacity=a;
 if(!w.sw&&w.t>=1.3){w.sw=true;w.t0=w.t;spaceInit(G.world)}
 else if(w.sw&&w.t-w.t0>=1.2){G.warp=null;ov.style.opacity='0'}}

/* ---- trepar edificios: mantén SALTO contra una pared ---- */
function climb(dt,jh){if(!jh||P.veh){P.climbing=false;return}
 const r=P.r+.35,ci=Math.round(P.x/BLK),cj=Math.round(P.z/BLK);let best=null;
 const test=b=>{if(P.x>b.x0-r&&P.x<b.x1+r&&P.z>b.z0-r&&P.z<b.z1+r&&P.y<b.h-.1&&b.h-P.y<90&&(!best||b.h>best.h))best=b};
 for(const b of dyn)test(b);
 for(let a=-1;a<=1;a++)for(let q=-1;q<=1;q++){const c=chunks.get((ci+a)+','+(cj+q));if(c)for(const b of c.boxes)test(b)}
 if(!best){P.climbing=false;return}
 if(P.y>=best.h-1.15){const tx=clamp(P.x,best.x0+.6,best.x1-.6),tz=clamp(P.z,best.z0+.6,best.z1-.6);P.x=(best.x0+best.x1<1.2+ (best.x1-best.x0)&&false)?P.x:tx;P.z=tz;P.y=best.h;P.vy=0;P.ground=true;P.climbing=false;burst(P.x,P.y,P.z,6,2,.4,.12,[0xffffff,0xcccccc],4);return}
 P.vy=Math.max(P.vy,7);P.ground=false;if(!P.climbing){P.climbing=true;if(!G.climbHint){G.climbHint=1;toast('Trepando: mantén SALTO')}}}

/* ---- radar ---- */
const radC=document.getElementById('radar'),radX=radC.getContext('2d');let radT=0;
function radar(){const now=performance.now();if(now-radT<90||G.state!=='play')return;radT=now;const X=radX,S=88,C=44,R=70,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);X.clearRect(0,0,S,S);
 X.strokeStyle='#2a446899';X.lineWidth=1;X.beginPath();X.arc(C,C,C-2,0,7);X.moveTo(C,4);X.lineTo(C,S-4);X.moveTo(4,C);X.lineTo(S-4,C);X.stroke();X.beginPath();X.arc(C,C,22,0,7);X.stroke();
 const dot=(x,z,col,s)=>{const dx=x-P.x,dz=z-P.z;let a=dx*cy-dz*sy,f=-dx*sy-dz*cy;const d=Math.hypot(a,f);let al=1;if(d>R){a*=R/d;f*=R/d;al=.55}X.globalAlpha=al;X.fillStyle=col;X.fillRect(C+a/R*(C-5)-s/2,C-f/R*(C-5)-s/2,s,s)};
 for(const e of ents){if(e.dead)continue;if(e.team==='enemy')dot(e.x,e.z,'#ff4a3a',4);else if(e.team==='ally')dot(e.x,e.z,'#6bff9a',3)}
 for(const v of vehs)if(v!==P.veh)dot(v.x,v.z,'#6fb8ff',4);
 openRadar(dot);if(PORT[0])dot(PORT[0].c[0],PORT[0].c[2],'#2f9bff',5);if(PORT[1])dot(PORT[1].c[0],PORT[1].c[2],'#ff9a2a',5);
 X.globalAlpha=1;X.fillStyle='#fff';X.beginPath();X.moveTo(C,C-6);X.lineTo(C-4,C+4);X.lineTo(C+4,C+4);X.fill()}
