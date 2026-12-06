/* ARTÍFICE · MATANZAS — Plaza de la Vigía (mtz_vigia.js). Autor: Emmanuel H. Castillo.
   Hitos: vigia_plaza, sauto, junco, bomberos, ediciones_vigia (se registran por nombre con mtzHito).
   Fuentes consultadas (dic. 2026):
   - OpenStreetMap (tools/osm/matanzas-centro.osm, ODbL): la plaza es una franja N-S junto al río San Juan (el puente
     Calixto García sale de su extremo sur). Teatro Sauto al ESTE de la plaza (fachada al oeste, hacia la plaza); Palacio de
     Junco en el extremo NORTE (fachada al sur); "La Vigía" y Ediciones Vigía al OESTE (fachada al este); Museo de los Bomberos
     al ESTE del extremo sur; monumento al Soldado Desconocido en el centro-sur de la plaza.
   - es.wikipedia.org/wiki/Teatro_Sauto y en.wikipedia.org/wiki/Sauto_Theater: neoclásico, Daniele Dell'Aglio, 1860-1863;
     estatuas de mármol de Carrara de diosas griegas en el vestíbulo (aquí se ven bajo el pórtico, delante del vestíbulo).
   - EcuRed (Teatro Sauto, citado por buscadores): fachada principal de orden jónico, con pórtico y planta alta de igual nobleza,
     coronada por un frontón rectilíneo con óculo central; fachadas laterales con la galería de fumadores; trasera dórica.
   - Lonely Planet / Michelin / en.wikipedia (Museo Histórico Provincial): Palacio de Junco 1835-1840, silueta azul, arcadas en
     planta baja y alta, pretil con jarrones. EcuRed (Cuartel de Bomberos de Matanzas): neoclásico, primera piedra 1897,
     terminado en 1900; museo con bomba de vapor antigua.
   Lo que no pude confirmar con fuentes (decidido a ojo y avisado en el informe): el color exacto del Sauto (crema con
   molduras blanco hueso), el número exacto de columnas del pórtico (6 jónicas, 5 vanos) y el color del cuartel de bomberos. */
{
const T=MTZ.trim,HI=MTZ.hierro,MARM=0xf2eee4,PIEDRA=0xcfc4ae,VID=0x26323c,MAD=0x5a3320;
const VG_ORD=['s','e','n','o'];
const vgRot=(l,c)=>VG_ORD[(VG_ORD.indexOf(l)+VG_ORD.indexOf(c))%4];
const vgSec=n=>{const M=mtzMapa(),H=(M&&M.hitos)||{};return H[n]||MTZ_RESPALDO[n]};
/* hacia dónde mira la fachada: hacia el sector de la plaza (si está en diagonal, se queda con la de por defecto si apunta a ella) */
const vgCara=(C,hacia,def)=>{const p=vgSec(hacia);if(!p)return def;const di=p[0]-C.i,dj=p[1]-C.j;if(!di&&!dj)return def;
 const a=di>0?'e':'o',b=dj>0?'s':'n';if(!dj)return a;if(!di)return b;if(Math.abs(di)>Math.abs(dj))return a;if(Math.abs(dj)>Math.abs(di))return b;return def===a||def===b?def:a};
/* marco local de la manzana: +z local = fachada principal */
const vgMarco=(C,cara)=>{const yaw=MTZ_YAW[cara],c=Math.cos(yaw),s=Math.sin(yaw),w=(lx,lz)=>[C.cx+lx*c+lz*s,C.cz-lx*s+lz*c];
 return{C,cara,yaw,w,
  put:(g,lx,y,lz,ry,sc)=>{const p=w(lx,lz);putGB(C.PG,g,p[0],y,p[1],yaw+(ry||0),sc||1)},
  col:(x0,x1,z0,z1,h)=>{const a=w(x0,z0),b=w(x1,z1);C.boxes.push({x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[1],b[1]),z1:Math.max(a[1],b[1]),h})},
  edif:(lx,lz,W,D,h,col,fn)=>{const p=w(lx,lz),lat=cara==='e'||cara==='o';return mtzEdif(C,p[0],p[1],lat?D:W,lat?W:D,h,col,()=>{const g=new GB();fn(g);putGB(C.PG,g,p[0],0,p[1],yaw,1)})},
  suelo:(lx,lz,W,D,col)=>{const p=w(lx,lz),lat=cara==='e'||cara==='o';pb(C.PG,p[0],.16,p[1],lat?D:W,.08,lat?W:D,col)},
  casona:(lx,lz,W,D,lc,o)=>{const p=w(lx,lz);return mtzCasona(C,p[0],p[1],W,D,vgRot(lc,cara),o||{})}}};
const vgAnchos=(r,len)=>{const ws=[];let s=0;while(s<len-.1){let w=Math.min(len-s,5+Math.floor(r()*4)*1.3);if(len-s-w<4.5)w=len-s;ws.push(w);s+=w}return ws};
const vgOp=C=>()=>{const r=C.r,p=r()<.66?2:1;return{pisos:p,teja:p===1&&r()<.4,balcon:p>1&&r()<.75,balaustre:r()<.3,portal:r()<.12,tienda:r()<.35?MTZ_TIPOS[(r()*MTZ_TIPOS.length)|0]:null}};
/* hilera de casonas: lc = cara local; a lo largo de x (s/n) o de z (e/o) entre a0 y a1; b = eje del fondo */
const vgHilera=(F,lc,a0,a1,b,D)=>{const op=vgOp(F.C);let a=a0;for(const w of vgAnchos(F.C.r,a1-a0)){const m=a+w/2;if(lc==='s'||lc==='n')F.casona(m,b,w,D,lc,op());else F.casona(b,m,w,D,lc,op());a+=w}};
/* ---------- geometría auxiliar ---------- */
const vgQ=(G,a,b,c,d,col,h)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 if(h&&n[0]*h[0]+n[1]*h[1]+n[2]*h[2]<0)mtzSlope(G,d,c,b,a,col);else mtzSlope(G,a,b,c,d,col)};
/* barra inclinada en el plano xy (cornisa de frontón) */
const vgBarra=(G,xa,ya,xb,yb,t,z0,z1,col)=>{vgQ(G,[xa,ya,z1],[xb,yb,z1],[xb,yb+t,z1],[xa,ya+t,z1],col,[0,0,1]);vgQ(G,[xa,ya+t,z1],[xb,yb+t,z1],[xb,yb+t,z0],[xa,ya+t,z0],col,[0,1,0]);
 vgQ(G,[xa,ya,z1],[xb,yb,z1],[xb,yb,z0],[xa,ya,z0],shade(col,.8),[0,-1,0])};
