/* ===== ARTÍFICE · modo EN LÍNEA (cliente) =====
   Servidor autoritativo (carpeta servidor/). El cliente:
   - predice su movimiento y lo reporta 20 veces/s; si el servidor lo corrige, se recoloca (reconciliación);
   - dibuja a los demás con 100 ms de retraso e interpolación;
   - dispara localmente (efectos) pero el DAÑO lo decide el servidor;
   - crea objetos por texto offline (sin API) y manda el resultado ya armado para que los demás lo vean. */
const NET={on:false,ws:null,id:0,sala:'',modo:'',seq:0,ping:0,rtt:0,ents:new Map(),npcs:new Map(),jug:new Map(),tabla:[],circuito:null,cp:0,vivo:true,ultEnvio:0,url:'',chat:[],fin:null};
const NET_ASPECTOS=[['civil','Vecino'],['policia','Policía'],['bombero','Bombero'],['doctor','Doctora'],['cientifico','Científica'],['rockero','Músico'],['futbolista','Futbolista'],['mariachi','Mariachi'],['chef','Chef'],['granjero','Granjero']];
const NET_MODOS=[['coop','Cooperativo','Mundo abierto juntos, contra patrullas'],['muerte','Combate a muerte','Todos contra todos · gana quien llegue a 20'],['equipos','Por equipos','Rojo contra Azul · 30 bajas'],['oleadas','Supervivencia','Oleadas cada vez más duras'],['carreras','Carreras','8 puntos de control · 2 vueltas'],['construccion','Construcción','Construyan juntos con el constructor']];
const NET_INTERP=.1;
try{fetch('servidor.json').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.url)window.SERVIDOR_PUBLICO=String(j.url)}).catch(()=>{});
 // si la web se sirve desde el propio servidor (Cloudflare), usa ese mismo
 if(/^https?:$/.test(location.protocol)&&!/^(localhost|127\.)/.test(location.hostname))fetch('/estado').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.ok&&j.version&&!window.SERVIDOR_PUBLICO)window.SERVIDOR_PUBLICO=location.origin}).catch(()=>{})}catch(e){}
