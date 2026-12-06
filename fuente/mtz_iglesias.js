/* ARTÍFICE · MATANZAS — iglesias y fortificaciones (estilo cómic 70s).
   Hitos: 'catedral', 'monserrate', 'san_severino', 'san_pedro'.
   Fuentes consultadas (dic. 2026):
   - OpenStreetMap (tools/osm/matanzas-centro.osm): planta de la Catedral (54×36 m, nave E-O) con su fachada a la calle
     Jovellanos (al este) y la plazuela «La Catedral» a todo lo largo de su costado norte, frente a Milanés; Ermita de
     Monserrate (30×12 m) en la loma al NO, junto al «Parque Recreativo Montserrate» y un acantilado hacia el Yumurí;
     Castillo de San Severino (castle, junto a la costa, al NE, Ruta del Esclavo); Iglesia de San Pedro (Versalles,
     nave N-S, calle 57 al sur).
   - Wikipedia «Catedral de San Carlos Borromeo (Matanzas)» y «Matanzas Cathedral»: 1693-1735, catedral desde 1912,
     restaurada en 2017; Fodor's: «iglesia neoclásica maciza con dos torres ornamentadas».
   - EcuRed / cubamemorias «Ermita de Monserrate»: catalanes, 1871-1875, fachada principal al ESTE, orden dórico,
     fachada en dos cuerpos que decrecen hasta una espadaña con una sola campana; mirador sobre el valle del Yumurí.
   - EcuRed «Castillo de San Severino»: proyecto de Juan de Císcara (1680), obras desde 1693, fortaleza de cuatro
     baluartes («de ahí su nombre de castillo»), prisión hasta los años 70, hoy Museo de la Ruta del Esclavo.
   - Fodor's / Lonely Planet / OHC «Iglesia de San Pedro Apóstol»: Versalles, 1870, de Daniele Dell'Aglio (el mismo
     del Teatro Sauto), neoclásica/ecléctica, dos torres y tres naves, nave central abovedada.
   Lo modelado: Catedral con fachada de dos órdenes (pilastras dóricas abajo, jónicas arriba), portada de arco,
   hornacinas con santos, ventana del coro con balcón, frontón con óculo y cruz, dos torres con campanario de arcos,
   campanas, balaustrada, flameros y cupulín; naves con ventanas de arco, cúpula octogonal con nervios y linterna;
   verja de hierro con pilares y plazuela lateral con laureles, bancos y farolas. Ermita sobre loma escalonada
   (terrazas de piedra caminables, escalinata al este, palmas reales), fachada dórica de dos cuerpos con volutas y
   espadaña con campana, mirador con balaustrada al norte (Yumurí). San Severino: cortinas con talud y cordón,
   cuatro baluartes en punta de diamante con garitas, parapeto con troneras y cañones, portada con escudo, puente
   sobre el foso seco, contraescarpa y patio de armas con aljibe y bóvedas. San Pedro: pórtico tetrástilo jónico con
   frontón, tres puertas, dos torres con campanario y remate octogonal, naves con ventanas; casonas en el resto.
   Colores aproximados (no hay fuente fiable de color): ocre claro en la Catedral, crema en la Ermita, piedra
   conchífera en el castillo y salmón pálido en San Pedro. */
