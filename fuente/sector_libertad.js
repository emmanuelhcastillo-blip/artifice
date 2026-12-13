/* ARTÍFICE · Sector «Parque de la Libertad» sobre el mundo real (OSM). Autor: Emmanuel H. Castillo.
   Datos: www/mundo/sectores/libertad.json (tools/osm/sector_libertad.py, OpenStreetMap ODbL).
   Qué es dato y qué es interpretación (ver docs/sectores/libertad/ATLAS.md):
   · DATO OSM: posición de los 70 bancos, las 35 farolas, los 32 árboles, Martí (5,5 m), la Libertad 2,9 m al sur de Martí,
     Leda y el cisne (2 m), la verja conmemorativa alrededor del monumento, las escalinatas norte y sur del monumento,
     la plataforma de Leda con 6 escalones en cada uno de sus 4 lados y su muro de piedra, y los 6 canteros.
   · FUENTE ESCRITA: Martí de bronce, la Libertad con los brazos en alto y cadenas rotas (EcuRed, Lonely Planet), obra de Buemi, 1909.
   · INTERPRETACIÓN (sin foto actual verificada): forma exacta del pedestal, modelo de banco y de farola, color de la piedra.
   Reutiliza los modelos de mtz_libertad.js (Martí, Libertad, Leda, farola de parque) y el banco de matanzas.js. */
function slDatos(){return MR.sectores&&MR.sectores.libertad}
/* el sector ocupa estas teselas; fuera de ellas no se toca nada */
const SL_X0=-140,SL_X1=-36,SL_Z0=-12,SL_Z1=80;
/* ¿este parque es el de la Libertad? Entonces no se siembran árboles al azar: van los 32 reales de OSM */
function slSinSiembra(r){if(!slDatos())return false;let x=0,z=0;const n=r.length/2;for(let k=0;k<r.length;k+=2){x+=r[k];z+=r[k+1]}x/=n*10;z/=n*10;return x>SL_X0&&x<SL_X1&&z>SL_Z0&&z<SL_Z1}
function slEnTesela(T,x,z){const S=MR.TES;return Math.floor(x/S)===T.kx&&Math.floor(z/S)===T.kz}
/* el punto más cercano del borde de cualquier cantero o del contorno de la plaza (para orientar los bancos) */
function slBordeCercano(D,x,z){let bd=1e9,bx=x,bz=z;for(const R of[D.plaza.borde,...D.plaza.canteros]){for(let i=0,j=R.length-1;i<R.length;j=i++){const a=R[j],b=R[i],ex=b[0]-a[0],ez=b[1]-a[1],l2=ex*ex+ez*ez||1e-9;
 let t=((x-a[0])*ex+(z-a[1])*ez)/l2;t=t<0?0:t>1?1:t;const qx=a[0]+ex*t,qz=a[1]+ez*t,d=(x-qx)**2+(z-qz)**2;if(d<bd){bd=d;bx=qx;bz=qz}}}return[bx,bz,Math.sqrt(bd)]}
/* caja girada como polígono de colisión */
function slCaja(cajas,x,z,yaw,hx,hz,y,h,piso){const c=Math.cos(yaw),s=Math.sin(yaw),poly=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(const[a,b]of[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]]){const px=x+a*c+b*s,pz=z-a*s+b*c;poly.push(px,pz);x0=Math.min(x0,px);x1=Math.max(x1,px);z0=Math.min(z0,pz);z1=Math.max(z1,pz)}
 cajas.push({x0,x1,z0,z1,h:y+h,base:y-.2,poly,mr:1,piso:piso?1:0})}