/* medio disco (abanico) mirando a +z */
const vgSemi=(G,x,y,r,z,col,n,a0,a1,cols)=>{n=n||7;a0=a0??0;a1=a1??Math.PI;for(let i=0;i<n;i++){const b0=a0+(a1-a0)*i/n,b1=a0+(a1-a0)*(i+1)/n;
 vgQ(G,[x,y,z],[x+Math.cos(b0)*r,y+Math.sin(b0)*r,z],[x+Math.cos(b1)*r,y+Math.sin(b1)*r,z],[x+Math.cos(b1)*r,y+Math.sin(b1)*r,z],cols?cols[i%cols.length]:col,[0,0,1])}};
const vgAro=(G,x,y,r,z,t,col,n,a0,a1)=>{n=n||10;a0=a0??0;a1=a1??Math.PI;const p=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;p.push([x+Math.cos(a)*r,y+Math.sin(a)*r,z])}tubeG(G,p,t,col,5)};
/* arcada: rellena las enjutas sobre un arco de medio punto (frente en zf, grosor th hacia -z) */
const vgArco=(G,xc,yb,r,yt,zf,th,col,n)=>{n=n||8;for(let i=0;i<n;i++){const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,p0=[xc+Math.cos(a0)*r,yb+Math.sin(a0)*r],p1=[xc+Math.cos(a1)*r,yb+Math.sin(a1)*r];
 vgQ(G,[p0[0],p0[1],zf],[p0[0],yt,zf],[p1[0],yt,zf],[p1[0],p1[1],zf],col,[0,0,1]);
 const am=(a0+a1)/2;vgQ(G,[p0[0],p0[1],zf],[p1[0],p1[1],zf],[p1[0],p1[1],zf-th],[p0[0],p0[1],zf-th],shade(col,.78),[-Math.cos(am),-Math.sin(am),0])}};
/* ventana o puerta de medio punto: hueco oscuro, abanico (mediopunto de vitral si cols), archivolta, clave y alféizar */
const vgVentArco=(G,x,y,w,h,zf,o)=>{o=o||{};const tr=o.trim||T,r=w/2,yb=y+h-r;
 mtzB(G,x-r,y,zf,x+r,yb,zf+.03,o.vid||VID);vgSemi(G,x,yb,r,zf+.03,o.vid||VID,7,0,Math.PI,o.vitral);
 if(o.puerta){for(const s of[-1,1])mtzB(G,x+(s<0?-r+.06:.03),y,zf+.03,x+(s<0?-.03:r-.06),yb-.15,zf+.1,o.puerta);mtzB(G,x-r,yb-.18,zf+.03,x+r,yb,zf+.12,tr)}
 else if(o.pers){for(const s of[-1,1])mtzB(G,x+(s<0?-r+.05:.02),y+.05,zf+.03,x+(s<0?-.02:r-.05),yb-.1,zf+.09,o.pers);for(let k=1;k<5;k++)mtzB(G,x-r+.05,y+k*(yb-y)/5,zf+.09,x+r-.05,y+k*(yb-y)/5+.05,zf+.11,shade(o.pers,.7))}
 mtzB(G,x-r-.16,y,zf,x-r,yb,zf+.12,tr);mtzB(G,x+r,y,zf,x+r+.16,yb,zf+.12,tr);vgAro(G,x,yb,r+.08,zf+.08,.09,tr,8);mtzB(G,x-.13,yb+r-.05,zf,x+.13,yb+r+.32,zf+.18,tr);
 if(!o.puerta)mtzB(G,x-r-.25,y-.12,zf,x+r+.25,y,zf+.22,tr)};
/* frontón triangular con cornisas inclinadas (x0..x1 en la base yb, alto hg, frente zf) */
const vgFronton=(G,x0,x1,yb,hg,zf,col,tr)=>{const xm=(x0+x1)/2,yp=yb+hg;mtzB(G,x0-.2,yb-.35,zf-.4,x1+.2,yb,zf+.35,tr);
 vgQ(G,[x0+.4,yb,zf],[x1-.4,yb,zf],[xm,yp-.3,zf],[xm,yp-.3,zf],col,[0,0,1]);vgQ(G,[x0+.4,yb,zf-3],[xm,yp-.3,zf-3],[x1-.4,yb,zf-3],[x1-.4,yb,zf-3],col,[0,0,-1]);
 vgBarra(G,x0-.2,yb,xm,yp,.38,zf-3,zf+.38,tr);vgBarra(G,xm,yp,x1+.2,yb,.38,zf-3,zf+.38,tr);
 vgQ(G,[x0+.4,yb,zf-3],[x0+.4,yb,zf],[xm,yp-.3,zf],[xm,yp-.3,zf-3],shade(col,.9),[-1,1,0]);vgQ(G,[x1-.4,yb,zf],[x1-.4,yb,zf-3],[xm,yp-.3,zf-3],[xm,yp-.3,zf],shade(col,.9),[1,1,0])};
/* ---------- piezas cacheadas ---------- */
const vgJonica=h=>scu('vgIon'+h,G=>{mtzB(G,-.42,0,-.42,.42,.22,.42,PIEDRA);latheG(G,[[.37,.22],[.37,.3],[.31,.36],[.33,.43],[.3,.5],[.3,h*.35],[.26,h-.6],[.29,h-.55],[.25,h-.5],[0,h-.5]],T,10);
 mtzB(G,-.4,h-.52,-.32,.4,h-.32,.32,T);tubeG(G,[[-.42,h-.4,-.33],[-.42,h-.4,.33]],.14,T,6);tubeG(G,[[.42,h-.4,-.33],[.42,h-.4,.33]],.14,T,6);
 for(const s of[-1,1])ellG(G,s*.42,h-.4,.34,.06,.06,.03,shade(T,.75),5,3);mtzB(G,-.48,h-.22,-.48,.48,h,.48,T)});
const vgBal=c=>scu('vgBal'+c,G=>{mtzB(G,-.5,0,-.15,.5,.15,.15,c);mtzB(G,-.52,.84,-.18,.52,1,.18,c);for(let k=0;k<3;k++)latheG(G,[[.06,.15],[.12,.32],[.06,.52],[.08,.7],[.06,.84]],c,6,-.33+k*.33,0)});
const vgBalS=c=>scu('vgBalS'+c,G=>{mtzB(G,-.5,0,-.13,.5,.15,.13,c);mtzB(G,-.52,.84,-.16,.52,.98,.16,c);for(let k=0;k<3;k++)mtzB(G,-.39+k*.33,.15,-.06,-.27+k*.33,.84,.06,c)});
const vgJarron=c=>scu('vgJar'+c,G=>{mtzB(G,-.28,0,-.28,.28,.2,.28,c);latheG(G,[[.12,.2],[.1,.32],[.26,.5],[.28,.72],[.16,.9],[.2,.98],[0,1.02]],c,8);ellG(G,0,1.08,0,.08,.08,.08,c,6,3)});
/* reja de hierro para un vano de ancho w (balcón de arcada) */
const vgReja=w=>scu('vgRej'+w,G=>{mtzB(G,-w/2,.92,-.04,w/2,1,.04,HI);mtzB(G,-w/2,.05,-.03,w/2,.1,.03,HI);const n=Math.max(4,Math.round(w/.22));
 for(let k=1;k<n;k++){const x=-w/2+k*w/n;mtzB(G,x-.014,.1,-.014,x+.014,.92,.014,HI)}for(let k=0;k<Math.floor(w/.55);k++)ellG(G,-w/2+.3+k*.55,.52,0,.1,.1,.025,HI,6,3)});