(()=>{
const T=MTZ.trim,HI=MTZ.hierro,OSC=0x2a2622,MAD=0x6b3f22,VID=0x34485a,BRON=0x8a6a2a;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
/* cuadrilátero orientado hacia h (vector «afuera») */
function q4(G,a,b,c,d,col,h){let n=crs(sub(b,a),sub(d,a));if(Math.hypot(n[0],n[1],n[2])<1e-9)n=crs(sub(b,a),sub(c,a));
 if(dot(n,h)<0)mtzSlope(G,a,d,c,b,col);else mtzSlope(G,a,b,c,d,col)}
const cen=(...p)=>{const s=[0,0,0];for(const v of p){s[0]+=v[0];s[1]+=v[1];s[2]+=v[2]}return s.map(v=>v/p.length)};
function qOut(G,a,b,c,d,col,o){q4(G,a,b,c,d,col,sub(cen(a,b,c,d),o))}
/* prisma de planta convexa poly=[[x,z]...] entre y0 e y1 (tapa arriba) */
function prisma(G,poly,y0,y1,col,tcol){const n=poly.length,cx=poly.reduce((s,p)=>s+p[0],0)/n,cz=poly.reduce((s,p)=>s+p[1],0)/n,o=[cx,(y0+y1)/2,cz];
 for(let k=0;k<n;k++){const p=poly[k],q=poly[(k+1)%n];qOut(G,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],col,o)}
 if(tcol!==false)for(let k=0;k<n;k++){const p=poly[k],q=poly[(k+1)%n];q4(G,[cx,y1,cz],[p[0],y1,p[1]],[q[0],y1,q[1]],[q[0],y1,q[1]],tcol||col,[0,1,0])}}
/* prisma con talud: la base es poly y la tapa poly desplazada d hacia dentro */
function offPoly(poly,d){const n=poly.length,cx=poly.reduce((s,p)=>s+p[0],0)/n,cz=poly.reduce((s,p)=>s+p[1],0)/n,L=[];
 for(let k=0;k<n;k++){const p=poly[k],q=poly[(k+1)%n];let nx=-(q[1]-p[1]),nz=q[0]-p[0];const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
  if(nx*(cx-p[0])+nz*(cz-p[1])<0){nx=-nx;nz=-nz}L.push([p[0]+nx*d,p[1]+nz*d,q[0]-p[0],q[1]-p[1]])}
 const out=[];for(let k=0;k<n;k++){const a=L[(k+n-1)%n],b=L[k],den=a[2]*b[3]-a[3]*b[2];if(Math.abs(den)<1e-9){out.push([b[0],b[1]]);continue}
  const t=((b[0]-a[0])*b[3]-(b[1]-a[1])*b[2])/den;out.push([a[0]+a[2]*t,a[1]+a[3]*t])}return out}
function prismaT(G,poly,y0,y1,col,d,tcol){const up=offPoly(poly,d),n=poly.length,cx=up.reduce((s,p)=>s+p[0],0)/n,cz=up.reduce((s,p)=>s+p[1],0)/n,o=[cx,(y0+y1)/2,cz];
 for(let k=0;k<n;k++){const p=poly[k],q=poly[(k+1)%n],P=up[k],Q=up[(k+1)%n];qOut(G,[p[0],y0,p[1]],[q[0],y0,q[1]],[Q[0],y1,Q[1]],[P[0],y1,P[1]],col,o)}
 if(tcol!==false)for(let k=0;k<n;k++){const p=up[k],q=up[(k+1)%n];q4(G,[cx,y1,cz],[p[0],y1,p[1]],[q[0],y1,q[1]],[q[0],y1,q[1]],tcol||col,[0,1,0])}return up}
/* viga: caja orientada de p a q con sección w (horizontal) × h */
function viga(G,p,q,w,h,col){const t=nrm(sub(q,p));let s=crs(t,[0,1,0]);if(Math.hypot(s[0],s[1],s[2])<.1)s=[1,0,0];s=nrm(s);const u=crs(s,t),hw=w/2,hh=h/2;
 const P=(o,a,b)=>[o[0]+s[0]*a+u[0]*b,o[1]+s[1]*a+u[1]*b,o[2]+s[2]*a+u[2]*b],A=[P(p,-hw,-hh),P(p,hw,-hh),P(p,hw,hh),P(p,-hw,hh)],B=[P(q,-hw,-hh),P(q,hw,-hh),P(q,hw,hh),P(q,-hw,hh)],m=cen(p,q);
 for(let k=0;k<4;k++){const k2=(k+1)%4;qOut(G,A[k],A[k2],B[k2],B[k],col,m)}qOut(G,A[0],A[1],A[2],A[3],col,m);qOut(G,B[0],B[1],B[2],B[3],col,m)}
/* frontón triangular en el plano z=zf (mirando a +z): tímpano + cornisas inclinadas + cornisa horizontal */
function fronton(G,x0,x1,y,alto,zf,col,tr,fondo){const xm=(x0+x1)/2,d=fondo||1;
 const a=[x0,y,zf],b=[x1,y,zf],c=[xm,y+alto,zf],a2=[x0,y,zf-d],b2=[x1,y,zf-d],c2=[xm,y+alto,zf-d];
 q4(G,a,b,c,c,col,[0,0,1]);q4(G,a2,b2,c2,c2,col,[0,0,-1]);qOut(G,a,c,c2,a2,col,[xm,y,zf-d/2]);qOut(G,c,b,b2,c2,col,[xm,y,zf-d/2]);
 const e=.35;viga(G,[x0-e,y+.05,zf+.12],[xm,y+alto+.22,zf+.12],.5,.32,tr);viga(G,[xm,y+alto+.22,zf+.12],[x1+e,y+.05,zf+.12],.5,.32,tr);
 mtzB(G,x0-.3,y-.12,zf-d,x1+.3,y+.12,zf+.3,tr)}
/* ---------- piezas cacheadas ---------- */
const arcPts=(r,hs,n)=>{const p=[];for(let k=0;k<=n;k++){const a=Math.PI*(1-k/n);p.push([r*Math.cos(a),hs+r*Math.sin(a)])}return p};
/* vano de arco ciego/puerta en el plano z=0 mirando a +z; abajo en y=0 */
function P_arco(w,hs,fill,tr,puerta){return scu('mI_arco'+w+'_'+hs+'_'+fill+'_'+tr+(puerta?'p':''),G=>{const r=w/2,pts=arcPts(r,hs,7);
 mtzB(G,-r,0,0,r,hs,.03,fill);for(let k=0;k<7;k++)q4(G,[0,hs,.03],[pts[k][0],pts[k][1],.03],[pts[k+1][0],pts[k+1][1],.03],[pts[k+1][0],pts[k+1][1],.03],fill,[0,0,1]);
 if(puerta){mtzB(G,-.03,0,.03,.03,hs+r*.9,.07,shade(fill,.7));for(const s of[-1,1])for(let k=0;k<3;k++){const y=.35+k*(hs-.3)/3;mtzB(G,s*.12,y,.03,s*(r-.12),y+(hs-.3)/3-.18,.08,shade(fill,.8))}
  for(const s of[-1,1])ellG(G,s*.18,hs*.5,.1,.05,.05,.04,0xd8b040,5,3)}
 mtzB(G,-r-.17,0,-.02,-r,hs,.1,tr);mtzB(G,r,0,-.02,r+.17,hs,.1,tr);mtzB(G,-r-.24,hs-.14,-.02,-r+.02,hs,.15,tr);mtzB(G,r-.02,hs-.14,-.02,r+.24,hs,.15,tr);
 tubeG(G,pts.map(p=>{const dx=p[0],dy=p[1]-hs,l=Math.hypot(dx,dy)||1;return[dx/l*(r+.09),hs+dy/l*(r+.09),.07]}),.09,tr,5);
 mtzB(G,-.14,hs+r-.06,-.02,.14,hs+r+.3,.16,tr)})}
/* arco abierto que atraviesa un muro de grueso t (centrado en z=0); enjutas hasta 'top' */
function P_arcada(w,hs,top,t,col,tr){return scu('mI_arcada'+w+'_'+hs+'_'+top+'_'+t+'_'+col,G=>{const r=w/2,pts=arcPts(r,hs,7),h=t/2;
 for(let k=0;k<7;k++){const p=pts[k],q=pts[k+1];
  for(const s of[-1,1])q4(G,[p[0],p[1],s*h],[q[0],q[1],s*h],[q[0],top,s*h],[p[0],top,s*h],col,[0,0,s]);
  q4(G,[p[0],p[1],-h],[q[0],q[1],-h],[q[0],q[1],h],[p[0],p[1],h],shade(col,.8),[-(p[0]+q[0])/2,hs-(p[1]+q[1])/2,0])}
 for(const s of[-1,1])tubeG(G,pts.map(p=>{const dx=p[0],dy=p[1]-hs,l=Math.hypot(dx,dy)||1;return[dx/l*(r+.07),hs+dy/l*(r+.07),s*(h+.03)]}),.08,tr,5)})}
function P_campana(){return scu('mI_campana',G=>{latheG(G,[[0,-.02],[.34,-.02],[.36,.05],[.27,.2],[.2,.45],[.2,.6],[.12,.68],[0,.7]],BRON,9);
 mtzB(G,-.45,.66,-.06,.45,.8,.06,MAD);ellG(G,0,.05,0,.06,.08,.06,0x5a4418,5,3)})}
function P_urna(){return scu('mI_urna',G=>{latheG(G,[[0,0],[.2,0],[.2,.1],[.09,.17],[.22,.36],[.18,.52],[.06,.58],[.1,.68],[.04,.78],[0,.9]],T,8)})}
function P_estatua(col){return scu('mI_estatua'+col,G=>{mtzB(G,-.3,0,-.25,.3,.22,.25,T);
 latheG(G,[[0,.22],[.27,.22],[.25,.5],[.2,.9],[.16,1.2],[.19,1.34],[.11,1.42],[0,1.44]],col,8);ellG(G,0,1.57,0,.12,.14,.12,col,7,4);
 tubeG(G,[[.17,1.25,0],[.24,1.0,.12],[.08,.95,.2]],.06,col,5);tubeG(G,[[-.17,1.25,0],[-.22,1.05,.14],[-.06,1.1,.22]],.06,col,5);latheG(G,[[.17,1.72],[.2,1.74],[0,1.75]],0xe8c860,8)})}
function P_cruz(col,h){return scu('mI_cruz'+col+'_'+h,G=>{mtzB(G,-.07,0,-.07,.07,h,.07,col);mtzB(G,-.3*h,h*.62,-.06,.3*h,h*.74,.06,col)})}
function P_bal(L){L=Math.round(L*10)/10;return scu('mI_bal'+L,G=>{mtzB(G,-L/2,0,-.15,L/2,.13,.15,T);mtzB(G,-L/2,.7,-.17,L/2,.83,.17,T);
 const n=Math.max(2,Math.round(L/.36));for(let k=0;k<n;k++){const x=-L/2+(k+.5)*L/n;latheG(G,[[.06,.13],[.1,.3],[.05,.5],[.08,.7]],T,5,x,0)}})}
function P_laurel(){return scu('mI_laurel',G=>{tubeG(G,[[0,0,0],[.1,1.4,0],[0,2.4,.1]],[.28,.22,.16],0x6e5a44,7);
 for(const[x,y,z,r]of[[0,3.6,0,2.4],[1.2,3.2,.6,1.6],[-1.2,3.3,-.5,1.7],[.3,4.5,-.6,1.5],[-.4,2.8,1.1,1.4]])ellG(G,x,y,z,r,r*.72,r,0x3f7f3a,10,5,.22,(x*7+z*3)|0)})}
function P_canon(){return scu('mI_canon',G=>{mtzB(G,-.4,0,-.5,.4,.35,.7,0x5a3a22);for(const s of[-1,1])latheG(G,[[0,-.06],[.28,-.06],[.28,.06],[0,.06]].map(p=>[p[0],p[1]]),0x3a2a1a,8,s*.42,0);
 for(const s of[-1,1])tubeG(G,[[s*.48,.25,-.5],[s*.48,.25,.6]],.0001,0x3a2a1a,3);tubeG(G,[[0,.55,-.7],[0,.58,.3],[0,.6,1.5]],[.22,.17,.13],0x2b2d30,8);ellG(G,0,.55,-.75,.16,.16,.12,0x2b2d30,7,3)})}
function P_garita(col){return scu('mI_garita'+col,G=>{latheG(G,[[.18,-1.4],[.3,-1.0],[.48,-.4],[.62,0],[0,0]],col,10);
 latheG(G,[[.55,0],[.55,1.5],[.66,1.55],[.66,1.68],[.55,1.7],[.5,1.9],[.35,2.15],[.12,2.3],[0,2.32]],col,10);latheG(G,[[.09,2.3],[.12,2.45],[0,2.6]],col,6);
 for(let k=0;k<4;k++){const a=k/4*6.283+.39;putGB(G,scu('mI_tronera',g=>mtzB(g,-.07,0,-.02,.07,.5,.06,OSC)),Math.cos(a)*.54,.7,Math.sin(a)*.54,Math.PI/2-a,1)}})}
function P_ventana(w,h,cm){return scu('mI_vent'+w+'_'+h+'_'+cm,G=>mtzVano(G,0,0,w,h,0,'persiana',cm,T))}
/* marco de un hito: coordenadas locales del bloque (frente +z) giradas con yaw alrededor de (cx,cz) */
function marco(C,yaw){const c=Math.cos(yaw),s=Math.sin(yaw),w=(px,pz)=>[C.cx+px*c+pz*s,C.cz-px*s+pz*c];
 const caja=(x0,z0,x1,z1)=>{const a=w(x0,z0),b=w(x1,z1);return{x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[1],b[1]),z1:Math.max(a[1],b[1])}};
 return{yaw,w,caja,
  col:(x0,z0,x1,z1,h)=>{const b=caja(x0,z0,x1,z1);b.h=h;C.boxes.push(b);return b},
  put:(g,x,z,y,ya,sc)=>{const p=w(x,z);putGB(C.PG,g,p[0],y||0,p[1],yaw+(ya||0),sc||1)},
  edif:(x0,z0,x1,z1,h,col,fn)=>{const b=caja(x0,z0,x1,z1);return mtzEdif(C,(b.x0+b.x1)/2,(b.z0+b.z1)/2,b.x1-b.x0,b.z1-b.z0,h,col,()=>{const g=new GB();fn(g);const p=w(0,0);putGB(C.PG,g,p[0],0,p[1],yaw,1)})},
  cara:(lx,lz)=>{const d=[lx*c+lz*s,-lx*s+lz*c];return Math.abs(d[0])>Math.abs(d[1])?(d[0]>0?'e':'o'):(d[1]>0?'s':'n')}}}
