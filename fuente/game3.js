/* ===== ARTÍFICE · parte 3: dibujo, entrada, bucle ===== */
const Mt=mat(),Lm=mat(),Mq=mat(),Mh=mat(),Mb=mat(),Tm=mat();
const ease=t=>{t=clamp(t,0,1);const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
let LODOFF=false;
const TN1=[1,1,1];let TN=TN1;function drawItem(it,M,pr,flash){setU(0,0,1,TN[0],TN[1],TN[2],flash||0);let ms=it.meshes;const dx=M[12]-cam.x,dy=M[13]-cam.y,dz=M[14]-cam.z;if(dx*dx+dy*dy+dz*dz>900&&!LODOFF){if(!it.meshesLo)it.meshesLo=it.parts.map(p=>bakePart(p.boxes,p.pv,p.role,1,it.kind==='creature'));ms=it.meshesLo}const far=ms!==it.meshes;for(let i=0;i<it.parts.length;i++){if(far&&FACE.has(it.parts[i].role))continue;partM(Lm,it.parts[i].pv,pr?pr[i]:null);mmul(Mt,M,Lm);gl.uniformMatrix4fv(U.uM,false,Mt);ms[i].draw()}}
function T4(o,x,y,z){o.fill(0);o[0]=o[5]=o[10]=o[15]=1;o[12]=x;o[13]=y;o[14]=z;return o}
const gy=(x,z)=>{const rx=((x+22)%BLK+BLK)%BLK-22,rz=((z+22)%BLK+BLK)%BLK-22;return Math.abs(rx)<17&&Math.abs(rz)<17?.18:.014};
function behind(x,z,m){const f=fwdV();return(x-cam.x)*f[0]+(z-cam.z)*f[2]<-m}
function sombraContacto(o,ancho,largo){
 const dx=o.x-cam.x,dz=o.z-cam.z,limite=GFX.lo?24:42,dist=dx*dx+dz*dz;
 if(dist>=limite*limite||!cajaVisible(o.x,o.y,o.z,ancho,.5,largo))return;
 const suelo=groundH(o.x,o.z,o.y,Math.min(ancho,largo)*.35);
 const hueco=Math.max(0,o.y-suelo);
 if(hueco>2.4)return;
 const y=Math.max(suelo+.018,gy(o.x,o.z)),extension=1+hueco*.19;
 setU(3,0,.32*(1-hueco/2.4)*(1-dist/(limite*limite)),1,1,1,0);
 trs(Mt,o.x,y,o.z,o.yaw,0,ancho*extension,1,largo*extension);gl.uniformMatrix4fv(U.uM,false,Mt);unitQuad.draw();
}
function lineBox(a,b,w,col,alpha){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1e-3;trs(Mt,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(-dx,-dz),Math.asin(clamp(dy/l,-1,1)),w,w,l);gl.uniformMatrix4fv(U.uM,false,Mt);const c=rgb(col);setU(2,0,alpha,c[0],c[1],c[2],0);unitBox.draw()}
function drawObjs(nc){
 for(const s of structs){if(!nc&&!cajaVisible(s.x,s.it.ext.h*.5,s.z,s.it.ext.max,s.it.ext.max,s.it.ext.max))continue;trs(Mq,s.x,0,s.z,s.yaw,0,1,Math.max(.01,ease(s.pop)),1);drawItem(s.it,Mq,null,0)}
 for(const b of blocks){if(!nc&&!cajaVisible(b.x,b.y,b.z,b.it.ext.max,b.it.ext.max,b.it.ext.max))continue;if(!nc)b.pop=Math.min(1,b.pop+.06);trs(Mq,b.x,b.y,b.z,0,0,1,Math.max(.01,ease(b.pop)),1);drawItem(b.it,Mq,null,0)}
 for(const v of vehs){if(nc?Math.hypot(v.x-P.x,v.z-P.z)>SHE+8:!cajaVisible(v.x,v.y+1,v.z,v.it.ext.max*.65,v.it.ext.max*.65,v.it.ext.max*.65))continue;const k=Math.max(.01,ease(v.pop));trs(Mq,v.x,v.y,v.z,v.yaw,v.bodyPitch||0,k,k,k);
  if(v.bodyRoll){const c=Math.cos(v.bodyRoll),s=Math.sin(v.bodyRoll);for(let i=0;i<3;i++){const x=Mq[i],y=Mq[i+4];Mq[i]=c*x+s*y;Mq[i+4]=c*y-s*x}}
  TN=v.tint||TN1;drawItem(v.it,Mq,v.pr,0);TN=TN1}
 for(const e of ents){if(e.dead||e.netVivo===0)continue;if(nc?Math.hypot(e.x-P.x,e.z-P.z)>SHE+4:!cajaVisible(e.x,e.y+e.h*.5,e.z,e.r+1,e.h,e.r+1))continue;if(e.netVeh){netDibujarVehiculo(e);continue}const k=Math.max(.01,ease(e.pop))*(e.sc||1);trs(Mq,e.x,e.y,e.z,e.yaw,0,k,k,k);TN=e.tint||TN1;if(!dibujarRigUrbano(e,Mq,nc))drawItem(e.it,Mq,e.pr,e.flash>0?.75:0);TN=TN1}netDibujarPropio(nc);drawBH()}
function render(){
 LODOFF=false;atmos();gl.clearColor(FOGC[0],FOGC[1],FOGC[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);updateCam();prepararFrustum();if(G.inSpace){drawSky();renderSpace();return}gl.uniform1f(U.uAmb,1);shadowPass();
 const niebla=clamp(G.wxf||0,0,1),inicioNiebla=70-48*niebla,finNiebla=255-195*niebla;
 gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform1f(U.uDay,(G.day===undefined?1:G.day)*(1-.5*(G.storm||0))*(1-.4*(G.wxd||0)));gl.uniform1f(U.uLo,GFX.lo?1:0);gl.uniform3f(U.uCamP,cam.x,cam.y,cam.z);gl.uniform3f(U.uSun,SUN[0],SUN[1],SUN[2]);gl.uniform3f(U.uFogC,FOGC[0],FOGC[1],FOGC[2]);setFog(inicioNiebla,finNiebla);gl.uniform1f(U.uTime,TIME);gl.uniform1f(U.uSway,typeof mrActivo==="function"&&mrActivo()?0:1);gl.uniform1i(U.uInst,0);gl.depthMask(true);gl.uniform4f(U.uPL,PL[0],PL[1],PL[2],PL[3]);
 gl.uniformMatrix4fv(U.uM,false,Id);const gt=WORLD.gnd;setU(0,0,1,gt[0],gt[1],gt[2],0);gl.uniform1f(U.uRoad,G.world>0?0:(typeof MTZ_MAPA!=='undefined'&&G.open?2:1));gl.uniform1f(U.uBr,2);groundM.draw();sandM.draw();gl.uniform1f(U.uBr,0);setU(1,0,1,Math.min(1.4,gt[0]*.8+.2),Math.min(1.4,gt[1]*.8+.2),Math.min(1.4,gt[2]*.8+.2),0);seaM.draw();
 gl.uniform1f(U.uBr,1);for(const c of chunks.values()){if(!visibilidadSector(c))continue;const sy=Math.max(.001,ease(c.t));trs(Mt,0,0,0,0,0,1,sy,1);gl.uniformMatrix4fv(U.uM,false,Mt);
  if(c.terrain){
   gl.uniform1f(U.uBr,3);gl.uniform1f(U.uSceneMat,PAISAJES[G.world].material);
   setU(0,0,1,1,1,1,0);c.terrain.draw();gl.uniform1f(U.uBr,1);
  }
  if(c.walls){setU(0,1,1,1,1,1,0);c.walls.draw()}if(c.plain){setU(0,0,1,1,1,1,0);c.plain.draw()}dibujarVegetacion(c)}gl.uniform1f(U.uBr,0);
 drawObjs(false);
 drawSky();
 if(G.stars>=.3){gl.depthMask(false);setFog(1e5,2e5);drawStars();setFog(inicioNiebla,finNiebla);gl.depthMask(true)}
 /* proyectiles y trazas */
 gl.uniformMatrix4fv(U.uM,false,Mt);
 for(const p of projs){const l=Math.hypot(p.vx,p.vy,p.vz)||1;trs(Mt,p.x,p.y,p.z,Math.atan2(-p.vx,-p.vz),Math.asin(clamp(p.vy/l,-1,1)),p.size,p.size,p.size*(p.bomb?1:2.6));gl.uniformMatrix4fv(U.uM,false,Mt);const c=rgb(p.bomb?0x1a1d22:p.col);setU(2,0,1,c[0],c[1],c[2],0);unitBox.draw()}
 drawSpecial();
 gl.depthMask(false);
 for(const t of tracers)lineBox(t.a,t.b,t.w,t.c,Math.min(1,t.t*14));
 for(const e of ents)if(!e.dead&&e.netVivo!==0){const s=e.r*2.7*Math.max(.2,ease(e.pop));sombraContacto(e,s,.85*s)}
 for(const v of vehs)sombraContacto(v,v.it.ext.w+.65,v.it.ext.d+.55);
 if(!P.veh&&G.state==='play')sombraContacto(P,.98,.75);
 gl.depthMask(true);
 drawDebris();setU(0,0,1,1,1,1,0);drawParticles(pcount);
 /* viewmodel y holograma (sin recortes con paredes) */
 LODOFF=true;gl.uniform1f(U.uShOn,0);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(U.uVP,false,VPvm);gl.uniform1f(U.uDay,.55+.45*(G.day===undefined?1:G.day));gl.uniform3f(U.uCamP,0,0,0);gl.uniform3f(U.uSun,.4,.8,.45);setFog(1e5,2e5);
 const c=creating;
 if(c&&c.it){const it=c.it,n=c.order.length,p=clamp(c.t/c.dur,0,1),k=.85/Math.max(it.ext.max,.3),cx=(it.ext.x0+it.ext.x1)/2,cy=(it.ext.y0+it.ext.y1)/2,cz=(it.ext.z0+it.ext.z1)/2;
  trs(Mh,-.55,.02+Math.sin(TIME*2)*.03,-1.5,TIME*1.4,.28,k,k,k);mmul(Mb,Mh,T4(Tm,-cx,-cy,-cz));
  c.order.forEach((b,i)=>{const a=i/n*.8;let s=ease((p-a)/.2);if(s<=.001)return;const sh=b[7]===1;Lm.fill(0);Lm[0]=b[3]*s;Lm[5]=b[4]*s;Lm[10]=(sh?b[4]:b[5])*s;Lm[12]=b[0];Lm[13]=b[1];Lm[14]=b[2];Lm[15]=1;mmul(Mt,Mb,Lm);gl.uniformMatrix4fv(U.uM,false,Mt);const col=rgb(b[6]);setU(0,0,1,col[0],col[1],col[2],i===((p*n)|0)?.5:0);(sh?unitPrism:unitBox).draw()})}
 else if(c&&c.phase==='think'){const s=.22+Math.sin(TIME*8)*.04;trs(Mt,-.55,0,-1.4,TIME*3,TIME*2,s,s,s);gl.uniformMatrix4fv(U.uM,false,Mt);setU(2,0,.8,.3,.8,1,0);unitBox.draw()}
 const it=vmCache;
 if(it&&!NET.camaraExterna&&(!P.veh||P.veh.gun)&&G.state==='play'){
  let src=it;if(P.veh)src=null;
  if(src){ensureMeshes(src);const bob=Math.sin(P.bob*.9)*.012,mv=clamp(Math.hypot(P.vx,P.vz)/6,0,1);
   if(src.kind==='weapon'){const sw=src.gun&&src.gun.proj==='melee',s=sw?.5:.55;let rx=sw?.9-vmSwing*1.5:vmKick*.1,x=.28+Math.sin(P.bob*.45)*.01*mv,y=-.25+Math.abs(bob)*mv,z=-.5+vmKick*.07;if(sw){x=.3;y=-.4;z=-.55}
    trs(Mq,x,y,z,-.05,rx,s,s,s);drawItem(src,Mq,null,0);
    if(flashT>0&&src.muzzle){const m=src.muzzle,fx=Mq[0]*m[0]+Mq[4]*m[1]+Mq[8]*m[2]+Mq[12],fy=Mq[1]*m[0]+Mq[5]*m[1]+Mq[9]*m[2]+Mq[13],fz=Mq[2]*m[0]+Mq[6]*m[1]+Mq[10]*m[2]+Mq[14];const fs=.1+rnd()*.06;trs(Mt,fx,fy,fz,rnd()*6,rnd()*6,fs,fs,fs);gl.uniformMatrix4fv(U.uM,false,Mt);setU(2,0,1,1,.85,.35,0);unitBox.draw()}}
   else{const k=clamp(.4/Math.max(src.ext.max,.2),.02,.6),cx=(src.ext.x0+src.ext.x1)/2,cy=(src.ext.y0+src.ext.y1)/2,cz=(src.ext.z0+src.ext.z1)/2;trs(Mh,.32,-.28+bob,-.7,TIME*1.2,.25,k,k,k);mmul(Mq,Mh,T4(Tm,-cx,-cy,-cz));drawItem(src,Mq,null,0)}}
 }
}
/* ===== bucle ===== */
let last=performance.now(),PR=Math.min(window.devicePixelRatio||1,isTouch?1.1:1.5),PRmax=PR,fpsA=60,lowT=0,hiT=0;
let lookQ={x:0,y:0},lookV={x:0,y:0};function lookApply(dt){if(lookV.x||lookV.y){P.yaw-=lookV.x*dt;P.pitch=clamp(P.pitch-lookV.y*dt,-1.5,1.5)}const tk=Math.min(1,dt*30),dx=lookQ.x*tk,dy=lookQ.y*tk;lookQ.x-=dx;lookQ.y-=dy;if(dx||dy){P.yaw-=dx;P.pitch=clamp(P.pitch-dy,-1.5,1.5)}}
function altFire(){if(SP.on){return}if(G.state!=='play'||typing||P.veh)return;if(inShop){buyShop();return}const it=slots[sel];if(!it||it.kind!=='weapon'||!it.gun)return;const p=it.gun.proj;if(p==='portal')portalShot(1);else if(p==='build')removeBlock();else toast('Esta arma no tiene disparo alterno',1200)}
function update(dt){if(SP.on){spaceUpdate(dt);return}G.time+=dt;updEvents(dt);G.energy=Math.min(100,G.energy+(G.mode==='train'?18:5)*dt);
 lookApply(dt);aimAssist(dt);updPlayer(dt);
 const tiro=eye();cam.x=tiro[0];cam.y=tiro[1];cam.z=tiro[2];cam.yaw=P.yaw;cam.pitch=P.pitch;
 const edge=clicked;clicked=false;if(!typing)useItem(dt,edge);
 vmKick=Math.max(0,vmKick-dt*8);vmSwing=Math.max(0,vmSwing-dt*4);flashT-=dt;PL[3]=Math.max(0,PL[3]-dt*7);if(flashT>0&&!PL[3])PL[3]=0;G.shake=Math.max(0,G.shake-dt*2.2);G.hurtT-=dt;G.hitT-=dt;
 for(const e of ents.slice()){updEnt(e,dt);if(!e.dead){animEnt(e,dt);avanzarRigUrbano(e,dt);e.spin+=e.mv*dt/.3}}
 for(const v of vehs)if(v!==P.veh)updVeh(v,dt,false);for(const s of structs)updStruct(s,dt);
 updSpecial(dt);updWarp(dt);updOpen(dt);updProj(dt);updTracers(dt);updParticles(dt);updDebris(dt);updShops(dt);updPolice(dt);updWaves(dt);updCreate(dt);
 for(const c of chunks.values()){if(c.delay>0)c.delay-=dt;else c.t=Math.min(1,c.t+dt*1.3)}
 streamChunks(false);
 const e=eye(),sk=G.shake*.05;cam.x=e[0];cam.y=e[1];cam.z=e[2];cam.yaw=P.yaw+(rnd()-.5)*sk;cam.pitch=clamp(P.pitch,-1.5,1.5)+(rnd()-.5)*sk;
 const tf=(75+(keys.ShiftLeft&&!P.veh?5:0)+(P.veh?Math.min(14,Math.abs(P.veh.speed)*.5):0))*PI/180;cam.fov=lerp(cam.fov,tf,Math.min(1,dt*6));
 if(toastT>0){toastT-=dt;if(toastT<=0)el.toast.classList.remove('on')}
 hud()}
let hc={};function hud(){const set=(k,v,f)=>{if(hc[k]!==v){hc[k]=v;f(v)}};
 set('hp',Math.ceil(P.hp),v=>{el.hp.style.width=v+'%';el.hpt.textContent=v});set('en',Math.floor(G.energy),v=>{el.en.style.width=v+'%';el.ent.textContent=v});
 set('sc',NET.on?(NET.pts||0):G.score,v=>el.sc.textContent=v);set('wv',NET.on?(NET.modo==='coop'?'PUNTOS':'BAJAS'):(G.open&&G.world?WORLD.n.toUpperCase():(G.open?'MUNDO ABIERTO':G.mode==='train'?'ENTRENAMIENTO':'OLEADA '+Math.max(1,G.wave))+(G.world?' · '+WORLD.n.toUpperCase():'')),v=>el.wv.textContent=v);
 const itm=slots[sel],gp=itm&&itm.kind==='weapon'&&itm.gun?itm.gun.proj:'';set('alt',P.veh?.fly?'BAJAR':inShop&&!P.veh?'COMPRAR':gp==='portal'?'PORTAL 2':gp==='build'?'QUITAR':gp==='melee'?'BLOQUEAR':'',v=>{const b=$('#tAlt');b.classList.toggle('on',!!v);b.textContent=v});set('rel',gp==='build'?'FORMA':'RECARGA',v=>$('#tRel').textContent=v);
 set('fire',P.veh||!itm||itm.kind==='weapon'?'FUEGO':itm.kind==='creature'?'INVOCAR':itm.kind==='consumable'?'USAR':'COLOCAR',v=>$('#tFire').textContent=v);
 set('jump',P.veh&&P.veh.fly?'SUBIR':P.veh&&P.veh.it.kind==='vehicle'?'FRENO':'SALTO',v=>$('#tJump').textContent=v);
 set('clk',dayLabel(),v=>$('#clk').textContent=v);set('inf',(wantedLvl()?'★'.repeat(wantedLvl())+' ':'')+(G.open?'$ '+(G.money||0)+' · ':'')+'BAJAS '+(G.kills||0)+' · ALT '+Math.round(P.veh?P.veh.y:P.y)+' m',v=>$('#inf').textContent=v);radar();
 set('hm',G.hitT>0,v=>el.hm.classList.toggle('on',v));set('red',G.hurtT>0,v=>el.red.classList.toggle('on',v))}
function menuCam(dt){const t=TIME*.07,r=70;cam.x=22+Math.cos(t)*r;cam.z=22+Math.sin(t)*r;cam.y=34;const dx=22-cam.x,dz=22-cam.z;cam.yaw=Math.atan2(-dx,-dz);cam.pitch=-.38;cam.fov=lerp(cam.fov,70*PI/180,.05);
 for(const c of chunks.values()){if(c.delay>0)c.delay-=dt;else c.t=Math.min(1,c.t+dt*1.3)}updParticles(dt)}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;TIME+=dt;try{musicTick(dt)}catch(e){LOGE(e)}
 fpsA=lerp(fpsA,1/Math.max(dt,.001),.05);if(G.state==='play'&&GFX.auto){if(fpsA<38)lowT+=dt;else lowT=0;if(fpsA>57)hiT+=dt;else hiT=0;
  /* primero se baja el detalle (sombras, distancia), y la resolución nunca por debajo del 90 %: la imagen pixelada se ve peor que perder sombras */if(lowT>2&&shOK&&fpsA<34){shOK=false;lowT=0;toast('Sombras desactivadas para ir más fluido',2500)}else if(lowT>3&&typeof MR!=='undefined'&&MR.RDIB>230){MR.RDIB-=50;MR.RDET=Math.max(90,MR.RDET-20);MR.RARB=Math.max(180,MR.RARB-40);lowT=0}else if(lowT>3&&PR>.9){PR=Math.max(.9,PR-.1);resize(PR);lowT=0}else if(hiT>8&&PR<PRmax){PR=Math.min(PRmax,PR+.1);resize(PR);hiT=0}}
 if(G.state==='play'&&!G.paused)update(dt);else if(G.state!=='play')menuCam(dt);
 render()}
function resizeAll(){resize(PR)}addEventListener('resize',resizeAll);

/* ===== partida ===== */
function clearWorldEnts(){blocks.length=0;holes.length=0;mines.length=0;PORT[0]=PORT[1]=null;G.warp=null;ents.length=0;projs.length=0;tracers.length=0;structs.length=0;dyn.length=0;vehs.length=0}
function startGame(mode){ac();resetEvents();DB.length=0;G.heat=0;SHOPS.clear();SP.on=false;G.inSpace=false;cam.far=420;cam.near=.1;G.mode=mode;const regen=setMode(mode);G.state='play';G.paused=false;G.time=0;P.protegidoHasta=0;cerrarPersecucion();G.score=0;G.kills=0;G.wave=0;G.toSpawn=0;G.nextWave=2;G.spawnT=1;G.energy=100;G.shake=0;
 clearWorldEnts();Object.assign(P,{x:22,y:0,z:22,vx:0,vz:0,vy:0,yaw:0,pitch:0,hp:100,veh:null,ground:true,lastHit:-9});if(regen||G.world!==0||DEAD.size||HPM.size)enterWorld(0,true);creating=null;fusing=-1;slots.fill(null);slots[0]=makeItem('pistola');sel=0;refreshVM();slotUI();stat('');
 for(let k=0;k<NP;k++)pa[k].l=0;chunks.forEach(c=>{c.t=Math.max(c.t,1)});
 $('#menu').classList.add('hide');$('#dead').classList.add('hide');$('#pause').classList.add('hide');
 $('#hud').classList.remove('hide');if(isTouch)$('#touch').classList.remove('hide');
 goFull();requestLock();if(G.open)openInit();else toast(isTouch?'Toca CREAR y escribe (o VOZ) qué quieres':'Toca CREAR y escribe (o VOZ) qué quieres',5000);
 setTimeout(()=>{if(G.state==='play'&&G.time<30)toast('Prueba: «bicicleta voladora de fuego»',5000)},9000)}
function goFull(){if(!isTouch)return;try{const d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen).call(d).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){LOGE(e)}}
function requestLock(){if(isTouch)return;try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){LOGE(e)}}
document.addEventListener('pointerlockchange',()=>{const lk=document.pointerLockElement===canvas;if(!lk&&G.state==='play'&&!typing&&!isTouch&&!G.testMode){G.paused=true;$('#pause').classList.remove('hide')}else if(lk){G.paused=false;$('#pause').classList.add('hide')}});
$('#pause').addEventListener('click',()=>{requestLock();G.paused=false;$('#pause').classList.add('hide')});