/* musa de mármol (k = gesto) sobre pedestal */
const vgMusa=k=>scu('vgMusa'+k,G=>{const M=MARM;mtzB(G,-.4,0,-.4,.4,.85,.4,0xe4ddcd);mtzB(G,-.46,.85,-.46,.46,.97,.46,M);mtzB(G,-.46,-.02,-.46,.46,.1,.46,M);
 latheG(G,[[.34,.97],[.34,1.15],[.29,1.7],[.22,2.1],[.18,2.3],[.22,2.5],[.23,2.66],[.16,2.78],[.07,2.84],[0,2.86]],M,8);
 tubeG(G,[[-.2,2.65,.08],[0,2.2,.24],[.24,1.55,.22]],[.05,.07,.04],shade(M,.92),5);ellG(G,0,2.98,0,.11,.14,.12,M,8,5);ellG(G,0,3.05,-.08,.09,.07,.07,M,6,3);
 if(k===0){tubeG(G,[[.22,2.62,0],[.36,2.95,.05],[.3,3.35,.08]],.055,M,5);latheG(G,[[0,3.3],[.05,3.32],[.11,3.6],[0,3.62]],M,6,.3,.08);tubeG(G,[[-.22,2.62,0],[-.3,2.2,.1],[-.22,1.95,.18]],.05,M,5)}
 else if(k===1){tubeG(G,[[.22,2.62,0],[.26,2.3,.25],[.05,2.3,.36]],.05,M,5);tubeG(G,[[-.22,2.62,0],[-.24,2.35,.25],[-.05,2.4,.36]],.05,M,5);
  tubeG(G,[[-.18,2.05,.38],[-.22,2.5,.38],[-.12,2.7,.38]],.025,M,4);tubeG(G,[[.18,2.05,.38],[.22,2.5,.38],[.12,2.7,.38]],.025,M,4);mtzB(G,-.2,2.0,.35,.2,2.07,.41,M);mtzB(G,-.14,2.64,.35,.14,2.69,.41,M)}
 else{tubeG(G,[[.22,2.62,0],[.28,2.3,.2],[.12,2.2,.34]],.05,M,5);ellG(G,.08,2.25,.36,.12,.15,.05,M,6,3);tubeG(G,[[-.22,2.62,0],[-.28,2.15,.05],[-.25,1.75,.08]],.05,M,5);latheG(G,[[.07,1.55],[.07,1.85],[0,1.86]],M,6,-.25,.1)}});
/* soldado mambí de mármol: sombrero de ala ancha, machete al cinto y fusil */
const vgMambi=()=>scu('vgMambi',G=>{const M=0xe8e3d8,S=shade(M,.86);for(const s of[-1,1]){tubeG(G,[[s*.13,0,0],[s*.13,.5,0],[s*.12,1.0,.02]],[.09,.1,.12],S,6);latheG(G,[[.0,0],[.11,0],[.11,.18],[0,.2]],M,6,s*.13,.04)}
 latheG(G,[[.22,.95],[.25,1.1],[.24,1.4],[.27,1.65],[.29,1.78],[.2,1.86],[.08,1.9],[0,1.9]],M,8);mtzB(G,-.26,1.02,-.24,.26,1.1,.24,S);
 tubeG(G,[[.28,1.75,0],[.34,1.4,.08],[.3,1.15,.2]],[.075,.07,.06],M,5);tubeG(G,[[-.28,1.75,0],[-.36,1.42,.05],[-.38,1.12,.08]],[.075,.07,.06],M,5);
 tubeG(G,[[-.4,.05,.12],[-.4,1.1,.1],[-.4,1.75,.08]],.035,S,5);mtzB(G,-.45,.0,.06,-.35,.4,.18,S);
 tubeG(G,[[.27,1.06,-.05],[.33,.75,-.12],[.36,.38,-.16]],[.04,.035,.02],S,4);mtzB(G,.24,1.02,-.08,.32,1.14,.0,S);
 ellG(G,0,2.02,0,.12,.14,.13,M,8,5);latheG(G,[[0,2.1],[.42,2.1],[.44,2.13],[.17,2.15],[.15,2.32],[.05,2.37],[0,2.37]],M,10);
 tubeG(G,[[-.2,1.85,.12],[0,1.35,.24],[.24,1.1,.22]],.03,S,4)});
/* rueda de radios (en el plano xy) */
const vgRueda=r=>scu('vgRue'+r,G=>{vgAro(G,0,0,r,0,.05,0x3a2a1e,14,0,6.2832);vgAro(G,0,0,r-.06,0,.035,0xc0281e,14,0,6.2832);for(let k=0;k<8;k++){const a=k/8*6.2832;tubeG(G,[[0,0,0],[Math.cos(a)*(r-.06),Math.sin(a)*(r-.06),0]],.022,0xc0281e,4)}
 tubeG(G,[[0,0,-.12],[0,0,.12]],.08,0xc8a040,6)});
/* bomba de vapor antigua del museo de bomberos (largo en x) */
const vgBomba=()=>scu('vgBomba',G=>{const R=0xc0281e,B=0xd4a640,N=0x2a2622;mtzB(G,-1.9,.62,-.42,1.5,.82,.42,R);mtzB(G,-1.95,.82,-.5,-.9,.9,.5,N);
 latheG(G,[[0,.9],[.4,.9],[.42,1.0],[.38,1.05],[.38,2.2],[.42,2.25],[.3,2.4],[.14,2.48],[.11,3.1],[.18,3.2],[.08,3.25],[0,3.25]],B,10,-1.4,0);
 for(let k=0;k<3;k++)latheG(G,[[.43,1.3+k*.4],[.43,1.38+k*.4]],0x8a6a20,10,-1.4,0);
 tubeG(G,[[-.9,1.15,-.3],[.2,1.15,-.3]],.13,B,8);tubeG(G,[[-.9,1.15,.3],[.2,1.15,.3]],.13,B,8);latheG(G,[[0,.82],[.18,.82],[.2,1.2],[.12,1.55],[0,1.6]],B,8,-.2,0);
 mtzB(G,.55,.82,-.45,1.5,1.25,.45,R);mtzB(G,.75,1.25,-.42,1.45,1.38,.42,N);mtzB(G,.75,1.38,-.42,.85,1.75,.42,N);
 tubeG(G,[[.05,1.0,-.48],[.05,1.0,.48]],.28,0x3a3a3a,10);tubeG(G,[[1.5,.55,0],[2.4,.45,0],[3.1,.4,0]],.04,0x6b3f22,5);
 latheG(G,[[0,0],[.07,0],[.1,.18],[.06,.3],[0,.32]],0xfff0a0,6,1.45,.5);latheG(G,[[0,0],[.07,0],[.1,.18],[.06,.3],[0,.32]],0xfff0a0,6,1.45,-.5);
 for(const s of[-1,1]){putGB(G,vgRueda(.72),-1.35,.72,s*.62,0,1);putGB(G,vgRueda(.5),1.15,.5,s*.58,0,1)}
 tubeG(G,[[-1.35,.72,-.62],[-1.35,.72,.62]],.04,N,5);tubeG(G,[[1.15,.5,-.58],[1.15,.5,.58]],.04,N,5)});
