/* ===== MUNDO REAL: el municipio de Matanzas a escala 1:1 =====
   Datos: www/mundo (OpenStreetMap © colaboradores, ODbL; relieve NASA SRTM), generados con tools/osm/procesar.py.
   Origen (0,0) = Parque de la Libertad; +x este, +z sur; metros. El mapa se dibuja por teselas de 256 m que se
   construyen poco a poco (unos ms por fotograma); la colisión usa los sectores de siempre (BLK) con polígonos reales.
   Si los datos no cargan (p. ej. HTML abierto como archivo), el juego sigue con la Matanzas anterior. */
const MR={ok:false,ind:null,alt:null,NX:0,NZ:0,X0:0,Z0:0,REJ:20,TES:256,PQ:4,paqs:new Set(),mar:new Set(),
 paq:new Map(),tes:new Map(),cajas:new Map(),cola:null,suelo:null,sueloC:'',lugares:[],calles:new Map(),ms:0,
 RCONS:420,RDIB:330,RDET:150,RREL:70,RARB:280,RBORRA:700};
const MR_BASE='mundo/';
function mrActivo(){return MR.ok&&G.open&&(G.world||0)===0&&!G.inSpace}
(async()=>{try{
 const ind=await(await fetch(MR_BASE+'indice.json')).json(),buf=await(await fetch(MR_BASE+'relieve.bin')).arrayBuffer();
 MR.ind=ind;MR.alt=new Int16Array(buf);[MR.X0,MR.Z0,MR.NX,MR.NZ]=ind.relieve;MR.REJ=ind.rej;MR.TES=ind.tes;MR.PQ=ind.paquete;
 MR.paqs=new Set(ind.paquetes);MR.mar=new Set(ind.mar);
 /* sectores reconstruidos a mano sobre OSM (se cargan antes de construir la primera tesela) */
 MR.sectores={};try{MR.sectores.libertad=await(await fetch(MR_BASE+'sectores/libertad.json')).json()}catch(e){console.warn('sector libertad',e)};if(typeof ocCargar==='function')await ocCargar();
 MR.ok=true;
 try{MR.lugares=await(await fetch(MR_BASE+'lugares.json')).json()}catch(e){}
 if(G.open&&(G.world||0)===0&&G.state==='play'){for(const c of chunks.values())disposeChunk(c);chunks.clear();setMode('open');mrSalida()}
}catch(e){LOGE(e)}})();

/* ---------- relieve: misma partición en triángulos que la malla del suelo ---------- */
function mrH(i,j){i=i<0?0:i>=MR.NX?MR.NX-1:i;j=j<0?0:j>=MR.NZ?MR.NZ-1:j;const h=MR.alt[j*MR.NX+i]*.1;return h<.5?-2.6:h}
function mrAlt(x,z){const u=(x-MR.X0)/MR.REJ,v=(z-MR.Z0)/MR.REJ,i=Math.floor(u),j=Math.floor(v),fx=u-i,fz=v-j,a=mrH(i,j),d=mrH(i+1,j+1);
 if(fx>=fz){const b=mrH(i+1,j);return a+(b-a)*fx+(d-b)*fz}const c=mrH(i,j+1);return a+(d-c)*fx+(c-a)*fz}
function mrNor(x,z){const dx=mrAlt(x+2,z)-mrAlt(x-2,z),dz=mrAlt(x,z+2)-mrAlt(x,z-2),l=Math.hypot(dx,4,dz);return[-dx/l,4/l,-dz/l]}
/* altura del suelo que se pisa: terreno + calzada (9 cm) o acera (24 cm); así nadie se hunde en la acera */
function mrSuperficie(x,z){let best=0;const ci=Math.floor(x/8),cj=Math.floor(z/8);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=MR.red.get((ci+a)+','+(cj+b));if(!L)continue;
  for(const[v,k]of L){if(v.puente)continue;const p=v.pts[k],q=v.pts[k+1]||v.pts[k-1];if(!q)continue;const dx=q[0]-p[0],dz=q[1]-p[1],l2=dx*dx+dz*dz||1;let t=((x-p[0])*dx+(z-p[1])*dz)/l2;t=t<0?0:t>1?1:t;
   const d=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t),hw=v.w/2;if(d<hw){if(best<.09)best=.09}else if(v.acera&&d<hw+1.7){best=.24;}}}return best}
{const f=terrenoY;terrenoY=function(x,z){if(!mrActivo())return f(x,z);const y=mrAlt(x,z);return Math.max(y+(y>-.1?mrSuperficie(x,z):0),-.15)}}

/* ---------- utilidades de malla ---------- */
/* material explícito para el shader: uv.x = 100·(capa+1) + escala·50 ; uv.y = cuánto tiñe el color del vértice */
const MRM={asfalto:0,losa:1,hierba:2,adoquin:3,teja:4,hormigon:5,madera:6,yeso:9,arena:13,oxido:14,tierra:15,hormigon_gastado:11,ladrillo:7,yeso_manchado:8};
const mrUV=(capa,esc,tinte)=>[100*(capa+1)+Math.min(1.98,esc)*50,tinte];
function mrV(G,x,y,z,n,c,uv){G.p.push(x,y,z);G.n.push(n[0],n[1],n[2]);G.c.push(c[0],c[1],c[2]);G.u.push(uv[0],uv[1]);return G.p.length/3-1}
/* triángulo con la cara hacia arriba (corrige el sentido si hace falta) */
function mrTriArriba(G,a,b,c){const P=G.p,ax=P[a*3],az=P[a*3+2],cr=(P[b*3]-ax)*(P[c*3+2]-az)-(P[b*3+2]-az)*(P[c*3]-ax);if(cr<0)G.i.push(a,b,c);else G.i.push(a,c,b)}
const MR_UP=[0,1,0];
/* cuadrilátero orientado hacia la normal dada */
function mrQuad(G,q,nn,col,uv){const o=G.p.length/3;for(const v of q)mrV(G,v[0],v[1],v[2],nn,col,uv);
 const ux=q[1][0]-q[0][0],uy=q[1][1]-q[0][1],uz=q[1][2]-q[0][2],vx=q[2][0]-q[0][0],vy=q[2][1]-q[0][1],vz=q[2][2]-q[0][2],cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;
 if(cx*nn[0]+cy*nn[1]+cz*nn[2]>=0)G.i.push(o,o+1,o+2,o,o+2,o+3);else G.i.push(o,o+2,o+1,o,o+3,o+2)}
function mrCol(hex,k){const c=rgb(hex);k=k||1;return[c[0]*k,c[1]*k,c[2]*k]}
function mrHash(x,z,s){return(hstr((x*7|0)+','+(z*7|0)+','+(s||0))%10007)/10007}

/* polígono horizontal pegado al relieve: earcut + subdivisión hasta lado ≤ L */
function mrPoligono(G,anillo,huecos,off,col,uv,L){if(typeof EARCUT!=='function'&&typeof earcut!=='function')return;const ec=typeof EARCUT==='function'?EARCUT:earcut;
 const pts=[],hi=[];for(let k=0;k<anillo.length;k++)pts.push(anillo[k]*.1);if(huecos)for(const h of huecos){hi.push(pts.length/2);for(let k=0;k<h.length;k++)pts.push(h[k]*.1)}
 let T;try{T=ec(pts,hi.length?hi:null)}catch(e){return}L=L||12;
 const tri=(a,b,c,d)=>{const l=Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(b[0]-c[0],b[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1]));
  if(l>L&&d<6){const ab=[(a[0]+b[0])/2,(a[1]+b[1])/2],bc=[(b[0]+c[0])/2,(b[1]+c[1])/2],ca=[(c[0]+a[0])/2,(c[1]+a[1])/2];tri(a,ab,ca,d+1);tri(ab,b,bc,d+1);tri(ca,bc,c,d+1);tri(ab,bc,ca,d+1);return}
  const ia=mrV(G,a[0],mrAlt(a[0],a[1])+off,a[1],MR_UP,col,uv),ib=mrV(G,b[0],mrAlt(b[0],b[1])+off,b[1],MR_UP,col,uv),ic=mrV(G,c[0],mrAlt(c[0],c[1])+off,c[1],MR_UP,col,uv);mrTriArriba(G,ia,ib,ic)};
 for(let k=0;k<T.length;k+=3){const p=q=>[pts[T[k+q]*2],pts[T[k+q]*2+1]];tri(p(0),p(1),p(2),0)}}

/* ---------- suelo: ventana de relieve alrededor del jugador ---------- */
/* P0-05 (Dot, rama dot/artifice-rendimiento-suelo, 4d6eca3) */
/* Terreno: la rejilla conserva su topología al desplazarse. Solo cambian sus atributos. */
let mrSueloDatos=null;
function mrSuelo(){const N=64,R=MR.REJ,ci=Math.round((P.x-MR.X0)/R/16)*16,cj=Math.round((P.z-MR.Z0)/R/16)*16,key=ci+','+cj;if(MR.sueloC===key&&MR.suelo)return MR.suelo;
 const W=N+1,V=W*W;
 if(!mrSueloDatos){
  const i=new Uint16Array(N*N*6);
  for(let b=0,o=0;b<N;b++)for(let a=0;a<N;a++){const k=b*W+a;i[o++]=k;i[o++]=k+W;i[o++]=k+W+1;i[o++]=k;i[o++]=k+W+1;i[o++]=k+1}
  mrSueloDatos={p:new Float32Array(V*3),n:new Float32Array(V*3),c:new Float32Array(V*3),u:new Float32Array(V*2),i};
 }
 const G=mrSueloDatos,i0=ci-N/2,j0=cj-N/2,uv=mrUV(MRM.hierba,.22,.35),pasto=mrCol(0x9c9c86),arena=mrCol(0xd8c9a0),fondo=mrCol(0x7d8f8a);
 for(let b=0,o=0,t=0;b<=N;b++)for(let a=0;a<=N;a++,o+=3,t+=2){const i=i0+a,j=j0+b,x=MR.X0+i*R,z=MR.Z0+j*R,h=mrH(i,j);
  const dx=mrH(i+1,j)-mrH(i-1,j),dz=mrH(i,j+1)-mrH(i,j-1),l=Math.hypot(dx,2*R,dz),v=.88+mrHash(i,j,3)*.2;
  const c=h<0?fondo:h<2.2?arena:pasto;
  G.p[o]=x;G.p[o+1]=h;G.p[o+2]=z;G.n[o]=-dx/l;G.n[o+1]=2*R/l;G.n[o+2]=-dz/l;
  G.c[o]=c[0]*v;G.c[o+1]=c[1]*v;G.c[o+2]=c[2]*v;G.u[t]=uv[0];G.u[t+1]=uv[1];
 }
 if(!MR.suelo){/* sin empaquetar (medida 12): se actualiza con bufferSubData en Float32 */const pk=MESH_PACK;MESH_PACK=false;try{MR.suelo=new Mesh(G)}finally{MESH_PACK=pk}}
 else{
  const b=MR.suelo.bufs,A=gl.ARRAY_BUFFER;
  gl.bindBuffer(A,b[0]);gl.bufferSubData(A,0,G.p);
  gl.bindBuffer(A,b[1]);gl.bufferSubData(A,0,G.n);
  gl.bindBuffer(A,b[2]);gl.bufferSubData(A,0,G.c);
  gl.bindBuffer(A,b[3]);gl.bufferSubData(A,0,G.u);
 }
 MR.sueloC=key;return MR.suelo}

/* ---------- datos: paquetes de 4×4 teselas ---------- */
function mrTesela(kx,kz){const px=Math.floor(kx/MR.PQ),pz=Math.floor(kz/MR.PQ),pk=px+'_'+pz;
 if(!MR.paqs.has(pk))return{};const p=MR.paq.get(pk);if(p===undefined){MR.paq.set(pk,null);fetch(MR_BASE+'t/'+pk+'.json').then(r=>r.json()).then(d=>MR.paq.set(pk,d)).catch(e=>{LOGE(e);MR.paq.set(pk,{})});return null}
 if(p===null)return null;return p[kx+'_'+kz]||{}}

/* ---------- paleta (fotos de referencia: casas bajas pastel, puertas altas de madera, bordillos amarillos) ---------- */
const MR_PARED=[0xeee8d8,0xf3f0e8,0xc9dccd,0xbfd3df,0xe9cbb6,0xe7d391,0xdcaaa3,0xaac5d6,0xf0ddb0,0xd8e0c6,0xe2c4c4,0xcfd8d0];
const MR_ROPA=[0xe8e6df,0x3b6fb0,0xc8423a,0xf0c84a,0x6aa86b,0xf2f2f2,0x2c2c34,0xe59bb8];
const MR_PUERTA=[0x6b3f22,0x7a4a2a,0x5a3420,0x8c3b2a,0x3f6b66,0x4a5e7a];
const MR_TIPO_IND=new Set(['industrial','warehouse','storage_tank','roof','boathouse']);
const MR_CALLE_COCHE=new Set(['motorway','trunk','primary','secondary','tertiary','unclassified','residential','living_street','service','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link','road']);
const MR_CALLE_ACERA=new Set(['primary','secondary','tertiary','unclassified','residential','living_street','primary_link','secondary_link','tertiary_link','road']);
const MR_AREA={parque:[MRM.hierba,.35,0x8fae64,.05,.5],hierba:[MRM.hierba,.25,0x93a86a,.04,.4],bosque:[MRM.hierba,.25,0x6f8a52,.045,.5],monte:[MRM.hierba,.25,0x8c9a66,.042,.45],
 cultivo:[MRM.tierra,.3,0xb5a17c,.04,.5],residencial:[MRM.tierra,.3,0xa89f8c,.035,.55],industrial:[MRM.hormigon,.35,0xb8b4aa,.05,.3],comercial:[MRM.hormigon,.35,0xc4beb2,.05,.3],
 cementerio:[MRM.losa,.4,0xd8d2c6,.06,.25],playa:[MRM.arena,.35,0xe8d6a8,.05,.2],humedal:[MRM.hierba,.25,0x8e9f86,.045,.5],escuela:[MRM.hormigon,.35,0xd0c8b8,.06,.25],
 hospital:[MRM.hormigon,.35,0xd0ccc4,.06,.25],parqueo:[MRM.asfalto,.3,0x8a8a88,.065,.2],plaza:[MRM.losa,.4,0xe0d6c4,.07,.3],roca:[MRM.hormigon,.3,0xa49e92,.05,.3],
 cancha:[MRM.hierba,.35,0x86a85c,.06,.45],agua:[-1,0,0x3f7f90,.12,0]};
