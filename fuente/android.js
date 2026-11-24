/* ---- Android: botón ATRÁS (lo llama MainActivity) ----
   Cierra lo que esté abierto; si estás jugando abre el menú de pausa; si ya está en pausa, vuelve al juego.
   Devuelve 'exit' solo en el menú principal (entonces Android manda la app al fondo, sin cerrarla). */
window.artBack=function(){try{
 const vis=s=>{const e=document.querySelector(s);return e&&!e.classList.contains('hide')&&getComputedStyle(e).display!=='none'};
 const cin=document.querySelector('#cin.on button');if(cin){cin.click();return'ok'}
 if(typeof MD!=='undefined'&&MD){mdlClose();return'ok'}
 if(typeof dlgNpc!=='undefined'&&dlgNpc){closeDlg();return'ok'}
 if(vis('#dic')){dicClose();return'ok'}
 if(vis('#cfg')){closeCfg();G.paused=true;$('#pause').classList.remove('hide');return'ok'}
 if(vis('#mk')){closeMk();return'ok'}
 if(G.state==='play'){if(!G.paused){autoPause()}else{G.paused=false;$('#pause').classList.add('hide')}return'ok'}
 if(G.state==='dead'||vis('#dead'))return'ok';
 return'exit'}catch(e){try{LOGE(e)}catch(x){}return'ok'}};
