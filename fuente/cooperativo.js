/* La sala reúne las palabras; el motor local fabrica la creación una sola vez. */
function netCoopEnviar(accion, datos={}){
 if(!NET.on||!NET.misionCoop||NET.ws?.readyState!==1)return;
 NET.ws.send(JSON.stringify({t:'misionCoop',mision:NET.misionCoop.id,accion,...datos}));
}
function netCoopForjaActiva(f){
 return NET.on&&f.socket===NET.ws&&f.mision===NET.misionCoop?.id&&f.intento===NET.misionCoop.intento;
}
function netCoopFabricar(m){
 const f={...m,socket:NET.ws};
 if(creating||G.paused||SP.on||!NET.vivo){
  netCoopEnviar('cancelar',{intento:m.intento});
  toast('Cierra la pausa o termina tu creación antes de forjar juntos.');
  return;
 }
 netCoopCerrar();
 requestCreate(m.texto,false,f);
}
function netCoopResultado(it,f){
 if(!netCoopForjaActiva(f))return;
 const obj=serItem(it);
 if(!obj||JSON.stringify(obj).length>60000){
  netCoopEnviar('cancelar',{intento:f.intento});
  toast('La creación es demasiado grande. Prueben una frase más sencilla.');
  return;
 }
 NET.ws.send(JSON.stringify({t:'crear',forja:f.intento,obj}));
}
function netCoopCerrar(){
 const caja=document.getElementById('netCoopPanel');
 if(!caja)return;
 caja.remove();typing=false;document.body.classList.remove('uiopen');
}
function netCoopAbrir(){
 if(!NET.misionCoop||document.getElementById('netCoopPanel'))return;
 if(typing)return;
 const caja=document.createElement('div');
 caja.id='netCoopPanel';caja.setAttribute('role','dialog');caja.setAttribute('aria-label','Misión cooperativa');
 caja.innerHTML=`<section>
  <h2 id="netCoopTitulo"></h2>
  <p id="netCoopPaso" role="status"></p>
  <ul id="netCoopAportes"></ul>
  <p id="netCoopFrase"></p>
  <form id="netCoopForm">
   <label for="netCoopTexto">Tu aporte</label>
   <div class="netCoopLinea"><input id="netCoopTexto" maxlength="34" autocomplete="off"><button class="btn" type="submit">APORTAR</button></div>
  </form>
  <div class="netCoopLinea">
   <button class="btn" id="netCoopForjar" type="button">CREAR JUNTOS</button>
   <button class="btn" id="netCoopRecuperar" type="button">RECUPERAR CREACIÓN</button>
   <button class="btn" id="netCoopSiguiente" type="button">SIGUIENTE MISIÓN</button>
   <button class="btn alt" id="netCoopCerrar" type="button">VOLVER</button>
  </div>
 </section>`;
 document.body.appendChild(caja);
 typing=true;document.body.classList.add('uiopen');firing=false;clicked=false;
 for(const k in keys)keys[k]=false;
 tm.x=tm.y=0;
 const input=caja.querySelector('#netCoopTexto');
 input.value=NET.misionCoop.aportes.find(a=>a.id===NET.id)?.texto||'';
 caja.querySelector('form').onsubmit=e=>{e.preventDefault();netCoopEnviar('aporte',{texto:input.value});input.blur()};
 caja.querySelector('#netCoopForjar').onclick=()=>netCoopEnviar('forjar');
 caja.querySelector('#netCoopRecuperar').onclick=()=>netCoopEnviar('recuperar');
 caja.querySelector('#netCoopSiguiente').onclick=()=>netCoopEnviar('siguiente');
 caja.querySelector('#netCoopCerrar').onclick=netCoopCerrar;
 caja.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();netCoopCerrar()}
 });
 netCoopPanel();
}
function netCoopPaso(m){
 if(m.fase==='ideas')return 'Escriban entre dos personas '+(m.clase==='weapon'?'un arma':'un vehículo')+'. Una aporta el objeto y otra lo modifica. También pueden editar su aporte.';
 if(m.fase==='forjando')return 'El motor de palabras está montando su creación.';
 if(m.fase==='completa')return 'Misión completada. La sala recibió 100 puntos por jugador.';
 if(m.tipo==='defensa')return 'Derroten a la patrulla que llega por la avenida norte con el arma que crearon. '+m.progreso+'/'+m.meta+' bajas con esa arma.';
 return 'Reúnanse en el punto marcado. Al menos una persona debe llegar conduciendo el vehículo que crearon. '+m.progreso+'/'+m.meta+' en el punto.';
}
function netCoopPanel(){
 const m=NET.misionCoop,caja=document.getElementById('netCoopPanel');
 if(!m||!caja)return;
 const get=id=>caja.querySelector('#'+id);
 get('netCoopTitulo').textContent=m.titulo;
 get('netCoopPaso').textContent=netCoopPaso(m);
 const aportes=get('netCoopAportes');
 aportes.replaceChildren(...m.aportes.map(a=>{
  const el=document.createElement('li');el.textContent=(a.id===NET.id?'Tú':a.nombre)+': '+a.texto;return el;
 }));
 aportes.hidden=!m.aportes.length;
 get('netCoopFrase').textContent=m.aportes.length?'Frase conjunta · «'+m.aportes.map(a=>a.texto).join(' ')+'»':'';
 const input=get('netCoopTexto');
 if(input.dataset.mision!==String(m.id)){
  input.dataset.mision=String(m.id);input.value=m.aportes.find(a=>a.id===NET.id)?.texto||'';
 }
 input.placeholder='Ej. '+(m.aportes.some(a=>a.id!==NET.id)?m.modificador:m.modelo);
 get('netCoopForm').hidden=m.fase!=='ideas';
 const forjar=get('netCoopForjar');
 forjar.hidden=m.fase!=='ideas';
 forjar.disabled=m.aportes.length<2||!m.aportes.some(a=>a.id===NET.id);
 get('netCoopRecuperar').hidden=m.fase!=='objetivo';
 get('netCoopSiguiente').hidden=m.fase!=='completa';
}
function netCoopEstado(m){
 const antes=NET.misionCoop;
 NET.misionCoop=m;
 if(creating?.forja&&!netCoopForjaActiva(creating.forja)){creating=null;stat('')}
 if(antes?.fase==='objetivo'&&m.fase==='completa')toast('Misión completada · +100 puntos',3500);
 netCoopPanel();netCoopHud();
}
function netCoopHud(){
 const m=NET.misionCoop, el=document.getElementById('netCoopResumen');
 if(!m||!el)return;
 let paso=m.fase==='ideas'?m.aportes.length+' aportes · mínimo 2':m.fase==='forjando'?'Creando juntos':m.fase==='completa'?'Completada · +100 puntos':m.progreso+'/'+m.meta+(m.tipo==='defensa'?' bajas':' reunidos');
 if(m.fase==='objetivo'&&m.destino)paso+=' · '+Math.round(Math.hypot(P.x-m.destino.x,P.z-m.destino.z))+' m';
 const texto=m.titulo+' · '+paso;
 if(el.textContent!==texto)el.textContent=texto;
}
