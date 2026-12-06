/* ARTÍFICE · MATANZAS — PUENTES CON NOMBRE y RIBERAS (ríos San Juan y Yumurí). Matanzas es «la Ciudad de los Puentes» (21 puentes).
   Fuentes consultadas (dic. 2026):
   - CubaPLUS «Bridges of the city of Matanzas» https://cubaplusmagazine.com/en/culture/heritage-traditions/bridges-city-matanzas.html
   - Cubamemorias «Puente General Sánchez Figueras o de San Luis» https://cubamemorias.com/puente-general-sanchez-figueras-o-de-san-luis
   - EcuRed «Puente de La Concordia» https://www.ecured.cu/Puente_de_La_Concordia · «Puente Sánchez Figueras» · «Puente Giratorio»
   - Lonely Planet «Puente Calixto García» https://www.lonelyplanet.com/points-of-interest/puente-calixto-garcia/486348
   - Structurae «Calixto García Bridge» (through truss, acero) y «Concordia Bridge» (deck arch, 1878)
   Lo que se modela (estilizado, sin letreros):
   - calixto_garcia (= tirry): río San Juan, 1899, acero, celosía de tablero inferior (through truss) tipo Pratt: dos vigas de celosía
     con postes extremos inclinados, montantes, diagonales, cordón superior, arriostramiento superior en X y pórticos con cartelas
     curvas; aceras voladas por fuera de las celosías; límite de peso (es centenario). El color exacto de la pintura no se pudo verificar.
   - concordia (= lacret, hoy «General José Lacret Morlot»): río Yumurí, une Versalles con el centro; 1875–1878, arquitecto Pedro
     Celestino del Pandal, arcos rebajados de hierro dulce de 36 m (de tablero superior, sobre estribos de sillería). En sus entradas,
     cuatro columnas cilíndricas de piedra «triunfales» (se regalan réplicas en miniatura). Aquí: las 4 columnas con pedestal, fuste,
     capitel y remate con farol (el farol es suposición), baranda de hierro fundido con aros, impostas de cantería y el canto del arco
     de hierro con enjutas de aros a los lados del tablero.
   - sanchez_figueras (= san_luis): río San Juan, 16-ago-1916, ing. Conrado Martínez; primer puente de hormigón armado de la provincia;
     un tramo de 50 m con DOS ARCOS PARABÓLICOS (flecha 10 m) por encima del tablero, tablero colgado de péndolas verticales y tirante
     horizontal; calzada de 6 m de adoquín de granito y aceras de 2,30 m a cada lado (por fuera de los arcos); balaustrada de 1,20 m con
     pilarcitos cada 2 m y paneles con relieve; farolas sobre columnas ligeras de hormigón en los accesos. Une el centro con Pueblo Nuevo
     (calle 24 de Febrero / Calzada de San Luis).
   - giratorio: desembocadura del San Juan, 1904, de hierro, antes giraba (ya no): celosía baja (pony truss) Warren, tambor-pivote
     central con cabina de maniobra elevada, vía férrea en el tablero.
   - hierro_yumuri: el «Puente de Hierro» sobre el Yumurí, por donde pasan los trenes de carga al puerto: celosía Warren de tablero
     inferior, pintada de negro, con vía.
   - guiteras / viaducto: el viaducto Antonio Guiteras real está en Canímar (fuera del centro); por si el cartógrafo lo usa: puente
     moderno de hormigón con pretil y tubo metálico, farolas de brazo y línea central.
   - bailen: no se encontró fuente; puente genérico de piedra con balaustres y pilastras.
   Coordenadas: el núcleo (mtzRioEW) llama mtzPuenteTipo(nombre)(C,xb0,xb1,z0,z1,eje) dibujando SIEMPRE como si el río corriera a lo
   largo de x y el puente fuera a lo largo de z (para sectores 'rio_ns' el núcleo rota todo). El tablero queda a nivel de calle (y≈0). */

/* ---------- utilidades ---------- */
const MTZPU={acero:0x56707f,acero2:0x3f525e,negro:0x2b2d33,hormigon:0xddd5c2,horm2:0xc4baa4,canteria:0xd2c29e,adoq:0x8f8b84,asfalto:0x4a4a4e,
 hierroF:0x2e3a36,crema:0xf3ead2,madera:0x8a5a32};
function mtzPuQuad(G,a,b,c,d,n,col,k){const cc=rgb(col).map(v=>v*(k||1)),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
 const g=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const L=Math.hypot(...n)||1,nn=n.map(q=>q/L);
 if(g[0]*nn[0]+g[1]*nn[1]+g[2]*nn[2]>=0)G.q([a,b,c,d],nn,[cc,cc,cc,cc],null);else G.q([a,d,c,b],nn,[cc,cc,cc,cc],null)}
/* viga orientada de sección w (lateral) × h (vertical) entre a y b */
function mtzPuVig(G,a,b,w,h,col){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d)||1;d[0]/=L;d[1]/=L;d[2]/=L;
 let s=[d[1]*0-d[2]*1,d[2]*0-d[0]*0,d[0]*1-d[1]*0];let sl=Math.hypot(...s);if(sl<.15){s=[1,0,0];sl=1}s=s.map(q=>q/sl);
 const u=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];const P=(o,i,j)=>[o[0]+s[0]*i*w/2+u[0]*j*h/2,o[1]+s[1]*i*w/2+u[1]*j*h/2,o[2]+s[2]*i*w/2+u[2]*j*h/2];
 const sh=n=>.8+.2*(n[1]*.5+.5)-(Math.abs(n[0])>.5?.06:0);
 for(const[i0,j0,i1,j1,n]of[[1,-1,1,1,s],[-1,1,-1,-1,s.map(q=>-q)],[1,1,-1,1,u],[-1,-1,1,-1,u.map(q=>-q)]])mtzPuQuad(G,P(a,i0,j0),P(b,i0,j0),P(b,i1,j1),P(a,i1,j1),n,col,sh(n));
 for(const[o,sg]of[[a,-1],[b,1]])mtzPuQuad(G,P(o,-1,-1),P(o,1,-1),P(o,1,1),P(o,-1,1),d.map(q=>q*sg),col,.85)}
