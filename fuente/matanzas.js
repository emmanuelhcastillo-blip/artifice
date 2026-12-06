/* ARTÍFICE · MATANZAS — centro histórico inspirado en Matanzas, Cuba (la «Atenas de Cuba»), en estilo cómic 70s.
   Mundo Tierra más pequeño (OPENHALF=8) y con más detalle: casonas neoclásicas con pilastras, cornisas, pretiles,
   persianas, rejas y balcones de hierro; bajos comerciales con letrero e icono propios; ríos San Juan y Yumurí con
   puentes; bahía con malecón. Los hitos (Teatro Sauto, Parque de la Libertad, catedral…) se registran con mtzReg().
   Orientación: este (+x) = bahía, norte (−z) = Yumurí / Versalles, sur (+z) = San Juan / Pueblo Nuevo.
   API para hitos (ver docs/matanzas/API.md): ctx C = {i,j,cx,cz,WG,PG,boxes,r,dd,bi}. */
const MTZ={HALF:10,BAHIA:5,RIO_SJ:4,RIO_YU:-4,hitos:new Map(),
 col:[0xf2d16b,0x8fd0c8,0xf3a38a,0x9bc4e8,0xe8b4d0,0xf6ead2,0xb9dd9a,0xf0b060,0xd8c0e8,0xa8e0d0,0xf7c9a0,0xc9e2f2],
 trim:0xf7f1e3,mad:[0x2f6b4f,0x2f5f8f,0x6b3f22,0x3a7a7a,0x7a2f2f,0x4d7f3a],hierro:0x23252b,teja:0xb4532e,
 piedra:0xd9ccb0,acera:0xcfc4ae,agua:0x3b8fb5,verde:0x6cb04a};
function mtzReg(i,j,fn){MTZ.hitos.set(i+','+j,fn)}
/* hitos y puentes por nombre: el mapa real (fuente/mtz_mapa.js → MTZ_MAPA) decide en qué sector cae cada uno */
const MTZ_HITOS=new Map(),MTZ_PUENTES=new Map();function mtzHito(n,fn){MTZ_HITOS.set(n,fn)}function mtzPuenteTipo(n,fn){MTZ_PUENTES.set(n,fn)}
const MTZ_RESPALDO={libertad:[0,0],farmacia_triolet:[1,0],palacio_gobierno:[0,-1],casino_espanol:[-1,0],hotel_velasco:[0,1],vigia_plaza:[3,1],sauto:[4,1],junco:[3,0],bomberos:[4,0],ediciones_vigia:[2,1],catedral:[2,0],monserrate:[-5,-6],san_severino:[4,-6],san_pedro:[-2,-6]};
const mtzMapa=()=>typeof MTZ_MAPA!=='undefined'?MTZ_MAPA:null;
function mtzHitoEn(i,j){const M=(mtzMapa()&&mtzMapa().hitos)||MTZ_RESPALDO;for(const n in M){const p=M[n];if(p[0]===i&&p[1]===j&&MTZ_HITOS.has(n))return MTZ_HITOS.get(n)}return MTZ.hitos.get(i+','+j)}
const MTZ_ALIAS={dubrocq:'hierro_yumuri',puente_dubrocq:'hierro_yumuri'};
function mtzEstiloPuente(n){if(!n)return null;for(const k of[n,MTZ_ALIAS[n],n.replace(/^puente_/,''),MTZ_ALIAS[n.replace(/^puente_/,'')]])if(k&&MTZ_PUENTES.has(k))return MTZ_PUENTES.get(k);return null}
function mtzPuenteEn(i,j){const M=mtzMapa();if(!M||!M.puentes)return undefined;return M.puentes.find(p=>p.i===i&&p.j===j)||null}
function mtzZona(i,j){if(mtzHitoEn(i,j))return'hito';const M=mtzMapa();if(M&&M.celdas){const t=M.celdas[i+','+j]||'campo';return t==='hito'?'manzana':t}if(i>MTZ.BAHIA)return'mar';if(i===MTZ.BAHIA)return'malecon';
 if(j===MTZ.RIO_SJ||j===MTZ.RIO_YU)return'rio';if(j>MTZ.RIO_SJ)return'pueblonuevo';if(j<MTZ.RIO_YU)return'versalles';return'centro'}
const mtzB=(G,x0,y0,z0,x1,y1,z1,c,o)=>box(G,x0,y0,z0,x1,y1,z1,c,o||{lo:.86});
/* caja pegada a la fachada: sin cara trasera ni inferior (ahorra ~20% y nadie las ve) */
function mtzP(G,x0,y0,z0,x1,y1,z1,col){const c=rgb(col),f=k=>c.map(v=>v*k),sd=k=>{const a=f(k*.86),b=f(k);return[a,a,b,b]};
 G.q([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],sd(FS_.px),null);G.q([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],sd(FS_.nx),null);
 G.q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],sd(FS_.pz),null);const t=f(FS_.top);G.q([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[t,t,t,t],null)}
/* placa frontal (un solo cuadrilátero): lamas, paneles y letreros finos */
function mtzQ(G,x0,y0,x1,y1,z,col){const c=rgb(col).map(v=>v*FS_.pz);G.q([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[0,0,1],[c,c,c,c],null)}
const mtzSlope=(G,a,b,c,d,col)=>{const k=rgb(col),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);G.q([a,b,c,d],n,[k,k,k,k],null)};
/* edificio destructible: si está destruido deja escombros; si no, dibuja y registra colisión + vida */
function mtzEdif(C,x,z,w,d,h,col,draw){const k=C.bi++,R0=C.r;C.r=mul32(hstr('mtzE'+C.i+','+C.j+','+k)+3);
 try{if(C.dd&&C.dd.has(k)){rubble(C.PG,C.r,x,z,w,d,col);return false}draw()}finally{C.r=R0}
const key=C.i+','+C.j+','+k,mhp=150+w*d*h*.05,hp=HPM.has(key)?HPM.get(key):mhp;
 C.boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:h+.45,bk:k,key,hp,mhp,cx:x,cz:z,w,d,col});return true}
const MTZ_YAW={s:0,n:Math.PI,e:Math.PI/2,o:-Math.PI/2};
/* ---------- piezas cacheadas (se construyen una vez y se copian) ---------- */
function mtzColumna(h,col){col=col||MTZ.trim;return scu('mtzCol'+h+'_'+col,G=>{mtzB(G,-.32,0,-.32,.32,.3,.32,shade(col,.9));
 latheG(G,[[0,.3],[.27,.3],[.27,.4],[.22,.46],[.21,h*.5],[.18,h-.5],[.2,h-.44],[.26,h-.36],[0,h-.36]],col,10);mtzB(G,-.34,h-.36,-.34,.34,h,.34,col)})}
function mtzBaranda(){return scu('mtzBar',G=>{const H=MTZ.hierro;mtzB(G,-.5,.95,-.04,.5,1.02,.04,H);mtzB(G,-.5,.06,-.03,.5,.11,.03,H);
 for(let k=0;k<6;k++){const x=-.42+k*.168;mtzB(G,x-.015,.1,-.015,x+.015,.95,.015,H)}ellG(G,0,.55,0,.12,.12,.03,H,6,3)})}
