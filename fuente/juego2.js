/* ===== juego2: economía (tienda y taller), misiones nuevas, dificultad progresiva, muerte con consecuencia ===== */
const UP={arm:0,dmg:0,reg:0,ene:0};let BAG=null;
const UPG=[{k:'arm',n:'Armadura',d:'Recibes 8 % menos de daño por nivel',p:250},{k:'dmg',n:'Daño',d:'Tus ataques hacen 10 % más por nivel',p:300},{k:'reg',n:'Regeneración',d:'Recuperas vida sola si llevas 5 s sin recibir golpes',p:250},{k:'ene',n:'Energía',d:'La energía se recarga más rápido',p:200}];
const UPMAX=5;
function upSave(){try{localStorage.setItem('art_up',JSON.stringify({up:UP,bag:BAG}))}catch(e){LOGE(e)}}
try{const s=JSON.parse(localStorage.getItem('art_up')||'{}');Object.assign(UP,s.up||{});BAG=s.bag||null}catch(e){LOGE(e)}
const lvl=()=>1+Math.min(1.6,(G.done||0)*.045+(G.world||0)*.12);
{const f=hurtP;hurtP=function(d){return f(d*(1-.08*UP.arm))}}
{const f=dmgEnt;dmgEnt=function(e,d,fx,src){if(src==='player')d*=1+.1*UP.dmg;return f(e,d,fx,src)}}
{const f=spawnEnt;spawnEnt=function(it,team,x,z,hm){const m=(team==='enemy'&&G.open)?lvl():1,e=f(it,team,x,z,(hm||1)*m);if(e&&m>1)e.dmg*=1+(m-1)*.5;return e}}
/* ---- ventana emergente ---- */
let MD=null;
function mdlClose(){if(!MD)return;MD.el.remove();MD=null;G.paused=false;typing=false;document.body.classList.remove('uiopen');try{requestLock()}catch(e){LOGE(e)}}
function mdlOpen(build){if(MD||G.state!=='play'||typing)return;const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:70;background:rgba(5,8,14,.8);display:flex;align-items:center;justify-content:center;color:#fff';
 el.innerHTML='<div style="width:min(94vw,660px);max-height:92vh;overflow:auto;background:#10161f;border:2px solid #ff7a1a;padding:12px 14px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b class="mt" style="letter-spacing:.14em;font-size:15px;color:#ff9a3a"></b><span class="mm" style="font-size:13px;color:#ffd23a"></span></div><div class="ms" style="font-size:11px;opacity:.7;margin:4px 0 8px"></div><div class="mr"></div><div style="text-align:center;margin-top:8px"><button class="btn alt mx" type="button">CERRAR</button></div></div>';
 document.body.appendChild(el);MD={el,build};G.paused=true;typing=true;document.body.classList.add('uiopen');for(const k in keys)keys[k]=false;firing=false;try{document.exitPointerLock&&document.exitPointerLock()}catch(e){LOGE(e)}
 el.querySelector('.mx').addEventListener('click',mdlClose);mdlRender()}
function mdlRender(){if(!MD)return;const b=MD.build(),el=MD.el;el.querySelector('.mt').textContent=b.title;el.querySelector('.mm').textContent='$'+(G.money||0);el.querySelector('.ms').textContent=b.sub||'';
 const r=el.querySelector('.mr');r.innerHTML='';for(const o of b.rows){const bt=document.createElement('button');bt.type='button';bt.className='btn'+(o.dis?' alt':'');bt.style.cssText='display:flex;justify-content:space-between;gap:10px;width:100%;margin:4px 0;text-align:left;font-size:12px;'+(o.dis?'opacity:.5':'');
  bt.innerHTML='<span><b>'+o.n+'</b><br><small style="opacity:.8">'+(o.d||'')+'</small></span><b style="white-space:nowrap">'+o.p+'</b>';bt.addEventListener('click',()=>{if(o.dis){toast(o.why||'No disponible',1400);return}o.fn();upSave();mdlRender()});r.appendChild(bt)}}