/* calzada con franjas (adoquín o asfalto) */
function mtzPuCalzada(C,x0,x1,z0,z1,col,paso){paso=paso||.9;let k=0;for(let z=z0;z<z1-.01;z+=paso,k++){const z2=Math.min(z1,z+paso),c=shade(col,k%2?.93:1.02);
 mtzPuQuad(C.PG,[x0,.025,z],[x1,.025,z],[x1,.025,z2],[x0,.025,z2],[0,1,0],c)}}
/* frentes laterales del tablero (impostas) y estribos de cantería en las 4 esquinas */
function mtzPuImposta(C,xb0,xb1,z0,z1,col,h){h=h||.5;for(const[x,s]of[[xb0,-1],[xb1,1]]){mtzB(C.PG,Math.min(x,x+s*.3),-.6,z0,Math.max(x,x+s*.3),h,z1,col);
 mtzB(C.PG,Math.min(x,x+s*.42),h-.12,z0,Math.max(x,x+s*.42),h,z1,shade(col,1.06))}}
function mtzPuEstribos(C,xb0,xb1,z0,z1,col,h){for(const x of[xb0,xb1])for(const z of[z0,z1]){const s=x===xb0?-1:1,t=z===z0?-1:1;
 mtzB(C.PG,Math.min(x,x+s*.7),-.5,Math.min(z,z+t*.9),Math.max(x,x+s*.7),h||.9,Math.max(z,z-t*.4),col||MTZPU.canteria)}}
const mtzPuCol=(C,x0,x1,z0,z1,h)=>C.boxes.push({x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1),h:h||1.2});

/* ---------- piezas cacheadas ---------- */
/* baranda de hierro fundido con aros (Concordia), tramo de 2 m a lo largo de z local */
function mtzPuBarandaAros(){return scu('mtzPuBarAro',G=>{const H=MTZPU.hierroF;mtzB(G,-.07,1.02,-1,.07,1.12,1,H);mtzB(G,-.05,.16,-1,.05,.24,1,H);mtzB(G,-.05,.9,-1,.05,.95,1,H);
 mtzB(G,-.09,.16,-1,.09,1.2,-.88,H);latheG(G,[[0,1.2],[.09,1.2],[.06,1.3],[0,1.36]],H,6,0,-.94);
 for(const z of[-.5,.5]){const p=[];for(let k=0;k<=10;k++){const a=k/10*6.2832;p.push([0,.57+Math.cos(a)*.29,z+Math.sin(a)*.29])}tubeG(G,p,.028,H,4);
  const q=[];for(let k=0;k<=6;k++){const a=k/6*6.2832;q.push([0,.57+Math.cos(a)*.11,z+Math.sin(a)*.11])}tubeG(G,q,.022,H,3)}
 for(const z of[-.02,.02])mtzB(G,-.03,.24,z-.02,.03,.9,z+.02,H)})}
/* balaustrada de hormigón (Sánchez Figueras): pilarcito cada 2 m y panel con relieve; tramo de 2 m */
function mtzPuBalHorm(){return scu('mtzPuBalH',G=>{const c=MTZPU.hormigon,c2=MTZPU.horm2;mtzB(G,-.2,.16,-1,.2,.36,1,c2);mtzB(G,-.18,1.02,-1,.18,1.18,1,c);mtzB(G,-.21,1.12,-1,.21,1.2,1,shade(c,1.04));
 mtzB(G,-.22,.16,-1,.22,1.28,-.72,c);mtzB(G,-.25,1.22,-1.03,.25,1.32,-.69,shade(c,1.04));mtzB(G,-.13,.36,-.72,.13,1.02,.72,c2);
 for(const s of[-1,1]){mtzB(G,s*.13-.03,.44,-.6,s*.13+.03,.94,.6,c);mtzB(G,s*.16-.03,.6,-.25,s*.16+.03,.78,.25,shade(c,1.05));latheG(G,[[0,.56],[.12,.6],[.12,.82],[0,.86]],c,6,s*.16,0)}})}
/* balaustrada de piedra con balaustres torneados (genérico 'bailen'); tramo de 2 m */
function mtzPuBalPiedra(){return scu('mtzPuBalP',G=>{const c=MTZPU.canteria,t=MTZ.trim;mtzB(G,-.24,.16,-1,.24,.36,1,c);mtzB(G,-.24,.96,-1,.24,1.08,1,t);mtzB(G,-.26,.16,-1,.26,1.16,-.7,c);mtzB(G,-.28,1.16,-1.02,.28,1.24,-.68,t);
 for(let z=-.5;z<.95;z+=.3)latheG(G,[[.07,.36],[.1,.42],[.06,.52],[.11,.7],[.06,.88],[.09,.96]],t,6,0,z)})}
/* baranda moderna: pretil de hormigón + tubo; tramo de 2 m */
function mtzPuBalModerna(){return scu('mtzPuBalM',G=>{mtzB(G,-.18,.16,-1,.18,.85,1,0xc9c6bf);mtzB(G,-.2,.85,-1,.2,.9,1,0xdedbd4);for(const z of[-.95])mtzB(G,-.04,.9,z-.04,.04,1.15,z+.04,0x8d949b);
 tubeG(G,[[0,1.15,-1],[0,1.15,1]],.045,0x9aa1a8,5)})}
/* columna triunfal de piedra de la Concordia (4 en las entradas) */
function mtzPuColTriunfal(){return scu('mtzPuColTr',G=>{const c=MTZPU.canteria,t=MTZ.trim,H=MTZ.hierro;
 mtzB(G,-.85,0,-.85,.85,.35,.85,shade(c,.92));mtzB(G,-.7,.35,-.7,.7,1.9,.7,c);mtzB(G,-.8,1.9,-.8,.8,2.1,.8,t);mtzB(G,-.6,.6,-.72,.6,1.6,-.69,shade(c,1.06));mtzB(G,-.6,.6,.69,.6,1.6,.72,shade(c,1.06));
 mtzB(G,-.72,.6,-.6,-.69,1.6,.6,shade(c,1.06));mtzB(G,.69,.6,-.6,.72,1.6,.6,shade(c,1.06));
 latheG(G,[[0,2.1],[.62,2.1],[.62,2.25],[.55,2.32],[.58,2.42],[.5,2.5],[.48,4.5],[.42,6.6],[.46,6.68],[.5,6.75],[.62,6.95],[0,6.95]],c,10);
 for(let k=0;k<10;k++){const a=k/10*6.2832+.31;mtzPuVig(G,[Math.cos(a)*.47,2.6,Math.sin(a)*.47],[Math.cos(a)*.43,6.5,Math.sin(a)*.43],.06,.06,shade(c,.86))}
 mtzB(G,-.72,6.95,-.72,.72,7.2,.72,t);latheG(G,[[0,7.2],[.4,7.2],[.48,7.45],[.3,7.6],[.18,7.75],[0,7.8]],t,8);
 latheG(G,[[0,7.75],[.08,7.75],[.06,8.6],[0,8.62]],H,6);for(let k=0;k<4;k++){const a=k*1.5708+.785,x=Math.cos(a)*.55,z=Math.sin(a)*.55;tubeG(G,[[0,8.2,0],[x*.6,8.35,z*.6],[x,8.3,z]],.035,H,4);
  latheG(G,[[0,8.12],[.1,8.18],[.13,8.45],[.09,8.6],[0,8.68]],0xfff3c8,6,x,z);latheG(G,[[0,8.6],[.11,8.6],[0,8.75]],H,6,x,z)}
 latheG(G,[[0,8.6],[.15,8.7],[.18,9],[.12,9.2],[0,9.3]],0xfff3c8,6);latheG(G,[[0,9.2],[.16,9.22],[0,9.45]],H,6)})}
