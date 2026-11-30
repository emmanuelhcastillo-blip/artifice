/* ---- MEJORAS: historia, guardado, pausa, vibración, álbum, variedad ---- */
if(GFX.vib===undefined)GFX.vib=true;if(GFX.bs===undefined)GFX.bs=1;
const vibr=ms=>{try{if(GFX.vib&&navigator.vibrate)navigator.vibrate(ms)}catch(e){LOGE(e)}};
{const _ag=applyGfx;applyGfx=function(){_ag();try{document.documentElement.style.setProperty('--bs',GFX.bs||1)}catch(e){LOGE(e)}}}
applyGfx();
/* álbum */
const ALB={s:new Set(),n(){return this.s.size},add(it){if(!it||!it.name)return;const k=(it.id||it.name)+'|'+it.name;if(this.s.has(k))return;this.s.add(k);const n=this.s.size;if(n>1&&n%10===0&&G.open){const r=n*5;G.money=(G.money||0)+r;toast('ÁLBUM · '+n+' cosas descubiertas · +$'+r,4000)}}};
{const _gi=giveItem;giveItem=function(it){_gi(it);try{ALB.add(it)}catch(e){LOGE(e)}}}
/* guardado completo */
const HIS={on:false,ch:0,fin:0};
function serItem(it){try{return JSON.parse(JSON.stringify(it,(k,v)=>(k==='meshes'||k==='meshesLo')?undefined:v))}catch(e){return null}}
function saveAll(){if(typeof NET!=='undefined'&&NET.on)return;try{const o={v:2,sel,money:G.money||0,done:G.done||0,st:HIS,alb:[...ALB.s].slice(-1500),slots:slots.map(s=>s&&s.parts?serItem(s):null)};localStorage.setItem('art_save2',JSON.stringify(o))}catch(e){LOGE(e)}}
let _loaded=null;function loadAll(){try{_loaded=JSON.parse(localStorage.getItem('art_save2')||'null')}catch(e){_loaded=null}
 if(!_loaded)return;try{if(_loaded.st)Object.assign(HIS,_loaded.st);(_loaded.alb||[]).forEach(k=>ALB.s.add(k))}catch(e){LOGE(e)}}
loadAll();
function restoreSlots(){if(!_loaded||!_loaded.slots||!_loaded.slots.some(s=>s))return;
 _loaded.slots.forEach((s,i)=>{if(s&&s.parts&&s.parts.length){s.meshes=null;s.meshesLo=null;slots[i]=s}});
 setTimeout(()=>{for(const s of slots)if(s)try{ensureMeshes(s)}catch(e){LOGE(e)}try{refreshVM();slotUI()}catch(e){LOGE(e)}},50);sel=Math.min(5,_loaded.sel||0)}
/* pausa al salir */
function autoPause(){if(G.state==='play'&&!G.paused&&!typing){G.paused=true;$('#pause').classList.remove('hide')}saveAll();saveOpen()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()});window.addEventListener('pagehide',autoPause);
setInterval(()=>{if(G.state==='play'&&!G.paused&&G.open)saveAll()},15000);
/* vibración */
{let lh=100;setInterval(()=>{if(G.state!=='play'){lh=P.hp;return}if(P.hp<lh-2)vibr(P.hp<25?[60,40,60]:45);lh=P.hp},120);
 const _ex=explode;explode=function(x,y,z,R,...r){if(Math.hypot(x-P.x,z-P.z)<R*3+6)vibr(35);return _ex(x,y,z,R,...r)}}
/* ingresos y variedad */
{const _ke=killEnt;killEnt=function(e,src){if(src==='player'&&e.team==='enemy'&&!e.ev&&!e.dead&&G.open){const r=3+Math.min(40,Math.round((e.it&&e.it.st?e.it.st.hp:30)/12));G.money=(G.money||0)+r;G.killsM=(G.killsM||0)+1}return _ke(e,src)}}
const TINTS=[[1,1,1],[1.12,.95,.9],[.9,1.08,.92],[.92,.98,1.14],[1.1,1.06,.86],[1.0,.88,1.1],[.88,.92,.9],[1.15,1.1,1.05]];
{const _sp=spawnEnt;spawnEnt=function(it,team,x,z,hm){const e=_sp(it,team,x,z,hm);try{if(e&&team!=='ally'&&!e.ev&&!it.god&&!(it.titan)){if(!e.sc)e.sc=.88+rnd()*.26;if(!e.tint)e.tint=TINTS[(rnd()*TINTS.length)|0]}}catch(x){LOGE(x)}return e}}
/* ---- MODO HISTORIA ---- */
const CH=[
 {t:'crear',k:'creature',n:'Despierta, Artífice',x:'Llegaste justo a tiempo. Aquí quien sabe pedir, crea. Toca CREAR, escribe «perro» (o lo que quieras) y tendrás una criatura. Hazlo y vuelve.'},
 {t:'fusionar',n:'La mezcla',x:'Ahora lo importante: la FUSIÓN. Crea dos cosas, elige las dos y se mezclan en una nueva. Prueba «dragón tiburón» o crea dos y fusiónalas.'},
 {t:'crear',k:'vehicle',n:'Ruedas',x:'La ciudad es grande. Crea un vehículo (un «auto», una «moto») y súbete con MONTAR. Es el primer paso para llegar lejos.'},
 {t:'cazar',c:3,n:'Los primeros bandidos',x:'Unos bandidos asustan a la gente de las afueras. Tres. Acaba con ellos con lo que hayas creado.'},
 {t:'entrega',n:'Una carta urgente',x:'Alguien espera noticias del Consejo. Lleva esta carta y habla con esa persona.'},
 {t:'demoler',n:'Abrir paso',x:'La vieja torre tapa el camino del tren. Derriba edificios con explosivos o armas pesadas.'},
 {t:'carrera',n:'La carrera del Consejo',x:'El Consejo reta a un Artífice a una carrera. Gana y te respetarán.'},
 {t:'tesoro',n:'El mapa dorado',x:'Mi abuelo dejó un mapa del tesoro del Consejo. Síguelo hasta la luz dorada.'},
 {t:'cazar',c:8,n:'La banda del Titán',x:'Se juntó una banda entera, ocho, con un líder terrible. Esta vez ve preparado: fusiona, mejora, trae lo mejor que hayas creado.'},
 {t:'cazar',c:5,boss:1,n:'EL GUARDIÁN FINAL',x:'Es él: el Guardián de piedra que nadie ha vencido. Crea algo épico («dragón dios», «titán»…) y derríbalo. Todo lo que aprendiste, ahora.'}];