const pr10=v=>Math.round(v/10)*10;
function openTaller(){mdlOpen(()=>({title:'TALLER DE LA PLAZA',sub:'Mejoras permanentes (nivel máx. '+UPMAX+') y servicios',rows:[
 ...UPG.map(u=>{const L=UP[u.k],c=u.p*(L+1);return{n:u.n+' · nivel '+L+'/'+UPMAX,d:u.d,p:L>=UPMAX?'MÁX':'$'+c,dis:L>=UPMAX||(G.money||0)<c,why:L>=UPMAX?'Ya está al máximo':'Te faltan $'+(c-(G.money||0)),fn(){G.money-=c;UP[u.k]++;sfx('ready');toast(u.n+' sube a nivel '+UP[u.k],1800)}}}),
 {n:'Curación completa',d:'Salud y energía al máximo',p:'$40',dis:(G.money||0)<40,why:'Necesitas $40',fn(){G.money-=40;P.hp=100;G.energy=100;sfx('ready')}},
 {n:'Recarga de munición',d:'Todas tus armas al máximo',p:'$60',dis:(G.money||0)<60,why:'Necesitas $60',fn(){G.money-=60;for(const sl of slots){const g=sl&&(sl.gun||(sl.it&&sl.it.gun));if(g&&g.ammoMax>0)sl.ammo=g.ammoMax}sfx('ready')}}]}))}