/* farola de columna ligera de hormigón con globo (accesos de Sánchez Figueras) */
function mtzPuFarolaHorm(){return scu('mtzPuFarH',G=>{const c=MTZPU.hormigon;mtzB(G,-.3,0,-.3,.3,.9,.3,c);mtzB(G,-.34,.9,-.34,.34,1,.34,shade(c,1.05));
 latheG(G,[[.18,1],[.15,1.2],[.12,3.6],[.16,3.7],[.2,3.75],[0,3.78]],c,8);ellG(G,0,4.05,0,.3,.32,.3,0xfff3c8,8,5);latheG(G,[[0,4.3],[.1,4.32],[0,4.45]],MTZ.hierro,6)})}
/* farola moderna de brazo */
function mtzPuFarolaMod(){return scu('mtzPuFarM',G=>{latheG(G,[[.16,0],[.12,.3],[.07,6.2],[0,6.25]],0x8d949b,6);tubeG(G,[[0,6,0],[.4,6.35,0],[1.4,6.4,0]],.05,0x8d949b,5);
 mtzB(G,1.2,6.2,-.17,1.9,6.42,.17,0x6b7278);mtzB(G,1.25,6.17,-.13,1.85,6.2,.13,0xfff3c8)})}
/* bote de pesca de madera (casco abierto facetado) a lo largo de x, proa en +x */
function mtzPuBote(col,franja){return scu('mtzPuBote'+col+'_'+franja,G=>{const N=7,len=4.2,pts=[];
 for(let k=0;k<=N;k++){const t=k/N,x=-len/2+t*len,w=k===N?.04:.85*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.05+.12)),.6)*(k===0?.75:1),hs=.55+.25*Math.pow(t,3),d=.6*(k===N?.5:1);
  const S=[];for(let j=0;j<=4;j++){const th=-Math.PI/2+j/4*Math.PI;S.push([x,hs-d*Math.cos(th)*(1-.2*Math.abs(Math.sin(th))),w*Math.sin(th)])}pts.push(S)}
 for(let k=0;k<N;k++)for(let j=0;j<4;j++){const a=pts[k][j],b=pts[k+1][j],c=pts[k+1][j+1],d=pts[k][j+1],cz=(a[2]+b[2]+c[2]+d[2])/4,cy=(a[1]+b[1]+c[1]+d[1])/4;
  const n=[0,cy<.3?-1:-.2,cz];const out=(a[1]+d[1])/2>.38?(franja&&(a[1]+d[1])/2<.5?franja:col):col;mtzPuQuad(G,a,b,c,d,[n[0],n[1],n[2]*2],out,1);mtzPuQuad(G,a,b,c,d,[0,1,-cz],MTZPU.madera,.8)}
 const S0=pts[0];for(let j=0;j<4;j++)mtzPuQuad(G,S0[j],S0[j+1],[S0[j+1][0],S0[j+1][1],0],[S0[j][0],S0[j][1],0],[-1,0,0],col,.9);
 for(const j of[0,4]){const p=pts.map(S=>[S[j][0],S[j][1]+.04,S[j][2]]);tubeG(G,p,.05,MTZ.trim,4)}
 for(const x of[-.9,.5])mtzB(G,x-.15,.35,-.7,x+.15,.42,.7,MTZPU.madera);
 tubeG(G,[[-.4,.5,-.5],[.9,.62,-1.4]],.03,0xc9a36a,3);tubeG(G,[[-.4,.5,.5],[-1.6,.6,1.2]],.03,0xc9a36a,3)})}
function mtzPuBolardo(){return scu('mtzPuBol',G=>latheG(G,[[0,0],[.16,0],[.14,.08],[.1,.2],[.1,.34],[.16,.4],[.12,.46],[0,.48]],MTZ.hierro,7))}
function mtzPuJardinera(){return scu('mtzPuJard',G=>{mtzB(G,-.9,0,-.45,.9,.5,.45,MTZPU.canteria);mtzB(G,-.98,.5,-.52,.98,.6,.52,MTZ.trim);mtzB(G,-.8,.55,-.36,.8,.62,.36,0x5a3d26);
 ellG(G,-.45,.85,0,.48,.38,.36,0x4f9a3c,7,4,.3,3);ellG(G,.4,.9,.05,.5,.42,.36,0x5fae46,7,4,.3,5);for(const x of[-.5,.1,.55])ellG(G,x,1.2,0,.1,.1,.1,[0xe24a6a,0xf2d16b,0xe8732c][((x+1)*3|0)%3],5,3)})}

