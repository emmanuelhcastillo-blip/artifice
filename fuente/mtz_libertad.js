/* ARTÍFICE · MATANZAS — Parque de la Libertad (antigua Plaza de Armas) y los edificios que lo rodean.
   Autor: Emmanuel H. Castillo. Estilo cómic de los 70: geometría de silueta clara y mucho relieve, sin texto.

   FUENTES Y DATOS QUE SE MODELAN
   · OpenStreetMap (tools/osm/matanzas-centro.osm, ODbL), medido alrededor del parque (≈87×70 m):
     - Norte, calle Contreras: Biblioteca Gener y del Monte (antiguo Casino Español), en el extremo oeste, y el Hotel Velazco, hacia el este.
     - Sur, calle Milanés: Museo Farmacéutico (botica Triolet), en la mitad oeste.  Este, calle Ayuntamiento: Palacio de Gobierno.  Oeste: Santa Teresa.
     - Dentro del parque:
       · Un monumento en el centro, con la Libertad unos 3 m al SUR de Martí, así que el conjunto mira al sur, hacia Milanés.
         Tiene escalinatas al norte y al sur, un paseo circular de unos 12 m de radio y 4 farolas en las esquinas de su plataforma.
       · Hacia el este, una plataforma circular con escalones en los 4 lados y 4 farolas, donde está la escultura «Leda y el cisne».
       · Paseos en cruz, un paseo rectangular interior a unos 7 m del borde y diagonales en las esquinas.
       · Unos 70 bancos repartidos por los paseos y unos 30 árboles, casi todos en la franja de césped del borde.
   · EcuRed «Parque de La Libertad»: el grupo escultórico es el más importante de la provincia.
     La Libertad es una mujer con cadenas rotas en las manos y, coronando, José Martí, de más de 4 m.
     Es obra del italiano Salvatore Buemi y se inauguró el 24-feb-1909.  https://www.ecured.cu/Parque_de_La_Libertad
   · Lonely Planet: Martí es de bronce y la Libertad tiene los brazos abiertos y cadenas rotas en las muñecas.
     https://www.lonelyplanet.com/cuba/matanzas/attractions/parque-libertad/a/poi-sig/486346/358018
   · Lonely Planet «Palacio de Gobierno»: es de 1853, macizo, con enormes portales de arcos que forman una galería cubierta y ocupan todo el lado este.
     Hoy es la sede del Poder Popular.  https://www.lonelyplanet.com/cuba/matanzas/attractions/palacio-de-gobierno/a/poi-sig/486338/358018
     Un estudio de la OHC dice que imita al de La Habana (Capitanes Generales).
   · EcuRed «Museo Farmacéutico de Matanzas»: botica del Dr. Ernesto Triolet, de 1882 y de estilo ecléctico.
     Conserva envases de porcelana francesa, estantería y mostrador, y grandes vitrales que dan al parque.
     https://www.ecured.cu/Museo_Farmac%C3%A9utico_de_Matanzas
   · EcuRed «Hotel Velasco» y CubaPLUS: el hotel es de 1902, ecléctico con elementos neoclásicos y de elegancia sobria; está en Contreras.
     https://www.ecured.cu/Hotel_Velasco
   Lo que NO se pudo comprobar: los colores exactos de cada fachada, el número real de vanos y la pose exacta de Martí.
   Esas partes son interpretación artística.
   Orientación: cada edificio mira al parque según el sector que le asigne el mapa (MTZ_MAPA.hitos) y, si no hay mapa, según MTZ_RESPALDO.
   Su posición a lo largo de la calle es la real cuando el lado coincide con la realidad. */
const MTZL={gr:0xdcd5c6,grO:0x8e8980,mar:0xf2eee6,bro:0x56745f,broO:0x3c5546,ces:0x62a848,pav:0xe9dfc8,ter:0xc98a64,anillo:0xd8c3a0,
 hoja:0x3f7f35,hoja2:0x4f9440,verdeV:0x2e6b4a};
/* ---------- orientación respecto al parque ---------- */
function mtzLPos(n){const M=mtzMapa(),H=(M&&M.hitos)||MTZ_RESPALDO;return H[n]||MTZ_RESPALDO[n]}
/* real={cara,a0,a1}: cara real y tramo real (en x para n/s, en z para e/o) que ocupa el hito. Devuelve cara y tramo local u0..u1 */
function mtzLOrient(C,real){const p=mtzLPos('libertad')||[0,0],di=p[0]-C.i,dj=p[1]-C.j;let cara;
 if(Math.abs(di)>Math.abs(dj))cara=di>0?'e':'o';else if(dj)cara=dj>0?'s':'n';else cara=real.cara;
 let a0=real.a0,a1=real.a1;const w=a1-a0,lat=(cara==='n'||cara==='s')?di:dj;
 if(lat){if(lat>0){a1=16;a0=16-w}else{a0=-16;a1=-16+w}}else if(cara!==real.cara){a0=-w/2;a1=w/2}
 const f=(cara==='s'||cara==='o')?1:-1;let u0=f*a0,u1=f*a1;if(u0>u1)[u0,u1]=[u1,u0];return{cara,u0,u1}}
/* coordenadas locales de manzana: u a lo largo de la fachada que mira al parque, v = profundidad desde ese borde */
function mtzLW(C,cara,u,v){const{cx,cz}=C;switch(cara){case's':return[cx+u,cz+16-v];case'n':return[cx-u,cz-16+v];case'e':return[cx+16-v,cz-u];default:return[cx-16+v,cz+u]}}
const MTZL_OP={s:'n',n:'s',e:'o',o:'e'},MTZL_LAD={s:['o','e'],n:['e','o'],e:['s','n'],o:['n','s']};
function mtzLTrozos(C,len){const ws=[];let s=0;while(s<len-.1){let w=Math.min(len-s,5+Math.floor(C.r()*4)*1.3);if(len-s-w<4.5)w=len-s;ws.push(w);s+=w}return ws}
function mtzLOp(C){const r=C.r,p=r()<.7?2:(r()<.5?1:3),t=r()<.45?MTZ_TIPOS[(r()*MTZ_TIPOS.length)|0]:null;
 return{pisos:p,tienda:t==='farmacia'?'cafeteria':t,teja:p===1&&r()<.3,balcon:p>1&&r()<.8,balaustre:r()<.35,portal:r()<.22}}
