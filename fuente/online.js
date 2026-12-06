/* ===== ARTÍFICE · modo EN LÍNEA (cliente) =====
   Servidor autoritativo (carpeta servidor/). El cliente:
   - predice su movimiento y lo reporta 20 veces/s; si el servidor lo corrige, se recoloca (reconciliación);
   - dibuja a los demás con 100 ms de retraso e interpolación;
   - dispara localmente (efectos) pero el DAÑO lo decide el servidor;
   - crea objetos por texto offline (sin API) y manda el resultado ya armado para que los demás lo vean. */
const NET={on:false,ws:null,id:0,sala:'',modo:'',seq:0,ping:0,rtt:0,ents:new Map(),npcs:new Map(),jug:new Map(),tabla:[],circuito:null,cp:0,vivo:true,ultEnvio:0,url:'',chat:[],fin:null};
const NET_ASPECTOS=[['civil','Vecino'],['policia','Policía'],['bombero','Bombero'],['doctor','Doctora'],['cientifico','Científica'],['rockero','Músico'],['futbolista','Futbolista'],['mariachi','Mariachi'],['chef','Chef'],['granjero','Granjero']];
const NET_MODOS=[['coop','Cooperativo','Aporten palabras, creen juntos y completen misiones de sala'],['muerte','Combate a muerte','Cualquiera puede eliminarte · reapareces en 4 s · 20 bajas para ganar'],['equipos','Por equipos','Solo puedes dañar al equipo contrario · 30 bajas para ganar'],['oleadas','Supervivencia','Sin fuego amigo · si caes, vuelve en la siguiente oleada'],['carreras','Carreras','8 puntos de control · 2 vueltas'],['construccion','Construcción','Construyan juntos con el constructor']];
const NET_INTERP=.1;
const netServidorNube='https://artifice.emmanuelhcastillo.workers.dev',netServidorRender='https://artifice-salas.onrender.com';
window.SERVIDOR_PUBLICO=netServidorNube;
fetch('servidor.json').then(r=>r.ok?r.json():null).then(j=>{if(j?.url)window.SERVIDOR_PUBLICO=String(j.url)}).catch(()=>{});
const netServidorPropio=/\.workers\.dev$/.test(location.hostname)?location.origin:'';
let netRuta=null;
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
 '<h2 style="margin:0 0 4px;letter-spacing:.12em;color:#ff9a3a">EN LÍNEA</h2><p style="margin:0 0 12px;opacity:.75;font-size:13px">Elige tu personaje. Crea una sala y comparte el código de cuatro caracteres para jugar por internet.</p>'+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;font-size:13px" class="netg">'+
 '<label>Tu nombre<input id="nNom" maxlength="16" value="'+esc(netCfg.nombre||'')+'" placeholder="Artífice"></label>'+
 '<label>Personaje'+sel('nAsp',NET_ASPECTOS,netCfg.aspecto||'civil')+'</label>'+
 '<label>Color<input id="nCol" type="color" value="'+(netCfg.color||'#4aa8ff')+'"></label>'+
 '<label>Modo'+sel('nMod',NET_MODOS,netCfg.modo||'coop')+'</label>'+
 '<label style="grid-column:1/3">Cómo jugar'+sel('nRed',[['online','Servidor de Artífice (internet)'],['servidor','Servidor personalizado'],['amigos','Conexión directa entre amigos']],netCfg.servicio===1&&netCfg.red==='servidor'&&netCfg.srv?'servidor':'online')+'</label>'+
 '<label id="nSrvL" style="grid-column:1/3">Servidor (IP:puerto de tu red, o dirección en internet)<input id="nSrv" value="'+esc(netCfg.srv||window.SERVIDOR_PUBLICO||'')+'" placeholder="192.168.1.20:2567  ·  mi-servidor.workers.dev"></label>'+
 '</div><p id="nModD" style="font-size:12px;opacity:.7;margin:6px 0 10px"></p>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="nCrear">CREAR SALA</button><button class="btn" id="nRap">PARTIDA RÁPIDA</button>'+
 '<input id="nCod" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="CÓDIGO" style="width:110px;text-transform:uppercase;text-align:center;letter-spacing:.2em"><button class="btn alt" id="nUnir">UNIRSE</button><button class="btn alt" id="nX">‹ VOLVER</button></div>'+
 '<p id="nEst" style="min-height:20px;font-size:13px;color:#ffd27a;margin:10px 0 0"></p>'+
 '<details style="margin-top:10px;font-size:12px;opacity:.85"><summary>¿Cómo creo un servidor?</summary><p>• <b>En tu PC</b> (misma Wi-Fi): instala Node.js, abre la carpeta <code>servidor</code> y ejecuta <code>npm install</code> y luego <code>npm start</code>. Escribe aquí la IP que muestra.<br>• <b>En un teléfono Android</b>: instala Termux y ejecuta <code>bash servidor/termux.sh</code>. Ese teléfono muestra su IP y un código QR.<br>• <b>Por internet</b>: sigue <code>docs/online.md</code> (Fly.io, Render o Railway).</p></details></div>';
 document.body.appendChild(d);const $n=s=>d.querySelector(s);
 const st='background:#0a111d;color:#fff;border:1px solid #334766;border-radius:8px;padding:8px;width:100%;box-sizing:border-box;font:inherit;margin-top:3px';
 d.querySelectorAll('input:not([type=color]),select').forEach(e=>e.style.cssText+=';'+st);$n('#nCod').style.width='110px';
 const desc=()=>{const m=NET_MODOS.find(o=>o[0]===$n('#nMod').value);$n('#nModD').textContent=m?m[2]:''};$n('#nMod').onchange=desc;desc();const red=()=>{const red=$n('#nRed').value;$n('#nSrvL').style.display=red==='servidor'?'':'none';$n('#nRap').style.display=red==='amigos'?'none':''};$n('#nRed').onchange=red;red();
 const go=acc=>{netCfg.nombre=$n('#nNom').value.trim();netCfg.aspecto=$n('#nAsp').value;netCfg.color=$n('#nCol').value;netCfg.modo=$n('#nMod').value;netCfg.red=$n('#nRed').value;netCfg.servicio=1;netCfg.srv=$n('#nSrv').value.trim();netSaveCfg();
  netConectar(acc,$n('#nCod').value.trim().toUpperCase(),t=>{$n('#nEst').textContent=t})};
 $n('#nCrear').onclick=()=>go('crear');$n('#nRap').onclick=()=>go('buscar');$n('#nUnir').onclick=()=>{if($n('#nCod').value.trim().length<4){$n('#nEst').textContent='Escribe el código de cuatro caracteres';return}go('unir')};
 $n('#nX').onclick=()=>{NET.intento=(NET.intento||0)+1;d.remove()}}