/* ---------- 1. CALIXTO GARCÍA (Tirry): celosía Pratt de acero de tablero inferior, 1899 ---------- */
function mtzPuenteCalixto(C,xb0,xb1,z0,z1){const PG=C.PG,A=MTZPU.acero,A2=MTZPU.acero2,H=6.2,P=3,N=Math.round((z1-z0)/P),pz=(z1-z0)/N,ac=1.2;
 mtzPuImposta(C,xb0,xb1,z0,z1,A2,.35);mtzPuEstribos(C,xb0,xb1,z0,z1,MTZPU.canteria,.8);
 mtzPuCalzada(C,xb0+ac+.1,xb1-ac-.1,z0,z1,MTZPU.asfalto,1.2);
 for(const s of[-1,1]){const xe=s<0?xb0:xb1,xt=xe-s*(ac+.05);/* acera volada exterior + baranda de celosía */
  mtzB(PG,Math.min(xe,xt),0,z0,Math.max(xe,xt),.16,z1,0xbdb6a6);mtzB(PG,Math.min(xe,xe-s*.08),.16,z0,Math.max(xe,xe-s*.08),1.1,z0+.08,A2);
  mtzB(PG,Math.min(xe,xe-s*.1),1.02,z0,Math.max(xe,xe-s*.1),1.1,z1,A);mtzB(PG,Math.min(xe,xe-s*.08),.16,z0,Math.max(xe,xe-s*.08),.26,z1,A);
  for(let z=z0;z<z1-.1;z+=.75){mtzPuVig(PG,[xe-s*.04,.26,z],[xe-s*.04,1.02,z+.75],.04,.05,A2);mtzPuVig(PG,[xe-s*.04,1.02,z],[xe-s*.04,.26,z+.75],.04,.05,A2)}
  for(let z=z0;z<=z1+.01;z+=pz)mtzB(PG,xe-s*.1-.06,.16,z-.06,xe-s*.1+.06,1.16,z+.06,A2);
  mtzPuCol(C,xe-s*.15,xe+s*.05,z0,z1,1.2);
  /* celosía Pratt */
  const x=xt-s*.12,bot=z=>[x,.55,z],top=z=>[x,H,z];
  mtzB(PG,x-.2,0,z0-.3,x+.2,.75,z1+.3,A);mtzB(PG,x-.24,.68,z0-.3,x+.24,.78,z1+.3,A2);mtzPuCol(C,x-.25,x+.25,z0,z1,6.5);
  mtzPuVig(PG,bot(z0),top(z0+pz),.42,.42,A);mtzPuVig(PG,bot(z1),top(z1-pz),.42,.42,A);mtzPuVig(PG,top(z0+pz),top(z1-pz),.46,.42,A);
  mtzB(PG,x-.26,H+.2,z0+pz-.1,x+.26,H+.27,z1-pz+.1,A2);
  for(let k=1;k<N;k++){const z=z0+k*pz;mtzPuVig(PG,bot(z),top(z),.3,.22,A);mtzB(PG,x-.24,.4,z-.35,x+.24,1.05,z+.35,A2);mtzB(PG,x-.24,H-.5,z-.4,x+.24,H+.15,z+.4,A2);
   for(let y=1.6;y<H-.7;y+=1.1)mtzB(PG,x-.17,y,z-.18,x+.17,y+.08,z+.18,A2)}
  for(let k=1;k<N-1;k++){const za=z0+k*pz,zb=za+pz;if(za+pz/2<(z0+z1)/2)mtzPuVig(PG,top(za),bot(zb),.26,.16,A2);else mtzPuVig(PG,top(zb),bot(za),.26,.16,A2)}
  {const zm=(z0+z1)/2;if(N%2===0){mtzPuVig(PG,top(zm-pz),bot(zm),.14,.1,A2);mtzPuVig(PG,top(zm+pz),bot(zm),.14,.1,A2)}}
  for(const z of[z0,z1])mtzB(PG,x-.3,0,z-.5,x+.3,.85,z+.5,A2);
  /* farolas en los extremos de la acera */
  for(const z of[z0+.5,z1-.5])putGB(PG,mtzFarola(),(xe+xt)/2,.16,z,0,.85)}
 /* arriostramiento superior: travesaños en cada nudo y cruces de San Andrés */
 const xa=xb0+ac+.17,xc=xb1-ac-.17;
 for(let k=1;k<N;k++){const z=z0+k*pz;mtzPuVig(PG,[xa,H-.05,z],[xc,H-.05,z],.24,.36,A);if(k<N-1){mtzPuVig(PG,[xa,H+.12,z],[xc,H+.12,z+pz],.12,.08,A2);mtzPuVig(PG,[xc,H+.12,z],[xa,H+.12,z+pz],.12,.08,A2)}}
 /* pórticos de entrada: dintel, cartelas curvas y placa con florón (sin letreros) */
 for(const[zp,zq]of[[z0+pz*.88,z0+pz*.66],[z1-pz*.88,z1-pz*.66]]){const yp=.55+(H-.55)*.88,yq=.55+(H-.55)*.66;
  mtzPuVig(PG,[xa,yp,zp],[xc,yp,zp],.3,.5,A);mtzPuVig(PG,[xa,yq,zq],[xc,yq,zq],.2,.2,A2);
  const xm=(xa+xc)/2,ar=[];for(let k=0;k<=12;k++){const t=k/12,xx=xa+.25+t*(xc-xa-.5),dy=Math.pow(Math.abs(t-.5)*2,1.6);ar.push([xx,yq-.15-(1-dy)*.55-.0,zq])}tubeG(PG,ar,.1,A2,5);
  for(let k=1;k<12;k+=2){const p=ar[k];mtzPuVig(PG,[p[0],p[1],zq],[p[0],yq,zq],.06,.06,A2)}
  mtzB(PG,xm-1.2,yp+.25,zp-.06,xm+1.2,yp+1.05,zp+.06,A);latheG(PG,[[0,yp+1.05],[.35,yp+1.1],[.2,yp+1.4],[0,yp+1.55]],A2,6,xm,zp);
  for(const s of[-1,1])ellG(PG,xm+s*.7,yp+.65,zp,.22,.22,.1,A2,6,3)}}

