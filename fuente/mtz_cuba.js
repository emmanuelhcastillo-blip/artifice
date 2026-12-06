/* ===== Matanzas hoy: derrumbes, grafitis, octavillas, basura, valla quemada, tanques, tendederas, postes, baches y apagones =====
   Usa su propio aleatorio (no toca C.r ni el orden de edificios destructibles salvo los derrumbes, que pasan por mtzEdif). */
function mtzQA(k,v){const L=window[k]=window[k]||[];if(L.length<200)L.push(v)}
const MTZC={
 grafitis:['VIVA CUBA\nLIBRE','PATRIA\nY VIDA','ABAJO LA\nDICTADURA','SOS\nCUBA','LIBERTAD','11J','NO MAS\nAPAGONES','PATRIA Y\nVIDA','VIVA CUBA\nLIBRE!','ABAJO\nLA DICTADURA','LIBERTAD\nPRESOS 11J'],
 spray:[0x16161a,0xc0262d,0x1f4fa8,0xf2f0ea,0x16161a,0xc0262d],
 FONT:{A:'01110100011000111111100011000110001',B:'11110100011000111110100011000111110',C:'01110100011000010000100001000101110',D:'11110100011000110001100011000111110',
  E:'11111100001000011110100001000011111',F:'11111100001000011110100001000010000',G:'01110100011000010111100011000101111',H:'10001100011000111111100011000110001',
  I:'01110001000010000100001000010001110',J:'00111000100001000010000101001001100',K:'10001100101010011000101001001010001',L:'10000100001000010000100001000011111',
  M:'10001110111010110101100011000110001',N:'10001110011010110011100011000110001',O:'01110100011000110001100011000101110',P:'11110100011000111110100001000010000',
  R:'11110100011000111110101001001010001',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',U:'10001100011000110001100011000101110',
  V:'10001100011000110001100010101000100',Y:'10001100010101000100001000010000100',Z:'11111000010001000100010001000011111',Q:'01110100011000110001101011001001101',W:'10001100011000110101101011101110001',X:'10001100010101000100010101000110001','1':'00100011000010000100001000010001110',
  '!':'00100001000010000100001000000000100','-':'00000000000000011111000000000000000',' ':'00000000000000000000000000000000000'}};
/* texto de píxeles sobre un plano: O origen (arriba-izquierda), R derecha, U arriba, N normal. Une los píxeles por tramos. */
function mtzTexto(G,str,O,R,U,N,px,col,rn,o={}){const c0=rgb(col),lineas=str.split('\n'),jit=o.jit||0,drip=o.drip||0,ancho=Math.max(...lineas.map(l=>l.length))*6-1;
 const P=(a,b)=>[O[0]+R[0]*a+U[0]*b,O[1]+R[1]*a+U[1]*b,O[2]+R[2]*a+U[2]*b];
 const quad=(a0,b0,a1,b1,cc)=>G.q([P(a0,b0),P(a1,b0),P(a1,b1),P(a0,b1)],N,[cc,cc,cc,cc],null);
 lineas.forEach((ln,li)=>{const off=o.centro?(ancho-(ln.length*6-1))/2:0;let dy=0;
  for(let k=0;k<ln.length;k++){const g=MTZC.FONT[ln[k]]||MTZC.FONT[' '];dy+=jit?(rn()-.5)*jit:0;
   for(let row=0;row<7;row++){let s=-1;for(let cI=0;cI<=5;cI++){const on=cI<5&&g[row*5+cI]==='1';
    if(on&&s<0)s=cI;if(!on&&s>=0){const a0=(off+k*6+s)*px,a1=(off+k*6+cI)*px,b1=-(li*9+row)*px+dy*px,b0=b1-px;const sh=.9+.2*rn(),cc=c0.map(v=>Math.min(1,v*sh));quad(a0,b0,a1,b1,cc);
     if(drip&&(row===6||g[(row+1)*5+s]!=='1')&&rn()<drip){const dl=px*(1+rn()*5),xm=a0+(a1-a0)*rn();quad(xm,b0-dl,xm+px*.35,b0,cc)}s=-1}}}}});
 return{ancho:ancho*px,alto:(lineas.length*9-2)*px}}