function slCirculo(cx,cz,r,n){const p=[];for(let k=0;k<n;k++){const a=k/n*6.2832;p.push(cx+Math.cos(a)*r,cz+Math.sin(a)*r)}return p}
/* ---- monumento a Martí con la Libertad (local: Martí en el origen, la Libertad hacia +z = sur) ---- */
const SL_MON={rPlat:5.6,hPlat:.55};
function slMonumento(dz){return scu('slMon'+dz.toFixed(2),G=>{const B=(x0,y0,z0,x1,y1,z1,c,o)=>mtzB(G,x0,y0,z0,x1,y1,z1,c,o),h0=SL_MON.hPlat,r=SL_MON.rPlat;
 /* plataforma circular con bordillo y anillo de losa (dentro de la verja de OSM, radio 5,65–6,17 m) */
 latheG(G,[[r+.15,0],[r+.15,h0-.04],[r,h0],[0,h0]],MTZL.pav,28);latheG(G,[[r-.05,h0+.005],[r-.6,h0+.005]],MTZL.ter,28);latheG(G,[[3.4,h0+.005],[3.0,h0+.005]],MTZL.ter,24);
 /* pedestal escalonado (forma interpretada) */
 const y=h0;latheG(G,[[2.6,y],[2.6,y+.16],[2.2,y+.16],[2.2,y+.32],[0,y+.32]],MTZL.gr,8);
 B(-1.55,y+.32,-1.55,1.55,y+.69,1.55,MTZL.grO);B(-1.32,y+.69,-1.32,1.32,y+.94,1.32,MTZL.gr);B(-1.05,y+.94,-1.05,1.05,y+3.34,1.05,MTZL.mar);
 for(const a of[-1,1])for(const b of[-1,1])B(a*1.05-.16,y+.94,b*1.05-.16,a*1.05+.16,y+3.34,b*1.05+.16,MTZL.gr);
 for(const[ax,az]of[[0,1],[0,-1],[1,0],[-1,0]]){const pts=[];for(let k=0;k<=9;k++){const t=k/9*6.283;pts.push([ax*1.1+(az?Math.cos(t)*.42:0),y+2.14+Math.sin(t)*.42,az*1.1+(ax?Math.cos(t)*.42:0)])}tubeG(G,pts,.06,MTZL.bro,5)}
 B(-1.32,y+3.34,-1.32,1.32,y+3.59,1.32,MTZL.gr);B(-1.2,y+3.59,-1.2,1.2,y+3.74,1.2,MTZL.gr);B(-.8,y+3.74,-.8,.8,y+5.14,.8,MTZL.mar);
 B(-1.05,y+5.14,-1.05,1.05,y+5.39,1.05,MTZL.gr);B(-.66,y+5.39,-.66,.66,y+5.69,.66,MTZL.grO);
 putGB(G,mtzLMarti(),0,y+5.69,0,0,1.32);
 /* la Libertad, más baja y adelantada al sur (OSM: 2,86 m al sur de Martí) */
 B(-1.15,y+.32,1.55,1.15,y+.79,dz+.75,MTZL.gr);B(-1.25,y+.79,1.45,1.25,y+.89,dz+.85,MTZL.grO);ellG(G,0,y+.94,dz,.95,.32,.7,0xd6d0c2,9,4,.35,11);
 putGB(G,mtzLLibertad(),0,y+1.04,dz,0,1.05);
 /* verja baja de hierro en el borde (OSM barrier=fence, historic=memorial) con aberturas al norte y al sur */
 const H=MTZ.hierro,rv=r+.05;for(let k=0;k<40;k++){const a0=k/40*6.2832,a1=(k+1)/40*6.2832,am=(a0+a1)/2;if(Math.abs(Math.sin(am))>.97)continue;
  const p0=[Math.cos(a0)*rv,Math.sin(a0)*rv],p1=[Math.cos(a1)*rv,Math.sin(a1)*rv];
  B(p0[0]-.035,h0,p0[1]-.035,p0[0]+.035,h0+.62,p0[1]+.035,H);for(const yy of[h0+.3,h0+.58])tubeG(G,[[p0[0],yy,p0[1]],[p1[0],yy,p1[1]]],.025,H,4)}})}
