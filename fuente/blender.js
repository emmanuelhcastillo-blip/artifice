/* ===== Modelos propios hechos en Blender (tools/blender) =====
   Se SUMAN a los de Quaternius: personajes con ropa recoloreable, auto/camioneta/autobús/moto con ruedas que giran,
   y armas genéricas con materiales oscuros reales (corrige las armas que salían casi blancas). */
if(typeof MDLS!=='undefined'&&typeof MDLS_B!=='undefined'){Object.assign(MDLS,MDLS_B);
 /* personajes: la mitad de los hombres usan los modelos nuevos (la ropa la sigue eligiendo el juego) */
 {const h0=humanoid,BV=['b_civil','b_policia','b_bombero','b_doctor','b_cientifico','b_rockero'].filter(k=>MDLS[k]);
  humanoid=function(p,o){if(o.mech||o.bone||o.fem||!BV.length)return h0(p,o);const hh=(((o.shirt|0)*7)^((o.pants|0)*13)^((o.skin|0)*3))>>>0;if(((hh>>>4)&1)===0)return h0(p,o);
   const k='hm'+(hh%4),keep=MDLS[k];MDLS[k]=MDLS[BV[(hh>>>5)%BV.length]];try{return h0(p,o)}finally{MDLS[k]=keep}}}
 /* vehículos */
 const vehB=(k,pm)=>{const M=MDLS[k];if(!M)return null;const cols=pm!=null?[null,null,null,null,null,null,null,pm,shade(pm,.72)]:null;const parts=[];
  for(const[nm,pt]of Object.entries(M.parts)){const bx=mdlBox(pt,cols,nm==='body'&&pm!=null?pm:(nm==='body'?0x9aa0a8:0x16181d));parts.push(Pt(nm==='body'?'body':'wheel',pt.pv.slice(),[bx]))}
  const e=M.ext,L=e[5]-e[2];return{parts,seat:[0,Math.min(e[4]-.25,1.25),e[2]+L*.58]}};
 const VB={moto:['b_moto',1],jeep:['b_camioneta',2],auto:['b_auto',3],autobus:['b_autobus',2]};
 for(const id in VB){const B=BASES[id];if(!B||!MDLS[VB[id][0]])continue;const ob=B.b,[k,n]=VB[id];
  B.b=p=>{if(((p.m>>>0)%n)!==0)return ob(p);return vehB(k,p.m)||ob(p)}}
 /* armas modernas genéricas */
 {const gPrev=gunModel,GB_={pistola:'b_pistola',revolver:'b_pistola',subfusil:'b_subfusil',ametralladora:'b_rifle',fusil:'b_rifle',rifle:'b_rifle',escopeta:'b_escopeta',francotirador:'b_francotirador'};
  gunModel=function(p,o){const r=gPrev(p,o);const k=GB_[o.id];if(!k||!MDLS[k])return r;try{
   const ex=extents(r.parts),M=MDLS[k],e=M.ext,Lm=e[5]-e[2],s=ex.d/Lm;const bx=mdlBox(M.parts.body,null,0x2a2c30);
   bx[0]=(ex.x0+ex.x1)/2;bx[1]=(ex.y0+ex.y1)/2;bx[2]=(ex.z0+ex.z1)/2;bx[3]=(e[3]-e[0])*s;bx[4]=(e[4]-e[1])*s;bx[5]=ex.d;
   const pv=r.parts[0]?r.parts[0].pv.slice():[0,0,0];return{...r,parts:[Pt('body',pv,[bx])]}}catch(x){LOGE(x);return r}}}
 for(const k of Object.keys(eCache))delete eCache[k]}
/* ---- fusión de dos armas con modelo de malla real: UNA sola arma (antes se dibujaban las dos superpuestas) ---- */
{const f1=fuse1;fuse1=function(a,b,nt){try{if(a&&b&&a.kind==='weapon'&&b.kind==='weapon'&&a.id!==b.id){const malla=it=>it.parts.some(p=>p.boxes.some(x=>x[7]===9));
  if(malla(a)||malla(b)){const P=(a.gun&&b.gun&&(b.gun.dmg||0)>(a.gun.dmg||0))?b:a,S=P===a?b:a,parts=cloneParts(P.parts,1);
   const sc=S.parts[0]&&S.parts[0].boxes[0]?S.parts[0].boxes[0][6]:null;if(sc!=null)for(const p of parts)for(const bx of p.boxes)bx[6]=mixc(bx[6],sc,.35);
   return mkFused(P,S,parts,{name:P.sn+' '+S.sn,nameText:nt,size:P.size})}}}catch(e){LOGE(e)}return f1(a,b,nt)}}