function openTienda(R){const T=SHOPT[R.t],ids=T.ids.filter(i=>BASES[i]);
 mdlOpen(()=>({title:T.n,sub:T.k==='h'?'Comida y medicinas':'Elige lo que quieres comprar',rows:T.k==='h'?[{n:'Comida y medicinas',d:'Salud y energía al máximo',p:'$'+T.p,dis:(G.money||0)<T.p,why:'Necesitas $'+T.p,fn(){G.money-=T.p;P.hp=100;G.energy=100;sfx('ready')}}]:
  ids.map(id=>{const c=pr10(T.p*(.7+(hstr(id)%100)/100*1.1)),nm=BASES[id].n||id;return{n:nm,d:BASES[id].k==='vehicle'?'Aparece en la puerta':BASES[id].k==='creature'?'Mascota aliada':'Se guarda en tu inventario',p:'$'+c,dis:(G.money||0)<c,why:'Te faltan $'+(c-(G.money||0)),fn(){let it;try{it=makeItem(id,{})}catch(e){toast('No hay stock ahora');return}G.money-=c;sfx('ready');
   if(BASES[id].k==='vehicle'){const v=makeVeh(it,R.door[0],R.door[1],R.yaw,{pop:.5});toast('Compraste: '+it.name+' · en la puerta',2400)}
   else if(BASES[id].k==='creature'){const e=spawnEnt(it,'ally',R.door[0],R.door[1],1);e.name=null;toast('Tu nueva mascota: '+it.name,2400)}
   else{giveItem(it);toast('Compraste: '+it.name,2200)}}}})}))}
{const f=updShops;updShops=function(dt){const prev=inShop;f(dt);if(G.open&&G.world===0&&!P.veh&&!inShop&&Math.hypot(P.x,P.z)<14){if(prev!=='TALLER')toast('TALLER · toca COMPRAR para mejorar tu personaje',2600);inShop='TALLER'}}}
{const f=buyShop;buyShop=function(){if(!inShop)return;if(inShop==='TALLER')return openTaller();const R=SHOPS.get(inShop);if(R)openTienda(R)}}
/* ---- muerte con consecuencia ---- */
{const f=die;die=function(){const m0=G.money||0,px=P.x,pz=P.z,op=G.open,w=G.world||0,r=f();if(op&&m0>=30){const lost=Math.floor(m0*.35);G.money=m0-lost;BAG={x:px,z:pz,a:lost,w};upSave();setTimeout(()=>toast('Perdiste $'+lost+' · recupera tu bolsa donde caíste (luz dorada)',4200),1200)}return r}}
/* ---- ciclo por frame ---- */
{const f=updEvents;updEvents=function(dt){f(dt);if(G.state!=='play'||G.paused||P.hp<=0)return;
 if(G.open&&UP.reg&&G.time-(P.lastHit||-99)>5&&P.hp<100)P.hp=Math.min(100,P.hp+UP.reg*.7*dt);if(UP.ene)G.energy=Math.min(100,G.energy+UP.ene*3.5*dt);
 if(BAG&&BAG.w===(G.world||0)&&Math.hypot(BAG.x-P.x,BAG.z-P.z)<2.8){G.money=(G.money||0)+BAG.a;toast('Recuperaste tu bolsa · +$'+BAG.a,2400);sfx('ready');BAG=null;upSave()}}}
{const f=killEnt;killEnt=function(e,src){if(src==='player'&&e.team==='enemy'&&!e.ev&&!e.dead&&G.open&&rnd()<.45){try{const sl=slots[sel],g=sl&&(sl.gun||(sl.it&&sl.it.gun));if(g&&g.ammoMax>0&&sl.ammo<g.ammoMax){sl.ammo=Math.min(g.ammoMax,sl.ammo+Math.ceil(g.ammoMax*.15));toast('Botín: munición',700)}}catch(x){LOGE(x)}}return f(e,src)}}
{const f=drawOpen;drawOpen=function(){f();if(!G.open)return;const t=TIME,E=(x,y,z,ry,sx,sy,sz,r,g,b)=>{trs(Mt,x,y+terrenoY(x,z),z,ry,0,sx,sy,sz);/* sobre el suelo real: en Matanzas el terreno está a ~18 m y las marcas quedaban enterradas, solo asomaba la columna */gl.uniformMatrix4fv(U.uM,false,Mt);setU(2,0,1,r,g,b,0);unitBox.draw()};
 if(BAG&&BAG.w===(G.world||0)){E(BAG.x,.8+Math.sin(t*3)*.15,BAG.z,t*2,.5,.5,.5,1,.8,.2);E(BAG.x,30,BAG.z,0,.3,60,.3,1,.82,.2)}
 if(G.world===0)E(0,12,0,0,.25,24,.25,1,.5,.1);const m=G.mis;if(m&&m.type==='defender'&&m.ph===1)for(let k=0;k<10;k++){const a=k*.628;E(m.x+Math.cos(a)*30,5,m.z+Math.sin(a)*30,0,.35,10,.35,.4,.8,1)}}}
{const f=openRadar;openRadar=function(dot){f(dot);if(BAG&&BAG.w===(G.world||0))dot(BAG.x,BAG.z,'#ffd23a',6)}}
/* ---- misiones nuevas ---- */
function planNuevo(){const L=lvl(),t=['defender','jefe','rescate','persecucion','defender','jefe','rescate','persecucion'][(rnd()*8)|0];let p=null;
 if(t==='defender'){const pl=findPlace(null,110,280)||{x:P.x+140,z:P.z};p={type:'defender',x:pl.x,z:pl.z,ph:0,t:0,dur:60,reward:Math.round(240+L*30),title:'Defender la zona',text:'Un grupo de saqueadores quiere tomar '+dirTxt(pl.x,pl.z)+' ('+zoneAt(pl.x,pl.z).toLowerCase()+'). Ve al punto y resiste 60 segundos: no te alejes.'}}
 else if(t==='jefe'){const pl=findPlace(null,190,340)||{x:P.x+200,z:P.z};p={type:'cazar',boss:1,n:2,x:pl.x,z:pl.z,reward:Math.round(420+L*45),title:'Jefe del campamento',text:'Un monstruo gigante manda sobre un campamento '+dirTxt(pl.x,pl.z)+'. Derrótalo a él y a su escolta.'}}
 else if(t==='rescate'){const pl=findPlace(null,150,300)||{x:P.x-170,z:P.z};p={type:'rescate',x:pl.x,z:pl.z,n:3,reward:Math.round(260+L*30),title:'Rescate',text:'Secuestraron a alguien '+dirTxt(pl.x,pl.z)+'. Elimina a los guardias y acércate a liberarlo.'}}
 else{const pl=findPlace(null,45,70)||{x:P.x+60,z:P.z};p={type:'persecucion',x:pl.x,z:pl.z,t:0,limit:90,reward:Math.round(200+L*25),title:'Atrapa al ladrón',text:'¡Me robaron! El ladrón huye cerca de aquí, '+dirTxt(pl.x,pl.z)+'. Alcánzalo antes de que se pierda (90 s). Un vehículo ayuda.'}}
 p.text='«'+p.text+' Te pago $'+p.reward+'.»';return p}
{const f=newPlan;newPlan=function(g,fT){const p=f(g,fT);if(p&&!fT&&p.story==null&&rnd()<.55)try{return planNuevo()}catch(e){LOGE(e)}return p}}
const MBOSS=['behemot','coloso_de_piedra','dragon','titan','kraken','hidra'];
function guardSpot(m,r){for(let t=0;t<8;t++){const x=m.x+(rnd()-.5)*r,z=m.z+(rnd()-.5)*r;if(freeSpot(x,z,1.2))return[x,z]}return[m.x,m.z]}
{const f=startMission;startMission=function(p,g){f(p,g);const m=G.mis;if(!m)return;try{
 if(m.type==='cazar'&&m.boss&&m.story==null){const id=MBOSS.find(i=>BASES[i])||'behemot',b=spawnEnt(makeItem(id,{size:1,traits:[],style:[],titan:1}),'enemy',m.x,m.z,6);if(b){b.idle=70;m.foes.push(b);m.title='Jefe: sigue vivo'}}
 else if(m.type==='rescate'){m.foes=[];const ids=['ladron','vaquero','pirata'];for(let k=0;k<m.n;k++){const[x,z]=guardSpot(m,16),e=spawnEnt(eItem(ids[(rnd()*3)|0]),'enemy',x,z,1.1);e.idle=40;m.foes.push(e)}
  const[x,z]=guardSpot(m,6),c=spawnCiv(CIVS[(rnd()*CIVS.length)|0],x,z,{name:'Rehén'});c.stay=true;c.keep=true;c.recv=true;m.recv=c;m.x=x;m.z=z}
 else if(m.type==='persecucion'){const[x,z]=guardSpot(m,10),e=spawnCiv('ladron',x,z,{animal:true});e.keep=true;e.hp=e.max=45;e.name=null;m.thief=e}}catch(e){LOGE(e)}}}
{const f=missionTarget;missionTarget=function(){const m=G.mis;if(m){if(m.type==='defender')return m.ph===0?{x:m.x,z:m.z}:null;if(m.type==='rescate'){let b=null,bd=1e9;for(const e of m.foes)if(ents.includes(e)){const d=d2(e,P);if(d<bd){bd=d;b=e}}return b?{x:b.x,z:b.z}:m.recv?{x:m.recv.x,z:m.recv.z}:null}
  if(m.type==='persecucion')return m.thief&&ents.includes(m.thief)?{x:m.thief.x,z:m.thief.z}:null}return f()}}
{const f=missionTick;missionTick=function(){const m=G.mis;if(m){
 if(m.type==='defender'){const d=Math.hypot(m.x-P.x,m.z-P.z);if(m.ph===0){m.title='Ve al punto de defensa';if(d<14){m.ph=1;m.foes=[];toast('¡Resiste 60 segundos!',2200);G.shake=.6}}
  else{m.t+=.15;m.out=d>32?(m.out||0)+.15:0;if(m.out>8){failMission('Abandonaste la zona. Misión fallida.');for(const e of m.foes)removeEnt(e);return}
   m.foes=m.foes.filter(e=>ents.includes(e));m.sp=(m.sp||0)-.15;if(m.sp<=0&&m.foes.length<3+Math.floor(lvl()*1.5)){m.sp=4.5;const a=rnd()*6.283,x=m.x+Math.cos(a)*34,z=m.z+Math.sin(a)*34;if(freeSpot(x,z,1.2)){const e=spawnEnt(eItem(['ladron','vaquero','pirata'][(rnd()*3)|0]),'enemy',x,z,1);if(e){e.idle=0;m.foes.push(e)}}}
   m.title='Defender: '+Math.max(0,Math.ceil(m.dur-m.t))+' s'+(m.out>0?' · ¡vuelve a la zona!':'');if(m.t>=m.dur){for(const e of m.foes)removeEnt(e);completeMission()}return}return}
 if(m.type==='rescate'){const left=m.foes.filter(e=>ents.includes(e)).length;if(!ents.includes(m.recv)){failMission('El rehén murió. Misión fallida.');return}m.title='Rescate: '+(left?left+' guardias':'acércate al rehén');if(!left&&Math.hypot(m.recv.x-P.x,m.recv.z-P.z)<6){toast('¡Rehén liberado!',2000);completeMission()}return}
 if(m.type==='persecucion'){m.t+=.15;const e=m.thief;if(!ents.includes(e)){completeMission();return}asustarCivil(e,P.x,P.z,3);if(m.t>m.limit||Math.hypot(e.x-P.x,e.z-P.z)>170){removeEnt(e);failMission('El ladrón escapó.');return}m.title='Ladrón: '+Math.round(Math.hypot(e.x-P.x,e.z-P.z))+' m · '+Math.max(0,Math.ceil(m.limit-m.t))+' s';return}}
 f()}}
/* ---- mundos alienígenas: tráfico propio ---- */
{const f=manageVehs;manageVehs=function(){if(!G.world||G.world<=0)return f();const amb=vehs.filter(v=>v.ambient);for(const v of amb)if(v!==P.veh&&Math.hypot(v.x-P.x,v.z-P.z)>240)vehs.splice(vehs.indexOf(v),1);
 if(amb.length<4&&!G.noVeh)for(let t=0;t<8;t++){const a=rnd()*6.283,d=45+rnd()*90,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;if(Math.abs(x)>LIM-20||Math.abs(z)>LIM-20||!freeSpot(x,z,2.4))continue;
  const id=['buggy','kart','jeep','carrito_golf'].find(i=>BASES[i]&&rnd()<.5)||'buggy',v=makeVeh(makeItem(id,{}),x,z,rnd()*6.283);if(v){v.ambient=true}break}}}
/* ---- fachadas y azoteas modeladas ---- */
{const f=bld;bld=function(WG,PG,x,z,w,d,h,col){const r=f(WG,PG,x,z,w,d,h,col);try{bldExtras(PG,x,z,w,d,h,col)}catch(e){LOGE(e)}return r}}
