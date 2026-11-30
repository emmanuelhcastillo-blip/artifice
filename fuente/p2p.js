/* ===== ARTÍFICE · sala "con amigos" (sin servidor) =====
   Un teléfono hace de ANFITRIÓN: corre la misma simulación autoritativa del servidor (lobby.js) dentro del juego, y los demás se conectan
   directo a él (WebRTC con PeerJS; el código de 4 letras es la dirección). Solo hace falta internet; PeerJS pone el encuentro y, si la red lo exige, un relevo.
   Límites honestos: si el anfitrión cierra o se queda sin conexión, la sala termina; el anfitrión tiene ventaja de latencia; el anfitrión podría hacer trampa. */
const P2P={cargando:null,peer:null,lobby:null,iv:null};
function p2pCargar(){return P2P.cargando||(P2P.cargando=new Promise((res,rej)=>{if(window.Peer)return res();const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=()=>res();s.onerror=()=>{P2P.cargando=null;rej(new Error('No se pudo cargar el módulo de conexión'))};document.head.appendChild(s)}))}
const p2pId=c=>'artifice-'+c, p2pLetras='ABCDEFGHJKMNPQRSTUVWXYZ23456789', p2pCodigo=()=>{let c='';for(let i=0;i<4;i++)c+=p2pLetras[(Math.random()*p2pLetras.length)|0];return c};
function p2pCerrar(){try{clearInterval(P2P.iv)}catch(e){}P2P.iv=null;try{P2P.peer&&P2P.peer.destroy()}catch(e){}P2P.peer=null;P2P.lobby=null}
/* devuelve (promesa) un objeto con la forma de WebSocket */
function p2pTransporte(accion,codigo,estado){return p2pCargar().then(()=>new Promise((res,rej)=>{
 const cfg=Object.assign({debug:0},window.PEER_CFG||{});
 if(accion==='crear'){let intentos=0;const abrir=()=>{const cod=p2pCodigo();let peer;try{peer=new Peer(p2pId(cod),cfg)}catch(e){return rej(e)}
   peer.on('error',e=>{if(e&&e.type==='unavailable-id'&&++intentos<6){try{peer.destroy()}catch(x){}return abrir()}rej(new Error(e&&e.type==='network'||e&&e.type==='server-error'||e&&e.type==='socket-error'?'No hay conexión con el servicio de encuentro. Revisa tu internet.':'No se pudo crear la sala ('+(e&&e.type||'error')+')'))});
   peer.on('open',()=>{P2P.peer=peer;P2P.lobby=ArtLobby.crearLobby({permitirCodigo:true,maxSalas:1});P2P.iv=setInterval(()=>P2P.lobby.paso(),50);
    peer.on('connection',conn=>{conn.on('open',()=>{const sock={readyState:1,send:t=>{try{conn.send(t)}catch(e){}},close:()=>{try{conn.close()}catch(e){}}};const h=P2P.lobby.conectar(sock);conn.on('data',d=>h.mensaje(typeof d==='string'?d:JSON.stringify(d)));conn.on('close',()=>h.cerrar());conn.on('error',()=>h.cerrar())})});
    peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
    const cli={readyState:1,onopen:null,onmessage:null,onclose:null,onerror:null,codigo:cod},srv={readyState:1,send(t){setTimeout(()=>{if(cli.onmessage)cli.onmessage({data:t})},0)},close(){}};
    const h=P2P.lobby.conectar(srv);cli.send=t=>setTimeout(()=>h.mensaje(t),0);cli.close=()=>{try{h.cerrar()}catch(e){}if(cli.onclose)cli.onclose()};
    res(cli)})};abrir()}
 else{const peer=new Peer(undefined,cfg);P2P.peer=peer;let abierto=false;
  const ws={readyState:0,onopen:null,onmessage:null,onclose:null,onerror:null,send(t){try{ws.conn.send(t)}catch(e){}},close(){try{ws.conn&&ws.conn.close()}catch(e){}try{peer.destroy()}catch(e){}}};
  peer.on('error',e=>{if(abierto)return;const t=e&&e.type;if(t==='peer-unavailable')rej(new Error('No existe la sala '+codigo+'. Revisa el código y que tu amigo siga con el juego abierto.'));else rej(new Error('No hay conexión con el servicio de encuentro. Revisa tu internet.'))});
  peer.on('open',()=>{const conn=peer.connect(p2pId(codigo),{reliable:true,serialization:'json'});ws.conn=conn;
   conn.on('open',()=>{abierto=true;ws.readyState=1;res(ws)});
   conn.on('data',d=>{if(ws.onmessage)ws.onmessage({data:typeof d==='string'?d:JSON.stringify(d)})});
   conn.on('close',()=>{ws.readyState=3;if(ws.onclose)ws.onclose()});
   conn.on('error',()=>{if(!abierto)rej(new Error('No se pudo conectar con el anfitrión. Puede que su red no permita conexión directa.'))});
   setTimeout(()=>{if(!abierto)rej(new Error('El anfitrión no responde. ¿Sigue con el juego abierto? Si tienen redes distintas, prueba con un servidor propio.'))},12000)})}}))}