const ladoDe=(M,lado)=>{const d={n:[0,-1],s:[0,1],e:[1,0],o:[-1,0]}[lado],c=Math.cos(M.yaw),s=Math.sin(M.yaw);return(c*d[0]-s*d[1])>=0?1:-1};
/* ============================ CATEDRAL DE SAN CARLOS BORROMEO ============================ */
const CAT={cara:'e',plaza:'n',col:0xe6c47e,domo:0xf0dcae};
function catedralGB(G,ps){const CW=CAT.col,CZ=shade(CW,.74),F=12.6,DM=CAT.domo;
 /* naves */
 mtzB(G,-8.5,.16,-14,8.5,8,F-3.6,CW,{lo:.8});mtzB(G,-8.6,.16,-14.1,8.6,.95,F-3.6,CZ);mtzB(G,-8.75,7.7,-14.25,8.75,8.05,F-3.6,T);
 mtzB(G,-4.2,8,-13.6,4.2,11.6,F-3.9,CW);mtzB(G,-4.35,11.3,-13.75,4.35,11.6,F-3.9,T);
 for(const s of[-1,1]){for(let z=-13.6;z<F-4;z+=3.4){mtzB(G,s*8.5-.25,.95,z-.28,s*8.5+.25,7.7,z+.28,T);mtzB(G,s*4.2-.18,8,z-.22,s*4.2+.18,11.3,z+.22,T)}
  for(let z=-11.9;z<F-5;z+=3.4){if(s===ps&&Math.abs(z-(-1.7))<.1)continue;putGB(G,P_arco(1.1,1.5,VID,T),s*8.5,3.5,z,s*Math.PI/2,1);putGB(G,P_arco(.8,.7,VID,T),s*4.2,8.7,z,s*Math.PI/2,1)}
  latheG(G,[[.3,8.05],[.32,8.2],[.12,8.6],[0,8.7]],T,6,s*8.4,-14)}
 /* portada lateral hacia la plazuela */
 {const x=ps*8.5,g=new GB();putGB(g,P_arco(1.8,2.6,MAD,T,1),0,.16,.02,0,1);for(const s of[-1,1]){mtzB(g,s*1.35-.22,.16,0,s*1.35+.22,4.3,.35,T);mtzB(g,s*1.35-.3,.16,0,s*1.35+.3,.55,.42,T)}
  mtzB(g,-1.7,4.3,0,1.7,4.7,.45,T);fronton(g,-1.6,1.6,4.7,1.1,.25,CW,T,.25);putGB(G,g,x,0,-1.7,ps*Math.PI/2,1)}
 /* cúpula del crucero */
 {const zc=-7,y0=11.6;latheG(G,[[3.4,y0],[3.4,13.9],[3.6,14.0],[3.6,14.3],[3.25,14.35]],CW,8,0,zc);latheG(G,[[3.25,14.35],[3.15,15.2],[2.75,16.2],[2.05,16.95],[1.05,17.45],[0,17.6]],DM,8,0,zc);
  for(let k=0;k<8;k++){const a=k/8*6.283+.39,ca=Math.cos(a),sa=Math.sin(a);tubeG(G,[[3.3,14.35],[3.2,15.2],[2.8,16.2],[2.1,16.95],[1.1,17.45],[.5,17.6]].map(p=>[ca*p[0],p[1]+.03,zc+sa*p[0]]),.08,T,4);
   putGB(G,P_arco(.6,.65,VID,T),ca*3.36,12.4,zc+sa*3.36,Math.PI/2-a,1)}
  latheG(G,[[.55,17.5],[.55,18.3],[.7,18.35],[.7,18.5],[.3,18.8],[0,18.9]],T,8,0,zc);putGB(G,P_cruz(HI,.9),0,18.9,zc,0,1)}
 /* torres */
 for(const s of[-1,1]){const xa=s*4.3,xb=s*8.5,x0=Math.min(xa,xb),x1=Math.max(xa,xb),xc=s*6.4,z0=F-3.7,z1=F+.5,zc=F-1.6;
  mtzB(G,x0,.16,z0,x1,12.4,z1,CW,{lo:.8});mtzB(G,x0-.07,.16,z0-.07,x1+.07,.95,z1+.07,CZ);
  for(const xx of[x0,x1])for(const zz of[z1]){mtzB(G,xx-.28,.95,zz-.2,xx+.28,12.4,zz+.14,T)}
  mtzB(G,xb-.14*s-.14,.95,z0,xb+.14,12.4,z0+.4,T);
  mtzB(G,x0-.08,6.6,z0-.08,x1+.08,7.3,z1+.32,T);mtzB(G,x0-.2,7.3,z0-.2,x1+.2,7.55,z1+.5,T);mtzB(G,x0-.3,12.4,z0-.3,x1+.3,12.78,z1+.32,T);
  putGB(G,P_arco(1.3,2.3,MAD,T,1),xc,.16,z1+.09,0,1);mtzB(G,xc-1,3.6,z1,xc+1,3.82,z1+.3,T);
  putGB(G,P_ventana(1.1,1.8,0x2f5f8f),xc,8.5,z1,0,1);putGB(G,P_ventana(1.1,1.8,0x2f5f8f),xb,8.5,zc,s*Math.PI/2,1);
  tubeG(G,arcPts(.5,4.9,10).concat(arcPts(.5,4.9,10).map(p=>[-p[0],2*4.9-p[1]])).map(p=>[xc+p[0],p[1],z1+.06]),.09,T,4);ellG(G,xc,4.9,z1,.42,.42,.04,VID,8,3);
  /* campanario */
  const bw=3.3,b0=xc-bw/2,b1=xc+bw/2,y0=12.78,yt=16.4;
  for(const px of[b0,b1-.55])for(const pz of[zc-bw/2,zc+bw/2-.55])mtzB(G,px,y0,pz,px+.55,yt,pz+.55,CW);
  for(const px of[b0,b1])for(const pz of[zc-bw/2,zc+bw/2])mtzB(G,px-.08,y0,pz-.08,px+.08,yt,pz+.08,T);
  for(let k=0;k<4;k++){const a=k*Math.PI/2;putGB(G,P_arcada(2.2,1.75,yt-y0,.5,CW,T),xc+Math.sin(a)*1.4,y0,zc+Math.cos(a)*1.4,a,1)}
  mtzB(G,b0+.5,y0,zc-bw/2+.5,b1-.5,y0+.08,zc+bw/2-.5,shade(CW,.6));putGB(G,P_campana(),xc,14.0,zc,s*.3,1.1);
  mtzB(G,b0-.25,yt,zc-bw/2-.25,b1+.25,yt+.35,zc+bw/2+.25,T);mtzB(G,b0+.25,yt+.35,zc-bw/2+.25,b1-.25,yt+.75,zc+bw/2-.25,CW);
  latheG(G,[[1.4,yt+.75],[1.35,yt+1.2],[1.15,yt+1.85],[.8,yt+2.3],[.38,yt+2.55],[0,yt+2.6]],DM,8,xc,zc);
  latheG(G,[[.3,yt+2.5],[.3,yt+3.1],[.4,yt+3.15],[0,yt+3.4]],T,8,xc,zc);putGB(G,P_cruz(HI,.8),xc,yt+3.4,zc,0,1);
  for(const[px,pz]of[[b0-.05,zc-bw/2-.05],[b1+.05,zc-bw/2-.05],[b0-.05,zc+bw/2+.05],[b1+.05,zc+bw/2+.05]])putGB(G,P_urna(),px,yt+.35,pz,0,.9);
  /* balaustrada del primer cuerpo y flameros */
  putGB(G,P_bal(4.0),xc,y0,z1+.05,0,1);putGB(G,P_bal(3.9),xb,y0,zc,Math.PI/2,1);putGB(G,P_bal(3.9),xa+s*.05,y0,zc,Math.PI/2,1);putGB(G,P_bal(4.0),xc,y0,z0+.05,0,1);
  for(const px of[x0,x1])for(const pz of[z0,z1])putGB(G,P_urna(),px,y0,pz,0,1.15)}
 /* cuerpo central */
 mtzB(G,-4.3,.16,F-4,4.3,11,F,CW);mtzB(G,-4.3,.16,F-4,4.3,.95,F+.07,CZ);
 for(const x of[-3.85,-1.8,1.8,3.85]){mtzB(G,x-.3,.95,F,x+.3,6.6,F+.28,T);mtzB(G,x-.38,.95,F,x+.38,1.35,F+.36,T);mtzB(G,x-.38,6.3,F,x+.38,6.6,F+.36,T);
  mtzB(G,x-.25,7.55,F,x+.25,10.4,F+.24,T);mtzB(G,x-.3,7.55,F,x+.3,7.85,F+.3,T);for(const s of[-1,1])ellG(G,x+s*.28,10.25,F+.22,.11,.11,.08,T,6,4)}
 mtzB(G,-4.3,6.6,F,4.3,7.3,F+.38,T);for(let x=-4.05;x<4.1;x+=.62)mtzB(G,x-.1,6.75,F+.38,x+.1,7.2,F+.44,shade(T,.9));mtzB(G,-4.4,7.3,F,4.4,7.55,F+.6,T);
 mtzB(G,-4.3,10.4,F,4.3,11,F+.3,T);mtzB(G,-4.45,11,F,4.45,11.25,F+.5,T);
 putGB(G,P_arco(2.4,3.3,MAD,T,1),0,.16,F+.09,0,1);ellG(G,0,5.7,F+.12,.5,.55,.14,T,8,4);latheG(G,[[.0,6.1],[.22,6.15],[.1,6.4],[0,6.45]],T,6,0,F+.12);
 for(const s of[-1,1]){putGB(G,P_arco(.95,1.4,0x7a6a58,T),s*2.82,1.9,F+.02,0,1);putGB(G,P_estatua(0xf2ece0),s*2.82,1.92,F+.25,0,.85);
  putGB(G,P_arco(.8,.95,0x7a6a58,T),s*2.82,8.05,F+.02,0,1);putGB(G,P_estatua(0xf2ece0),s*2.82,8.07,F+.22,0,.62)}
 putGB(G,P_arco(1.3,1.4,VID,T),0,8.0,F+.02,0,1);mtzB(G,-1.05,7.55,F,1.05,7.7,F+.65,T);putGB(G,mtzBaranda(),0,7.7,F+.6,0,1.3);
 fronton(G,-4.3,4.3,11.25,2.3,F,CW,T,1.2);tubeG(G,arcPts(.5,12.25,10).concat(arcPts(.5,12.25,10).map(p=>[-p[0],2*12.25-p[1]])).map(p=>[p[0],p[1],F+.08]),.1,T,4);ellG(G,0,12.25,F+.02,.42,.42,.04,VID,8,3);
 mtzB(G,-.35,13.6,F-.6,.35,13.9,F,T);putGB(G,P_cruz(T,1.4),0,13.9,F-.3,0,1);for(const s of[-1,1])putGB(G,P_urna(),s*4.15,11.37,F-.2,0,1.1);
 /* azotea: pretil sobre las naves laterales */
 for(const s of[-1,1])mtzB(G,s*8.5-.15,8.05,-14,s*8.5+.15,8.55,F-3.6,CW)}