/* ===== entrada ===== */
addEventListener('keydown',e=>{if(typing){if(e.code==='Escape')closeMk();return}if(G.state!=='play')return;
 if(['Space','Tab','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;
 switch(e.code){case'Digit1':selectSlot(0);break;case'Digit2':selectSlot(1);break;case'Digit3':selectSlot(2);break;case'Digit4':selectSlot(3);break;case'Digit5':selectSlot(4);break;case'Digit6':selectSlot(5);break;
  case'KeyE':e.preventDefault();openMk();break;case'KeyV':listen();break;case'KeyR':reload();break;case'KeyQ':dropItem();break;
  case'KeyC':toggleFuse();break;case'KeyF':useVehicle();break;case'KeyG':rideSlot();break;case'KeyX':altFire();break}});
addEventListener('keyup',e=>{keys[e.code]=false});
function toggleFuse(){if(fusing>=0){fusing=-1;toast('Fusión cancelada');slotUI();return}if(!slots[sel]){toast('Selecciona un objeto para fusionar');return}if(slots.filter(Boolean).length<2){toast('Necesitas 2 objetos para fusionar');return}fusing=sel;toast('Fusionar: elige el otro objeto (1, 2 o 3) · C cancela',4000);slotUI()}
function montar(){
 if(P.veh)return dismount();
 if(canRide(slots[sel]))return rideSlot();
 return useVehicle();
}
function useVehicle(){
 if(P.veh)return dismount();
 let objetivo=null,distancia=Infinity;
 for(const v of vehs){
  const d=Math.abs(v.speed)>4.2?Infinity:alcanceMontura(v);
  if(d<distancia){objetivo=v;distancia=d}
 }
 for(const e of ents){
  if(e.team!=='ally')continue;
  const d=alcanceMontura(e);
  if(d<distancia){objetivo=e;distancia=d}
 }
 if(objetivo)return objetivo.team==='ally'?mountAlly(objetivo):mount(objetivo);
 if(nearComp()){openEv();return}
 toast('Acércate a un vehículo detenido o elige una montura en tu inventario');
 return false;
}
canvas.addEventListener('mousedown',e=>{if(G.state!=='play'||typing)return;if(!isTouch&&document.pointerLockElement!==canvas&&!G.testMode)requestLock();if(e.button===0){firing=true;clicked=true}else if(e.button===2)altFire()});canvas.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mouseup',e=>{if(e.button===0)firing=false});
addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!typing&&G.state==='play'){P.yaw-=e.movementX*.0022*SENS;P.pitch=clamp(P.pitch-e.movementY*.0022*SENS,-1.5,1.5)}});
function enviarCreacion(){
 const v=ti.value.trim();
 if(!v){toast('Escribe primero qué quieres crear');return}
 closeMk();requestLock();requestCreate(v);
}
ti.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();enviarCreacion()}});
$('#mkCrear').addEventListener('click',enviarCreacion);
$('#mkx').addEventListener('click',()=>{closeMk();requestLock()});
$('#mic').addEventListener('click',()=>{closeMk();requestLock();listen()});
const CHIPS=['ninja volador con bazuca','tiburón de oro','caballo de fuego con alas','dinosaurio de cristal','castillo de hielo','cohete arcoíris','moto explosiva','elefante gigante','pizza','OVNI con láser','soldado en moto','ornitorrinco','zombi con ametralladora','bicicleta voladora de fuego','dragón de hielo gigante','torre con bazuca','soldado con espada de rayo','moto explosiva','auto con lanzallamas','perro blindado','paloma con bomba','tanque azul'];
function hintFor(t){if(!t.trim())return'';const P=parse(t),parts=[];P.items.forEach(s=>{const ids=s.ids.map(o=>BASES[o.id].n),m=s.mods,mm=[];if(m.style)mm.push(m.style);if(m.color!=null)mm.push('color');if(m.size)mm.push('tamaño x'+m.size);m.traits.forEach(x=>mm.push(x));if(s.cat)ids.push('('+s.cat+' al azar)');if(ids.length||mm.length)parts.push((ids.join(' + ')||'extra')+(mm.length?' ['+mm.join(', ')+']':''))});
 if(!parts.length)return P.unknown.length?'Palabra nueva «'+P.unknown[0]+'»: la invento':'Añade un objeto o criatura, o escribe «sorpresa»';return 'Entiendo: '+parts.join('  →  ')+(P.unknown.length&&parts.length?'':'')}