const MR_SUP=[[MRM.asfalto,.3,0x7f7f7c,.25],[MRM.hormigon,.35,0xc8c2b4,.3],[MRM.adoquin,.45,0xb8b0a0,.2],[MRM.tierra,.35,0xb39a76,.4],[MRM.tierra,.4,0xc0ad8a,.3],[MRM.hierba,.3,0x90a468,.3]];

/* ---------- construcción de una tesela (generador: cede el control para no congelar el juego) ---------- */
function mrPropGB(clave,fn){return scu('mr_'+clave,fn)}
function mrPoste(){return mrPropGB('poste',G=>{latheG(G,[[0,0],[.16,0],[.13,.4],[.11,7.6],[0,7.7]],0x6e5a44,6);box(G,-.9,7.0,-.06,.9,7.14,.06,0x5a4636);
 for(const x of[-.75,.75,0])box(G,x-.04,7.14,-.04,x+.04,7.3,.04,0xd8d8d0)})}
function mrFarol(){return mrPropGB('farol',G=>{latheG(G,[[0,0],[.14,0],[.1,.3],[.07,5.2],[0,5.25]],0x3a3e44,6);box(G,-.05,5.0,-.05,.05,5.1,1.3,0x3a3e44);box(G,-.22,4.85,1.05,.22,5.02,1.55,0x2c2f33);box(G,-.17,4.82,1.1,.17,4.86,1.5,0xfff1c8)})}
function mrTanque(v){const k=(v*4)|0;return mrPropGB('tanque'+k,G=>{const col=[0x2b2b2d,0x3f6e9e,0x9a958c,0x2b2b2d][k];
 if(k===2){box(G,-.8,0,-.6,.8,1.25,.6,col);box(G,-.85,1.25,-.65,.85,1.33,.65,0x8a857c)}else{latheG(G,[[0,0],[.62,0],[.66,.12],[.66,1.25],[.55,1.42],[.18,1.5],[.2,1.6],[0,1.6]],col,10)}
 box(G,-.05,0,.6,.05,.08,1.6,0x5a5a5a)})}
function mrMata(k){return mrPropGB('mata'+k,G=>{const rn=mul32(900+k*31),cols=[0x6b8a3a,0x7d9440,0x8f9a52,0xa09a5c,0x5f7d34,0x9aa04a];
 for(let h=0;h<7;h++){const a=rn()*6.28,l=.25+rn()*.45,x=Math.cos(a)*.08,z=Math.sin(a)*.08,tx=Math.cos(a+1.57)*.035,tz=Math.sin(a+1.57)*.035,inc=.1+rn()*.25,c=rgb(cols[(k+h)%6]);
  const o=G.p.length/3;G.p.push(x-tx,0,z-tz,x+tx,0,z+tz,x+Math.cos(a)*inc,l,z+Math.sin(a)*inc);for(let q=0;q<3;q++){G.n.push(0,1,0);G.c.push(c[0]*(q===2?1.15:.75),c[1]*(q===2?1.15:.75),c[2]*(q===2?1.1:.75));G.u.push(0,0)}G.i.push(o,o+1,o+2,o,o+2,o+1)}})}
function mrBolsa(G,x,z,r,col){latheG(G,[[0,0],[r,.02],[r*1.05,r*.7],[r*.6,r*1.3],[r*.15,r*1.5],[0,r*1.6]],col,6,x,z)}
function mrBasura(k){return mrPropGB('basura'+k,G=>{const rn=mul32(1300+k*17);for(let b=0;b<2+k%3;b++)mrBolsa(G,(rn()-.5)*.7,(rn()-.5)*.5,.17+rn()*.12,[0x1d1d1f,0x2b3a5a,0x3a3a3a,0xd8d6cf][(rn()*4)|0]);
 box(G,-.2,0,.25,.15,.22,.5,0x9c7b52);box(G,.2,0,-.35,.46,.01,-.12,0xe8e4d8);box(G,-.5,0,-.2,-.3,.01,0,0xc9c0a8)})}
function mrContenedor(k){return mrPropGB('cont'+k,G=>{const col=[0x56604f,0x6e6f66,0x3f5a48][k],rn=mul32(77+k);box(G,-.9,.18,-.6,.9,1.25,.6,col);box(G,-.95,1.25,-.65,.95,1.33,.65,shade(col,.8));
 box(G,-.92,.6,-.62,.92,.68,.62,0x6b4a33);for(const[x,z]of[[-.75,-.45],[.75,-.45],[-.75,.45],[.75,.45]])box(G,x-.07,0,z-.07,x+.07,.18,z+.07,0x222222);
 for(let b=0;b<6;b++){const a=rn()*6.28,d=.85+rn()*.6;mrBolsa(G,Math.cos(a)*d*1.2,Math.sin(a)*d,.18+rn()*.12,[0x1d1d1f,0x2b3a5a,0x3a3a3a][(rn()*3)|0])}
 mrBolsa(G,0,0,.3,0x1d1d1f);G.p.forEach((v,i)=>{});box(G,-.6,1.33,-.4,.5,1.55,.3,0x2a2a2c);box(G,.95,0,.2,1.5,.3,.7,0x8a6a44);box(G,-1.6,0,-.3,-1.1,.01,.2,0xe0dccf)})}
function mrAlmendron(k){return mrPropGB('almen'+k,G=>{const col=[0x5fb3a8,0xb33a35,0xe8dcc0,0x2f4f7a,0x6c8a3c,0xd9a441,0x7b7d80][k],cr=0xcfd2d4,vid=0x1c2228;
 box(G,-.95,.32,-2.45,.95,.92,2.45,col);box(G,-.97,.3,-2.55,.97,.42,-2.42,cr);box(G,-.97,.3,2.42,.97,.42,2.55,cr);box(G,-.8,.92,-.9,.8,1.45,.85,col);
 box(G,-.82,.97,-.85,.82,1.38,.8,vid);box(G,-.78,.97,-.95,.78,1.4,.9,col);box(G,-.83,1.0,-.6,.83,1.35,.55,vid);box(G,-.96,.92,1.5,.96,.98,2.45,col);box(G,-.96,.62,-2.5,-.9,.92,-1.5,col);box(G,.9,.62,-2.5,.96,.92,-1.5,col);
 for(const[x,z]of[[-.85,-1.55],[.85,-1.55],[-.85,1.6],[.85,1.6]])box(G,x-.14,0,z-.34,x+.14,.62,z+.34,0x1a1a1a);box(G,-.7,.55,-2.56,-.45,.75,-2.5,0xfff3c4);box(G,.45,.55,-2.56,.7,.75,-2.5,0xfff3c4);box(G,-.7,.55,2.5,-.45,.7,2.56,0xa02020);box(G,.45,.55,2.5,.7,.7,2.56,0xa02020)})}
function mrSillon(){return mrPropGB('sillon',G=>{const m=0x6b4a2e;box(G,-.3,.38,-.25,.3,.44,.25,m);box(G,-.3,.44,.2,.3,1.05,.26,m);box(G,-.33,.55,-.25,-.27,.62,.22,m);box(G,.27,.55,-.25,.33,.62,.22,m);
 for(const x of[-.3,.25])box(G,x,0,-.35,x+.05,.38,.35,m);box(G,-.32,0,-.4,.32,.04,.4,0x4a3220)})}
function mrDomino(){return mrPropGB('domino',G=>{const m=0x7a5a3a;box(G,-.45,.72,-.45,.45,.76,.45,m);box(G,-.05,0,-.05,.05,.72,.05,m);box(G,-.3,0,-.3,.3,.03,.3,m);
 for(let i=0;i<10;i++){const a=i*.6;box(G,Math.cos(a)*.2-.025,.76,Math.sin(a)*.2-.05,Math.cos(a)*.2+.025,.78,Math.sin(a)*.2+.05,0xf2efe6)}
 for(const[x,z]of[[-.75,0],[.75,0],[0,-.75],[0,.75]]){box(G,x-.18,.42,z-.18,x+.18,.46,z+.18,0x8c2f2a);box(G,x-.04,0,z-.04,x+.04,.42,z+.04,0x555555)}})}
function mrBombilla(){return mrPropGB('bombilla',G=>{box(G,-.15,4.83,1.12,.15,4.87,1.48,0xfff1c8);box(G,-.06,4.75,1.25,.06,4.83,1.35,0xffffff)})}
function mrCable(G,a,b,col){/* catenaria: prisma triangular fino en 6 tramos (dos caras) */const n=4,cc=mrCol(col),r=.035,dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,hx=-dz/l,hz=dx/l;let prev=null;
 for(let s=0;s<=n;s++){const t=s/n,x=a[0]+dx*t,z=a[2]+dz*t,y=a[1]+(b[1]-a[1])*t-Math.sin(Math.PI*t)*.55,o=G.p.length/3;
  for(let k=0;k<3;k++){const an=k*2.094,sx=Math.sin(an),cy=Math.cos(an);mrV(G,x+hx*sx*r,y+cy*r,z+hz*sx*r,[hx*sx,cy,hz*sx],cc,[0,0])}
  if(prev!==null)for(let k=0;k<3;k++){const k2=(k+1)%3;G.i.push(prev+k,o+k2,o+k,prev+k,prev+k2,o+k2)}prev=o}}