/* manzana con el hito en el lado del parque y casonas en hilera en el resto */
function mtzLBloque(C,cara,u0,u1,D,col,H,dibuja){const{cx,cz,PG}=C,Dc=9;mtzSuelo(C);pb(PG,cx,.16,cz,LOT-18,.08,LOT-18,MTZ.verde);
 const uc=(u0+u1)/2,W=u1-u0,[x,z]=mtzLW(C,cara,uc,D/2),lat=cara==='e'||cara==='o';
 mtzEdif(C,x,z,lat?D:W,lat?W:D,H,col,()=>{putGB(PG,dibuja(W,D),x,0,z,MTZ_YAW[cara],1)});
 for(const[a,b]of[[-16,u0],[u1,16]])if(b-a>3.5){let u=a;for(const w of mtzLTrozos(C,b-a)){const[px,pz]=mtzLW(C,cara,u+w/2,Dc/2);mtzCasona(C,px,pz,w,Dc,cara,mtzLOp(C));u+=w}}
 {let u=-16;for(const w of mtzLTrozos(C,32)){const[px,pz]=mtzLW(C,cara,u+w/2,32-Dc/2);mtzCasona(C,px,pz,w,Dc,MTZL_OP[cara],mtzLOp(C));u+=w}}
 for(const s of[-1,1]){const cub=s<0?u0<-16+Dc:u1>16-Dc,v0=cub?Math.max(D,Dc):Dc,len=32-Dc-v0;if(len<3.5)continue;let v=v0;
  for(const w of mtzLTrozos(C,len)){const[px,pz]=mtzLW(C,cara,s*(16-Dc/2),v+w/2);mtzCasona(C,px,pz,w,Dc,MTZL_LAD[cara][s<0?0:1],mtzLOp(C));v+=w}}
 for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])if(pOK(cx+a*16.6,cz+b*16.6,4.5,'lamp'))putGB(PG,mtzFarola(),cx+a*16.6,.16,cz+b*16.6,0,1)}
/* ---------- molduras (coordenadas locales: fachada en z=zf mirando a +z) ---------- */
function mtzLArco(G,xc,yi,r,zf,yTop,col,T,fondo){const n=7,P=[];for(let k=0;k<=n;k++){const a=Math.PI-k/n*Math.PI;P.push([xc+Math.cos(a)*r,yi+Math.sin(a)*r])}
 const zb=zf-(fondo||.45);
 for(let k=0;k<n;k++){const p=P[k],q=P[k+1];mtzSlope(G,[p[0],p[1],zf],[q[0],q[1],zf],[q[0],yTop,zf],[p[0],yTop,zf],col);
  mtzSlope(G,[q[0],q[1],zb],[p[0],p[1],zb],[p[0],yTop,zb],[q[0],yTop,zb],shade(col,.85));
  mtzSlope(G,[q[0],q[1],zf],[p[0],p[1],zf],[p[0],p[1],zb],[q[0],q[1],zb],shade(col,.78))}
 tubeG(G,P.map(p=>[p[0],p[1],zf+.05]),.1,T,5);mtzB(G,xc-.13,yi+r-.3,zf,xc+.13,yi+r+.14,zf+.18,T)}
function mtzLArcada(G,x0,x1,n,zf,h1,col,T){const bw=(x1-x0)/n,pw=Math.min(.85,bw*.24),r=(bw-pw)/2,hi=h1-r-.55;
 for(let k=0;k<=n;k++){const x=x0+k*bw;mtzB(G,x-pw/2,.16,zf-.5,x+pw/2,hi,zf,col);mtzB(G,x-pw/2-.08,.16,zf-.56,x+pw/2+.08,.7,zf+.06,shade(col,.78));
  mtzB(G,x-pw/2-.1,hi-.2,zf-.56,x+pw/2+.1,hi,zf+.08,T);mtzB(G,x-.1,.7,zf,x+.1,hi-.2,zf+.05,shade(col,.93))}
 for(let k=0;k<n;k++)mtzLArco(G,x0+bw*(k+.5),hi,r,zf,h1,col,T,.5);return hi}
function mtzLBalaustre(){return scu('mtzLBal',G=>latheG(G,[[0,0],[.09,0],[.09,.06],[.05,.13],[.1,.3],[.05,.5],[.08,.56],[.09,.6],[0,.6]],MTZ.trim,5))}
function mtzLBalaustrada(G,x0,x1,y,z,T){mtzB(G,x0,y,z-.2,x1,y+.12,z+.2,T);for(let x=x0+.2;x<x1-.1;x+=.33)putGB(G,mtzLBalaustre(),x,y+.12,z,0,1);mtzB(G,x0-.05,y+.72,z-.22,x1+.05,y+.84,z+.22,T)}
function mtzLUrna(){return scu('mtzLUrna',G=>latheG(G,[[0,0],[.2,0],[.2,.08],[.1,.16],[.08,.24],[.24,.38],[.28,.52],[.18,.66],[.22,.72],[.05,.8],[.07,.92],[0,.95]],MTZ.trim,7))}
function mtzLFronton(G,xc,yb,w,h,zf,col,T){mtzB(G,xc-w/2-.15,yb,zf-.4,xc+w/2+.15,yb+.22,zf+.14,T);
 mtzSlope(G,[xc-w/2,yb+.22,zf],[xc+w/2,yb+.22,zf],[xc,yb+h,zf],[xc,yb+h,zf],col);
 tubeG(G,[[xc-w/2-.25,yb+.25,zf+.08],[xc,yb+h+.12,zf+.08],[xc+w/2+.25,yb+.25,zf+.08]],.15,T,5);
 mtzSlope(G,[xc+w/2+.2,yb+.3,zf+.05],[xc+w/2+.2,yb+.3,zf-2],[xc,yb+h+.15,zf-2],[xc,yb+h+.15,zf+.05],shade(T,.86));
 mtzSlope(G,[xc-w/2-.2,yb+.3,zf+.05],[xc,yb+h+.15,zf+.05],[xc,yb+h+.15,zf-2],[xc-w/2-.2,yb+.3,zf-2],shade(T,.86));
 ellG(G,xc,yb+.22+h*.36,zf+.06,Math.min(.5,w*.08),h*.22,.08,T,8,4);latheG(G,[[.16,yb+h+.1],[.12,yb+h+.4],[.2,yb+h+.55],[0,yb+h+.75]],T,6,xc,zf)}
