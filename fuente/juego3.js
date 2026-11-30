/* ===== juego3: partidas guardadas, inicio de historia con guía, barrios distintos ===== */
{const f=zoneAt;zoneAt=function(x,z){const s=f(x,z);if(G.world>0||!G.open||s==='COSTA'||s==='PLAZA CENTRAL')return s;const i=Math.round(x/BLK),j=Math.round(z/BLK);{const bo=bioOf(i,j);if(bo!=='centro'&&bo!=='urbano')return s}return barrio(i,j).n}}
/* ---- partidas ---- */
const SLK=['art_save2','art_open','art_up','art_lore'];let CURS=-1;
const slotsGet=()=>{try{const a=JSON.parse(localStorage.getItem('art_slots')||'[]');return[0,1,2].map(i=>a[i]||null)}catch(e){return[null,null,null]}};
const slotsSet=a=>{try{localStorage.setItem('art_slots',JSON.stringify(a))}catch(e){LOGE(e);toast('No hay espacio para guardar',2500)}};
function slotWrite(){if(CURS<0)return;try{const k={};for(const n of SLK)k[n]=localStorage.getItem(n);const ma=JSON.parse(k.art_open||'{}'),li=JSON.parse(k.art_lore||'{}'),a=slotsGet();
 a[CURS]={t:Date.now(),k,info:(HIS.on?'Historia · Cap. '+(HIS.ch+1)+'/'+CH.length:HIS.fin?'Historia completada':'Mundo abierto')+' · $'+(ma.money||0)+' · Fragmentos '+((li.got||[]).length)+'/'+FRAG.length};slotsSet(a);localStorage.setItem('art_last',CURS)}catch(e){LOGE(e)}}
function slotSync(){if(CURS<0||NET.on)return;try{saveAll();saveOpen();upSave();loreSave()}catch(e){LOGE(e)}slotWrite()}
setInterval(()=>{if(G.state==='play'&&!G.paused&&G.open)slotSync()},12000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)slotSync()});addEventListener('pagehide',slotSync);
function resetMem(){for(const n of SLK)try{localStorage.removeItem(n)}catch(e){LOGE(e)}_loaded=null;Object.assign(HIS,{on:false,ch:0,fin:0});ALB.s.clear();for(const k in UP)UP[k]=0;BAG=null;LORE.got=[];LORE.intro=0;G.money=0;G.done=0;slots.fill(null);sel=0}
function newGame(story,i){resetMem();HIS.on=!!story;CURS=i;if(story)saveAll();startGame('open');setTimeout(slotSync,2500)}
function loadGame(i){const s=slotsGet()[i];if(!s)return;resetMem();try{for(const n of SLK){if(s.k[n]==null)localStorage.removeItem(n);else localStorage.setItem(n,s.k[n])}}catch(e){LOGE(e)}
 loadAll();try{const u=JSON.parse(s.k.art_up||'{}');Object.assign(UP,u.up||{});BAG=u.bag||null}catch(e){LOGE(e)}try{const l=JSON.parse(s.k.art_lore||'{}');LORE.got=l.got||[];LORE.intro=l.intro||0}catch(e){LOGE(e)}
 CURS=i;startGame('open');setTimeout(slotSync,2500)}
/* ---- menú de inicio ---- */
{const css=document.createElement('style');css.textContent='#mbtns{display:none!important}#mm{margin:10px 0}#mm .btn{display:block;width:100%;margin:6px 0;text-align:left}#mm small{display:block;opacity:.75;font-weight:400;font-size:11px;margin-top:2px}#mm .row3{display:flex;gap:6px}#mm .row3 .btn{margin:6px 0}';document.head.appendChild(css)}
const mm=document.getElementById('mm');
function mmBtn(t,sub,fn,alt,dis){const b=document.createElement('button');b.type='button';b.className='btn'+(alt?' alt':'');b.innerHTML=t+(sub?'<small>'+sub+'</small>':'');if(dis){b.style.opacity='.45'}else b.addEventListener('click',fn);mm.appendChild(b);return b}
function mmMain(){mm.innerHTML='';const S=slotsGet(),last=+(localStorage.getItem('art_last')||-1),has=S.some(x=>x);
 if(has){const li=S[last]?last:S.findIndex(x=>x);mmBtn('CONTINUAR','Ranura '+(li+1)+' · '+S[li].info,()=>loadGame(li))}
 mmBtn('NUEVA PARTIDA','Historia o mundo abierto',mmNew);
 mmBtn('CARGAR PARTIDA',has?'Elige una de tus 3 ranuras':'Aún no hay partidas guardadas',mmLoad,true,!has);
 mmBtn('SUPERVIVENCIA','Oleadas sin guardado',()=>document.getElementById('bSurv').click(),true);
 mmBtn('ENTRENAMIENTO','Prueba tus creaciones sin riesgo',()=>document.getElementById('bTrain').click(),true)}
function mmNew(){mm.innerHTML='';mmBtn('HISTORIA','Empiezas en la plaza con Marta, que te guía. Capítulos, lore y final',()=>mmSlot(true));mmBtn('MUNDO ABIERTO','Sin guía: explora, crea y haz misiones a tu ritmo',()=>mmSlot(false));mmBtn('‹ ATRÁS','',mmMain,true)}
function mmSlot(story){mm.innerHTML='';const S=slotsGet();mmBtn('Elige dónde guardar tu partida','',()=>{},true,true);
 S.forEach((s,i)=>{let armed=false;const b=mmBtn('RANURA '+(i+1)+(s?' · SOBRESCRIBIR':' · vacía'),s?s.info:'',()=>{if(s&&!armed){armed=true;b.innerHTML='¿SEGURO? Se pierde la partida de la ranura '+(i+1)+'<small>Toca otra vez para confirmar</small>';return}newGame(story,i)});});
 mmBtn('‹ ATRÁS','',mmNew,true)}