function* mrConstruir(T){const d=T.d,WG=new GB(),PG=new GB(),DG=new GB(),RG=new GB(),TG=new GB(),LG=new GB(),cajas=[],kx=T.kx,kz=T.kz;let yMin=1e9,yMax=-1e9;
 const ext=y=>{if(y<yMin)yMin=y;if(y>yMax)yMax=y};
 /* 1. áreas (parques, bosque, agua...) */
 const st={};const marca=n=>{st[n]=(WG.i.length+PG.i.length+DG.i.length+TG.i.length)/3-Object.values(st).reduce((a,b)=>a+b,0)};
 for(const a of d.a||[]){const m=MR_AREA[a[0]];if(!m)continue;const uv=m[0]<0?[0,0]:mrUV(m[0],m[1],m[4]),col=mrCol(m[2]);
  mrPoligono(PG,a[1],a[2],m[3],col,uv,a[0]==='bosque'||a[0]==='monte'||a[0]==='cultivo'||a[0]==='hierba'?32:20)}
 yield;
 /* 2. calles: cintas sobre el relieve, aceras con bordillo, postes con cables y farolas */
 marca('areas');const tipos=MR.ind.tipos_calle,cruces=new Map(),urb=(d.e||[]).length>=12;
 for(const c of d.c||[]){const p=c[7];for(let k=0;k<p.length;k+=2){const key=p[k]+','+p[k+1];cruces.set(key,(cruces.get(key)||0)+(k===0||k===p.length-2?1:2))}}
 const nudos=[];for(const[key,n]of cruces)if(n>=3){const[x,z]=key.split(',');nudos.push(+x*.1,+z*.1)}
 const cercaNudo=(x,z,r)=>{for(let k=0;k<nudos.length;k+=2){const dx=nudos[k]-x,dz=nudos[k+1]-z;if(dx*dx+dz*dz<r*r)return true}return false};
 MR._lg=LG;MR._rg=RG;const muestras=[],vias=[],rnT=mul32(hstr('det'+T.k));
 for(const c of d.c||[]){const tren=c[0]===99,tipo=tren?'tren':tipos[c[0]],w=c[1]*.1,puente=c[3]===1;let pts=[];
  for(let k=0;k<c[7].length;k+=2)pts.push([c[7][k]*.1,c[7][k+1]*.1]);
  const den=[pts[0]];for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/6));for(let s=1;s<=n;s++)den.push([a[0]+(b[0]-a[0])*s/n,a[1]+(b[1]-a[1])*s/n])}
  pts=den;if(pts.length<2)continue;
  if(!tren&&MR_CALLE_COCHE.has(tipo)&&w>=4)vias.push({pts,w,o:c[5]===1,puente,tes:T.k,acera:urb&&MR_CALLE_ACERA.has(tipo)});
  let sup=c[2]>=0?MR_SUP[c[2]]:(tipo==='track'||tipo==='path'?MR_SUP[3]:tipo==='footway'||tipo==='pedestrian'||tipo==='steps'?[MRM.losa,.4,0xd6cfc0,.25]:MR_SUP[0]);
  if(tren)sup=[MRM.tierra,.5,0x8c8278,.2];
  const uv=mrUV(sup[0],sup[1],sup[3]),col=mrCol(sup[2]),off=tren?.1:tipo==='footway'||tipo==='path'?.07:.09;
  const y0=puente?mrAlt(pts[0][0],pts[0][1]):0,y1=puente?mrAlt(pts[pts.length-1][0],pts[pts.length-1][1]):0;
  const Y=(k,x,z)=>puente?y0+(y1-y0)*k/(pts.length-1)+.35:mrAlt(x,z)+off;
  const L=[],C=[],R=[],N=[];
  for(let k=0;k<pts.length;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
   const nx=-tz,nz=tx,x=pts[k][0],z=pts[k][1];N.push([nx,nz,tx,tz]);
   const yl=puente?Y(k):mrAlt(x+nx*w/2,z+nz*w/2)+off,yc=Y(k,x,z),yr=puente?Y(k):mrAlt(x-nx*w/2,z-nz*w/2)+off;ext(yc);
   L.push(mrV(PG,x+nx*w/2,yl,z+nz*w/2,MR_UP,col,uv));C.push(mrV(PG,x,yc,z,MR_UP,col,uv));R.push(mrV(PG,x-nx*w/2,yr,z-nz*w/2,MR_UP,col,uv));
   if(!puente&&!tren&&tipo!=='footway'&&tipo!=='path'&&k%2===0)muestras.push(x,z,tx,tz,w,c[0])}
  for(let k=0;k<pts.length-1;k++){mrTriArriba(PG,L[k],L[k+1],C[k+1]);mrTriArriba(PG,L[k],C[k+1],C[k]);mrTriArriba(PG,C[k],C[k+1],R[k+1]);mrTriArriba(PG,C[k],R[k+1],R[k])}
  if(tren){for(const s of[-.72,.72]){const cr=mrCol(0x5a5048);for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],na=N[k];
   const ya=mrAlt(a[0],a[1])+.28,yb=mrAlt(b[0],b[1])+.28;   const i0=mrV(PG,a[0]+na[0]*(s-.05),ya,a[1]+na[1]*(s-.05),MR_UP,cr,[0,0]),i1=mrV(PG,a[0]+na[0]*(s+.05),ya,a[1]+na[1]*(s+.05),MR_UP,cr,[0,0]),
    i2=mrV(PG,b[0]+na[0]*(s+.05),yb,b[1]+na[1]*(s+.05),MR_UP,cr,[0,0]),i3=mrV(PG,b[0]+na[0]*(s-.05),yb,b[1]+na[1]*(s-.05),MR_UP,cr,[0,0]);mrTriArriba(PG,i0,i1,i2);mrTriArriba(PG,i0,i2,i3)}}}
  if(puente){/* tablero y pretiles */const cp=mrCol(0xcfc8b8);for(let k=0;k<pts.length-1;k++)for(const s of[1,-1]){const a=pts[k],b=pts[k+1],n=N[k],ya=Y(k),yb=Y(k+1),e=w/2*s;
   const q=[[a[0]+n[0]*e,ya-1.1,a[1]+n[1]*e],[b[0]+n[0]*e,yb-1.1,b[1]+n[1]*e],[b[0]+n[0]*e,yb+1.0,b[1]+n[1]*e],[a[0]+n[0]*e,ya+1.0,a[1]+n[1]*e]];
   mrQuad(PG,q,[n[0]*s,0,n[1]*s],cp,mrUV(MRM.hormigon,.4,.3))}}
  /* aceras */
  if(urb&&!puente&&MR_CALLE_ACERA.has(tipo)){const aw=1.7,ca=mrCol(0xd9d3c6),cb=mrCol(0xe4c84a),uva=mrUV(MRM.losa,.55,.25);
   for(const s of[1,-1])for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1];if(cercaNudo((a[0]+b[0])/2,(a[1]+b[1])/2,w/2+aw+2.4))continue;
    const na=N[k],nb=N[k+1],e0=w/2*s,e1=(w/2+aw)*s;
    const P4=[[a[0]+na[0]*e0,a[1]+na[1]*e0],[b[0]+nb[0]*e0,b[1]+nb[1]*e0],[b[0]+nb[0]*e1,b[1]+nb[1]*e1],[a[0]+na[0]*e1,a[1]+na[1]*e1]];
    const ys=P4.map(q=>mrAlt(q[0],q[1])+off+.15),ix=P4.map((q,m)=>mrV(PG,q[0],ys[m],q[1],MR_UP,ca,uva));mrTriArriba(PG,ix[0],ix[1],ix[2]);mrTriArriba(PG,ix[0],ix[2],ix[3]);
    /* bordillo pintado de amarillo (cara hacia la calle) */
    mrQuad(PG,[[P4[0][0],ys[0]-.17,P4[0][1]],[P4[1][0],ys[1]-.17,P4[1][1]],[P4[1][0],ys[1],P4[1][1]],[P4[0][0],ys[0],P4[0][1]]],[-na[0]*s,0,-na[1]*s],cb,[0,0]);
    /* vida de calle: hierba en grietas y pies de pared, basura, contenedores desbordados, almendrones, sillones y dominó */
    {const r=rnT(),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ty=Math.atan2(N[k][2],N[k][3]),yo=(ys[2]+ys[3])/2,yc=(ys[0]+ys[1])/2-.15;
     if(r<.55){const t=rnT(),e=(w/2+aw-.15-rnT()*.2)*s;putGB(DG,mrMata((rnT()*6)|0),a[0]+(b[0]-a[0])*t+na[0]*e,yo,a[1]+(b[1]-a[1])*t+na[1]*e,rnT()*6.28,.7+rnT()*.8)}
     if(r>.6&&r<.85){const t=rnT(),e=(w/2+.12)*s;putGB(DG,mrMata((rnT()*6)|0),a[0]+(b[0]-a[0])*t+na[0]*e,yc,a[1]+(b[1]-a[1])*t+na[1]*e,rnT()*6.28,.5+rnT()*.5)}
     const q=rnT();
     if(q<.09){const e=(w/2+.4+rnT()*(aw-.6))*s;putGB(DG,mrBasura((rnT()*4)|0),mx+na[0]*e,yo,mz+na[1]*e,rnT()*6.28,1)}
     else if(q<.115&&w>=5){const e=(w/2-.9)*s,x=mx+na[0]*e,z=mz+na[1]*e;putGB(DG,mrContenedor((rnT()*3)|0),x,yc,z,ty,1);cajas.push({x0:x-1.1,x1:x+1.1,z0:z-1.1,z1:z+1.1,h:yc+1.4,base:yc})}
     else if(q<.155&&w>=6){const e=(w/2-1.15)*s,x=mx+na[0]*e,z=mz+na[1]*e;putGB(DG,mrAlmendron((rnT()*7)|0),x,yc,z,ty+(rnT()<.5?Math.PI:0),1);cajas.push({x0:x-2.2,x1:x+2.2,z0:z-2.2,z1:z+2.2,h:yc+1.5,base:yc})}
     else if(q<.17){const e=(w/2+aw-.55)*s;putGB(DG,rnT()<.6?mrSillon():mrDomino(),mx+na[0]*e,yo,mz+na[1]*e,ty+(s>0?Math.PI/2:-Math.PI/2),1)}}}
   /* postes de madera con cables (un lado) y farolas (el otro) */
   let acum=0,ultimo=null;const lado=(hstr(c[6]||'x')&1)?1:-1;
   for(let k=1;k<pts.length;k++){acum+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);if(acum<31)continue;acum=0;const n=N[k],e=(w/2+.45)*lado,x=pts[k][0]+n[0]*e,z=pts[k][1]+n[1]*e;
    if(cercaNudo(x,z,w/2+3))continue;const y=mrAlt(x,z)+off+.15,yaw=Math.atan2(n[0],n[1]);putGB(DG,mrPoste(),x,y,z,yaw,1);cajas.push({x0:x-.2,x1:x+.2,z0:z-.2,z1:z+.2,h:y+7.6,base:y});
    const tope=[x,y+7.2,z];if(ultimo&&Math.hypot(ultimo[0]-x,ultimo[2]-z)<40){mrCable(DG,ultimo,tope,0x23262a);mrCable(DG,[ultimo[0],ultimo[1]-.45,ultimo[2]],[x,y+6.75,z],0x23262a)}ultimo=tope;
    if((k&3)===0){const x2=pts[k][0]-n[0]*e,z2=pts[k][1]-n[1]*e;if(!cercaNudo(x2,z2,w/2+3)){const y2=mrAlt(x2,z2)+off+.15;{const yw=Math.atan2(n[0],n[1])+(lado>0?0:Math.PI);putGB(DG,mrFarol(),x2,y2,z2,yw,1);putGB(LG,mrBombilla(),x2,y2,z2,yw,1)}cajas.push({x0:x2-.15,x1:x2+.15,z0:z2-.15,z1:z2+.15,h:y2+5.2,base:y2})}}}}
 }
 /* ríos */
 for(const r of d.r||[]){const w=Math.max(3,r[0]*.1),p=r[2],col=mrCol(0x467f8e);for(let k=0;k+3<p.length;k+=2){const ax=p[k]*.1,az=p[k+1]*.1,bx=p[k+2]*.1,bz=p[k+3]*.1,l=Math.hypot(bx-ax,bz-az)||1,nx=-(bz-az)/l*w/2,nz=(bx-ax)/l*w/2;
  const q=[[ax+nx,az+nz],[bx+nx,bz+nz],[bx-nx,bz-nz],[ax-nx,az-nz]],ix=q.map(v=>mrV(PG,v[0],Math.max(mrAlt(v[0],v[1]),.05)+.12,v[1],MR_UP,col,[0,0]));mrTriArriba(PG,ix[0],ix[1],ix[2]);mrTriArriba(PG,ix[0],ix[2],ix[3])}}
 marca('calles');MR.calles.set(T.k,muestras);const rejM=new Map();for(let k=0;k<muestras.length;k+=6){const c=Math.floor(muestras[k]/12)+','+Math.floor(muestras[k+1]/12);let a=rejM.get(c);if(!a)rejM.set(c,a=[]);a.push(muestras[k],muestras[k+1])}mrRedAgregar(T.k,vias);
 yield;
 /* 3. edificios: muros extruidos de la planta real (ventanas del atlas), azotea con pretil y puerta de madera hacia la calle */
 let nb=0;
 for(const e of d.e||[]){const FI=typeof slFicha==='function'?slFicha(e[2]):null,h=FI&&FI.h?FI.h:Math.max(2.6,e[0]*.1),tipo=e[1],gen=e[3],ring=e[4],huecos=e[5];const n=ring.length/2;if(n<3)continue;
  let cx=0,cz=0,a2=0,yMn=1e9;const X=[],Z=[];for(let k=0;k<n;k++){const x=ring[k*2]*.1,z=ring[k*2+1]*.1;X.push(x);Z.push(z);cx+=x;cz+=z;const y=mrAlt(x,z);if(y<yMn)yMn=y}
  cx/=n;cz/=n;for(let k=0;k<n;k++){const k2=(k+1)%n;a2+=X[k]*Z[k2]-X[k2]*Z[k]}
  const s=a2>0?-1:1;/* recorrido con la normal (-dz,dx) hacia fuera */
  const base=mrAlt(cx,cz),y0=Math.min(yMn,base)-.6,top=base+h,ind=MR_TIPO_IND.has(tipo),hs=mrHash(cx,cz,1);
  const pared=FI&&FI.col?mrCol(FI.col):ind?mrCol([0xb9bcbc,0xc8c2b2,0xa8b0b4][(hs*3)|0]):mrCol(MR_PARED[(hs*MR_PARED.length)|0],.9+mrHash(cx,cz,2)*.12);
  let u=0;const W=[],alto=!FI&&(ind||h>=9),zocalo=pared.map(v=>v*.62),conZocalo=mrHash(cx,cz,3)<.45,hum=mrHash(cx,cz,12),uyw=mrUV(MRM.yeso,.45,.9);
  for(let q=0;q<n;q++){const a=s>0?q:(n-q)%n,b=s>0?(q+1)%n:(n-q-1+n)%n,ax=X[a],az=Z[a],bx=X[b],bz=Z[b],l=Math.hypot(bx-ax,bz-az);if(l<.05)continue;
   const nx=-(bz-az)/l,nz=(bx-ax)/l,nn=[nx,0,nz],du=l/3.2,lo=pared.map(v=>v*.8);
   if(alto){const o=WG.p.length/3;mrV(WG,ax,y0,az,nn,lo,[u,(y0-base)/3.4]);mrV(WG,bx,y0,bz,nn,lo,[u+du,(y0-base)/3.4]);mrV(WG,bx,top+.45,bz,nn,pared,[u+du,(top+.45-base)/3.4]);mrV(WG,ax,top+.45,az,nn,pared,[u,(top+.45-base)/3.4]);
    WG.i.push(o,o+1,o+2,o,o+2,o+3)}
   else{const o=PG.p.length/3,uy=mrUV(MRM.yeso,.45,.9);mrV(PG,ax,y0,az,nn,lo,uy);mrV(PG,bx,y0,bz,nn,lo,uy);mrV(PG,bx,top+.45,bz,nn,pared,uy);mrV(PG,ax,top+.45,az,nn,pared,uy);PG.i.push(o,o+1,o+2,o,o+2,o+3);
    if(l>2){const o2=PG.p.length/3,e=.03;
     if(conZocalo){const zc=zocalo;mrV(PG,ax+nx*e,y0,az+nz*e,nn,zc,[0,0]);mrV(PG,bx+nx*e,y0,bz+nz*e,nn,zc,[0,0]);mrV(PG,bx+nx*e,base+.85,bz+nz*e,nn,zc,[0,0]);mrV(PG,ax+nx*e,base+.85,az+nz*e,nn,zc,[0,0])}
     else{/* humedad que sube del suelo: oscura abajo y se funde con la pared (sin borde recto) */const hb=1.1+hum*.9,dk=pared.map((v,i)=>v*[.66,.68,.64][i]);mrV(PG,ax+nx*e,y0,az+nz*e,nn,dk,uyw);mrV(PG,bx+nx*e,y0,bz+nz*e,nn,dk,uyw);mrV(PG,bx+nx*e,base+hb,bz+nz*e,nn,pared,uyw);mrV(PG,ax+nx*e,base+hb,az+nz*e,nn,pared,uyw)}
     PG.i.push(o2,o2+1,o2+2,o2,o2+2,o2+3);
     /* chorreado bajo la cornisa: la lluvia ensucia la parte alta */if(h>3.5){const o3=PG.p.length/3,sc=pared.map(v=>v*.8);mrV(PG,ax+nx*e,top-1.3,az+nz*e,nn,pared,uyw);mrV(PG,bx+nx*e,top-1.3,bz+nz*e,nn,pared,uyw);mrV(PG,bx+nx*e,top+.45,bz+nz*e,nn,sc,uyw);mrV(PG,ax+nx*e,top+.45,az+nz*e,nn,sc,uyw);PG.i.push(o3,o3+1,o3+2,o3,o3+2,o3+3)}}}u+=du;W.push([ax,az,bx,bz,nx,nz,l])}
  ext(top);ext(y0);
  /* azotea */
  const rh=mrHash(cx,cz,4),teja=!ind&&rh>.86,rc=mrCol(ind?0x8e9496:teja?0xa3573a:[0x9c978d,0x86827a,0xb0aa9e,0x777570,0x938676,0xa8a294][(rh/.86*6)|0]);
  {const rr=[];for(let k=0;k<n;k++)rr.push(ring[k*2],ring[k*2+1]);const o=PG.p.length;mrPoligonoPlano(PG,rr,huecos,top,rc,mrUV(ind?MRM.oxido:teja?MRM.teja:MRM.hormigon_gastado,teja?.5:.3,.7))}
  /* tanques de agua en la azotea (casi todas las casas de Matanzas tienen uno) */
  if(!ind&&Math.abs(a2)>60&&mrHash(cx,cz,8)<.62&&mrDentro(ring,cx*10,cz*10)){const ty=mrHash(cx,cz,9);putGB(DG,mrTanque(ty),cx+(mrHash(cx,cz,10)-.5)*2,top,cz+(mrHash(cx,cz,11)-.5)*2,ty*6.28,1)}
  /* puerta y ventanas con persianas en la fachada que mira a la calle más cercana */
  /* fachadas a la calle: todas las paredes que dan a una calle llevan vanos (puertas altas y ventanas con persianas) */
  if(FI&&FI.fachada){for(const w of W)if(w[6]>=2.4){if(slAlParque(w))FI.fachada(DG,w,base,h);else if(!alto)mrFachada(DG,w,base,h,hs,true)}}
  else if(!alto){let alguna=false,mejor=null,dmB=1e9;for(const w of W){if(w[6]<2.4)continue;const mx=(w[0]+w[2])/2+w[4]*5,mz=(w[1]+w[3])/2+w[5]*5,dm=mrMuestraDist(rejM,mx,mz);
    if(dm<10){mrFachada(DG,w,base,h,hs,alguna);alguna=true}else if(dm<dmB){dmB=dm;mejor=w}}
   if(!alguna&&mejor&&dmB<22)mrFachada(DG,mejor,base,h,hs,false)}
  /* colisión */
  const poly=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<n;k++){poly.push(X[k],Z[k]);x0=Math.min(x0,X[k]);x1=Math.max(x1,X[k]);z0=Math.min(z0,Z[k]);z1=Math.max(z1,Z[k])}
  cajas.push({x0,x1,z0,z1,h:top+.45,base:y0,poly,mr:1,nombre:e[2]||null});
  if(++nb%40===0)yield}
 marca('edificios');yield;
 /* 4. árboles reales (almendros/palmas) */
 for(const v of d.v||[]){const x=v[0]*.1,z=v[1]*.1,y=mrAlt(x,z);if(y<.3)continue;if(v[2]){putGB(TG,mtzPalmaReal(),x,y,z,mrHash(x,z,5)*6.28,.8+mrHash(x,z,6)*.4)}else{putGB(TG,mrArbol(mrHash(x,z,7)),x,y,z,mrHash(x,z,5)*6.28,.8+mrHash(x,z,6)*.5)}
  cajas.push({x0:x-.35,x1:x+.35,z0:z-.35,z1:z+.35,h:y+5,base:y})}
 /* árboles sembrados en parques y bosque (los datos de OSM no traen cada árbol) */
 for(const a of d.a||[]){const den=a[0]==='parque'?1/90:a[0]==='bosque'?1/160:a[0]==='monte'?1/400:0;if(!den)continue;if(a[0]==='parque'&&typeof slSinSiembra==='function'&&slSinSiembra(a[1]))continue;const r=a[1];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(let k=0;k<r.length;k+=2){x0=Math.min(x0,r[k]*.1);x1=Math.max(x1,r[k]*.1);z0=Math.min(z0,r[k+1]*.1);z1=Math.max(z1,r[k+1]*.1)}
  const nt=Math.min(a[0]==='parque'?18:30,Math.round((x1-x0)*(z1-z0)*den)),rn=mul32(hstr(T.k+a[0]+r[0]));
  for(let t=0;t<nt;t++){const x=x0+rn()*(x1-x0),z=z0+rn()*(z1-z0);if(!mrDentro(r,x*10,z*10))continue;const y=mrAlt(x,z);if(y<.3)continue;
   putGB(TG,a[0]==='parque'&&rn()<.35?mtzPalmaReal():mrArbol(rn()),x,y,z,rn()*6.28,.75+rn()*.6);if(a[0]==='parque')cajas.push({x0:x-.35,x1:x+.35,z0:z-.35,z1:z+.35,h:y+5,base:y})}}
 /* sectores reconstruidos (Parque de la Libertad...) */
 if(typeof slConstruir==='function')slConstruir(T,WG,DG,LG,cajas,PG);if(typeof ocConstruir==='function')ocConstruir(T,cajas);
 marca('arboles');T.st=st;yield;T.walls=WG.mesh();yield;T.plain=PG.mesh();yield;T.detC=mrPartir(DG,kx,kz);T.relC=RG.i.length?mrPartir(RG,kx,kz):null;T.luz=LG.i.length?LG.mesh():null;yield;MR._lg=null;MR._rg=null;T.cx=kx*MR.TES+128;T.cz=kz*MR.TES+128;T.arbC=mrPartir(TG,kx,kz);T.y0=yMin;T.y1=yMax;T.cajas=cajas;T.tri=(WG.i.length+PG.i.length)/3;T.triD=DG.i.length/3;T.triA=TG.i.length/3;mrRegistrarCajas(T)}

