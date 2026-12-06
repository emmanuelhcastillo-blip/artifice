/* ===== botón anticreación, computadora de cataclismos, titán/dios ===== */
def('boton_anticreacion','Botón anticreación','objeto','consumable','anticreacion boton_rojo borrar_todo limpiar_todo reiniciar_creaciones',[0xd02020,0x22252b,0x8a8f99],{hp:0,spd:0,dmg:0},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.1,0,.7,.2,.7,p.a),Bx(0,.26,0,.6,.1,.6,0x8a8f99),Bx(0,.38,0,.44,.16,.44,p.m),Bx(0,.47,0,.34,.04,.34,0xff6a5a)])],hand:[0,.3,0]}));
def('computadora','Computadora de eventos','objeto','struct','computadora ordenador pc laptop consola_de_eventos panel_cataclismos cataclismos',[0x2a2f3a,0x4aa8ff,0x15181f],{hp:240},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.45,0,1.7,.9,.9,p.m),Bx(0,.92,-.1,1.5,.06,.7,p.d),Bx(0,.97,-.28,1.1,.05,.3,0x3a3f4a),Bx(0,1.5,.2,1.5,.95,.12,0x14171d),Bx(0,1.5,.13,1.3,.78,.04,p.a),Bx(-.4,1.6,.1,.3,.05,.02,0xffffff),Bx(.1,1.45,.1,.6,.05,.02,0xffd24a),Bx(.1,1.3,.1,.8,.04,.02,0xff6a5a),Bx(.7,.2,-.46,.2,.3,.04,0x6aff9a)])]}));
CAT.boton_anticreacion='objeto';CAT.computadora='objeto';BASES.soldado.w=(BASES.soldado.w||'').replace(/\b(persona|humano|hombre)\b/g,'').trim();buildIndex();
function haloParts(parts){const e=extents(parts),r=Math.max(e.w,e.d)*.32,y=e.y1+e.h*.1,bx=[];for(let k=0;k<10;k++){const a=k/10*6.283;bx.push(Bx(Math.cos(a)*r,y,Math.sin(a)*r+(e.z0+e.z1)/2*0,r*.34,e.h*.025+.03,r*.34,0xfff2a0))}
 const out=[Pt('halo',[0,y,0],bx)];if(!parts.some(p=>p.role==='wingL')){const w=e.h*.75,py=e.y0+e.h*.68,pz=(e.z0+e.z1)/2+e.d*.2,mk=sg=>[Bx(sg*(e.w*.3+w/2),py,pz,w,.05,e.h*.5,0xfff6c8),Bx(sg*(e.w*.3+w*.45),py+e.h*.1,pz,w*.7,.05,e.h*.34,0xffe08a),Bx(sg*(e.w*.3+w*.35),py-e.h*.12,pz,w*.55,.05,e.h*.28,0xffffff)];
  out.push(Pt('wingR',[e.w*.3,py,pz],mk(1)),Pt('wingL',[-e.w*.3,py,pz],mk(-1)))}return out}
function antiCreacion(){let n=0;const fx=(x,y,z)=>burst(x,y,z,18,4,.9,.3,[0xffffff,0xb06aff,0x6af0ff],0);
 for(const e of ents.slice())if(e.team==='ally'){fx(e.x,e.y+e.h*.5,e.z);ents.splice(ents.indexOf(e),1);n++}
 for(const v of vehs.slice())if(v.mine&&v!==P.veh){fx(v.x,v.y+1,v.z);vehs.splice(vehs.indexOf(v),1);n++}
 for(const s of structs.slice()){fx(s.x,1,s.z);const i=dyn.indexOf(s.bx);if(i>=0)dyn.splice(i,1);structs.splice(structs.indexOf(s),1);n++}
 G.shake=Math.max(G.shake,.3);sfx('boom');toast(n?'Todo lo que creaste se desvaneció ('+n+')':'No había nada creado',2500)}