function mtzFarolPared(){return scu('mtzFarP',G=>{const H=MTZ.hierro;mtzB(G,-.05,0,0,.05,.08,.55,H);mtzB(G,-.05,-.3,.02,.05,.06,.1,H);
 latheG(G,[[0,-.05],[.12,-.05],[.17,.18],[.13,.4],[.05,.48],[0,.5]],0xfff0a0,8,0,.62);latheG(G,[[.18,.42],[.06,.56],[0,.6]],H,8,0,.62)})}
function mtzBanco(){return scu('mtzBanco',G=>{const H=MTZ.hierro,M=0x9a5b2e;for(const x of[-.85,.85]){mtzB(G,x-.05,0,-.25,x+.05,.45,-.18,H);mtzB(G,x-.05,0,.18,x+.05,.45,.25,H);mtzB(G,x-.05,.4,-.28,x+.05,.47,.28,H);mtzB(G,x-.05,.45,.22,x+.05,.95,.3,H)}
 for(let k=0;k<3;k++)mtzB(G,-1,.47,-.26+k*.16,1,.52,-.14+k*.16,M);for(let k=0;k<2;k++)mtzB(G,-1,.6+k*.17,.25,1,.72+k*.17,.3,M)})}
function mtzPalmaReal(){return scu('mtzPalma',G=>{tubeG(G,[[0,0,0],[0,4,.05],[.05,8,.08],[0,9.6,0]],[.34,.27,.24,.2],0xd8d2c4,8);
 latheG(G,[[.2,9.4],[.28,10.2],[.22,11.2],[.12,11.6],[0,11.7]],0x6fae3c,8);
 for(let k=0;k<9;k++){const a=k/9*6.283,dx=Math.cos(a),dz=Math.sin(a),L=3.4;const p=[[0,11.5,0],[dx*L*.4,12.3,dz*L*.4],[dx*L*.8,12,dz*L*.8],[dx*L,11.1,dz*L]];ribG(G,p,[.08,.42,.36,.05],k%2?0x4f9a32:0x5fb03a)}})}
function mtzFlamboyan(){return scu('mtzFlam3',G=>{const rn=mul32(4242);tubeG(G,[[0,0,0],[.05,1.2,0],[.1,2.2,.05]],[.34,.27,.22],0x6f5a44,8);
 for(let k=0;k<6;k++){const a=k/6*6.283+rn()*.5,R=2.6+rn()*1.2;tubeG(G,[[.1,2.1,.05],[Math.cos(a)*R*.45,3.1+rn()*.3,Math.sin(a)*R*.45],[Math.cos(a)*R,3.7+rn()*.4,Math.sin(a)*R]],[.17,.1,.05],0x6f5a44,5)}
 for(let k=0;k<16;k++){const a=rn()*6.283,d=Math.sqrt(rn())*4,x=Math.cos(a)*d,z=Math.sin(a)*d,flor=k>=7,y=4.3-d*d*.05+rn()*.3+(flor?.45:0);
  ellG(G,x,y,z,1.35+rn()*.6,.75+rn()*.3,1.35+rn()*.6,flor?(rn()<.6?0xe0401f:0xf06a2a):(rn()<.5?0x4f8a2e:0x5f963a),10,5,.22,k+11)}})}
function mtzFarola(){return scu('mtzFarola2',G=>{const H=MTZ.hierro;latheG(G,[[0,0],[.3,0],[.3,.25],[.18,.35],[.12,.8],[.09,3.6],[.14,3.7],[0,3.72]],H,8);
 for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){tubeG(G,[[0,3.3,0],[a*.4,3.5,b*.4],[a*.6,3.75,b*.6]],.035,H,5);latheG(G,[[0,3.5],[.07,3.52],[.17,3.62],[.19,3.8],[.14,3.97],[0,4.03]],0xfff0a0,8,a*.6,b*.6);}
 for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])latheG(G,[[.03,4.02],[.2,4.06],[.16,4.14],[0,4.24]],H,8,a*.6,b*.6);latheG(G,[[0,3.9],[.2,3.95],[.1,4.4],[0,4.5]],0xfff0a0,8)})}
function mtzFarolaLuz(C,x,y,z,s){if(!C.NG)return;s=s||1;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a*.6*s,Z=z+b*.6*s;mtzB(C.NG,X-.15*s,y+3.56*s,Z-.15*s,X+.15*s,y+3.98*s,Z+.15*s,0xffd27a)}mtzB(C.NG,x-.13*s,y+3.95*s,z-.13*s,x+.13*s,y+4.35*s,z+.13*s,0xffd27a)}
/* letreros: color de la tienda + icono en relieve (sin texto) */
const MTZ_TIENDAS=[['farmacia',0x2e9e5e],['panaderia',0xd98b3a],['barberia',0x2f5fa8],['heladeria',0xf27ca8],['cafeteria',0x7a4a2a],['bodega',0xc0392b],
 ['ferreteria',0x5d6d7e],['libreria',0x6b4fa0],['paladar',0x2f8f8f],['tabaqueria',0x8e5a2a],['dulceria',0xe86fa0],['zapateria',0xa04040],['floreria',0x4fa84f],['relojeria',0x3d5a80]];
function mtzIcono(t){return scu('mtzIco'+t,G=>{const W=0xfff6e0,H=MTZ.hierro;switch(t){
 case'farmacia':mtzB(G,-.12,-.4,0,.12,.4,.12,W);mtzB(G,-.4,-.12,0,.4,.12,.12,W);break;
 case'panaderia':ellG(G,0,0,.08,.55,.24,.14,0xe0a050,10,5);for(let k=-1;k<=1;k++)mtzB(G,k*.22-.03,.05,.18,k*.22+.03,.2,.22,0x9a5a20);break;
 case'barberia':for(let k=0;k<6;k++)mtzB(G,-.1,-.45+k*.15,0,.1,-.3+k*.15,.18,[0xe03030,W,0x3050c0][k%3]);break;
 case'heladeria':latheG(G,[[0,-.45],[.2,.05],[0,.05]],0xe0b070,8,0,.1);ellG(G,0,.2,.1,.24,.22,.22,0xffb0d0,8,4);break;
 case'cafeteria':latheG(G,[[0,-.3],[.24,-.3],[.28,.15],[0,.15]],W,10,0,.12);tubeG(G,[[.26,0,.12],[.42,-.05,.12],[.26,-.2,.12]],.04,W,5);break;
 case'bodega':for(let k=-1;k<=1;k++)latheG(G,[[0,-.4],[.12,-.4],[.12,.05],[.05,.2],[.05,.4],[0,.4]],k?0x2f8f4f:0xc08a30,8,k*.3,.1);break;
 case'ferreteria':mtzB(G,-.05,-.45,0,.05,.3,.1,0x9a6a3a);mtzB(G,-.3,.25,0,.3,.45,.12,0xb0b8c0);break;
 case'libreria':mtzSlope(G,[0,-.3,.12],[-.5,-.2,.05],[-.5,.3,.05],[0,.2,.12],W);mtzSlope(G,[.5,-.2,.05],[0,-.3,.12],[0,.2,.12],[.5,.3,.05],W);break;
 case'paladar':latheG(G,[[0,-.05],[.38,-.05],[.42,.02],[0,.02]],W,12,0,.1);mtzB(G,.5,-.4,0,.54,.35,.08,H);mtzB(G,-.54,-.4,0,-.5,.35,.08,H);break;
 case'tabaqueria':tubeG(G,[[-.45,0,.1],[.45,0,.1]],.09,0x8a5028,8);mtzB(G,.12,-.1,.0,.2,.1,.2,0xd03030);break;
 case'dulceria':latheG(G,[[0,-.35],[.42,-.35],[.42,0],[.3,0],[.3,.2],[0,.2]],0xffd0e0,10,0,.1);ellG(G,0,.28,.1,.08,.08,.08,0xe03030,6,3);break;
 case'zapateria':mtzB(G,-.4,-.3,0,.35,-.15,.16,H);mtzB(G,-.4,-.15,0,-.1,.25,.16,0x8a4a2a);mtzB(G,-.1,-.15,0,.35,.0,.16,0x8a4a2a);break;
 case'floreria':for(let k=0;k<5;k++){const a=k/5*6.283;ellG(G,Math.cos(a)*.2,Math.sin(a)*.2,.1,.15,.15,.08,0xf04070,6,3)}ellG(G,0,0,.14,.1,.1,.06,0xf5d23a,6,3);break;
 case'relojeria':latheG(G,[[0,0],[.36,0],[.36,.06],[0,.06]].map(p=>[p[0],p[1]]),W,14,0,0);mtzB(G,-.02,0,.08,.02,.28,.1,H);mtzB(G,0,-.02,.08,.2,.02,.1,H);break}})}