function mtzDisco(G,x,y,z,rx,rz,col,n,rn){const c=rgb(col),pts=[];for(let k=0;k<n;k++){const a=k/n*6.2832,f=.75+.5*rn();pts.push([x+Math.cos(a)*rx*f,y,z+Math.sin(a)*rz*f])}
 for(let k=0;k<n;k++){const a=pts[k],b=pts[(k+1)%n];G.q([[x,y,z],b,a,a],[0,1,0],[c,c,c,c],null)}}
/* grafiti en una pared: muro con normal N (en el GB local de la fachada: N=+z) */
function mtzGrafiti(G,x,y,z,rn,msg,ancho){msg=msg||MTZC.grafitis[(rn()*MTZC.grafitis.length)|0];const col=MTZC.spray[(rn()*MTZC.spray.length)|0];
 const ls=msg.split('\n'),w=Math.max(...ls.map(l=>l.length))*6;const px=Math.min(.085,ancho/w);
 const t=mtzTexto(G,msg,[x-w*px/2,y,z],[1,0,0],[0,1,0],[0,0,1],px,col,rn,{jit:.6,drip:.25,centro:true});
 // a veces lo taparon con lechada: un parche más claro encima de una parte
 if(rn()<.22){const f=rgb(0xe6e0cf);const x0=x-w*px/2-.1+rn()*t.ancho*.5,x1=x0+t.ancho*(.25+rn()*.25),y1=y+.15,y0=y-t.alto-.15,zz=z+.006;G.q([[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz]],[0,0,1],[f,f,f,f],null)}
 return t}
/* octavilla de papel «ABAJO LA DICTADURA» (en pared o en el suelo) */
function mtzOctavilla(G,O,R,U,N,rn){const p=(a,b)=>[O[0]+R[0]*a+U[0]*b,O[1]+R[1]*a+U[1]*b,O[2]+R[2]*a+U[2]*b],bl=rgb(rn()<.5?0xf4f1e6:0xe9e2c8);
 G.q([p(0,-.3),p(.21,-.3),p(.21,0),p(0,0)],N,[bl,bl,bl,bl],null);const e=.0025,O2=[O[0]+N[0]*e+R[0]*.012+U[0]*-.03,O[1]+N[1]*e+R[1]*.012+U[1]*-.03,O[2]+N[2]*e+R[2]*.012+U[2]*-.03];
 mtzTexto(G,'ABAJO\nLA\nDICTADURA',O2,R,U,N,.0034,rn()<.5?0x1a1a1a:0xb3202a,rn,{centro:true})}
function mtzOctavillaSuelo(G,x,z,rn){const a=rn()*6.283,R=[Math.cos(a),0,-Math.sin(a)],U=[-Math.sin(a),0,-Math.cos(a)];
 // N = R × U = +y
 mtzOctavilla(G,[x,.175+rn()*.004,z],R,U,[0,1,0],rn)}
