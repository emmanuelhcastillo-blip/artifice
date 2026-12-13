/* ===== Fase 0 · medidor de rendimiento en el teléfono =====
   Muestra FPS y el peor fotograma arriba a la izquierda. Al tocarlo copia un informe (teléfono, GPU,
   FPS, tirones, memoria, posición) para pegarlo en el chat con Claude. Se apaga en Ajustes → General → Medidor de rendimiento.
   Mide con su propio requestAnimationFrame: no toca el bucle del juego. */
const MED={t:[],n:0,ult:0,tirones:0,inicio:performance.now(),peorSesion:0};
(function(){
 const N=240,buf=new Float32Array(N);let i=0,lleno=0,prev=0;
 function paso(ts){if(prev){const dt=ts-prev;buf[i]=dt;i=(i+1)%N;if(lleno<N)lleno++;
   if(ts-MED.inicio>8000){if(dt>50)MED.tirones++;if(dt>MED.peorSesion)MED.peorSesion=dt}}
  prev=ts;requestAnimationFrame(paso)}
 requestAnimationFrame(paso);
 MED.stats=function(){let s=0,peor=0;const a=[];for(let k=0;k<lleno;k++){s+=buf[k];a.push(buf[k]);if(buf[k]>peor)peor=buf[k]}
  a.sort((x,y)=>y-x);const p1=a.length?a[Math.max(0,Math.floor(a.length*.01))]:0;
  return{fps:s>0?lleno*1000/s:0,peor,p1,n:lleno}};
})();
MED.gpu=function(){try{const e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}catch(e){return '?'}};
MED.informe=function(){const s=MED.stats(),L=[];const mem=performance.memory;
 L.push('ARTÍFICE · informe de rendimiento');
 L.push('Navegador del teléfono: '+navigator.userAgent);
 L.push('Gráficos: '+MED.gpu());
 L.push('Pantalla: '+innerWidth+'×'+innerHeight+' · densidad '+(window.devicePixelRatio||1)+' · resolución del juego '+(typeof PR!=='undefined'?Math.round(PR*100):'?')+'%');
 L.push('FPS (últimos 4 s): '+s.fps.toFixed(1)+' · 1% más lento: '+s.p1.toFixed(0)+' ms · peor: '+s.peor.toFixed(0)+' ms');
 L.push('Tirones de más de 50 ms: '+MED.tirones+' · peor de la sesión: '+MED.peorSesion.toFixed(0)+' ms');
 if(mem)L.push('Memoria JS: '+(mem.usedJSHeapSize/1048576).toFixed(0)+' MB de '+(mem.jsHeapSizeLimit/1048576).toFixed(0)+' MB');
 if(navigator.deviceMemory)L.push('Memoria del teléfono (aprox.): '+navigator.deviceMemory+' GB');
 L.push('Tiempo desde que abrió: '+((performance.now()-MED.inicio)/1000).toFixed(0)+' s');
 try{if(typeof GFX!=='undefined')L.push('Gráficos elegidos: '+(GFX.q||'?')+' · sombras '+(GFX.sh?'sí':'no')+' · detalle '+GFX.det)}catch(e){}
 try{if(typeof P!=='undefined'&&P)L.push('Posición: '+Math.round(P.x)+', '+Math.round(P.y||0)+', '+Math.round(P.z))}catch(e){}
 try{if(typeof RND!=='undefined'&&RND.pases){const p=RND.pases();for(const k in p)L.push('  '+k+': mediana '+p[k].p50+' ms · máx '+p[k].max+' ms')}}catch(e){}
 return L.join('\n')};
MED.copiar=function(){const txt=MED.informe();let ok=false;
 try{const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,txt.length);ok=document.execCommand('copy');ta.remove()}catch(e){}
 if(!ok&&navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(()=>avisar('Informe copiado. Pégalo en el chat.'),()=>avisar('No se pudo copiar el informe'));return}
 avisar(ok?'Informe copiado. Pégalo en el chat.':'No se pudo copiar el informe');
 function avisar(m){try{toast(m)}catch(e){}}};
(function(){
 try{if(typeof GFX!=='undefined'&&GFX.medidor===undefined)GFX.medidor=true}catch(e){}
 const b=document.createElement('button');b.id='medidor';b.type='button';
 b.style.cssText='position:fixed;left:max(8px,env(safe-area-inset-left));bottom:max(4px,env(safe-area-inset-bottom));z-index:40;font:600 11px/1.3 system-ui,sans-serif;color:#d9ffd9;background:#000a;border:1px solid #fff3;border-radius:6px;padding:3px 7px;pointer-events:auto';
 b.title='Toca para copiar el informe de rendimiento';
 b.addEventListener('click',e=>{e.stopPropagation();MED.copiar()});
 b.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
 document.body.appendChild(b);
 if(typeof fpsEl!=='undefined')fpsEl.remove();
 setInterval(()=>{const ver=typeof GFX==='undefined'||GFX.medidor!==false;b.style.display=ver?'block':'none';if(!ver)return;
  const s=MED.stats();b.textContent=Math.round(s.fps)+' FPS · peor '+Math.round(s.peor)+' ms · copiar informe'},500);
})();