/* vano (puerta/ventana) en la fachada local (frente en z=zf), con marco, guardapolvo y persiana o reja */
/* moldura: extruye un perfil [[dz,dy],...] (de la pared hacia fuera y arriba) a lo largo de x; da cornisas redondeadas en vez de cajas */
function mtzMold(G,x0,x1,y,z,prof,col){const c=rgb(col);for(let k=0;k<prof.length-1;k++){const a=prof[k],b=prof[k+1],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy)||1,n=[0,-dz/l,dy/l],sh=.82+.18*Math.max(n[1],0)+.08*n[2],cc=c.map(v=>v*sh);
  G.q([[x0,y+a[1],z+a[0]],[x1,y+a[1],z+a[0]],[x1,y+b[1],z+b[0]],[x0,y+b[1],z+b[0]]],n,[cc,cc,cc,cc],null)}
 const e=prof.map(p=>[p[0],p[1]]);for(const[x,sg]of[[x0,-1],[x1,1]]){for(let k=1;k<e.length-1;k++){const P=q=>[x,y+e[q][1],z+e[q][0]];const t=sg<0?[P(0),P(k),P(k+1)]:[P(0),P(k+1),P(k)];G.q([t[0],t[1],t[2],t[2]],[sg,0,0],[c,c,c,c],null)}}}
const MTZ_CORNISA=[[0,0],[.06,.05],[.1,.16],[.16,.22],[.26,.27],[.36,.36],[.44,.47],[.46,.56],[.4,.6],[0,.6]],MTZ_IMPOSTA=[[0,0],[.1,.03],[.16,.09],[.18,.17],[.12,.23],[0,.25]],MTZ_DINTEL=[[0,0],[.08,.04],[.14,.1],[.24,.16],[.3,.22],[.3,.27],[0,.28]];
function mtzVano(G,x,y,w,h,zf,tipo,cm,trim){const T=trim||MTZ.trim;
 mtzP(G,x-w/2-.14,y,zf,x-w/2,y+h,zf+.1,T);mtzP(G,x+w/2,y,zf,x+w/2+.14,y+h,zf+.1,T);mtzP(G,x-w/2-.14,y+h,zf,x+w/2+.14,y+h+.16,zf+.12,T);
 mtzMold(G,x-w/2-.3,x+w/2+.3,y+h+.16,zf,MTZ_DINTEL,T);mtzQ(G,x-w/2,y,x+w/2,y+h,zf+.01,0x2a2622);
 if(tipo==='reja'){mtzQ(G,x-w/2,y,x+w/2,y+h,zf+.04,shade(cm,.6));for(let k=1;k<6;k++){const bx=x-w/2+k*w/6;mtzP(G,bx-.025,y,zf+.08,bx+.025,y+h,zf+.13,MTZ.hierro)}mtzP(G,x-w/2,y+h*.72,zf+.08,x+w/2,y+h*.72+.05,zf+.13,MTZ.hierro);mtzP(G,x-w/2-.05,y-.1,zf,x+w/2+.05,y,zf+.24,T)}
 else{const hw=w/2-.03;for(const s of[-1,1]){const x0=s<0?x-w/2+.02:x+.01,x1=s<0?x-.01:x+w/2-.02;mtzP(G,x0,y+.03,zf+.03,x1,y+h-.03,zf+.09,cm);
   const n=tipo==='puerta'?2:4;for(let k=0;k<n;k++){const yy=y+.25+k*(h-.5)/n;tipo==='puerta'?mtzP(G,x0+.12,yy+.08,zf+.09,x1-.12,yy+(h-.5)/n-.1,zf+.12,shade(cm,.8)):mtzQ(G,x0+.06,yy,x1-.06,yy+.07,zf+.095,shade(cm,.62))}}
  if(tipo!=='puerta')mtzP(G,x-w/2-.08,y-.1,zf,x+w/2+.08,y,zf+.2,T)}
 if(tipo==='puerta'&&h>=2.8&&w<=2.6){const r=w/2*.96,yc=y+h-r,z=zf+.13,c=rgb(T).map(v=>v*FS_.pz),cc=[c,c,c,c];
  const tira=(x0,y0,x1,y1,wd)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,px=-dy/l*wd/2,py=dx/l*wd/2;G.q([[x0-px,y0-py,z],[x1-px,y1-py,z],[x1+px,y1+py,z],[x0+px,y0+py,z]],[0,0,1],cc,null)};
  mtzQ(G,x-w/2,yc,x+w/2,y+h,zf+.12,0x34505e);for(let k=1;k<6;k++){const an=Math.PI*k/6;tira(x,yc,x+Math.cos(an)*r,yc+Math.sin(an)*r,.05)}
  for(let k=0;k<10;k++){const a0=Math.PI*k/10,a1=Math.PI*(k+1)/10;tira(x+Math.cos(a0)*r,yc+Math.sin(a0)*r,x+Math.cos(a1)*r,yc+Math.sin(a1)*r,.08)}tira(x-w/2,yc,x+w/2,yc,.09)}}