/* ---------- 2. LA CONCORDIA (José Lacret Morlot): arcos de hierro dulce de tablero superior, 4 columnas triunfales, 1878 ---------- */
function mtzPuenteConcordia(C,xb0,xb1,z0,z1){const PG=C.PG,H=MTZPU.hierroF,ac=1.4,zm=(z0+z1)/2,L=z1-z0;
 mtzPuCalzada(C,xb0+ac,xb1-ac,z0,z1,MTZPU.adoq,.7);
 for(const s of[-1,1]){const xe=s<0?xb0:xb1,xi=xe-s*ac;mtzB(PG,Math.min(xe,xi),0,z0,Math.max(xe,xi),.16,z1,0xd8ceb6);mtzB(PG,Math.min(xi,xi+s*.14),0,z0,Math.max(xi,xi+s*.14),.19,z1,MTZ.trim);
  /* canto del arco rebajado de hierro y enjutas de aros, por fuera del tablero */
  const xo=xe+s*.12,arc=[];for(let k=0;k<=14;k++){const t=k/14,z=z0+t*L;arc.push([xo,-.45+.75*(1-Math.pow(2*t-1,2)),z])}
  mtzB(PG,Math.min(xe,xo+s*.1),-.6,z0,Math.max(xe,xo+s*.1),-.25,z1,shade(H,1.1));tubeG(PG,arc,.14,H,5);
  mtzB(PG,Math.min(xe,xe+s*.3),.12,z0,Math.max(xe,xe+s*.3),.34,z1,MTZPU.canteria);mtzB(PG,Math.min(xe,xe+s*.36),.3,z0,Math.max(xe,xe+s*.36),.38,z1,MTZ.trim);
  for(let z=z0+1;z<z1-.5;z+=1.5)mtzB(PG,Math.min(xe,xe+s*.33),.15,z-.06,Math.max(xe,xe+s*.33),.31,z+.06,shade(MTZPU.canteria,.88));
  /* baranda de hierro fundido con aros sobre zócalo */
  for(let z=z0+1;z<z1;z+=2)putGB(PG,mtzPuBarandaAros(),xe-s*.1,0,z,0,1);mtzB(PG,Math.min(xe,xe-s*.28),.12,z0,Math.max(xe,xe-s*.28),.2,z1,MTZPU.canteria);
  mtzPuCol(C,xe-s*.25,xe+s*.05,z0,z1,1.3);
  /* columnas triunfales a la entrada (sobre el estribo de sillería) */
  for(const t of[-1,1]){const z=t<0?z0-.95:z1+.95,x=xe-s*.55;mtzB(PG,Math.min(xe+s*.2,xe-s*1.4),-.5,Math.min(z-1.1,z+1.1),Math.max(xe+s*.2,xe-s*1.4),.18,Math.max(z-1.1,z+1.1),MTZPU.canteria);
   putGB(PG,mtzPuColTriunfal(),x,.18,z,0,.92);mtzPuCol(C,x-.8,x+.8,z-.8,z+.8,8)}}
 /* farolas de hierro a mitad del puente */
 for(const s of[-1,1])putGB(PG,mtzFarola(),(s<0?xb0+.45:xb1-.45),.16,zm,0,.8)}

/* ---------- 3. SÁNCHEZ FIGUERAS (de San Luis): dos arcos parabólicos de hormigón sobre el tablero, 1916 ---------- */
function mtzPuenteSanchez(C,xb0,xb1,z0,z1){const PG=C.PG,c=MTZPU.hormigon,c2=MTZPU.horm2,ac=1.45,zm=(z0+z1)/2,L=z1-z0,R=5.4,N=12;
 mtzPuImposta(C,xb0,xb1,z0,z1,c2,.3);mtzPuEstribos(C,xb0,xb1,z0,z1,c2,.6);
 mtzPuCalzada(C,xb0+ac+.25,xb1-ac-.25,z0,z1,MTZPU.adoq,.45);
 for(const s of[-1,1]){const xe=s<0?xb0:xb1,xr=xe-s*(ac+.05);
  mtzB(PG,Math.min(xe,xr),0,z0,Math.max(xe,xr),.16,z1,0xd4ccb8);for(let z=z0+1;z<z1;z+=2)putGB(PG,mtzPuBalHorm(),xe-s*.2,0,z,0,1);mtzPuCol(C,xe-s*.42,xe+s*.02,z0,z1,1.3);
  /* tirante horizontal (sirve de bordillo-parapeto entre acera y calzada) */
  mtzB(PG,xr-.25,0,z0-.4,xr+.25,.8,z1+.4,c);mtzB(PG,xr-.3,.72,z0-.4,xr+.3,.86,z1+.4,shade(c,1.04));mtzPuCol(C,xr-.3,xr+.3,z0,z1,1);
  /* arco parabólico (costilla) y péndolas */
  const y=z=>.8+R*(1-Math.pow((z-zm)/(L/2+.4),2)),pts=[];for(let k=0;k<=N;k++){const z=z0-.4+k*(L+.8)/N;pts.push([xr,y(z),z])}
  for(let k=0;k<N;k++)mtzPuVig(PG,pts[k],pts[k+1],.5,.75,c);for(let k=0;k<N;k++)mtzPuVig(PG,[xr,pts[k][1]+.42,pts[k][2]],[xr,pts[k+1][1]+.42,pts[k+1][2]],.6,.08,shade(c,1.05));
  for(let z=z0+2;z<z1-1.5;z+=2)mtzB(PG,xr-.09,.86,z-.09,xr+.09,y(z)-.3,z+.09,c2);
  for(const z of[z0-.4,z1+.4]){mtzB(PG,xr-.45,0,z-.6,xr+.45,1.6,z+.6,c2);mtzB(PG,xr-.5,1.5,z-.65,xr+.5,1.7,z+.65,c)}
  /* farolas sobre columnas ligeras de hormigón en los accesos */
  for(const z of[z0-1.2,z1+1.2]){putGB(PG,mtzPuFarolaHorm(),xe-s*.5,.16,z,0,1);mtzPuCol(C,xe-s*.5-.3,xe-s*.5+.3,z-.3,z+.3,4)}}
 /* travesaños superiores ligeros en la clave (los arcos son rígidos; dejan 6 m libres) */
 const xa=xb0+ac+.05,xc=xb1-ac-.05;for(const dz of[-1.6,1.6]){const z=zm+dz,yy=.8+R*(1-Math.pow(dz/(L/2+.4),2));mtzPuVig(PG,[xa,yy+.1,z],[xc,yy+.1,z],.3,.35,c)}}