function mmLoad(){mm.innerHTML='';const S=slotsGet();
 S.forEach((s,i)=>{if(!s){mmBtn('RANURA '+(i+1)+' · vacía','',()=>{},true,true);return}
  const w=document.createElement('div');w.className='row3';const b=document.createElement('button');b.type='button';b.className='btn';b.style.flex='1';b.innerHTML='RANURA '+(i+1)+'<small>'+s.info+' · '+new Date(s.t).toLocaleString('es')+'</small>';b.addEventListener('click',()=>loadGame(i));
  const x=document.createElement('button');x.type='button';x.className='btn alt';x.textContent='BORRAR';let ar=false;x.addEventListener('click',()=>{if(!ar){ar=true;x.textContent='¿SEGURO?';return}const a=slotsGet();a[i]=null;slotsSet(a);mmLoad()});w.append(b,x);mm.appendChild(w)});
 mmBtn('‹ ATRÁS','',mmMain,true)}
{let done=false;const iv=setInterval(()=>{const mb=document.getElementById('mbtns');if(!done&&mb&&!mb.classList.contains('hide')){done=true;mmMain();clearInterval(iv)}},300)}
/* ---- menú principal desde la pausa ---- */
{const pn=document.querySelector('#pause .panel');if(pn){const b=document.createElement('button');b.type='button';b.className='btn alt';b.textContent='MENÚ PRINCIPAL (guarda y sale)';b.style.marginTop='12px';b.addEventListener('click',e=>{e.stopPropagation();slotSync();location.reload()});pn.appendChild(b)}}
/* ---- inicio de historia: lugar fijo y guía que camina contigo ---- */
function storyStart(){Object.assign(P,{x:0,z:15,vx:0,vz:0,yaw:.25,pitch:0,veh:null});const m=ents.find(e=>e.name==='Marta');
 if(m){m.x=4.5;m.z=9.5;m.guide=true;m.stay=true;m.keep=true;m.yaw=Math.atan2(-(P.x-m.x),-(P.z-m.z))}
 setTimeout(()=>chapBanner('PLAZA DE HÁLITO<br><span style="font-size:15px;font-weight:400">Marta te espera junto a la fuente</span>',4200),600)}
{const f=startGame;startGame=function(mode){f(mode);if(mode==='open'&&!NET.on&&HIS.on&&!HIS.fin)storyStart()}}
{const f=updCivil;updCivil=function(e,dt){if(e.guide&&HIS.on&&!e.talking&&!(e.fleeT>0)){const d=d2(e,P);if(d>70){e.x=P.x+3;e.z=P.z+3;return}
  if(d>4.8){const sp=d>18?9:4.8,dx=P.x-e.x,dz=P.z-e.z,l=Math.hypot(dx,dz)||1;e.x+=dx/l*sp*dt;e.z+=dz/l*sp*dt;e.mv=sp;try{pushOut(e,.5,0)}catch(x){}const ty=Math.atan2(-dx,-dz);let df=ty-e.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));e.yaw+=df*Math.min(1,dt*8);return}
  e.mv=0;const ty=Math.atan2(-(P.x-e.x),-(P.z-e.z));let df=ty-e.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));e.yaw+=df*Math.min(1,dt*5);return}return f(e,dt)}}
/* ---- límite del mapa en la historia: crece con los capítulos ---- */
const storyR=()=>HIS.on&&G.open&&(G.world||0)===0&&!HIS.fin?110+HIS.ch*30:1e9;
{const f=findPlace;findPlace=function(bn,mn,mx){const R=storyR();if(R>1e8)return f(bn,mn,mx);for(let t=0;t<25;t++){const p=f(bn,mn,mx);if(p&&Math.hypot(p.x,p.z)<R-20)return p}
  for(let t=0;t<40;t++){const a=rnd()*6.283,d=30+rnd()*(R-60),x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.hypot(x-P.x,z-P.z)>Math.min(mn,50))return{x,z}}return null}}
let bndT=0,mtT=40;const MARTAL=['Antes de los Ecos esta calle era una biblioteca. Las palabras se guardaban en los muros.','¿Ves esa luz morada? Es un Fragmento: un recuerdo que el Consejo no logró borrar.','Todo lo que creas lo presta el mundo. Trátalo bien.','Las tiendas aceptan «precio», la única palabra que el Consejo dejó circular.','El Archivo guarda tus Fragmentos. Pásate cuando tengas varios.','Si ves una torre vieja, no te acerques todavía. Falta mucho para eso.'];
{const f=updEvents;updEvents=function(dt){f(dt);if(G.state!=='play'||G.paused||P.hp<=0)return;const R=storyR();
 if(R<1e8){const d=Math.hypot(P.x,P.z);if(d>R){const k=(R-1)/d,tgt=P.veh||P;tgt.x*=k;tgt.z*=k;P.x*=P.veh?1:1;if(P.veh){P.x=P.veh.x;P.z=P.veh.z;P.veh.speed*=.2}bndT-=dt;if(bndT<=0){bndT=3;toast('Marta: «Aún no. Primero termina lo que tenemos entre manos; el resto de Hálito se abrirá contigo.»',3500)}}
  mtT-=dt;if(mtT<=0){mtT=55+rnd()*40;const m=ents.find(e=>e.guide);if(m&&d2(m,P)<14&&!G.mis&&!MD)toast('Marta: «'+MARTAL[(rnd()*MARTAL.length)|0]+'»',5000)}}}}