function mrPoligonoPlano(G,r,huecos,y,col,uv){const ec=typeof EARCUT==='function'?EARCUT:(typeof earcut==='function'?earcut:null);if(!ec)return;
 const pts=r.map(v=>v*.1),hi=[];if(huecos)for(const h of huecos){hi.push(pts.length/2);for(const v of h)pts.push(v*.1)}let T;try{T=ec(pts,hi.length?hi:null)}catch(e){return}
 const o=G.p.length/3;for(let k=0;k<pts.length;k+=2)mrV(G,pts[k],y,pts[k+1],MR_UP,col,uv);for(let k=0;k<T.length;k+=3)mrTriArriba(G,o+T[k],o+T[k+1],o+T[k+2])}
/* punto en polígono (anillo en decímetros) */
function mrDentro(r,x,z){let d=false;const n=r.length/2;for(let i=0,j=n-1;i<n;j=i++){const xi=r[i*2],zi=r[i*2+1],xj=r[j*2],zj=r[j*2+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)d=!d}return d}
/* fachada cubana: puerta doble alta de madera con montante, dos ventanas con persianas, alero */
function mrMuestraDist(rej,x,z){let d=1e9;const i=Math.floor(x/12),j=Math.floor(z/12);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=rej.get((i+a)+','+(j+b));if(!L)continue;for(let k=0;k<L.length;k+=2){const q=(L[k]-x)**2+(L[k+1]-z)**2;if(q<d)d=q}}return Math.sqrt(d)}
/* fachada cubana: vanos cada ~3,4 m — puertas dobles altas de madera con montante y ventanas con persianas y reja; pretil con moldura */
/* fachada genérica con relieve. Tres estilos por edificio (hs), para que una calle no repita el mismo módulo:
   0 colonial: puertas-ventana altas con reja saliente y montante; 1 neoclásico: pilastras entre vanos, guardapolvos y pretil con balaustres;
   2 modesto: ventanas con persianas, alféizar y cornisa simple. Todos: pilastras de esquina, alféizar y dintel con volumen, cornisa volada. */