/* ---------- derrumbe: queda la fachada con huecos, el resto es escombro y yerba ---------- */
function mtzDerrumbeGB(W,D,col,rn){const G=new GB(),zf=D/2,t=.35,fc=shade(col,.82),lad=0xb47a5e,blq=0x9b9b90,esc=[0xb9ab92,0x9c8f7a,0x8a8172,0xc9bda4];
 // muro bajo con la puerta tapiada con bloques
 const pw=1.4,px0=-pw/2+(rn()-.5)*(W-3);mtzB(G,-W/2,0,zf-t,px0,2.7,zf,fc);mtzB(G,px0+pw,0,zf-t,W/2,2.7,zf,fc);mtzB(G,px0,2.5,zf-t,px0+pw,2.7,zf,fc);
 mtzB(G,px0+.02,0,zf-t+.08,px0+pw-.02,2.5,zf-.06,blq);for(let y=.2;y<2.5;y+=.2)mtzQ(G,px0+.02,y,px0+pw-.02,y+.02,zf-.055,0x7d7d74);
 // parte alta: pilares de altura irregular y ventanas sin techo detrás
 const n=Math.max(2,Math.round(W/1.3)),sw=W/n;for(let k=0;k<n;k++){const x0=-W/2+k*sw,x1=x0+sw,ven=k%2===1;const top=2.7+.4+rn()*(ven?1.4:2.6);
  if(!ven)mtzB(G,x0,2.7,zf-t,x1,top,zf,fc);else{mtzB(G,x0,2.7,zf-t,x1,3.05,zf,fc);if(top>4.7)mtzB(G,x0,4.55,zf-t,x1,top,zf,fc);mtzB(G,x0+.05,3.05,zf-t-.05,x0+.12,4.5,zf-t+.02,MTZ.hierro)}}
 // ladrillo a la vista donde se cayó el repello
 for(let k=0;k<3;k++){const w=.5+rn()*1.1,h=.3+rn()*.7,x=-W/2+.3+rn()*(W-w-.6),y=.3+rn()*3.2;mtzQ(G,x,y,x+w,y+h,zf+.003,lad);for(let yy=y+.12;yy<y+h;yy+=.12)mtzQ(G,x,yy,x+w,yy+.018,zf+.005,0x8c4a33)}
 // escombros, vigas y yerba detrás
 for(let k=0;k<7;k++)ellG(G,(rn()-.5)*(W-1),.05,-D/2+1.2+rn()*(D-2.4),.8+rn()*1.2,.45+rn()*.9,.8+rn()*1.1,esc[(rn()*4)|0],7,4,.35,(rn()*999)|0);
 for(let k=0;k<2;k++){const x=(rn()-.5)*(W-1);tubeG(G,[[x,.2,-D/2+1],[x+(rn()-.5)*1.5,1.6+rn(),zf-1]],.08,0x5a4632,4)}
 for(let k=0;k<6;k++)ellG(G,(rn()-.5)*(W-.8),.4+rn()*.8,-D/2+.8+rn()*(D-1.6),.35,.3+rn()*.4,.35,rn()<.5?0x5f8f3a:0x76a346,6,3,.4,k+3);
 // grafiti en el muro bajo, octavilla pegada en la puerta tapiada
 const lado=px0>0?-1:1,xg=lado<0?(-W/2+px0)/2:(px0+pw+W/2)/2,ag=lado<0?px0+W/2-.3:W/2-px0-pw-.3;
 if(ag>1.4)mtzGrafiti(G,xg,2.15,zf+.01,rn,null,ag);
 if(rn()<.8)mtzOctavilla(G,[px0+.3+rn()*.5,1.75,zf-.05],[1,0,0],[0,1,0],[0,0,1],rn);
 return G}
{const f=mtzCasona;mtzCasona=function(C,x,z,W,D,cara,o){
 const rn=mul32(hstr('cuba'+C.i+','+C.j+','+C.bi)+11),zn=mtzZona(C.i,C.j);
 if(zn!=='hito'&&!o.tienda&&!o.almacen&&!o.portal&&W>=4.6&&rn()<.075){
  const col=o.col??MTZ.col[(C.r()*MTZ.col.length)|0],lat=cara==='e'||cara==='o',w=lat?D:W,d=lat?W:D;
  mtzQA("MTZ_DERR",[x,z,cara]);mtzEdif(C,x,z,w,d,2.4,col,()=>putGB(C.DG||C.PG,mtzDerrumbeGB(W,D,col,rn),x,0,z,MTZ_YAW[cara],1));
  if(C.LG)putGB(C.LG,scu('mtzDerrLej'+W.toFixed(1)+','+D,G=>{mtzB(G,-W/2,0,D/2-.35,W/2,3.6,D/2,shade(col,.8))}),x,0,z,MTZ_YAW[cara],1);
  return 3.6}
 const H=f(C,x,z,W,D,cara,o);
 // azotea: tanque de agua y a veces una tendedera
 if(!o.teja&&C.DG&&rn()<.55){const g=new GB(),tx=(rn()-.5)*(W-2),tz=-D/2+1+rn()*(D-3.2);
  mtzB(g,tx-.7,-.7,tz-.7,tx+.7,.05,tz+.7,0xb7ab95);latheG(g,[[0,.05],[.55,.05],[.6,.15],[.6,1.05],[.52,1.18],[.18,1.24],[0,1.27]],rn()<.75?0x1c1c1e:0x2a5fa0,9,tx,tz);
  if(rn()<.4){const lx=-W/2+.6,rx=W/2-.6,zz=tz+(tz>0?-1.4:1.4);tubeG(g,[[lx,0,zz],[lx,1.7,zz]],.04,0x777066,3);tubeG(g,[[rx,0,zz],[rx,1.7,zz]],.04,0x777066,3);tubeG(g,[[lx,1.65,zz],[0,1.5,zz],[rx,1.65,zz]],.012,0x3a3a3a,3);
   const ropa=[0xe8e8e8,0xd94a4a,0x3f6fc0,0xf0c84a,0x7cc0a0,0xf3a0c0];for(let k=0;k<4+((rn()*4)|0);k++){const xx=lx+.4+rn()*(rx-lx-.8),ww=.3+rn()*.4,hh=.4+rn()*.5;mtzB(g,xx-ww/2,1.55-hh,zz-.01,xx+ww/2,1.56,zz+.01,ropa[(rn()*6)|0])}}
  putGB(C.DG,g,x,H,z,MTZ_YAW[cara],1)}
 return H}}