/* ---------- 4. GIRATORIO (1904): celosía baja Warren, tambor-pivote y cabina de maniobra, vía férrea ---------- */
function mtzPuenteGiratorio(C,xb0,xb1,z0,z1){const PG=C.PG,A=0x4d5d55,A2=0x37433d,zm=(z0+z1)/2,L=z1-z0,h=2.3,ac=1.1;
 mtzPuImposta(C,xb0,xb1,z0,z1,A2,.3);mtzPuEstribos(C,xb0,xb1,z0,z1,MTZPU.canteria,.7);mtzPuCalzada(C,xb0+ac+.3,xb1-ac-.3,z0,z1,0x5d5a55,1);
 const xm=(xb0+xb1)/2;for(const dx of[-.72,.72])mtzB(PG,xm+dx-.04,.02,z0,xm+dx+.04,.1,z1,0x9a9ea3);for(let z=z0+.3;z<z1;z+=.6)mtzB(PG,xm-1.05,.02,z-.1,xm+1.05,.05,z+.1,0x6b4a2e);
 /* tambor del pivote (corona dentada) asomando en el centro */
 latheG(PG,[[2.2,-.1],[2.2,.06],[2,.08],[0,.08]],A2,14,xm,zm);for(let k=0;k<14;k++){const a=k/14*6.283;mtzB(PG,xm+Math.cos(a)*2.15-.08,.0,zm+Math.sin(a)*2.15-.08,xm+Math.cos(a)*2.15+.08,.12,zm+Math.sin(a)*2.15+.08,A)}
 for(const s of[-1,1]){const xe=s<0?xb0:xb1,x=xe-s*(ac+.15);mtzB(PG,Math.min(xe,x),0,z0,Math.max(xe,x),.16,z1,0xbdb6a6);for(let z=z0;z<z1-.1;z+=1)putGB(PG,mtzBaranda(),xe-s*.06,.16,z+.5,Math.PI/2,1);mtzPuCol(C,xe-s*.12,xe+s*.04,z0,z1,1.2);
  /* celosía Warren baja (pony truss), más alta en el centro (sobre el pivote) */
  const hy=z=>h+.7*(1-Math.pow((z-zm)/(L/2),2)),n=8,dz=L/n;mtzB(PG,x-.18,0,z0,x+.18,.6,z1,A);mtzPuCol(C,x-.2,x+.2,z0,z1,3);
  const tp=[];for(let k=0;k<=n;k++){const z=z0+k*dz;tp.push([x,k===0||k===n?.6:hy(z),z])}
  for(let k=1;k<n-1;k++)mtzPuVig(PG,tp[k],tp[k+1],.3,.26,A);mtzPuVig(PG,[x,.5,z0],tp[1],.3,.3,A);mtzPuVig(PG,tp[n-1],[x,.5,z1],.3,.3,A);
  for(let k=1;k<n;k++){const z=z0+k*dz;mtzPuVig(PG,[x,.5,z],tp[k],.18,.14,A2);if(k<n-1)mtzPuVig(PG,k%2?[x,.5,z]:tp[k],k%2?tp[k+1]:[x,.5,z+dz],.16,.1,A2)}
  for(let k=1;k<n;k++){const z=z0+k*dz;mtzB(PG,x-.22,.3,z-.25,x+.22,.75,z+.25,A2)}}
 /* cabina de maniobra elevada sobre un pórtico en el centro */
 const xa=xb0+ac+.3,xc=xb1-ac-.3,yc=5.4;for(const x of[xa,xc])for(const dz of[-.9,.9])mtzPuVig(PG,[x,.1,zm+dz],[x,yc,zm+dz],.3,.3,A);
 for(const dz of[-.9,.9])mtzPuVig(PG,[xa,yc,zm+dz],[xc,yc,zm+dz],.3,.3,A);
 for(const x of[xa,xc]){mtzPuVig(PG,[x,.6,zm-.9],[x,yc,zm+.9],.1,.1,A2);mtzPuVig(PG,[x,.6,zm+.9],[x,yc,zm-.9],.1,.1,A2);mtzPuCol(C,x-.25,x+.25,zm-1.1,zm+1.1,6)}
 mtzB(PG,xm-1.6,yc,zm-1.3,xm+1.6,yc+.18,zm+1.3,A2);mtzB(PG,xm-1.4,yc+.18,zm-1.1,xm+1.4,yc+2.2,zm+1.1,0xd9d0b6);
 for(const dz of[-1.12,1.12])for(const dx of[-.8,0,.8])mtzB(PG,xm+dx-.3,yc+1,zm+dz-.03,xm+dx+.3,yc+1.8,zm+dz+.03,0x2f5f8f);
 mtzSlope(PG,[xm-1.7,yc+2.2,zm-1.4],[xm+1.7,yc+2.2,zm-1.4],[xm+1.7,yc+2.8,zm],[xm-1.7,yc+2.8,zm],MTZ.teja);mtzSlope(PG,[xm+1.7,yc+2.2,zm+1.4],[xm-1.7,yc+2.2,zm+1.4],[xm-1.7,yc+2.8,zm],[xm+1.7,yc+2.8,zm],MTZ.teja);
 for(const s of[-1,1])mtzPuQuad(PG,[xm+s*1.7,yc+2.2,zm-1.4],[xm+s*1.7,yc+2.2,zm+1.4],[xm+s*1.7,yc+2.8,zm],[xm+s*1.7,yc+2.8,zm],[s,0,0],MTZ.teja,.85)}

/* ---------- 5. PUENTE DE HIERRO del Yumurí: celosía Warren de tablero inferior, ferrocarril ---------- */
function mtzPuenteHierro(C,xb0,xb1,z0,z1){const PG=C.PG,A=MTZPU.negro,A2=0x1d1f24,H=5.8,L=z1-z0,n=6,dz=L/n,ac=1;
 mtzPuImposta(C,xb0,xb1,z0,z1,A2,.3);mtzPuEstribos(C,xb0,xb1,z0,z1,MTZPU.canteria,.8);mtzPuCalzada(C,xb0+ac+.4,xb1-ac-.4,z0,z1,0x6a625a,1.5);
 const xm=(xb0+xb1)/2;for(const dx of[-.72,.72])mtzB(PG,xm+dx-.04,.02,z0,xm+dx+.04,.11,z1,0x9a9ea3);for(let z=z0+.3;z<z1;z+=.6)mtzB(PG,xm-1.05,.02,z-.1,xm+1.05,.06,z+.1,0x6b4a2e);
 for(const s of[-1,1]){const xe=s<0?xb0:xb1,x=xe-s*(ac+.2);mtzB(PG,Math.min(xe,x),0,z0,Math.max(xe,x),.16,z1,0x9c968a);for(let z=z0;z<z1-.1;z+=1)putGB(PG,mtzBaranda(),xe-s*.06,.16,z+.5,Math.PI/2,1);mtzPuCol(C,xe-s*.12,xe+s*.04,z0,z1,1.2);
  mtzB(PG,x-.2,0,z0-.2,x+.2,.7,z1+.2,A);mtzPuCol(C,x-.22,x+.22,z0,z1,6);
  const top=k=>[x,H,z0+k*dz+dz/2],bot=k=>[x,.6,z0+k*dz];mtzPuVig(PG,top(0),top(n-1),.42,.4,A);
  for(let k=0;k<n;k++){mtzPuVig(PG,bot(k),top(k),.26,.18,A);mtzPuVig(PG,top(k),bot(k+1),.26,.18,A);mtzB(PG,x-.24,.3,z0+k*dz-.35,x+.24,1,z0+k*dz+.35,A2)}
  for(let k=0;k<n;k++)mtzPuVig(PG,[x,.6,z0+k*dz+dz/2],top(k),.12,.12,A2)}
 const xa=xb0+ac+.25,xc=xb1-ac-.25;for(let k=0;k<n;k++){const z=z0+k*dz+dz/2;mtzPuVig(PG,[xa,H,z],[xc,H,z],.22,.3,A);if(k<n-1){mtzPuVig(PG,[xa,H+.1,z],[xc,H+.1,z+dz],.1,.08,A2);mtzPuVig(PG,[xc,H+.1,z],[xa,H+.1,z+dz],.1,.08,A2)}}
 for(const z of[z0+dz/2,z1-dz/2]){const ar=[];for(let k=0;k<=10;k++){const t=k/10;ar.push([xa+.2+t*(xc-xa-.4),H-.35-(1-Math.pow(Math.abs(t-.5)*2,1.7))*.6,z])}tubeG(PG,ar,.09,A2,4)}}