function mrFachada(G,w,base,h,hs,lateral){const[ax,az,bx,bz,nx,nz,l]=w,tx=(bx-ax)/l,tz=(bz-az)/l,o=.06,cp=mrCol(MR_PUERTA[(hs*7*MR_PUERTA.length|0)%MR_PUERTA.length]),cm=mrCol(0xf4f1ea),uvm=mrUV(MRM.madera,.9,.75),hie=mrCol(0x2a2c30);
 const GR=MR._rg||G,est=(hs*977|0)%3,P=(t,d,y)=>[ax+tx*t+nx*d,base+y,az+tz*t+nz*d],NF=[nx,0,nz],NT=[tx,0,tz],NTm=[-tx,0,-tz],ND=[0,-1,0];
 const placa=(t0,t1,y0,y1,col,uv,d,GG)=>{const G2=GG||G,p=[P(t0,d,y0),P(t1,d,y0),P(t1,d,y1),P(t0,d,y1)];
  const k=G2.p.length/3;for(const v of p)mrV(G2,v[0],v[1],v[2],NF,col,uv);G2.i.push(k,k+1,k+2,k,k+2,k+3)};
 /* moldura con volumen: frente, techo y suelo (lados solo si lados=true) */
 const caja=(t0,t1,y0,y1,d0,d1,col,lados)=>{placa(t0,t1,y0,y1,col,[0,0],d1,GR);if(y1<1.7)mrQuad(GR,[P(t0,d0,y1),P(t1,d0,y1),P(t1,d1,y1),P(t0,d1,y1)],MR_UP,col.map(v=>v*1.04),[0,0]);
  else mrQuad(GR,[P(t0,d0,y0),P(t1,d0,y0),P(t1,d1,y0),P(t0,d1,y0)],ND,col.map(v=>v*.62),[0,0]);
  if(lados){mrQuad(GR,[P(t0,d0,y0),P(t0,d1,y0),P(t0,d1,y1),P(t0,d0,y1)],NTm,col.map(v=>v*.82),[0,0]);mrQuad(GR,[P(t1,d0,y0),P(t1,d1,y0),P(t1,d1,y1),P(t1,d0,y1)],NT,col.map(v=>v*.82),[0,0])}};
 const nb=Math.max(1,Math.floor(l/(est===0?3.8:3.4))),bw=l/nb,rn=mul32(hstr(ax.toFixed(1)+','+az.toFixed(1))),puerta=lateral?-1:(nb>>1),pisos=h>=7.5?2:1,alto1=pisos===2?3.7:h;
 const moldura=cm.map(v=>v*.97),sombra=cm.map(v=>v*.8);
 /* pilastras de esquina (y entre vanos en el neoclásico) */
 const pil=(t,y0,y1)=>{caja(t-.2,t+.2,y0,y1,o,o+.13,moldura,true);caja(t-.27,t+.27,y1-.28,y1,o,o+.2,moldura)};
 if(l>4){pil(.2,0,h-.3);pil(l-.2,0,h-.3)}
 if(est===1&&nb>1)for(let i=1;i<nb;i++)pil(i*bw,.85,h-.3);
 for(let p=0;p<pisos;p++){const y=p*3.7;for(let i=0;i<nb;i++){const c=(i+.5)*bw;const esPuerta=p===0&&(i===puerta||(!lateral&&rn()<.18));
  if(esPuerta){const pw=Math.min(1.7,bw*.62),yt=est===0?3.0:3.05;placa(c-pw/2-.16,c+pw/2+.16,y,y+3.4,cm,[0,0],o);placa(c-pw/2,c+pw/2,y+.04,yt,cp,uvm,o+.02);placa(c-.025,c+.025,y+.04,yt,cp.map(v=>v*.55),[0,0],o+.03);
   if(est===0){/* montante de hierro sobre la puerta */placa(c-pw/2,c+pw/2,yt+.04,y+3.32,mrCol(0x2b2a2c),[0,0],o+.015);for(let r=1;r<6;r++){const xr=c-pw/2+pw*r/6;placa(xr-.018,xr+.018,yt+.04,y+3.32,hie,[0,0],o+.04,GR)}}
   caja(c-pw/2-.3,c+pw/2+.3,y+3.4,y+3.58,o,o+.16,moldura)}
  else{const vw=Math.min(est===0?1.35:1.25,bw*.5),y0=y+(p?.9:(est===0?.35:1)),y1=p?y0+1.9:(est===0?y+3.05:y0+1.85);placa(c-vw/2-.14,c+vw/2+.14,y0-.14,y1+.14,cm,[0,0],o);
   /* alféizar y dintel con volumen */caja(c-vw/2-.24,c+vw/2+.24,y0-.24,y0-.12,o,o+.15,moldura);
   if(est===1){caja(c-vw/2-.3,c+vw/2+.3,y1+.14,y1+.34,o,o+.2,moldura)}else caja(c-vw/2-.2,c+vw/2+.2,y1+.14,y1+.26,o,o+.1,moldura);
   if(p===1&&rn()<(est===2?.35:.6)){/* balcón: losa volada y baranda de hierro */const bw2=vw/2+.35,dl=.75,yb=y0-.02,hi=mrCol(0x2a2c30),ls=mrCol(0xe8e4da);
    const q=G.p.length/3;for(const v of[P(c-bw2,o,yb),P(c+bw2,o,yb),P(c+bw2,dl,yb),P(c-bw2,dl,yb)])mrV(G,v[0],v[1],v[2],MR_UP,ls,[0,0]);G.i.push(q,q+2,q+1,q,q+3,q+2,q,q+1,q+2,q,q+2,q+3);
    placa(c-bw2,c+bw2,yb-.16,yb,ls.map(v=>v*.85),[0,0],dl);placa(c-bw2,c+bw2,yb+.95,yb+1.0,hi,[0,0],dl);for(let r=0;r<=8;r++){const xr=c-bw2+bw2*2*r/8;placa(xr-.015,xr+.015,yb,yb+.97,hi,[0,0],dl)}
    const vida=rn();if(vida<.3){/* ropa tendida en la baranda */let t=c-bw2+.1;while(t<c+bw2-.4){const an=.3+rn()*.35,al=.35+rn()*.4;placa(t,t+an,yb+.98-al,yb+.98,mrCol(MR_ROPA[(rn()*MR_ROPA.length)|0]),[0,0],dl+.03,GR);t+=an+.08+rn()*.2}}
    else if(vida<.55){/* macetas en el balcón */{const t=c+bw2-.35;placa(t-.16,t+.16,yb,yb+.3,mrCol(0x9a4e32),[0,0],dl-.1,GR);placa(t-.26,t+.26,yb+.3,yb+.75,mrCol(0x3f7a2e),[0,0],dl-.12,GR)}}}
   else if(rn()<.1){/* aire acondicionado de ventana, muy común en Matanzas */caja(c-.34,c+.34,y0+.1,y0+.55,o,o+.55,mrCol(0xd9dbd6),true);placa(c-.3,c+.3,y0+.15,y0+.5,mrCol(0x8d918e),[0,0],o+.56,GR)}
   if(MR._lg&&rn()<.45)placa(c-vw/2+.08,c+vw/2-.08,y0+.1,y1-.1,mrCol(rn()<.7?0xffc878:0xdfe8ff),[0,0],o+.045,MR._lg);
   const abierta=rn();
   if(est===0&&p===0){/* reja saliente de ventana colonial: barrotes delante, hoja de madera detrás */placa(c-vw/2,c+vw/2,y0,y1,abierta<.5?mrCol(0x2b2a2c):cp.map(v=>v*1.1),abierta<.5?[0,0]:uvm,o+.02);
    const dr=.26;for(let r=0;r<5;r++){const xr=c-vw/2+vw*(r+.5)/5;placa(xr-.022,xr+.022,y0,y1,hie,[0,0],o+dr,GR)}placa(c-vw/2-.05,c+vw/2+.05,y0-.06,y0,hie,[0,0],o+dr,GR);placa(c-vw/2-.05,c+vw/2+.05,y1,y1+.06,hie,[0,0],o+dr,GR)}
   else if(abierta<.55){/* persianas: hoja de madera con lamas marcadas */placa(c-vw/2,c+vw/2,y0,y1,cp.map(v=>v*1.1),uvm,o+.02);placa(c-.02,c+.02,y0,y1,cp.map(v=>v*.6),[0,0],o+.035)}
   else{placa(c-vw/2,c+vw/2,y0,y1,mrCol(0x2b2a2c),[0,0],o+.015);for(let r=0;r<5;r++){const xr=c-vw/2+vw*(r+.5)/5;placa(xr-.02,xr+.02,y0,y1,hie,[0,0],o+.04)}}}}
  if(p===1)caja(0,l,y-.14,y+.08,o,o+.16,moldura)}
 /* cornisa volada y remate */
 caja(0,l,h-.3,h-.12,o,o+.22,moldura);caja(0,l,h-.12,h+.02,o,o+.34,moldura);placa(0,l,h-.42,h-.3,sombra,[0,0],o+.03);placa(0,l,h-.3,h+.02,moldura,[0,0],o+.02);/* banda plana de cornisa para la vista lejana (el volumen va en el grupo cercano) */
 if(est===1&&l>4){/* pretil con balaustres sobre cada vano */for(let i=0;i<nb;i++){const c=(i+.5)*bw,a=Math.min(1.6,bw*.55);placa(c-a/2,c+a/2,h+.08,h+.4,sombra.map(v=>v*.7),[0,0],o+.02);for(let r=0;r<4;r++){const xr=c-a/2+a*(r+.5)/4;placa(xr-.06,xr+.06,h+.08,h+.4,moldura,[0,0],o+.05,GR)}}
  caja(0,l,h+.4,h+.52,o,o+.14,moldura)}
 else placa(0,l,h+.3,h+.45,cm.map(v=>v*.85),[0,0],o+.12)}
/* copa en forma de cojín (42 triángulos, normales suaves) */
function mrCopa(G,cx,cy,cz,r,h,col,rn,uv){const n=8,c=rgb(col),o=G.p.length/3,an=rn()*6.28,R=[[0,h*.5,0],[.7,h*.34,0],[1,0,0],[.66,-h*.38,0],[0,-h*.5,0]],U=uv||[0,0];/* sin la textura de césped (ponía manchas marrones encima de las copas): usan la de hojas del sombreador */
 const pv=(x,y,z,nx,ny,nz,k)=>{G.p.push(x,y,z);const l=Math.hypot(nx,ny,nz)||1;G.n.push(nx/l,ny/l,nz/l);const t=.9+rn()*.2;G.c.push(c[0]*k*t,c[1]*k*t,c[2]*k*(.95+rn()*.1));G.u.push(U[0],U[1])};
 pv(cx,cy+h*.5*(.85+rn()*.3),cz,0,1,0,1.1);for(let f=1;f<=3;f++)for(let k=0;k<n;k++){const a=an+k/n*6.283+(rn()-.5)*.3,j=.72+rn()*.5,rr=r*R[f][0]*j,x=Math.cos(a)*rr,z=Math.sin(a)*rr,y=R[f][1]*(.8+rn()*.4);pv(cx+x,cy+y,cz+z,x,y*2.2+(f===1?r*.6:0),z,f===3?.62:f===2?.88:1.06)}
 pv(cx,cy-h*.5,cz,0,-1,0,.5);const top=o,bot=o+1+3*n;
 for(let k=0;k<n;k++){const k2=(k+1)%n;G.i.push(top,o+1+k2,o+1+k);for(let f=0;f<2;f++){const a0=o+1+f*n+k,a1=o+1+f*n+k2,b0=a0+n,b1=a1+n;G.i.push(a0,a1,b1,a0,b1,b0)}G.i.push(bot,o+1+2*n+k,o+1+2*n+k2)}}
/* copa natural: varios bultos irregulares alrededor de un centro */
function mrNube(G,cx,cy,cz,r,h,col,rn,nb){mrCopa(G,cx,cy,cz,r*.8,h*.8,shade(col,.92),rn);for(let b=0;b<nb;b++){const a=rn()*6.28,d=r*(.35+rn()*.4);mrCopa(G,cx+Math.cos(a)*d,cy+(rn()-.3)*h*.45,cz+Math.sin(a)*d,r*(.45+rn()*.25),h*(.5+rn()*.3),shade(col,.85+rn()*.3),rn)}}
function mrTronco(G,h,r,col){tubeG(G,[[0,0,0],[.06,h*.55,0],[.12,h,.04]],[r,r*.8,r*.55],col,6)}
function mrRama(G,x,y,z,a,l,r,col){tubeG(G,[[x,y,z],[x+Math.cos(a)*l*.6,y+l*.45,z+Math.sin(a)*l*.6],[x+Math.cos(a)*l,y+l*.7,z+Math.sin(a)*l]],[r,r*.7,r*.4],col,4)}
const MR_HOJA=[0x4d7a32,0x46702e,0x5b8636,0x557c3c,0x3f6a2c];
function mrArbol(v){const k=(v*6)|0;return mrPropGB('arbol3_'+k,G=>{const rn=mul32(4100+k*77);
 if(k===0||k===1){/* almendro: pisos horizontales de hojas grandes */mrTronco(G,4.4,.22,0x6a5642);for(let f=0;f<2;f++){const yy=3.2+f*1.2;for(let b=0;b<3;b++){const a=rn()*6.28;mrRama(G,0,yy-.6,0,a,1.5-f*.4,.08,0x5e4a38)}mrNube(G,(rn()-.5)*.5,yy,(rn()-.5)*.5,2.5-f*.6,2,MR_HOJA[k],rn,5)}mrNube(G,.3,5,-.2,2,2.4,shade(MR_HOJA[k],.9),rn,4)}
 else if(k===2){/* flamboyán: copa ancha y baja, en flor solo en verano */mrTronco(G,3,.3,0x6f5d4a);for(let b=0;b<4;b++)mrRama(G,0,2.6,0,b*1.57+rn(),2.6,.12,0x6f5d4a);const flor=rn()<.35;
  mrNube(G,0,3.9,0,4,1.2,flor?0xb8321f:0x55813a,rn,5);if(flor)mrNube(G,.5,4.5,-.3,2.4,.9,0x4f7a36,rn,2)}
 else if(k===3){/* ceiba / álamo: copa alta e irregular */mrTronco(G,5.5,.38,0x7d7468);for(let b=0;b<3;b++)mrRama(G,0,4.6,0,b*2.1+rn(),2.2,.14,0x7d7468);mrNube(G,0,7,0,3.6,3,MR_HOJA[4],rn,5)}
 else{/* mango / ficus: copa redonda y densa */mrTronco(G,2.8,.27,0x5f4c3c);for(let b=0;b<3;b++)mrRama(G,0,2.4,0,b*2.1+rn(),1.6,.1,0x5f4c3c);mrNube(G,0,4,0,2.8,2.5,MR_HOJA[k&3],rn,4)}})}

/* ---------- colisión con polígonos reales ---------- */
function mrRegistrarCajas(T){for(const b of T.cajas){const i0=Math.round(b.x0/BLK),i1=Math.round(b.x1/BLK),j0=Math.round(b.z0/BLK),j1=Math.round(b.z1/BLK);b.tes=T.k;
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;let a=MR.cajas.get(k);if(!a){a=[];a.__mr=1;MR.cajas.set(k,a)}a.push(b)}}}
function mrQuitarCajas(T){if(!T.cajas)return;const ks=new Set();for(const b of T.cajas){const i0=Math.round(b.x0/BLK),i1=Math.round(b.x1/BLK),j0=Math.round(b.z0/BLK),j1=Math.round(b.z1/BLK);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)ks.add(i+','+j)}for(const k of ks){const a=MR.cajas.get(k);if(!a)continue;for(let n=a.length-1;n>=0;n--)if(a[n].tes===T.k)a.splice(n,1)}}
function mrEmpuja(o,r,P){const n=P.length/2;let dentro=false,bd=1e9,bx=0,bz=0;
 for(let i=0,j=n-1;i<n;j=i++){const xi=P[i*2],zi=P[i*2+1],xj=P[j*2],zj=P[j*2+1];if((zi>o.z)!==(zj>o.z)&&o.x<(xj-xi)*(o.z-zi)/(zj-zi)+xi)dentro=!dentro;
  const ex=xi-xj,ez=zi-zj,l2=ex*ex+ez*ez||1e-9;let t=((o.x-xj)*ex+(o.z-zj)*ez)/l2;t=t<0?0:t>1?1:t;const qx=xj+ex*t,qz=zj+ez*t,dd=(o.x-qx)**2+(o.z-qz)**2;if(dd<bd){bd=dd;bx=qx;bz=qz}}
 const d=Math.sqrt(bd);if(!dentro&&d>=r)return false;let dx=o.x-bx,dz=o.z-bz,l=Math.hypot(dx,dz)||1e-6;if(dentro){dx=-dx;dz=-dz}o.x=bx+dx/l*r;o.z=bz+dz/l*r;return true}
{const f=pushBoxes;pushBoxes=function(o,r,y,bs){if(!bs||!bs.__mr)return f(o,r,y,bs);let hit=false;
 for(const b of bs){if(y>b.h-.02||(b.piso&&b.h-y<=.6))continue;if(o.x<b.x0-r||o.x>b.x1+r||o.z<b.z0-r||o.z>b.z1+r)continue;if(b.poly){if(mrEmpuja(o,r,b.poly))hit=true}else if(f(o,r,y,[b]))hit=true}return hit}}
{const f=solidAt;solidAt=function(x,y,z){if(!mrActivo())return f(x,y,z);if(y<terrenoY(x,z))return true;const a=MR.cajas.get(Math.round(x/BLK)+','+Math.round(z/BLK));
 if(a)for(const q of a)if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&y<q.h&&y>(q.base??-9)&&(!q.poly||mrDentro(q.poly,x,z)))return true;
 for(const q of dyn)if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&y<q.h)return true;return false}}
{const f=rayBox;rayBox=function(ox,oy,oz,ix,iy,iz,b){const t=f(ox,oy,oz,ix,iy,iz,b);if(t<0||!b.poly)return t;
 const dx=1/ix,dy=1/iy,dz=1/iz,P=b.poly,n=P.length/2;if(mrDentro(P,ox+dx*t,oz+dz*t))return t;let best=-1;
 for(let i=0,j=n-1;i<n;j=i++){const ax=P[j*2],az=P[j*2+1],ex=P[i*2]-ax,ez=P[i*2+1]-az,den=dx*ez-dz*ex;if(Math.abs(den)<1e-12)continue;
  const s=((ax-ox)*ez-(az-oz)*ex)/den,u=((ax-ox)*dz-(az-oz)*dx)/den;if(s<t||u<0||u>1)continue;const yy=oy+dy*s;if(yy>b.h||yy<(b.base??-9))continue;if(best<0||s<best)best=s}return best}}