function chapBanner(t,ms){const el=document.getElementById('chap');if(!el)return;el.innerHTML=t;el.classList.add('on');setTimeout(()=>el.classList.remove('on'),ms||3600)}
function storyPlan(g){if(!HIS.on||!G.open)return null;const c=CH[HIS.ch];if(!c)return null;
 const T=c.t==='crear'?'crear':c.t,p=newPlan(g,T==='crear'?'x':c.t==='fusionar'?'fusionar':c.t)||null;if(!p)return null;
 if(c.t==='crear'){p.type='crear';p.kind=c.k;p.fuse=0;p.reward=100;p.title='Crea '+({creature:'una criatura',vehicle:'un vehículo'}[c.k])}
 if(c.c&&p.type==='cazar'){p.n=c.c;p.reward=150+c.c*40}
 if(c.t==='fusionar'){p.type='crear';p.kind='creature';p.fuse=1;p.reward=150}
 p.reward=Math.max(p.reward||0,100+HIS.ch*60);p.story=HIS.ch;p.boss=c.boss?1:p.boss;p.title='Cap. '+(HIS.ch+1)+' · '+c.n;
 p.text='«'+c.x+' Te pago $'+p.reward+'.»';return p}
{const _sm=startMission;startMission=function(p,g){const m0=p;_sm(p,g);const m=G.mis;if(m&&m.story!=null){chapBanner('CAPÍTULO '+(m.story+1)+' de '+CH.length+'<br><span style="font-size:15px;font-weight:400">'+CH[m.story].n+'</span>');
  if(CH[m.story].boss&&m.type==='cazar'){try{const id=BASES.coloso_de_piedra?'coloso_de_piedra':'behemot';const b=spawnEnt(makeItem(id,{size:1,traits:[],style:[],titan:1}),'enemy',m.x,m.z,10);if(b){b.idle=60;m.foes.push(b);m.title='Jefe: sigue vivo'}}catch(e){LOGE(e)}}}}}