/* ---------- calle: basura desbordada, papeles, baches con charco, postes con cables enredados ---------- */
function mtzContenedor(G,rn){const v=0x3d5a3a;mtzB(G,-.85,.2,-.55,.85,1.25,.55,v);mtzB(G,-.9,1.2,-.6,.9,1.28,.6,shade(v,.8));for(const s of[-1,1])for(const q of[-1,1])latheG(G,[[0,.0],[.12,.0],[.12,.2],[0,.2]],0x222222,6,s*.7,q*.4);
 const bol=[0x1c1c1e,0x2b2b30,0xdddddd,0x3a5a8a,0x6b4a2a];for(let k=0;k<9;k++)ellG(G,(rn()-.5)*1.8,1.2+rn()*.5,(rn()-.5)*1.1,.3+rn()*.2,.22+rn()*.15,.3+rn()*.2,bol[(rn()*5)|0],7,4,.25,k);
 for(let k=0;k<8;k++)ellG(G,(rn()-.5)*3.2,.1,(rn()-.5)*2.2,.25+rn()*.25,.18+rn()*.1,.25+rn()*.2,bol[(rn()*5)|0],7,3,.3,k+20)}
function mtzBasuraSuelo(G,x0,z0,x1,z1,n,rn,y){const cs=[0xeeeeee,0xd9d2b8,0x3a6fb0,0xc94b3b,0x8a6a4a,0x6f9f5a];for(let k=0;k<n;k++){const x=x0+rn()*(x1-x0),z=z0+rn()*(z1-z0),a=rn()*6.28,s=.08+rn()*.16,c=rgb(cs[(rn()*6)|0]),ca=Math.cos(a)*s,sa=Math.sin(a)*s,yy=y+.004+rn()*.003;
 G.q([[x-ca+sa,yy,z+sa+ca],[x+ca+sa,yy,z-sa+ca],[x+ca-sa,yy,z-sa-ca],[x-ca-sa,yy,z+sa-ca]],[0,1,0],[c,c,c,c],null)}}
