/* ===== juego4: interfaz narrativa con retratos, luz dinámica, partículas, esquiva ===== */
/* ---- estilos ---- */
{const css=document.createElement('style');css.textContent=`
#cap{position:fixed;left:50%;bottom:10px;transform:translate(-50%,16px);width:min(62vw,470px);display:flex;gap:10px;align-items:center;background:linear-gradient(90deg,#0b1220f2,#162338e6);border:1px solid #ff9a3a66;border-left:4px solid #ff9a3a;border-radius:6px;padding:7px 12px 7px 7px;color:#fff;z-index:38;opacity:0;transition:.35s;pointer-events:none;box-shadow:0 6px 24px #000a}
#cap.on{opacity:1;transform:translate(-50%,0)}#cap svg{width:54px;height:54px;flex:none;border-radius:50%;background:#1c2740;border:2px solid #ff9a3a}
#cap b{display:block;font-size:11px;letter-spacing:.16em;color:#ff9a3a;margin-bottom:2px}#cap span{font-size:14px;line-height:1.3}
#fgt{position:fixed;top:12px;left:50%;transform:translate(-50%,-30px);display:flex;gap:10px;align-items:center;background:linear-gradient(90deg,#1a1030f2,#2a1650e6);border:1px solid #b36bff88;border-radius:30px;padding:6px 18px 6px 8px;color:#fff;z-index:38;opacity:0;transition:.4s;pointer-events:none;box-shadow:0 0 22px #8a4aff66}
#fgt.on{opacity:1;transform:translate(-50%,0)}#fgt svg{width:40px;height:40px;flex:none}#fgt b{display:block;font-size:10px;letter-spacing:.18em;color:#c9a0ff}#fgt span{font-size:14px}
#cin{position:fixed;inset:0;z-index:80;display:none;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#1b2640 0,#070b14 70%);color:#fff;text-align:center;padding:0 8vw}
#cin.on{display:flex}#cin svg.em{width:min(26vh,150px);height:min(26vh,150px);animation:cp 4s ease-in-out infinite}@keyframes cp{50%{transform:scale(1.07) rotate(4deg);filter:drop-shadow(0 0 18px #ff9a3a)}}
#cin p{font-size:clamp(16px,3.6vh,24px);line-height:1.4;max-width:640px;min-height:2.8em;margin:2.2vh 0 0;opacity:0;transition:opacity .8s}#cin p.on{opacity:1}
#cin .ds{display:flex;gap:8px;margin-top:2vh}#cin .ds i{width:8px;height:8px;border-radius:50%;background:#ffffff33}#cin .ds i.on{background:#ff9a3a}
#cin button{position:absolute;right:16px;bottom:14px;background:none;border:1px solid #ffffff55;color:#fff;padding:7px 16px;border-radius:20px;font:600 12px sans-serif;letter-spacing:.12em}
#cin h2{font-size:12px;letter-spacing:.4em;color:#ff9a3a;margin:0 0 1.4vh;font-weight:600}`;document.head.appendChild(css)}
const el0=(id)=>{let e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;document.body.appendChild(e)}return e};
const SVG={
 marta:'<svg viewBox="0 0 64 64"><path d="M6 64Q8 44 32 42Q56 44 58 64Z" fill="#c8552d"/><path d="M22 44Q32 54 42 44L40 40H24Z" fill="#e8b894"/><ellipse cx="32" cy="27" rx="12" ry="14" fill="#e9b996"/><path d="M19 29Q17 9 32 9Q47 9 45 29Q44 17 32 16Q21 17 19 29Z" fill="#3a2418"/><circle cx="32" cy="8" r="5" fill="#3a2418"/><ellipse cx="27" cy="28" rx="1.6" ry="2.2" fill="#2a1a12"/><ellipse cx="37" cy="28" rx="1.6" ry="2.2" fill="#2a1a12"/><path d="M28 36Q32 39 36 36" stroke="#a5503a" stroke-width="1.6" fill="none"/><circle cx="24" cy="33" r="2.5" fill="#e58c7a" opacity=".5"/><circle cx="40" cy="33" r="2.5" fill="#e58c7a" opacity=".5"/></svg>',
 aurel:'<svg viewBox="0 0 64 64"><polygon points="18,22 32,8 46,22 48,42 38,56 26,56 16,42" fill="#8b919b"/><polygon points="32,8 46,22 48,42 38,56 32,56" fill="#6d737d"/><path d="M24 20L28 30L25 38M40 24L37 34" stroke="#4c515a" stroke-width="1.4" fill="none"/><rect x="22" y="28" width="7" height="3.5" fill="#6ff0ff"/><rect x="35" y="28" width="7" height="3.5" fill="#6ff0ff"/><rect x="27" y="42" width="10" height="2" fill="#4c515a"/></svg>',
 eco:'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#2b1a3a"/><path d="M14 40Q32 4 50 40Q40 30 32 44Q24 30 14 40Z" fill="#7a3ac0"/><circle cx="26" cy="30" r="3" fill="#ff5a8a"/><circle cx="38" cy="30" r="3" fill="#ff5a8a"/></svg>',
 frag:'<svg viewBox="0 0 48 48"><polygon points="24,2 38,18 30,46 18,46 10,18" fill="#9a5bff"/><polygon points="24,2 38,18 24,22" fill="#c9a0ff"/><polygon points="24,22 38,18 30,46" fill="#7a3ad0"/><polygon points="24,22 10,18 18,46" fill="#b07aff"/></svg>',
 em:'<svg class="em" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#ff9a3a" stroke-width="2"/><circle cx="50" cy="50" r="34" fill="none" stroke="#b36bff" stroke-width="1.5" stroke-dasharray="3 5"/><path d="M50 50m0 0c0-6 8-6 8 0s-8 12-16 6-4-22 8-24 28 8 26 28" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="#ff9a3a"/></svg>'};