mtzHito('catedral',C=>{const M=marco(C,MTZ_YAW[CAT.cara]),ps=ladoDe(M,CAT.plaza),bx=-ps*7,F=12.6,{r}=C;mtzSuelo(C);
 const g=new GB(),PL=0xe4d8bf;
 /* atrio, escalinata y plazuela */
 pb(g,bx,.16,(F+.5+15.6)/2,17.4,.04,15.1-F,0xd9cdb2);for(let k=0;k<3;k++)mtzB(g,bx-6.6+k*.25,.16,F+.5,bx+6.6-k*.25,.31+k*.15,F+2.3-k*.6,k%2?MTZ.piedra:0xe9dfc9);
 const px0=ps>0?1.9:-15.6,px1=ps>0?15.6:-1.9,pcx=(px0+px1)/2;pb(g,pcx,.16,0,px1-px0,.04,31.2,PL);
 for(let z=-14;z<=14;z+=4)mtzB(g,px0,.2,z-.08,px1,.215,z+.08,0xcdbf9f);for(const x of[px0+.6,px1-.6])mtzB(g,x-.1,.2,-15.6,x+.1,.215,15.6,0xcdbf9f);
 /* laureles en parterres, bancos y farolas */
 const tx=pcx+ps*1.2;for(const z of[-10,0,10]){prisma(g,[[tx-1.6,z-1.6],[tx+1.6,z-1.6],[tx+1.6,z+1.6],[tx-1.6,z+1.6]],.16,.45,0xa8a08a,0x5d8f3a);
  if(pOK(C.cx,C.cz+z,8,'tree')){M.put(P_laurel(),tx,z,.45,r()*6,.85+r()*.2);M.col(tx-.4,z-.4,tx+.4,z+.4,3)}M.col(tx-1.6,z-1.6,tx+1.6,z+1.6,.45)}
 for(const z of[-5,5])for(const s of[-1,1])M.put(mtzBanco(),tx+s*2.6,z,.2,s>0?Math.PI/2:-Math.PI/2);
 for(const z of[-14,14])M.put(mtzBanco(),tx,z+(z<0?1.2:-1.2),.2,z<0?0:Math.PI);
 for(const z of[-6.5,6.5])if(pOK(C.cx+z,C.cz,4.5,'lamp'))M.put(mtzFarola(),px1-ps*.0-(ps>0?1.4:-1.4),z,.2,0,1);
 /* verja delantera con pilares y flameros */
 const zf=15.3;for(let x=bx-8.4;x<=bx+8.5;x+=2.1){if(Math.abs(x-bx)<1.7)continue;mtzB(g,x-.25,.16,zf-.25,x+.25,1.5,zf+.25,T);putGB(g,P_urna(),x,1.5,zf,0,.8)}
 for(let x=bx-8.4;x<bx+8.4;x+=2.1){const xm=x+1.05;if(Math.abs(xm-bx)<1.8)continue;mtzB(g,x,.16,zf-.18,x+2.1,.45,zf+.18,T);putGB(g,mtzBaranda(),xm,.45,zf,0,1.6)}
 for(const s of[-1,1]){mtzB(g,bx+s*1.75-.35,.16,zf-.35,bx+s*1.75+.35,2.4,zf+.35,T);mtzB(g,bx+s*1.75-.42,2.4,zf-.42,bx+s*1.75+.42,2.6,zf+.42,T);putGB(g,mtzFarola(),bx+s*1.75,2.6,zf,0,.45)}
 M.col(bx-8.6,zf-.3,bx-1.4,zf+.3,1.5);M.col(bx+1.4,zf-.3,bx+8.6,zf+.3,1.5);
 M.col(bx-6.6,F+.5,bx+6.6,F+2.3,.31);M.col(bx-6.35,F+.5,bx+6.35,F+1.7,.46);M.col(bx-6.1,F+.5,bx+6.1,F+1.1,.61);
 const p0=M.w(0,0);putGB(C.PG,g,p0[0],0,p0[1],M.yaw,1);
 M.edif(bx-8.6,-14.2,bx+8.6,F+.6,12.4,CAT.col,G=>{const h=new GB();catedralGB(h,ps);putGB(G,h,bx,0,0,0,1)})});