/* ---- escalinata recta: n peldaños de alto total h, de (x,z) hacia la dirección (dx,dz), ancho w ---- */
function slEscalinata(G,cajas,x,z,dx,dz,largo,w,h,n,y0){const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const yaw=Math.atan2(dx,dz),t=largo/n,c=Math.cos(yaw),s=Math.sin(yaw);
 for(let k=0;k<n;k++){const zc=(k+.5)*t,hh=h*(k+1)/n,px=x+dx*zc,pz=z+dz*zc;
  const pts=[[-w/2,-t/2],[w/2,-t/2],[w/2,t/2],[-w/2,t/2]].map(([a,b])=>[px+a*c+b*s,pz-a*s+b*c]);
  const yt=y0+hh,yb=y0-.15,col=mrCol(k%2?0xe8e2d4:0xdcd5c6),top=mrCol(0xf0ece2);
  mrQuad(G,pts.map(p=>[p[0],yt,p[1]]),[0,1,0],top,[0,0]);
  /* contrahuella hacia el lado bajo */
  const a=pts[0],b=pts[1];mrQuad(G,[[a[0],yb,a[1]],[b[0],yb,b[1]],[b[0],yt,b[1]],[a[0],yt,a[1]]].reverse(),[-dx,0,-dz],col,[0,0]);
  for(const[p,q,nx,nz]of[[pts[1],pts[2],c,-s],[pts[3],pts[0],-c,s]])mrQuad(G,[[p[0],yb,p[1]],[q[0],yb,q[1]],[q[0],yt,q[1]],[p[0],yt,p[1]]].reverse(),[nx,0,nz],mrCol(0xcfc6b4),[0,0]);
  slCaja(cajas,px,pz,yaw,w/2,t/2,y0,hh,1)}}
/* ---- plataforma de «Leda y el cisne» (OSM: muro de piedra hasta r≈5,4 m, 6 escalones en cada lado hasta r≈6,9 m) ---- */
const SL_LEDA={r:5.38,h:.9,rEsc:6.9,ancho:2.2};
function slLedaPlataforma(){return scu('slLedaPlat',G=>{const{r,h}=SL_LEDA;
 latheG(G,[[r,-.2],[r,h-.08],[r-.12,h],[0,h]],0xcfc6b4,32);latheG(G,[[r-.15,h+.005],[r-.55,h+.005]],MTZL.ter,32);
 /* aparejo de piedra del muro: hiladas más oscuras */
 for(const yy of[.25,.55])latheG(G,[[r+.012,yy],[r+.012,yy+.03]],0xa89f8e,32)})}
/* farola de parque de tres globos (modelo aprox., misma silueta que mtzLFarolParque): fuste, brazos y globos en el detalle; los globos se repiten en la capa de luz para el brillo nocturno */
function slFarol(){return mrPropGB('slFarol',G=>{const H=MTZ.hierro;latheG(G,[[.26,0],[.26,.22],[.16,.34],[.1,.9],[.075,3.42],[.11,3.5],[0,3.56]],H,6);
 for(const s of[-1,1])tubeG(G,[[0,3.3,0],[s*.45,3.25,0],[s*.6,3.62,0]],.035,H,4)})}