/* casona colonial en coordenadas locales: ancho W (x), fondo D (z), frente en z=+D/2. o={pisos,col,tienda,portal,balcon,teja,almacen,r} */
function mtzCasonaGB(W,D,o){const L=new GB(),luz=(x,y,w,h,z)=>{if(o.r()<.55)mtzQ(L,x-w/2+.05,y+.05,x+w/2-.05,y+h-.05,z,0xffaa3c)},G=new GB(),r=o.r,col=o.col,T=o.trim||MTZ.trim,cm=o.mad,pisos=o.pisos||1,H1=o.almacen?4.6:4.4,H=pisos===1?(o.placa?4.4:o.teja?4.6:5.2):H1+(pisos-1)*3.8+.6,zf=D/2,base=.16;
 const zb=o.portal?zf-2.6:zf;G.p.length;
 mtzB(G,-W/2,base,-D/2,W/2,H,zb,col,{lo:.8});mtzP(G,-W/2-.02,base,zb-.02,W/2+.02,.75,zb+.06,shade(col,.72));
 const nb=Math.max(1,Math.round(W/2.7)),bw=W/nb;
 if(!o.placa)for(let k=0;k<=nb;k++){const x=-W/2+k*bw;mtzP(G,x-.2,.75,zb,x+.2,H-.9,zb+.12,T)}
 mtzMold(G,-W/2-.05,W/2+.05,H-1.02,zb,MTZ_CORNISA,T);
 if(o.teja){const e=zb+.7,yt=H-.42,Rz=-D/2+1,tw=.46,n=Math.ceil((W+.6)/tw),hh=.13;for(let k=0;k<n;k++){const x0=-W/2-.3+k*tw,xm=x0+tw/2,x1=x0+tw,tc=shade(MTZ.teja,.9+((k*37)%7)*.03);mtzSlope(G,[x0,yt,e],[xm,yt+hh,e],[xm,yt+1.9+hh,Rz],[x0,yt+1.9,Rz],tc);mtzSlope(G,[xm,yt+hh,e],[x1,yt,e],[x1,yt+1.9,Rz],[xm,yt+1.9+hh,Rz],shade(tc,.8))}
  mtzP(G,-W/2-.3,yt+1.85,-D/2+.8,W/2+.3,yt+2.05,-D/2+1.2,shade(MTZ.teja,.7))}
 else{mtzB(G,-W/2,H-.42,zb-.25,W/2,H+.55,zb+.05,col);mtzP(G,-W/2-.06,H+.5,zb-.3,W/2+.06,H+.64,zb+.12,T);
  if(o.balaustre){for(let x=-W/2+.25;x<W/2-.2;x+=.38)mtzP(G,x-.07,H-.42,zb+.05,x+.07,H+.5,zb+.17,T)}
  for(let k=0;k<=nb;k++){const x=-W/2+k*bw;mtzP(G,x-.24,H-.42,zb-.1,x+.24,H+.75,zb+.16,T);if(!o.placa&&(k%2===0||nb<3))latheG(G,[[0,H+.75],[.2,H+.75],[.24,H+.95],[.14,H+1.15],[.03,H+1.35],[0,H+1.4]],T,6,x,zb)}}
 /* planta baja */
 const tienda=o.tienda;
 if(tienda){const tc=MTZ_TIENDAS.find(t=>t[0]===tienda)[1],nv=Math.max(1,Math.min(2,Math.floor(W/3.6))),sw=W/nv;
  for(let k=0;k<nv;k++){const x=-W/2+sw*(k+.5),ww=Math.min(2.6,sw-.9);mtzQ(G,x-ww/2,base,x+ww/2,3.3,zb+.01,0x23303c);mtzQ(G,x-ww/2+.1,base+.9,x+ww/2-.1,3.1,zb+.03,0x5f8fa8);mtzQ(L,x-ww/2+.1,base+.9,x+ww/2-.1,3.1,zb+.04,0xffd27a);
   mtzP(G,x-.04,base+.9,zb+.05,x+.04,3.1,zb+.08,T);mtzP(G,x-ww/2-.15,base,zb,x-ww/2,3.45,zb+.12,T);mtzP(G,x+ww/2,base,zb,x+ww/2+.15,3.45,zb+.12,T);mtzP(G,x-ww/2-.15,3.3,zb,x+ww/2+.15,3.45,zb+.12,T);
   for(let s=0;s<Math.ceil(ww/.5);s++){const x0=x-ww/2+s*.5,x1=Math.min(x+ww/2,x0+.5);mtzSlope(G,[x0,3.05,zb+1.4],[x1,3.05,zb+1.4],[x1,3.55,zb+.04],[x0,3.55,zb+.04],s%2?MTZ.trim:tc)}
   mtzP(G,x-ww/2,2.8,zb+1.36,x+ww/2,3.07,zb+1.42,tc)}
  const sl=Math.min(W-.6,5.2);mtzP(G,-sl/2,3.65,zb,sl/2,4.35,zb+.16,tc);mtzP(G,-sl/2-.08,3.6,zb,sl/2+.08,3.65,zb+.2,T);mtzP(G,-sl/2-.08,4.35,zb,sl/2+.08,4.4,zb+.2,T);
  putGB(G,mtzIcono(tienda),-sl/2+.55,4,zb+.16,0,.72);putGB(G,mtzIcono(tienda),sl/2-.55,4,zb+.16,0,.72);
  for(let k=0;k<Math.floor(sl/.9)-2;k++)mtzQ(G,-sl/2+1.2+k*.9,3.85,-sl/2+1.2+k*.9+.55,4.15,zb+.17,0xfff6e0);
  if(tienda==='barberia')latheG(G,[[0,0],[.12,0],[.12,1.6],[0,1.6]],0xf2f2f2,8,W/2-.4,zb+.25);}
 else for(let k=0;k<nb;k++){const x=-W/2+bw*(k+.5),pu=(k===((nb/2)|0));mtzVano(G,x,pu?base:1.05,Math.min(1.5,bw-.8),pu?3.3:2.45,zb,pu?'puerta':(r()<.55?'reja':'persiana'),cm,T);if(!pu)luz(x,1.05,Math.min(1.5,bw-.8),2.45,zb+.135)}
 /* plantas altas */
 for(let p=1;p<pisos;p++){const y0=H1+(p-1)*3.8+.2;mtzMold(G,-W/2-.04,W/2+.04,y0-.25,zb,MTZ_IMPOSTA,T);
  const corrido=o.balcon&&p===1&&r()<.4;if(corrido){mtzB(G,-W/2+.3,y0,zb,W/2-.3,y0+.14,zb+.95,T,{bot:true,lo:.9});for(let x=-W/2+.8;x<W/2-.6;x+=1)putGB(G,mtzBaranda(),x,y0+.14,zb+.9,0,1)}
  for(let k=0;k<nb;k++){const x=-W/2+bw*(k+.5),ww=Math.min(1.35,bw-.85);mtzVano(G,x,y0+.15,ww,2.6,zb,o.balcon?'puerta':'persiana',cm,T);luz(x,y0+.15,ww,2.6,zb+.135);
   if(o.balcon&&!corrido){mtzB(G,x-ww/2-.35,y0,zb,x+ww/2+.35,y0+.13,zb+.75,T,{bot:true,lo:.9});mtzP(G,x-.15,y0-.4,zb,x+.15,y0,zb+.5,T);putGB(G,mtzBaranda(),x,y0+.13,zb+.7,0,ww/1+.3>1.6?1.3:1)}}}
 if(o.almacen){for(let k=0;k<nb;k++){const x=-W/2+bw*(k+.5);mtzP(G,x-.5,H-1.35,zb,x+.5,H-1.0,zb+.08,0x6b3f22)}}
 if(o.portal){const ch=H1-.25;for(let k=0;k<=nb;k++){const x=-W/2+.35+k*(W-.7)/nb;putGB(G,mtzColumna(Math.round(ch*10)/10),x,base,zf-.35,0,1)}
  mtzB(G,-W/2,ch,zf-.75,W/2,ch+.6,zf+.05,T,{bot:true,lo:.9});mtzB(G,-W/2,ch+.5,zb,W/2,ch+.65,zf,shade(col,.92),{bot:true,lo:.9});mtzP(G,-W/2-.04,base,zb,W/2+.04,base+.06,zf,0xc96a4a);
  for(let k=0;k<nb;k++)putGB(G,mtzFarolPared(),-W/2+bw*(k+.5),ch-.2,zb+.02,0,1)}
 else if(r()<.45)putGB(G,mtzFarolPared(),-W/2+.05+bw*(r()<.5?0:nb),3.1,zb,0,1);
 return{G,L,H:o.teja?H+1.9:H+.9}}