/* ---- subtítulos con retrato (no bloquean el juego) ---- */
let capT=0;const CQ=[];
function say(who,txt,ms,key){CQ.push({who,txt,ms:ms||4800,key:key||'marta'})}
setInterval(()=>{if(capT>performance.now()||!CQ.length||G.state!=='play'||G.paused)return;const c=CQ.shift(),e=el0('cap');e.innerHTML=SVG[c.key]+'<div><b>'+c.who+'</b><span>'+c.txt+'</span></div>';e.className='on';capT=performance.now()+c.ms+500;setTimeout(()=>{e.className=''},c.ms)},400);
function fragToast(n,t,s){const e=el0('fgt');e.innerHTML=SVG.frag+'<div><b>FRAGMENTO '+n+' / '+FRAG.length+'</b><span>'+t+' · guardado en el Archivo</span></div>';e.className='on';setTimeout(()=>{e.className=''},4200)}
/* ---- cinemática corta ---- */
let CINQ=[],cinOn=false;
function cine(title,lines,cb){CINQ.push({title,lines,cb});if(!cinOn)cineNext()}
function cineNext(){const c=CINQ.shift();if(!c){cinOn=false;return}
 cinOn=true;const e=el0('cin');e.innerHTML='<h2>'+c.title+'</h2>'+SVG.em+'<p></p><div class="ds">'+c.lines.map(()=>'<i></i>').join('')+'</div><button type="button">SALTAR ›</button>';e.className='on';
 G.paused=true;typing=true;document.body.classList.add('uiopen');for(const k in keys)keys[k]=false;firing=false;try{document.exitPointerLock&&document.exitPointerLock()}catch(x){}
 const p=e.querySelector('p'),ds=[...e.querySelectorAll('.ds i')];let i=0,tm=null,done=false;
 const end=()=>{if(done)return;done=true;clearTimeout(tm);e.className='';if(!CINQ.length){G.paused=false;typing=false;document.body.classList.remove('uiopen');try{requestLock()}catch(x){}}try{c.cb&&c.cb()}catch(x){LOGE(x)}cineNext()};
 const step=()=>{if(i>=c.lines.length){end();return}p.className='';setTimeout(()=>{p.textContent=c.lines[i];p.className='on';ds.forEach((d,k)=>d.className=k<=i?'on':'');i++;tm=setTimeout(step,Math.max(3200,c.lines[i-1].length*55))},500)};
 e.querySelector('button').addEventListener('click',end);e.addEventListener('click',ev=>{if(ev.target.tagName!=='BUTTON'){clearTimeout(tm);step()}});step()}