function mtzPoste(G,x,z,rn){const lx=(rn()-.5)*.5,lz=(rn()-.5)*.5;tubeG(G,[[x,0,z],[x+lx,7.2,z+lz]],[.13,.09],0x6e6254,5);mtzB(G,x+lx-.9,6.6,z+lz-.06,x+lx+.9,6.75,z+lz+.06,0x5a5046);
 for(const s of[-.7,0,.7])mtzB(G,x+lx+s-.04,6.75,z+lz-.04,x+lx+s+.04,6.88,z+lz+.04,0xdddddd);if(rn()<.5)latheG(G,[[0,5.6],[.28,5.6],[.28,6.3],[0,6.3]],0x8a8f92,8,x+lx+.35,z+lz);
 return[x+lx,6.8,z+lz]}
function mtzCable(G,a,b,caida,n){const pts=[];for(let k=0;k<=8;k++){const t=k/8;pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-caida*4*t*(1-t),a[2]+(b[2]-a[2])*t])}tubeG(G,pts,.018,0x202020,3)}
function mtzCubaCalle(C){const{cx,cz,i,j}=C,rn=mul32(hstr('cubac'+i+','+j)+29),G=C.DG||C.PG,boxes=C.boxes;
 // postes en la acera oeste de la calle +x (z=cz-8 y cz+6), cables a lo largo y cruzando
 const p1=mtzPoste(G,cx+16.8,cz-8,rn),p2=mtzPoste(G,cx+16.8,cz+6,rn);boxes.push({x0:cx+16.6,x1:cx+17,z0:cz-8.2,z1:cz-7.8,h:7},{x0:cx+16.6,x1:cx+17,z0:cz+5.8,z1:cz+6.2,h:7});
 for(let k=0;k<3;k++)mtzCable(G,[p1[0]+(k-1)*.7,p1[1],p1[2]],[p2[0]+(k-1)*.7,p2[1],p2[2]],.5+rn()*.6);
 if(typeof mtzEsManzana==='function'&&mtzEsManzana(i,j+1))for(let k=0;k<2;k++)mtzCable(G,[p2[0]+(k-.5)*.7,p2[1],p2[2]],[cx+16.8,6.8,cz+36],.7+rn()*.5);
 if(typeof mtzEsManzana==='function'&&mtzEsManzana(i+1,j))for(let k=0;k<2+((rn()*3)|0);k++){const zz=cz-8+(rn()-.5)*3;mtzCable(G,p1,[cx+28,4.6+rn()*1.2,zz],.6+rn()*.9)}
 // acometidas improvisadas a las casas del propio bloque
 for(let k=0;k<3;k++)mtzCable(G,rn()<.5?p1:p2,[cx+16,4.2+rn()*1.5,cz+(rn()-.5)*28],.3+rn()*.4);
 // contenedor desbordado en el bordillo de la calle +x o +z
 if(rn()<.7){const g=new GB();mtzContenedor(g,rn);const enX=rn()<.5,zc=cz+(rn()<.5?-1:1)*(1.5+rn()*4);
  mtzQA("MTZ_BAS",enX?[cx+18.1,zc,'e']:[0,0,'x']);if(enX){putGB(G,g,cx+18.1,0,zc+((Math.abs(zc-cz+8)<2||Math.abs(zc-cz-6)<2)?3:0),Math.PI/2,1);boxes.push({x0:cx+17.5,x1:cx+18.7,z0:zc-.9,z1:zc+.9,h:1.3})}
  else{const xc=cx+(rn()-.5)*20;putGB(G,g,xc,0,cz+18.1,0,1);boxes.push({x0:xc-.9,x1:xc+.9,z0:cz+17.5,z1:cz+18.7,h:1.3})}}
 // papeles y basura por la calle y la acera, octavillas tiradas
 mtzBasuraSuelo(G,cx+16,cz-16,cx+18.5,cz+16,14,rn,.16);mtzBasuraSuelo(G,cx-16,cz+16,cx+16,cz+18.5,14,rn,.16);
 mtzBasuraSuelo(G,cx+17,cz-16,cx+27,cz+16,10,rn,0);mtzBasuraSuelo(G,cx-16,cz+17,cx+16,cz+27,10,rn,0);
 for(let k=0;k<(rn()<.5?2:0);k++)mtzOctavillaSuelo(G,cx+16.3+rn()*.6,cz+(rn()-.5)*28,rn);
 // baches y charcos en la calzada
 for(let k=0;k<2+((rn()*3)|0);k++){const enX=rn()<.5,x=enX?cx+18.5+rn()*7:cx+(rn()-.5)*28,z=enX?cz+(rn()-.5)*28:cz+18.5+rn()*7,r=.5+rn()*1.1;
  mtzDisco(G,x,.012,z,r,r*(.6+rn()*.5),0x4a4540,9,rn);if(rn()<.6)mtzDisco(G,x,.016,z,r*.6,r*.45,0x7d8a96,8,rn)}}
{const f=mtzManzana;mtzManzana=function(C,estilo){f(C,estilo);try{mtzCubaCalle(C)}catch(e){LOGE(e)}}}
/* ---------- valla del Partido quemada (en plazuelas y campo) ---------- */
function mtzVallaQuemada(seed){return scu('mtzValla'+seed,G=>{const rn=mul32(seed*97+5),W=6,H=3,y0=2.4,ts=.5,nx=W/ts,ny=H/ts,bx=(rn()-.5)*2.5,by=y0+H*(.3+rn()*.5),R=1.3+rn()*.5;
 for(const s of[-1,1]){mtzB(G,s*2.2-.09,0,-.09,s*2.2+.09,y0+H+.1,.09,0x6b6b70);mtzB(G,s*2.2-.04,y0*.4,-.6,s*2.2+.04,y0*.45,.09,0x6b6b70)}
 const quem=[];for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){const x=-W/2+a*ts,y=y0+b*ts,d=Math.hypot(x+ts/2-bx,(y+ts/2-by)*1.2)/R+(rn()-.5)*.35;quem.push(d);
  if(d<.55)continue;const base=d<1?0x1a1512:d<1.35?0x4a2a1c:0xb8262c;mtzB(G,x,y,.1,x+ts,y+ts,.16,base);if(d<1.35&&d>=1&&rn()<.5)mtzQ(G,x,y,x+ts,y+ts*.5,.161,0x2a1a14)}
 // letras blancas, solo sobre la parte que no se quemó
 const T=new GB(),rn2=mul32(seed*13+1);mtzTexto(T,'SOCIALISMO\nO MUERTE',[-2.75,y0+H-.35,.17],[1,0,0],[0,1,0],[0,0,1],.085,0xf3efe4,rn2,{centro:true});mtzTexto(T,'PCC',[1.6,y0+.55,.17],[1,0,0],[0,1,0],[0,0,1],.07,0xf3efe4,rn2);
 for(let q=0;q<T.i.length;q+=6){const v=T.i[q],x=T.p[v*3],y=T.p[v*3+1],a=Math.floor((x+W/2)/ts),b=Math.floor((y-y0)/ts);if(a<0||b<0||a>=nx||b>=ny||quem[a*ny+b]<1.35)continue;
  const ids=[T.i[q],T.i[q+1],T.i[q+2],T.i[q+5]];const o=G.p.length/3;for(const id of[T.i[q],T.i[q+1],T.i[q+2],T.i[q+5]]){G.p.push(T.p[id*3],T.p[id*3+1],T.p[id*3+2]);G.n.push(0,0,1);G.c.push(T.c[id*3],T.c[id*3+1],T.c[id*3+2]);G.u.push(0,0)}G.i.push(o,o+1,o+2,o,o+2,o+3)}
 // marco y hollín en el suelo
 mtzB(G,-W/2-.08,y0+H,.08,W/2+.08,y0+H+.1,.2,0x55555a);mtzB(G,-W/2-.08,y0-.1,.08,W/2+.08,y0,.2,0x55555a);mtzDisco(G,bx,.02,.6,1.4,1,0x2a2420,9,rn)})}
{const f=mtzPlazuela;mtzPlazuela=function(C){f(C);try{const rn=mul32(hstr('cubap'+C.i+','+C.j)+3),G=C.DG||C.PG;
 if(rn()<.45){const s=(hstr('vq'+C.i+','+C.j)>>>0)%4;mtzQA("MTZ_VALLA",[C.cx+12.2,C.cz-12.2]);putGB(G,mtzVallaQuemada(s),C.cx+12.2,0,C.cz-12.2,Math.PI*.75,1);C.boxes.push({x0:C.cx+9.8,x1:C.cx+14.6,z0:C.cz-14.6,z1:C.cz-9.8,h:.01})}
 // mesa de dominó
 const mx=C.cx-8,mz=C.cz+8;mtzB(G,mx-.45,.16,mz-.45,mx+.45,.9,mz+.45,0x7a5230);mtzB(G,mx-.5,.88,mz-.5,mx+.5,.93,mz+.5,0x2f6b3a);
 for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])mtzB(G,mx+a*.85-.22,.16,mz+b*.85-.22,mx+a*.85+.22,.62,mz+b*.85+.22,0x8a5a32);
 for(let k=0;k<11;k++){const x=mx+(rn()-.5)*.7,z=mz+(rn()-.5)*.7;mtzB(G,x-.04,.93,z-.02,x+.04,.95,z+.02,0xf6f2e6)}
 mtzBasuraSuelo(G,C.cx-14,C.cz-14,C.cx+14,C.cz+14,12,rn,.24)}catch(e){LOGE(e)}}}
{const f=mtzCampo;mtzCampo=function(C,t){f(C,t);try{const rn=mul32(hstr('cubaq'+C.i+','+C.j)+7);if(rn()<.35){putGB(C.PG,mtzVallaQuemada(4+((hstr('v'+C.i+','+C.j)>>>0)%3)),C.cx+15,0,C.cz,Math.PI/2,1)}
 const G=C.PG,g=new GB();if(rn()<.4){for(let k=0;k<14;k++)ellG(g,(rn()-.5)*5,.1,(rn()-.5)*4,.3+rn()*.4,.2+rn()*.25,.3+rn()*.3,[0x1c1c1e,0xdddddd,0x6b4a2a,0x3a5a8a][(rn()*4)|0],7,3,.3,k);putGB(G,g,C.cx-8+rn()*16,.16,C.cz-8+rn()*16,0,1)}}catch(e){LOGE(e)}}}
