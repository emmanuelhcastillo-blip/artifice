/* ===== Guardado con versión y migraciones (va PRIMERO en el paquete) =====
   Antes de que el juego lea nada, comprueba la versión del guardado, hace copia de seguridad y migra.
   v1-2: claves sueltas (art_open, art_up, art_lore, art_save2, art_slots…) sin número de versión global.
   v3:   igual, más art_ver=3 y limpieza de datos dañados (se apartan a la copia, no se borran). */
const SAVE_VER=3;
(function(){let ls;try{ls=window.localStorage;ls.getItem('x')}catch(e){return}
 const claves=[];for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k&&k.startsWith('art_')&&!k.startsWith('art_respaldo'))claves.push(k)}
 const v=parseInt(ls.getItem('art_ver')||'0',10)||(claves.length?2:SAVE_VER);
 if(v>SAVE_VER){console.warn('[ARTÍFICE] guardado de una versión más nueva ('+v+'); se usa tal cual');return}
 if(v===SAVE_VER){if(!ls.getItem('art_ver'))try{ls.setItem('art_ver',String(SAVE_VER))}catch(e){}return}
 const resp={};for(const k of claves)resp[k]=ls.getItem(k);
 try{ls.setItem('art_respaldo_v'+v,JSON.stringify({t:Date.now(),datos:resp}))}catch(e){console.warn('[ARTÍFICE] sin espacio para la copia de seguridad')}
 const MIG={
  2:()=>{ // v2 → v3: valida cada JSON; lo dañado se aparta (queda en la copia) para que el juego no se caiga al cargar
   for(const k of claves){if(k==='art_sens'||k==='art_last'||k==='art_ver')continue;const s=ls.getItem(k);if(s==null)continue;try{JSON.parse(s)}catch(e){ls.removeItem(k);console.warn('[ARTÍFICE] guardado dañado apartado: '+k)}}
   try{const s=JSON.parse(ls.getItem('art_save2')||'null');if(s&&!s.v){s.v=2;ls.setItem('art_save2',JSON.stringify(s))}}catch(e){}}};
 for(let x=v;x<SAVE_VER;x++){try{MIG[x]&&MIG[x]()}catch(e){console.warn('[ARTÍFICE] migración '+x+' falló',e)}}
 try{ls.setItem('art_ver',String(SAVE_VER))}catch(e){}})();