function slFarolGlobos(){return mrPropGB('slGlobos',G=>{for(const[x,y0,y1,rr]of[[-.6,3.64,4.13,.19],[.6,3.64,4.13,.19],[0,3.56,4.28,.23]])latheG(G,[[0,y0],[rr*.7,y0+.06],[rr,(y0+y1)/2-.04],[rr*.85,y1-.12],[rr*.45,y1-.02],[0,y1]],0xfff1c8,12,x,0)})}
/* ---- construcción dentro de mrConstruir (teselas -1_0 y -1_-1) ---- */
function slConstruir(T,WG,DG,LG,cajas,PG){const D=slDatos();const MG=WG,u0=MG.u.length;/* monumentos y escalinatas: sin coordenadas de ventana (con ellas, de noche partes de la plataforma de Leda se «encendían» como ventanas) */if(!D)return;const en=(x,z)=>slEnTesela(T,x,z);
 /* bancos: el respaldo hacia el cantero o el borde más cercano, el asiento hacia el paseo */
 for(const[x,z]of D.bancos){if(!en(x,z))continue;const[bx,bz]=slBordeCercano(D,x,z);let fx=x-bx,fz=z-bz;const l=Math.hypot(fx,fz)||1;fx/=l;fz/=l;
  const yaw=Math.atan2(-fx,-fz),y=mrAlt(x,z)+.08;putGB(DG,mtzBanco(),x,y,z,yaw,1);slCaja(cajas,x,z,yaw,.92,.3,y,.95,0)}
 /* farolas */
 for(const[x,z]of D.farolas){if(!en(x,z))continue;const y=SL_altura(D,x,z);putGB(DG,slFarol(),x,y,z,0,1);putGB(DG,slFarolGlobos(),x,y,z,0,1);putGB(LG,slFarolGlobos(),x,y,z,0,1);
  cajas.push({x0:x-.22,x1:x+.22,z0:z-.22,z1:z+.22,h:y+3.6,base:y-.2})}
 /* monumento */
 const mar=D.estatuas.find(e=>/Mart/.test(e.nombre)),lib=D.estatuas.find(e=>/Libertad/.test(e.nombre));
 if(mar&&en(mar.x,mar.z)){const y=mrAlt(mar.x,mar.z)+.06,dz=lib?Math.max(2,lib.z-mar.z):2.86;putGB(MG,slMonumento(dz),mar.x,y,mar.z,0,1);
  cajas.push({x0:mar.x-SL_MON.rPlat,x1:mar.x+SL_MON.rPlat,z0:mar.z-SL_MON.rPlat,z1:mar.z+SL_MON.rPlat,h:y+SL_MON.hPlat,base:y-.3,poly:slCirculo(mar.x,mar.z,SL_MON.rPlat,20),mr:1,piso:1});
  cajas.push({x0:mar.x-1.6,x1:mar.x+1.6,z0:mar.z-1.6,z1:mar.z+dz+.9,h:y+12,base:y,mr:1});
  /* escalinatas norte y sur (OSM highway=steps) hasta el borde de la plataforma */
  for(const e of D.escalones){const a=e.p[0],b=e.p[e.p.length-1];if(Math.hypot((a[0]+b[0])/2-mar.x,(a[1]+b[1])/2-mar.z)>14)continue;
   const far=Math.hypot(a[0]-mar.x,a[1]-mar.z)>Math.hypot(b[0]-mar.x,b[1]-mar.z)?a:b;let dx=mar.x-far[0],dz2=mar.z-far[1];const L=Math.hypot(dx,dz2);dx/=L;dz2/=L;
   const largo=Math.max(1,L-SL_MON.rPlat-.1),ys=mrAlt(far[0],far[1])+.04,ht=y+SL_MON.hPlat-ys;if(ht>.05)slEscalinata(MG,cajas,far[0],far[1],dx,dz2,largo,3,ht,Math.max(2,Math.round(ht/.15)),ys)}}
 /* Leda y el cisne sobre su plataforma */
 const le=D.estatuas.find(e=>/Leda/.test(e.nombre));
 if(le&&en(le.x,le.z)){const y=mrAlt(le.x,le.z)+.04,{r,h,rEsc,ancho}=SL_LEDA;putGB(MG,slLedaPlataforma(),le.x,y,le.z,0,1);putGB(MG,mtzLLeda(),le.x,y+h,le.z,-Math.PI/2,.8);
  cajas.push({x0:le.x-r,x1:le.x+r,z0:le.z-r,z1:le.z+r,h:y+h,base:y-.3,poly:slCirculo(le.x,le.z,r,20),mr:1,piso:1});
  cajas.push({x0:le.x-1.7,x1:le.x+1.7,z0:le.z-1.7,z1:le.z+1.7,h:y+h+2.6,base:y+h-.1,poly:slCirculo(le.x,le.z,1.65,12),mr:1});
  for(const e of D.escalones){const a=e.p[0],b=e.p[e.p.length-1];if(Math.hypot((a[0]+b[0])/2-le.x,(a[1]+b[1])/2-le.z)>9)continue;
   let dx=(a[0]+b[0])/2-le.x,dz=(a[1]+b[1])/2-le.z;const L=Math.hypot(dx,dz);dx/=L;dz/=L;const x0=le.x+dx*rEsc,z0=le.z+dz*rEsc,ys=mrAlt(x0,z0)+.04;
   slEscalinata(MG,cajas,x0,z0,-dx,-dz,rEsc-r+.05,ancho,Math.max(.1,y+h-ys),e.n||6,ys)}}
 for(let i=u0;i<MG.u.length;i++)MG.u[i]=0}