/* coloca una casona en el mundo: cara ∈ s|n|e|o; (x,z) es el centro de su planta en el mundo */
function mtzCasona(C,x,z,W,D,cara,o){o.r=o.r||(()=>C.r());o.col=o.col??MTZ.col[(C.r()*MTZ.col.length)|0];o.mad=o.mad??MTZ.mad[(C.r()*MTZ.mad.length)|0];
 const lat=cara==='e'||cara==='o',w=lat?D:W,d=lat?W:D;let Hh=8;
 mtzEdif(C,x,z,w,d,o.pisos>2?12.2:o.pisos>1?9:5,o.col,()=>{const g=mtzCasonaGB(W,D,o);Hh=g.H;putGB(C.DG||C.PG,g.G,x,0,z,MTZ_YAW[cara],1);if(C.NG&&g.L.i.length)putGB(C.NG,g.L,x,0,z,MTZ_YAW[cara],1);if(C.LG)putGB(C.LG,mtzCasonaLejos(W,D,o,g.H),x,0,z,MTZ_YAW[cara],1)});return Hh}
/* versión lejana (≈60 triángulos): volumen, cornisa, huecos oscuros y toldo */
function mtzCasonaLejos(W,D,o,Ht){const G=new GB(),T=o.trim||MTZ.trim,H=o.teja?Ht-1.9:Ht-.9,zb=o.portal?D/2-2.6:D/2,nb=Math.max(1,Math.round(W/2.7)),bw=W/nb;
 mtzB(G,-W/2,.16,-D/2,W/2,H,zb,o.col,{lo:.8});mtzP(G,-W/2-.1,H-.9,zb,W/2+.1,H-.42,zb+.35,T);
 if(o.teja)mtzSlope(G,[-W/2-.3,H-.42,zb+.7],[W/2+.3,H-.42,zb+.7],[W/2+.3,H+1.5,-D/2+1],[-W/2-.3,H+1.5,-D/2+1],MTZ.teja);else mtzB(G,-W/2,H-.42,zb-.25,W/2,H+.6,zb+.05,o.col);
 const pis=o.pisos||1;for(let p=0;p<pis;p++)for(let k=0;k<nb;k++){const x=-W/2+bw*(k+.5),y=p?4.6+(p-1)*3.8+.35:(o.tienda?.16:1.05),h=p?2.6:(o.tienda?3.1:2.45),w=o.tienda&&!p?Math.min(2.6,bw-.6):Math.min(1.4,bw-.8);mtzQ(G,x-w/2-.14,y,x+w/2+.14,y+h+.16,zb+.01,T);mtzQ(G,x-w/2,y,x+w/2,y+h,zb+.02,p?o.mad:shade(o.mad,.8))}
 if(o.tienda){const tc=MTZ_TIENDAS.find(t=>t[0]===o.tienda)[1];mtzSlope(G,[-W/2+.4,3.05,zb+1.4],[W/2-.4,3.05,zb+1.4],[W/2-.4,3.55,zb+.04],[-W/2+.4,3.55,zb+.04],tc);mtzQ(G,-Math.min(W-.6,5.2)/2,3.65,Math.min(W-.6,5.2)/2,4.35,zb+.05,tc)}
 if(o.portal)mtzB(G,-W/2,H-1.4,zb,W/2,H-.8,D/2,T,{bot:true});return G}
/* ventanas encendidas de noche: se dibujan a plena luz (parecen emitir) solo cuando oscurece */
{const dv=dibujarVegetacion;dibujarVegetacion=function(c){dv(c);if(!c.luces)return;const d=G.day===undefined?1:G.day;if(d>.45)return;
 gl.uniform1f(U.uDay,1.25);setU(0,0,1,1,1,1,0);c.luces.draw();gl.uniform1f(U.uDay,d*(1-.5*(G.storm||0))*(1-.4*(G.wxd||0)))}}
/* LOD: cerca = todo el detalle; lejos = versión ligera de las casonas */
{const vis=visibilidadSector;visibilidadSector=function(c){const v=vis(c);if(v&&c.lejos){const dx=c.i*BLK-cam.x,dz=c.j*BLK-cam.z,u=GFX.lo?58:GFX.q==='ultra'?110:80;c.plain=dx*dx+dz*dz>u*u?c.lejos:c.cerca}return v};
 const dsp=disposeChunk;disposeChunk=function(c){c.luces&&c.luces.dispose();c.luces=null;if(c.lejos){const a=c.cerca,b=c.lejos;c.plain=null;dsp(c);a&&a.dispose();b&&b.dispose()}else dsp(c)}}
function mtzSuelo(C,col){pb(C.PG,C.cx,0,C.cz,LOT+2,.16,LOT+2,col||MTZ.acera);for(const s of[-1,1]){pb(C.PG,C.cx+s*(LOT/2+.95),.16,C.cz,.12,.06,LOT+2,0xe9e2d2);pb(C.PG,C.cx,.16,C.cz+s*(LOT/2+.95),LOT+2,.06,.12,0xe9e2d2)}}
const MTZ_TIPOS=MTZ_TIENDAS.map(t=>t[0]);
/* manzana de casonas en hilera alrededor de un patio */
function mtzManzana(C,estilo){const{cx,cz,r}=C,L=LOT/2,D=estilo==='pueblonuevo'?8:9;mtzSuelo(C);
 pb(C.PG,cx,.16,cz,LOT-2*D,.08,LOT-2*D,0x7fb85a);{const a=r(),b=r()*6,e=r();if(pOK(cx,cz,6,'tree'))putGB(C.PG,a<.5?mtzFlamboyan():mtzPalmaReal(),cx,.2,cz,b,e<.5?.8:.7)}
 const fila=(cara,len)=>{const ws=[];let s=0;while(s<len-.1){let w=Math.min(len-s,5+Math.floor(r()*4)*1.3);if(len-s-w<4.5)w=len-s;ws.push(w);s+=w}return ws};
 const op=(cara,idx)=>typeof mtzOpcion==='function'?mtzOpcion(C,estilo,cara,idx):(()=>{const centro=estilo==='centro',p=estilo==='pueblonuevo'?(r()<.8?1:2):centro?(r()<.68?2:(r()<.5?1:3)):(r()<.6?1:2);
  const t=r()<(centro?.5:.25)?MTZ_TIPOS[(hstr('t'+C.i+','+C.j+cara+idx)>>>0)%MTZ_TIPOS.length]:null;
  return{pisos:p,tienda:t,teja:p===1&&r()<(estilo==='pueblonuevo'?.75:.35),balcon:p>1&&r()<.75,balaustre:r()<.3,portal:(estilo==='versalles'&&r()<.6)||(centro&&r()<.18),almacen:C.almacen&&cara===C.almacen}})();
 let x=-L;for(const[k,w]of fila('n',LOT).entries()){mtzLote(C,cx+x+w/2,cz-L+D/2,w,D,'n',op('n',k));x+=w}
 {const ws=fila('s',LOT),tp=typeof shopTp==='function'?shopTp(C.i,C.j):undefined;let km=-1;if(tp!==undefined){let mw=0;ws.forEach((w,k)=>{if(w>mw){mw=w;km=k}})}
  x=-L;for(const[k,w]of ws.entries()){const o=op('s',k);if(k===km){const bk=C.bi++;if(!(C.dd&&C.dd.has(bk)))shop(C.PG,C.boxes,C.i+','+C.j,cx+x+w/2,cz+L-D/2,w,D,o.col??MTZ.col[(hstr('sc'+C.i+','+C.j)>>>0)%MTZ.col.length],1,tp)}else mtzLote(C,cx+x+w/2,cz+L-D/2,w,D,'s',o);x+=w}}
 // zaguán: paso de 3 m en la fila este para que el patio no sea una trampa
 let z=-L+D;for(const[k,w]of fila('e',LOT-2*D-3).entries()){mtzLote(C,cx+L-D/2,cz+z+w/2,w,D,'e',op('e',k));z+=w}
 pb(C.PG,cx+L-D/2,.16,cz+L-D-1.5,D,.06,3,0xcfc3a8);
 z=-L+D;for(const[k,w]of fila('o',LOT-2*D).entries()){mtzLote(C,cx-L+D/2,cz+z+w/2,w,D,'o',op('o',k));z+=w}
 for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])if(pOK(cx+a*16.6,cz+b*16.6,4.5,'lamp')){putGB(C.PG,mtzFarola(),cx+a*16.6,.16,cz+b*16.6,0,1);mtzFarolaLuz(C,cx+a*16.6,.16,cz+b*16.6)}}