const vgLaurel=()=>scu('vgLaurel',G=>{tubeG(G,[[0,0,0],[.1,1.5,0],[.0,2.6,.1]],[.28,.22,.16],0x6a5036,7);ellG(G,0,3.6,0,2.6,1.6,2.6,0x3f7f35,10,6,.3,11);ellG(G,.9,4.3,.5,1.6,1.1,1.5,0x4f9a3c,9,5,.3,12);ellG(G,-.8,4.1,-.6,1.5,1,1.4,0x47893a,9,5,.3,13)});
const vgMaceta=()=>scu('vgMaceta',G=>{latheG(G,[[0,0],[.22,0],[.3,.45],[.33,.5],[0,.5]],0xb4532e,8);ellG(G,0,.75,0,.32,.38,.32,0x4f9a3c,8,4,.3,5)});
const vgFarolas=(F,pts)=>{for(const[x,z]of pts){const p=F.w(x,z);if(pOK(p[0],p[1],4.5,'lamp')){F.put(mtzFarola(),x,.16,z,0,1);F.col(x-.3,x+.3,z-.3,z+.3,3)}}};
const vgPalmas=(F,pts,s)=>{for(const[x,z]of pts){const p=F.w(x,z);if(pOK(p[0],p[1],12,'palm')){F.put(mtzPalmaReal(),x,.16,z,x*.7,s||.75);F.col(x-.3,x+.3,z-.3,z+.3,6)}}};

/* =================== PLAZA DE LA VIGÍA =================== */
mtzHito('vigia_plaza',C=>{const{cx,cz,PG}=C,F=vgMarco(C,'s');mtzSuelo(C,0xd8ccb4);
 const L=15.6;pb(PG,cx,.16,cz,2*L,.02,2*L,0xcdbd9c);
 /* adoquinado: losas en damero de dos tonos y fajas de piedra clara en cruz y en el perímetro */
 for(let a=-7;a<7;a++)for(let b=-7;b<7;b++)if((a+b)&1){const x=cx+a*2.2+.05,z=cz+b*2.2+.05;fq(PG,x,z,x+2.1,z+2.1,.185,0xa88f6c)}
 for(const s of[-1,1]){pb(PG,cx+s*(L-.4),.18,cz,.8,.03,2*L,0xe6dcc6);pb(PG,cx,.18,cz+s*(L-.4),2*L,.03,.8,0xe6dcc6)}pb(PG,cx,.18,cz,1.4,.03,2*L-2,0xe6dcc6);pb(PG,cx,.18,cz,2*L-2,.03,1.4,0xe6dcc6);
 latheG(PG,[[6.2,.16],[6.2,.215],[0,.215]],0xe6dcc6,16,cx,cz+1.5);latheG(PG,[[5.6,.17],[5.6,.225],[0,.225]],0xb9a988,16,cx,cz+1.5);
 /* monumento al Soldado Desconocido: escalinata, pedestal con coronas de laurel en relieve, cornisa y estatua del mambí */
 const g=new GB(),P=0xd9d2c2,Mr=0xece7dc;mtzB(g,-2.6,.16,-2.6,2.6,.42,2.6,P);mtzB(g,-2.1,.42,-2.1,2.1,.68,2.1,P);mtzB(g,-1.6,.68,-1.6,1.6,.94,1.6,P);
 mtzB(g,-1.15,.94,-1.15,1.15,1.6,1.15,Mr);mtzB(g,-1.25,1.6,-1.25,1.25,1.72,1.25,T);mtzB(g,-.9,1.72,-.9,.9,4.1,.9,Mr);
 for(let k=0;k<4;k++){const ry=k*Math.PI/2,h=new GB();mtzB(h,-.6,2.3,.9,.6,3.5,.98,shade(Mr,.93));vgAro(h,0,2.9,.34,1.02,.05,0x8a7a5a,12,0,6.2832);for(let q=0;q<6;q++){const a=q/6*6.2832;ellG(h,Math.cos(a)*.34,2.9+Math.sin(a)*.34,1.05,.08,.05,.03,0x8a7a5a,5,3)}
  mtzB(h,-.7,1.9,.9,.7,2.05,1.0,T);putGB(g,h,0,0,0,ry,1)}
 mtzB(g,-1.1,4.1,-1.1,1.1,4.32,1.1,T);mtzB(g,-1.0,4.32,-1.0,1.0,4.52,1.0,Mr);mtzB(g,-.8,4.52,-.8,.8,4.9,.8,shade(Mr,.95));
 putGB(g,vgMambi(),0,4.9,0,0,1.25);
 for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){mtzB(g,a*2.35-.12,.42,b*2.35-.12,a*2.35+.12,1.1,b*2.35+.12,HI);ellG(g,a*2.35,1.16,b*2.35,.09,.09,.09,HI,6,3)}
 for(const[x0,z0,x1,z1]of[[-2.35,2.35,2.35,2.35],[-2.35,-2.35,2.35,-2.35],[2.35,-2.35,2.35,2.35],[-2.35,-2.35,-2.35,2.35]])tubeG(g,[[x0,1.0,z0],[(x0+x1)/2,.78,(z0+z1)/2],[x1,1.0,z1]],.025,HI,4);
 const mz=1.5;putGB(PG,g,cx,0,cz+mz,0,1);C.boxes.push({x0:cx-2.6,x1:cx+2.6,z0:cz+mz-2.6,z1:cz+mz+2.6,h:1.0},{x0:cx-1.2,x1:cx+1.2,z0:cz+mz-1.2,z1:cz+mz+1.2,h:7});
 /* bancos de hierro y madera mirando al monumento, farolas coloniales, laureles y palmas */
 for(const[x,z]of[[-5.5,mz],[5.5,mz],[-3,mz+5.5],[3,mz+5.5],[-3,mz-5.8],[3,mz-5.8],[-10,-9],[10,-9],[-10,10],[10,10]])F.put(mtzBanco(),x,.2,z,Math.atan2(x,z-mz),1);
 vgFarolas(F,[[-7,mz-7],[7,mz-7],[-7,mz+7],[7,mz+7],[-14,-14],[14,-14],[-14,14],[14,14]]);
 for(const[x,z]of[[-12.5,-3],[12.5,-3]]){const p=F.w(x,z);if(pOK(p[0],p[1],6,'tree')){F.put(vgLaurel(),x,.16,z,x,.9);F.col(x-.35,x+.35,z-.35,z+.35,4)}}
 vgPalmas(F,[[-12.5,6],[12.5,6]],.7);
 for(const[x,z]of[[-15,0],[15,0],[0,-15]])F.put(vgMaceta(),x,.16,z,0,1.3)});