/* las farolas dentro de la plataforma del monumento o de Leda se apoyan en ella */
function SL_altura(D,x,z){let y=mrAlt(x,z)+.06;const mar=D.estatuas.find(e=>/Mart/.test(e.nombre)),le=D.estatuas.find(e=>/Leda/.test(e.nombre));
 if(mar&&Math.hypot(x-mar.x,z-mar.z)<SL_MON.rPlat)y=mrAlt(mar.x,mar.z)+.06+SL_MON.hPlat;if(le&&Math.hypot(x-le.x,z-le.z)<SL_LEDA.r)y=mrAlt(le.x,le.z)+.04+SL_LEDA.h;return y}
/* suelo pisable: las cajas marcadas como piso respetan su polígono (un círculo no es su rectángulo) */
{const f=groundH;groundH=function(x,z,y,r){if(typeof mrActivo!=='function'||!mrActivo())return f(x,z,y,r);let g=terrenoY(x,z);const t=y+.6,e=r*.6;
 for(const b of dyn)if(x>b.x0-e&&x<b.x1+e&&z>b.z0-e&&z<b.z1+e&&b.h<=t&&b.h>g)g=b.h;
 const ci=Math.round(x/BLK),cj=Math.round(z/BLK);for(let a=-1;a<=1;a++)for(let q=-1;q<=1;q++){const c=chunks.get((ci+a)+','+(cj+q));if(!c)continue;
  for(const b of c.boxes)if(x>b.x0-e&&x<b.x1+e&&z>b.z0-e&&z<b.z1+e&&b.h<=t&&b.h>g&&(!b.poly||!b.piso||mrDentro(b.poly,x,z)))g=b.h}return g}}
/* ================= FACHADAS POR FICHA (frentes del parque) =================
   Solo la cara que mira al parque lleva la ficha; las demás caras usan la fachada genérica.
   Cada ficha dice de dónde sale cada dato. «interp.» = interpretación sin foto que lo confirme. */