ti.addEventListener('input',()=>{$('#hint').textContent=hintFor(ti.value)});
$('#vnote').style.display=(window.SpeechRecognition||window.webkitSpeechRecognition)?'none':'inline';
let dcat=null;function dicRender(){const L=lexicon(),q=norm($('#dq').value),cats=Object.keys(L);if(!dcat||!L[dcat])dcat=cats[0];
 $('#dtabs').innerHTML=cats.map(c=>`<button type="button" class="${c===dcat&&!q?'on':''}" data-c="${c}">${CATN[c]||c} (${L[c].length})</button>`).join('');
 let items=q?cats.flatMap(c=>L[c]).filter(i=>norm(i.n).includes(q)||(BASES[i.id].w||'').includes(q)||i.id.includes(q)):L[dcat];
 $('#dlist').innerHTML=items.map(i=>`<button type="button" data-i="${i.id}" data-n="${esc(i.n)}">${esc(i.n)}</button>`).join('')||'<span class="dn">Nada con ese nombre… ¡escríbelo en la caja y el juego lo inventa!</span>'}
const dicOpen=()=>!$('#dic').classList.contains('hide');let dicHist=false;
function dicClose(fromPop){$('#dic').classList.add('hide');$('#dq').blur();if(dicHist&&!fromPop){dicHist=false;try{history.back()}catch(e){LOGE(e)}}dicHist=false}
$('#dicb').addEventListener('click',()=>{$('#dic').classList.remove('hide');$('#dq').value='';dicRender();try{history.pushState({d:1},'');dicHist=true}catch(e){LOGE(e)}});
$('#dicx').addEventListener('click',()=>dicClose());$('#dic').addEventListener('click',e=>{if(e.target.id==='dic')dicClose()});
window.addEventListener('popstate',()=>{if(dicOpen()){dicHist=false;dicClose(true)}});
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&dicOpen()){e.preventDefault();e.stopPropagation();dicClose()}},true);
$('#dq').addEventListener('input',dicRender);
$('#dtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){dcat=b.dataset.c;$('#dq').value='';dicRender()}});
$('#dlist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.i)return;dicClose();closeMk();requestLock();requestCreate(b.dataset.n)});
$('#chips').innerHTML=CHIPS.map(c=>`<button type="button">${esc(c)}</button>`).join('');
$('#chips').addEventListener('click',e=>{if(e.target.tagName==='BUTTON'){const t=e.target.textContent;closeMk();requestLock();requestCreate(t)}});
el.slots.forEach((s,i)=>s.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(G.state==='play')selectSlot(i)}));
$('#bSurv').addEventListener('click',()=>startGame('surv'));$('#bTrain').addEventListener('click',()=>startGame('train'));
$('#bAgain').addEventListener('click',()=>startGame(G.mode));
/* táctil */
if(isTouch){document.body.classList.add('touch');let jid=null,jc=null,lid=null,lc=null,lx=0,ly=0,fid=null,fx=0,fy=0,jfull=0;const joy=$('#joy'),kn=$('#knob'),JD=.14;
 const lookD=(dx,dy)=>{lookQ.x+=dx*.0056*SENS;lookQ.y+=dy*.0056*SENS};
 const joyHome=()=>{joy.style.left='';joy.style.top='';joy.style.bottom=''};
 document.addEventListener('touchstart',e=>{if(G.state!=='play'||typing)return;for(const t of e.changedTouches){const el_=t.target;if(el_.closest&&el_.closest('.tb'))continue;
  if(jid===null&&(el_.closest&&el_.closest('#joy')||el_===canvas&&t.clientX<innerWidth*.42)){jid=t.identifier;const r=joy.getBoundingClientRect();if(el_===canvas){jc=[t.clientX,t.clientY];joy.style.left=(t.clientX-65)+'px';joy.style.top=(t.clientY-65)+'px';joy.style.bottom='auto'}else jc=[r.left+r.width/2,r.top+r.height/2]}
  else if(el_===canvas&&lid===null){lid=t.identifier;lc=[t.clientX,t.clientY];const j2=$('#joy2');j2.style.display='block';j2.style.left=(t.clientX-60)+'px';j2.style.top=(t.clientY-60)+'px';$('#knob2').style.transform=''}}},{passive:true});
 document.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===jid){let dx=(t.clientX-jc[0])/55,dy=(t.clientY-jc[1])/55;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}const m=Math.min(1,l);
   if(m<JD){tm.x=tm.y=0}else{const k=Math.pow((m-JD)/(1-JD),1.2)/Math.max(m,.001);tm.x=dx*k;tm.y=dy*k}
   if(m>.97){if(!jfull)jfull=performance.now();tm.sprint=performance.now()-jfull>260}else{jfull=0;tm.sprint=false}kn.style.transform=`translate(${dx*45}px,${dy*45}px)`}
  else if(t.identifier===lid){let dx=(t.clientX-lc[0])/55,dy=(t.clientY-lc[1])/55;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}const m=Math.min(1,l);if(m<.1){lookV.x=lookV.y=0}else{const k=Math.pow((m-.1)/.9,1.5)/Math.max(m,.001);lookV.x=dx*k*3.2*SENS;lookV.y=dy*k*2.1*SENS}$('#knob2').style.transform=`translate(${dx*40}px,${dy*40}px)`}
  else if(t.identifier===fid){lookD(t.clientX-fx,t.clientY-fy);fx=t.clientX;fy=t.clientY}}},{passive:true});
 document.addEventListener('touchend',e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;tm.x=tm.y=0;tm.sprint=false;jfull=0;kn.style.transform='';joyHome()}if(t.identifier===lid){lid=null;lookV.x=lookV.y=0;$('#joy2').style.display='none'}if(t.identifier===fid)fid=null}},{passive:true});
 document.addEventListener('touchcancel',e=>{jid=lid=fid=null;lookV.x=lookV.y=0;$('#joy2').style.display='none';tm.x=tm.y=0;tm.sprint=tm.jump=tm.up=tm.down=false;kn.style.transform='';joyHome();firing=false},{passive:true});
 const bind=(id,down,up)=>{const b=$(id);b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();ac();down()},{passive:false});b.addEventListener('touchend',e=>{e.preventDefault();up&&up()},{passive:false})};
 const fb=$('#tFire');fb.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();ac();firing=true;clicked=true;const t=e.changedTouches[0];fid=t.identifier;fx=t.clientX;fy=t.clientY},{passive:false});fb.addEventListener('touchend',e=>{e.preventDefault();firing=false;fid=null},{passive:false});
 bind('#tJump',()=>{tm.jump=true;tm.up=true},()=>{tm.jump=false;tm.up=false});bind('#tMk',openMk);bind('#tFuse',toggleFuse);bind('#tUse',montar);bind('#tRel',reload);bind('#tAlt',()=>{if(P.veh?.fly)tm.down=true;else altFire()},()=>{tm.down=false})}
