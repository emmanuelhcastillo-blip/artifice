async function init(){
const status=document.getElementById('catalog');
try{const r=await fetch('./asset-catalog.json');if(!r.ok)throw Error('No catalog');const m=await r.json();status.textContent=m.summary.files+' recursos verificados · '+(m.summary.bytes/1048576).toFixed(1)+' MiB de recursos · '+m.summary.qaOnly+' archivos de referencia no liberados para producción. Todo se carga localmente.';status.dataset.ready='true'}catch(e){status.textContent='Catálogo no disponible: compilación parcial de laboratorio.';status.dataset.ready='false'}

}
init();