const SL_CENTRO=[-88,33];
function slAlParque(w){const[ax,az,bx,bz,nx,nz,l]=w,mx=(ax+bx)/2,mz=(az+bz)/2,dx=SL_CENTRO[0]-mx,dz=SL_CENTRO[1]-mz,d=Math.hypot(dx,dz);return l>=6&&d<75&&(dx*nx+dz*nz)/d>.55}
/* lienzo de una pared: u a lo largo (0..l), y desde la base, o hacia fuera */
function slLienzo(G,w,base){const[ax,az,bx,bz,nx,nz,l]=w,tx=(bx-ax)/l,tz=(bz-az)/l;
 const P=(u,y,o)=>[ax+tx*u+nx*o,base+y,az+tz*u+nz*o],U=[0,0];
 const cara=(u0,u1,y0,y1,o,col,nrm,uv)=>mrQuad(G,[P(u0,y0,o),P(u1,y0,o),P(u1,y1,o),P(u0,y1,o)],nrm||[nx,0,nz],mrCol(col),uv||U);
 const caja=(u0,u1,y0,y1,o0,o1,col)=>{const c=col;cara(u0,u1,y0,y1,o1,c);
  mrQuad(G,[P(u0,y1,o0),P(u1,y1,o0),P(u1,y1,o1),P(u0,y1,o1)],[0,1,0],mrCol(c),U);mrQuad(G,[P(u0,y0,o0),P(u1,y0,o0),P(u1,y0,o1),P(u0,y0,o1)],[0,-1,0],mrCol(c,.7),U);
  mrQuad(G,[P(u0,y0,o0),P(u0,y0,o1),P(u0,y1,o1),P(u0,y1,o0)],[-tx,0,-tz],mrCol(c,.85),U);mrQuad(G,[P(u1,y0,o0),P(u1,y0,o1),P(u1,y1,o1),P(u1,y1,o0)],[tx,0,tz],mrCol(c,.85),U)};
 /* medio punto: abanico en la cara (centro uc,yc; radio r) */
 const arco=(uc,yc,r,o,col)=>{const c=mrCol(col),k0=G.p.length/3;mrV(G,...P(uc,yc,o),[nx,0,nz],c,U);for(let k=0;k<=10;k++){const a=k/10*Math.PI;mrV(G,...P(uc+Math.cos(a)*r,yc+Math.sin(a)*r,o),[nx,0,nz],c,U)}
  for(let k=0;k<10;k++){const i0=k0,i1=k0+1+k,i2=k0+2+k;const A=G.p.slice(i0*3,i0*3+3),B=G.p.slice(i1*3,i1*3+3),C=G.p.slice(i2*3,i2*3+3);
   const cx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),cz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(cx*nx+cz*nz>=0)G.i.push(i0,i1,i2);else G.i.push(i0,i2,i1)}};
 /* vano arqueado: marco claro, hueco oscuro, montante en abanico */
 const vanoArco=(uc,ancho,y0,y1,o,marco,fondo,abanico)=>{const r=ancho/2;cara(uc-r-.15,uc+r+.15,y0-.1,y1,o,marco);arco(uc,y1,r+.15,o,marco);cara(uc-r,uc+r,y0,y1,o+.04,fondo);arco(uc,y1,r,o+.04,abanico||fondo);
  for(let k=1;k<5;k++){const a=k/5*Math.PI;cara(uc+Math.cos(a)*r*.15-.015,uc+Math.cos(a)*r*.95+.015,y1+Math.sin(a)*r*.15,y1+Math.sin(a)*r*.95,o+.07,marco)}};
 /* madera=true: hoja de puerta o persiana con el material de madera (como las puertas genéricas) */
 const vanoRecto=(uc,ancho,y0,y1,o,marco,fondo,madera)=>{cara(uc-ancho/2-.15,uc+ancho/2+.15,y0-.12,y1+.12,o,marco);cara(uc-ancho/2,uc+ancho/2,y0,y1,o+.04,fondo,null,madera?mrUV(MRM.madera,.9,.75):null);if(madera)cara(uc-.025,uc+.025,y0,y1,o+.05,0x1e2a2a)};
 /* balcón: losa, barrotes y pasamanos de hierro */
 const balcon=(u0,u1,y,fondo,hierro)=>{caja(u0,u1,y-.16,y,0,fondo,0xd8d2c4);const H=hierro||0x2a2c30;caja(u0,u1,y+.95,y+1.0,fondo-.05,fondo,H);
  for(let u=u0+.05;u<u1;u+=.22)caja(u,u+.03,y,y+.95,fondo-.05,fondo-.02,H);for(const uu of[u0,u1-.03])for(let o=.05;o<fondo;o+=.22)caja(uu,uu+.03,y,y+.95,o,o+.03,H)};
 const balaustrada=(u0,u1,y,o,col)=>{caja(u0,u1,y,y+.1,0,o,col);caja(u0,u1,y+.75,y+.85,0,o,col);for(let u=u0+.12;u<u1-.1;u+=.26)caja(u,u+.12,y+.1,y+.75,o*.25,o*.8,col)};
 return{l,P,cara,caja,arco,vanoArco,vanoRecto,balcon,balaustrada}}
