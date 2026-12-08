/* ===== Fase 1 · medida 5 (liberación y cachés) — mallas SDF de objetos sin dueño =====
   Medido (tools/qa/recorrido.js): cada persona o coche que aparece hornea sus mallas SDF en ensureMeshes
   y nadie las libera al desaparecer (+214 mallas vivas por vuelta). Además, las personas se dibujan con el
   modelo M3D (gltf3d.js), así que su horneado SDF era CPU gastada en mallas que nunca se pintan.
   1) Horneado perezoso para vecinos dibujados por M3D: se hornea solo si drawItem llega a necesitarlo.
   2) Barrido cada 3 s: se liberan mallas de objetos que ya no están en el mundo ni se dibujaron en 15 s,
      comprobando antes que ninguna malla esté compartida con un objeto vivo. Reversible: quitar este archivo de build.py. */
const RND={vivos:new Set(),lazy:false,horneados:0,liberados:0,saltados:0,t:0,msB:0,msBmax:0,msL:0,msLmax:0,nL:0};
{const f=ensureMeshes;ensureMeshes=function(it){if(RND.lazy&&it&&!it.meshes){RND.saltados++;return it}const had=it&&it.meshes,r=f(it);if(it&&it.meshes&&!had){RND.vivos.add(it);RND.horneados++}return r}}
{const f=spawnEnt;spawnEnt=function(it,team){RND.lazy=team==='civil'&&typeof G3!=='undefined'&&G3.ok&&typeof G3_GENTE!=='undefined'&&G3_GENTE[0]==='persona_h'&&!!(it&&typeof JOBS!=='undefined'&&JOBS[it.id]);try{return f.apply(this,arguments)}finally{RND.lazy=false}}}
{const f=drawItem;drawItem=function(it,M,pr,fl){if(it){if(!it.meshes){const t0=performance.now();ensureMeshes(it);const d=performance.now()-t0;RND.msL+=d;RND.nL++;if(d>RND.msLmax)RND.msLmax=d}it.__vd=TIME;if(it.meshesLo)RND.vivos.add(it)}return f.apply(this,arguments)}}
function rndBarrer(){const vivo=new Set(),usadas=new Set(),add=it=>{if(!it||vivo.has(it))return;vivo.add(it);for(const m of it.meshes||[])m&&usadas.add(m);for(const m of it.meshesLo||[])m&&usadas.add(m)};
 for(const e of ents)add(e.it);for(const v of vehs)add(v.it);for(const s of slots)add(s);for(const s of structs)add(s.it);
 try{for(const k in eCache)add(eCache[k])}catch(e){}try{add(vmCache)}catch(e){}try{for(const k in BC)add(BC[k])}catch(e){}if(P.veh)add(P.veh.it);
 for(const it of RND.vivos)if(it.__vd>TIME-15)add(it);
 for(const it of RND.vivos){if(vivo.has(it))continue;for(const k of['meshes','meshesLo'])if(it[k]){for(const m of it[k])if(m&&!usadas.has(m)){try{m.dispose()}catch(e){}usadas.add(m)}it[k]=null}RND.vivos.delete(it);RND.liberados++}}
{const f=drawObjs;let ult=0;drawObjs=function(nc){if(!nc&&TIME-ult>3){ult=TIME;const t0=performance.now();try{rndBarrer()}catch(e){LOGE(e)}const d=performance.now()-t0;RND.msB+=d;if(d>RND.msBmax)RND.msBmax=d}return f.apply(this,arguments)}}