/* ---------- cataclismos ---------- */
const EVS={},MET=[],EVL=[['meteoros','Lluvia de meteoritos'],['fuego','Lluvia de fuego'],['tornado','Tornado gigante'],['lluvia','Lluvia extrema'],['rayos','Tormenta de rayos'],['ventisca','Ventisca helada'],['terremoto','Terremoto'],['zombis','Horda de zombis'],['alien','Invasión alienígena'],['monstruos','Ejército de monstruos']];
const MONS=()=>Object.keys(BASES).filter(i=>CAT[i]==='monstruo'&&BASES[i].st.hp<600&&!BASES[i].st.fly);
function evSpawn(id,n,rmin,rmax,hpm){for(let k=0;k<n;k++){const a=rnd()*6.283,r=rmin+rnd()*(rmax-rmin),o={x:P.x+Math.cos(a)*r,z:P.z+Math.sin(a)*r};pushOut(o,1,0);const e=spawnEnt(makeItem(id,{}),'enemy',o.x,o.z,hpm||1);e.ev=1;burst(o.x,.5,o.z,8,3,.5,.2,[0x6aff9a,0xffffff],3)}}
function evCount(){return ents.reduce((a,e)=>a+(e.ev?1:0),0)}
function evToggle(k){if(EVS[k]){delete EVS[k];toast('Evento desactivado')}else{EVS[k]={t:0,a:0,x:P.x+(rnd()-.5)*40,z:P.z+(rnd()-.5)*40,dx:rnd()-.5,dz:rnd()-.5};toast(EVL.find(q=>q[0]===k)[1]+' ACTIVADO',2500);sfx('ready')}}
function evClearAll(){for(const k in EVS)delete EVS[k];MET.length=0;for(const e of ents.slice())if(e.ev){burst(e.x,e.y+e.h*.5,e.z,10,3,.6,.2,[0xffffff,0x9fd0ff],0);ents.splice(ents.indexOf(e),1)}G.storm=0;toast('Todos los eventos desactivados',2500)}
function mkMeteor(sz,fire){const a=rnd()*6.283,r=10+rnd()*40;MET.push({x:P.x+Math.cos(a)*r,y:85+rnd()*20,z:P.z+Math.sin(a)*r,vx:(rnd()-.5)*14,vy:-50-rnd()*20,vz:(rnd()-.5)*14,s:sz,fire})}
function updEvents(dt){if(G.state!=='play'||G.inSpace||SP.on)return;
 for(const e of ents)if(e.god){e.hp=e.max;if(rnd()<dt*45){const a=rnd()*6.283,r=e.r*(.7+rnd()*.7);emit(e.x+Math.cos(a)*r,e.y+rnd()*e.h*1.1,e.z+Math.sin(a)*r,0,.8+rnd()*1.6,0,1.1,.1+e.h*.025,[0xfff2a0,0xffffff,0x9fd0ff,0xe0a0ff][(rnd()*4)|0],-1)}
  if(rnd()<dt*8){const a=G.time*2+rnd()*6;emit(e.x+Math.cos(a)*e.r*1.2,e.y+e.h*1.05,e.z+Math.sin(a)*e.r*1.2,0,0,0,.6,.18,0xffffff,0)}}
 let storm=0;
 if(!P.veh){const c=nearComp();if(c&&Math.hypot(c.x-P.x,c.z-P.z)<5.5){if(!nearT){toast('Mira la computadora y toca FUEGO',2500)}nearT=1}else nearT=0}
 for(const k in EVS){const v=EVS[k];v.t+=dt;v.a-=dt;
  if(k==='meteoros'){storm=Math.max(storm,.6);if(v.a<=0){v.a=.55;mkMeteor(1+rnd()*2,0)}}
  else if(k==='fuego'){storm=Math.max(storm,.5);if(v.a<=0){v.a=.14;mkMeteor(.45,1)}}
  else if(k==='lluvia'||k==='ventisca'){storm=Math.max(storm,k==='lluvia'?.7:.5);const sn=k==='ventisca';for(let i=0;i<(sn?22:18);i++)emit(P.x+(rnd()-.5)*44,P.y+16+rnd()*8,P.z+(rnd()-.5)*44,sn?-9+rnd()*3:0,sn?-5-rnd()*3:-34,sn?3+rnd()*4:0,sn?2.4:.7,sn?.12:.055,sn?0xffffff:0x9fb8d8,0)}
  else if(k==='rayos'){storm=Math.max(storm,.85);if(v.a<=0){v.a=.6+rnd()*1.1;const a=rnd()*6.283,r=6+rnd()*34,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;for(let i=0;i<26;i++)emit(x+(rnd()-.5)*.8,i*3.3,z+(rnd()-.5)*.8,0,0,0,.22+rnd()*.1,.55,i%3?0xcfe8ff:0xffffff,0);
    PL[0]=x;PL[1]=14;PL[2]=z;PL[3]=3.5;G.shake=Math.max(G.shake,.2);explode(x,.5,z,3.6,50,'player');if(Math.hypot(x-P.x,z-P.z)<5)hurtP(30)}}
  else if(k==='terremoto'){G.shake=Math.max(G.shake,.55);if(v.a<=0){v.a=1.1;const a=rnd()*6.283,r=rnd()*30,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;hurtBuildings(x,2,z,9,45);burst(x,.5,z,16,6,1.2,.7,[0x8a7a66,0x6a5a48],-1);sfx('boom')}for(const e of ents)if(!e.fly&&!e.god)e.x+=(rnd()-.5)*dt*3}
  else if(k==='tornado'){storm=Math.max(storm,.8);v.x+=v.dx*dt*5;v.z+=v.dz*dt*5;if(rnd()<dt*.5){v.dx=rnd()-.5;v.dz=rnd()-.5}
   const dP=Math.hypot(v.x-P.x,v.z-P.z);if(dP>90){v.dx=(P.x-v.x)/dP;v.dz=(P.z-v.z)/dP}
   for(let i=0;i<14;i++){const h=rnd()*34,r=2.5+h*.55,a=v.t*5+h*.35+rnd()*.6;emit(v.x+Math.cos(a)*r,h,v.z+Math.sin(a)*r,-Math.sin(a)*5,1.5,Math.cos(a)*5,.7,1.1+h*.03,[0x8a8a8a,0x6a6a6a,0xb4b4b4][(rnd()*3)|0],0)}
   const pull=(o,k2)=>{const ox=o.x,oz=o.z;const dx=o.x-v.x,dz=o.z-v.z,d=Math.hypot(dx,dz)||1;if(d>30)return d;const f=(1-d/30)*k2;o.x+=(-dz/d*9-dx/d*7)*f*dt;o.z+=(dx/d*9-dz/d*7)*f*dt;if(o===P||!o.fly){const q={x:o.x,z:o.z};pushOut(q,o.r||.6,o.y||0);o.x=q.x;o.z=q.z}return d};
   for(const e of ents){if(e.god)continue;const d=pull(e,1);if(d<11)dmgEnt(e,14*dt,[],'event')}
   for(const w of vehs)if(w!==P.veh)pull(w,.8);if(!P.veh){const d=pull(P,.9);if(d<10)hurtP(9*dt)}
   if(v.a<=0){v.a=.5;hurtBuildings(v.x,2,v.z,11,60)}}
  else if(k==='zombis'){if(v.a<=0&&evCount()<40){v.a=2.6;evSpawn('zombi',4,28,46,1)}}
  else if(k==='alien'){storm=Math.max(storm,.2);if(v.a<=0&&evCount()<30){v.a=3.5;evSpawn('alien',3,28,46,1.2)}}
  else if(k==='monstruos'){if(v.a<=0&&evCount()<16){v.a=5;const L=MONS();if(L.length)evSpawn(L[(rnd()*L.length)|0],1,30,50,.8)}}}
 G.storm=(G.storm||0)+(storm-(G.storm||0))*Math.min(1,dt*1.5);
 for(let i=MET.length-1;i>=0;i--){const m=MET[i];if(!m)continue;m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;
  for(let q=0;q<4;q++)emit(m.x+(rnd()-.5)*m.s,m.y+(rnd()-.5)*m.s,m.z+(rnd()-.5)*m.s,(rnd()-.5)*3,(rnd()-.5)*3+4,(rnd()-.5)*3,.45,m.s*(q?.9:1.5),[0xffd36a,0xff7a1a,0xff4a1a,0x555555][q],-1);
  if(m.y<=.6){const R=m.fire?3:4+m.s*2.6;explode(m.x,.5,m.z,R,m.fire?30:80+m.s*20,'player');if(Math.hypot(m.x-P.x,m.z-P.z)<R+2)hurtP(m.fire?10:28);G.shake=Math.max(G.shake,m.fire?.1:.35);MET.splice(i,1)}}}