function mtzLCornisa(G,x0,x1,y,zf,T,dent){mtzB(G,x0,y,zf-.1,x1,y+.2,zf+.14,T);if(dent)for(let x=x0+.12;x<x1-.15;x+=.38)mtzB(G,x,y+.2,zf,x+.19,y+.36,zf+.2,T);mtzB(G,x0-.08,y+.36,zf-.1,x1+.08,y+.58,zf+.38,T)}
function mtzLBandera(G,x,y,z){const H=MTZ.hierro;tubeG(G,[[x,y,z],[x,y+4.4,z]],.05,H,5);ellG(G,x,y+4.45,z,.08,.08,.08,0xe8c45a,5,3);
 for(let k=0;k<5;k++)mtzB(G,x+.06,y+4.3-(k+1)*.24,z-.02,x+2.3,y+4.3-k*.24,z+.02,k%2?0xf4f4f4:0x1f3f9a);
 const t=[x+.06,y+4.3,z],b=[x+.06,y+3.1,z],m=[x+1.1,y+3.7,z],R=0xc8262a;
 mtzSlope(G,[b[0],b[1],z+.03],[m[0],m[1],z+.03],[t[0],t[1],z+.03],[t[0],t[1],z+.03],R);mtzSlope(G,[t[0],t[1],z-.03],[m[0],m[1],z-.03],[b[0],b[1],z-.03],[b[0],b[1],z-.03],R);
 ellG(G,x+.42,y+3.7,z,.13,.13,.045,0xffffff,5,3)}
/* jarrones de botica (porcelana francesa) para la estantería */
function mtzLPomo(k){return scu('mtzLPomo'+k,G=>{const c=[0xf6f4ee,0xdfe8f5,0xb8742a][k];latheG(G,[[0,0],[.11,0],[.13,.12],[.12,.28],[.08,.32],[.09,.37],[.05,.41],[0,.42]],c,5);if(k<2)latheG(G,[[.135,.13],[.135,.2],[0,.2]],0x2f5fa8,5)})}
/* bajos de la botica: tres puertas altas abiertas con vitral en el medio punto, estantería con pomos y mostrador */
function mtzLBotica(G,W,zb,h1,col,T,V){const room=2.6,zr=zb-room,nd=3,dw=1.8,dh=3.6,sp=W/nd,y0=.26,MAD=0x4a2a18;
 mtzB(G,-W/2,.16,zr,-W/2+.3,h1,zb,col);mtzB(G,W/2-.3,.16,zr,W/2,h1,zb,col);
 for(let x=-W/2+.3;x<W/2-.3;x+=.6)for(let z=zr;z<zb-.3;z+=.6)if(((x+z)/.6|0)%2===0)mtzB(G,x,.26,z,x+.6,.27,z+.6,0x2b2b2b,{lo:1});
 mtzB(G,-W/2+.5,.26,zr+1.3,W/2-.5,1.05,zr+1.8,shade(MAD,1.2));mtzB(G,-W/2+.45,1.05,zr+1.25,W/2-.45,1.12,zr+1.85,0xf0ece2);
 let st=-W/2;for(let k=0;k<nd;k++){const xc=-W/2+sp*(k+.5),a=xc-dw/2,b=xc+dw/2,yi=y0+dh;
  if(a-st>.05)mtzB(G,st,.16,zb-.3,a,h1,zb,col);st=b;
  mtzLArco(G,xc,yi,dw/2,zb,h1,col,T,.3);
  for(let s=0;s<6;s++){const a0=Math.PI-s/6*Math.PI,a1=Math.PI-(s+1)/6*Math.PI,r=dw/2-.04;
   mtzSlope(G,[xc,yi,zb-.2],[xc+Math.cos(a1)*r,yi+Math.sin(a1)*r,zb-.2],[xc+Math.cos(a0)*r,yi+Math.sin(a0)*r,zb-.2],[xc+Math.cos(a0)*r,yi+Math.sin(a0)*r,zb-.2],[0xd94a3a,0x2f6fc0,0xf2c53a,0x3f9a5a,0x2f6fc0,0xd94a3a][s])}
  mtzB(G,a-.04,yi-.08,zb-.22,b+.04,yi+.04,zb-.16,V);for(let s=1;s<6;s++){const an=Math.PI-s/6*Math.PI;tubeG(G,[[xc,yi,zb-.17],[xc+Math.cos(an)*dw/2,yi+Math.sin(an)*dw/2,zb-.17]],.025,V,4)}
  mtzB(G,a-.16,y0,zb,a,yi,zb+.12,T);mtzB(G,b,y0,zb,b+.16,yi,zb+.12,T);
  for(const s of[-1,1]){const xe=s<0?a+.05:b-.13;mtzB(G,xe,y0,zb-.95,xe+.08,yi-.1,zb-.05,V);for(let q=0;q<3;q++)mtzB(G,s<0?xe+.08:xe-.02,y0+.4+q*1.05,zb-.85,s<0?xe+.1:xe,y0+1.2+q*1.05,zb-.15,shade(V,.75))}
  mtzB(G,xc-1.45,.26,zr,xc+1.45,4.7,zr+.55,MAD);
  for(let q=0;q<5;q++){const ys=.75+q*.78;mtzB(G,xc-1.35,ys,zr+.05,xc+1.35,ys+.05,zr+.6,0x8a5a32);for(let j=0;j<6;j++)putGB(G,mtzLPomo((j+q+k)%3===2?2:(j+q)%2),xc-1.1+j*.44,ys+.05,zr+.34,0,1)}
  mtzB(G,xc-1.55,4.7,zr,xc+1.55,4.9,zr+.7,shade(MAD,1.3));latheG(G,[[.3,4.9],[.1,5.2],[0,5.3]],shade(MAD,1.3),6,xc,zr+.3)}
 mtzB(G,st,.16,zb-.3,W/2,h1,zb,col)}