/* ---------- sectores: en modo real solo llevan la colisión ---------- */
{const f=genChunk;genChunk=function(i,j,sync){if(!mrActivo())return f(i,j,sync);const k=i+','+j;let a=MR.cajas.get(k);if(!a){a=[];a.__mr=1;MR.cajas.set(k,a)}
 return{i,j,boxes:a,park:[],props:[],walls:null,plain:null,t:1,delay:0,mr:1}}}
{const f=disposeChunk;disposeChunk=function(c){if(c&&c.mr)return;return f(c)}}

/* ---------- gestión de teselas: construir cerca, borrar lejos, con presupuesto de tiempo ---------- */
/* Cada malla se crea para una sola tesela en mrConstruir; no liberar las plantillas compartidas. */
const MR_MALLAS_TESELA=['walls','plain','detC','relC','arbC','luz'];
/* Medidas 8 y 10: las capas de detalle (fachadas, postes, bancos) y árboles se parten en celdas de 64 m.
   Antes se dibujaba la capa entera de la tesela (35–70 mil triángulos) si cualquier punto estaba a <150 m;
   ahora cada celda se dibuja solo si está a menos del radio y dentro del campo de visión. Cerca no cambia nada. */
function mrPartir(G,kx,kz){if(!G.i.length)return null;const S=MR.TES,n=4,cs=S/n,x0=kx*S,z0=kz*S,Pp=G.p,I=G.i,cel=new Array(n*n);
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,cx=(Pp[a]+Pp[b]+Pp[c])/3,cz=(Pp[a+2]+Pp[b+2]+Pp[c+2])/3;let i=Math.floor((cx-x0)/cs),j=Math.floor((cz-z0)/cs);i=i<0?0:i>=n?n-1:i;j=j<0?0:j>=n?n-1:j;(cel[j*n+i]||(cel[j*n+i]=[])).push(t)}
 const out=[],map=new Int32Array(Pp.length/3);
 for(const L of cel){if(!L)continue;map.fill(-1);const g=new GB();let ax=1e9,ay=1e9,az=1e9,bx=-1e9,by=-1e9,bz=-1e9;
  for(const t of L)for(let q=0;q<3;q++){const v=I[t+q];let w=map[v];if(w<0){w=map[v]=g.p.length/3;const x=Pp[v*3],y=Pp[v*3+1],z=Pp[v*3+2];g.p.push(x,y,z);g.n.push(G.n[v*3],G.n[v*3+1],G.n[v*3+2]);g.c.push(G.c[v*3],G.c[v*3+1],G.c[v*3+2]);g.u.push(G.u[v*2],G.u[v*2+1]);
   if(x<ax)ax=x;if(x>bx)bx=x;if(y<ay)ay=y;if(y>by)by=y;if(z<az)az=z;if(z>bz)bz=z}g.i.push(w)}
  out.push({m:g.mesh(),x0:ax,y0:ay,z0:az,x1:bx,y1:by,z1:bz,tri:L.length})}
 return out}
function mrCeldas(C,rad,cx,cz,sombra){let tri=0;for(const c of C){const dx=Math.max(0,c.x0-cx,cx-c.x1),dz=Math.max(0,c.z0-cz,cz-c.z1);if(dx*dx+dz*dz>rad*rad)continue;
  if(!sombra&&!mrVisible(c.x0,c.y0,c.z0,c.x1,c.y1,c.z1))continue;c.m.draw();tri+=c.tri}MR.celdas=(MR.celdas||0)+1;return tri}
function mrLiberarMallas(T){
 for(const clave of MR_MALLAS_TESELA){
  const m=T[clave];if(!m)continue;
  T[clave]=null;
  if(Array.isArray(m)){for(const c of m)c.m&&c.m.dispose()}else m.dispose();
 }
}
function mrBombear(presu){if(!mrActivo())return;const t0=performance.now(),px=P.veh?P.veh.x:P.x,pz=P.veh?P.veh.z:P.z,S=MR.TES;
 for(const[k,T]of MR.tes){const dx=Math.max(0,Math.abs(T.kx*S+S/2-px)-S/2),dz=Math.max(0,Math.abs(T.kz*S+S/2-pz)-S/2);if(Math.hypot(dx,dz)>MR.RBORRA){mrLiberarMallas(T);mrQuitarCajas(T);MR.calles.delete(k);mrRedQuitar(k);MR.tes.delete(k);if(MR.cola&&MR.cola.T===T)MR.cola=null}}
 while(performance.now()-t0<presu){
  if(!MR.cola){const kx0=Math.floor(px/S),kz0=Math.floor(pz/S),R=Math.ceil(MR.RCONS/S);let mejor=null,dm=1e9;/* Medida 6: delante primero (hasta 35 % más cerca en efecto) */const yw=cam.yaw,fx=-Math.sin(yw),fz=-Math.cos(yw);
   for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const kx=kx0+a,kz=kz0+b,k=kx+'_'+kz;if(MR.tes.has(k))continue;const dx=Math.max(0,Math.abs(kx*S+S/2-px)-S/2),dz=Math.max(0,Math.abs(kz*S+S/2-pz)-S/2);let dd=Math.hypot(dx,dz);
    if(dd>MR.RCONS)continue;{const vx=kx*S+S/2-px,vz=kz*S+S/2-pz,l=Math.hypot(vx,vz)||1,co=(vx*fx+vz*fz)/l;dd=dd*(1-.35*co)}if(dd>=dm)continue;const d=mrTesela(kx,kz);if(d===null)continue;mejor=[kx,kz,k,d];dm=dd}
   if(!mejor)return;const[kx,kz,k,d]=mejor,T={k,kx,kz,d,walls:null,plain:null,y0:0,y1:0};MR.tes.set(k,T);MR.cola={T,g:mrConstruir(T)}}
  const tp=performance.now();try{const r=MR.cola.g.next();if(r.done){MR.cola.T.listo=true;MR.cola=null}}catch(e){/* P0-06 (Dot, a36d56e): se liberan sus mallas y cajas; la entrada sin «listo» evita reintentos hasta que salga del radio */const T=MR.cola&&MR.cola.T;MR.cola=null;MR._lg=null;if(T){T.listo=false;mrLiberarMallas(T);mrQuitarCajas(T);T.cajas=null;MR.calles.delete(T.k);mrRedQuitar(T.k)}LOGE(e)}
  const dp=performance.now()-tp,PS=MR.pasos||(MR.pasos={n:0,max:0,g16:0,g50:0,g100:0});PS.n++;if(dp>PS.max)PS.max=dp;if(dp>16)PS.g16++;if(dp>50)PS.g50++;if(dp>100)PS.g100++}}
{const f=streamChunks;streamChunks=function(sync){if(mrActivo()){const t=performance.now();mrBombear(sync?400:(GFX&&GFX.lo?4:6));MR.ms=performance.now()-t}return f(sync)}}

/* P0-07 (Dot, e00b00c) */
/* Cinco planos de la prueba original (laterales y w >= .1). Para una caja
   basta evaluar la esquina más favorable de cada plano. Cerca del borde
   se conservan las operaciones originales para evitar parpadeos numéricos. */
const MR_PLANOS=new Float64Array(25);
function mrPrepararVista(){
 const m=VP,p=MR_PLANOS;
 for(let i=0;i<5;i++){
  const j=i>>1,s=(i&1)?-1:1,k=i*5;
  if(i===4){p[k]=m[3];p[k+1]=m[7];p[k+2]=m[11];p[k+3]=m[15]-.1;p[k+4]=Math.abs(m[15])+.1;break}
  p[k]=m[3]+s*m[j];p[k+1]=m[7]+s*m[4+j];p[k+2]=m[11]+s*m[8+j];p[k+3]=m[15]+s*m[12+j];
  p[k+4]=Math.abs(m[3])+Math.abs(m[j])+Math.abs(m[7])+Math.abs(m[4+j])+Math.abs(m[11])+Math.abs(m[8+j])+Math.abs(m[15])+Math.abs(m[12+j]);
 }
 p[24]+=Math.abs(m[3])+Math.abs(m[7])+Math.abs(m[11]);
}
function mrVisible(x0,y0,z0,x1,y1,z1){
 const p=MR_PLANOS,escala=Math.max(1,Math.abs(x0),Math.abs(x1),Math.abs(y0),Math.abs(y1),Math.abs(z0),Math.abs(z1))*1e-12;
 let limite=false;
 for(let k=0;k<25;k+=5){
  const a=p[k],b=p[k+1],c=p[k+2];
  const margen=a*(a>=0?x1:x0)+b*(b>=0?y1:y0)+c*(c>=0?z1:z0)+p[k+3],tol=escala*p[k+4];
  if(margen< -tol)return false;
  if(Math.abs(margen)<=tol)limite=true;
 }
 return !limite||mrVisibleBorde(x0,y0,z0,x1,y1,z1);
}
function mrVisibleBorde(x0,y0,z0,x1,y1,z1){const m=VP;let o=[0,0,0,0,0];for(let k=0;k<8;k++){const x=k&1?x1:x0,y=k&2?y1:y0,z=k&4?z1:z0;
 const cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],w=m[3]*x+m[7]*y+m[11]*z+m[15];if(cx<-w)o[0]++;if(cx>w)o[1]++;if(cy<-w)o[2]++;if(cy>w)o[3]++;if(w<.1)o[4]++}
 return!o.some(v=>v===8)}
const MR_ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mrDibujar(sombra){const S=MR.TES,cx=sombra?(P.veh?P.veh.x:P.x):cam.x,cz=sombra?(P.veh?P.veh.z:P.z):cam.z,lim=sombra?(typeof SHE!=='undefined'?SHE:60)+40:MR.RDIB;
 gl.uniformMatrix4fv(U.uM,false,MR_ID);if(!sombra){gl.uniform1f(U.uBr,1);gl.uniform1f(U.uRoad,3)}let tri=0;const noche=mrNoche();if(!sombra)mrPrepararVista();
 for(const T of MR.tes.values()){if(!T.listo)continue;const dx=Math.max(0,Math.abs(T.kx*S+S/2-cx)-S/2),dz=Math.max(0,Math.abs(T.kz*S+S/2-cz)-S/2);const dd=Math.hypot(dx,dz);if(dd>lim)continue;
  if(!sombra&&!mrVisible(T.kx*S,T.y0-1,T.kz*S,T.kx*S+S,T.y1+8,T.kz*S+S))continue;
  const osc=!sombra&&noche&&!mrCircuito(T.cx,T.cz),k=osc?.45:1;
  if(T.walls){if(!sombra)setU(0,1,1,k,k,k*1.05,0);T.walls.draw()}if(T.plain){if(!sombra)setU(0,0,1,k,k,k*1.05,0);T.plain.draw()}tri+=T.tri;
  if(!sombra&&noche&&!osc&&T.luz&&dd<MR.RARB){setU(0,0,1,5,4.2,3.2,0);T.luz.draw();setU(0,0,1,1,1,1,0)}
  if(T.detC&&dd<MR.RDET)tri+=mrCeldas(T.detC,MR.RDET,cx,cz,sombra);if(T.relC&&dd<MR.RREL)tri+=mrCeldas(T.relC,MR.RREL,cx,cz,sombra);if(T.arbC&&dd<MR.RARB)tri+=mrCeldas(T.arbC,MR.RARB,cx,cz,sombra)}
 if(!sombra){gl.uniform1f(U.uBr,0);if(typeof ocDibujar==='function'){try{ocDibujar(cx,cz)}catch(e){console.warn(e)}}MR.triDib=tri}}
{const f=drawObjs;drawObjs=function(nc){if(mrActivo())try{mrDibujar(!!nc)}catch(e){LOGE(e)}return f.apply(this,arguments)}}

/* suelo, arena y mar */
function mrEnvolverSuelo(){if(groundM&&!groundM.__mr){const g=groundM;groundM={__mr:1,draw(){if(!mrActivo())return g.draw();
  gl.uniform4f(U.uRelP,0,0,1,BLK);gl.uniform1f(U.uRoad,3);setU(0,0,1,1,1,1,0);gl.uniformMatrix4fv(U.uM,false,MR_ID);const m=mrSuelo();m&&m.draw()},dispose(){g.dispose&&g.dispose()}}}
 if(sandM&&!sandM.__mr){const s=sandM;sandM={__mr:1,draw(){if(!mrActivo())s.draw()},dispose(){s.dispose&&s.dispose()}}}}
mrEnvolverSuelo();{const f=mkGround;mkGround=function(){f();mrEnvolverSuelo()}}
{const d0=seaM.draw.bind(seaM),M=new Float32Array(MR_ID);seaM.draw=function(){if(!mrActivo())return d0();M[12]=cam.x;M[13]=.5;M[14]=cam.z;gl.uniformMatrix4fv(U.uM,false,M);d0();gl.uniformMatrix4fv(U.uM,false,MR_ID)}}