function storyDone(m){if(!m||m.story==null||!HIS.on)return;HIS.ch=m.story+1;
 if(HIS.ch>=CH.length){HIS.fin=1;HIS.on=false;G.money=(G.money||0)+1500;chapBanner('HISTORIA COMPLETADA<br><span style="font-size:15px;font-weight:400">Eres un verdadero Artífice · +$1500 · el mundo sigue abierto</span>',6000)}
 else setTimeout(()=>toast('Capítulo '+HIS.ch+' completo. Habla con Marta para el siguiente.',4500),2200);
 saveAll();saveOpen()}
{const _sg=startGame;startGame=function(mode){BHs.length=0;_sg(mode);if(mode==='open'&&!NET.on){restoreSlots();if(HIS.on&&!HIS.fin)setTimeout(()=>chapBanner('MODO HISTORIA<br><span style="font-size:15px;font-weight:400">Capítulo '+(HIS.ch+1)+' de '+CH.length+' · habla con Marta</span>',4500),800)}}}
document.getElementById('bStory').addEventListener('click',()=>{HIS.on=true;if(HIS.fin){HIS.fin=0;HIS.ch=0}saveAll();startGame('open')});
document.getElementById('bOpen').addEventListener('click',()=>{HIS.on=false},true);
/* pre-horneado en reposo (evita tirones) */
setTimeout(()=>{const ids=['ladron','vaquero','pirata'];let i=0;const f=()=>{if(i>=ids.length||G.state==='play')return;try{ensureMeshes(eItem(ids[i]))}catch(e){LOGE(e)}i++;setTimeout(f,400)};f()},4000);
/* ---- policía: al morir se acaba la persecución ---- */
{const _die=die;die=function(){for(const e of ents.slice())if(e.police)removeEnt(e);for(let i=projs.length-1;i>=0;i--)if(projs[i].team==='enemy')projs.splice(i,1);G.heat=0;G.polGrace=10;return _die()}}
/* ---- CLIMA ---- */
const WXT={despejado:{n:'Despejado',w:34,d:0,f:0},nublado:{n:'Nublado',w:20,d:.45,f:.1},lluvia:{n:'Lluvia',w:18,d:.6,f:.35,rain:1},niebla:{n:'Niebla',w:10,d:.3,f:1},tormenta:{n:'Tormenta',w:9,d:.9,f:.5,rain:1.8,th:1},nieve:{n:'Nevada',w:9,d:.35,f:.5,snow:1}};
const WX={t:'despejado',left:45,th:8,fl:0,pts:[]};G.wxd=0;G.wxf=0;
function wxPick(){let tot=0;for(const k in WXT)tot+=WXT[k].w;let r=Math.random()*tot;for(const k in WXT){r-=WXT[k].w;if(r<=0)return k}return'despejado'}
const wxc=document.getElementById('wx'),wxg=wxc.getContext('2d');
function wxResize(){wxc.width=innerWidth>>1;wxc.height=innerHeight>>1}wxResize();addEventListener('resize',wxResize);
function wxUpd(dt){const play=G.state==='play'&&!SP.on,T=WXT[play?WX.t:'despejado'];
 if(play&&!G.paused){WX.left-=dt;if(WX.left<=0){const n=wxPick();if(n!==WX.t){WX.t=n;toast('Clima: '+WXT[n].n,2500)}WX.left=70+Math.random()*100}}
 const k=Math.min(1,dt*.5);G.wxd+=(T.d-G.wxd)*k;G.wxf+=(T.f-G.wxf)*k;
 if(play&&T.th&&!G.paused){WX.th-=dt;if(WX.th<=0){WX.th=5+Math.random()*10;WX.fl=1;const a=Math.random()*6.283,dd=20+Math.random()*40,x=P.x+Math.cos(a)*dd,z=P.z+Math.sin(a)*dd;
  try{tracers.push({a:[x,60,z],b:[x,0,z],t:.18,c:0xffffff,w:.25});explode(x,0,z,3,25,'enemy',true)}catch(e){LOGE(e)}
  setTimeout(()=>{try{noise(1.4,.3,380);tone(70,28,1,'sawtooth',.08)}catch(e){LOGE(e)}vibr(60)},300+dd*8)}}
 WX.fl=Math.max(0,WX.fl-dt*2.2);
 const W=wxc.width,H=wxc.height;wxg.clearRect(0,0,W,H);if(!play)return;
 const rn=T.rain||0,sn=T.snow||0;
 if(G.wxd>.05||G.wxf>.05){wxg.fillStyle='rgba(120,135,150,'+(G.wxf*.22+G.wxd*.1).toFixed(3)+')';wxg.fillRect(0,0,W,H)}
 const want=Math.round((rn*70+sn*60)),ps=WX.pts;while(ps.length<want)ps.push({x:Math.random()*W,y:Math.random()*H,v:.8+Math.random()*.6});if(ps.length>want)ps.length=want;
 if(rn){wxg.strokeStyle='rgba(190,210,235,.55)';wxg.lineWidth=1;wxg.beginPath();for(const p of ps){p.y+=p.v*dt*(H*1.6);p.x-=p.v*dt*30;if(p.y>H){p.y=-12;p.x=Math.random()*W}wxg.moveTo(p.x,p.y);wxg.lineTo(p.x+2,p.y+9*p.v)}wxg.stroke()}
 else if(sn){wxg.fillStyle='rgba(255,255,255,.85)';for(const p of ps){p.y+=p.v*dt*H*.12;p.x+=Math.sin(p.y*.05+p.v*9)*dt*14;if(p.y>H){p.y=-4;p.x=Math.random()*W}wxg.fillRect(p.x,p.y,1+p.v,1+p.v)}}
 if(WX.fl>0){wxg.fillStyle='rgba(235,240,255,'+(WX.fl*.55).toFixed(3)+')';wxg.fillRect(0,0,W,H)}}
{const _dl=dayLabel;dayLabel=function(){const s=_dl();return G.state==='play'&&!SP.on&&WX.t!=='despejado'?s+' · '+WXT[WX.t].n.toUpperCase():s}}
/* ---- efectos de armas por categoría ---- */
Object.assign(ELCOL,{aturdir:0xfff27a,atraer:0x7a3aff,repeler:0x7affff,gravedad:0xb06aff,sangrado:0xc01428,acido:0x9aff2a,vampirico:0xff3a7a,llamada:0xcfe8ff});
function nearby(e,R){return ents.filter(o=>o!==e&&o.team===e.team&&Math.hypot(o.x-e.x,o.z-e.z)<R)}
{const _dm=dmgEnt;dmgEnt=function(e,d,fx,src){const hp0=e.hp;_dm(e,d,fx,src);if(!fx||!fx.length||e.god||e.team==='ally'&&src!=='ally')return;
  const f=fx.join(' ');const R=(n)=>{burst(e.x,e.y+(e.h||1)*.6,e.z,n,3,.5,.14,[ELCOL[fx[0]]||0xffffff],4)};
  if(f.includes('aturdir')){e.stunT=2.2;e.slow=2.2;R(8)}
  if(f.includes('atraer')){for(const o of nearby(e,11)){o.pull={x:e.x,z:e.z,t:.7}}e.stunT=.8;R(14)}
  if(f.includes('repeler')){const a=Math.atan2(e.z-P.z,e.x-P.x);for(const o of [e,...nearby(e,5)]){o.kb={vx:Math.cos(a)*22,vz:Math.sin(a)*22,t:.3};if(!o.fly)o.vy=Math.max(o.vy||0,5)}R(10)}
  if(f.includes('gravedad')){for(const o of [e,...nearby(e,6)]){if(!o.fly){o.vy=Math.max(o.vy||0,13)}o.stunT=1.6;o.slow=1.6}R(12)}
  if(f.includes('sangrado')){e.bleed={t:5,d:Math.max(2,d*.12)};R(5)}
  if(f.includes('acido')){e.acid={t:4,d:Math.max(3,d*.2)};R(6)}
  if(f.includes('vampirico')&&src==='player'){P.hp=Math.min(100,P.hp+Math.max(2,(hp0-e.hp)*.3));R(6)}
  if(f.includes('llamada')&&e.hp>0){const x=e.x,z=e.z;setTimeout(()=>{try{tracers.push({a:[x,70,z],b:[x,0,z],t:.2,c:0xffffff,w:.3});explode(x,0,z,3.6,d*1.4,'player',true)}catch(q){LOGE(q)}},450)}}}