/* edificio neoclásico/ecléctico de portal: o={col,mad,hs:[alturas],prof,n,portal:'arcos'|'col'|'pares',nv,balcon:'ind'|'corrido',colAlta,frontoncillos,remate:'bal'|'pretil',fronton,cresta,bandera,tienda} */
function mtzLNeo(W,D,o){const G=new GB(),col=o.col,T=MTZ.trim,V=o.mad||MTZL.verdeV,zf=D/2,prof=o.prof||3,zb=zf-prof,hs=o.hs,h1=hs[0],H=hs.reduce((a,b)=>a+b,0),room=o.tienda?2.6:0;
 mtzB(G,-W/2,.16,-D/2,W/2,H,zb-room,col,{lo:.8});box(G,-W/2,h1,zb-room,W/2,H,zf,col,{lo:.86,bot:true});
 mtzB(G,-W/2,.16,zb-room,W/2,.26,zf,0xb8694a);for(let x=-W/2;x<W/2-.1;x+=1.2)mtzB(G,x,.26,zb,x+.03,.265,zf,0x9a5038,{lo:1});
 const n=o.n,bw=(W-.8)/n,X=k=>-W/2+.4+k*bw;
 if(o.portal==='arcos')mtzLArcada(G,-W/2+.4,W/2-.4,n,zf,h1,col,T);
 else{const ch=Math.round((h1-.6)*10)/10;for(let k=0;k<=n;k++){if(o.portal==='pares'){const c2=mtzColumna(Math.round(ch/.82*10)/10,T);putGB(G,c2,X(k)-.32,.26,zf-.42,0,.82);putGB(G,c2,X(k)+.32,.26,zf-.42,0,.82)}else putGB(G,mtzColumna(ch,T),X(k),.26,zf-.42,0,1)}
  mtzB(G,-W/2,.26+ch-.02,zf-.8,W/2,h1+.12,zf+.02,T);mtzB(G,-W/2-.04,h1-.25,zf,W/2+.04,h1-.05,zf+.1,shade(T,.9))}
 if(o.tienda)mtzLBotica(G,W,zb,h1,col,T,V);
 else for(let k=0;k<n;k++)mtzVano(G,X(k+.5),.26,Math.min(1.8,bw-1.1),Math.min(3.8,h1-1.4),zb,'puerta',V,T);
 mtzB(G,-W/2,.16,zb-room-.02,W/2,.9,zb-room+.06,shade(col,.72));
 for(let k=0;k<n;k+=2)putGB(G,mtzFarolPared(),X(k+.5)+(o.tienda?bw*.5:0),h1-1.4,zb+.02,0,1);
 let y=h1;mtzB(G,-W/2-.05,y-.05,zf,W/2+.05,y+.25,zf+.24,T);
 const nv=o.nv||n,vw=W/nv,XV=k=>-W/2+vw*(k+.5);
 for(let p=1;p<hs.length;p++){const hp=hs[p],ww=Math.min(1.3,vw-.95),wh=Math.min(3.1,hp-1.15);
  for(let k=0;k<=nv;k++){const xx=Math.max(-W/2+.3,Math.min(W/2-.3,-W/2+k*vw));
   if(o.colAlta&&p===1)putGB(G,mtzColumna(Math.round((hp-.4)/.8*10)/10,T),xx,y+.25,zf+.22,0,.8);else mtzB(G,xx-.27,y+.25,zf,xx+.27,y+hp-.12,zf+.14,T)}
  const corr=o.balcon==='corrido'&&p===1;
  if(corr){mtzB(G,-W/2+.35,y+.1,zf,W/2-.35,y+.26,zf+1.05,T);for(let x=-W/2+.9;x<W/2-.5;x+=1)putGB(G,mtzBaranda(),x,y+.26,zf+1,0,1);
   for(let x=-W/2+1.2;x<W/2-1;x+=2.2)mtzB(G,x-.09,y-.45,zf,x+.09,y+.1,zf+.8,T)}
  for(let k=0;k<nv;k++){const x=XV(k);mtzVano(G,x,y+.4,ww,wh,zf,'puerta',V,T);
   if(!corr&&o.balcon){mtzB(G,x-ww/2-.4,y+.1,zf,x+ww/2+.4,y+.24,zf+.78,T);for(const s of[-1,1])mtzB(G,x+s*(ww/2+.15)-.08,y-.4,zf,x+s*(ww/2+.15)+.08,y+.1,zf+.6,T);
    putGB(G,mtzBaranda(),x-.38,y+.24,zf+.72,0,1);putGB(G,mtzBaranda(),x+.38,y+.24,zf+.72,0,1)}
   if(p===1&&o.frontoncillos){const yt=y+.4+wh+.45;mtzSlope(G,[x-ww/2-.38,yt,zf+.3],[x+ww/2+.38,yt,zf+.3],[x,yt+.5,zf+.3],[x,yt+.5,zf+.3],T);mtzB(G,x-ww/2-.4,yt-.08,zf,x+ww/2+.4,yt,zf+.3,T)}}
  y+=hp;if(p<hs.length-1)mtzB(G,-W/2-.04,y-.12,zf,W/2+.04,y+.1,zf+.22,T)}
 mtzLCornisa(G,-W/2,W/2,H-.55,zf,T,true);for(const s of[-1,1])mtzB(G,s<0?-W/2-.12:W/2-.2,H-.55,-D/2,s<0?-W/2+.2:W/2+.12,H+.03,zf,T);
 const cen=o.fronton||0;
 if(o.remate==='bal'){if(cen){mtzLBalaustrada(G,-W/2+.3,-cen/2-.1,H+.03,zf-.15,T);mtzLBalaustrada(G,cen/2+.1,W/2-.3,H+.03,zf-.15,T)}else mtzLBalaustrada(G,-W/2+.3,W/2-.3,H+.03,zf-.15,T);
  const ped=[-W/2+.3,W/2-.3];for(let k=1;k<nv;k++){const x=-W/2+k*vw;if(Math.abs(x)>cen/2+.5&&k%(nv>6?3:2)===0)ped.push(x)}
  for(const x of ped){mtzB(G,x-.28,H+.03,zf-.43,x+.28,H+1,zf+.13,T);mtzB(G,x-.34,H+.95,zf-.49,x+.34,H+1.05,zf+.19,T);putGB(G,mtzLUrna(),x,H+1.05,zf-.15,0,1)}}
 else{mtzB(G,-W/2,H+.03,zf-.3,W/2,H+1,zf,col);mtzB(G,-W/2-.06,H+1,zf-.36,W/2+.06,H+1.14,zf+.1,T);
  for(let k=0;k<nv;k++)if(Math.abs(XV(k))>cen/2+.3)mtzB(G,XV(k)-vw*.32,H+.25,zf,XV(k)+vw*.32,H+.82,zf+.06,shade(col,.88));
  for(let k=0;k<=nv;k++){const x=Math.max(-W/2+.2,Math.min(W/2-.2,-W/2+k*vw));mtzB(G,x-.2,H+.03,zf-.3,x+.2,H+1.3,zf+.08,T);latheG(G,[[.14,H+1.3],[.16,H+1.45],[.06,H+1.6],[0,H+1.65]],T,6,x,zf-.1)}}
 if(cen){mtzB(G,-cen/2,H+.03,zf-.45,cen/2,H+.85,zf+.06,col);mtzLFronton(G,0,H+.85,cen,o.frH||1.7,zf+.06,col,T)}
 if(o.cresta){const yc=H+1.1;mtzB(G,-1.6,yc,zf-.3,1.6,yc+.9,zf,col);ellG(G,0,yc+1.15,zf-.05,.75,.75,.12,T,10,5);ellG(G,0,yc+1.15,zf+.05,.45,.45,.08,shade(col,.85),8,4);
  for(const s of[-1,1])tubeG(G,[[s*1.6,yc+.9,zf-.1],[s*1.2,yc+1.3,zf-.1],[s*.75,yc+1.2,zf-.1],[s*.85,yc+.95,zf-.1]],.1,T,5);latheG(G,[[.12,yc+1.85],[.08,yc+2.1],[0,yc+2.2]],T,6,0,zf-.05)}
 if(o.bandera)mtzLBandera(G,0,H+.85+(o.frH||1.7),zf-1.2);
 return G}
