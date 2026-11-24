/* ===== Ajustes gráficos automáticos según el teléfono (solo la primera vez) =====
   Mira la GPU (Adreno / Mali / PowerVR), la memoria que declara el navegador y los núcleos, y elige Bajo / Medio / Alto.
   El ajuste automático por FPS sigue activo encima: si va lento, baja más. */
function claseDispositivo(){let gpu='';try{const d=gl.getExtension('WEBGL_debug_renderer_info');gpu=String(d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))}catch(e){}
 const mem=navigator.deviceMemory||4,nuc=navigator.hardwareConcurrency||4;let c='medio',m;
 if(/swiftshader|llvmpipe|software/i.test(gpu))c='bajo';
 else if(m=gpu.match(/Adreno[^0-9]*(\d{3})/i)){const n=+m[1];c=n>=640?'alto':n>=618?'medio':'bajo'}
 else if(m=gpu.match(/Mali-G(\d+)/i)){const n=+m[1];c=n>=710?'alto':n>=68?'medio':n>=57?'medio':'bajo'}
 else if(/Mali-T|PowerVR|Vivante/i.test(gpu))c='bajo';
 else if(/Immortalis|Xclipse|Apple/i.test(gpu))c='alto';
 if(mem<=2&&c==='alto')c='medio';if(mem<=1||nuc<=4&&c!=='bajo'&&mem<=2)c=c==='alto'?'medio':c==='medio'&&mem<=1?'bajo':c;
 return{c,gpu,mem,nuc}}
(function(){let primera=false;try{primera=!localStorage.getItem('art_gfx_dev')}catch(e){}if(!primera)return;
 const d=claseDispositivo();try{localStorage.setItem('art_gfx_dev',JSON.stringify(d))}catch(e){}
 let yaAjustado=false;try{const g=JSON.parse(localStorage.getItem('art_gfx')||'null');yaAjustado=!!(g&&g.q&&g.q!=='auto')}catch(e){}
 if(yaAjustado||typeof PRESETS==='undefined'||!PRESETS[d.c])return;
 Object.assign(GFX,PRESETS[d.c],{q:d.c,auto:true});try{saveG();applyGfx()}catch(e){LOGE(e)}
 console.log('[ARTÍFICE] calidad inicial: '+d.c+' · GPU '+d.gpu+' · memoria '+d.mem+' GB · '+d.nuc+' núcleos')})();