/* ---- sustituye las tarjetas largas ---- */
function loreCard(t,x){if(/^FRAGMENTO/.test(t)){const m=t.match(/FRAGMENTO (\d+) \/ \d+ · (.*)/);fragToast(m?m[1]:'',m?m[2]:t);return}
 const first=(x||'').split(/\n|(?<=\.)\s/)[0].slice(0,140);say(t.replace(/ · COMPLETADO/,'').slice(0,28),first,5200,'marta')}
function lorePrologo(){cine('HÁLITO',['En Hálito, lo que se nombraba con verdad, existía.','El Consejo ató esa voz a la Fuente y la selló bajo un Guardián de piedra. Eso fue el Silencio.','Tú despiertas con la voz entera: eres el último Artífice.','Crear gasta Energía. Fusionar es recordar. Los Ecos son palabras olvidadas.','Busca luces moradas (Fragmentos). Marta te espera en la plaza.'],()=>{LORE.intro=1;loreSave()})}
/* textos más cortos para capítulos */
{const X=[['Soy Marta. Toca CREAR y di «perro»: nombrar es crear. Hazlo y vuelve.','Nadie nombraba nada aquí desde el Silencio.'],['Dos nombres juntos vuelven a su raíz: eso es fusionar. Crea dos cosas y únelas.','Fusionar es recordar.'],['Nombra un vehículo y súbete con MONTAR: lo que nombras, te lleva.','Ya puedes llegar a la Fuente.'],['Tres Ecos asaltan las afueras: palabras olvidadas hechas bandidos. Acaba con ellos.','Cada Eco deja una sílaba suelta. Marta las guarda.'],['Lleva esta carta al Cronista disidente. Y pasa por el Archivo (luz violeta).','«La Fuente volverá a ser río con una voz entera.»'],['Derriba la torre vieja que tapa el camino a la Fuente.','Bajo la torre hay una escalera. Sube un viento que huele a agua.'],['Gana la carrera del Consejo y bajarán la guardia.','Un Consejero te paga sin mirarte: sabe quién eres.'],['Aurel enterró el último Fragmento del Consejo. Sigue la luz dorada.','«Guarda tu nombre aunque tengas que guardarlo en piedra.»'],['Ocho Ecos bajo el Eco Mayor. Ve preparado: fusiona y mejora en el Taller.','Los Ecos huyen repitiendo una palabra: «Aurel».'],['El Guardián fue Aurel, el primer Artífice. Derríbalo y el Verbo vuelve.','']];
 for(let i=0;i<X.length&&i<CH.length;i++){CH[i].x=X[i][0];CHL[i][1]=X[i][0];CHL[i][2]=X[i][1]}}
{const f=storyDone;/* el final usa cinemática */storyDone=function(m){const idx=m&&m.story;if(idx===CH.length-1){const n=loreCount(),full=n>=FRAG.length;LQ.length=0;setTimeout(()=>cine(full?'EL VERBO VUELVE':'LA PIEDRA SE ROMPE',full?['Al caer, el Guardián abre los ojos: es Aurel.','«Leíste todos los márgenes. El enemigo era el miedo a la voz de los demás.»','La Fuente vuelve a ser río. Hálito se llena de cosas nuevas.','FINAL VERDADERO · '+n+' / '+FRAG.length+' Fragmentos']:['El Guardián se desmorona y la Fuente corre… a medias.','Sin todos los Fragmentos no sabes qué nombres devolver primero.','Fragmentos '+n+' / '+FRAG.length+'. Busca el resto para el final verdadero.']),1400)}
 const r=f(m);if(idx===CH.length-1)CQ.length=0;return r}}