/* tamaño del mundo y punto de llegada (Parque de la Libertad) */
const MR_HALF=()=>Math.ceil(Math.max(...MR.ind.limites.map(Math.abs))/BLK);
{const f=setMode;setMode=function(mode){let ch=f(mode);if(MR.ok&&G.open){const h=MR_HALF();if(HALF!==h){HALF=h;LIM=h*BLK+30;mkGround();ch=true}}return ch}}
function mrSalidaLista(){for(const k of['-1_-1','0_-1','-1_0','0_0']){const T=MR.tes.get(k);if(T&&!T.listo)return false;if(!T&&!MR.sinTesela?.has(k))return false}return true}
function mrSalida(){if(!mrActivo())return;let x=0,z=0;P.x=x;P.z=z;MR.sueloC='';const t=performance.now();if(!mrSalidaLista())while(performance.now()-t<1500){mrBombear(50);if(!MR.cola)break}
 busca:for(let r=0;r<70;r+=1.5)for(let k=0;k<Math.max(1,r*2);k++){const a=k/Math.max(1,r*2)*6.283,xx=Math.cos(a)*r,zz=Math.sin(a)*r;if(freeSpot(xx,zz,1.2)&&!solidAt(xx,terrenoY(xx,zz)+1,zz)){x=xx;z=zz;break busca}}
 P.x=x;P.z=z;P.y=terrenoY(x,z)+.05;P.vx=P.vz=P.vy=0;let by=0,bl=-1;for(let k=0;k<16;k++){const yw=k/16*6.283,dx=-Math.sin(yw),dz=-Math.cos(yw);let d=0;for(;d<60;d+=2){const xx=x+dx*d,zz=z+dz*d;if(solidAt(xx,terrenoY(xx,zz)+1.6,zz))break}if(d>bl){bl=d;by=yw}}P.yaw=by;P.pitch=0}
{const f=enterWorld;enterWorld=function(){const r=f.apply(this,arguments);try{if(mrActivo()&&!P.veh)mrSalida()}catch(e){LOGE(e)}return r}}
{const f=startGame;startGame=function(){const r=f.apply(this,arguments);try{if(mrActivo())mrSalida()}catch(e){LOGE(e)}return r}}

/* ---------- red de calles para coches y peatones ---------- */
MR.red=new Map();MR.vias=new Map();
const mrCelda=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
function mrRedAgregar(tk,vias){MR.vias.set(tk,vias);for(const v of vias)for(let k=0;k<v.pts.length;k++){const c=mrCelda(v.pts[k][0],v.pts[k][1]);let a=MR.red.get(c);if(!a)MR.red.set(c,a=[]);a.push([v,k])}}
function mrRedQuitar(tk){const vs=MR.vias.get(tk);if(!vs)return;for(const v of vs){v.muerta=true;for(let k=0;k<v.pts.length;k++){const c=mrCelda(v.pts[k][0],v.pts[k][1]),a=MR.red.get(c);if(!a)continue;for(let n=a.length-1;n>=0;n--)if(a[n][0]===v)a.splice(n,1);if(!a.length)MR.red.delete(c)}}MR.vias.delete(tk)}
/* al final de una vía: busca otra que siga desde este punto (cruce real de OSM o la misma calle en la tesela vecina) */
function mrSiguiente(v,x,z,tx,tz){const cand=[];const ci=Math.floor(x/8),cj=Math.floor(z/8);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=MR.red.get((ci+a)+','+(cj+b));if(!L)continue;for(const[w,k]of L){if(w===v||w.muerta)continue;const p=w.pts[k];if(Math.hypot(p[0]-x,p[1]-z)>3.2)continue;
  for(const dir of[1,-1]){const q=w.pts[k+dir];if(!q)continue;if(w.o&&dir<0)continue;const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1,dot=(dx*tx+dz*tz)/l;if(dot<-.2)continue;cand.push([w,k,dir,dot])}}}
 if(!cand.length)return null;const recto=cand.filter(c=>c[3]>.8);const L=recto.length&&rnd()<.6?recto:cand;return L[(rnd()*L.length)|0]}
function mrMuestraCerca(dmin,dmax){const px=P.x,pz=P.z,ops=[];for(const[k,m]of MR.calles){if(!m.length)continue;const[kx,kz]=k.split('_').map(Number),cx=kx*MR.TES+128,cz=kz*MR.TES+128;if(Math.hypot(cx-px,cz-pz)>dmax+190)continue;ops.push(m)}
 for(let t=0;t<12&&ops.length;t++){const m=ops[(rnd()*ops.length)|0],i=((rnd()*m.length/6)|0)*6,x=m[i],z=m[i+1],d=Math.hypot(x-px,z-pz);if(d<dmin||d>dmax)continue;return m.slice(i,i+6)}return null}
{const f=spawnAround;spawnAround=function(humanos=true,animales=true){if(!mrActivo())return f(humanos,animales);if(!humanos)return false;
 let hechos=0;for(let t=0;t<24&&hechos<4;t++){const s=mrMuestraCerca(12,75);if(!s)continue;const[x0,z0,tx,tz,w]=s,lado=rnd()<.5?1:-1,o=w/2+.7+rnd()*.7,x=x0-tz*o*lado,z=z0+tx*o*lado;
  if(!freeSpot(x,z,.6))continue;const id=CIVS[(rnd()*CIVS.length)|0];const e=spawnCiv(id,x,z,{giver:rnd()<.22});if(e)e.y=terrenoY(x,z);hechos++}return hechos>0}}
{const f=manageVehs;manageVehs=function(){if(!mrActivo())return f();for(let i=vehs.length-1;i>=0;i--)if(vehs[i].trafficExpired&&vehs[i]!==P.veh)vehs.splice(i,1);
 for(const v of vehs.filter(v=>v.ambient))if(v!==P.veh&&Math.hypot(v.x-P.x,v.z-P.z)>230)vehs.splice(vehs.indexOf(v),1);
 const n=vehs.filter(v=>v.ambient).length,quiere=GFX&&GFX.lo?5:9;if(n>=quiere||G.noVeh)return;
 for(let t=0;t<14;t++){const an=rnd()*6.283,dd=45+rnd()*110,L=MR.red.get(mrCelda(P.x+Math.cos(an)*dd,P.z+Math.sin(an)*dd));if(!L||!L.length)continue;const[w,k]=L[(rnd()*L.length)|0];if(w.muerta||w.puente)continue;const p=w.pts[k],d=Math.hypot(p[0]-P.x,p[1]-P.z);if(d<35||d>160)continue;
  const dir=w.o?1:(rnd()<.5?1:-1),q=w.pts[k+dir];if(!q)continue;const tx=q[0]-p[0],tz=q[1]-p[1],l=Math.hypot(tx,tz)||1,off=w.o?0:w.w/4,x=p[0]-tz/l*off,z=p[1]+tx/l*off;
  if(!freeSpot(x,z,2.2))continue;const v=makeVeh(makeItem(MR_COCHES[(rnd()*MR_COCHES.length)|0],{}),x,z,Math.atan2(-tx,-tz));if(v){v.ambient=true;v.trafico=true;v.mrv={w,k,dir,vel:6+rnd()*4.5}}break}}}
const MR_COCHES=['taxi','camioneta','jeep','camion','auto','taxi','jeep','patrulla','auto'];
function mrTransito(v,dt){const m=v.mrv;let w=m.w;if(w.muerta){if(Math.hypot(v.x-P.x,v.z-P.z)>30){v.ambient=false;v.trafficExpired=true}v.speed=0;return}
 let a=w.pts[m.k],b=w.pts[m.k+m.dir];
 if(!b){const tx=a[0]-w.pts[m.k-m.dir][0],tz=a[1]-w.pts[m.k-m.dir][1],l=Math.hypot(tx,tz)||1,s=mrSiguiente(w,a[0],a[1],tx/l,tz/l);
  if(s){m.w=s[0];m.k=s[1];m.dir=s[2];w=m.w;a=w.pts[m.k];b=w.pts[m.k+m.dir]}else if(!w.o){m.dir=-m.dir;b=w.pts[m.k+m.dir]}
  if(!b){if(Math.hypot(v.x-P.x,v.z-P.z)>30){v.ambient=false;v.trafficExpired=true}v.speed=0;return}}
 const tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1,ux=tx/l,uz=tz/l,off=w.o?0:w.w/4,ox=-uz*off,oz=ux*off;
 /* frenar ante jugador, gente y otros coches delante */
 let des=m.vel;const fr=o=>{const dx=o.x-v.x,dz=o.z-v.z,fe=dx*ux+dz*uz,la=Math.abs(-dx*uz+dz*ux);if(fe>0&&fe<14&&la<2.2&&Math.abs((o.y||0)-(v.y||0))<3)des=Math.min(des,Math.max(0,1.3*(fe-(o.r||.5)-v.r-1)))};
 if(!P.veh)fr(P);for(const e of ents)if(e.hp>0&&!e.dead)fr(e);for(const o of vehs)if(o!==v)fr(o);
 v.speed=lerp(v.speed||0,des,Math.min(1,dt*(des<(v.speed||0)?5.8:1.7)));
 /* avanzar sobre el segmento y girar suave */
 const tx2=b[0]+ox-v.x,tz2=b[1]+oz-v.z,rest=Math.hypot(tx2,tz2),paso=v.speed*dt;
 if(rest<=paso+.3){m.k+=m.dir}
 const hx=tx2/(rest||1),hz=tz2/(rest||1);v.x+=hx*paso;v.z+=hz*paso;
 const yaw=Math.atan2(-hx,-hz);let dy=yaw-v.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;v.yaw+=dy*Math.min(1,dt*6);
 v.y=terrenoY(v.x,v.z)}
{const f=actualizarTransito;actualizarTransito=function(v,dt){if(v.mrv&&mrActivo())return mrTransito(v,dt);return f(v,dt)}}
/* ---------- rótulo de zona con nombres reales (barrio + lugar cercano) ---------- */
const MR_BARRIO=new Set(['suburb','neighbourhood','quarter','village','town','hamlet']),MR_HITO=/^(attraction|artwork|museum|theatre|place_of_worship|monument|memorial|viewpoint|area:parque|area:plaza|square|townhall|library|university|hospital|marketplace|cinema|arts_centre|stadium|edificio:church|edificio:cathedral)/;
function mrZona(x,z){let bn=null,bd=1e9,hn=null,hd=1e9;for(const l of MR.lugares){const dx=l.x-x,dz=l.z-z,d=dx*dx+dz*dz,t=l.t||'',tt=t.split(':')[0];
 if(t.endsWith(':place')&&MR_BARRIO.has(tt)){const pen=/^Matanzas/.test(l.n)?4:1;if(d*pen<bd){bd=d*pen;bn=l.n}}else if(d<hd&&(MR_HITO.test(t)||MR_HITO.test(t.split(':').reverse().join(':')))){hd=d;hn=l.n}}
 if(hn&&hd<45*45)return hn.toUpperCase().slice(0,30);if(x*x+z*z<750*750&&z<700&&(!bn||bd>500*500))return'CENTRO HISTÓRICO';if(bn&&bd<1600*1600)return bn.toUpperCase().slice(0,30);return'CAMPO DE MATANZAS'}
{const f=zoneAt;zoneAt=function(x,z){return mrActivo()?mrZona(x,z):f(x,z)}}
/* ---------- menú: vuelo lento sobre el centro real de Matanzas (antes se veía la ciudad vieja de rascacielos) ---------- */
{const f=menuCam;menuCam=function(dt){if(!MR.ok)return f(dt);
 if(!MR.menuOK){MR.menuOK=1;try{if(!G.open||(G.world||0)!==0){setMode('open');if((G.world||0)!==0)enterWorld(0,true);for(const c of chunks.values())disposeChunk(c);chunks.clear()}}catch(e){LOGE(e)}}
 if(!mrActivo())return f(dt);const t=TIME*.03,cx=190,cz=150,r=240;/* Medida 2: en el menú se construyen primero las 4 teselas que rodean la aparición (0,0), así «Jugar» no espera */if(!mrSalidaLista()){P.x=0;P.z=-.2}else{P.x=cx;P.z=cz}mrBombear(GFX&&GFX.lo?5:8);
 cam.x=cx+Math.cos(t)*r;cam.z=cz+Math.sin(t)*r;cam.y=Math.max(terrenoY(cam.x,cam.z),0)+70;cam.yaw=Math.atan2(-(cx-cam.x),-(cz-cam.z));cam.pitch=-.3;cam.fov=lerp(cam.fov,65*PI/180,.05);try{updParticles(dt)}catch(e){}}}