/* ---------- piezas del parque ---------- */
function mtzLMarti(){return scu('mtzLMarti',G=>{const B=MTZL.bro,b2=MTZL.broO;
 ellG(G,-.14,.06,.06,.1,.07,.21,b2,7,3);ellG(G,.15,.06,.1,.1,.07,.21,b2,7,3);
 tubeG(G,[[-.14,.08,0],[-.14,.7,-.01],[-.13,1.3,-.03]],[.1,.115,.14],B,7);tubeG(G,[[.15,.08,.05],[.16,.7,.02],[.13,1.3,-.03]],[.1,.115,.14],B,7);
 latheG(G,[[.37,.74],[.36,.95],[.33,1.2],[.31,1.45],[0,1.46]],b2,9);latheG(G,[[0,.76],[.36,.76]],b2,9);
 ellG(G,0,1.86,0,.33,.52,.24,B,10,6);ellG(G,0,2.0,.17,.13,.24,.07,b2,6,3);ellG(G,0,2.2,.2,.06,.03,.03,0xb8c8c0,5,3);
 for(const s of[-1,1])tubeG(G,[[s*.1,2.28,.18],[s*.2,1.9,.2],[s*.17,1.5,.2]],.035,b2,4);
 tubeG(G,[[0,2.28,0],[0,2.44,.01]],.085,B,6);ellG(G,0,2.62,.02,.15,.19,.17,B,9,6);ellG(G,0,2.72,-.05,.165,.15,.15,b2,8,4);ellG(G,0,2.52,.155,.075,.028,.04,b2,6,3);
 tubeG(G,[[.31,2.24,0],[.44,2.02,.16],[.53,2.26,.48],[.58,2.5,.72]],[.1,.09,.08,.07],B,7);ellG(G,.59,2.56,.78,.06,.09,.05,B,6,3);
 tubeG(G,[[-.31,2.24,0],[-.41,1.86,.03],[-.39,1.5,.13]],[.1,.09,.08],B,7);ellG(G,-.39,1.42,.15,.07,.09,.06,B,6,3);latheG(G,[[.2,1.3],[.2,1.36],[.12,1.37],[.12,1.5],[0,1.5]],b2,8,-.38,.24)})}