/* ============================ IGLESIA DE SAN PEDRO APÓSTOL (Versalles) ============================ */
const SPE={cara:'s',col:0xf1cdb4,cup:0x8fb7c8};
function sanPedroGB(G){const CW=SPE.col,CZ=shade(CW,.72),F=9.6,CU=SPE.cup;
 mtzB(G,-7.6,.16,-14,7.6,7.8,F-3.4,CW,{lo:.8});mtzB(G,-7.7,.16,-14.1,7.7,.9,F-3.4,CZ);mtzB(G,-7.8,7.5,-14.2,7.8,7.85,F-3.4,T);
 mtzB(G,-3.8,7.8,-13.6,3.8,10.6,F-3.6,CW);mtzB(G,-3.95,10.3,-13.75,3.95,10.6,F-3.6,T);
 /* bóveda de cañón de la nave central sobre el tejado */
 for(let k=0;k<6;k++){const a0=k/6*Math.PI,a1=(k+1)/6*Math.PI,p=[3.6*Math.cos(a0),10.6+1.4*Math.sin(a0)],q=[3.6*Math.cos(a1),10.6+1.4*Math.sin(a1)];
  q4(G,[p[0],p[1],-13.5],[q[0],q[1],-13.5],[q[0],q[1],F-3.7],[p[0],p[1],F-3.7],0xc9cfd2,[(p[0]+q[0])/2,(p[1]+q[1])/2-10.6,0])}
 for(const s of[-1,1]){for(let z=-13.6;z<F-4;z+=3.3){mtzB(G,s*7.6-.24,.9,z-.26,s*7.6+.24,7.5,z+.26,T);mtzB(G,s*3.8-.16,7.8,z-.2,s*3.8+.16,10.3,z+.2,T)}
  for(let z=-11.95;z<F-5;z+=3.3){putGB(G,P_arco(1.1,1.6,VID,T),s*7.6,3.3,z,s*Math.PI/2,1);putGB(G,P_arco(.9,.5,VID,T),s*3.8,8.4,z,s*Math.PI/2,1)}}
 /* fachada: cuerpo central con pórtico tetrástilo */
 mtzB(G,-4.6,.16,F-4,4.6,10.2,F,CW);mtzB(G,-4.6,.16,F-4,4.6,.9,F+.06,CZ);mtzB(G,-4.75,10.2,F-.2,4.75,10.5,F+.3,T);
 putGB(G,P_bal(8.6),0,10.5,F-.05,0,1);for(const s of[-1,0,1])putGB(G,P_urna(),s*4.3,10.5,F-.05,0,1.1);
 putGB(G,P_arco(2.0,2.9,MAD,T,1),0,.76,F+.09,0,1);for(const s of[-1,1]){putGB(G,P_arco(1.2,2.1,MAD,T,1),s*2.6,.76,F+.09,0,1);putGB(G,P_arco(.9,.9,VID,T),s*2.6,4.6,F+.02,0,1)}
 mtzB(G,-4.6,.16,F,4.6,.46,F+3.0,MTZ.piedra);mtzB(G,-4.4,.46,F,4.4,.76,F+2.6,0xe9dfc9);mtzB(G,-4.9,.16,F+3,4.9,.31,F+3.6,MTZ.piedra);
 for(const x of[-3.4,-1.15,1.15,3.4]){putGB(G,mtzColumna(5.8,T),x,.76,F+1.9,0,1);for(const s of[-1,1])ellG(G,x+s*.3,6.42,F+1.9,.12,.12,.12,T,6,4)}
 for(const s of[-1,1])mtzB(G,s*4.3-.28,.76,F,s*4.3+.28,6.56,F+.3,T);
 mtzB(G,-4.1,6.56,F,4.1,7.3,F+2.35,T);for(let x=-3.9;x<4;x+=.55)mtzB(G,x-.09,6.62,F+2.35,x+.09,6.82,F+2.42,shade(T,.85));mtzB(G,-4.3,7.3,F,4.3,7.5,F+2.55,T);
 mtzB(G,-4.0,6.5,F,4.0,6.56,F+2.3,shade(CW,.85));fronton(G,-4.1,4.1,7.5,2.2,F+2.35,CW,T,2.35);ellG(G,0,8.25,F+2.4,.55,.4,.1,T,8,4);
 putGB(G,P_estatua(0xf2ece0),0,10.5,F-.5,0,.95);
 /* torres */
 for(const s of[-1,1]){const xa=s*4.6,xb=s*8,x0=Math.min(xa,xb),x1=Math.max(xa,xb),xc=s*6.3,z0=F-3.4,z1=F+.4,zc=F-1.5;
  mtzB(G,x0,.16,z0,x1,11.2,z1,CW,{lo:.8});mtzB(G,x0-.07,.16,z0-.07,x1+.07,.9,z1+.07,CZ);
  for(let y=1.4;y<11;y+=.9)for(const xx of[x0,x1]){const w=(y*10|0)%2?.38:.24;mtzB(G,xx-w*(xx===x1?1:0)-.02,y,z1-.02,xx+w*(xx===x0?1:0)+.02,y+.45,z1+.1,T)}
  mtzB(G,x0-.1,6.56,z0-.1,x1+.1,7.3,z1+.25,T);mtzB(G,x0-.2,7.3,z0-.2,x1+.2,7.5,z1+.4,T);mtzB(G,x0-.3,11.2,z0-.3,x1+.3,11.55,z1+.35,T);
  putGB(G,P_arco(1.0,1.7,MAD,T,1),xc,.16,z1+.09,0,1);putGB(G,P_arco(.8,1.0,VID,T),xc,4.0,z1+.02,0,1);putGB(G,P_ventana(.9,1.5,0x2f5f8f),xc,8.6,z1,0,1);
  putGB(G,P_ventana(.9,1.5,0x2f5f8f),xb,8.6,zc,s*Math.PI/2,1);
  const bw=3.0,b0=xc-bw/2,y0=11.55,yt=14.8;
  for(const px of[b0,b0+bw-.5])for(const pz of[zc-bw/2,zc+bw/2-.5])mtzB(G,px,y0,pz,px+.5,yt,pz+.5,CW);
  for(let k=0;k<4;k++){const a=k*Math.PI/2;putGB(G,P_arcada(2.0,1.6,yt-y0,.45,CW,T),xc+Math.sin(a)*1.275,y0,zc+Math.cos(a)*1.275,a,1)}
  putGB(G,P_campana(),xc,12.7,zc,s*.4,1);mtzB(G,b0-.25,yt,zc-bw/2-.25,b0+bw+.25,yt+.32,zc+bw/2+.25,T);
  for(const px of[b0,b0+bw])for(const pz of[zc-bw/2,zc+bw/2])putGB(G,P_urna(),px,yt+.32,pz,0,.8);
  /* remate octogonal con ventanitas y chapitel */
  latheG(G,[[1.2,yt+.32],[1.2,yt+1.7],[1.32,yt+1.75],[1.32,yt+1.95],[1.1,yt+2.0]],CW,8,xc,zc);
  for(let k=0;k<8;k+=2){const a=k/8*6.283+.39;putGB(G,P_arco(.45,.5,VID,T),xc+Math.cos(a)*1.12,yt+.6,zc+Math.sin(a)*1.12,Math.PI/2-a,1)}
  latheG(G,[[1.1,yt+2.0],[.9,yt+2.6],[.55,yt+3.3],[.2,yt+3.9],[0,yt+4.0]],CU,8,xc,zc);ellG(G,xc,yt+4.1,zc,.16,.16,.16,0xe8c860,6,4);putGB(G,P_cruz(HI,.7),xc,yt+4.2,zc,0,1)}}