/* reparto de n ejes iguales a lo largo de la pared */
const slEjes=(l,n,m)=>{m=m||0;const a=(l-2*m)/n;return Array.from({length:n},(_,i)=>m+(i+.5)*a)};
const SL_FICHAS={
 /* Biblioteca Gener y del Monte (antiguo Casino Español). Fotos N02 y c50 (Wikimedia Commons «Casino Español, Matanzas Cuba»):
    2 plantas de piedra gris; abajo 5 vanos de medio punto con antepecho de balaustres (el de un extremo es puerta) entre pilastras;
    arriba 5 vanos (3 de medio punto en el centro y 2 rectos con persiana clara en los extremos) y balcón corrido de hierro;
    cornisa y remate central curvo con escudo. Alturas: interp. a partir de la foto (planta baja ≈5,2 m, alta ≈4,8 m). */
 'Gener y del Monte':{h:11,col:0xb9b6ad,fachada(G,w,base){const L=slLienzo(G,w,base),l=L.l,gris=0xb9b6ad,claro=0xd6d2c6,os=0x2b2a28,cr=0xe8e2d0;
  L.caja(0,l,0,.35,0,.2,0x9c988e);const ab=slEjes(l,5,.8),sep=(l-1.6)/5;
  for(let i=0;i<=5;i++){const u=.8+i*sep;L.caja(u-.3,u+.3,.35,5.2,0,.25,claro)}
  ab.forEach((u,i)=>{const puerta=i===4;L.vanoArco(u,Math.min(2,sep*.62),puerta?.35:1.0,3.7,.02,cr,os,0x6a6a60);if(!puerta)L.balaustrada(u-sep*.36,u+sep*.36,.35,.35,cr)});
  L.caja(0,l,5.2,5.6,0,.45,claro);L.balcon(.4,l-.4,5.6,.9);
  slEjes(l,5,.8).forEach((u,i)=>{if(i===0||i===4){L.vanoRecto(u,1.3,6.1,8.9,.02,cr,0x9b9a62,1)}else L.vanoArco(u,1.4,6.1,8.6,.02,cr,os,0xd8d4c0)});
  for(let i=0;i<=5;i++){const u=.8+i*sep;L.caja(u-.22,u+.22,5.6,10.3,0,.2,claro)}
  L.caja(0,l,10.3,10.8,0,.5,claro);L.balaustrada(.2,l-.2,10.8,.3,cr);
  /* remate central curvo con escudo (forma interp.) */
  const c=l/2;L.caja(c-3,c+3,10.8,12.0,0,.3,claro);L.arco(c,12.0,3,.31,claro);L.caja(c-.6,c+.6,12.2,13.6,.31,.55,0xe8e4da)}},
 /* Museo Farmacéutico (botica Triolet, 1882). Foto c51 (Flickr/Commons, 2011): planta baja de piedra gris almohadillada con una puerta recta
    y 4 vanos de medio punto con rejas y lucetas en abanico; planta alta crema y amarilla con pilastras blancas, 4 vanos con montante y balcón corrido.
    Altura en OSM 4,6 m (no fiable): la foto muestra 2 plantas, ≈11 m (interp.). */
 'Museo Farmacéutico':{h:11,col:0xe6cf86,fachada(G,w,base){const L=slLienzo(G,w,base),l=L.l,piedra=0xa9a49a,bl=0xf2efe6,os=0x2b2a28,reja=0xe9e3c8;
  L.caja(0,l,0,5.0,0,.12,piedra);for(let y=.8;y<5;y+=.8)L.caja(0,l,y-.04,y,.12,.15,0x8f8a80);
  const ej=slEjes(l,5,.6);ej.forEach((u,i)=>{if(i===0)L.vanoRecto(u,1.3,.1,3.4,.13,0xbab5aa,0x3a3328);else{/* hueco oscuro tras una reja clara en cuadrícula (c51) */L.vanoArco(u,1.7,.1,3.3,.13,0xd8d2c4,0x2e2a24,0x2e2a24);for(let k=1;k<5;k++)L.cara(u-.85,u+.85,.1+k*.62,.16+k*.62,.2,reja);for(const d of[-.57,-.28,0,.28,.57])L.cara(u+d-.03,u+d+.03,.1,3.3,.2,reja)}});
  L.caja(0,l,5.0,5.35,0,.35,bl);L.balcon(.4,l-.4,5.35,.75);
  slEjes(l,4,1.2).forEach(u=>L.vanoArco(u,1.25,5.9,8.6,.02,bl,os,0xd9e0e0));
  for(const u of[.3,...slEjes(l,3,1.2+(l-2.4)/8).map(x=>x),l-.3])L.caja(u-.18,u+.18,5.35,9.9,0,.12,bl);
  L.caja(0,l,9.9,10.4,0,.4,bl);L.caja(0,l,10.4,11.0,0,.15,0xe6cf86)}},
 /* Palacio de Gobierno (1853, sede del Poder Popular). Fotos E02 y E03: revoque gris claro, zócalo rojo, 2 plantas altas,
    vanos rectos altos y balcones individuales de hierro sobre ménsulas arriba; cornisa. E02 muestra un gran portal de arco en la
    esquina; E03 un soportal interior amarillo con vigas de madera. NO confirmo que la galería de arcos dé al parque: no se modela. */
 'Palacio de Gobierno':{h:13,col:0xd9d6cc,fachada(G,w,base){const L=slLienzo(G,w,base),l=L.l,bl=0xeeeae0,os=0x2f2c28,mad=0x5a3b26;
  L.caja(0,l,0,.9,0,.08,0x9c3b2e);const n=Math.max(4,Math.round(l/4.2)),ej=slEjes(l,n,1);
  ej.forEach((u,i)=>{L.vanoRecto(u,1.5,.1,4.2,.09,bl,i%3===1?mad:os,i%3===1);L.vanoRecto(u,1.3,7.0,10.2,.02,bl,os);L.balcon(u-1.1,u+1.1,7.0,.8);for(const s of[-.8,.8])L.caja(u+s-.1,u+s+.1,6.45,6.85,0,.7,0xd8d2c4)});
  L.caja(0,l,6.2,6.45,0,.25,bl);L.caja(0,l,11.9,12.5,0,.55,bl);L.caja(0,l,12.5,13.2,0,.2,0xd9d6cc)}},
 /* Hotel Velazco (1902, ecléctico de elegancia sobria). Evidencia de la Fototeca (N04): crema con bandas, zócalo gris y
    puertas altas verde oscuro. Número de ejes y plantas: interp. (2 plantas). */
 'Hotel Velazco':{h:11.5,col:0xe6dcc0,fachada(G,w,base){const L=slLienzo(G,w,base),l=L.l,bl=0xf4efe2,verde=0x2e4a48;
  L.caja(0,l,0,1.0,0,.08,0x8e8a82);for(const y of[2.2,3.4,4.6])L.caja(0,l,y,y+.08,0,.05,0xd6cbaa);
  const ej=slEjes(l,Math.max(4,Math.round(l/3.6)),.8);ej.forEach(u=>{L.vanoRecto(u,1.4,.1,4.6,.09,bl,verde,1);L.vanoRecto(u,1.3,6.5,9.6,.02,bl,verde,1);L.balcon(u-1,u+1,6.5,.7)});
  L.caja(0,l,5.6,6.0,0,.3,bl);L.caja(0,l,10.6,11.1,0,.45,bl);L.caja(0,l,11.1,11.5,0,.15,0xe6dcc0)}},
 /* Empresa Eléctrica: en N02 y c50 el vecino al este de Gener y del Monte es azul celeste con molduras blancas. Solo color: el resto, genérico. */
 'Empresa Eléctrica Matanzas':{col:0x48a6d8}
};
function slFicha(nombre){if(!nombre||!slDatos())return null;return SL_FICHAS[nombre]||null}