/* =================== TEATRO SAUTO =================== */
mtzHito('sauto',C=>{const cara=vgCara(C,'vigia_plaza','o'),F=vgMarco(C,cara);mtzSuelo(C,0xd8ccb4);
 const W=0xf6dfa6,ZC=0x8f949b,PL=.76;/* muro crema, cubierta de zinc, nivel del pórtico */
 /* casonas detrás del teatro (la manzana queda completa) */
 vgHilera(F,'n',-16,16,-12.5,7);
 const g=new GB(),Z1=8;/* fachada del cuerpo en z=8; pórtico hasta z=12 */
 /* basamento y cuerpo */
 mtzB(g,-10.2,.16,-8.2,10.2,.9,8.2,PIEDRA);mtzB(g,-10,.9,-8,10,13,Z1,W,{lo:.8});
 for(let y=1.4;y<6.2;y+=.55)for(const s of[-1,1])mtzB(g,s<0?-10.04:7.6,y,Z1-.02,s<0?-7.6:10.04,y+.06,Z1+.04,shade(W,.82));
 mtzB(g,-10.15,6.2,-8.15,10.15,6.5,Z1+.15,T);mtzB(g,-10.25,12.9,-8.25,10.25,13.3,Z1+.3,T);mtzB(g,-10.45,13.3,-8.45,10.45,13.75,Z1+.55,T);
 for(let x=-10.2;x<=10.2;x+=.85)mtzB(g,x-.1,12.72,Z1+.15,x+.1,12.9,Z1+.32,T);
 /* caja escénica (más alta, atrás) y cubierta a cuatro aguas del auditorio */
 mtzB(g,-8.5,13,-8,8.5,18.6,-2,W);mtzB(g,-8.7,18.4,-8.2,8.7,18.9,-1.8,T);for(const x of[-8.5,-4.25,0,4.25,8.5])mtzB(g,x-.3,13,-2.05,x+.3,18.4,-1.85,T);
 vgQ(g,[-10.2,13.75,Z1+.4],[10.2,13.75,Z1+.4],[6,16.2,0],[-6,16.2,0],ZC,[0,1,1]);vgQ(g,[-10.2,13.75,-2],[-10.2,13.75,Z1+.4],[-6,16.2,0],[-6,16.2,-2],shade(ZC,.9),[-1,1,0]);
 vgQ(g,[10.2,13.75,Z1+.4],[10.2,13.75,-2],[6,16.2,-2],[6,16.2,0],shade(ZC,.9),[1,1,0]);mtzB(g,-6,13.75,-2,6,16.2,0,ZC);
 for(let x=-9;x<=9;x+=1.5)vgQ(g,[x-.03,13.8,Z1+.42],[x+.03,13.8,Z1+.42],[x*.62+.03,16.22,0],[x*.62-.03,16.22,0],shade(ZC,.75),[0,1,1]);
 /* planta baja tras el pórtico: 5 puertas de medio punto con montantes de vidrio */
 for(let k=0;k<5;k++)vgVentArco(g,-6+k*3,PL,1.7,4.6,Z1,{puerta:MAD,vid:0x33404a});
 /* alas: ventanas de medio punto abajo y ventanas con frontoncillo arriba, pilastras jónicas */
 for(const s of[-1,1]){const x=s*8.8;vgVentArco(g,x,1.5,1.3,3.6,Z1,{pers:0x2f6b4f});
  mtzB(g,x-.75,7.6,Z1,x+.75,11,Z1+.05,VID);for(const q of[-1,1])mtzB(g,x+q*.42-.3,7.7,Z1+.05,x+q*.42+.3,10.9,Z1+.11,0x2f6b4f);mtzB(g,x-.95,7.4,Z1,x+.95,7.6,Z1+.3,T);
  mtzB(g,x-.95,11,Z1,x+.95,11.25,Z1+.2,T);vgFronton(g,x-.95,x+.95,11.25,.7,Z1+.05,W,T);
  for(const q of[-1,1])mtzB(g,x+q*1.25-.25,6.5,Z1,x+q*1.25+.25,12.72,Z1+.18,T);putGB(g,vgBal(T),x,6.5,Z1+.35,0,1.4)}
 /* planta alta central: 5 ventanales de medio punto con balcón sobre la terraza, pilastras jónicas */
 for(let k=0;k<5;k++)vgVentArco(g,-6+k*3,7.25,1.6,4.4,Z1,{puerta:0x2f6b4f,vid:VID});
 for(let k=0;k<6;k++){const x=-7.5+k*3;mtzB(g,x-.32,7.2,Z1,x+.32,12.2,Z1+.22,T);mtzB(g,x-.42,12.2,Z1,x+.42,12.5,Z1+.3,T);for(const q of[-1,1])tubeG(g,[[x+q*.36,12.33,Z1+.05],[x+q*.36,12.33,Z1+.32]],.1,T,5)}
 /* frontón rectilíneo con óculo central y acroteras */
 vgFronton(g,-8,8,13.75,3.3,Z1+.5,W,T);vgAro(g,0,15.15,.78,Z1+.6,.13,T,14,0,6.2832);vgSemi(g,0,15.15,.7,Z1+.55,0x2c3138,10,0,6.2832);
 putGB(g,vgJarron(T),-8,13.75,Z1+.4,0,1.1);putGB(g,vgJarron(T),8,13.75,Z1+.4,0,1.1);latheG(g,[[0,17],[.3,17],[.36,17.4],[.18,17.8],[0,18.1]],T,8,0,Z1+.4);
 /* PÓRTICO: escalinata de 3 peldaños, 6 columnas jónicas, entablamento y terraza con balaustrada */
 for(let k=0;k<3;k++)mtzB(g,-8.4-k*.4,.16,Z1,8.4+k*.4,PL-k*.2,12.6+k*.45,0xe2d9c6);
 mtzB(g,-8.2,.16,Z1,8.2,PL,12.3,0xd8cfbb);for(let a=-8;a<8;a+=1.1)for(let b=Z1;b<12;b+=1.1)if(((a+b)*10|0)%2===0)fq(g,a,b,a+1.05,b+1.05,PL+.005,0xb9a07a);
 const ch=5.5;for(let k=0;k<6;k++){const x=-7.5+k*3;putGB(g,vgJonica(ch),x,PL,11.6,0,1)}
 for(const x of[-7.5,7.5])putGB(g,vgJonica(ch),x,PL,Z1+.6,0,1);
 const ye=PL+ch;mtzB(g,-8.1,ye,Z1,8.1,ye+.45,12.2,T);mtzB(g,-8.2,ye+.45,Z1,8.2,ye+.75,12.25,W);mtzB(g,-8.35,ye+.75,Z1,8.35,ye+1.02,12.45,T);
 for(let x=-8;x<=8;x+=.6)mtzB(g,x-.09,ye+.6,12.25,x+.09,ye+.76,12.4,T);
 for(let x=-7.5;x<7.6;x+=1)putGB(g,vgBal(T),x,ye+1.02,12.15,0,1);for(const s of[-1,1])for(let z=Z1+.5;z<12;z+=1)putGB(g,vgBal(T),s*8.1,ye+1.02,z,Math.PI/2,1);
 for(const x of[-7.5,-4.5,-1.5,1.5,4.5,7.5]){mtzB(g,x-.32,ye+1.02,11.85,x+.32,ye+2.1,12.45,T);putGB(g,vgJarron(T),x,ye+2.1,12.15,0,.8)}
 /* musas de mármol del vestíbulo, bajo el pórtico, entre las puertas */
 [-4.5,-1.5,1.5,4.5].forEach((x,k)=>putGB(g,vgMusa(k%3),x,PL,Z1+.55,0,.92));
 /* fachadas laterales: galería de fumadores (columnata con terraza) y ventanas */
 for(const s of[-1,1]){const xg=s*12.1,xw=s*10;
  for(let z=-6.4;z<=6.4;z+=3.2)putGB(g,mtzColumna(5.8,T),xg,.16,z,0,1);
  mtzB(g,Math.min(xg,xw)-.4,5.96,-7,Math.max(xg,xw)+.4,6.5,7,T);for(let z=-6.5;z<7;z+=1)putGB(g,vgBalS(T),xg,6.5,z+.5,Math.PI/2,1);
  mtzB(g,Math.min(xg,xw),.16,-7,Math.max(xg,xw),.3,7,0xb9a07a);
  for(let z=-4.8;z<=4.8;z+=3.2){const lg=new GB();vgVentArco(lg,0,1.4,1.3,3.6,0,{pers:0x2f6b4f});mtzB(lg,-.75,7.6,0,.75,10.8,.05,VID);for(const q of[-1,1])mtzB(lg,q*.42-.3,7.7,.05,q*.42+.3,10.7,.11,0x2f6b4f);vgFronton(lg,-.95,.95,10.9,.6,.05,W,T);
   putGB(g,lg,xw,0,z,s*Math.PI/2,1)}}
 /* faroles de pared en el pórtico */
 for(const x of[-9.2,9.2])putGB(g,mtzFarolPared(),x,3.6,Z1+.02,0,1);
 /* el edificio destructible se registra con su caja; el pórtico se deja pasable entre columnas */
 F.edif(0,0,20,16,17,W,()=>F.put(g,0,0,0,0,1));
 for(let k=0;k<6;k++){const x=-7.5+k*3;F.col(x-.4,x+.4,11.2,12,7)}for(const s of[-1,1])for(let z=-6.4;z<=6.4;z+=3.2)F.col(s*12.1-.35,s*12.1+.35,z-.35,z+.35,6);
 [-4.5,-1.5,1.5,4.5].forEach(x=>F.col(x-.4,x+.4,Z1,Z1+1,3.5));
 vgFarolas(F,[[-9.6,14.4],[9.6,14.4]]);vgPalmas(F,[[-14.4,-3],[14.4,-3],[-14.4,5],[14.4,5]],.72);
 for(const s of[-1,1])F.put(mtzBanco(),s*14.6,.2,1,s*Math.PI/2,1)});