function fxTick(dt){if(G.state!=='play'||G.paused)return;for(const e of ents){
  if(e.stunT>0){e.stunT-=dt;e.mv=0}
  if(e.pull&&e.pull.t>0){e.pull.t-=dt;const dx=e.pull.x-e.x,dz=e.pull.z-e.z,l=Math.hypot(dx,dz)||1;if(l>1.2){e.x+=dx/l*14*dt;e.z+=dz/l*14*dt}}
  if(e.kb&&e.kb.t>0){e.kb.t-=dt;e.x+=e.kb.vx*dt;e.z+=e.kb.vz*dt}
  for(const k of['bleed','acid']){const b=e[k];if(b&&b.t>0){b.t-=dt;b.a=(b.a||0)+dt;if(b.a>=.5){b.a=0;e.hp-=b.d*(k==='acid'?1:.6);e.flash=.06;if(e.hp<=0&&!e.dead)killEnt(e,'player');else if(rnd()<.5)burst(e.x,e.y+(e.h||1)*.5,e.z,2,1.5,.4,.12,[k==='acid'?0x9aff2a:0xc01428],6)}}}}}
{const _ue=updEvents;updEvents=function(dt){_ue(dt);fxTick(dt);wxUpd(dt)}}
/* armas nuevas */
{const gm=(len,bar,bw,bh,ex)=>p=>gunModel(p,{len,bar,bw,bh,...ex});
 W2('taser','Taser','taser pistola_electrica paralizador aturdidor',[0xe8e0b0,0xfff27a],{dmg:10,rate:2.5,ammoMax:40,spread:.01,pellets:1,range:35,proj:'hit',fx:'aturdir'},gm(.34,.16,.1,.14,{id:'pistola'}));
 W2('canon_agujero','Cañón de agujero negro','canon_agujero cañon_agujero_negro pistola_agujero_negro atractor magneto canon_gravitatorio imán iman',[0x2a2438,0x7a3aff],{dmg:8,rate:1.4,ammoMax:30,spread:.01,pellets:1,range:90,proj:'rocket',splash:2,fx:'atraer'},gm(.7,.4,.14,.2,{mag:0,id:'bazuca'}));
 W2('onda','Cañón de onda','onda canon_de_onda onda_de_choque repulsor',[0xb8c4d0,0x7affff],{dmg:15,rate:1.2,ammoMax:30,spread:.12,pellets:5,range:22,proj:'hit',fx:'repeler'},gm(.55,.32,.13,.18,{id:'escopeta'}));
 W2('gravedad','Pistola de gravedad','gravedad pistola_gravedad antigravedad levitar',[0x6a5a8a,0xb06aff],{dmg:6,rate:2,ammoMax:40,spread:.01,pellets:1,range:60,proj:'hit',fx:'gravedad'},gm(.4,.2,.1,.15,{id:'pistola'}));
 W2('ballesta_serrada','Ballesta serrada','ballesta_serrada sierra_ballesta cortadora desangrar',[0x5a3a22,0xc01428],{dmg:30,rate:1.6,ammoMax:30,spread:.01,pellets:1,range:90,proj:'hit',fx:'sangrado'},gm(.6,.3,.1,.14,{id:'pistola'}));
 W2('escupe_acido','Escupe-ácido','escupe_acido acido lanzaacido lanzador_acido corrosivo',[0x4a6a2a,0x9aff2a],{dmg:12,rate:6,ammoMax:160,spread:.05,pellets:1,range:30,proj:'flame',fx:'acido'},gm(.5,.3,.12,.16,{id:'pistola'}));
 W2('rifle_vampirico','Rifle vampírico','rifle_vampirico vampirico vampiro_rifle sifon sifón',[0x3a0a1a,0xff3a7a],{dmg:22,rate:5,ammoMax:100,spread:.02,pellets:1,range:110,proj:'hit',fx:'vampirico'},gm(.8,.4,.1,.16,{mag:1,stock:1,id:'a'}));
 W2('baliza_orbital','Baliza orbital','baliza_orbital orbital satelite satélite rayo_orbital laser_orbital',[0xcfd6de,0xcfe8ff],{dmg:60,rate:.8,ammoMax:12,spread:0,pellets:1,range:300,proj:'hit',fx:'llamada'},gm(.9,.5,.12,.18,{stock:1,scope:1,id:'francotirador'}));
 buildIndex()}