/* menú */
let evEl=null;
function openEv(){if(typing||G.state!=='play')return;if(!evEl){const st=document.createElement('style');st.textContent='#evm{position:fixed;inset:0;z-index:70;background:rgba(5,8,14,.9);display:flex;flex-direction:column;align-items:center;padding:10px;color:#dfe8f5;font-family:inherit}#evm h2{margin:4px 0 8px;font-size:18px;letter-spacing:2px;color:#6ad0ff}#evg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(96vw,720px);overflow:auto}#evm button{padding:12px 6px;border:1px solid #3a5a7a;background:#14202e;color:#dfe8f5;border-radius:8px;font-size:14px;font-family:inherit}#evm button.on{background:#9a2a1a;border-color:#ff7a5a;color:#fff}#evm .big{margin-top:8px;width:min(96vw,720px);background:#1a3a2a;border-color:#4aff9a}';document.head.appendChild(st);
  evEl=document.createElement('div');evEl.id='evm';evEl.className='hide';document.body.appendChild(evEl)}
 const draw=()=>{evEl.innerHTML='<h2>COMPUTADORA · EVENTOS</h2><div id="evg"></div><button class="big" id="evx">DESACTIVAR TODO EVENTO</button><button class="big" id="evc" style="background:#222;border-color:#666">Cerrar</button>';const g=evEl.querySelector('#evg');
  EVL.forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n+(EVS[k]?' · ACTIVO':'');if(EVS[k])b.className='on';b.onclick=()=>{evToggle(k);draw()};g.appendChild(b)});
  evEl.querySelector('#evx').onclick=()=>{evClearAll();draw()};evEl.querySelector('#evc').onclick=closeEv};
 draw();evEl.classList.remove('hide');typing=true;document.body.classList.add('uiopen');for(const k in keys)keys[k]=false;firing=false;try{document.exitPointerLock&&document.exitPointerLock()}catch(e){LOGE(e)}}
function closeEv(){if(!evEl||evEl.classList.contains('hide'))return;evEl.classList.add('hide');typing=false;document.body.classList.remove('uiopen')}
function resetEvents(){for(const k in EVS)delete EVS[k];MET.length=0;G.storm=0;nearT=0;for(const e of ents.slice())if(e.ev){e.dead=true;removeEnt(e)}closeEv()}
let nearT=0;
function nearComp(){for(const s of structs)if(s.it.id==='computadora'&&Math.hypot(s.x-P.x,s.z-P.z)<5.5)return s;return null}