/* =================== PALACIO DE JUNCO (Museo Provincial) =================== */
mtzHito('junco',C=>{const cara=vgCara(C,'vigia_plaza','s'),F=vgMarco(C,cara);mtzSuelo(C);
 const AZ=0x5f93cf,W=24,D=12,zc=16-D/2;/* frente en z=16 */
 F.edif(0,zc,W,D,12,AZ,()=>{const g=new GB(),zf=D/2,zi=zf-3.2,nb=7,x0=-11.6,bw=23.2/nb,r=(bw-.62)/2;
  const yb1=3.7,y2=yb1+r+.95,ch2=2.9,yb2=y2+ch2,y3=yb2+r+.35;mtzB(g,-W/2,.16,-D/2,W/2,y3,zi,AZ,{lo:.82});mtzB(g,-W/2,.16,zi,W/2,.3,zf,0xb05a3c);
  for(let a=-W/2;a<W/2;a+=.9)for(let b=zi;b<zf;b+=.9)if(((a+b)/.9|0)&1)fq(g,a,b,a+.88,b+.88,.31,0x9a4a30);
  for(const s of[-1,1])mtzB(g,s<0?-W/2:W/2-.45,.16,zi,s<0?-W/2+.45:W/2,y3,zf,AZ);
  /* arcada baja: columnas toscanas y arcos de medio punto */
  for(let k=0;k<=nb;k++)putGB(g,mtzColumna(3.5,T),x0+k*bw,.3,zf-.4,0,1);
  for(let k=0;k<nb;k++)vgArco(g,x0+(k+.5)*bw,yb1+.1,r,yb1+r+.55,zf,.6,AZ,8);
  for(let k=0;k<nb;k++)vgAro(g,x0+(k+.5)*bw,yb1+.1,r+.06,zf+.04,.07,T,8);
  mtzB(g,-W/2-.05,yb1+r+.5,zf-.7,W/2+.05,y2,zf+.18,T);mtzB(g,-W/2,y2-.35,zi,W/2,y2,zf-.6,0xe8e0cc);
  /* arcada alta con rejas de hierro entre columnas */
  for(let k=0;k<=nb;k++)putGB(g,mtzColumna(ch2,T),x0+k*bw,y2,zf-.4,0,1);
  for(let k=0;k<nb;k++){vgArco(g,x0+(k+.5)*bw,yb2,r,yb2+r+.35,zf,.6,AZ,8);vgAro(g,x0+(k+.5)*bw,yb2,r+.06,zf+.04,.07,T,8);putGB(g,vgReja(Math.round((bw-.7)*10)/10),x0+(k+.5)*bw,y2,zf-.35,0,1)}
  mtzB(g,-W/2,y3-.3,zi,W/2,y3,zf-.6,0xe8e0cc);mtzB(g,-W/2-.08,y3,-D/2-.08,W/2+.08,y3+.25,zf+.25,T);mtzB(g,-W/2-.18,y3+.25,-D/2-.18,W/2+.18,y3+.5,zf+.4,T);
  /* pretil con jarrones sobre cada columna */
  mtzB(g,-W/2,y3+.5,zf-.3,W/2,y3+1.25,zf,AZ);mtzB(g,-W/2-.06,y3+1.25,zf-.36,W/2+.06,y3+1.38,zf+.06,T);
  for(let k=0;k<=nb;k++){const x=x0+k*bw;mtzB(g,x-.28,y3+.5,zf-.34,x+.28,y3+1.45,zf+.04,T);putGB(g,vgJarron(T),x,y3+1.45,zf-.15,0,.85)}
  /* fachada interior del portal: puertas con mediopunto de vitrales y ventanales con persianas arriba */
  const vit=[0xd8402e,0x3a78c0,0xf2c84a,0x3f9a5a];
  for(let k=0;k<nb;k++){const x=x0+(k+.5)*bw;vgVentArco(g,x,.3,1.5,3.3,zi,{puerta:k===3?MAD:0x2f6b4f,vitral:vit});
   vgVentArco(g,x,y2+.15,1.3,2.8,zi,{puerta:0x2f6b4f,vitral:vit});putGB(g,mtzFarolPared(),x+bw/2,2.8,zi+.02,0,1)}
  F.put(g,0,0,zc,0,1)});
 for(let k=0;k<=7;k++){const x=-11.6+k*23.2/7;F.col(x-.32,x+.32,15.3,15.9,4)}
 /* resto de la manzana: casonas a los lados y detrás, patio con flamboyán */
 vgHilera(F,'n',-16,16,-12,8);vgHilera(F,'o',-8,4,-12,8);vgHilera(F,'e',-8,4,12,8);vgHilera(F,'o',4,16,-14,4);vgHilera(F,'e',4,16,14,4);
 F.suelo(0,-2,16,12,MTZ.verde);{const p=F.w(0,-2);if(pOK(p[0],p[1],6,'tree'))F.put(mtzFlamboyan(),0,.2,-2,1,.7)}
 vgFarolas(F,[[-13,16.6],[13,16.6]])});