/* ---- decoración extra del mundo (formas redondeadas y más variedad) ---- */
function extraDecor(PG,bx,r,cx,cz){const T=WORLD.tc||[0x8a5a36,0x4ab04a,0x6cc04a],lf=T[1],dk=shade(lf,.75);
 const prp=(k,x,z)=>{const q=r();if(!pOK(x,z,k===7||k===8?5:k===6?1.6:k===10?2:1,'p'+k))return;switch(k){
  case 0:bushSc(PG,x,z,lf,.9+q*.4);break;
  case 1:pr(PG,x,.16,z,1.1,.7,1.1,0xb8714a,.4);pr(PG,x,.8,z,.9,.6,.9,lf,.4);for(let n=0;n<3;n++)pr(PG,x+(n-1)*.28,1.3,z+(n%2-.5)*.3,.3,.3,.3,[0xf06aa8,0xf5d23a,0xffffff][n],.15);break;
  case 2:hydrantSc(PG,x,z);break;
  case 3:benchSc(PG,x,z,Math.PI+(Math.abs(x-cx)>Math.abs(z-cz)?(x>cx?Math.PI/2:-Math.PI/2):(z>cz?0:Math.PI)));break;
  case 4:binSc(PG,x,z);break;
  case 5:for(let n=0;n<3;n++)pr(PG,x+n*.9,.16,z,.3,.8,.3,n%2?0xf2c94c:0x3a4250,.14);break;
  case 6:rockSc(PG,x,z,.7+q*1.1);break;
  case 7:{const s=.8+q*.5;treeSc(PG,x,z,s,[T[0],lf,T[2]||lf]);bx.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4,h:5});break}
  case 8:{const s=.8+q*.5;pr(PG,x,.16,z,.6*s,2.8*s,.6*s,0xd8d0c0,.28);pr(PG,x,2.8*s,z,3.2*s,2.6*s,3.2*s,[0xf5a0c8,0xf6d060,0xe08a4a,lf][(q*4)|0],1.3*s);bx.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4,h:3});break}
  case 9:pr(PG,x,.16,z,2.2,.5,2.2,0xcfd6de,.2);pr(PG,x,.6,z,1.7,.3,1.7,0x6fd0f0,.1);pr(PG,x,.6,z,.3,1.1,.3,0xe8eef4,.1);break;
  case 10:pb(PG,x,.16,z,.1,1.8,.1,0x3a4250);for(let n=0;n<4;n++)pr(PG,x+Math.cos(n*1.57)*.55,1.9,z+Math.sin(n*1.57)*.55,.6,.2,.6,[0xe0412f,0xf5d23a,0x2f7de0,0x3fb04a][n],.1);pr(PG,x,.16,z,.5,.3,.5,0x6a7480,.14);break;
  case 11:pr(PG,x,.16,z,1.3,.28,1.3,0x8a7a5a,.12);for(let n=0;n<4;n++)pr(PG,x+(n%2-.5)*.7,.4,z+((n/2|0)-.5)*.7,.3,.3+(n%3)*.15,.3,[0xe05a4a,0xf0e0c0][n%2],.14);break}};
 const city=G.world===0||!G.world,CK=[0,2,3,4,7,0,3,4];for(let n=0;n<6;n++){const k=city?CK[(r()*8)|0]:(r()*12)|0,side=r()<.5,off=(r()<.5?-1:1)*(15.2+r()*1.2),t=(r()-.5)*29,x=side?cx+off:cx+t,z=side?cz+t:cz+off;prp(k,x,z)}}
{const _dc=decor;decor=function(PG,bx,r,cx,cz){_dc(PG,bx,r,cx,cz);try{extraDecor(PG,bx,r,cx,cz)}catch(e){LOGE(e)}}}
/* ---- edificios dañados por etapas (se van rompiendo a trozos) ---- */
function bldDmg(WG,PG,x,z,w,d,h,col,fr,key){const M=3.2,nx=Math.max(1,Math.round(w/M)),nz=Math.max(1,Math.round(d/M)),fl=Math.max(2,Math.round(h/3.4)),fh=h/fl,cw=w/nx,cd=d/nz,hs=hstr(key);
 const rn=(a,b,c)=>{let t=(hs^Math.imul(a+1,374761393)^Math.imul(b+1,668265263)^Math.imul(c+1,2147483647))>>>0;t=Math.imul(t^(t>>>15),2246822519);t=Math.imul(t^(t>>>13),3266489917);return((t^(t>>>16))>>>0)/4294967296};
 let hm=0;
 for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){const edge=(a===0||b===0||a===nx-1||b===nz-1)?1:.7;let kh=fl;
  for(let f=0;f<fl;f++){const p=Math.min(1,fr*(.35+1.25*f/fl))*edge*1.35;if((f>0||fr>.8)&&rn(a,b,f)<p){kh=f;break}}
  if(fr<.9)kh=Math.max(1,kh);const hh=kh*fh;if(hh<=.01)continue;hm=Math.max(hm,hh);
  const x0=x-w/2+a*cw,z0=z-d/2+b*cd;box(WG,x0,0,z0,x0+cw,hh,z0+cd,col,{wall:1,top:false,lo:.68});
  if(kh<fl)rbox(PG,x0+.1,hh,z0+.1,x0+cw-.1,hh+.28+rn(a,b,99)*.5,z0+cd-.1,shade(col,.5),{lo:1,r:.12,seg:1});
  else rbox(PG,x0-.1,hh,z0-.1,x0+cw+.1,hh+.4,z0+cd+.1,shade(col,.68),{lo:1,r:.2,seg:1})}
 for(let n=0,N=Math.round(3+fr*14);n<N;n++){const s=.5+rn(n,7,3)*1.4,e=rn(n,1,5)<.5;pb(PG,e?x+(rn(n,2,2)<.5?-1:1)*(w/2+.6+rn(n,3,3)*1.4):x+(rn(n,4,4)-.5)*w,.16,e?z+(rn(n,5,5)-.5)*d:z+(rn(n,6,6)<.5?-1:1)*(d/2+.6+rn(n,8,8)*1.4),s,.3+rn(n,9,9)*.9,s*(.6+rn(n,10,10)*.8),shade(col,.4+rn(n,11,11)*.5))}
 return Math.max(hm,.8)}
/* ---- AGUJERO NEGRO ---- */
const BHs=[];let bhSph=null,bhRing=null;
function bhInit(){if(bhSph)return;const mk=(boxes,k)=>({kind:'creature',parts:[{role:'body',pv:[0,0,0],boxes}],meshes:null,id:k});
 bhSph=mk([[0,0,0,2,2,2,0x030306,0]]);const rb=[];for(let n=0;n<16;n++){const a=n/16*6.283;rb.push([Math.cos(a)*1.9,0,Math.sin(a)*1.9,.55,.16,.55,n%3?0xff9a30:0xffe090,0])}for(let n=0;n<12;n++){const a=n/12*6.283+.2;rb.push([Math.cos(a)*2.7,0,Math.sin(a)*2.7,.4,.12,.4,n%2?0xb04aff:0xff5a2a,0])}
 bhRing=mk(rb);ensureMeshes(bhSph);ensureMeshes(bhRing)}