/* malecón: consignas a lo largo del muro (cara de la calle) */
{const f=mtzMar;mtzMar=function(C,malecon){f(C,malecon);if(!malecon)return;try{const rn=mul32(hstr('cubam'+C.i+','+C.j)+5);if(rn()<.55){const g=new GB();
 mtzGrafiti(g,0,.95,0,rn,rn()<.5?'PATRIA Y VIDA':'VIVA CUBA LIBRE',9);putGB(C.DG||C.PG,g,C.cx+15.98,0,C.cz+(rn()-.5)*12,-Math.PI/2,1)}}catch(e){LOGE(e)}}}
/* apagones: de noche, circuitos enteros sin luz que rotan cada 3 horas */
function mtzApagon(i,j){if((G.day??1)>.45)return false;const d=Math.floor((G.time||0)/DAYLEN),slot=Math.floor(((G.hour??12)+24)/3);return(hstr('ap'+(i>>1)+','+(j>>1)+','+d+','+slot)>>>0)%3===0}
{const f=dibujarVegetacion;dibujarVegetacion=function(c){if(c&&c.luces&&c.i!==undefined&&mtzApagon(c.i,c.j)){const l=c.luces;c.luces=null;try{return f(c)}finally{c.luces=l}}return f(c)}}
{let ult='';setInterval(()=>{try{if(G.state!=='play'||!G.open||(G.world||0)>0)return;const i=Math.round(P.x/BLK),j=Math.round(P.z/BLK),k=i+','+j+(mtzApagon(i,j)?'A':'L');
 if(k===ult)return;const antes=ult;ult=k;if(k.endsWith('A')&&!antes.endsWith('A'))toast('APAGÓN en este circuito · vuelve en unas horas',2600)}catch(e){}},1500)}