/* ---------- mapa: planos reales (municipio a 16 m/px y centro a 2 m/px) con barrios, lugares, misión y jugador ---------- */
const MR_MAPAS={mun:{src:MR_BASE+'mapa-municipio.webp',x0:null,z0:null,k:16},cen:{src:MR_BASE+'mapa-centro.webp',x0:-1600,z0:-1500,k:2}};
function mrMapa(){if(G.state!=='play'||typing||document.getElementById('mapo'))return;const lim=MR.ind.limites;MR_MAPAS.mun.x0=lim[0];MR_MAPAS.mun.z0=lim[1];
 const el=document.createElement('div');el.id='mapo';el.style.cssText='position:fixed;inset:0;z-index:75;background:#070b14f0;color:#fff;font:600 12px sans-serif;touch-action:none';
 const W=innerWidth,H=innerHeight;el.innerHTML='<canvas width="'+W+'" height="'+H+'" style="position:absolute;inset:0"></canvas><div style="position:absolute;left:12px;top:10px;letter-spacing:.18em;color:#ffb35a">MAPA DE MATANZAS</div>'+
  '<div style="position:absolute;right:12px;top:8px;display:flex;gap:8px"><button data-z="cen" style="font:700 12px sans-serif;padding:8px 12px;border-radius:6px;border:1px solid #ffb35a;background:#1b2130;color:#fff">CIUDAD</button><button data-z="mun" style="font:700 12px sans-serif;padding:8px 12px;border-radius:6px;border:1px solid #ffb35a;background:#1b2130;color:#fff">MUNICIPIO</button><button data-z="x" style="font:700 12px sans-serif;padding:8px 12px;border-radius:6px;border:1px solid #888;background:#1b2130;color:#fff">CERRAR</button></div>'+
  '<div style="position:absolute;left:12px;bottom:8px;opacity:.75;font-weight:400">Arrastra para mover · © colaboradores de OpenStreetMap</div>';
 document.body.appendChild(el);G.paused=true;typing=true;document.body.classList.add('uiopen');const cv=el.querySelector('canvas'),x=cv.getContext('2d');
 let nivel=Math.abs(P.x)<1500&&Math.abs(P.z)<1500?'cen':'mun',cx=P.x,cz=P.z,esc=1;const imgs={};
 const dib=()=>{const M=MR_MAPAS[nivel],im=imgs[nivel];x.fillStyle='#76a8c4';x.fillRect(0,0,W,H);const mpp=nivel==='cen'?2.2:20;/* metros por píxel de pantalla */
  const sx=wx=>W/2+(wx-cx)/mpp,sz=wz=>H/2+(wz-cz)/mpp;
  if(im&&im.complete&&im.naturalWidth){x.imageSmoothingEnabled=true;x.drawImage(im,sx(M.x0),sz(M.z0),im.naturalWidth*M.k/mpp,im.naturalHeight*M.k/mpp)}else{x.fillStyle='#fff';x.fillText('Cargando plano…',W/2-40,H/2)}
  x.textAlign='center';x.lineJoin='round';
  for(const l of MR.lugares){const t=l.t||'',tt=t.split(':')[0],barrio=t.endsWith(':place')&&MR_BARRIO.has(tt),hito=MR_HITO.test(t);if(nivel==='mun'?!barrio:!(barrio||hito))continue;
   const X=sx(l.x),Z=sz(l.z);if(X<-50||X>W+50||Z<-20||Z>H+20)continue;x.font=barrio?'700 13px sans-serif':'600 11px sans-serif';x.strokeStyle='#ffffffd0';x.lineWidth=3;x.fillStyle=barrio?'#2a2420':'#7a2f18';
   if(!barrio){x.beginPath();x.arc(X,Z,3,0,7);x.fill()}x.strokeText(l.n,X,Z-(barrio?0:6));x.fillText(l.n,X,Z-(barrio?0:6))}
  const mt=(typeof missionTarget==='function')?missionTarget():null;if(mt){x.fillStyle='#e8402a';x.beginPath();x.arc(sx(mt.x),sz(mt.z),7,0,7);x.fill()}
  x.save();x.translate(sx(P.x),sz(P.z));x.rotate(-P.yaw);x.fillStyle='#19c46a';x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(0,-11);x.lineTo(-7,7);x.lineTo(7,7);x.closePath();x.fill();x.stroke();x.restore()};
 for(const k in MR_MAPAS){const im=new Image();im.onload=dib;im.src=MR_MAPAS[k].src;imgs[k]=im}
 const close=()=>{el.remove();G.paused=false;typing=false;document.body.classList.remove('uiopen');try{requestLock()}catch(e){}};
 el.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>{e.stopPropagation();const z=b.dataset.z;if(z==='x')return close();nivel=z;if(z==='cen'){cx=Math.abs(P.x)<1500?P.x:200;cz=Math.abs(P.z)<1500?P.z:100}dib()}));
 let arr=null;cv.addEventListener('pointerdown',e=>{arr=[e.clientX,e.clientY,cx,cz]});cv.addEventListener('pointermove',e=>{if(!arr)return;const mpp=nivel==='cen'?2.2:20;cx=arr[2]-(e.clientX-arr[0])*mpp;cz=arr[3]-(e.clientY-arr[1])*mpp;dib()});
 cv.addEventListener('pointerup',()=>{arr=null});addEventListener('keydown',function k(e){if(e.code==='KeyM'||e.code==='Escape'){removeEventListener('keydown',k);if(document.getElementById('mapo'))close()}});dib()}
{const f=openMapa;openMapa=function(){if(mrActivo()&&MR.ind)return mrMapa();return f()}}
/* sitio libre a la altura real del terreno (el original mira a y=0,5 absoluto: en Matanzas el suelo está a 10–30 m) */
{const f=freeSpot;freeSpot=function(x,z,r){if(!mrActivo())return f(x,z,r);const y=terrenoY(x,z),o={x,z,y};if(pushOut(o,r,y))return false;const ci=Math.round(x/BLK),cj=Math.round(z/BLK);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=chunks.get((ci+a)+','+(cj+b));if(c)for(const q of c.boxes)if(x>q.x0-r&&x<q.x1+r&&z>q.z0-r&&z<q.z1+r&&y+.5<q.h&&y+.5>(q.base||0)-1&&(!q.poly||mrDentro(q.poly,x,z)))return false}return true}}

/* ---------- apagones por circuitos ----------
   De noche cada circuito (celdas de ~450 m) tiene corriente o no según su turno.
   Apagones de 20 h: cada circuito tiene 4 h de corriente al día. Los circuitos con hospital (datos reales de OSM) no se apagan nunca. */
function mrNoche(){return(G.day===undefined?1:G.day)<.3}
function mrCircuito(x,z){const cx=Math.floor(x/450),cz=Math.floor(z/450),k=cx+','+cz;
 if(!MR.priv){MR.priv=new Set();for(const l of MR.lugares||[])if(/hospital/i.test((l.t||'')+' '+(l.n||''))&&!/farmacia|estomatol/i.test(l.n||''))MR.priv.add(Math.floor(l.x/450)+','+Math.floor(l.z/450))}
 if(MR.priv.has(k))return true;/* 20 h de apagón y 4 de corriente, con el turno desfasado por circuito */const h=((G.time||0)/DAYLEN*24+mrHash(cx*31,cz*17,3)*24)%24;return h<4}

/* ---------- escenas de la calle: dominó, gente sentada en la puerta, cola de pizzería, bronca, policía pidiendo el carné ---------- */
MR.esc=[];
function mrEscMesa(tipo){const G=new GB();if(tipo==='domino'){putGB(G,mrDomino(),0,0,0,0,1)}
 else if(tipo==='cola'){/* timbiriche de pizzas: mostrador con toldo a rayas */box(G,-1.3,0,-.5,1.3,1.05,.5,0xe8e0cc);box(G,-1.35,1.05,-.55,1.35,1.1,.55,0x8a5a3a);
  for(let i=0;i<6;i++)box(G,-1.5+i*.5,2.3,-1.,-1.25+i*.5,2.36,.8,i%2?0xf2f0ea:0xc0302a);box(G,-1.3,0,.45,-1.22,2.3,.5,0x555555);box(G,1.22,0,.45,1.3,2.3,.5,0x555555);
  box(G,-.4,1.1,-.2,-.05,1.14,.15,0xd9a441);box(G,.1,1.1,-.25,.45,1.14,.1,0xd9a441);box(G,-1.2,1.35,-.58,1.2,1.75,-.55,0xf4efe0);box(G,-1.,1.45,-.6,-.4,1.65,-.58,0xc0302a)}
 else if(tipo==='portal'){for(let i=0;i<3;i++)putGB(G,mrSillon(),i*1.1-1.1,0,0,Math.PI,1)}
 return G.i.length?G.mesh():null}
function mrCivEsc(x,z,yaw,anim,o){const id=CIVS[(rnd()*CIVS.length)|0],e=spawnCiv(id,x,z,{});if(!e)return null;e.y=terrenoY(x,z);e.yaw=yaw;e.anim=anim;e.esc=o.esc;e.keep=false;
 if(o.poli){e.poli=true;e.name='Agente '+['Pérez','Rodríguez','González','Fernández','Hernández'][(rnd()*5)|0];e.job='policía'}return e}
function mrNuevaEscena(){const s=mrMuestraCerca(45,120);if(!s)return;const[x0,z0,tx,tz,w]=s,lado=rnd()<.5?1:-1,nx=-tz*lado,nz=tx*lado,b=w/2+1.2,x=x0+nx*b,z=z0+nz*b,y=terrenoY(x,z);
 if(!freeSpot(x,z,1))return;const noche=mrNoche(),osc=noche&&!mrCircuito(x,z),r=rnd();
 const tipo=noche?(osc?(r<.5?'portal':r<.85?'domino':'policia'):(r<.4?'domino':r<.7?'portal':'policia')):(r<.28?'cola':r<.5?'domino':r<.68?'policia':r<.82?'bronca':'portal');
 const E={tipo,x,z,y,yaw:Math.atan2(tx,tz),ents:[],mesa:mrEscMesa(tipo)},cara=(ax,az,bx,bz)=>Math.atan2(-(bx-ax),-(bz-az));
 const pon=(dx,dz,yaw,anim,o)=>{const e=mrCivEsc(x+dx,z+dz,yaw,anim,Object.assign({esc:E},o||{}));if(e)E.ents.push(e);return e};
 if(tipo==='domino'){for(const[a,b2]of[[-.75,0],[.75,0],[0,-.75],[0,.75]]){const rx=a*Math.cos(E.yaw)+b2*Math.sin(E.yaw),rz=-a*Math.sin(E.yaw)+b2*Math.cos(E.yaw);pon(rx,rz,cara(x+rx,z+rz,x,z),'sit')}for(let i=0;i<2;i++)pon((rnd()-.5)*3,(rnd()-.5)*3,rnd()*6.28,'talk')}
 else if(tipo==='portal'){for(let i=0;i<3;i++){const t=i*1.1-1.1;pon(tx*t,tz*t,cara(0,0,-nx,-nz),'sit')}}
 else if(tipo==='cola'){const n=6+((rnd()*5)|0);for(let i=0;i<n;i++){const d=1.6+i*.75+rnd()*.15;pon(tx*d+nx*(rnd()-.5)*.3,tz*d+nz*(rnd()-.5)*.3,cara(tx,tz,0,0),rnd()<.5?'talk':'idle')}pon(-nx*.6,-nz*.6,cara(-nx,-nz,0,0)+Math.PI,'idle')}
 else if(tipo==='bronca'){const a=pon(.6*tx,.6*tz,cara(tx,tz,-tx,-tz),'attack'),b2=pon(-.6*tx,-.6*tz,cara(-tx,-tz,tx,tz),'attack');for(let i=0;i<5;i++){const an=rnd()*6.28,d=2.2+rnd()*1.2;pon(Math.cos(an)*d,Math.sin(an)*d,cara(Math.cos(an)*d,Math.sin(an)*d,0,0),rnd()<.6?'talk':'idle')}}
 else if(tipo==='policia'){const c=pon(0,0,cara(0,0,tx,tz),'talk');pon(tx*1.1,tz*1.1,cara(tx,tz,0,0),'talk',{poli:true});pon(tx*1.2+nx*.9,tz*1.2+nz*.9,cara(tx+nx,tz+nz,0,0),'idle',{poli:true})}
 MR.esc.push(E)}
function mrEscenas(dt){if(!mrActivo())return;MR.escT=(MR.escT||0)-dt;
 for(let i=MR.esc.length-1;i>=0;i--){const E=MR.esc[i];E.ents=E.ents.filter(e=>ents.includes(e)&&!e.dead);if(!E.ents.length||Math.hypot(E.x-P.x,E.z-P.z)>200){for(const e of E.ents)if(ents.includes(e))removeEnt(e);MR.esc.splice(i,1)}}
 if(MR.escT<=0){MR.escT=6;if(MR.esc.length<(GFX&&GFX.lo?2:4))try{mrNuevaEscena()}catch(e){LOGE(e)}}}
/* los de una escena se quedan en su sitio con su animación, salvo que los asusten o los ataquen */
{const f=updCivil;updCivil=function(e,dt){if(e.esc&&e.fleeT>0){e.esc=null;e.anim=null}if(e.esc){if(e.lhp!==undefined&&e.hp<e.lhp-.5){e.esc=null;e.anim=null;return f(e,dt)}e.lhp=e.hp;e.mv=0;e.y=terrenoY(e.x,e.z);
  if(e.anim==='attack'){e.atkT=(Math.sin(e.t*3+e.x)>.2)?.4:0}return}return f(e,dt)}}
{const f=updOpen;updOpen=function(dt){f(dt);try{mrEscenas(dt)}catch(e){LOGE(e)}}}
{const f=drawObjs;drawObjs=function(nc){if(mrActivo()&&!nc)for(const E of MR.esc)if(E.mesa&&Math.hypot(E.x-cam.x,E.z-cam.z)<MR.RDET){const c=Math.cos(E.yaw),sn=Math.sin(E.yaw);
  const M=new Float32Array([c,0,-sn,0,0,1,0,0,sn,0,c,0,E.x,E.y,E.z,1]);gl.uniformMatrix4fv(U.uM,false,M);setU(0,0,1,1,1,1,0);E.mesa.draw()}return f.apply(this,arguments)}}