function spawnBH(x,y,z){bhInit();if(BHs.length>=2)BHs.shift();BHs.push({x,y:Math.max(2.5,y),z,t:0,life:6.5,R:17,bt:0,rot:0});burst(x,y,z,24,8,.6,.3,[0xb04aff,0xffd070,0x000000],0);try{sfx('boom');tone(60,25,1.2,'sawtooth',.07)}catch(e){LOGE(e)}G.shake=Math.max(G.shake||0,.5)}
function drawBH(){if(!BHs.length)return;for(const b of BHs){if(behind(b.x,b.z,8))continue;const f=b.t<.5?b.t/.5:b.t>b.life-.7?Math.max(.01,(b.life-b.t)/.7):1,k=(1+.06*Math.sin(b.t*14))*f*1.1;
  trs(Mq,b.x,b.y,b.z,b.rot,0,k,k,k);drawItem(bhSph,Mq,null,0);TN=[1.7,1.4,1.9];trs(Mq,b.x,b.y,b.z,b.rot*2.2,.38,k*1.15,k*.8,k*1.15);drawItem(bhRing,Mq,null,0);TN=[1,1,1]}}
function bhTick(dt){bhProps(dt);for(let i=BHs.length-1;i>=0;i--){const b=BHs[i];b.t+=dt;b.rot+=dt*2.4;const f=b.t<.6?b.t/.6:b.t>b.life-.7?Math.max(0,(b.life-b.t)/.7):1,R=b.R*f;
  if(b.t>=b.life){burst(b.x,b.y,b.z,40,12,.9,.4,[0xb04aff,0xffd070,0xffffff],0);G.shake=Math.max(G.shake||0,.7);try{noise(.8,.25,900)}catch(e){LOGE(e)}BHs.splice(i,1);continue}
  for(let n=0;n<7;n++){const a=Math.random()*6.283,r=3+Math.random()*(R-3),sp=7+(1-r/R)*10,tx=-Math.sin(a),tz=Math.cos(a);emit(b.x+Math.cos(a)*r,b.y+(Math.random()-.5)*r*.4,b.z+Math.sin(a)*r,tx*sp-Math.cos(a)*sp*.7,-(Math.random()-.3)*1,tz*sp-Math.sin(a)*sp*.7,.55,.18+Math.random()*.2,[0xb04aff,0xffa040,0x6a3aff,0xffe9a0][(Math.random()*4)|0],0)}
  const pull=(o,s)=>{const dx=b.x-o.x,dz=b.z-o.z,l=Math.hypot(dx,dz)||.01;if(l>R)return l;const k=(s*(1.2-l/R)*dt);o.x+=dx/l*k+(-dz/l)*k*.5;o.z+=dz/l*k+(dx/l)*k*.5;return l};
  for(const e of ents.slice()){if(e.god||e.dead||e.hp<=0)continue;const l=pull(e,13);if(l<R){e.stunT=.3;e.mv=0;e.vy=0;e.y+=(Math.max(0,b.y-(e.h||1)*.5)-e.y)*Math.min(1,dt*(2+6*(1-l/R)));if(l<2.2){dmgEnt(e,70*dt+e.hp*.12*dt*6,[],'player');if(e.hp<=0&&!e.dead)killEnt(e,'player')}}}
  for(const v of vehs.slice()){if(v===P.veh)continue;const l=pull(v,9);if(l<R)v.y=Math.min(b.y,(v.y||0)+dt*3);if(l<R*.5)dmgVeh(v,45*dt,'player');if(l<2.4){if(v.parked)PARKDEAD.add(v.parked);spawnDebris(v.x,b.y,v.z,2,1,2,0x8a8a8a,8,6);const j=vehs.indexOf(v);if(j>=0)vehs.splice(j,1)}}
  {const l=Math.hypot(b.x-P.x,b.z-P.z);if(l<9&&!P.veh){const k=(2.5+4*(1-l/9))*dt,dx=b.x-P.x,dz=b.z-P.z;P.x+=dx/l*k;P.z+=dz/l*k;if(l<2.2)P.hp-=25*dt}}
  for(const f2 of DB){const dx=b.x-f2.x,dy=b.y-f2.y,dz=b.z-f2.z,l=Math.hypot(dx,dy,dz)||.01;if(l<R+4){f2.rest=0;const s=(26+30*(1-l/R))*dt;f2.vx+=dx/l*s+(-dz/l)*s*.4;f2.vy+=dy/l*s+22*dt;f2.vz+=dz/l*s+(dx/l)*s*.4;if(l<1.6)f2.l=0}}
  b.bt-=dt;if(b.bt<=0){b.bt=.3;hurtBuildings(b.x,2,b.z,R*.75,38);for(let n=0;n<5;n++){const a=Math.random()*6.283,r=5+Math.random()*Math.max(1,R*.6);spawnDebris(b.x+Math.cos(a)*r,1+Math.random()*7,b.z+Math.sin(a)*r,1.5,1.5,1.5,[0x9a9aa4,0x8a7a6a,0xb0a090][n%3],2,3)}}
 }}
{const _up=updProj;let trk=[];updProj=function(dt){for(const p of projs)if(p.team==='player'&&p.fx&&p.fx.includes('atraer')&&!p._t){p._t=1;trk.push(p)}for(const p of trk){p.lx=p.x;p.ly=p.y;p.lz=p.z}_up(dt);trk=trk.filter(p=>{if(projs.includes(p))return true;spawnBH(p.x,p.y,p.z);return false})}}
{const _ft=fxTick;fxTick=function(dt){_ft(dt);if(G.state==='play'&&!G.paused)bhTick(dt)}}
/* ---- props rompibles / absorbibles ---- */
const PHP=new Map(),PHPmax={roca:200,bala:60,cont:260,tree:70,palm:60,lamp:40,p0:20,p1:25,p2:35,p3:30,p4:25,p5:30,p6:220,p7:80,p8:60,p9:80,p10:35,p11:25};
function pOK(x,z,h,t){const key=CKEY+':'+(pkn++);if(DEADP.has(key))return false;PKR.push({key,x,z,h,t});return true}
function propsNear(x,z,R){const ci=Math.round(x/BLK),cj=Math.round(z/BLK),o=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=chunks.get((ci+a)+','+(cj+b));if(!c||!c.props)continue;for(const p of c.props)if(!DEADP.has(p.key)&&Math.hypot(p.x-x,p.z-z)<R)o.push(p)}return o}
function propAt(x,y,z){let b=null,bd=1.6;for(const p of propsNear(x,z,2.2)){const d=Math.hypot(p.x-x,p.z-z);if(d<bd&&y<p.h+.5){bd=d;b=p}}return b}
const REGQ=new Set();
function dmgProp(p,d){if(DEADP.has(p.key))return;const hp=(PHP.get(p.key)??(PHPmax[p.t]||40))-d;PHP.set(p.key,hp);const leaf=/tree|palm|p7|p8|p0/.test(p.t);
 burst(p.x,Math.min(p.h,1.5),p.z,5,3.5,.6,.16,leaf?[0x4ab04a,0x2f8a3a,0x8a5a36]:[0xbbbbbb,0x888888],10);
 if(hp<=0)killProp(p)}
