/* ===== Fase 1 · medida 5 (liberación y cachés) — mallas SDF de objetos sin dueño =====
   Medido (tools/qa/recorrido.js): cada persona o coche que aparece hornea sus mallas SDF en ensureMeshes
   y nadie las libera al desaparecer (+214 mallas vivas por vuelta). Además, las personas se dibujan con el
   modelo M3D (gltf3d.js), así que su horneado SDF era CPU gastada en mallas que nunca se pintan.
   1) Horneado perezoso para vecinos dibujados por M3D: se hornea solo si drawItem llega a necesitarlo.
   2) Barrido cada 3 s: se liberan mallas de objetos que ya no están en el mundo ni se dibujaron en 15 s,
      comprobando antes que ninguna malla esté compartida con un objeto vivo. Reversible: quitar este archivo de build.py. */
const RND_TRAF=new Map();
const RND={vivos:new Set(),lazy:false,horneados:0,liberados:0,saltados:0,t:0,msB:0,msBmax:0,msL:0,msLmax:0,nL:0};
{const f=ensureMeshes;ensureMeshes=function(it){if(RND.lazy&&it&&!it.meshes){RND.saltados++;return it}const had=it&&it.meshes,r=f(it);if(it&&it.meshes&&!had){RND.vivos.add(it);RND.horneados++}return r}}
{const f=spawnEnt;spawnEnt=function(it,team){RND.lazy=team==='civil'&&typeof G3!=='undefined'&&G3.ok&&typeof G3_GENTE!=='undefined'&&G3_GENTE[0]==='persona_h'&&!!(it&&typeof JOBS!=='undefined'&&JOBS[it.id]);try{return f.apply(this,arguments)}finally{RND.lazy=false}}}
{const f=drawItem;drawItem=function(it,M,pr,fl){if(it){if(!it.meshes){const t0=performance.now();ensureMeshes(it);const d=performance.now()-t0;RND.msL+=d;RND.nL++;if(d>RND.msLmax)RND.msLmax=d}it.__vd=TIME;if(it.meshesLo)RND.vivos.add(it)}return f.apply(this,arguments)}}
function rndBarrer(){const vivo=new Set(),usadas=new Set(),add=it=>{if(!it||vivo.has(it))return;vivo.add(it);for(const m of it.meshes||[])m&&usadas.add(m);for(const m of it.meshesLo||[])m&&usadas.add(m)};
 for(const e of ents)add(e.it);for(const v of vehs)add(v.it);for(const s of slots)add(s);for(const s of structs)add(s.it);
 try{for(const k in eCache)add(eCache[k])}catch(e){}try{add(vmCache)}catch(e){}try{for(const k in BC)add(BC[k])}catch(e){}if(P.veh)add(P.veh.it);for(const m of RND_TRAF.values())add({meshes:m});
 for(const it of RND.vivos)if(it.__vd>TIME-15)add(it);
 for(const it of RND.vivos){if(vivo.has(it))continue;for(const k of['meshes','meshesLo'])if(it[k]){for(const m of it[k])if(m&&!usadas.has(m)){try{m.dispose()}catch(e){}usadas.add(m)}it[k]=null}RND.vivos.delete(it);RND.liberados++}}
{const f=drawObjs;let ult=0;drawObjs=function(nc){if(!nc&&TIME-ult>3){ult=TIME;const t0=performance.now();try{rndBarrer()}catch(e){LOGE(e)}const d=performance.now()-t0;RND.msB+=d;if(d>RND.msBmax)RND.msBmax=d}return f.apply(this,arguments)}}
/* ===== Medida 1 · instrumentación por fase del fotograma (CPU, muestra circular de 256) =====
   RND.pases() devuelve p50/p95/máx en ms por fase desde la última lectura. Coste: dos performance.now() por fase. */
RND.fases={};
function rndMedir(nombre,f){const F=RND.fases[nombre]={m:new Float32Array(256),n:0};return function(){const t=performance.now();try{return f.apply(this,arguments)}finally{F.m[F.n++&255]=performance.now()-t}}}
update=rndMedir('simulacion',update);render=rndMedir('render_total',render);shadowPass=rndMedir('sombras',shadowPass);streamChunks=rndMedir('streaming',streamChunks);
if(typeof mrDibujar==='function')mrDibujar=rndMedir('ciudad',mrDibujar);
{const g=drawObjs,f=rndMedir('escena_sin_sombra',g);drawObjs=function(nc){return nc?g(nc):f(nc)}}
RND.pases=function(){const o={};for(const k in RND.fases){const F=RND.fases[k],n=Math.min(F.n,256);if(!n)continue;const a=Array.from(F.m.subarray(0,n)).sort((x,y)=>x-y);o[k]={n:F.n,p50:+a[n>>1].toFixed(2),p95:+a[Math.floor(n*.95)].toFixed(2),max:+a[n-1].toFixed(2)};F.n=0}return o};

/* ===== Medida 4 · caché de mallas del tráfico (causa medida de los tirones de 0,4–0,9 s) =====
   Perfil de CPU (tools/qa/recorrido.js con PERFIL=1): 5,7 s por vuelta en manageVehs→makeVeh→ensureMeshes→sdfBake,
   porque cada coche de tráfico es un objeto nuevo y vuelve a hornear su malla SDF aunque sea el mismo modelo.
   Ahora los coches de tráfico sin modificadores comparten las mallas por modelo (RND_TRAF); el barrido no las libera.
   Además, en el menú se hornean los modelos de CARS de uno en uno cuando el hilo está libre. En partida no se hornea:
   si el modelo elegido aún no está, el tráfico usa uno ya horneado (un horneado no se puede partir y daría un tirón). */
{const mk=makeItem;let traf=false;
 const mv=manageVehs;manageVehs=function(){traf=true;try{return mv.apply(this,arguments)}finally{traf=false}};
 makeItem=function(id,mods,nt){if(traf&&(!mods||!Object.keys(mods).length)&&!nt&&!RND_TRAF.has('traf:'+id)&&RND_TRAF.size){const hechos=[...RND_TRAF.keys()].filter(k=>k.startsWith('traf:'));if(hechos.length){id=hechos[(Math.random()*hechos.length)|0].slice(5);RND.trafSust=(RND.trafSust||0)+1;arguments[0]=id}}const it=mk.apply(this,arguments);if(traf&&it&&(!mods||!Object.keys(mods).length)&&!nt)it.__clave='traf:'+id;return it};
 const em=ensureMeshes;ensureMeshes=function(it){if(it&&it.__clave&&!it.meshes){const c=RND_TRAF.get(it.__clave);if(c){it.meshes=c;RND.trafReuso=(RND.trafReuso||0)+1;return it}const r=em(it);if(it.meshes)RND_TRAF.set(it.__clave,it.meshes);return r}return em(it)};
 if(typeof rebake==='function'){const rb=rebake;rebake=function(){RND_TRAF.clear();return rb.apply(this,arguments)}}
 const pre=()=>{if(typeof G==='undefined'||G.state!=='menu')return;const id=CARS.find(k=>!RND_TRAF.has('traf:'+k));if(!id)return;
  const t0=performance.now();try{const it=mk(id,{});it.__clave='traf:'+id;ensureMeshes(it)}catch(e){LOGE(e)}RND.msPre=(RND.msPre||0)+performance.now()-t0;
  sig()};
 const sig=()=>{if(typeof requestIdleCallback==='function')requestIdleCallback(pre,{timeout:1500});else setTimeout(pre,300)};
 setTimeout(sig,300)}