const sensEls=[...document.querySelectorAll('.sensr')];sensEls.forEach(r=>{r.value=SENS;r.addEventListener('input',()=>{SENS=parseFloat(r.value)||1;sensEls.forEach(o=>o.value=SENS);try{localStorage.setItem('art_sens',SENS)}catch(e){LOGE(e)}})});

/* ===== arranque ===== */
async function boot(){resize(PR);const fill=$('#lfill'),txt=$('#ltxt');cam.fov=70*PI/180;
 const need=[];for(let a=-RAD;a<=RAD;a++)for(let b=-RAD;b<=RAD;b++)need.push([a*a+b*b,Math.round(22/BLK)+a,Math.round(22/BLK)+b]);need.sort((p,q)=>p[0]-q[0]);
 let n=0;for(const[,i,j]of need){if(Math.abs(i)<=HALF&&Math.abs(j)<=HALF)chunks.set(i+','+j,genChunk(i,j,false));n++;if(n%2===0){fill.style.width=(n/need.length*100)+'%';txt.textContent='Levantando la ciudad… '+Math.round(n/need.length*100)+'%';await wait(16)}}
 $('#loading').classList.add('hide');$('#mbtns').classList.remove('hide')}
window.ART={O:()=>({talk,newPlan,startMission,completeMission,missionTick,missionTarget,bioAt,bioOf,zoneAt,managePop,spawnAround,openDlg,closeDlg,spawnCiv,nearTalk,dlg:()=>dlgNpc,near:()=>talkNear}),enterWorld,WORLDS,PORT,portalShot,hurtBuildings,blocks,holes,mines,altFire,groundH,startWarp,DEAD,BASES,CAT,lexicon,lexCount,extents,G,P,slots,ents,projs,vehs,structs,chunks,keys,makeItem,fuse,localItem,parse,requestCreate,startGame,streamChunks,updCreate,creating:()=>creating,selectSlot,toggleFuse,useVehicle,rideSlot,mountAlly,makeVeh,spawnEnemy,spawnEnt,eItem,tm,update,setSel:i=>{sel=i;refreshVM();slotUI()},hudSlots:slotUI,genChunk,explode,useItem,fireNow:()=>{clicked=true;firing=true}};
requestAnimationFrame(t=>{last=t;frame(t)});boot();