async function netConectar(accion,codigo,estado){const intento=NET.intento=(NET.intento||0)+1;if(NET.ws){try{NET.ws.close()}catch(e){}}p2pCerrar();
 const enganchar=(ws,abierto0)=>{let abierto=!!abierto0;NET.ws=ws;
  const tm=setTimeout(()=>{if(!abierto){estado('No responde. ¿El servidor está encendido y en la misma Wi-Fi?');try{ws.close()}catch(e){}}},7000);
  const hola=()=>{if(ws!==NET.ws)return;abierto=true;clearTimeout(tm);estado('Conectado. Entrando…');ws.send(JSON.stringify({t:'hola',v:1,accion,sala:ws.codigo||codigo,token:NET.token,modo:netCfg.modo,nombre:netCfg.nombre,aspecto:netCfg.aspecto,color:netCfg.color}))};
  ws.onopen=hola;ws.onerror=()=>{if(!abierto){clearTimeout(tm);estado('No se pudo conectar a ese servidor')}};
  ws.onclose=()=>{if(ws===NET.ws&&NET.on)netReconectar()};
  ws.onmessage=ev=>{if(ws!==NET.ws)return;let m;try{m=JSON.parse(ev.data)}catch(e){return}netMsg(m,estado)};
  };
 if(netCfg.red==='amigos'){
  if(accion==='buscar'){estado('«Partida rápida» necesita un servidor propio. Para jugar con amigos usa CREAR SALA y pásales el código.');return}
  estado(accion==='crear'?'Creando tu sala…':'Buscando la sala '+codigo+'…');NET.url='p2p';
  p2pTransporte(accion,codigo,estado).then(ws=>{NET.ws=ws;const sala=ws.codigo;const ya=ws.readyState===1;const hola=()=>{estado('Conectado. Entrando…');ws.send(JSON.stringify({t:'hola',v:1,accion,sala:sala||codigo,modo:netCfg.modo,nombre:netCfg.nombre,aspecto:netCfg.aspecto,color:netCfg.color}))};
   ws.onerror=()=>estado('Se cortó la conexión');ws.onclose=()=>{if(ws===NET.ws&&NET.on){toast('Se perdió la conexión con la sala',3500);netSalir(true)}};ws.onmessage=ev=>{if(ws!==NET.ws)return;let m;try{m=JSON.parse(ev.data)}catch(e){return}netMsg(m,estado)};
   setTimeout(hola,0)}).catch(e=>estado(e.message||'No se pudo conectar'));return}
 const servidor=netCfg.red==='servidor'?netCfg.srv:netServidorPropio||window.SERVIDOR_PUBLICO;
 if(!(servidor||'').trim()){estado('Falta el servidor: escribe la IP de tu PC o la dirección de un servidor en internet. «localhost» no sirve en el teléfono.');return}
 NET.url=netUrl(servidor);
 if(location.protocol==='https:'&&/^ws:/.test(NET.url)){estado('Esta versión web usa https y solo puede conectar a servidores seguros (wss://). Usa un servidor en internet o la app de Android para jugar en tu Wi-Fi.');return}
 if(/onrender\.com/.test(servidor)){
  estado('Preparando el servidor de Artífice…');
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),70000);
  try{
   const r=await fetch(servidor.replace(/\/$/,'')+'/estado',{cache:'no-store',signal:ac.signal});
   if(!r.ok)throw new Error('Servidor en arranque');
  }catch(e){
   if(intento===NET.intento)estado('El servidor está tardando en despertar. Intenta de nuevo en unos segundos.');
   return;
  }finally{clearTimeout(timer)}
  if(intento!==NET.intento)return;
 }
 if(accion!=='volver')netRuta={accion,modo:netCfg.modo||'coop'};
 estado('Conectando a '+NET.url.replace(/^wss?:\/\//,'').replace(/\/ws$/,'')+' …');let ws;try{ws=new WebSocket(NET.url+'?accion='+accion+'&sala='+encodeURIComponent(codigo||'')+'&modo='+encodeURIComponent(netCfg.modo||'coop')+(accion==='volver'&&netRuta?.accion==='buscar'?'&pub=1':''))}catch(e){estado('Dirección no válida');return}enganchar(ws)}

/* ---- reconexión: si se corta (Wi-Fi ↔ datos, app en segundo plano), vuelve a la misma sala con el token durante 20 s ---- */
function netReconectar(){
 if(NET.url==='p2p'||!NET.token){toast('Se perdió la conexión con la sala',3500);return netSalir(true)}
 if(NET.reconectando)return;const t0=performance.now();NET.reconectando=true;clearInterval(NET.iv);
 const aviso=t=>{let d=document.getElementById('netRec');if(!d){d=document.createElement('div');d.id='netRec';d.style.cssText='position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:60;background:rgba(8,12,22,.9);color:#ffd27a;border:1px solid #3a4f72;border-radius:10px;padding:12px 18px;font-weight:700;pointer-events:none';document.body.appendChild(d)}d.textContent=t};
 const intento=()=>{if(!NET.on||!NET.reconectando)return;
  if(performance.now()-t0>20000){document.getElementById('netRec')?.remove();NET.reconectando=false;toast('No se pudo volver a la sala',4000);return netSalir(true)}
  aviso('Reconectando…');
  netConectar('volver',NET.sala,t=>{if(/terminó|No existe/.test(t)){NET.reconectando=false;document.getElementById('netRec')?.remove();toast(t,3500);netSalir(true)}});
  const ws=NET.ws;setTimeout(()=>{if(NET.reconectando&&NET.ws===ws)intento()},3000)};
 intento()}

function netMsg(m,estado){
 if(m.t==='error'){estado&&estado(m.txt);if(!NET.reconectando)toast(m.txt,3000);return}
 if(m.t==='bienvenida')return netEntrar(m);
 if(!NET.on)return;
 if(m.t==='snap')return netSnap(m);
 if(m.t==='forjaCoop')return netCoopFabricar(m);
 if(m.t==='recuperarCoop')return netObj(m.o,true);
 if(m.t==='ev'){for(const e of m.e)netEv(e);return}
 if(m.t==='corr'){if(m.g!=null)NET.gen=m.g;if(m.revive){NET.vivo=true;P.hp=100;if(P.veh){P.veh.speed=0;P.veh=null}if(G.world)try{enterWorld(0,true)}catch(e){LOGE(e)}toast('Has vuelto',1500)}else if(P.veh){Object.assign(P.veh,{x:m.x,z:m.z,speed:0});if(P.veh.fly)P.veh.y=m.y}
  P.x=m.x;P.y=m.y;P.z=m.z;P.vx=P.vz=0;if(P.vy!=null)P.vy=0;NET.ultPos=[P.x,P.y,P.z];return}
 if(m.t==='pong'){NET.rtt=performance.now()-m.c;return}
 if(m.t==='aviso')return toast(m.txt,2500);
 if(m.t==='expulsado'){toast('Expulsado: '+m.motivo,5000);netSalir(true)}}

function netEntrar(m){const p=document.getElementById('netp');if(p)p.remove();
 NET.token=m.token;NET.gen=m.gen|0;NET.reloj=null;
 if(m.reconectado&&NET.on){NET.reconectando=false;document.getElementById('netRec')?.remove();NET.id=m.id;
  if(m.posicion)Object.assign(P,{x:m.posicion.x,y:m.posicion.y,z:m.posicion.z});NET.ultPos=[P.x,P.y,P.z];
  clearInterval(NET.iv);NET.iv=setInterval(netEnviar,50);toast('Conexión recuperada',2000);return}
 Object.assign(NET,{on:true,id:m.id,sala:m.sala,modo:m.modo,modoN:m.modoNombre,circuito:m.circuito,cp:0,vivo:true,fin:null,chatR:m.chatRapido||[]});
 NET.ents.clear();NET.npcs.clear();NET.jug.clear();NET.tabla=[];NET.chat=[];NET.bloquesPendientes=[];NET.misionCoop=m.misionCoop||null;NET.coopRecibidos=new Set();
 startGame('open');try{for(const e of ents.slice())if(e.team==='enemy')e.dead=true}catch(e){}
 for(const j of m.jugadores)NET.jug.set(j.id,j);
 NET.self=netAvatar(NET.jug.get(NET.id)||netCfg);
 ents.splice(ents.indexOf(NET.self),1);
 document.body.classList.add('netPlaying');
 NET.third=true;NET.posInicial=!m.posicion;
 if(m.posicion){Object.assign(P,{x:m.posicion.x,y:m.posicion.y,z:m.posicion.z});streamChunks(true)}
 const ojos=eye();Object.assign(cam,{x:ojos[0],y:ojos[1],z:ojos[2],yaw:P.yaw,pitch:P.pitch});

 for(const o of m.objetos||[])netObj(o);for(const b of m.bloques||[])netBloque(b);
 netHud();toast('Sala '+m.sala+' · '+m.modoNombre+' · comparte el código',5000);
 clearInterval(NET.iv);NET.iv=setInterval(netEnviar,50);clearInterval(NET.ivp);NET.ivp=setInterval(()=>{if(NET.ws&&NET.ws.readyState===1)NET.ws.send(JSON.stringify({t:'ping',c:performance.now(),rtt:NET.rtt|0}))},2000)}

function netSalir(silencio){NET.reconectando=false;document.getElementById('netRec')?.remove();try{if(NET.ws?.readyState===1)NET.ws.send('{"t":"adios"}')}catch(e){}NET.token=null;netCoopCerrar();NET.misionCoop=null;NET.on=false;document.body.classList.remove('netPlaying');clearInterval(NET.iv);clearInterval(NET.ivp);try{NET.ws&&NET.ws.close()}catch(e){}NET.ws=null;NET.self=null;NET.third=false;p2pCerrar();
 for(const e of NET.ents.values())e.dead=true;for(const e of NET.npcs.values())e.dead=true;NET.ents.clear();NET.npcs.clear();
 for(const id of ['neth','nett','netLog','netc','netf','netNombres','netCoopResumen'])document.getElementById(id)?.remove();if(!silencio)toast('Saliste de la sala',2000)}

function netEnviar(){if(!NET.on||!NET.ws||NET.ws.readyState!==1||G.state!=='play'||NET.reconectando)return;
 const v=P.veh?((P.veh.fly||P.veh.space||(P.veh.it&&P.veh.it.st&&P.veh.it.st.fly))?2:1):0;
 // salto de más de 25 m en 50 ms sin corrección del servidor = teletransporte del juego (portal, interior, viaje)
 const u=NET.ultPos,tp=u&&Math.hypot(P.x-u[0],P.z-u[2])>25&&!P.veh?1:0;NET.ultPos=[P.x,P.y,P.z];
 const it=P.veh?.it,vid=it&&!it.made&&typeof BASES!=='undefined'&&BASES[it.id]?it.id:'';
 NET.ws.send(JSON.stringify({t:'in',s:++NET.seq,g:NET.gen|0,w:G.world|0,tp,x:+P.x.toFixed(2),y:+P.y.toFixed(2),z:+P.z.toFixed(2),yaw:+P.yaw.toFixed(3),pitch:+P.pitch.toFixed(3),v,vid,vehCoop:P.veh?.it.coopId||0}))}

/* ---- entidades remotas (jugadores y enemigos del servidor) ---- */
function netAvatar(info){
 const aspecto=NET_ASPECTOS.some(([id])=>id===info.aspecto)?info.aspecto:'civil';
 const e=spawnEnt(eItem(aspecto),'civil',0,0,1);
 e.net=true;e.netTeam='jug';e.stay=true;e.pop=1;e.name=info.nombre||'Artífice';
 e.netColor=/^#[0-9a-f]{6}$/i.test(info.color)?info.color:'#4aa8ff';
 e.tint=rgb(parseInt(e.netColor.slice(1),16)).map(c=>.75+.25*c);
 e.rigU={variante:hstr(e.name+'|'+aspecto)%PIEL_URBANA.length,fase:0,mv:0};
 return e;
}
function netEnt(map,id,itemId,team){
 let e=map.get(id);if(e&&!e.dead)return e;
 if(team==='jug')e=netAvatar(NET.jug.get(id)||{});
 else{
  e=spawnEnt(eItem(itemId),'civil',0,0,1);
  e.net=true;e.netTeam=team;e.stay=true;e.name=null;
 }
 e.buf=[];map.set(id,e);return e;
}
function netSnap(m){const llega=performance.now()/1000,ts=(m.k|0)/20,off=llega-ts;
 // desfase con el reloj del servidor: baja enseguida, sube despacio (absorbe el temblor de 4G)
 NET.reloj=NET.reloj==null||off<NET.reloj||off-NET.reloj>1?off:NET.reloj+(off-NET.reloj)*.02;const now=ts;NET.tabla=m.j;
 for(const r of m.j){const[id,x,y,z,yaw,hp,vivo,veh,pts,eq,w,vid]=r;
  if(id===NET.id){if(NET.posInicial){NET.posInicial=false;Object.assign(P,{x,y,z});streamChunks(false)}if(Math.abs(P.hp-hp)>.5)P.hp=hp;if(!vivo&&NET.vivo){NET.vivo=false}NET.pts=pts;NET.eq=eq;continue}
  const info=NET.jug.get(id);if(!info)continue;const e=netEnt(NET.ents,id,info.aspecto,'jug');
  e.netEq=eq;e.netVivo=vivo&&(w|0)===(G.world|0)?1:0;e.netVeh=veh;e.netVid=vid||'';e.hp=hp;e.max=100;
  e.buf.push([now,x,y,z,yaw]);if(e.buf.length>20)e.buf.shift()}
 const vistos=new Set(m.j.map(r=>r[0]));for(const[id,e]of NET.ents)if(!vistos.has(id)){e.dead=true;e.netEtiqueta?.remove();NET.ents.delete(id)}
 const vn=new Set();for(const r of m.n){const[id,tipo,x,z,yaw,hp]=r;vn.add(id);const e=netEnt(NET.npcs,id,tipo,'npc');e.hp=Math.max(1,hp);e.max=100;e.buf.push([now,x,0,z,yaw]);if(e.buf.length>20)e.buf.shift()}
 for(const[id,e]of NET.npcs)if(!vn.has(id)){burst(e.x,e.y+1,e.z,14,4,.6,.2,[0x8a1a1a,0x444444],10);e.dead=true;NET.npcs.delete(id)}
 netHudUpd()}
function netInterp(e,dt){const t=performance.now()/1000-(NET.reloj||0)-NET_INTERP,b=e.buf;if(!b.length)return;
 let i=b.length-1;while(i>0&&b[i-1][0]>t)i--;const a=b[Math.max(0,i-1)],c=b[i];const k=c[0]===a[0]?1:clamp((t-a[0])/(c[0]-a[0]),0,1);
 const nx=lerp(a[1],c[1],k),nz=lerp(a[3],c[3],k);e.mv=Math.min(16,Math.hypot(nx-e.x,nz-e.z)/Math.max(dt,.001));e.x=nx;e.y=lerp(a[2],c[2],k);e.z=nz;
 let dy=c[4]-a[4];dy=Math.atan2(Math.sin(dy),Math.cos(dy));e.yaw=a[4]+dy*k+(e.netTeam==='jug'?0:PI)}
{const f=updEnt;updEnt=function(e,dt){if(e.net){e.t+=dt;e.pop=1;netInterp(e,dt);e.flash=Math.max(0,e.flash-dt);return}return f(e,dt)}}
{const f=dmgEnt;dmgEnt=function(e,...a){if(e&&e.net){e.flash=.12;return}return f(e,...a)}}
{const f=killEnt;killEnt=function(e,...a){if(e&&e.net&&!e.dead)return;return f(e,...a)}}
{const f=spawnEnemy;spawnEnemy=function(...a){if(NET.on)return null;return f(...a)}}
{const f=hurtP;hurtP=function(...a){if(NET.on)return;return f(...a)}}
{const f=die;die=function(...a){if(NET.on){P.hp=1;return}return f(...a)}}

/* ---- cámara y representación de los jugadores ---- */
const netVehiculosVista=new Map();
function netDibujarVehiculo(e){
 const id=e.netVid&&BASES[e.netVid]?e.netVid:e.netVeh===2?'helicoptero':'auto';
 let v=netVehiculosVista.get(id);
 if(!v){const it=eItem(id);v={it,pr:newPR(it)};netVehiculosVista.set(id,v)}
 for(let i=0;i<v.it.parts.length;i++){
  if(v.it.parts[i].role==='wheel')v.pr[i].rx=-e.t*e.mv*1.4;
  else if(v.it.parts[i].role==='rotor')v.pr[i].ry=e.t*23;
 }
 trs(Mq,e.x,e.y,e.z,e.yaw,0,1,1,1);
 TN=e.tint;drawItem(v.it,Mq,v.pr,0);TN=[1,1,1];
}
function netDibujarPropio(profundidad){
 if(!NET.camaraExterna||!NET.self)return;
 const e=NET.self;
 trs(Mq,e.x,e.y,e.z,e.yaw,0,1,1,1);TN=e.tint;
 if(!dibujarRigUrbano(e,Mq,profundidad))drawItem(e.it,Mq,e.pr,0);
 TN=[1,1,1];
}
function netNombre(e){
 let etiqueta=e.netEtiqueta;
 if(!etiqueta){
  let caja=document.getElementById('netNombres');
  if(!caja){
   caja=document.createElement('div');caja.id='netNombres';
   caja.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:5';
   document.body.appendChild(caja);
  }
  etiqueta=document.createElement('span');e.netEtiqueta=etiqueta;
  etiqueta.style.cssText='position:absolute;transform:translate(-50%,-100%);padding:2px 5px;background:#101625de;color:#fff;font:700 11px sans-serif;white-space:nowrap;border-bottom:2px solid';
  etiqueta.textContent=e.name;etiqueta.style.borderColor=e.netColor;
  caja.appendChild(etiqueta);
 }
 const x=e.x,y=e.y+(e.netVeh?2.6:e.h+.32),z=e.z;
 const px=x-cam.x,py=y-cam.y,pz=z-cam.z,dist=Math.hypot(px,py,pz);
 const w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];
 const ox=(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w;
 const oy=(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w;
 const visible=e.netVivo!==0&&w>.1&&Math.abs(ox)<.98&&Math.abs(oy)<.98&&dist<48&&rayWorld(cam.x,cam.y,cam.z,px/dist,py/dist,pz/dist,dist)>dist-.2;
 etiqueta.hidden=!visible;
 if(visible){
  etiqueta.style.left=((ox+1)*50)+'%';
  etiqueta.style.top=((1-oy)*50)+'%';
 }
}
{const f=render;render=function(){
 if(!NET.on||G.inSpace)return f();
 const {x,y,z,yaw,pitch}=cam;
 try{
  if(NET.third&&NET.vivo&&!P.veh&&NET.self&&G.state==='play'){
   const dx=Math.sin(yaw),dz=Math.cos(yaw),rightX=dz,rightZ=-dx;
   const length=Math.hypot(dx*3+rightX*.72,.78,dz*3+rightZ*.72);
   const bx=(dx*3+rightX*.72)/length,by=.78/length,bz=(dz*3+rightZ*.72)/length;
   const d=rayWorld(x,y,z,bx,by,bz,length)-.14;
   if(d>1){
    const e=NET.self,dt=clamp(G.time-e.t,0,.1);
    Object.assign(e,{x:P.x,y:P.y,z:P.z,yaw:P.yaw,t:G.time,mv:Math.hypot(P.vx,P.vz),netVivo:1});
    avanzarRigUrbano(e,dt);
    const direc=fwdV();
    let aim=rayWorld(x,y,z,...direc,120);
    for(const o of [...NET.ents.values(),...NET.npcs.values()]){
     if(o.netVivo===0)continue;
     const t=raySphere(x,y,z,...direc,o.x,o.y+o.h*.5,o.z,Math.max(o.r,o.h*.43));
     if(t>0&&t<aim)aim=t;
    }
    aim=Math.max(.4,aim);
    const ax=direc[0]*aim-bx*d,ay=direc[1]*aim-by*d,az=direc[2]*aim-bz*d;
    Object.assign(cam,{x:x+bx*d,y:y+by*d,z:z+bz*d,yaw:Math.atan2(-ax,-az),pitch:Math.atan2(ay,Math.hypot(ax,az))});
    NET.camaraExterna=true;
   }
  }
  const r=f();
  for(const e of NET.ents.values())netNombre(e);
  return r;
 }finally{
  Object.assign(cam,{x,y,z,yaw,pitch});NET.camaraExterna=false;
 }
}}

function netPuedeDañar(e){
 if(!NET.on||e.netTeam!=='jug')return true;
 if(!e.netVivo)return false;
 return NET.modo==='muerte'||(NET.modo==='equipos'&&NET.eq!==e.netEq);
}

/* ---- el servidor resuelve el daño, el cliente confirma que hubo un disparo ---- */
{const f=updPlayer;updPlayer=function(dt){
 if(NET.on&&(!NET.vivo||NET.fin)){P.vx=P.vy=P.vz=0;return}
 return f(dt);
}}
{const f=useItem;useItem=function(dt,edge){
 if(NET.on&&(!NET.vivo||NET.fin))return;
 return f(dt,edge);
}}
{const f=shoot;shoot=function(g,src){
 if(!NET.on)return f(g,src);
 if(!NET.vivo||NET.fin||NET.ws?.readyState!==1)return;
 const ammo=src.ammo,r=f(g,src);
 if(g.proj==='build'||g.proj==='portal'||(g.proj!=='melee'&&!(src.ammo<ammo)))return r;
 const it=src.it||src,d=fwdV(),dist=g.range||0;
 const pared=rayWorld(cam.x,cam.y,cam.z,d[0],d[1],d[2],dist);
 const alcance=Math.min(dist,pared);
 NET.ws.send(JSON.stringify({t:'tiro',arma:g.proj==='melee'?'melee':String(it.id||'').slice(0,40),creada:!!it.made,armaCoop:it.coopId||0,st:{dmg:g.dmg,rate:g.rate,range:g.range,pellets:g.pellets,splash:g.splash,proj:g.proj},dx:d[0],dy:d[1],dz:d[2],alcance}));
 return r;
}}
{const f=buildShot;buildShot=function(g,src){
 if(NET.on&&NET.modo!=='construccion'&&NET.modo!=='coop'){toast('Construcción disponible en Cooperativo y Construcción');return}
 const previo=blocks.at(-1),r=f(g,src),b=blocks.at(-1);
 if(NET.on&&b&&b!==previo&&NET.ws?.readyState===1){
  b.netMio=true;NET.bloquesPendientes.push(b);
  if(NET.bloquesPendientes.length>90)NET.bloquesPendientes.shift();
  NET.ws.send(JSON.stringify({t:'bloque',x:b.x,y:b.y,z:b.z,c:b.it.parts[0].boxes[0][6]|0,w:b.bx.x1-b.bx.x0,h:b.bx.h-b.y,d:b.bx.z1-b.bx.z0}));
 }
 return r;
}}
{const f=removeBlock;removeBlock=function(){
 if(!NET.on)return f();
 const antes=blocks.slice();
 const r=f();
 const quitado=antes.find(b=>!blocks.includes(b));
 if(quitado?.netMio){
  quitado.netQuitado=true;
  if(quitado.netId&&NET.ws?.readyState===1)NET.ws.send(JSON.stringify({t:'bloque',quitar:quitado.netId}));
 }
 return r;
}}
function netBloque(b){
 if(b.de===NET.id){
  const i=NET.bloquesPendientes.findIndex(p=>Math.abs(p.x-b.x)<.02&&Math.abs(p.y-b.y)<.02&&Math.abs(p.z-b.z)<.02);
  if(i>=0){
   const p=NET.bloquesPendientes.splice(i,1)[0];p.netId=b.id;
   if(p.netQuitado&&NET.ws?.readyState===1)NET.ws.send(JSON.stringify({t:'bloque',quitar:b.id}));
  }
  return;
 }
 if(blocks.some(x=>x.netId===b.id))return;
 const w=clamp(+b.w||1.5,.2,6),hh=clamp(+b.h||1.5,.2,6),d=clamp(+b.d||1.5,.2,6);
 const bx={x0:b.x-w/2,x1:b.x+w/2,z0:b.z-d/2,z1:b.z+d/2,h:b.y+hh},it=blockItem(w,hh,d,b.c||0xcfd6de);
 dyn.push(bx);blocks.push({it,x:b.x,y:b.y,z:b.z,bx,pop:.01,netId:b.id})
}

/* ---- objetos creados por texto: se arman offline y se comparte el resultado ---- */
{const f=startBuild;startBuild=function(it,label,fz,forja){const r=f(it,label,fz,forja);try{if(!forja&&NET.on&&NET.ws&&!it.netCopia){const o=serItem(it);const s=JSON.stringify(o);if(s.length<60000){const fw=fwdV();NET.ws.send(JSON.stringify({t:'crear',texto:it.name,obj:o,x:P.x+fw[0]*4,y:0,z:P.z+fw[2]*4}))}}}catch(e){LOGE(e)}return r}}
function netObj(r,recuperar=false){
 if(r.de===NET.id&&!r.misionCoop)return;
 try{
 const it=r.obj;if(!it||!it.parts)return;it.netCopia=1;
 if(r.misionCoop){
  if(NET.coopRecibidos.has(r.id)&&!recuperar)return;
  if(recuperar&&(slots.some(o=>o?.coopId===r.id)||vehs.some(v=>v.it.coopId===r.id&&!v.wreck))){
   toast('La creación sigue en tu inventario o en la calle.');return;
  }
  it.coopId=r.id;ensureMeshes(it);NET.coopRecibidos.add(r.id);giveItem(it);
  toast('Creación del equipo: '+it.name,3500);return;
 }
 ensureMeshes(it);
 NET.objs=NET.objs||new Map();
 if(it.kind==='vehicle'){makeVeh(it,r.x,r.z,0,{pop:.3});NET.objs.set(r.id,vehs.at(-1))}else if(it.kind==='creature'){const e=spawnEnt(it,'ally',r.x,r.z,1);e.name=null;NET.objs.set(r.id,e)}
 else{giveItem(it)}
 const q=NET.jug.get(r.de);toast((q?q.nombre:'Alguien')+' creó: '+(it.name||r.texto),2600)}catch(e){LOGE(e)}}

/* ---- eventos ---- */
function netEv(e){const nom=id=>{const j=NET.jug.get(id);return j?j.nombre:id===NET.id?'Tú':'?'};
 switch(e.t){
 case'entra':NET.jug.set(e.id,Object.assign(NET.jug.get(e.id)||{},{id:e.id,nombre:e.nombre,aspecto:e.aspecto,color:e.color}));if(e.id!==NET.id)toast(e.nombre+' entró a la sala',2000);netPedirInfo();break;
 case'sale':toast(e.nombre+' salió',1800);NET.jug.delete(e.id);break;
 case'chat':netChat((e.equipo?'['+(e.equipo===1?'R':'A')+'] ':'')+e.nombre+': '+e.txt);break;
 case'tiro':if(e.id!==NET.id){burst(e.x+e.dx*.8,e.y+e.dy*.8,e.z+e.dz*.8,3,3,.12,.08,[0xffe08a,0xffffff],2);sfx('fire')}break;
 case'golpe':if(e.npc){if(e.por===NET.id){G.hitT=e.cab?.24:.16;const n=NET.npcs.get(e.id);if(n)n.flash=.16}}else if(e.id===NET.id){G.hurtT=.24;P.hp=e.hp;P.lastHit=G.time;G.shake=Math.min(1,(G.shake||0)+.25)}else if(e.por===NET.id){G.hitT=e.cab?.24:.16;sfx('hit');const rival=NET.ents.get(e.id);if(rival)rival.flash=.16}break;
 case'baja':netChat('☠ '+e.nombrePor+' eliminó a '+e.nombre);if(e.id===NET.id){NET.vivo=false;P.veh=null;firing=false;clicked=false;toast('Te eliminó '+e.nombrePor+(NET.modo==='oleadas'?' · vuelves en la próxima oleada':' · vuelves en 4 s'),3500)}else if(e.por===NET.id){G.kills=(G.kills||0)+1;toast('Eliminaste a '+e.nombre,1600)}break;
 case'npcMuere':if(e.por===NET.id)G.kills=(G.kills||0)+1;break;
 case'oleada':toast('OLEADA '+e.n+' · '+e.enemigos+' enemigos',3000);break;
 case'meta':toast(e.nombre+' llegó '+e.pos+'º',3000);break;
 case'fin':NET.fin=e;netFin(e);break;
 case'ronda':NET.fin=null;const f=document.getElementById('netf');if(f)f.remove();toast(e.txt,3000);break;
 case'obj':netObj(e.o);break;
 case'misionCoop':netCoopEstado(e.estado);break;
 case'objQuita':{const o=NET.objs?.get(e.id);if(o){o.dead=true;if(o.wreck!==undefined)o.wreck=true;const i=vehs.indexOf(o);if(i>=0&&o!==P.veh)vehs.splice(i,1);NET.objs.delete(e.id)}break}
 case'boom':burst(e.x,e.y,e.z,26,9,.9,.35,[0xffb030,0xff5a1a,0x333333],16);if(Math.hypot(e.x-P.x,e.z-P.z)<120)sfx('boom');break;
 case'aviso':toast(e.txt,2200);break;
 case'bloque':netBloque(e.b);break;
 case'bloqueQuita':{const i=blocks.findIndex(b=>b.netId===e.id);if(i>=0){const o=blocks.splice(i,1)[0];dyn.splice(dyn.indexOf(o.bx),1)}break}}}
function netPedirInfo(){/* la lista completa llega en la tabla de cada instantánea; los nombres nuevos llegan en 'entra' */}

/* ---- HUD de sala: código, ping, jugadores, chat rápido ---- */
function netHud(){let h=document.getElementById('neth');if(h)h.remove();h=document.createElement('div');h.id='neth';
 h.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:30;display:flex;gap:5px;align-items:center;justify-content:center;flex-wrap:wrap;width:max-content;max-width:90vw;font-size:11px;color:#fff;pointer-events:auto';
 const b=(t,fn)=>{const x=document.createElement('button');x.type='button';x.textContent=t;x.style.cssText='background:rgba(10,16,28,.8);color:#fff;border:1px solid #3a4f72;border-radius:8px;padding:5px 9px;font:inherit;font-weight:700;letter-spacing:.05em';x.addEventListener('click',ev=>{ev.stopPropagation();fn()});h.appendChild(x);return x};
 const info=document.createElement('span');info.id='netInfo';info.style.cssText='background:rgba(10,16,28,.8);border:1px solid #3a4f72;border-radius:8px;padding:5px 9px';h.appendChild(info);
 b('COPIAR',async()=>{try{await navigator.clipboard.writeText(NET.sala);toast('Código copiado')}catch(e){toast('Código: '+NET.sala)}});
 const vista=b('VISTA 3ª',()=>{NET.third=!NET.third;vista.textContent=NET.third?'VISTA 3ª':'VISTA 1ª';});
 if(NET.misionCoop){
  b('MISIÓN',netCoopAbrir).id='netCoopBoton';
  const resumen=document.createElement('div');resumen.id='netCoopResumen';document.body.appendChild(resumen);
 }
 b('JUGADORES',netTabla);b('CHAT',netChatRapido);b('SALIR',()=>{G.state='menu';netSalir();location.reload()});
 const log=document.createElement('div');log.id='netLog';log.style.cssText='position:fixed;left:12px;top:180px;z-index:30;font-size:12px;color:#fff;text-shadow:0 1px 2px #000;max-width:40vw;pointer-events:none';document.body.appendChild(log);
 document.body.appendChild(h);netHudUpd()}
function netHudUpd(){const i=document.getElementById('netInfo');if(!i)return;let s='SALA <b style="color:#ffb35a;letter-spacing:.15em">'+NET.sala+'</b> · '+(NET.modoN||NET.modo)+' · '+(NET.tabla.length)+' jug. · '+(NET.rtt|0)+' ms';
 if(NET.modo==='equipos')s+=' · Equipo '+(NET.eq===1?'<b style="color:#ff5a4a">ROJO</b>':'<b style="color:#4aa8ff">AZUL</b>');
 if(NET.pts!=null&&NET.modo!=='coop'&&NET.modo!=='construccion')s+=' · '+NET.pts+' pts';
 if(NET.circuito){const c=NET.circuito[NET.cp%NET.circuito.length];const d=Math.hypot(c.x-P.x,c.z-P.z)|0;if(d<12)NET.cp++;s+=' · Control '+((NET.cp%NET.circuito.length)+1)+'/'+NET.circuito.length+' a '+d+' m'}
 if(!NET.vivo)s+=' · Eliminado';
 i.innerHTML=s;netCoopHud()}
function netChat(t){NET.chat.push({t,ts:performance.now()});if(NET.chat.length>6)NET.chat.shift();const l=document.getElementById('netLog');if(l)l.innerHTML=NET.chat.map(c=>'<div>'+esc(c.t)+'</div>').join('')}
function netChatRapido(){let d=document.getElementById('netc');if(d){d.remove();return}d=document.createElement('div');d.id='netc';d.style.cssText='position:fixed;left:50%;top:106px;transform:translateX(-50%);z-index:31;display:grid;grid-template-columns:repeat(4,auto);gap:6px';
 (NET.chatR||[]).forEach((t,i)=>{const x=document.createElement('button');x.type='button';x.textContent=t;x.style.cssText='background:#14203a;color:#fff;border:1px solid #3a4f72;border-radius:8px;padding:7px 10px;font:inherit;font-size:12px';x.onclick=ev=>{ev.stopPropagation();NET.ws&&NET.ws.send(JSON.stringify({t:'chat',r:i}));d.remove()};d.appendChild(x)});document.body.appendChild(d)}
function netTabla(){let d=document.getElementById('nett');if(d){d.remove();return}d=document.createElement('div');d.id='nett';d.style.cssText='position:fixed;left:50%;top:106px;transform:translateX(-50%);z-index:31;background:rgba(10,16,28,.92);border:1px solid #3a4f72;border-radius:10px;padding:10px 14px;color:#fff;font-size:13px;min-width:280px';
 const filas=[...NET.tabla].sort((a,b)=>b[8]-a[8]).map(r=>{const j=NET.jug.get(r[0])||{};const eq=r[9]===1?'🔴 ':r[9]===2?'🔵 ':'';return'<tr><td>'+eq+esc(j.nombre||'?')+(r[0]===NET.id?' (tú)':'')+'</td><td style="text-align:right">'+r[8]+'</td><td style="text-align:right">'+(r[6]?r[5]+'❤':'☠')+'</td></tr>'}).join('');
 d.innerHTML='<b>JUGADORES · SALA '+NET.sala+'</b><table style="width:100%;margin-top:6px">'+'<tr style="opacity:.6"><td>Nombre</td><td style="text-align:right">Pts</td><td style="text-align:right">Vida</td></tr>'+filas+'</table>';d.onclick=()=>d.remove();document.body.appendChild(d)}
function netFin(e){let d=document.getElementById('netf');if(d)d.remove();d=document.createElement('div');d.id='netf';d.style.cssText='position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);color:#fff;pointer-events:none';
 d.innerHTML='<div style="text-align:center"><h1 style="letter-spacing:.1em;color:#ffb35a">'+esc(e.txt)+'</h1>'+(e.tabla||[]).slice(0,8).map((r,i)=>'<div>'+(i+1)+'. '+esc(r.nombre)+' · '+r.pts+' pts</div>').join('')+'<p style="opacity:.7">Nueva ronda en unos segundos…</p></div>';document.body.appendChild(d)}

/* ---- puntos de control de carrera visibles ---- */
{const f=updEvents;updEvents=function(dt){f(dt);if(!NET.on)return;if(!NET.vivo)firing=false;
 const m=NET.misionCoop;
 if(m?.fase==='objetivo'&&m.destino&&rnd()<.3){
  const c=m.destino;emit(c.x+(rnd()-.5)*3,rnd()*16,c.z+(rnd()-.5)*3,0,3,0,.8,.35,0x3affd8,-1);
 }
 if(NET.circuito&&rnd()<.6){const c=NET.circuito[NET.cp%NET.circuito.length];emit(c.x+(rnd()-.5)*3,rnd()*14,c.z+(rnd()-.5)*3,0,3,0,.8,.35,0x3affd8,-1)}}}

/* ---- botón en el menú principal ---- */
{const f=mmMain;mmMain=function(){f();try{mmBtn('EN LÍNEA','Juega con amigos: Wi-Fi o internet',netPanel)}catch(e){LOGE(e)}};try{if(typeof mm!=='undefined'&&mm.children.length)mmMain()}catch(e){LOGE(e)}}