mtzHito('san_pedro',C=>{const M=marco(C,MTZ_YAW[SPE.cara]);mtzSuelo(C);const g=new GB();
 pb(g,0,.16,13,15.6,.04,6.6,0xd9cdb2);pb(g,0,.16,-15,15.6,.04,1.6,0x8fb85a);for(const s of[-1,1])if(pOK(C.cx+s*6,C.cz+14,4.5,'lamp'))putGB(g,mtzFarola(),s*6.2,.2,14.6,0,1);
 for(const s of[-1,1])putGB(g,mtzBanco(),s*3.6,.2,14.8,Math.PI,1);
 const p0=M.w(0,0);putGB(C.PG,g,p0[0],0,p0[1],M.yaw,1);
 M.col(-4.9,9.6,4.9,13.2,.31);M.col(-4.6,9.6,4.6,12.6,.46);M.col(-4.4,9.6,4.4,12.2,.76);
 for(const x of[-3.4,-1.15,1.15,3.4])M.col(x-.3,11.2,x+.3,11.8,7);
 M.edif(-8,-14.2,8,10.0,11.2,SPE.col,G=>sanPedroGB(G));
 /* casonas en hilera a ambos lados */
 for(const s of[-1,1]){const lx=s*12.15;let z=-16;for(const w of[10.4,11.2,10.4]){const p=M.w(lx,z+w/2);mtzCasona(C,p[0],p[1],w,7.5,M.cara(s,0),{pisos:(z*7|0)%2?2:1,balcon:true,teja:z>0,portal:z<-10});z+=w}}});
/* ============================ ERMITA DE MONSERRATE (loma) ============================ */
const MON={cara:'e',mirador:'n',col:0xf3e3bc,n:9,a0:15.6,paso:.85,alto:.45};
const monA=k=>MON.a0-k*MON.paso,monH=k=>.16+(k+1)*MON.alto,oct=a=>{const R=a/Math.cos(Math.PI/8),p=[];for(let k=0;k<8;k++){const t=Math.PI/8+k*Math.PI/4;p.push([R*Math.cos(t),R*Math.sin(t)])}return p};
const monAlt=(x,z)=>{const d=Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))/1.4142);let h=.16;for(let k=0;k<=MON.n;k++)if(d<=monA(k))h=monH(k);return h};
function ermitaGB(G){const CW=MON.col,CZ=0x9a9486,W=6,L=10,F=L/2;
 mtzB(G,-W/2,0,-L/2,W/2,6,F,CW,{lo:.8});mtzB(G,-W/2-.08,0,-L/2-.08,W/2+.08,.7,F+.08,CZ);mtzB(G,-W/2-.15,5.7,-L/2-.15,W/2+.15,6.0,F-.1,T);
 /* tejado a dos aguas de teja */
 const e=.35,yr=6,yc=8;mtzSlope(G,[-W/2-e,yr,F-.2],[0,yc,F-.2],[0,yc,-L/2-.3],[-W/2-e,yr,-L/2-.3],MTZ.teja);mtzSlope(G,[0,yc,F-.2],[W/2+e,yr,F-.2],[W/2+e,yr,-L/2-.3],[0,yc,-L/2-.3],MTZ.teja);
 q4(G,[-W/2,yr,-L/2],[W/2,yr,-L/2],[0,yc,-L/2],[0,yc,-L/2],CW,[0,0,-1]);
 for(let x=-W/2;x<W/2;x+=.55){const y=yr+(yc-yr)*(1-Math.abs(x+.15)/(W/2));viga(G,[x+.15,y+.04,F-.2],[x+.15,y+.04,-L/2-.3],.12,.1,shade(MTZ.teja,.75))}
 for(const s of[-1,1]){for(const z of[-L/2,-1.7,1.6])mtzB(G,s*W/2-.2,.7,z-.25,s*W/2+.2,5.7,z+.25,T);for(const z of[-3.3,0])putGB(G,P_arco(.9,1.6,VID,T),s*W/2,2.6,z,s*Math.PI/2,1)}
 /* fachada dórica en dos cuerpos */
 for(const x of[-2.75,-1.15,1.15,2.75]){mtzB(G,x-.25,.7,F,x+.25,4.5,F+.25,T);mtzB(G,x-.33,.7,F,x+.33,1.0,F+.33,T);mtzB(G,x-.33,4.3,F,x+.33,4.5,F+.33,T)}
 mtzB(G,-3.1,4.5,F,3.1,5.1,F+.32,T);for(let x=-2.8;x<2.9;x+=.6)mtzB(G,x-.1,4.6,F+.32,x+.1,5.0,F+.38,shade(T,.85));mtzB(G,-3.25,5.1,F,3.25,5.35,F+.52,T);
 putGB(G,P_arco(1.5,2.4,MAD,T,1),0,0,F+.1,0,1);for(const s of[-1,1]){putGB(G,P_arco(.7,1.0,0x7a6a58,T),s*1.95,1.8,F+.02,0,1);putGB(G,P_estatua(0xf2ece0),s*1.95,1.82,F+.22,0,.68)}
 mtzB(G,-1.9,5.35,F-.4,1.9,8.0,F,CW);for(const s of[-1,1]){mtzB(G,s*1.65-.2,5.35,F,s*1.65+.2,7.8,F+.2,T);
  tubeG(G,[[s*1.85,5.4,F+.05],[s*2.4,5.55,F+.05],[s*2.85,5.95,F+.05],[s*2.6,6.3,F+.05],[s*2.1,6.6,F+.05],[s*1.85,7.0,F+.05]],[.3,.28,.25,.2,.16,.14],CW,6);ellG(G,s*2.75,6.0,F+.1,.18,.18,.12,T,6,3)}
 tubeG(G,arcPts(.45,6.5,10).concat(arcPts(.45,6.5,10).map(p=>[-p[0],13-p[1]])).map(p=>[p[0],p[1],F+.05]),.09,T,4);ellG(G,0,6.5,F,.38,.38,.04,VID,8,3);
 mtzB(G,-2.0,7.8,F-.4,2.0,8.05,F+.3,T);
 /* espadaña con campana */
 mtzB(G,-1.1,8.05,F-.35,-.55,9.9,F,CW);mtzB(G,.55,8.05,F-.35,1.1,9.9,F,CW);putGB(G,P_arcada(1.1,1.0,1.85,.35,CW,T),0,8.05,F-.175,0,1);
 putGB(G,P_campana(),0,8.45,F-.175,0,.8);fronton(G,-1.25,1.25,9.9,.8,F,CW,T,.35);putGB(G,P_cruz(HI,.8),0,10.75,F-.17,0,1);for(const s of[-1,1])ellG(G,s*1.15,10.05,F-.17,.14,.14,.14,T,6,4)}