/* ---- ciclo: empieza por la mañana (sol bajo = sombras largas) ---- */
{const f=startGame;startGame=function(mode){f(mode);G.time=DAYLEN*.8}}
/* ---- luz dinámica de lámparas ---- */
const LAMPS=[],LAMPK=new Set(),LPA=new Float32Array(16);let GLOW=[];
{const f=lampPost;lampPost=function(PG,x,z,yaw){const k=x.toFixed(1)+','+z.toFixed(1);if(!LAMPK.has(k)){LAMPK.add(k);LAMPS.push({x,z})}return f(PG,x,z,yaw)}}
function setLampLights(){const nt=clamp((.6-(G.day===undefined?1:G.day))/.4,0,1)*(1-(G.space||0));LPA.fill(0);GLOW=[];if(nt<=.02||!G.open&&!G.mode)return;
 const cx=cam.x,cz=cam.z,c=[];for(const l of LAMPS){const d=(l.x-cx)*(l.x-cx)+(l.z-cz)*(l.z-cz);if(d<4900)c.push([d,l])}c.sort((a,b)=>a[0]-b[0]);
 for(let i=0;i<Math.min(8,c.length);i++){const l=c[i][1];GLOW.push(l);if(i<4){LPA[i*4]=l.x;LPA[i*4+1]=5;LPA[i*4+2]=l.z;LPA[i*4+3]=3.2*nt}}GLOW.nt=nt}
{const f=shadowPass;shadowPass=function(){f();try{setLampLights();gl.uniform4fv(U.uLP,LPA)}catch(e){LOGE(e)}}}
{const f=drawOpen;drawOpen=function(){f();if(!G.open||!GLOW.length)return;const t=TIME,E=(x,y,z,s,r,g,b)=>{trs(Mt,x,y,z,0,0,s,s,s);gl.uniformMatrix4fv(U.uM,false,Mt);setU(2,0,1,r,g,b,0);unitBox.draw()};for(const l of GLOW)E(l.x,5.3,l.z,.42*(GLOW.nt||1),1,.82,.5)}}
/* ---- partículas: polvo, humo, chispas ---- */
{const f=emit;emit=function(...a){f(...a);const p=pa[pidx];p.gr=0;p.dr=0}}
for(const p of pa){p.gr=0;p.dr=0}
function updParticles(dt){let n=0;for(let i=0;i<NP;i++){const p=pa[i];if(p.l<=0)continue;p.l-=dt;if(p.l<=0)continue;p.vy-=p.g*dt;if(p.dr){const k=Math.max(0,1-p.dr*dt);p.vx*=k;p.vz*=k;if(p.g<0)p.vy*=k}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.1&&p.g>0){p.y=.1;p.vy*=-.35;p.vx*=.7;p.vz*=.7}
 const a=p.l/p.L,o=n*7,s=p.s*(1+p.gr*(1-a))*Math.min(1,a*2);pbuf[o]=p.x;pbuf[o+1]=p.y;pbuf[o+2]=p.z;pbuf[o+3]=s;pbuf[o+4]=p.c[0];pbuf[o+5]=p.c[1];pbuf[o+6]=p.c[2];n++}pcount=n}
function puff(x,y,z,s,col,life,up){emit(x+(rnd()-.5)*.4,y,z+(rnd()-.5)*.4,(rnd()-.5)*.7,(up===undefined?.9:up)+rnd()*.5,(rnd()-.5)*.7,life*(.7+rnd()*.6),s,col,-.15);const p=pa[pidx];p.gr=2.4;p.dr=.9}
{const f=explode;explode=function(x,y,z,R,...r){const o=f(x,y,z,R,...r);try{if(R>=2&&Math.hypot(x-P.x,z-P.z)<90){const n=Math.min(12,Math.round(R*1.6));for(let k=0;k<n;k++){const a=rnd()*6.283,d=rnd()*R*.6;puff(x+Math.cos(a)*d,y+rnd()*R*.5,z+Math.sin(a)*d,.5+R*.12,[0x2a2a2e,0x3a3632,0x55504a][(rnd()*3)|0],3+R*.3,1.4)}
  for(let k=0;k<Math.min(16,R*3|0);k++){const a=rnd()*6.283,v=4+rnd()*8;emit(x,y+.5,z,Math.cos(a)*v,3+rnd()*7,Math.sin(a)*v,.5+rnd()*.7,.09,[0xffd060,0xff8a2a,0xffffff][(rnd()*3)|0],18)}}}catch(e){LOGE(e)}return o}}