function mtzLote(C,x,z,w,d,cara,o){return o.solar&&typeof mtzSolar==='function'?mtzSolar(C,x,z,w,d,cara,o):mtzCasona(C,x,z,w,d,cara,o)}
/* plazuela de barrio: flamboyanes, bancos, farolas y glorieta */
function mtzPlazuela(C){const{cx,cz,r,PG}=C;mtzSuelo(C,0xe0d4b8);pb(PG,cx,.16,cz,LOT-6,.07,LOT-6,MTZ.verde);
 for(const s of[-1,1]){pb(PG,cx,.17,cz+s*0,LOT-6,.08,2.2,0xe8dcc0);pb(PG,cx,.17,cz,2.2,.08,LOT-6,0xe8dcc0)}
 latheG(PG,[[0,.2],[3,.2],[3,.55],[0,.55]],MTZ.piedra,16,cx,cz);for(let k=0;k<8;k++){const a=k/8*6.283;putGB(PG,mtzColumna(2.6,MTZ.trim),cx+Math.cos(a)*2.6,.55,cz+Math.sin(a)*2.6,0,1)}
 latheG(PG,[[3.2,3.15],[2.2,3.9],[.6,4.4],[0,4.6]],0xc0392b,16,cx,cz);latheG(PG,[[3.25,3.05],[3.25,3.2],[0,3.2]],MTZ.trim,16,cx,cz);C.boxes.push({x0:cx-3,x1:cx+3,z0:cz-.3,z1:cz+.3,h:.5});
 for(const[a,b]of[[-9,-9],[9,-9],[-9,9],[9,9]])if(pOK(cx+a,cz+b,6,'tree')){putGB(PG,mtzFlamboyan(),cx+a,.2,cz+b,r()*6,.8+r()*.2);C.boxes.push({x0:cx+a-.4,x1:cx+a+.4,z0:cz+b-.4,z1:cz+b+.4,h:3})}
 for(const[a,b,y]of[[-5,-1.9,0],[5,-1.9,0],[-5,1.9,Math.PI],[5,1.9,Math.PI],[-1.9,-6,-Math.PI/2],[1.9,6,Math.PI/2]])putGB(PG,mtzBanco(),cx+a,.2,cz+b,y,1);
 for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])if(pOK(cx+a*13,cz+b*13,4.5,'lamp')){putGB(PG,mtzFarola(),cx+a*13,.2,cz+b*13,0,1);mtzFarolaLuz(C,cx+a*13,.2,cz+b*13)}}
/* río con malecón (Paseo de Narváez al norte del San Juan) y puentes en las calles N-S */
function mtzRio(C,ns){if(ns){const L={...C,cx:0,cz:0,PG:new GB(),boxes:[]};mtzRioEW(L,true);putGB(C.PG,L.PG,C.cx,0,C.cz,-Math.PI/2,1);
  for(const b of L.boxes)C.boxes.push({...b,x0:C.cx-b.z1,x1:C.cx-b.z0,z0:C.cz+b.x0,z1:C.cz+b.x1});return}mtzRioEW(C,false)}
function mtzRioEW(C,rot){const{cx,cz,PG,boxes,r}=C,A=9,narv=C.j===MTZ.RIO_SJ,pu=mtzPuenteEn(C.i,C.j);
 pb(PG,cx,0,cz-(A+16)/2+.0,LOT+2,.16,16-A+1,MTZ.piedra);pb(PG,cx,0,cz+(A+16)/2,LOT+2,.16,16-A+1,MTZ.piedra);
 const ag=rgb(MTZ.agua);PG.q([[cx-16,.03,cz+A],[cx+16,.03,cz+A],[cx+16,.03,cz-A],[cx-16,.03,cz-A]],[0,1,0],[ag,ag,ag,ag],null);
 for(let k=0;k<7;k++){const x=cx-15+k*4.6+r()*2,z=cz+(r()-.5)*12;mtzB(PG,x,.05,z,x+1.6,.07,z+.12,0x8fd0e8)}
 for(const s of[-1,1]){const z=cz+s*A;mtzB(PG,cx-16,-.4,z-.3,cx+16,.9,z+.3,0xbfae8c);mtzB(PG,cx-16.1,.9,z-.4,cx+16.1,1.05,z+.4,MTZ.trim);
  for(let x=cx-15;x<cx+15.5;x+=3)mtzB(PG,x-.3,.9,z-.35,x+.3,1.3,z+.35,MTZ.trim);boxes.push({x0:cx-16,x1:cx+16,z0:z-.35,z1:z+.35,h:2.2});
  for(let x=cx-12;x<cx+13;x+=8)if(pOK(x,z+s*1.6,4,'lamp'))putGB(PG,mtzFarola(),x,.16,z+s*1.6,0,.85)}
 /* puente en la calle del este del bloque (x de cx+16 a cx+28) */
 const xb0=cx+16.2,xb1=cx+27.8,hier=pu?pu.tipo==='hierro':(C.i+C.j)%2===0;
 if(pu===null){PG.q([[cx+16,.03,cz+A],[cx+28,.03,cz+A],[cx+28,.03,cz-A],[cx+16,.03,cz-A]],[0,1,0],[ag,ag,ag,ag],null);for(const s of[-1,1]){const z=cz+s*A;mtzB(PG,cx+16,-.4,z-.3,cx+28,1.05,z+.3,MTZ.trim);boxes.push({x0:cx+16,x1:cx+28,z0:z-.35,z1:z+.35,h:2.2})}}
 else if(pu&&(mtzEstiloPuente(pu.nombre)||(pu.tipo==='moderno'&&mtzPuenteModerno)))(mtzEstiloPuente(pu.nombre)||mtzPuenteModerno)(C,xb0,xb1,cz-A,cz+A,rot?'z':'x');
 else for(const x of[xb0,xb1]){if(hier){for(let z=cz-A;z<cz+A;z+=1)putGB(PG,mtzBaranda(),x,.0,z+.5,Math.PI/2,1);mtzB(PG,x-.15,0,cz-A,x+.15,.12,cz+A,MTZ.hierro);
   tubeG(PG,[[x,1,cz-A],[x,3.2,cz-A/2],[x,3.8,cz],[x,3.2,cz+A/2],[x,1,cz+A]],.16,0x2f5f8f,6);for(let z=cz-A+2;z<cz+A-1;z+=2.2){const yy=1+2.8*(1-Math.pow((z-cz)/A,2));mtzB(PG,x-.06,1,z-.06,x+.06,yy,z+.06,0x2f5f8f)}}
  else{mtzB(PG,x-.35,0,cz-A,x+.35,1.1,cz+A,MTZ.piedra);for(let z=cz-A+1;z<cz+A;z+=1.3)mtzB(PG,x-.4,1.1,z-.25,x+.4,1.3,z+.25,MTZ.trim)}
  boxes.push({x0:x-.3,x1:x+.3,z0:cz-A,z1:cz+A,h:2.2});
  for(const s of[-1,1]){const z=cz+s*(A+.4);mtzB(PG,x-.55,0,z-.55,x+.55,hier?1.6:2.4,z+.55,MTZ.piedra);if(!hier){latheG(PG,[[.4,2.4],[.12,4.8],[0,5.1]],MTZ.trim,4,x,z)}else putGB(PG,mtzFarola(),x,1.6,z,0,.6)}}
  if(narv)for(let k=0;k<3;k++){const x=cx-10+k*10;putGB(PG,mtzBanco(),x,.16,cz-A-1.4,Math.PI,1)}
 if(r()<.6){const x=cx+(r()-.5)*18,z=cz+(r()-.5)*6;ellG(PG,x,.1,z,2,.35,.7,[0xc0392b,0x2f5fa8,0xf2d16b][(r()*3)|0],10,3);mtzB(PG,x-.1,.2,z-.05,x+.1,1.6,z+.05,0x6b3f22)}
 if(typeof mtzRiberaExtra==='function')mtzRiberaExtra(C)}