function killProp(p){if(DEADP.has(p.key))return;DEADP.add(p.key);PHP.delete(p.key);const tree=/tree|palm|p7|p8/.test(p.t),h=p.h;
 if(tree){spawnDebris(p.x,h*.35,p.z,.8,h*.6,.8,0x7a5230,6,6);spawnDebris(p.x,h*.8,p.z,2.6,h*.5,2.6,WORLD.tc?WORLD.tc[1]:0x4ab04a,10,7)}
 else spawnDebris(p.x,h*.5,p.z,1.2,h*.8,1.2,p.t==='lamp'?0x3a4250:p.t==='p6'?0x8d949c:0xb8714a,8,6);
 if(p.t==='lamp')burst(p.x,h,p.z,10,5,.5,.12,[0xfff2a8,0xffffff],6);
 const c=chunks.get(p.key.split(':')[0]);if(c)REGQ.add(c)}
function regenQ(){if(!REGQ.size)return;const c=REGQ.values().next().value;REGQ.delete(c);const k=c.i+','+c.j;if(chunks.get(k)!==c)return;disposeChunk(c);const nc=genChunk(c.i,c.j,true);nc.t=1;chunks.set(k,nc)}
function bhProps(dt){for(const b of BHs){const R=b.R*.7;let n=0;for(const p of propsNear(b.x,b.z,R)){if(n>=3)break;if(Math.random()<dt*2.2+.04*(1-Math.hypot(p.x-b.x,p.z-b.z)/R)){killProp(p);n++}}}}
/* ---- daño de vehículos estilo GTA ---- */
const PARKED=new Map(),PARKDEAD=new Set(),PTINT=[[1.1,.5,.45],[.5,.7,1.2],[1.1,1,.5],[.5,1,.6],[1,1,1],[.4,.4,.45],[1.25,1.25,1.25],[.8,.55,1.1]];
function dmgVeh(v,d,src){if(!v||v.wreck||v.god||d<=0)return;v.mhp=v.mhp||v.hp||60;v.hp-=d;const r=v.hp/v.mhp;
 if(r<.7&&!v.s1){v.s1=1;burst(v.x,(v.y||0)+1.3,v.z,22,5,.9,.12,[0xbfe8ff,0xffffff,0x8fd0f0],14);try{noise(.3,.12,7000);tone(2400,900,.15,'square',.03)}catch(e){LOGE(e)}}
 if(r<.4&&!v.s2){v.s2=1;v.tint=[.6,.55,.5];burst(v.x,(v.y||0)+1,v.z,10,4,.7,.3,[0x444444,0x777777],-2);try{sfx('hit')}catch(e){LOGE(e)}}
 if(r<.18&&!v.s3){v.s3=1;v.exT=.5}
 if(v.hp<=0)wreckVeh(v,src);else burst(v.x,(v.y||0)+1,v.z,4,3,.35,.1,[0xffd070,0xdddddd],8)}
function wreckVeh(v,src){if(v.wreck)return;v.wreck=1;v.hp=0;v.tint=[.17,.15,.14];v.fireT=14;v.max=0;v.speed=0;if(v.parked)PARKDEAD.add(v.parked);
 const e=v.it.ext||{w:2,d:4};explode(v.x,(v.y||0)+1,v.z,6,70,src==='enemy'?'enemy':'player',false,2);spawnDebris(v.x,(v.y||0)+1,v.z,e.w,1.2,e.d,0x505058,16,13);spawnDebris(v.x,(v.y||0)+.5,v.z,e.w,.6,e.d,0x1a1a1a,6,9);
 burst(v.x,(v.y||0)+1,v.z,45,10,1.1,.7,[0xff7a1a,0xffd24a,0x333333],-1);G.shake=Math.max(G.shake||0,.8);vibr(80);if(P.veh===v){try{dismount()}catch(x){LOGE(x)}P.hp-=30}}
{const _ex=explode;explode=function(x,y,z,R,dmg,team,...r){if(R>=2.5&&dmg>0){const RR=R*1.4;for(const v of vehs.slice()){const d=Math.hypot(v.x-x,v.z-z);if(d<RR&&!v.wreck)dmgVeh(v,dmg*(1-d/RR),team==='enemy'?'enemy':'player')}
  for(const p of propsNear(x,z,R*1.2))dmgProp(p,dmg*1.2*(1-Math.hypot(p.x-x,p.z-z)/(R*1.3)))}
 return _ex(x,y,z,R,dmg,team,...r)}}