function mtzLLibertad(){return scu('mtzLLib',G=>{const M=MTZL.mar,H=MTZ.hierro;
 latheG(G,[[.55,0],[.5,.3],[.4,.9],[.3,1.4],[.27,1.65],[.3,1.85],[.22,2.05],[.1,2.15],[0,2.16]],M,10);
 for(const a of[-.32,0,.32])tubeG(G,[[a*1.25,.06,.44],[a,.9,.34],[a*.7,1.5,.26]],.05,shade(M,.93),5);tubeG(G,[[-.45,.1,-.3],[-.3,.9,-.35],[0,1.6,-.3],[.3,2.0,-.2]],[.08,.12,.1,.06],shade(M,.93),6);
 ellG(G,0,1.9,.08,.25,.22,.2,M,8,4);tubeG(G,[[0,2.12,0],[0,2.26,.01]],.07,M,6);ellG(G,0,2.39,.02,.13,.16,.14,M,8,5);ellG(G,0,2.36,-.08,.15,.21,.13,shade(M,.9),8,4);
 tubeG(G,[[-.14,2.44,0],[-.1,2.53,.08],[0,2.56,.12],[.1,2.53,.08],[.14,2.44,0]],.025,M,4);ellG(G,0,2.62,.1,.05,.07,.02,M,5,3);
 for(const s of[-1,1]){tubeG(G,[[s*.22,1.98,0],[s*.48,2.2,.08],[s*.7,2.55,.15],[s*.84,2.86,.18]],[.08,.07,.06,.055],M,6);ellG(G,s*.87,2.95,.19,.06,.085,.05,M,6,3);
  ellG(G,s*.8,2.78,.17,.09,.05,.09,H,7,3);for(let k=0;k<4;k++){const y=2.67-k*.16;ellG(G,s*(.81+(k%2?.015:0)),y,.18,k%2?.02:.07,.09,k%2?.07:.02,H,6,3)}}})}
function mtzLLeda(){return scu('mtzLLeda',G=>{const M=MTZL.mar;
 latheG(G,[[0,0],[2.0,0],[2.05,.55],[1.85,.62],[1.8,.4],[0,.4]],MTZL.gr,14);latheG(G,[[1.82,.46],[0,.46]],MTZ.agua,14);
 latheG(G,[[.6,.4],[.6,.62],[.38,.78],[.32,1.45],[.52,1.6],[.55,1.78],[0,1.78]],M,8);
 ellG(G,0,1.95,.1,.5,.2,.45,M,8,3);ellG(G,-.05,2.3,-.1,.27,.38,.22,M,8,5);ellG(G,.1,2.0,.28,.33,.16,.3,M,8,4);ellG(G,-.12,2.78,-.16,.13,.15,.13,M,8,5);ellG(G,-.15,2.82,-.27,.12,.12,.09,shade(M,.9),6,3);
 tubeG(G,[[-.25,2.55,-.1],[-.38,2.3,.12],[-.1,2.15,.3]],.06,M,5);tubeG(G,[[.2,2.55,-.08],[.4,2.42,.2],[.38,2.6,.38]],.06,M,5);
 ellG(G,.35,2.2,.45,.32,.2,.2,M,8,4);tubeG(G,[[.55,2.28,.5],[.66,2.6,.48],[.56,2.88,.34],[.36,2.86,.2]],[.07,.055,.05,.045],M,6);ellG(G,.3,2.82,.16,.06,.05,.09,0xe8a24a,5,3);
 ribG(G,[[.2,2.3,.3],[.4,2.55,.7],[.65,2.45,.9],[.9,2.25,.8]],[.06,.2,.18,.04],M);
 for(let k=0;k<4;k++){const a=k/4*6.283+.4,x=Math.cos(a),z=Math.sin(a);tubeG(G,[[x*.45,1.7,z*.45],[x*1.0,1.6,z*1.0],[x*1.5,1.0,z*1.5],[x*1.65,.5,z*1.65]],.03,0xbfe6f5,4)}})}
function mtzLFarolParque(){return scu('mtzLFP',G=>{const H=MTZ.hierro,L=0xfff3b8;
 latheG(G,[[0,0],[.3,0],[.3,.2],[.22,.3],[.22,.7],[.16,.85],[.11,1.1],[.075,3.35],[.12,3.45],[.09,3.55],[0,3.56]],H,6);
 for(const s of[-1,1]){tubeG(G,[[0,3.3,0],[s*.32,3.22,0],[s*.58,3.4,0],[s*.6,3.68,0]],.035,H,4);tubeG(G,[[s*.15,3.1,0],[s*.3,3.25,0]],.025,H,4);
  latheG(G,[[0,3.66],[.1,3.66],[.19,3.83],[.17,4.02],[.07,4.12],[0,4.13]],L,6,s*.6,0)}
 latheG(G,[[0,3.55],[.13,3.58],[.23,3.9],[.19,4.15],[.07,4.27],[0,4.28]],L,6);latheG(G,[[.06,4.27],[.02,4.45],[0,4.47]],H,5)})}
function mtzLLaurel(){return scu('mtzLLaurel',G=>{const tr=0x6b5a48;
 tubeG(G,[[0,0,0],[.05,1.6,0],[.1,2.6,.05]],[.55,.42,.36],tr,7);
 for(const[a,b]of[[1,0],[-.6,.8],[-.5,-.8]])tubeG(G,[[a*1.0,0,b*1.0],[a*.45,.55,b*.45],[0,1.2,0]],[.1,.2,.26],tr,5);
 for(const[a,b,c]of[[1.0,3.7,.3],[-1.4,3.5,-.6],[.3,3.4,-1.3]])tubeG(G,[[0,2.4,0],[a*.6,b-.4,c*.6],[a,b,c]],[.22,.15,.1],tr,5);
 ellG(G,0,4.7,0,3.6,1.6,3.4,MTZL.hoja,12,6,.25,3);ellG(G,1.5,5.4,.6,2.4,1.3,2.2,MTZL.hoja2,10,5,.3,5);ellG(G,-1.6,5.2,-.7,2.3,1.2,2.2,0x467f3a,10,5,.3,7);ellG(G,.2,6.1,-.3,1.9,1.1,1.9,0x5a9c45,9,4,.25,9)})}
function mtzLJarron(){return scu('mtzLJar',G=>{mtzB(G,-.55,0,-.55,.55,.7,.55,MTZ.trim);mtzB(G,-.62,.7,-.62,.62,.8,.62,MTZ.trim);
 latheG(G,[[0,.8],[.25,.8],[.2,.95],[.3,1.1],[.55,1.3],[.7,1.62],[.74,1.72],[0,1.72]],MTZ.trim,10);ellG(G,0,1.85,0,.72,.45,.72,0x4f9a3a,9,4,.35,2);
 for(let k=0;k<6;k++){const a=k/6*6.283;ellG(G,Math.cos(a)*.45,2.0,Math.sin(a)*.45,.14,.12,.14,k%2?0xe8443a:0xf2c53a,5,3)}})}