mtzHito('monserrate',C=>{const M=marco(C,MTZ_YAW[MON.cara]),pm=ladoDe(M,MON.mirador),{r}=C;mtzSuelo(C);const g=new GB(),PIE=0xb7ab90,HIER=0x7fb85a;
 pb(g,0,.16,0,32,.02,32,0x8fb85a);
 for(let k=0;k<=MON.n;k++){const a=monA(k),y0=k?monH(k-1):.16,y1=monH(k);prisma(g,oct(a),y0-.02,y1,k%3===2?shade(PIE,.9):PIE,false);prisma(g,oct(a-.12),y1,y1+.02,k===MON.n?0xd8ccb0:HIER);
  const b=a*.4142,c=a*.7071;M.col(-a,-b,a,b,y1);M.col(-b,-a,b,a,y1);M.col(-c,-c,c,c,y1)}
 const top=monH(MON.n),aT=monA(MON.n);
 /* escalinata al este (frente de la ermita) con zancas y farolas */
 for(let k=0;k<=MON.n;k++){const a=monA(k),a2=k<MON.n?monA(k+1):a-.85;mtzB(g,-1.3,monH(k)-.06,a2,1.3,monH(k)+.015,a+.04,0xeee6d2)}
 for(const s of[-1,1]){viga(g,[s*1.45,.6,MON.a0+.2],[s*1.45,top+.4,aT],.25,.5,T);for(const k of[1,4,7])putGB(g,P_urna(),s*1.45,monH(k)+.25,monA(k)-.4,0,.7)}
 for(const k of[2,6])for(const s of[-1,1])if(pOK(C.cx,C.cz,4.5,'lamp'))putGB(g,mtzFarola(),s*1.8,monH(k),monA(k)-.45,0,.85);
 /* palmas reales y arbustos en las terrazas */
 for(const[a,d]of[[.3,13.2],[1.1,12.4],[2.0,13],[2.7,11.8],[3.5,12.8],[4.3,12.2],[5.1,13.1],[5.8,12.5],[1.6,10.4],[4.7,10.2]]){const x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.4&&z>0)continue;
  const y=monAlt(x,z);if(pOK(C.cx+x,C.cz+z,12,'palm')){putGB(g,mtzPalmaReal(),x,y,z,a*3,.62+((a*10|0)%3)*.08);M.col(x-.3,z-.3,x+.3,z+.3,y+6)}}
 for(let k=0;k<14;k++){const a=k/14*6.283+.2,d=9.3+(k%3)*1.7,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<2.4&&z>0)continue;ellG(g,x,monAlt(x,z)+.25,z,.7,.5,.7,k%2?0x4f8f34:0x5fa03c,7,4,.25,k)}
 /* explanada de la cumbre: losas, bancos y mirador con balaustrada */
 for(let z=-6;z<=6;z+=3)mtzB(g,-aT+.4,top+.02,z-.05,aT-.4,top+.035,z+.05,0xc9bea4);
 const mx=pm*aT,xm=pm*(aT+2.2);prisma(g,[[mx,-3.2],[mx+pm*1.4,-3.2],[xm,-1.6],[xm,1.6],[mx+pm*1.4,3.2],[mx,3.2]],.16,top+.02,PIE,0xd8ccb0);
 M.col(Math.min(mx,xm),-3.2,Math.max(mx,xm),3.2,top+.02);
 const bal=[[mx,-3.2],[mx+pm*1.4,-3.2],[xm,-1.6],[xm,1.6],[mx+pm*1.4,3.2],[mx,3.2]];for(let k=0;k<bal.length-1;k++){const p=bal[k],q=bal[k+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
  putGB(g,P_bal(L),(p[0]+q[0])/2,top,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1])+Math.PI/2,1);M.col(Math.min(p[0],q[0])-.15,Math.min(p[1],q[1])-.15,Math.max(p[0],q[0])+.15,Math.max(p[1],q[1])+.15,top+.95)}
 for(const p of bal)putGB(g,P_urna(),p[0],top+.83,p[1],0,.7);
 for(const z of[-2,2])putGB(g,mtzBanco(),pm*(aT-1.4),top,z,pm>0?-Math.PI/2:Math.PI/2,1);
 for(const x of[-5,5])if(pOK(C.cx+x,C.cz+5,4.5,'lamp'))putGB(g,mtzFarola(),x*.9,top,5.6,0,.9);
 const p0=M.w(0,0);putGB(C.PG,g,p0[0],0,p0[1],M.yaw,1);
 const ex=-pm*2.2;M.edif(ex-3.1,-5.3,ex+3.1,5.3,top+6.2,MON.col,G=>{const h=new GB();ermitaGB(h);putGB(G,h,ex,top,-1.6+1.6,0,1)})});
/* ============================ CASTILLO DE SAN SEVERINO ============================ */
const SEV={cara:'o',col:0xcdb994,osc:0xa89574};
function sevCortina(G,x0,x1,z0,z1,lado){const P=SEV.col,y1=4.4,yc=3.4;const poly=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
 const up=prismaT(G,poly,.16,yc,P,.35,false);prisma(G,up,yc,y1,P,0xb3a07c);
 const o={n:[0,-1],s:[0,1],e:[1,0],o:[-1,0]}[lado],xs=o[0]>0?up[1][0]:o[0]<0?up[0][0]:0,zs=o[1]>0?up[2][1]:o[1]<0?up[0][1]:0;
 if(o[0])tubeG(G,[[xs+o[0]*.06,yc,up[0][1]],[xs+o[0]*.06,yc,up[2][1]]],.13,T,5);else tubeG(G,[[up[0][0],yc,zs+o[1]*.06],[up[1][0],yc,zs+o[1]*.06]],.13,T,5);
 if(o[0])mtzB(G,xs-(o[0]>0?.7:0),y1,up[0][1],xs+(o[0]<0?.7:0),y1+1,up[2][1],P);else mtzB(G,up[0][0],y1,zs-(o[1]>0?.7:0),up[1][0],y1+1,zs+(o[1]<0?.7:0),P);
 /* bóvedas (casamatas) hacia el patio */
 const ins=[-o[0],-o[1]],ix=o[0]>0?x0:o[0]<0?x1:0,iz=o[1]>0?z0:o[1]<0?z1:0,len=o[0]?z1-z0:x1-x0,n=Math.max(1,Math.round(len/2.6));
 const sx0=o[0]?ix:x0,sx1=o[0]?ix+ins[0]*.45:x1,sz0=o[0]?z0:iz,sz1=o[0]?z1:iz+ins[1]*.45;mtzB(G,Math.min(sx0,sx1),.16,Math.min(sz0,sz1),Math.max(sx0,sx1),3.1,Math.max(sz0,sz1),shade(P,.95));
 mtzB(G,Math.min(sx0,sx1)-.05,2.85,Math.min(sz0,sz1)-.05,Math.max(sx0,sx1)+.05,3.1,Math.max(sz0,sz1)+.05,T);
 for(let k=0;k<n;k++){const t=(k+.5)/n,px=o[0]?ix+ins[0]*.45:x0+t*(x1-x0),pz=o[0]?z0+t*(z1-z0):iz+ins[1]*.45;putGB(G,P_arco(1.2,1.4,0x3a3430,T,0),px,.16,pz,Math.atan2(ins[0],ins[1]),1)}}