/* =================== CUARTEL DE BOMBEROS =================== */
mtzHito('bomberos',C=>{const cara=vgCara(C,'vigia_plaza','o'),F=vgMarco(C,cara);mtzSuelo(C);
 const AM=0xf1dc98,RJ=0xb3261e,W=22,D=13,zc=13-D/2;
 F.edif(0,zc,W,D,12,AM,()=>{const g=new GB(),zf=D/2;mtzB(g,-W/2,.16,-D/2,W/2,10.2,zf,AM,{lo:.82});mtzB(g,-W/2-.05,.16,zf-.05,W/2+.05,.8,zf+.12,PIEDRA);
  /* planta baja almohadillada con tres portones de medio punto para los carros y dos puertas laterales */
  for(let y=1.1;y<5.2;y+=.5)mtzB(g,-W/2,y,zf,W/2,y+.07,zf+.05,shade(AM,.78));
  for(const x of[-3.6,0,3.6]){vgVentArco(g,x,.16,3,4.7,zf+.05,{puerta:RJ,vid:0x2c3a44});for(const s of[-1,1])for(let k=0;k<3;k++)mtzB(g,x+s*.75-.5,.6+k*1.05,zf+.13,x+s*.75+.5,1.4+k*1.05,zf+.16,shade(RJ,.8))}
  for(const x of[-8.4,8.4])vgVentArco(g,x,.16,1.4,3.6,zf+.05,{puerta:MAD,vitral:[0xd8402e,0xf2c84a,0x3a78c0]});
  for(const x of[-10.6,-5.6,5.6,10.6])mtzB(g,x-.4,.16,zf,x+.4,5.4,zf+.2,T);for(const x of[-1.8,1.8])mtzB(g,x-.3,.16,zf,x+.3,5.4,zf+.18,T);
  mtzB(g,-W/2-.1,5.4,zf-.1,W/2+.1,5.85,zf+.32,T);
  /* planta alta: 5 balcones de hierro, ventanales con guardapolvos, pilastras corintias */
  for(let k=0;k<5;k++){const x=-8+k*4;mtzB(g,x-.8,6.1,zf,x+.8,9.1,zf+.04,VID);for(const s of[-1,1])mtzB(g,x+s*.4-.36,6.15,zf+.04,x+s*.4+.36,9.0,zf+.11,0x2f6b4f);
   mtzB(g,x-.98,6.1,zf,x-.8,9.1,zf+.12,T);mtzB(g,x+.8,6.1,zf,x+.98,9.1,zf+.12,T);
   if(k===2)vgFronton(g,x-1.05,x+1.05,9.15,.75,zf+.05,AM,T);else{mtzB(g,x-1.1,9.1,zf,x+1.1,9.3,zf+.3,T);mtzB(g,x-1.2,9.3,zf,x+1.2,9.45,zf+.36,T)}
   mtzB(g,x-1.2,5.85,zf,x+1.2,6.0,zf+.9,T);for(const s of[-1,1])mtzB(g,x+s*.85-.12,5.45,zf,x+s*.85+.12,5.85,zf+.7,T);putGB(g,mtzBaranda(),x-.55,6.0,zf+.82,0,1);putGB(g,mtzBaranda(),x+.55,6.0,zf+.82,0,1)}
  for(const x of[-10.6,-6,-2,2,6,10.6]){mtzB(g,x-.3,5.85,zf,x+.3,9.6,zf+.2,T);mtzB(g,x-.42,9.3,zf,x+.42,9.75,zf+.3,T);ellG(g,x,9.5,zf+.3,.2,.14,.06,T,6,3)}
  /* cornisa con dentículos, balaustrada, frontón central con emblema (casco y hachas cruzadas) */
  mtzB(g,-W/2-.12,9.75,-D/2-.12,W/2+.12,10.2,zf+.3,T);for(let x=-W/2;x<=W/2;x+=.5)mtzB(g,x-.1,9.6,zf+.2,x+.1,9.75,zf+.32,T);mtzB(g,-W/2-.25,10.2,-D/2-.25,W/2+.25,10.5,zf+.45,T);
  for(let x=-W/2+.6;x<-4.5;x+=1)putGB(g,vgBal(T),x,10.5,zf+.15,0,1);for(let x=5;x<W/2-.4;x+=1)putGB(g,vgBal(T),x,10.5,zf+.15,0,1);
  for(const x of[-W/2+.1,W/2-.1]){mtzB(g,x-.3,10.5,zf-.2,x+.3,11.6,zf+.4,T);putGB(g,vgJarron(T),x,11.6,zf+.1,0,.9)}
  mtzB(g,-4.6,10.5,zf-.3,4.6,11.6,zf+.3,AM);vgFronton(g,-4.8,4.8,11.6,2.6,zf+.3,AM,T);
  ellG(g,0,12.45,zf+.36,.62,.42,.2,RJ,10,4);tubeG(g,[[0,12.2,zf+.5],[0,12.95,zf+.5],[0,13.05,zf+.3]],.07,0xd4a640,5);mtzB(g,-.85,12.15,zf+.3,.85,12.27,zf+.5,RJ);
  tubeG(g,[[-1.3,12.0,zf+.35],[1.3,13.1,zf+.35]],.05,MAD,4);tubeG(g,[[1.3,12.0,zf+.35],[-1.3,13.1,zf+.35]],.05,MAD,4);for(const s of[-1,1])mtzB(g,s*1.3-.2,12.95,zf+.3,s*1.3+.2,13.3,zf+.42,0xb0b8c0);
  latheG(g,[[0,14.2],[.28,14.2],[.32,14.6],[.15,15],[0,15.2]],T,8,0,zf+.3);
  for(const x of[-2.5,2.5])putGB(g,mtzFarolPared(),x-.5,4,zf+.2,0,1);
  F.put(g,0,0,zc,0,1)});
 /* explanada con la bomba de vapor antigua (roja, caldera de bronce) delante del cuartel */
 {const g=new GB();mtzB(g,-11,.16,13,11,.2,16,0xc8b89a);for(let x=-10.5;x<11;x+=1.5)mtzB(g,x-.05,.2,13,x+.05,.205,16,0xb0a080);F.put(g,0,0,0,0,1)}
 F.put(vgBomba(),-1.5,.2,14.6,0,1);F.col(-3.4,1.8,13.9,15.3,1.8);
 for(const x of[-6.6,6.6]){F.put(scu('vgBolardo',G=>{latheG(G,[[0,0],[.16,0],[.14,.7],[.18,.78],[0,.84]],RJ,8)}),x,.2,15.6,0,1)}
 vgHilera(F,'n',-16,16,-12,8);vgHilera(F,'o',-8,0,-12,8);vgHilera(F,'e',-8,0,12,8);vgHilera(F,'o',0,13,-13.5,5);vgHilera(F,'e',0,13,13.5,5);
 F.suelo(0,-4,16,8,MTZ.verde);
 vgFarolas(F,[[-13,16.6],[13,16.6]])});

