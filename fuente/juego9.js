/* ===== juego9: modelos 3D reales (Quaternius, CC0) — personajes y vehículos ===== */
const MDL_REG=[];
function mdlDec(pt){if(pt._d)return pt._d;const s=atob(pt.b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 const nv=pt.nv,ni=pt.ni;let o=0;const sl=n=>{const r=u.buffer.slice(o,o+n);o+=n;return r};
 const P=new Int16Array(sl(nv*6)),N=new Int8Array(sl(nv*3)),C=new Uint8Array(sl(nv*3)),S=new Uint8Array(sl(nv)),I=new Uint16Array(sl(ni*2));
 return pt._d={P,N,C,S,I}}
const h2c=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
/* crea una caja tipo 9 (malla real) en coordenadas absolutas; cols[slot]=color hex */
function mdlBox(pt,cols,main){const d=mdlDec(pt),nv=pt.nv,pv=pt.pv,p=new Float32Array(nv*3),n=new Float32Array(nv*3),c=new Float32Array(nv*3);
 const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],cc={};
 for(let v=0;v<nv;v++){for(let k=0;k<3;k++){const a=d.P[v*3+k]/2000+pv[k];p[v*3+k]=a;if(a<mn[k])mn[k]=a;if(a>mx[k])mx[k]=a;n[v*3+k]=d.N[v*3+k]/127}
  const s=d.S[v];let col=null;if(cols&&cols[s]!=null){col=cc[s]||(cc[s]=h2c(cols[s]))}
  if(col){c[v*3]=col[0];c[v*3+1]=col[1];c[v*3+2]=col[2]}else{c[v*3]=d.C[v*3]/255;c[v*3+1]=d.C[v*3+1]/255;c[v*3+2]=d.C[v*3+2]/255}}
 const w=Math.max(mx[0]-mn[0],.02),h=Math.max(mx[1]-mn[1],.02),dd=Math.max(mx[2]-mn[2],.02),cx=(mn[0]+mx[0])/2,cy=(mn[1]+mx[1])/2,cz=(mn[2]+mx[2])/2;
 const mc=main!=null?main:(cols&&cols[3]!=null?cols[3]:0x888888);
 MDL_REG.push({p,n,c,s:d.S,i:d.I,w,h,d:dd,cx,cy,cz,mc,ms:main!=null?7:3});
 return[cx,cy,cz,w,h,dd,mc,9,MDL_REG.length-1]}
/* horneado: cajas tipo 9 = malla real escalada a la caja; el resto, SDF como siempre */
{const sb9=sdfBake;sdfBake=function(boxes,pv,role,lod,org,raw,cso){if(!boxes||!boxes.some(b=>b[7]===9))return sb9(boxes,pv,role,lod,org,raw,cso);
 const nb=boxes.filter(b=>b[7]!==9);if(boxes.gun)nb.gun=boxes.gun;if(boxes.car)nb.car=boxes.car;
 const G={p:[],n:[],c:[],u:[],i:[]};
 for(const b of boxes){if(b[7]!==9)continue;const e=MDL_REG[b[8]];if(!e)continue;const sx=b[3]/e.w,sy=b[4]/e.h,sz=b[5]/e.d,o=G.p.length/3,nv=e.p.length/3;
  const rc=b[6]!==e.mc?h2c(b[6]):null;
  for(let v=0;v<nv;v++){const j=v*3;G.p.push((e.p[j]-e.cx)*sx+b[0]-pv[0],(e.p[j+1]-e.cy)*sy+b[1]-pv[1],(e.p[j+2]-e.cz)*sz+b[2]-pv[2]);
   let nx=e.n[j]/sx,ny=e.n[j+1]/sy,nz=e.n[j+2]/sz;const l=Math.hypot(nx,ny,nz)||1;G.n.push(nx/l,ny/l,nz/l);
   if(rc&&e.s[v]===e.ms)G.c.push(rc[0],rc[1],rc[2]);else G.c.push(e.c[j],e.c[j+1],e.c[j+2]);G.u.push(0,0)}
  for(let k=0;k<e.i.length;k++)G.i.push(e.i[k]+o)}
 if(nb.length){let e=null;try{e=sb9(nb,pv,role,lod,org,true,cso)}catch(x){}
  if(e&&e.p&&e.p.length){const o=G.p.length/3;for(const x of e.p)G.p.push(x);for(const x of e.n)G.n.push(x);for(const x of e.c)G.c.push(x);if(e.u&&e.u.length)for(const x of e.u)G.u.push(x);else for(let k=0;k<e.p.length/3;k++)G.u.push(0,0);for(const x of e.i)G.i.push(x+o)}}
 if(!G.p.length)return null;return raw?G:new Mesh(G)}}