/* puente moderno / pasarela: losa de hormigón, barandilla de tubo y farolas sencillas */
function mtzPuenteModerno(C,xb0,xb1,z0,z1){const{PG,boxes}=C,H=0xc9ccd1;for(const x of[xb0,xb1]){mtzB(PG,x-.35,-.6,z0-.5,x+.35,.35,z1+.5,H);mtzB(PG,x-.05,.35,z0,x+.05,1.15,z1,0x8a9099);mtzB(PG,x-.08,1.1,z0,x+.08,1.2,z1,0x6f7782);
  for(let z=z0;z<=z1;z+=2)mtzB(PG,x-.05,.35,z-.05,x+.05,1.15,z+.05,0x6f7782);boxes.push({x0:x-.3,x1:x+.3,z0,z1,h:2.2});
  latheG(PG,[[0,.35],[.08,.35],[.06,5],[0,5.05]],0x6f7782,6,x,(z0+z1)/2);mtzB(PG,x-.6,4.9,(z0+z1)/2-.15,x+.6,5,(z0+z1)/2+.15,0xfff0a0)}
 mtzB(PG,(xb0+xb1)/2-.3,-1.6,z0+2,(xb0+xb1)/2+.3,0,z1-2,0xb8bcc2)}
/* río en curva o con varias salidas (según MTZ_MAPA.conexiones): plaza de agua central y brazos hacia cada lado conectado */
function mtzRioGen(C,con){const{cx,cz,PG,boxes}=C,A=9,ag=rgb(MTZ.agua),M=mtzMapa(),pu=mtzPuenteEn(C.i,C.j);
 pb(PG,cx,0,cz,LOT+2,.16,LOT+2,MTZ.piedra);const agua=(x0,z0,x1,z1)=>PG.q([[x0,.19,z1],[x1,.19,z1],[x1,.19,z0],[x0,.19,z0]],[0,1,0],[ag,ag,ag,ag],null);
 const muro=(x0,z0,x1,z1)=>{mtzB(PG,x0,-.3,z0,x1,1.05,z1,0xbfae8c);mtzB(PG,x0-.05,1.05,z0-.05,x1+.05,1.2,z1+.05,MTZ.trim);boxes.push({x0,x1,z0,z1,h:2.2})};
 agua(cx-A,cz-A,cx+A,cz+A);const W=.3,has=d=>con.includes(d),pX=pu&&pu.calle==='x',pZ=pu&&pu.calle==='z';
 if(has('e')){agua(cx+A,cz-A,cx+(pX?16:28),cz+A);muro(cx+A,cz-A-W,cx+(pX?16:28),cz-A);muro(cx+A,cz+A,cx+(pX?16:28),cz+A+W)}else muro(cx+A,cz-A,cx+A+W,cz+A);
 if(has('o')){agua(cx-16,cz-A,cx-A,cz+A);muro(cx-16,cz-A-W,cx-A,cz-A);muro(cx-16,cz+A,cx-A,cz+A+W)}else muro(cx-A-W,cz-A,cx-A,cz+A);
 if(has('s')){agua(cx-A,cz+A,cx+A,cz+(pZ?16:28));muro(cx-A-W,cz+A,cx-A,cz+(pZ?16:28));muro(cx+A,cz+A,cx+A+W,cz+(pZ?16:28))}else muro(cx-A,cz+A,cx+A,cz+A+W);
 if(has('n')){agua(cx-A,cz-16,cx+A,cz-A);muro(cx-A-W,cz-16,cx-A,cz-A);muro(cx+A,cz-16,cx+A+W,cz-A)}else muro(cx-A,cz-A-W,cx+A,cz-A);
 const est=pu&&(mtzEstiloPuente(pu.nombre)||mtzPuenteModerno);
 if(est&&pX)est(C,cx+16.2,cx+27.8,cz-A,cz+A,'x');
 if(est&&pZ){const L={...C,cx:0,cz:0,PG:new GB(),boxes:[]};est(L,16.2,27.8,-A,A,'z');putGB(PG,L.PG,cx,0,cz,-Math.PI/2,1);for(const b of L.boxes)boxes.push({...b,x0:cx-b.z1,x1:cx-b.z0,z0:cz+b.x0,z1:cz+b.x1})}
 for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])if(pOK(cx+a*13,cz+b*13,4.5,'lamp'))putGB(PG,mtzFarola(),cx+a*13,.16,cz+b*13,0,.85)}
function mtzMar(C,malecon){const{cx,cz,PG,boxes,r}=C,ag=rgb(MTZ.agua),x0=malecon?cx+16:cx-22;
 PG.q([[x0,.03,cz+28],[cx+28,.03,cz+28],[cx+28,.03,cz-22],[x0,.03,cz-22]],[0,1,0],[ag,ag,ag,ag],null);
 for(let k=0;k<(malecon?3:9);k++){const x=x0+2+r()*(cx+26-x0),z=cz-20+r()*46;mtzB(PG,x,.05,z,x+1.8,.07,z+.14,0x9fdcf0)}
 if(malecon){pb(PG,cx,0,cz,LOT+2,.16,LOT+2,MTZ.piedra);pb(PG,cx-2,.16,cz,LOT-6,.06,LOT+2,0xe6d8bc);
  mtzB(PG,cx+16,-.3,cz-22,cx+16.9,1,cz+28,0xd8ccb0);mtzB(PG,cx+15.9,1,cz-22,cx+17,1.15,cz+28,MTZ.trim);boxes.push({x0:cx+16,x1:cx+16.9,z0:cz-22,z1:cz+28,h:2.2});
  for(let z=cz-14;z<=cz+14;z+=7){if(pOK(cx+12,z,12,'palm')){putGB(PG,mtzPalmaReal(),cx+12,.2,z,r()*6,.85);boxes.push({x0:cx+11.7,x1:cx+12.3,z0:z-.3,z1:z+.3,h:6})}putGB(PG,mtzBanco(),cx+14.5,.2,z+3.5,Math.PI/2,1)}
  for(let z=cz-10;z<=cz+10;z+=10)if(pOK(cx+5,z,4.5,'lamp'))putGB(PG,mtzFarola(),cx+5,.2,z,0,1)}
 else if(r()<.5){const x=cx+(r()-.5)*20,z=cz+(r()-.5)*20;ellG(PG,x,.2,z,4,.7,1.3,0xf2f4f7,12,4);mtzB(PG,x-1,.6,z-.6,x+1,1.6,z+.6,0x2f5f8f)}}