let fxT=0,moteT=0,vehT=0;
{const f=updEvents;updEvents=function(dt){f(dt);if(G.state!=='play'||G.paused||P.hp<=0)return;
 /* esquiva */if(G.dashT>0){G.dashT-=dt;const k=Math.max(0,G.dashT/.28);P.x+=G.dashX*22*k*dt;P.z+=G.dashZ*22*k*dt;try{pushOut(P,.45,P.y)}catch(e){}if(Math.random()<.7)puff(P.x,.2,P.z,.22,0xb8ad98,.8,.4)}
 if(G.dashCd>0)G.dashCd-=dt;
 const wet=typeof WX!=='undefined'&&WX.t!=='despejado'&&WX.t!=='nublado',dayk=G.day===undefined?1:G.day;
 /* motas de polvo en el aire */moteT-=dt;if(moteT<=0&&dayk>.3&&!wet&&!P.veh){moteT=.16;const a=rnd()*6.283,d=1.5+rnd()*8;emit(P.x+Math.cos(a)*d,.4+rnd()*4.5,P.z+Math.sin(a)*d,(rnd()-.5)*.3,(rnd()-.4)*.25,(rnd()-.5)*.3,6+rnd()*3,.035,0xfff0c8,0)}
 /* pasos */fxT-=dt;const sp=Math.hypot(P.vx,P.vz);if(fxT<=0&&!P.veh&&P.ground&&sp>5){fxT=.2;puff(P.x-P.vx*.05,.15,P.z-P.vz*.05,.13,0xa89c86,.7,.35)}
 /* vehículos */vehT-=dt;if(vehT<=0){vehT=.12;const list=P.veh?[P.veh]:vehs.slice(0,8);for(const v of list){if(Math.hypot(v.x-P.x,v.z-P.z)>45||v.dead)continue;const s=Math.abs(v.speed||0);const rx=Math.sin(v.yaw),rz=Math.cos(v.yaw);
  if(s>9&&(v.y||0)<.6)puff(v.x+rx*2.1,.25,v.z+rz*2.1,.28+s*.012,0xb0a58f,1.1,.3);
  else if(s>1.5&&(v.y||0)<.6&&rnd()<.5)puff(v.x+rx*2,.5,v.z+rz*2,.16,0x8a8a8e,.9,.7);
  if(v.hp!==undefined&&v.hp<30&&rnd()<.8)puff(v.x-rx*1.2,1.3,v.z-rz*1.2,.4,0x222226,2.2,1.6)}}
}}
/* ---- esquiva ---- */
function dash(){if(G.state!=='play'||G.paused||P.veh||(G.dashCd||0)>0)return;let dx=P.vx,dz=P.vz;const l=Math.hypot(dx,dz);if(l<1){dx=-Math.sin(P.yaw);dz=-Math.cos(P.yaw)}else{dx/=l;dz/=l}G.dashX=dx;G.dashZ=dz;G.dashT=.28;G.dashCd=1.4;sfx('ready');vibr(20);for(let k=0;k<8;k++)puff(P.x,.2,P.z,.25,0xb8ad98,.9,.5)}
{const f=hurtP;hurtP=function(d){if(G.dashT>0)return;return f(d)}}
{const b=document.getElementById('tDash');if(b)b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dash()})}
addEventListener('keydown',e=>{if(e.code==='ShiftLeft'&&!typing)dash()});