/* ---------- Parque de la Libertad ---------- */
mtzHito('libertad',C=>{const{cx,cz,PG,boxes,r}=C;mtzSuelo(C);
 const B=(x0,y0,z0,x1,y1,z1,c,o)=>mtzB(PG,cx+x0,y0,cz+z0,cx+x1,y1,cz+z1,c,o);
 B(-16,.16,-16,16,.2,16,MTZL.pav,{lo:1});
 B(-1.2,.2,-16,1.2,.212,16,MTZL.ter,{lo:1});B(-16,.2,-1.2,16,.212,1.2,MTZL.ter,{lo:1});B(-.25,.212,-16,.25,.22,16,MTZL.anillo,{lo:1});B(-16,.212,-.25,16,.22,.25,MTZL.anillo,{lo:1});
 for(const s of[-1,1]){B(-12.6,.2,s>0?10.8:-12.6,12.6,.21,s>0?12.6:-10.8,MTZL.anillo,{lo:1});B(s>0?10.8:-12.6,.2,-12.6,s>0?12.6:-10.8,.21,12.6,MTZL.anillo,{lo:1})}
 /* césped con bordillo y verja baja de hierro */
 const H=MTZ.hierro,valla=(x0,z0,x1,z1)=>{const L=Math.abs(x1-x0)+Math.abs(z1-z0),n=Math.max(1,Math.round(L/1.25));for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;B(x-.04,.3,z-.04,x+.04,.72,z+.04,H)}
  const a=Math.min(x0,x1),b=Math.max(x0,x1),c=Math.min(z0,z1),d=Math.max(z0,z1);for(const y of[.42,.64])B(a-.02,y,c-.02,b+.02,y+.035,d+.02,H)};
 const cesped=(x0,z0,x1,z1,v)=>{B(x0,.16,z0,x1,.3,z1,0xcfc6b4);B(x0+.14,.3,z0+.14,x1-.14,.33,z1-.14,MTZL.ces,{lo:1});
  if(v)for(const e of v){if(e==='x0')valla(x0+.07,z0+.07,x0+.07,z1-.07);if(e==='x1')valla(x1-.07,z0+.07,x1-.07,z1-.07);if(e==='z0')valla(x0+.07,z0+.07,x1-.07,z0+.07);if(e==='z1')valla(x0+.07,z1-.07,x1-.07,z1-.07)}};
 for(const sx of[-1,1])for(const sz of[-1,1]){const m=(a,b)=>a*sx<b*sx?[a,b]:[b,a],n=(a,b)=>a*sz<b*sz?[a,b]:[b,a];
  {const[x0,x1]=m(sx*1.3,sx*12.6),[z0,z1]=n(sz*12.9,sz*15.3);cesped(Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),[sz>0?'z0':'z1'])}
  {const[x0,x1]=m(sx*12.9,sx*15.3),[z0,z1]=n(sz*1.3,sz*12.6);cesped(Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),[sx>0?'x0':'x1'])}
  {const a=Math.min(sx*1.3,sx*10.6),b=Math.max(sx*1.3,sx*10.6),c=Math.min(sz*1.3,sz*10.6),d=Math.max(sz*1.3,sz*10.6);cesped(a,c,b,d,[sx>0?'x1':'x0',sz>0?'z1':'z0'])}
  putGB(PG,mtzLJarron(),cx+sx*14.1,.2,cz+sz*14.1,0,1);boxes.push({x0:cx+sx*14.1-.6,x1:cx+sx*14.1+.6,z0:cz+sz*14.1-.6,z1:cz+sz*14.1+.6,h:1.8});
  for(const[a,b]of[[6.5,14.1],[14.1,6.5]])if(pOK(cx+sx*a,cz+sz*b,8,'tree')){putGB(PG,mtzLLaurel(),cx+sx*a,.3,cz+sz*b,r()*6,.85+r()*.2);boxes.push({x0:cx+sx*a-.5,x1:cx+sx*a+.5,z0:cz+sz*b-.5,z1:cz+sz*b+.5,h:4})}
  if(pOK(cx+sx*9.4,cz+sz*9.4,12,'palm')){putGB(PG,mtzPalmaReal(),cx+sx*9.4,.3,cz+sz*9.4,r()*6,.95);boxes.push({x0:cx+sx*9.4-.3,x1:cx+sx*9.4+.3,z0:cz+sz*9.4-.3,z1:cz+sz*9.4+.3,h:6})}
  ellG(PG,cx+sx*3.2,.5,cz+sz*8.8,.9,.45,.6,0x3f8a3a,8,4,.3,sx+sz*3+5);ellG(PG,cx+sx*9.0,.5,cz+sz*5.8,.6,.45,.9,0x3f8a3a,8,4,.3,sx*2+sz+9);
  for(const t of[4.5,8.6]){putGB(PG,mtzBanco(),cx+sx*t,.2,cz+sz*12.2,Math.atan2(0,sz),1);putGB(PG,mtzBanco(),cx+sx*12.2,.2,cz+sz*t,Math.atan2(sx,0),1)}
  if(pOK(cx+sx*11.7,cz+sz*11.7,4.5,'lamp'))putGB(PG,mtzLFarolParque(),cx+sx*11.7,.2,cz+sz*11.7,0,1)}
 for(const[a,b]of[[2,15.3],[-2,-15.3],[15.3,-2],[-15.3,2]])if(pOK(cx+a,cz+b,4.5,'lamp'))putGB(PG,mtzLFarolParque(),cx+a,.2,cz+b,0,1);
 /* plazoleta circular y monumento a Martí con la Libertad (mira al sur, hacia Milanés) */
 latheG(PG,[[6.6,.16],[6.6,.36],[0,.36]],MTZL.pav,24,cx,cz);latheG(PG,[[6.6,.365],[5.95,.365]],MTZL.ter,24,cx,cz);latheG(PG,[[4.6,.365],[4.2,.365]],MTZL.ter,24,cx,cz);
 latheG(PG,[[3.9,.36],[3.9,.52],[3.4,.52],[3.4,.68],[0,.68]],MTZL.gr,8,cx,cz);
 B(-1.55,.68,-1.55,1.55,1.05,1.55,MTZL.grO);B(-1.32,1.05,-1.32,1.32,1.3,1.32,MTZL.gr);B(-1.05,1.3,-1.05,1.05,3.7,1.05,MTZL.mar);
 for(const a of[-1,1])for(const b of[-1,1])B(a*1.05-.16,1.3,b*1.05-.16,a*1.05+.16,3.7,b*1.05+.16,MTZL.gr);
 for(const[ax,az]of[[0,1],[0,-1],[1,0],[-1,0]]){const pts=[];for(let k=0;k<=9;k++){const t=k/9*6.283;pts.push([cx+ax*1.1+(az?Math.cos(t)*.42:0),2.5+Math.sin(t)*.42,cz+az*1.1+(ax?Math.cos(t)*.42:0)])}tubeG(PG,pts,.06,MTZL.bro,5)}
 B(-1.32,3.7,-1.32,1.32,3.95,1.32,MTZL.gr);B(-1.2,3.95,-1.2,1.2,4.1,1.2,MTZL.gr);B(-.8,4.1,-.8,.8,5.5,.8,MTZL.mar);
 ellG(PG,cx,4.8,cz+.82,.22,.22,.04,MTZL.bro,5,3);for(const s of[-1,1])tubeG(PG,[[cx+s*.8,4.2,cz+.82],[cx+s*.95,4.6,cz+.6],[cx+s*.86,5.0,cz+.2]],.08,MTZL.gr,5);
 B(-1.05,5.5,-1.05,1.05,5.75,1.05,MTZL.gr);B(-.66,5.75,-.66,.66,6.05,.66,MTZL.grO);
 putGB(PG,mtzLMarti(),cx,6.05,cz,0,1.32);
 B(-1.15,.68,1.55,1.15,1.15,3.05,MTZL.gr);B(-1.25,1.15,1.45,1.25,1.25,3.15,MTZL.grO);ellG(PG,cx,1.3,cz+2.3,.95,.32,.7,0xd6d0c2,9,4,.35,11);
 putGB(PG,mtzLLibertad(),cx,1.4,cz+2.3,0,1.05);
 boxes.push({x0:cx-1.6,x1:cx+1.6,z0:cz-1.6,z1:cz+3.2,h:9.5});
 for(const a of[-1,1])for(const b of[-1,1])putGB(PG,mtzLFarolParque(),cx+a*2.5,.68,cz+b*2.5,0,1);
 for(let k=0;k<8;k++){const an=(k*45+22.5)*Math.PI/180,bx=Math.cos(an)*6.05,bz=Math.sin(an)*6.05;if(Math.abs(Math.cos(an))>.8&&Math.cos(an)>0)continue;putGB(PG,mtzBanco(),cx+bx,.36,cz+bz,Math.atan2(bx,bz),1)}
 /* plataforma de «Leda y el cisne», al este */
 latheG(PG,[[2.6,.16],[2.6,.36],[2.3,.36],[2.3,.5],[0,.5]],MTZL.gr,8,cx+8.9,cz);putGB(PG,mtzLLeda(),cx+8.9,.5,cz,-Math.PI/2,1);
 boxes.push({x0:cx+8.9-2,x1:cx+8.9+2,z0:cz-2,z1:cz+2,h:1.2});
 for(const s of[-1,1])if(pOK(cx+8.9,cz+s*3.1,4.5,'lamp'))putGB(PG,mtzLFarolParque(),cx+8.9,.3,cz+s*3.1,0,1)});
