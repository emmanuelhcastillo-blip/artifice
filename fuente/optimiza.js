/* ===== Optimización: césped en malla aparte por bloque, dibujado solo cerca =====
   Medido (24-nov): el césped era ~32 % de los triángulos de cada bloque y se dibujaba hasta el horizonte y en las sombras. */
{const TAG=new WeakMap();const s0=scu;scu=function(k,f){const g=s0(k,f);if(g&&typeof g==='object')TAG.set(g,k);return g};
 let TG=null;const p0=putGB;putGB=function(PG,g,...a){if(TG&&PG!==TG){const k=TAG.get(g);if(k&&/^tuft/.test(k))return p0(TG,g,...a)}return p0(PG,g,...a)};
 const g0=genChunk;genChunk=function(...a){const prev=TG;TG=new GB();try{const c=g0(...a);if(c&&TG.i.length)c.grass=TG.mesh();return c}finally{TG=prev}};
 const d0=disposeChunk;disposeChunk=function(c){d0(c);if(c&&c.grass){c.grass.dispose();c.grass=null}}}