/* ---------- 6. MODERNO (guiteras / viaducto) ---------- */
function mtzPuenteModerno(C,xb0,xb1,z0,z1){const PG=C.PG,ac=1.3,zm=(z0+z1)/2;mtzPuImposta(C,xb0,xb1,z0,z1,0xbab6ad,.4);mtzPuEstribos(C,xb0,xb1,z0,z1,0xbab6ad,.7);
 mtzPuCalzada(C,xb0+ac,xb1-ac,z0,z1,MTZPU.asfalto,3);const xm=(xb0+xb1)/2;for(let z=z0+.5;z<z1-1;z+=3)mtzB(PG,xm-.07,.03,z,xm+.07,.04,z+1.5,0xf2efe6);
 for(const s of[-1,1]){const xe=s<0?xb0:xb1,xi=xe-s*ac;mtzB(PG,Math.min(xe,xi),0,z0,Math.max(xe,xi),.16,z1,0xc9c4ba);mtzB(PG,Math.min(xi,xi+s*.12),0,z0,Math.max(xi,xi+s*.12),.2,z1,0xe9e2d2);
  for(let z=z0+1;z<z1;z+=2)putGB(PG,mtzPuBalModerna(),xe-s*.18,0,z,0,1);mtzPuCol(C,xe-s*.38,xe+s*.02,z0,z1,1.2);
  for(const z of[z0+3,z1-3])putGB(PG,mtzPuFarolaMod(),xe-s*.45,.16,z,s<0?0:Math.PI,1);
  for(let z=z0+2.25;z<z1-1;z+=4.5)mtzB(PG,Math.min(xe,xe+s*.32),-.6,z-.04,Math.max(xe,xe+s*.32),.4,z+.04,0x9d9890)}}

/* ---------- 7. PIEDRA (bailen y genérico): balaustrada de cantería con pilastras y obeliscos ---------- */
function mtzPuentePiedra(C,xb0,xb1,z0,z1){const PG=C.PG,ac=1.3;mtzPuImposta(C,xb0,xb1,z0,z1,MTZPU.canteria,.45);mtzPuEstribos(C,xb0,xb1,z0,z1,MTZPU.canteria,.9);mtzPuCalzada(C,xb0+ac,xb1-ac,z0,z1,MTZPU.adoq,.6);
 for(const s of[-1,1]){const xe=s<0?xb0:xb1,xi=xe-s*ac;mtzB(PG,Math.min(xe,xi),0,z0,Math.max(xe,xi),.16,z1,0xd8ceb6);for(let z=z0+1;z<z1;z+=2)putGB(PG,mtzPuBalPiedra(),xe-s*.22,0,z,0,1);mtzPuCol(C,xe-s*.48,xe+s*.02,z0,z1,1.3);
  for(const z of[z0-.5,z1+.5]){const x=xe-s*.35;mtzB(PG,x-.5,0,z-.5,x+.5,1.6,z+.5,MTZPU.canteria);mtzB(PG,x-.58,1.6,z-.58,x+.58,1.75,z+.58,MTZ.trim);latheG(PG,[[.42,1.75],[.12,4],[0,4.25]],MTZ.trim,4,x,z);mtzPuCol(C,x-.5,x+.5,z-.5,z+.5,4)}}}

mtzPuenteTipo('calixto_garcia',mtzPuenteCalixto);mtzPuenteTipo('tirry',mtzPuenteCalixto);
mtzPuenteTipo('concordia',mtzPuenteConcordia);mtzPuenteTipo('lacret',mtzPuenteConcordia);
mtzPuenteTipo('sanchez_figueras',mtzPuenteSanchez);mtzPuenteTipo('san_luis',mtzPuenteSanchez);
mtzPuenteTipo('giratorio',mtzPuenteGiratorio);mtzPuenteTipo('hierro_yumuri',mtzPuenteHierro);mtzPuenteTipo('ferrocarril',mtzPuenteHierro);
mtzPuenteTipo('guiteras',mtzPuenteModerno);mtzPuenteTipo('viaducto',mtzPuenteModerno);mtzPuenteTipo('moderno',mtzPuenteModerno);
mtzPuenteTipo('bailen',mtzPuentePiedra);mtzPuenteTipo('piedra',mtzPuentePiedra);

/* ---------- RIBERAS: mtzRiberaExtra(C) ----------
   Llamar desde mtzRioEW(C,rot) AL FINAL, con el mismo C (mismo marco local: río a lo largo de x, agua en z∈[cz−9,cz+9],
   muros de orilla en z=cz±9 de x=cx−16 a cx+16, paseo a y=.16). Añade:
   - sillería en relieve (bloques de piedra de tonos distintos) en las dos caras de ambos muros;
   - en el Paseo de Narváez (orilla norte del San Juan, C.j===MTZ.RIO_SJ): pavimento con bandas de losa roja, jardineras con flores,
     una escalinata que baja al agua con embarcadero, bolardos de amarre y botes de pesca amarrados con cabo;
   - en las otras orillas: algún bote amarrado y arbustos.
   No añade colisiones nuevas en el agua (el muro del núcleo ya bloquea). */