/* ---------- edificios alrededor del parque ---------- */
mtzHito('palacio_gobierno',C=>{const o=mtzLOrient(C,{cara:'o',a0:-16,a1:16});const col=0xf0dfb4;
 mtzLBloque(C,o.cara,o.u0,o.u1,16,col,14,(W,D)=>mtzLNeo(W,D,{col,mad:0x3a5f3a,hs:[6.2,5.4],prof:3.6,n:9,portal:'arcos',balcon:'ind',frontoncillos:true,remate:'bal',fronton:W/9*3+.4,frH:2.4,bandera:true}))});
mtzHito('farmacia_triolet',C=>{const o=mtzLOrient(C,{cara:'n',a0:-16,a1:-1});const col=0xf4eee0;
 mtzLBloque(C,o.cara,o.u0,o.u1,13,col,11,(W,D)=>mtzLNeo(W,D,{col,mad:MTZL.verdeV,hs:[5.6,4.6],prof:2.8,n:4,portal:'col',tienda:true,balcon:'corrido',nv:4,remate:'bal',fronton:4.2,frH:1.5}))});
mtzHito('casino_espanol',C=>{const o=mtzLOrient(C,{cara:'s',a0:-16,a1:0});const col=0xf2d98c;
 mtzLBloque(C,o.cara,o.u0,o.u1,14,col,12,(W,D)=>mtzLNeo(W,D,{col,mad:0x6b3f22,hs:[5.4,5.2],prof:3.2,n:4,portal:'pares',colAlta:true,balcon:'corrido',nv:4,remate:'bal',fronton:W/2,frH:2}))});
mtzHito('hotel_velasco',C=>{const o=mtzLOrient(C,{cara:'s',a0:0,a1:16});const col=0xa9d3c6;
 mtzLBloque(C,o.cara,o.u0,o.u1,13,col,14,(W,D)=>mtzLNeo(W,D,{col,mad:0x2f5f8f,hs:[5.0,4.0,3.8],prof:2.8,n:5,portal:'arcos',balcon:'ind',nv:5,frontoncillos:true,remate:'pretil',cresta:true}))});