/* campo / loma: hierba, palmas reales y alguna casita de teja */
function mtzCampo(C,t){const{cx,cz,r,PG,boxes}=C;pb(PG,cx,0,cz,LOT+2,.16,LOT+2,t==='loma'?0x8fb85a:0x9cc466);
 for(let k=0;k<(t==='loma'?5:7);k++){const x=cx+(r()-.5)*28,z=cz+(r()-.5)*28,ry=r()*6,rs=.6+r()*.35;if(pOK(x,z,12,'palm')){putGB(PG,mtzPalmaReal(),x,.16,z,ry,rs);boxes.push({x0:x-.3,x1:x+.3,z0:z-.3,z1:z+.3,h:6})}}
 if(r()<.6){const x=cx+(r()-.5)*12,z=cz+(r()-.5)*12;mtzCasona(C,x,z,7,6,['s','n','e','o'][(r()*4)|0],{pisos:1,teja:true})}}
function mtzChunk(i,j,sync){const r=mul32(hstr('mtz'+i+','+j)+5),C={i,j,cx:i*BLK,cz:j*BLK,WG:new GB(),PG:new GB(),DG:new GB(),LG:new GB(),NG:new GB(),boxes:[],r,dd:DEAD.get(i+','+j),bi:0,rig:[]};
 const borde=Math.max(Math.abs(i),Math.abs(j))>=HALF,z=borde?(i>=HALF?'mar':'loma'):mtzZona(i,j);
 if(z==='hito')mtzHitoEn(i,j)(C);
 else if(z==='mar'||z==='malecon')mtzMar(C,z==='malecon');
 else if(z==='rio'||z==='rio_ew'||z==='rio_ns'){const M=mtzMapa(),cn=M&&M.conexiones&&M.conexiones[i+','+j];if(cn&&!/^(eo|oe|ns|sn)$/.test(cn))mtzRioGen(C,cn);else mtzRio(C,z==='rio_ns')}
 else if(z==='parque'||z==='plaza')mtzPlazuela(C);
 else if(z==='campo'||z==='loma')mtzCampo(C,z);
 else if(z!=='centro'&&(hstr('pz'+i+','+j)>>>0)%7===0)mtzPlazuela(C);
 else{C.almacen=(j===MTZ.RIO_SJ-1)?'s':null;mtzManzana(C,z==='manzana'?'centro':z)}
 if(typeof mtzRelieveAplicar==='function')mtzRelieveAplicar(C);
 const fin=c=>{if(C.NG.i.length)c.luces=C.NG.mesh();return c};
 if(!C.DG.i.length)return fin(mkChunk(i,j,sync,C.boxes,C.WG,C.PG));
 const cerca=new GB(),lejos=new GB();putGB(cerca,C.PG,0,0,0,0,1);putGB(cerca,C.DG,0,0,0,0,1);putGB(lejos,C.PG,0,0,0,0,1);putGB(lejos,C.LG,0,0,0,0,1);
 const c=mkChunk(i,j,sync,C.boxes,C.WG,cerca);c.cerca=c.plain;c.lejos=lejos.mesh();return fin(c)}
{const prev=genChunk;genChunk=function(i,j,sync){
 if(!(G.open&&(G.world||0)===0)||Math.max(Math.abs(i),Math.abs(j))>HALF)return prev(i,j,sync);
 PK=[];CKEY=i+','+j;pkn=0;PKR=[];try{return mtzChunk(i,j,sync)}catch(e){LOGE(e);PK=[];CKEY=i+','+j;pkn=0;PKR=[];return prev(i,j,sync)}}}

/* tiendas solo en manzanas de casonas; zonas, biomas y agua desde el mapa real */
function mtzEsManzana(i,j){const z=mtzZona(i,j);if(/^(hito|mar|malecon|rio|rio_ew|rio_ns|parque|plaza|campo|loma)$/.test(z))return false;return z==='centro'||!((hstr('pz'+i+','+j)>>>0)%7===0)}
function mtzActivo(i,j){return G.open&&(G.world||0)===0&&Math.max(Math.abs(i),Math.abs(j))<HALF}
{const f=shopTp;shopTp=function(i,j){const t=f(i,j);if(t===undefined||!mtzActivo(i,j))return t;return mtzEsManzana(i,j)?t:undefined}}
{const f=lmAt;lmAt=function(i,j){return G.open&&(G.world||0)===0?-1:f(i,j)}}
{const f=bioOf;bioOf=function(i,j){if(!mtzActivo(i,j))return f(i,j);const z=mtzZona(i,j);if(/^(mar|rio|rio_ew|rio_ns)$/.test(z))return'agua';if(z==='campo'||z==='loma')return'campo';if(z==='parque'||z==='plaza')return'parque';return'centro'}}
function mtzAgua(x,z){const i=Math.round(x/BLK),j=Math.round(z/BLK);if(!mtzActivo(i,j))return false;const zz=mtzZona(i,j);if(zz==='mar')return true;if(!/^rio/.test(zz))return false;
 const lx=x-i*BLK,lz=z-j*BLK,M=mtzMapa(),cn=M&&M.conexiones&&M.conexiones[i+','+j];if(zz==='rio_ns'||cn==='ns'||cn==='sn')return Math.abs(lx)<9;if(!cn||/^(eo|oe)$/.test(cn))return Math.abs(lz)<9;return Math.abs(lx)<9||Math.abs(lz)<9}
{const f=freeSpot;freeSpot=function(x,z,r){return f(x,z,r)&&!mtzAgua(x,z)}}
{const f=zoneAt;zoneAt=function(x,z){const i=Math.round(x/BLK),j=Math.round(z/BLK),M=mtzMapa();if(mtzActivo(i,j)&&M&&M.nombres){const n=M.nombres[i+','+j];if(n)return String(n).toUpperCase()}return f(x,z)}}
/* objetivos de misión siempre en la calle (los patios y casonas no se pueden pisar) */
function mtzEnCalle(p){if(!p||!G.open||(G.world||0)>0)return p;const i=Math.round(p.x/BLK),j=Math.round(p.z/BLK);if(!mtzActivo(i,j))return p;
 const ax=laneOf(p.x),az=laneOf(p.z);if(Math.abs(p.x-ax)<Math.abs(p.z-az))p.x=ax;else p.z=az;return p}
{const f=findPlace;findPlace=function(bn,mn,mx){const mt=G.open&&(G.world||0)===0;return mtzEnCalle(f(mt?null:bn,mn,mx))}}
{const f=guardSpot;guardSpot=function(m,r){const q=f(m,r);if(!G.open||(G.world||0)>0)return q;const p=mtzEnCalle({x:q[0],z:q[1]});return[p.x,p.z]}}