function sevBaluarte(G,sx,sz){const P=SEV.col,y1=4.4,yc=3.4,Q=[[4.5,4.5],[9.5,4.5],[12.5,12.5],[4.5,9.5]].map(p=>[p[0]*sx,p[1]*sz]);
 const up=prismaT(G,Q,.16,yc,P,.4,false);prisma(G,up,yc,y1,P,0xb3a07c);
 const lr=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],cx=(up[0][0]+up[2][0])/2,cz=(up[0][1]+up[2][1])/2;
 for(const[p,q,fr]of[[lr(up[0],up[1],.45),up[1],0],[up[1],up[2],1],[up[2],up[3],1],[up[3],lr(up[3],up[0],.55),0]]){tubeG(G,[[p[0],yc,p[1]],[q[0],yc,q[1]]],.13,T,5);
  const L=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L;let nx=dz,nz=-dx;if(nx*(p[0]-cx)+nz*(p[1]-cz)<0){nx=-nx;nz=-nz}const ix=-nx*.35,iz=-nz*.35;
  const nm=fr?Math.max(2,Math.round(L/1.8)):1;for(let m=0;m<nm;m++){const t0=fr?(m+.18)/nm:0,t1=fr?(m+.82)/nm:1;
   const a=[p[0]+dx*L*t0+ix,p[1]+dz*L*t0+iz],b=[p[0]+dx*L*t1+ix,p[1]+dz*L*t1+iz];viga(G,[a[0],y1+.5,a[1]],[b[0],y1+.5,b[1]],.7,1,P)}}
 const t=up[2],c0=[(up[0][0]+up[2][0])/2,(up[0][1]+up[2][1])/2],d=Math.hypot(t[0]-c0[0],t[1]-c0[1]);putGB(G,P_garita(P),t[0]+(t[0]-c0[0])/d*.15,y1+.0,t[1]+(t[1]-c0[1])/d*.15,0,1);
 for(const f of[.45,.7]){const x=up[0][0]+(up[2][0]-up[0][0])*f,z=up[0][1]+(up[2][1]-up[0][1])*f;putGB(G,P_canon(),x,y1,z,Math.atan2(sx,sz)+(f<.5?.5:-.5)*sx*sz,1)}}
mtzHito('san_severino',C=>{const M=marco(C,MTZ_YAW[SEV.cara]),P=SEV.col;mtzSuelo(C);const g=new GB();
 pb(g,0,.16,0,31.2,.02,31.2,0x86ab52);pb(g,0,.16,0,24,.035,24,0x759a48);pb(g,0,.16,0,9,.05,9,0xcbbd9c);
 /* contraescarpa del foso, con hueco para el puente */
 for(const[x0,z0,x1,z1]of[[-15.6,-15.6,15.6,-15],[-15.6,15,-1.6,15.6],[1.6,15,15.6,15.6],[-15.6,-15,-15,15],[15,-15,15.6,15]]){mtzB(g,x0,.16,z0,x1,1.05,z1,SEV.osc);mtzB(g,x0-.05,1.05,z0-.05,x1+.05,1.2,z1+.05,T);M.col(x0,z0,x1,z1,1.2)}
 /* puente de mampostería y tramo levadizo de madera */
 for(const z of[9,12])prisma(g,[[-1.3,z-.6],[1.3,z-.6],[1.3,z+.6],[-1.3,z+.6]],.16,.55,SEV.osc);
 mtzB(g,-1.25,.3,7,1.25,.43,15.4,0x8a6a44);for(let z=7.2;z<15.3;z+=.4)mtzB(g,-1.25,.43,z,1.25,.45,z+.3,0x9a7a50);
 for(const s of[-1,1]){for(let z=7.4;z<15.4;z+=1.6)mtzB(g,s*1.2-.06,.45,z-.06,s*1.2+.06,1.4,z+.06,MAD);mtzB(g,s*1.2-.05,1.3,7.3,s*1.2+.05,1.4,15.4,MAD);
  tubeG(g,[[s*1.0,4.0,7.05],[s*1.05,2.4,8.6],[s*1.1,.7,10.2]],.05,HI,4)}
 M.col(-1.3,7,1.3,15.4,.45);
 /* patio de armas: aljibe con brocal y arco de hierro */
 latheG(g,[[0,.16],[.95,.16],[.95,.95],[.75,.95],[.75,.2],[0,.2]],MTZ.piedra,10);tubeG(g,[[-.85,.9,0],[-.85,2.3,0],[-.4,2.8,0],[.4,2.8,0],[.85,2.3,0],[.85,.9,0]],.05,HI,4);ellG(g,0,2.6,0,.14,.14,.05,HI,6,3);M.col(-.95,-.95,.95,.95,.95);
 for(const s of[-1,1])putGB(g,P_canon(),s*2.6,.16,-2.8,Math.PI,1);
 const p0=M.w(0,0);putGB(C.PG,g,p0[0],0,p0[1],M.yaw,1);
 /* cortinas (la del frente +z partida por la puerta) */
 M.edif(4.5,-4.5,7,4.5,5.4,P,G=>sevCortina(G,4.5,7,-4.5,4.5,'e'));
 M.edif(-7,-4.5,-4.5,4.5,5.4,P,G=>sevCortina(G,-7,-4.5,-4.5,4.5,'o'));
 M.edif(-4.5,-7,4.5,-4.5,5.4,P,G=>sevCortina(G,-4.5,4.5,-7,-4.5,'n'));
 M.edif(-4.5,4.5,-1.4,7,5.4,P,G=>sevCortina(G,-4.5,-1.4,4.5,7,'s'));
 M.edif(1.4,4.5,4.5,7,5.4,P,G=>{sevCortina(G,1.4,4.5,4.5,7,'s');
  /* portada: arco, pilastras, entablamento, escudo con corona y hojas de la puerta abiertas */
  putGB(G,P_arcada(2.8,2.2,4.4-.16,2.5,P,T),0,.16,5.75,0,1);mtzB(G,-1.45,3.8,4.5,1.45,4.4,7,P);mtzB(G,-1.45,4.4,6.0,1.45,5.4,6.7,P);
  for(const s of[-1,1]){mtzB(G,s*1.95-.3,.16,6.6,s*1.95+.3,4.3,7.25,T);mtzB(G,s*1.95-.4,.16,6.6,s*1.95+.4,.7,7.35,T);
   mtzB(G,s*1.35-(s>0?.12:0),.16,4.6,s*1.35+(s<0?.12:0),2.9,5.9,0x5a3a22)}
  mtzB(G,-2.5,4.3,6.6,2.5,4.75,7.45,T);mtzB(G,-1.4,4.75,6.7,1.4,6.0,7.1,P);ellG(G,0,5.35,7.12,.6,.62,.12,T,9,5);ellG(G,0,5.35,7.2,.42,.45,.08,0x8a3a2a,8,4);
  for(let k=-2;k<=2;k++)latheG(G,[[.06,5.95],[.09,6.15],[0,6.3]],0xd8b040,5,k*.18,7.15);fronton(G,-1.6,1.6,6.0,.7,7.1,P,T,.4)});
 for(const sx of[-1,1])for(const sz of[-1,1]){const Q=(a,b)=>[a*sx,b*sz];const a=Q(4.5,4.5),b=Q(9.8,9.8),t0=Q(9,9),t1=Q(11.3,11.3);
  M.edif(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),5.4,P,G=>sevBaluarte(G,sx,sz));
  M.col(Math.min(t0[0],t1[0]),Math.min(t0[1],t1[1]),Math.max(t0[0],t1[0]),Math.max(t0[1],t1[1]),5.4)}});
})();