const netCfg=(()=>{try{return JSON.parse(localStorage.getItem('art_net')||'{}')}catch(e){return{}}})();
const netSaveCfg=()=>{try{localStorage.setItem('art_net',JSON.stringify(netCfg))}catch(e){LOGE(e)}};
function netUrl(s){s=(s||'').trim();if(!s)s='localhost:2567';if(/^wss?:\/\//.test(s))return s.replace(/\/?$/,'').replace(/(\/ws)?$/,'/ws');
 if(/^https?:\/\//.test(s))return s.replace(/^http/,'ws').replace(/\/?$/,'').replace(/(\/ws)?$/,'/ws');
 const local=/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(s);
 if(!/:\d+/.test(s)&&local)s+=':2567';return(local?'ws://':'wss://')+s.replace(/\/.*$/,'')+'/ws'}
function netHttp(){return NET.url.replace(/^ws/,'http').replace(/\/ws$/,'')}

/* ---- panel del menú ---- */
function netPanel(){const d=document.createElement('div');d.id='netp';d.style.cssText='position:fixed;inset:0;z-index:80;background:rgba(5,8,14,.92);display:flex;align-items:center;justify-content:center;font-family:inherit;color:#fff;overflow:auto';
 const sel=(id,ops,v)=>'<select id="'+id+'">'+ops.map(o=>'<option value="'+o[0]+'"'+(o[0]===v?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
 d.innerHTML='<div style="background:#0f1726;border:1px solid #2a3a55;border-radius:14px;padding:18px 20px;max-width:760px;width:94%;max-height:92vh;overflow:auto">'+
 '<h2 style="margin:0 0 4px;letter-spacing:.12em;color:#ff9a3a">EN LÍNEA</h2><p style="margin:0 0 12px;opacity:.75;font-size:13px">Con amigos: toca CREAR SALA y pásales el código de 4 letras. Tú eres el anfitrión: mantén el juego abierto mientras juegan. Las creaciones por texto funcionan sin claves de API.</p>'+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;font-size:13px" class="netg">'+
 '<label>Tu nombre<input id="nNom" maxlength="16" value="'+esc(netCfg.nombre||'')+'" placeholder="Artífice"></label>'+
 '<label>Personaje'+sel('nAsp',NET_ASPECTOS,netCfg.aspecto||'civil')+'</label>'+
 '<label>Color<input id="nCol" type="color" value="'+(netCfg.color||'#4aa8ff')+'"></label>'+
 '<label>Modo'+sel('nMod',NET_MODOS,netCfg.modo||'coop')+'</label>'+
 '<label style="grid-column:1/3">Cómo jugar'+sel('nRed',[['amigos','Con amigos (sin servidor): un teléfono es el anfitrión'],['servidor','Con un servidor propio (PC, Termux o internet)']],netCfg.red||(window.SERVIDOR_PUBLICO?'servidor':'amigos'))+'</label>'+
 '<label id="nSrvL" style="grid-column:1/3">Servidor (IP:puerto de tu red, o dirección en internet)<input id="nSrv" value="'+esc(netCfg.srv||window.SERVIDOR_PUBLICO||'')+'" placeholder="192.168.1.20:2567  ·  artifice-salas.onrender.com"></label>'+
 '</div><p id="nModD" style="font-size:12px;opacity:.7;margin:6px 0 10px"></p>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="nCrear">CREAR SALA</button><button class="btn" id="nRap">PARTIDA RÁPIDA</button>'+
 '<input id="nCod" maxlength="4" placeholder="CÓDIGO" style="width:110px;text-transform:uppercase;text-align:center;letter-spacing:.2em"><button class="btn alt" id="nUnir">UNIRSE</button><button class="btn alt" id="nX">‹ VOLVER</button></div>'+
 '<p id="nEst" style="min-height:20px;font-size:13px;color:#ffd27a;margin:10px 0 0"></p>'+
 '<details style="margin-top:10px;font-size:12px;opacity:.85"><summary>¿Cómo creo un servidor?</summary><p>• <b>En tu PC</b> (misma Wi-Fi): instala Node.js, abre la carpeta <code>servidor</code> y ejecuta <code>npm install</code> y luego <code>npm start</code>. Escribe aquí la IP que muestra.<br>• <b>En un teléfono Android</b>: instala Termux y ejecuta <code>bash servidor/termux.sh</code>. Ese teléfono muestra su IP y un código QR.<br>• <b>Por internet</b>: sigue <code>docs/online.md</code> (Fly.io, Render o Railway).</p></details></div>';
 document.body.appendChild(d);const $n=s=>d.querySelector(s);
 const st='background:#0a111d;color:#fff;border:1px solid #334766;border-radius:8px;padding:8px;width:100%;box-sizing:border-box;font:inherit;margin-top:3px';
 d.querySelectorAll('input:not([type=color]),select').forEach(e=>e.style.cssText+=';'+st);$n('#nCod').style.width='110px';
 const desc=()=>{const m=NET_MODOS.find(o=>o[0]===$n('#nMod').value);$n('#nModD').textContent=m?m[2]:''};$n('#nMod').onchange=desc;desc();const red=()=>{const am=$n('#nRed').value==='amigos';$n('#nSrvL').style.display=am?'none':'';$n('#nRap').style.display=am?'none':''};$n('#nRed').onchange=red;red();
 const go=acc=>{netCfg.nombre=$n('#nNom').value.trim();netCfg.aspecto=$n('#nAsp').value;netCfg.color=$n('#nCol').value;netCfg.modo=$n('#nMod').value;netCfg.red=$n('#nRed').value;netCfg.srv=$n('#nSrv').value.trim();netSaveCfg();
  netConectar(acc,$n('#nCod').value.trim().toUpperCase(),t=>{$n('#nEst').textContent=t})};
 $n('#nCrear').onclick=()=>go('crear');$n('#nRap').onclick=()=>go('buscar');$n('#nUnir').onclick=()=>{if($n('#nCod').value.trim().length<4){$n('#nEst').textContent='Escribe el código de 4 letras';return}go('unir')};
 $n('#nX').onclick=()=>d.remove()}

function netConectar(accion,codigo,estado){if(NET.ws){try{NET.ws.close()}catch(e){}}p2pCerrar();
 const enganchar=(ws,abierto0)=>{let abierto=!!abierto0;NET.ws=ws;
  const tm=setTimeout(()=>{if(!abierto){estado('No responde. ¿El servidor está encendido y en la misma Wi-Fi?');try{ws.close()}catch(e){}}},7000);
  const hola=()=>{abierto=true;clearTimeout(tm);estado('Conectado. Entrando…');ws.send(JSON.stringify({t:'hola',v:1,accion,sala:ws.codigo||codigo,modo:netCfg.modo,nombre:netCfg.nombre,aspecto:netCfg.aspecto,color:netCfg.color}))};
  ws.onopen=hola;ws.onerror=()=>{if(!abierto){clearTimeout(tm);estado('No se pudo conectar a ese servidor')}};
  ws.onclose=()=>{if(NET.on){toast('Se perdió la conexión con la sala',3500);netSalir(true)}};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}netMsg(m,estado)};
  };
 if((netCfg.red||(window.SERVIDOR_PUBLICO?'servidor':'amigos'))==='amigos'){
  if(accion==='buscar'){estado('«Partida rápida» necesita un servidor propio. Para jugar con amigos usa CREAR SALA y pásales el código.');return}
  estado(accion==='crear'?'Creando tu sala…':'Buscando la sala '+codigo+'…');NET.url='p2p';
  p2pTransporte(accion,codigo,estado).then(ws=>{NET.ws=ws;const sala=ws.codigo;const ya=ws.readyState===1;const hola=()=>{estado('Conectado. Entrando…');ws.send(JSON.stringify({t:'hola',v:1,accion,sala:sala||codigo,modo:netCfg.modo,nombre:netCfg.nombre,aspecto:netCfg.aspecto,color:netCfg.color}))};
   ws.onerror=()=>estado('Se cortó la conexión');ws.onclose=()=>{if(NET.on){toast('Se perdió la conexión con la sala',3500);netSalir(true)}};ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}netMsg(m,estado)};
   setTimeout(hola,0)}).catch(e=>estado(e.message||'No se pudo conectar'));return}
 if(!(netCfg.srv||'').trim()&&window.SERVIDOR_PUBLICO)netCfg.srv=window.SERVIDOR_PUBLICO;
 if(!(netCfg.srv||'').trim()){estado('Falta el servidor: escribe la IP de tu PC o la dirección de un servidor en internet. «localhost» no sirve en el teléfono.');return}
 NET.url=netUrl(netCfg.srv);
 if(location.protocol==='https:'&&/^ws:/.test(NET.url)){estado('Esta versión web usa https y solo puede conectar a servidores seguros (wss://). Usa un servidor en internet o la app de Android para jugar en tu Wi-Fi.');return}
 estado('Conectando a '+NET.url.replace(/^wss?:\/\//,'').replace(/\/ws$/,'')+' …');let ws;try{ws=new WebSocket(NET.url+'?accion='+accion+'&sala='+encodeURIComponent(codigo||'')+'&modo='+encodeURIComponent(netCfg.modo||'coop'))}catch(e){estado('Dirección no válida');return}enganchar(ws)}

function netMsg(m,estado){
 if(m.t==='error'){estado&&estado(m.txt);toast(m.txt,3000);return}
 if(m.t==='bienvenida')return netEntrar(m);
 if(!NET.on)return;
 if(m.t==='snap')return netSnap(m);
 if(m.t==='ev'){for(const e of m.e)netEv(e);return}
 if(m.t==='corr'){P.x=m.x;P.y=m.y;P.z=m.z;P.vx=P.vz=0;if(P.vy!=null)P.vy=0;if(m.revive){NET.vivo=true;P.hp=100;toast('Has vuelto',1500)}return}
 if(m.t==='pong'){NET.rtt=performance.now()-m.c;return}
 if(m.t==='aviso')return toast(m.txt,2500);
 if(m.t==='expulsado'){toast('Expulsado: '+m.motivo,5000);netSalir(true)}}

function netEntrar(m){const p=document.getElementById('netp');if(p)p.remove();
 Object.assign(NET,{on:true,id:m.id,sala:m.sala,modo:m.modo,modoN:m.modoNombre,circuito:m.circuito,cp:0,vivo:true,fin:null,chatR:m.chatRapido||[]});
 NET.ents.clear();NET.npcs.clear();NET.jug.clear();
 startGame('open');try{for(const e of ents.slice())if(e.team==='enemy')e.dead=true}catch(e){}
 for(const j of m.jugadores)NET.jug.set(j.id,j);
 for(const o of m.objetos||[])netObj(o);for(const b of m.bloques||[])netBloque(b);
 netHud();toast('Sala '+m.sala+' · '+m.modoNombre+' · comparte el código',5000);
 clearInterval(NET.iv);NET.iv=setInterval(netEnviar,50);clearInterval(NET.ivp);NET.ivp=setInterval(()=>{if(NET.ws&&NET.ws.readyState===1)NET.ws.send(JSON.stringify({t:'ping',c:performance.now(),rtt:NET.rtt|0}))},2000)}

function netSalir(silencio){NET.on=false;clearInterval(NET.iv);clearInterval(NET.ivp);try{NET.ws&&NET.ws.close()}catch(e){}NET.ws=null;p2pCerrar();
 for(const e of NET.ents.values())e.dead=true;for(const e of NET.npcs.values())e.dead=true;NET.ents.clear();NET.npcs.clear();
 const h=document.getElementById('neth');if(h)h.remove();const t=document.getElementById('nett');if(t)t.remove();if(!silencio)toast('Saliste de la sala',2000)}

function netEnviar(){if(!NET.on||!NET.ws||NET.ws.readyState!==1||G.state!=='play')return;
 const v=P.veh?((P.veh.fly||P.veh.space||(P.veh.it&&P.veh.it.st&&P.veh.it.st.fly))?2:1):0;
 NET.ws.send(JSON.stringify({t:'in',s:++NET.seq,x:+P.x.toFixed(2),y:+P.y.toFixed(2),z:+P.z.toFixed(2),yaw:+P.yaw.toFixed(3),pitch:+P.pitch.toFixed(3),v}))}

/* ---- entidades remotas (jugadores y enemigos del servidor) ---- */
function netEnt(map,id,itemId,team){let e=map.get(id);if(e&&!e.dead)return e;
 let it;try{it=eItem(itemId)}catch(x){it=eItem('civil')}
 e=spawnEnt(it,'civil',0,0,1);e.net=true;e.team='civil';e.netTeam=team;e.buf=[];e.name=null;e.stay=true;e.talking=false;map.set(id,e);return e}
function netSnap(m){const now=performance.now()/1000;NET.tabla=m.j;
 for(const r of m.j){const[id,x,y,z,yaw,hp,vivo,veh,pts,eq]=r;
  if(id===NET.id){if(Math.abs(P.hp-hp)>.5)P.hp=hp;if(!vivo&&NET.vivo){NET.vivo=false}NET.pts=pts;NET.eq=eq;continue}
  const info=NET.jug.get(id)||{};const e=netEnt(NET.ents,id,info.aspecto||'civil','jug');e.name=info.nombre||'?';e.netEq=eq;e.netVivo=vivo;e.hp=Math.max(1,hp);e.max=100;
  e.buf.push([now,x,y,z,yaw]);if(e.buf.length>20)e.buf.shift()}
 const vistos=new Set(m.j.map(r=>r[0]));for(const[id,e]of NET.ents)if(!vistos.has(id)){e.dead=true;NET.ents.delete(id)}
 const vn=new Set();for(const r of m.n){const[id,tipo,x,z,yaw,hp]=r;vn.add(id);const e=netEnt(NET.npcs,id,tipo,'npc');e.hp=Math.max(1,hp);e.max=100;e.buf.push([now,x,0,z,yaw]);if(e.buf.length>20)e.buf.shift()}
 for(const[id,e]of NET.npcs)if(!vn.has(id)){burst(e.x,e.y+1,e.z,14,4,.6,.2,[0x8a1a1a,0x444444],10);e.dead=true;NET.npcs.delete(id)}
 netHudUpd()}
function netInterp(e){const t=performance.now()/1000-NET_INTERP,b=e.buf;if(!b.length)return;
 let i=b.length-1;while(i>0&&b[i-1][0]>t)i--;const a=b[Math.max(0,i-1)],c=b[i];const k=c[0]===a[0]?1:clamp((t-a[0])/(c[0]-a[0]),0,1);
 const nx=lerp(a[1],c[1],k),nz=lerp(a[3],c[3],k);e.mv=Math.min(1,Math.hypot(nx-e.x,nz-e.z)*20);e.x=nx;e.y=lerp(a[2],c[2],k);e.z=nz;
 let dy=c[4]-a[4];dy=Math.atan2(Math.sin(dy),Math.cos(dy));e.yaw=a[4]+dy*k+Math.PI}
{const f=updEnt;updEnt=function(e,dt){if(e.net){e.t+=dt;e.pop=1;netInterp(e);if(e.netVivo===0){e.y=-4}return}return f(e,dt)}}
{const f=dmgEnt;dmgEnt=function(e,...a){if(e&&e.net){e.flash=.12;return}return f(e,...a)}}
{const f=killEnt;killEnt=function(e,...a){if(e&&e.net&&!e.dead)return;return f(e,...a)}}
{const f=spawnEnemy;spawnEnemy=function(...a){if(NET.on)return null;return f(...a)}}
{const f=hurtP;hurtP=function(...a){if(NET.on)return;return f(...a)}}
{const f=die;die=function(...a){if(NET.on){P.hp=1;return}return f(...a)}}

/* ---- disparos: efecto local, daño en el servidor ---- */
{const f=shoot;shoot=function(g,src){const r=f(g,src);try{if(NET.on&&NET.ws&&NET.vivo&&g&&g.proj!=='build'){const it=slots[sel];const d=fwdV();const base=it&&(it.id||'').split('_')[0];
 NET.ws.send(JSON.stringify({t:'tiro',arma:g.proj==='melee'?'melee':base,creada:!!(it&&it.made),dx:+d[0].toFixed(4),dy:+d[1].toFixed(4),dz:+d[2].toFixed(4)}))}}catch(e){LOGE(e)}return r}}
{const f=buildShot;buildShot=function(g,src){const n=blocks.length;const r=f(g,src);try{if(NET.on&&blocks.length>n){const b=blocks[blocks.length-1];b.netMio=1;NET.ws.send(JSON.stringify({t:'bloque',x:b.x,y:b.y,z:b.z,c:b.it.parts[0].boxes[0][6]|0,w:b.bx.x1-b.bx.x0,h:b.bx.h-b.y,d:b.bx.z1-b.bx.z0}))}}catch(e){LOGE(e)}return r}}
function netBloque(b){if(b.de===NET.id)return;const w=clamp(+b.w||1.5,.2,6),hh=clamp(+b.h||1.5,.2,6),d=clamp(+b.d||1.5,.2,6);
 const bx={x0:b.x-w/2,x1:b.x+w/2,z0:b.z-d/2,z1:b.z+d/2,h:b.y+hh},it=blockItem(w,hh,d,b.c||0xcfd6de);dyn.push(bx);blocks.push({it,x:b.x,y:b.y,z:b.z,bx,pop:.01,netId:b.id})}

/* ---- objetos creados por texto: se arman offline y se comparte el resultado ---- */
{const f=startBuild;startBuild=function(it,label,fz){const r=f(it,label,fz);try{if(NET.on&&NET.ws&&!it.netCopia){const o=serItem(it);const s=JSON.stringify(o);if(s.length<60000){const fw=fwdV();NET.ws.send(JSON.stringify({t:'crear',texto:it.name,obj:o,x:P.x+fw[0]*4,y:0,z:P.z+fw[2]*4}))}}}catch(e){LOGE(e)}return r}}
function netObj(r){if(r.de===NET.id)return;try{const it=r.obj;if(!it||!it.parts)return;it.netCopia=1;ensureMeshes(it);
 if(it.kind==='vehicle'){vehs.push(makeVeh(it,r.x,r.z,0,{pop:.3}))}else if(it.kind==='creature'){const e=spawnEnt(it,'ally',r.x,r.z,1);e.name=null}
 else{giveItem(it)}
 const q=NET.jug.get(r.de);toast((q?q.nombre:'Alguien')+' creó: '+(it.name||r.texto),2600)}catch(e){LOGE(e)}}

/* ---- eventos ---- */
function netEv(e){const nom=id=>{const j=NET.jug.get(id);return j?j.nombre:id===NET.id?'Tú':'?'};
 switch(e.t){
 case'entra':NET.jug.set(e.id,Object.assign(NET.jug.get(e.id)||{},{id:e.id,nombre:e.nombre,aspecto:e.aspecto,color:e.color}));if(e.id!==NET.id)toast(e.nombre+' entró a la sala',2000);netPedirInfo();break;
 case'sale':toast(e.nombre+' salió',1800);NET.jug.delete(e.id);break;
 case'chat':netChat((e.equipo?'['+(e.equipo===1?'R':'A')+'] ':'')+e.nombre+': '+e.txt);break;
 case'tiro':if(e.id!==NET.id){burst(e.x+e.dx*.8,e.y+e.dy*.8,e.z+e.dz*.8,3,3,.12,.08,[0xffe08a,0xffffff],2);sfx('shoot',.25)}break;
 case'golpe':if(e.id===NET.id){G.hitT=.15;P.hp=e.hp;P.lastHit=G.time;G.shake=Math.min(1,(G.shake||0)+.25)}break;
 case'baja':netChat('☠ '+e.nombrePor+' eliminó a '+e.nombre);if(e.id===NET.id){NET.vivo=false;toast('Te eliminó '+e.nombrePor+(NET.modo==='oleadas'?' · vuelves en la próxima oleada':' · vuelves en 4 s'),3500)}else if(e.por===NET.id){G.kills=(G.kills||0)+1;toast('Eliminaste a '+e.nombre,1600)}break;
 case'npcMuere':if(e.por===NET.id)G.kills=(G.kills||0)+1;break;
 case'oleada':toast('OLEADA '+e.n+' · '+e.enemigos+' enemigos',3000);break;
 case'meta':toast(e.nombre+' llegó '+e.pos+'º',3000);break;
 case'fin':NET.fin=e;netFin(e);break;
 case'ronda':NET.fin=null;const f=document.getElementById('netf');if(f)f.remove();toast(e.txt,3000);break;
 case'obj':netObj(e.o);break;
 case'objQuita':break;
 case'bloque':netBloque(e.b);break;
 case'bloqueQuita':{const i=blocks.findIndex(b=>b.netId===e.id);if(i>=0){const o=blocks.splice(i,1)[0];dyn.splice(dyn.indexOf(o.bx),1)}break}}}
function netPedirInfo(){/* la lista completa llega en la tabla de cada instantánea; los nombres nuevos llegan en 'entra' */}

/* ---- HUD de sala: código, ping, jugadores, chat rápido ---- */
function netHud(){let h=document.getElementById('neth');if(h)h.remove();h=document.createElement('div');h.id='neth';
 h.style.cssText='position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:30;display:flex;gap:6px;align-items:center;font-size:12px;color:#fff;pointer-events:auto';
 const b=(t,fn)=>{const x=document.createElement('button');x.type='button';x.textContent=t;x.style.cssText='background:rgba(10,16,28,.8);color:#fff;border:1px solid #3a4f72;border-radius:8px;padding:5px 9px;font:inherit;font-weight:700;letter-spacing:.05em';x.addEventListener('click',ev=>{ev.stopPropagation();fn()});h.appendChild(x);return x};
 const info=document.createElement('span');info.id='netInfo';info.style.cssText='background:rgba(10,16,28,.8);border:1px solid #3a4f72;border-radius:8px;padding:5px 9px';h.appendChild(info);
 b('JUGADORES',netTabla);b('CHAT',netChatRapido);b('SALIR',()=>{netSalir();G.state='menu';location.reload()});
 const log=document.createElement('div');log.id='netLog';log.style.cssText='position:fixed;left:12px;top:180px;z-index:30;font-size:12px;color:#fff;text-shadow:0 1px 2px #000;max-width:40vw;pointer-events:none';document.body.appendChild(log);
 document.body.appendChild(h);netHudUpd()}
function netHudUpd(){const i=document.getElementById('netInfo');if(!i)return;let s='SALA <b style="color:#ffb35a;letter-spacing:.15em">'+NET.sala+'</b> · '+(NET.modoN||NET.modo)+' · '+(NET.tabla.length)+' jug. · '+(NET.rtt|0)+' ms';
 if(NET.modo==='equipos')s+=' · Equipo '+(NET.eq===1?'<b style="color:#ff5a4a">ROJO</b>':'<b style="color:#4aa8ff">AZUL</b>');
 if(NET.pts!=null&&NET.modo!=='coop'&&NET.modo!=='construccion')s+=' · '+NET.pts+' pts';
 if(NET.circuito){const c=NET.circuito[NET.cp%NET.circuito.length];const d=Math.hypot(c.x-P.x,c.z-P.z)|0;if(d<12)NET.cp++;s+=' · Control '+((NET.cp%NET.circuito.length)+1)+'/'+NET.circuito.length+' a '+d+' m'}
 i.innerHTML=s}
function netChat(t){NET.chat.push({t,ts:performance.now()});if(NET.chat.length>6)NET.chat.shift();const l=document.getElementById('netLog');if(l)l.innerHTML=NET.chat.map(c=>'<div>'+esc(c.t)+'</div>').join('')}
function netChatRapido(){let d=document.getElementById('netc');if(d){d.remove();return}d=document.createElement('div');d.id='netc';d.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:31;display:grid;grid-template-columns:repeat(4,auto);gap:6px';
 (NET.chatR||[]).forEach((t,i)=>{const x=document.createElement('button');x.type='button';x.textContent=t;x.style.cssText='background:#14203a;color:#fff;border:1px solid #3a4f72;border-radius:8px;padding:7px 10px;font:inherit;font-size:12px';x.onclick=ev=>{ev.stopPropagation();NET.ws&&NET.ws.send(JSON.stringify({t:'chat',r:i}));d.remove()};d.appendChild(x)});document.body.appendChild(d)}
function netTabla(){let d=document.getElementById('nett');if(d){d.remove();return}d=document.createElement('div');d.id='nett';d.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:31;background:rgba(10,16,28,.92);border:1px solid #3a4f72;border-radius:10px;padding:10px 14px;color:#fff;font-size:13px;min-width:280px';
 const filas=[...NET.tabla].sort((a,b)=>b[8]-a[8]).map(r=>{const j=NET.jug.get(r[0])||{};const eq=r[9]===1?'🔴 ':r[9]===2?'🔵 ':'';return'<tr><td>'+eq+esc(j.nombre||'?')+(r[0]===NET.id?' (tú)':'')+'</td><td style="text-align:right">'+r[8]+'</td><td style="text-align:right">'+(r[6]?r[5]+'❤':'☠')+'</td></tr>'}).join('');
 d.innerHTML='<b>JUGADORES · SALA '+NET.sala+'</b><table style="width:100%;margin-top:6px">'+'<tr style="opacity:.6"><td>Nombre</td><td style="text-align:right">Pts</td><td style="text-align:right">Vida</td></tr>'+filas+'</table>';d.onclick=()=>d.remove();document.body.appendChild(d)}
function netFin(e){let d=document.getElementById('netf');if(d)d.remove();d=document.createElement('div');d.id='netf';d.style.cssText='position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);color:#fff;pointer-events:none';
 d.innerHTML='<div style="text-align:center"><h1 style="letter-spacing:.1em;color:#ffb35a">'+esc(e.txt)+'</h1>'+(e.tabla||[]).slice(0,8).map((r,i)=>'<div>'+(i+1)+'. '+esc(r.nombre)+' · '+r.pts+' pts</div>').join('')+'<p style="opacity:.7">Nueva ronda en unos segundos…</p></div>';document.body.appendChild(d)}

/* ---- puntos de control de carrera visibles ---- */
{const f=updEvents;updEvents=function(dt){f(dt);if(!NET.on)return;if(!NET.vivo)firing=false;
 if(NET.circuito&&rnd()<.6){const c=NET.circuito[NET.cp%NET.circuito.length];emit(c.x+(rnd()-.5)*3,rnd()*14,c.z+(rnd()-.5)*3,0,3,0,.8,.35,0x3affd8,-1)}}}

/* ---- botón en el menú principal ---- */
{const f=mmMain;mmMain=function(){f();try{mmBtn('EN LÍNEA','Juega con amigos: Wi-Fi o internet',netPanel)}catch(e){LOGE(e)}};try{if(typeof mm!=='undefined'&&mm.children.length)mmMain()}catch(e){LOGE(e)}}