/* =================== EDICIONES VIGÍA y galería La Vigía =================== */
mtzHito('ediciones_vigia',C=>{const cara=vgCara(C,'vigia_plaza','e'),F=vgMarco(C,cara);mtzSuelo(C);
 const OC=0xe9b64c,D=10,zc=16-D/2;
 /* Ediciones Vigía: casa colonial de un piso alto, portón de medio punto con vitral, ventanas de barrotes de madera, alero de tejas */
 F.edif(-1,zc,11,D,7,OC,()=>{const g=new GB(),zf=D/2,Wx=5.5;mtzB(g,-Wx,.16,-D/2,Wx,5.6,zf,OC,{lo:.82});mtzB(g,-Wx-.03,.16,zf-.03,Wx+.03,.9,zf+.08,shade(OC,.7));
  for(const x of[-Wx+.1,Wx-.1])mtzB(g,x-.28,.16,zf,x+.28,5.4,zf+.14,T);
  vgVentArco(g,0,.16,2.4,4.6,zf,{puerta:0x2f6b6b,vitral:[0xd8402e,0x3a78c0,0xf2c84a,0x3f9a5a,0xe86fa0]});
  for(let k=0;k<3;k++)for(const s of[-1,1])mtzB(g,s*.6-.45,.5+k*1.05,zf+.1,s*.6+.45,1.3+k*1.05,zf+.13,shade(0x2f6b6b,.8));
  for(const x of[-3.4,3.4]){mtzB(g,x-.85,1.1,zf,x+.85,4.1,zf+.03,0x2a2622);mtzB(g,x-1,1.0,zf,x+1,1.15,zf+.5,MAD);mtzB(g,x-1,4.1,zf,x+1,4.25,zf+.5,MAD);
   for(let k=0;k<7;k++){const bx=x-.78+k*.26;latheG(g,[[.045,1.15],[.07,1.5],[.04,2],[.07,2.6],[.04,3.2],[.07,3.7],[.045,4.1]],MAD,5,bx,zf+.38)}
   mtzB(g,x-1.05,4.25,zf,x+1.05,4.6,zf+.6,0x8a4a2a)}
  mtzB(g,-Wx-.1,5.4,zf,Wx+.1,5.65,zf+.2,T);for(let x=-Wx+.2;x<Wx;x+=.6)mtzB(g,x-.07,5.45,zf+.2,x+.07,5.6,zf+.95,MAD);
  vgQ(g,[-Wx-.2,5.65,zf+1.0],[Wx+.2,5.65,zf+1.0],[Wx+.2,7.4,-1],[-Wx-.2,7.4,-1],MTZ.teja,[0,1,1]);
  for(let x=-Wx;x<Wx;x+=.42)vgQ(g,[x,5.68,zf+1.02],[x+.13,5.68,zf+1.02],[x+.13,7.42,-1],[x,7.42,-1],shade(MTZ.teja,.75),[0,1,1]);
  mtzB(g,-Wx-.2,7.3,-1.3,Wx+.2,7.55,-.7,shade(MTZ.teja,.7));vgQ(g,[-Wx-.2,5.6,-D/2],[Wx+.2,5.6,-D/2],[Wx+.2,7.4,-1],[-Wx-.2,7.4,-1],MTZ.teja,[0,1,-1]);
  for(const s of[-1,1])vgQ(g,[s*Wx,5.6,zf+.0],[s*Wx,5.6,-D/2],[s*Wx,7.4,-1],[s*Wx,7.4,-1],OC,[s,0,0]);
  F.put(g,-1,0,zc,0,1)});
 F.put(scu('vgFarolEd',G=>{mtzB(G,-.03,4.6,0,.03,4.66,.6,HI);latheG(G,[[0,3.95],[.14,4.0],[.18,4.3],[.12,4.45],[0,4.5]],0xfff0a0,6,0,.6);latheG(G,[[.2,4.45],[.05,4.6],[0,4.62]],HI,6,0,.6)}),-3,0,15,0,1);
 F.put(mtzBanco(),2.6,.2,16.2,Math.PI,.9);for(const x of[-6.2,4.2])F.put(vgMaceta(),x,.16,15.8,0,1);
 /* galería La Vigía (Consejo de Artes Plásticas, sala Pedro Esquerré): casona de dos plantas con portal */
 F.casona(10.25,16-9/2,11.5,9,'s',{pisos:2,portal:true,balcon:true,col:0xe8a0a8,mad:0x2f6b4f,balaustre:true});
 F.casona(-11.25,16-9/2,9.5,9,'s',{pisos:2,balcon:true,col:0x9bc4e8});
 vgHilera(F,'n',-16,16,-12,8);vgHilera(F,'o',-8,6.5,-12,8);vgHilera(F,'e',-8,6.5,12,8);
 {const p=F.w(0,-2);F.suelo(0,-1,16,14,MTZ.verde);if(pOK(p[0],p[1],6,'tree'))F.put(mtzPalmaReal(),0,.2,-2,0,.6)}
 vgFarolas(F,[[-14.6,16.6],[14.6,16.6]])});
}