/* ---- personajes ---- */
{const hum3=humanoid;
 const RH=b=>{const s=.5,n=b.slice();n[0]*=s;n[1]=1.71+(b[1]-1.69)*s;n[2]*=s;n[3]*=s;n[4]*=s;n[5]*=s;if(n[7]===3){n[8]*=s;n[9]*=s;n[10]*=s}return n};
 const RC=b=>{const n=b.slice();n[0]*=.7;n[1]*=.9;n[2]*=.7;n[3]*=.72;n[4]*=.85;n[5]*=.72;if(n[7]===3){n[8]*=.7;n[9]*=.9;n[10]*=.7}return n};
 humanoid=function(p,o){if(o.mech||o.bone||typeof MDLS==='undefined')return hum3(p,o);
  const fem=!!o.fem,hh=(((o.shirt|0)*7)^((o.pants|0)*13)^((o.skin|0)*3))>>>0,M=MDLS[(fem?'hf':'hm')+(hh%4)];if(!M)return hum3(p,o);
  const w=o.w||1,f=!!o.fwd,cols=[null,o.skin,o.hair||shade(o.skin,.35),o.shirt,o.pants,o.shoe||shade(o.pants,.45),null,null,null];
  const hd=o.v2acc?(o.head||[]):(o.head||[]).map(RH),ch=o.v2acc?(o.chest||[]):(o.chest||[]).map(RC);
  const parts=[];let hand=[.22*w,f?1.38:.9,f?-.5:-.12];
  for(const role of['body','head','armR','armL','legR','legL']){const pt=M.parts[role+(f&&role.startsWith('arm')?'f':'')]||M.parts[role];if(!pt)continue;
   const bx=mdlBox(pt,cols);bx[0]*=w;bx[3]*=w;bx[5]*=(1+(w-1)*.6);const pv=[pt.pv[0]*w,pt.pv[1],pt.pv[2]];
   const boxes=[bx];if(role==='head')boxes.push(...hd);
   if(role==='armR'){const e=MDL_REG[bx[8]];hand=f?[bx[0],pt.pv[1]-.06,e.cz-e.d/2+.07]:[bx[0]+.02,e.cy-e.h/2+.07,e.cz-.04]}
   parts.push(Pt(role,pv,boxes))}
  return{parts,hand,fwd:f,sculpt:1}}}
/* ---- vehículos ---- */
{const VMAP={auto:['auto','auto2','deportivo','deportivo2','suv'],jeep:['suv'],taxi:['taxi'],patrulla:['policia','policia_suv'],autobus:['autobus','escolar'],ambulancia:['ambulancia'],limusina:null};
 const RECOL={auto:1,auto2:1,deportivo:1,deportivo2:1,suv:1};
 const vehModel=(k,pm)=>{const M=MDLS[k];if(!M)return null;const cols=RECOL[k]&&pm!=null?[null,null,null,null,null,null,null,pm,shade(pm,.72)]:null;
  const parts=[];for(const[nm,pt]of Object.entries(M.parts)){const bx=mdlBox(pt,cols,RECOL[k]&&pm!=null?pm:(nm==='body'?0x9aa0a8:0x16181d));parts.push(Pt(nm==='body'?'body':'wheel',pt.pv.slice(),[bx]))}
  const e=M.ext,L=e[5]-e[2];return{parts,seat:[0,e[4]-.25,e[2]+L*.58]}};
 for(const id in VMAP){const B=BASES[id],ks=VMAP[id];if(!B||!ks)continue;const ob=B.b;
  B.b=p=>{const k=ks[((p.m>>>0)%ks.length)];return vehModel(k,id==='auto'||id==='jeep'?p.m:null)||ob(p)}}
 /* vehículos nuevos con modelo propio */
 if(!BASES.deportivo)def('deportivo','Deportivo','vehiculo','vehicle','deportivo superauto coche deportivo',[0xe8481f],{hp:200,spd:30},p=>vehModel(((p.m>>>0)%2)?'deportivo2':'deportivo',p.m));
 if(!BASES.autobus_escolar)def('autobus_escolar','Autobús escolar','vehiculo','vehicle','autobus escolar bus escolar',[0xf5c02a],{hp:380,spd:14},p=>vehModel('escolar',null))}
/* ---- armas ---- */
{const mk0=makeItem;makeItem=function(id,...a){const pr=window.__mkId;window.__mkId=id;try{return mk0(id,...a)}finally{window.__mkId=pr}}}
{const gm0=gunModel,GM={pistola:'g_pistola',revolver:'g_revolver',subfusil:'g_subfusil',ametralladora:'g_rifle',fusil:'g_rifle',rifle:'g_rifle',escopeta:'g_escopeta',francotirador:'g_franco'},SF=['gs_rayo','gs_larga','gs_pistola','gs_ray','gs_rifle','gs_franco'];
 gunModel=function(p,o){const r=gm0(p,o);if(typeof MDLS==='undefined')return r;try{
  const ex=extents(r.parts),long=ex.d>.75;let k=(window.__mkId&&window.__mkId!==o.id)?null:GM[o.id];/* 24-nov: solo las armas que SON pistola/rifle/… usan el modelo realista; las que heredan su plantilla conservan su diseño */
  if(!k)return r;/* 24-nov: las armas sin modelo propio conservan su diseño único (antes recibían 1 de 6 modelos genéricos y quedaban repetidas) */
  const M=MDLS[k];if(!M)return r;const e=M.ext,Lm=e[5]-e[2],s=ex.d/Lm;
  const cols=k.startsWith('gs_')?[null,null,null,null,null,null,null,p.m,shade(p.m,.6)]:null;
  const bx=mdlBox(M.parts.body,cols,k.startsWith('gs_')?p.m:0x2a2c30);bx[0]=(ex.x0+ex.x1)/2;bx[1]=(ex.y0+ex.y1)/2;bx[2]=(ex.z0+ex.z1)/2;bx[3]=(e[3]-e[0])*s;bx[4]=(e[4]-e[1])*s;bx[5]=ex.d;
  const pv=r.parts[0]?r.parts[0].pv.slice():[0,0,0];return{...r,parts:[Pt('body',pv,[bx])]}}catch(x){return r}}}
for(const k of Object.keys(eCache))delete eCache[k];