function vehFx(dt){for(const v of vehs){if(!(v.s2||v.wreck))continue;v.sm=(v.sm||0)-dt;if(v.sm<=0){v.sm=.1;const y=(v.y||0)+1.2;emit(v.x+(Math.random()-.5),y,v.z+(Math.random()-.5),(Math.random()-.5),2.5+Math.random()*2,(Math.random()-.5),1.2,.35+Math.random()*.3,[0x333333,0x555555,0x222222][(Math.random()*3)|0],-1);
   if(v.s3||v.fireT>0)emit(v.x+(Math.random()-.5)*1.4,y-.2,v.z+(Math.random()-.5)*1.4,0,3,0,.6,.3,[0xff7a1a,0xffd24a,0xff4a1a][(Math.random()*3)|0],-2)}
  if(v.wreck){if(v.fireT>0)v.fireT-=dt}
  else if(v.s3){v.exT-=dt;if(v.exT<=0){v.exT=.9+Math.random()*1.3;const x=v.x+(Math.random()-.5)*2,z=v.z+(Math.random()-.5)*2;explode(x,(v.y||0)+1,z,1.8,6,'player',true,0);burst(x,(v.y||0)+1,z,14,6,.5,.3,[0xff7a1a,0xffd24a,0xffffff],-1);try{sfx('boom')}catch(e){LOGE(e)}vibr(35);G.shake=Math.max(G.shake||0,.25);dmgVeh(v,v.mhp*.07,'player')}}}}
/* coches estacionados reales */
function parkTick(){if(G.state!=='play'||G.world>0||G.paused)return;const cap=G.open?9:4;let cnt=0;
 for(const v of vehs.slice())if(v.parked){if(!vehs.includes(v))continue;if(v!==P.veh&&Math.hypot(v.x-P.x,v.z-P.z)>130&&!v.wreck){vehs.splice(vehs.indexOf(v),1);PARKED.delete(v.parked)}else cnt++}
 for(const [k,v] of PARKED)if(!vehs.includes(v))PARKED.delete(k);
 if(cnt>=cap)return;const ci=Math.round(P.x/BLK),cj=Math.round(P.z/BLK);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=chunks.get((ci+a)+','+(cj+b));if(!c||!c.park)continue;for(const s of c.park){const key=c.i+','+c.j+':'+s.k;if(PARKED.has(key)||PARKDEAD.has(key))continue;if(Math.hypot(s.x-P.x,s.z-P.z)>75||cnt>=cap)continue;
  const h=hstr(key),it=eItem(CARS[h%CARS.length]);if(!freeSpot(s.x,s.z,1.4))continue;const v=makeVeh(it,s.x,s.z,s.yaw,{pop:1});if(v){v.parked=key;v.tint=PTINT[(h>>3)%PTINT.length];v.mhp=v.hp;PARKED.set(key,v);cnt++}}}}
{const _ft2=fxTick;let pt=0;fxTick=function(dt){_ft2(dt);if(G.state!=='play'||G.paused)return;regenQ();vehFx(dt);pt-=dt;if(pt<=0){pt=.7;parkTick()}}}
{const _sg2=startGame;startGame=function(m){PARKED.clear();PARKDEAD.clear();DEADP.clear();PHP.clear();REGQ.clear();_sg2(m)}}
{const _ew=enterWorld;enterWorld=function(...a){DEADP.clear();PHP.clear();PARKED.clear();PARKDEAD.clear();REGQ.clear();BHs.length=0;return _ew(...a)}}
/* ---- rendimiento móvil: modo de efectos ligero ---- */
{const lo=isTouch?1:0;if(GFX.lo===undefined)GFX.lo=0;
 PRESETS.bajo.lo=1;PRESETS.medio.lo=0;PRESETS.alto.lo=0;PRESETS.ultra.lo=0;PRESETS.auto.lo=0}
/* ---- calles: pasos de cebra, tapas de alcantarilla, bordillos ---- */
function streetDecor(PG,r,cx,cz){const ix=cx+22,iz=cz+22,W=0xf4f4f0;
 for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]){for(let k=0;k<8;k++){const o=(k-3.5)*1;if(dz===0)pb(PG,ix+dx*7.4,.012,iz+o,2.4,.012,.55,W);else pb(PG,ix+o,.012,iz+dz*7.4,.55,.012,2.4,W)}
  if(dz===0)pb(PG,ix+dx*10.4,.012,iz,.4,.012,8,W);else pb(PG,ix,.012,iz+dz*10.4,8,.012,.4,W)}
 pr(PG,cx+19.5+r()*5,.006,cz+r()*30-15,1,.03,1,0x2b2d32,.4);pr(PG,cx+r()*30-15,.006,cz+19.5+r()*5,1,.03,1,0x2b2d32,.4);
 for(const s of[-1,1]){pb(PG,cx+s*16.6,.17,cz,.35,.1,30,0xaeb4ba);pb(PG,cx,.17,cz+s*16.6,30,.1,.35,0xaeb4ba)}
 if(Math.max(Math.abs(cx),Math.abs(cz))<HALF*BLK-1)roadDetail(PG,r,cx,cz)}
{const _ed=extraDecor;extraDecor=function(PG,bx,r,cx,cz){_ed(PG,bx,r,cx,cz);if(G.world===0||!G.world)try{streetDecor(PG,r,cx,cz)}catch(e){LOGE(e)}}}
/* ---- modelado: refinamiento general de criaturas y armas ---- */