function mtzRiberaExtra(C){const{cx,cz,PG,boxes}=C,A=9,r=mul32(hstr('mtzRib'+C.i+','+C.j)+3),narv=C.j===MTZ.RIO_SJ,tonos=[0xc9b78f,0xbaa680,0xd3c29c,0xc2ae86,0xcdbd98];
 /* sillería: cara al agua (y .05–.9) y cara al paseo (y .17–.9) */
 for(const s of[-1,1]){const zw=cz+s*(A-.3),zp=cz+s*(A+.3);
  for(const[y0,y1,of]of[[.05,.46,0],[.48,.88,.55]]){for(let x=cx-16+of;x<cx+16-.1;){const w=Math.min(cx+16,x+.95+r()*.4)-x;const k=.92+r()*.12;
    mtzPuQuad(PG,[x+.03,y0,zw-s*.02],[x+w-.03,y0,zw-s*.02],[x+w-.03,y1,zw-s*.02],[x+.03,y1,zw-s*.02],[0,0,-s],tonos[(r()*5)|0],k);x+=w}}
  for(let x=cx-16;x<cx+16-.1;){const w=Math.min(cx+16,x+1.4+r()*.5)-x;mtzPuQuad(PG,[x+.03,.2,zp+s*.02],[x+w-.03,.2,zp+s*.02],[x+w-.03,.86,zp+s*.02],[x+.03,.86,zp+s*.02],[0,0,s],tonos[(r()*5)|0],.95+r()*.08);x+=w}
  /* argollas de amarre en el muro */
  for(let x=cx-13;x<cx+14;x+=6.5){const p=[];for(let k=0;k<=6;k++){const a=k/6*6.283;p.push([x+Math.cos(a)*.12,.62+Math.sin(a)*.12,zw-s*.06])}tubeG(PG,p,.02,MTZ.hierro,3)}}
 if(narv){const zb0=cz-16.9,zb1=cz-9.35;
  /* bandas de losa roja y cenefa junto al pretil */
  mtzPuQuad(PG,[cx-17,.165,zb1-.9],[cx+17,.165,zb1-.9],[cx+17,.165,zb1-.4],[cx-17,.165,zb1-.4],[0,1,0],0xb4532e,1);
  for(let x=cx-14;x<cx+16;x+=4)mtzPuQuad(PG,[x,.164,zb0+1.2],[x+.6,.164,zb0+1.2],[x+.6,.164,zb1-.9],[x,.164,zb1-.9],[0,1,0],0xc0674a,1);
  for(const x of[cx-5,cx+5])putGB(PG,mtzPuJardinera(),x,.16,cz-11.2,0,1),boxes.push({x0:x-1,x1:x+1,z0:cz-11.7,z1:cz-10.7,h:.7});
  for(const x of[cx-15,cx+15])putGB(PG,mtzPuJardinera(),x,.16,cz-14.5,Math.PI/2,1);
  /* escalinata al agua y embarcadero */
  const xs=cx-13+r()*8,zw=cz-A+.3;for(let k=0;k<7;k++){const y=.92-k*.11;mtzB(PG,xs+k*.42,-.3,zw,xs+k*.42+.42,y,zw+1.4,shade(MTZPU.canteria,k%2?.95:1.02))}
  mtzB(PG,xs+2.94,-.3,zw,xs+6.2,.22,zw+1.9,MTZPU.canteria);mtzB(PG,xs+2.94,.22,zw+1.75,xs+6.2,.3,zw+1.9,MTZ.trim);
  tubeG(PG,[[xs,1.85,zw+1.36],[xs+2.94,1.05,zw+1.36],[xs+6.2,1.05,zw+1.36]],.035,MTZ.hierro,4);for(const x of[xs+.2,xs+1.5,xs+2.9,xs+4.5,xs+6.1]){const yb=x<xs+2.94?.92-(x-xs)/.42*.11:.22;mtzB(PG,x-.03,yb,zw+1.33,x+.03,x<xs+2.94?1.85-(x-xs)*.27:1.05,zw+1.39,MTZ.hierro)}
  for(const x of[xs+3.5,xs+5.6])putGB(PG,mtzPuBolardo(),x,.22,zw+1.6,0,1);
  /* botes amarrados */
  const cols=[[0xf2f4f7,0x2f5fa8],[0x8fd0c8,0xc0392b],[0xf2d16b,0x2f6b4f],[0xe8b4d0,0x2f5f8f]];let nb=0;
  for(let x=cx-12;x<cx+13&&nb<3;x+=8+r()*3){if(x>xs-2.5&&x<xs+7)continue;const c=cols[(r()*4)|0],zb=zw+1.5+r()*.6,yaw=(r()-.5)*.25;putGB(PG,mtzPuBote(c[0],c[1]),x,.0,zb,yaw,.9);
   tubeG(PG,[[x+1.7,.55,zb-.1],[x+2,.6,zw+.1],[x+2.1,.65,zw-.05]],.025,0xc9a36a,3);nb++}
  {const c=cols[(r()*4)|0];putGB(PG,mtzPuBote(c[0],c[1]),xs+4.6,0,zw+3,.1,.9);tubeG(PG,[[xs+6.3,.55,zw+2.9],[xs+5.6,.45,zw+1.9],[xs+5.6,.55,zw+1.6]],.025,0xc9a36a,3)}}
 else{/* orilla sur / Yumurí: algún bote y arbustos */
  if(r()<.7){const s=r()<.5?-1:1,x=cx-10+r()*20,zb=cz+s*(A-1.6),c=[[0xf2f4f7,0xc0392b],[0x9bc4e8,0xf7f1e3],[0xf3a38a,0x2f5f8f]][(r()*3)|0];putGB(PG,mtzPuBote(c[0],c[1]),x,0,zb,(r()-.5)*.3+(s>0?Math.PI:0),.9);
   putGB(PG,mtzPuBolardo(),x+1.5,.16,cz+s*(A+.9),0,1)}
  for(let k=0;k<3;k++){const s=k%2?1:-1,x=cx-12+r()*24,z=cz+s*(A+1.2+r()*1.2);for(let m=0;m<3;m++)ellG(PG,x+(m-1)*.5,.38+(m%2)*.1,z+(m%2?.2:-.1),.38,.3,.32,[0x3f8a34,0x4f9a3c,0x5fae46][m],6,3,.35,k*3+m)}}}
