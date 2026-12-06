/* ARTÍFICE · MATANZAS — barrios reales (docs/matanzas/investigacion.md §6).
   - Plantas por zona: núcleo 50/42/8 %, resto del centro 82/16/2 %, Versalles 84 % de una planta con quintas de portal,
     Pueblo Nuevo 90 % de una planta y teja (dos plantas en la Calzada de Tirry), lomas del oeste con casas de placa.
   - Solares yermos con cerca de zinc o muro roto, mango y matas de plátano.
   - Sitios reales: IPU José Luis Dubrocq (−4,0), Hospital Pediátrico en la loma (−5,−6), Escalinata (−2,−8)
     y bloques prefabricados de 4–5 plantas en el borde sur (fila 9). */
const MTZB={rioMax:null,
 placa:[0xdcd6c8,0xcfc8b6,0xe6dabc,0xbfcac4,0xd9c9a6,0xc4c9cf,0xe3cfc0],
 bloque:[0xd9cdb0,0xc9d2c6,0xe2cbb8,0xd6d6cc,0xd2c3a2]};
function mtzRioMaxFila(j){if(!MTZB.rioMax){MTZB.rioMax={};const M=mtzMapa();if(M&&M.celdas)for(const k in M.celdas){if(!/^rio/.test(M.celdas[k]))continue;const[i,jj]=k.split(',').map(Number);
  if(jj<=-2&&(MTZB.rioMax[jj]===undefined||i>MTZB.rioMax[jj]))MTZB.rioMax[jj]=i}}return MTZB.rioMax[j]}
function mtzBarrio(i,j){if(j>=5)return'pueblonuevo';const rm=j<=-2?mtzRioMaxFila(j):undefined;if(rm!==undefined&&i>rm)return'versalles';
 if(i<=-5)return'lomas';if((Math.abs(i)<=2&&j>=-1&&j<=2)||(i>=3&&i<=4&&j>=0&&j<=2))return'nucleo';return'centro'}
/* opciones de cada casa según el barrio (sustituye al op() viejo de mtzManzana) */
function mtzOpcion(C,estilo,cara,idx){const r=C.r,B=mtzBarrio(C.i,C.j),u=r();let p,tp,portal=false,teja,solar=false,placa=false,bal=false;
 switch(B){
  case'nucleo':p=u<.5?1:u<.92?2:3;tp=.45;portal=r()<.03;teja=p===1&&r()<.2;break;
  case'centro':p=u<.82?1:u<.98?2:3;tp=.2;portal=r()<.03;teja=p===1&&r()<.28;solar=r()<.04;break;
  case'versalles':p=u<.84?1:2;tp=.1;portal=p===1&&r()<.3;bal=portal||r()<.2;teja=p===1&&!portal&&r()<.3;solar=r()<.07;break;
  case'pueblonuevo':{const tirry=C.i>=3&&C.i<=5;p=tirry?(u<.6?1:2):(u<.94?1:2);tp=tirry?.4:.1;teja=p===1&&r()<.68;solar=r()<.08;break}
  default:p=u<.95?1:2;tp=.06;placa=p===1&&r()<.6;teja=p===1&&!placa&&r()<.3;solar=r()<.14}
 const alm=C.almacen&&cara===C.almacen;if(alm){p=Math.max(p,2);if(r()<.4)p=3;solar=false}
 const t=r()<tp?MTZ_TIPOS[(hstr('t'+C.i+','+C.j+cara+idx)>>>0)%MTZ_TIPOS.length]:null;if(t)solar=false;
 const o={pisos:p,tienda:t,teja,balcon:p>1&&r()<.75,balaustre:bal,portal,almacen:alm,solar,placa};
 if(placa){o.col=MTZB.placa[(r()*MTZB.placa.length)|0];o.trim=shade(o.col,1.06)}return o}

/* ---------- vegetación de patio y solar ---------- */
function mtzMango(){return scu('mtzMango',G=>{const rn=mul32(777);tubeG(G,[[0,0,0],[.1,1.3,0],[.05,2.3,.1],[0,2.9,0]],[.24,.19,.15,.1],0x5a4532,7);
 for(const[a,b]of[[.6,2.5],[2.4,2.6],[4.2,2.4]])tubeG(G,[[0,2.2,0],[Math.cos(a)*.9,b+.4,Math.sin(a)*.9],[Math.cos(a)*1.5,b+.9,Math.sin(a)*1.5]],[.12,.08,.05],0x5a4532,5);
 const cs=[0x2c6229,0x3a742f,0x2f6a2c,0x46813a];for(let k=0;k<10;k++){const a=k*2.4,d=k?.6+rn()*1.1:0;ellG(G,Math.cos(a)*d,3.3+rn()*.9-(d>1?.4:0),Math.sin(a)*d,.9+rn()*.6,.7+rn()*.4,.9+rn()*.6,cs[k%4],7,4,.35,k+3)}})}
function mtzPlatano(){return scu('mtzPlatano',G=>{tubeG(G,[[0,0,0],[.03,1.1,0],[0,1.9,.02]],[.15,.12,.09],0x7f8b4c,6);const rn=mul32(91);
 for(let k=0;k<7;k++){const a=k*.9+rn()*.4,dx=Math.cos(a),dz=Math.sin(a),px=-dz*.2,pz=dx*.2,L=1.3+rn()*.5,c=rgb(k%3?0x5f9a3a:0x77a845),cc=[c,c,c,c];
  const P=[[0,1.85,0],[dx*L*.5,2.25+rn()*.2,dz*L*.5],[dx*L,1.75,dz*L]];
  for(let s=0;s<2;s++){const a0=P[s],a1=P[s+1],w0=s?1:.35,w1=s?.25:1,v=[[a0[0]-px*w0,a0[1],a0[2]-pz*w0],[a0[0]+px*w0,a0[1],a0[2]+pz*w0],[a1[0]+px*w1,a1[1],a1[2]+pz*w1],[a1[0]-px*w1,a1[1],a1[2]-pz*w1]];
   G.q(v,[0,1,0],cc,null);G.q([v[3],v[2],v[1],v[0]],[0,-1,0],cc,null)}}})}
function mtzBuganvilla(G,x,y,z,s,seed){const rn=mul32(seed||5),cs=[0xc8327a,0xd94a8c,0xb52a6a,0x5f8a3a];for(let k=0;k<6;k++)ellG(G,x+(rn()-.5)*s,y+rn()*s*.5,z+(rn()-.5)*s*.6,s*.35+rn()*.2,s*.25,s*.3,cs[k%4],6,3,.4,k+seed)}

/* ---------- solar yermo ---------- */
function mtzSolar(C,x,z,W,D,cara,o){const G=new GB(),r=C.r;mtzQA('MTZ_SOLAR',[x,z]);
 pb(G,0,.16,0,W-.05,.05,D-.05,0x9a8a62);
 for(let k=0;k<7;k++)ellG(G,(r()-.5)*(W-1.2),.22,(r()-.5)*(D-1.5),.4+r()*.7,.22+r()*.35,.4+r()*.6,[0x6f9a3e,0x5d8a34,0x88a64a,0x9aa356][k%4],7,3,.35,k+1);
 for(let k=0;k<4;k++){const bx=(r()-.5)*(W-1.5),bz=-D/4+(r()-.5)*D*.4,s=.3+r()*.4;mtzB(G,bx-s,.2,bz-s*.6,bx+s,.2+s*.6,bz+s*.6,r()<.5?0xa9a196:0xb47a5e)}
 if(r()<.6&&pOK(x,z,6,'tree'))putGB(G,mtzMango(),(r()-.5)*(W-3),.2,-D/2+2.4,r()*6,.7+r()*.25);
 if(r()<.65)for(let k=0;k<1+(r()*3|0);k++)putGB(G,mtzPlatano(),(r()-.5)*(W-1.5),.2,(r()-.2)*D*.5,r()*6,.8+r()*.4);
 const zf=D/2-.12;
 if(r()<.55){const cs=[0x8a6a52,0x9aa0a4,0x7a5a44,0x8f9496,0x6f5040];for(let xx=-W/2;xx<W/2-.05;xx+=1){const h=1.6+r()*.5,t=(r()-.5)*.08;mtzP(G,xx,.16,zf-.03+t,Math.min(W/2,xx+1.02),h,zf+.03+t,cs[(r()*5)|0])}
  mtzP(G,-W/2,.9,zf-.1,W/2,.98,zf-.04,0x5a4a3a)}
 else{for(let xx=-W/2;xx<W/2-.05;xx+=.8){const h=r()<.25?.4+r()*.4:1.05+r()*.25;mtzB(G,xx,.16,zf-.1,Math.min(W/2,xx+.8),h,zf+.1,0xb9b4a8,{lo:.85})}}
 putGB(C.PG,G,x,0,z,MTZ_YAW[cara],1);
 const ns=cara==='n'||cara==='s',sg=cara==='s'||cara==='e'?1:-1;
 C.boxes.push(ns?{x0:x-W/2,x1:x+W/2,z0:z+sg*zf-.15,z1:z+sg*zf+.15,h:1.8}:{x0:x+sg*zf-.15,x1:x+sg*zf+.15,z0:z-W/2,z1:z+W/2,h:1.8});return 0}

/* ---------- piezas de edificios grandes ---------- */
/* fachada local (frente en z=0, mirando +z): pisos × hp, vanos cada `paso` */
function mtzbFachada(W,pisos,hp,o,esFrente){const G=new GB(),L=new GB(),T=o.trim,cm=o.mad,n=Math.max(1,Math.floor(W/o.paso)),bw=W/n,vw=Math.min(o.vw||1.6,bw-.6),vh=o.vh||1.6;
 mtzP(G,-W/2-.02,.16,0,W/2+.02,.85,.08,shade(o.col,.7));
 for(let p=0;p<pisos;p++){const y=.16+p*hp;if(p>0)mtzP(G,-W/2-.05,y-.14,0,W/2+.05,y+.08,.2,o.banda||T);
  for(let k=0;k<n;k++){const x=-W/2+bw*(k+.5);
   if(p===0&&esFrente&&o.puertas&&o.puertas.includes(k)){mtzVano(G,x,.16,Math.min(2.2,bw-.5),Math.min(3,hp-.4),0,'puerta',cm,T);continue}
   const y0=y+(p===0?1:.85);mtzVano(G,x,y0,vw,vh,0,o.tipo||'persiana',cm,T);mtzQ(L,x-vw/2,y0,x+vw/2,y0+vh,.03,0x3a4048);
   if(o.balcones&&p>0){mtzB(G,x-vw/2-.3,y-.02,0,x+vw/2+.3,y+.12,.85,T,{bot:true,lo:.9});{const bx0=x-vw/2-.28,bx1=x+vw/2+.28;mtzQ(G,bx0,y+.14,bx1,y+1.05,.84,0x2a2c32);mtzP(G,bx0,y+1.02,.78,bx1,y+1.1,.9,MTZ.hierro);for(let q=0;q<=3;q++){const xx=bx0+q*(bx1-bx0)/3;mtzP(G,xx-.03,y+.12,.8,xx+.03,y+1.05,.86,MTZ.hierro)}}
    if(((k*7+p*3)%5)===0){const cs=[0xc0392b,0x2f6fb0,0xf2f2f2,0xe0b040];for(let q=0;q<3;q++)mtzQ(G,x-vw/2+q*.5,y+.55,x-vw/2+q*.5+.38,y+1.1,.7,cs[(k+q)%4])}}}}
 if(o.pilastras)for(let k=0;k<=n;k++){const x=-W/2+k*bw;mtzP(G,x-.16,.85,0,x+.16,.16+pisos*hp,.1,T)}
 return{G,L}}
const MTZB_LADO={n:Math.PI,s:0,e:Math.PI/2,o:-Math.PI/2};
/* ala de edificio con cuerpo, pretil, fachadas en `caras`, tanques y rótulo; pasa por mtzEdif (destrucción + relieve) */
function mtzbAla(C,x0,z0,x1,z1,pisos,hp,o){const w=x1-x0,d=z1-z0,H=.16+pisos*hp,cx=(x0+x1)/2,cz=(z0+z1)/2,T=o.trim,col=o.col;
 return mtzEdif(C,cx,cz,w,d,H+.4,col,()=>{const PG=C.PG,DG=C.DG||C.PG;
  mtzB(PG,x0,.16,z0,x1,H,z1,col,{lo:.85});
  for(const[a,b,c,e]of[[x0-.1,z0-.1,x1+.1,z0+.15],[x0-.1,z1-.15,x1+.1,z1+.1],[x0-.1,z0,x0+.15,z1],[x1-.15,z0,x1+.1,z1]])mtzB(PG,a,H,b,c,H+.7,e,shade(col,.95));
  mtzB(PG,x0-.18,H+.7,z0-.18,x1+.18,H+.85,z1+.18,T);
  for(const k of o.caras){const ns=k==='n'||k==='s',W=ns?w:d,px=ns?cx:(k==='e'?x1:x0),pz=ns?(k==='s'?z1:z0):cz,f=mtzbFachada(W,pisos,hp,o,k===o.frente);
   putGB(DG,f.G,px,0,pz,MTZB_LADO[k],1);if(C.LG)putGB(C.LG,f.L,px,0,pz,MTZB_LADO[k],1)}
  const rn=mul32(hstr('tq'+cx+','+cz));for(let k=0;k<(o.tanques||0);k++){const tx=x0+1+rn()*(w-2),tz=z0+1+rn()*(d-2),h=1+rn()*.4;latheG(DG,[[0,H],[.6,H],[.6,H+h],[.5,H+h+.12],[0,H+h+.12]],0x1d1d1f,10,tx,tz)}
  if(o.rotulo){const R=new GB(),t=o.rotulo,Lp=Math.max(...t.txt.split('\n').map(l=>l.length))*6-1,nl=t.txt.split('\n').length,pw=Lp*t.px+.8,ph=(nl*9-2)*t.px+.6,yb=t.y??H+.9;
   mtzP(R,-pw/2,yb,0,pw/2,yb+ph,.08,t.fondo||0xf4f1e8);for(const s of[-1,1])mtzP(R,s*pw/2-.05,H+.7,-.05,s*pw/2+.05,yb,.05,MTZ.hierro);
   mtzTexto(R,t.txt,[-Lp*t.px/2,yb+ph-.3,.1],[1,0,0],[0,1,0],[0,0,1],t.px,t.col||0x1f3f7a,mul32(3),{centro:true});
   const k=t.cara,ns=k==='n'||k==='s';putGB(DG,R,ns?cx:(k==='e'?x1:x0),0,ns?(k==='s'?z1:z0):cz,MTZB_LADO[k],1)}})}
function mtzbRotuloPlaca(G,txt,x,y,z,px,col,fondo){const Lp=Math.max(...txt.split('\n').map(l=>l.length))*6-1,nl=txt.split('\n').length,pw=Lp*px+.3,ph=(nl*9-2)*px+.25;
 if(fondo!==null)mtzP(G,x-pw/2,y,z,x+pw/2,y+ph,z+.05,fondo??0xf4f1e8);mtzTexto(G,txt,[x-Lp*px/2,y+ph-.12,z+.07],[1,0,0],[0,1,0],[0,0,1],px,col,mul32(9),{centro:true})}
/* busto blanco de Martí (en la entrada de toda escuela cubana) */
function mtzMarti(){return scu('mtzMarti',G=>{const B=0xf1efe8;mtzB(G,-.42,0,-.42,.42,1.25,.42,0xb9b2a2);mtzB(G,-.52,1.25,-.52,.52,1.37,.52,0xd6d0c2);
 ellG(G,0,1.66,0,.42,.3,.26,B,10,5);ellG(G,0,1.98,0,.12,.12,.12,B,6,3);ellG(G,0,2.2,0,.17,.21,.19,B,10,6);ellG(G,0,2.34,-.02,.19,.12,.2,B,8,4);ellG(G,0,2.1,.13,.11,.05,.07,0xe6e3da,6,3);
 mtzbRotuloPlaca(G,'MARTI',0,.75,.42,.04,0x2a2a2a,0xd8d2c2)})}
function mtzAro(){return scu('mtzAro',G=>{const H=0x3a3d44;tubeG(G,[[0,0,0],[0,3.3,0],[0,3.55,.5]],.07,H,6);mtzB(G,-.9,3.2,.5,.9,4.25,.56,0xf2f2f2);mtzB(G,-.3,3.45,.56,.3,3.85,.58,0xc0392b);
 const P=[];for(let k=0;k<=12;k++){const a=k/12*6.283;P.push([Math.cos(a)*.23,3.4,.85+Math.sin(a)*.23])}tubeG(G,P,.02,0xd35400,4)})}

/* ---------- IPU José Luis Dubrocq (−4,0): escuela de 3 plantas en L con patio y cancha ---------- */
function mtzIPU(C){const{cx,cz,r}=C,DG=C.DG||C.PG,o={col:0xe6d6ae,trim:0xf6f1e4,mad:0x3a6a9a,banda:0x3a6a9a,paso:3.2,vw:1.9,vh:1.5,tipo:'persiana',pilastras:true,tanques:4};
 mtzbAla(C,cx-16,cz-16,cx+16,cz-7,3,3.5,{...o,caras:['n','s','e','o'],frente:'n',puertas:[4,5],rotulo:{cara:'n',txt:'IPU JOSE LUIS DUBROCQ',px:.09,col:0x1f3f7a}});
 mtzbAla(C,cx-16,cz-7,cx-7,cz+16,3,3.5,{...o,caras:['o','e','s'],frente:'e',puertas:[3]});
 /* portada: marquesina con dos columnas */
 mtzB(C.PG,cx-3.4,3.5,cz-18.2,cx+3.4,3.75,cz-16,o.trim,{bot:true,lo:.9});for(const s of[-1,1])putGB(DG,mtzColumna(3.3,o.trim),cx+s*3,.16,cz-17.8,0,1);
 C.boxes.push({x0:cx-3.3,x1:cx-2.7,z0:cz-18.1,z1:cz-17.5,h:3.5},{x0:cx+2.7,x1:cx+3.3,z0:cz-18.1,z1:cz-17.5,h:3.5});
 /* consigna pintada en el patio */
 {const G=new GB();mtzP(G,-7,1.1,0,7,2.3,.04,0x2f5f9a);mtzbRotuloPlaca(G,'ESTUDIO TRABAJO FUSIL',0,1.25,.04,.1,0xf4f1e8,null);putGB(DG,G,cx-7,0,cz+4.5,MTZB_LADO.e,1)}
 /* patio y cancha de baloncesto */
 const PG=C.PG;pb(PG,cx+4.5,.16,cz+4.5,23,.06,23,0xc9c2b2);pb(PG,cx+4.5,.22,cz+4.5,13,.02,20,0xb5aea0);
 const lin=(a,b,c,d)=>pb(PG,(a+c)/2,.24,(b+d)/2,Math.max(.08,c-a),.01,Math.max(.08,d-b),0xf4f4f0);
 lin(cx-2,cz-5.5,cx+11,cz-5.5);lin(cx-2,cz+14.5,cx+11,cz+14.5);lin(cx-2,cz-5.5,cx-2,cz+14.5);lin(cx+11,cz-5.5,cx+11,cz+14.5);lin(cx-2,cz+4.5,cx+11,cz+4.5);
 putGB(DG,mtzAro(),cx+4.5,.16,cz-5.9,0,1);putGB(DG,mtzAro(),cx+4.5,.16,cz+14.9,Math.PI,1);C.boxes.push({x0:cx+4.4,x1:cx+4.6,z0:cz-6,z1:cz-5.8,h:3.4},{x0:cx+4.4,x1:cx+4.6,z0:cz+14.8,z1:cz+15,h:3.4});
 putGB(DG,mtzMarti(),cx-4,.16,cz-4.5,Math.PI*.25,1);C.boxes.push({x0:cx-4.5,x1:cx-3.5,z0:cz-5,z1:cz-4,h:2.4});
 mtzLBandera(DG,cx+14,.16,cz-5);C.boxes.push({x0:cx+13.9,x1:cx+14.1,z0:cz-5.1,z1:cz-4.9,h:4.6});
 for(const[a,b]of[[14,14],[-4,14]])if(pOK(cx+a,cz+b,6,'tree')){putGB(PG,r()<.5?mtzMango():mtzFlamboyan(),cx+a,.2,cz+b,r()*6,.8);C.boxes.push({x0:cx+a-.3,x1:cx+a+.3,z0:cz+b-.3,z1:cz+b+.3,h:3})}
 /* cerca este y sur: muro bajo con reja y portón */
 const cerca=(x0,z0,x1,z1,gap)=>{const ns=Math.abs(z1-z0)<.1,L=ns?x1-x0:z1-z0;for(let t=0;t<L;t+=.25){if(gap&&Math.abs(t-L/2)<1.6)continue;const x=ns?x0+t:x0,z=ns?z0:z0+t;mtzB(DG,x-.02,.95,z-.02,x+.02,2.3,z+.02,MTZ.hierro)}
  mtzB(PG,Math.min(x0,x1)-.15,.16,Math.min(z0,z1)-.15,Math.max(x0,x1)+.15,.95,Math.max(z0,z1)+.15,0xd8cdb0,{lo:.85});mtzB(DG,Math.min(x0,x1)-.1,2.25,Math.min(z0,z1)-.05,Math.max(x0,x1)+.1,2.33,Math.max(z0,z1)+.05,MTZ.hierro);
  C.boxes.push({x0:Math.min(x0,x1)-.15,x1:Math.max(x0,x1)+.15,z0:Math.min(z0,z1)-.15,z1:Math.max(z0,z1)+.15,h:2.3})};
 cerca(cx+16,cz-7,cx+16,cz+16,true);cerca(cx-7,cz+16,cx+16,cz+16,false)}

/* ---------- Hospital Pediátrico (−5,−6), en la loma ---------- */
function mtzPediatrico(C){const{cx,cz,r}=C,DG=C.DG||C.PG,PG=C.PG,o={col:0xeeeae0,trim:0xfbfbf7,mad:0x6fa8c8,banda:0x6fa8c8,paso:2.6,vw:1.8,vh:1.4,tipo:'persiana',tanques:6};
 mtzbAla(C,cx-15,cz-14,cx+15,cz+2,4,3.3,{...o,caras:['n','s','e','o'],frente:'s',puertas:[5,6],rotulo:{cara:'s',txt:'HOSPITAL PEDIATRICO',px:.1,col:0x2a6a9a}});
 pb(PG,cx,.16,cz+9,30,.05,13.5,0xd9d2c2);mtzB(PG,cx-4,3.4,cz+2,cx+4,3.65,cz+6,o.trim,{bot:true,lo:.9});
 for(const s of[-1,1]){putGB(DG,mtzColumna(3.2,o.trim),cx+s*3.6,.16,cz+5.6,0,1);C.boxes.push({x0:cx+s*3.6-.3,x1:cx+s*3.6+.3,z0:cz+5.3,z1:cz+5.9,h:3.4})}
 for(const x of[-11,-7,7,11]){putGB(DG,mtzBanco(),cx+x,.2,cz+8,Math.PI,1)}
 for(const[a,b]of[[-13,13],[13,13],[-9,14],[9,14]])if(pOK(cx+a,cz+b,6,'tree')){putGB(PG,a<0?mtzMango():mtzFlamboyan(),cx+a,.2,cz+b,r()*6,.75);C.boxes.push({x0:cx+a-.3,x1:cx+a+.3,z0:cz+b-.3,z1:cz+b+.3,h:3})}
 mtzBuganvilla(DG,cx-14.5,.4,cz+3.5,1.4,11);mtzBuganvilla(DG,cx+14.5,.4,cz+3.5,1.4,12)}

/* ---------- bloques prefabricados de 4–5 plantas (Pueblo Nuevo sur, fila 9) ---------- */
function mtzBloques(C){const{cx,cz,r}=C,PG=C.PG,DG=C.DG||C.PG;
 for(const s of[-1,1]){const col=MTZB.bloque[(r()*MTZB.bloque.length)|0],z0=s<0?cz-15:cz+5,pisos=r()<.5?4:5;
  mtzbAla(C,cx-14,z0,cx+14,z0+10,pisos,2.75,{col,trim:shade(col,1.05),mad:0x5f6f7a,paso:3.1,vw:1.3,vh:1.35,tipo:'reja',balcones:true,tanques:7,caras:['n','s','e','o'],frente:s<0?'n':'s',puertas:[4]})}
 pb(PG,cx,.16,cz,28,.05,9.6,0x9c8f6c);
 for(let k=0;k<4;k++){const x=cx-11+k*7.3+(r()-.5)*2,z=cz+(r()-.5)*4;if(pOK(x,z,6,'tree')){putGB(PG,k%2?mtzMango():mtzPlatano(),x,.2,z,r()*6,k%2?.7:1);C.boxes.push({x0:x-.3,x1:x+.3,z0:z-.3,z1:z+.3,h:3})}}
 tubeG(DG,[[cx-9,2.1,cz-1],[cx-3,1.9,cz-1.2],[cx+3,2.1,cz-1]],.015,0x333333,3);
 for(let k=0;k<6;k++){const x=cx-8+k*1.8;mtzQ(DG,x,1.25,x+.7,1.95,cz-1.05,[0xc0392b,0x2f6fb0,0xf2f2f2,0xe0b040][k%4])}
 if(typeof mtzBasuraSuelo==='function')mtzBasuraSuelo(PG,cx-12,cz-3,cx+12,cz+3,40,r,.2)}

/* ---------- Escalinata (−2,−8): escaleras con descansos, buganvillas y casas a los lados ---------- */
function mtzEscalinata(C){const{cx,cz,r}=C,PG=C.PG,L=LOT/2,D=9,xa=cx-3,xb=cx+3,zA=cz-L-1,zB=cz+L+1;
 /* casas de una planta mirando a la escalera */
 for(const[lado,xc]of[['e',cx-3-D/2],['o',cx+3+D/2]]){let z=-L;for(let k=0;z<L-.1;k++){let w=Math.min(L-z,5.5+Math.floor(r()*3)*1.2);if(L-z-w<4.5)w=L-z;
   const o=mtzOpcion(C,'centro',lado,k);o.pisos=1;mtzLote(C,xc,cz+z+w/2,w,D,lado,o);z+=w}}
 for(const s of[-1,1])for(let k=0;k<3;k++){const x=cx+s*14.2,z=cz-12+k*12+(r()-.5)*3;if(pOK(x,z,6,'tree')){putGB(PG,k%2?mtzMango():mtzPlatano(),x,.2,z,r()*6,.75);C.boxes.push({x0:x-.3,x1:x+.3,z0:z-.3,z1:z+.3,h:3})}}
 /* escalera rígida a la altura real del terreno (no la deforma el relieve) */
 const Ty=z=>(typeof relieveActivo==='function'&&relieveActivo())?terrenoY(cx,z):0,ya=Ty(zA),yb=Ty(zB),y0=Math.min(ya,yb)-.6,dh=yb-ya;
 const n=Math.max(12,Math.round(Math.abs(dh)/.15)),tr=Math.ceil(n/8),land=1.8,run=(zB-zA-(tr-1)*land)/n,dy=dh/n,s0=PG.p.length;
 let z=zA,y=ya,c=0;const piedra=0xd8ccb0,borde=0xbfb39a;
 const peldano=(z0,z1,yt)=>{mtzB(PG,xa,y0,z0,xb,yt+.16,z1,piedra,{lo:.8});mtzB(PG,xa-.02,yt+.12,z0-.02,xb+.02,yt+.18,z0+.06,borde)};
 for(let k=0;k<n;k++){y+=dy;peldano(z,z+run,y);z+=run;if(++c===8&&k<n-1){c=0;peldano(z,z+land,y);
   for(const s of[-1,1]){putGB(PG,mtzFarola(),cx+s*3.4,y+.16,z+land/2,0,.9);mtzBuganvilla(PG,cx+s*3.5,y+.9,z+land/2+.6,1,(k+s*7)|0)}z+=land}}
 for(const s of[-1,1]){const x=s<0?xa:xb;let zz=zA,yy=ya;c=0;for(let k=0;k<n;k++){yy+=dy;mtzB(PG,x-(s<0?.45:0),y0,zz,x+(s<0?0:.45),yy+1,zz+run+.02,0xcfc3a6,{lo:.8});zz+=run;
  if(++c===8&&k<n-1){c=0;mtzB(PG,x-(s<0?.45:0),y0,zz,x+(s<0?0:.45),yy+1,zz+land,0xcfc3a6,{lo:.8});zz+=land}}
  C.boxes.push({x0:s<0?xa-.45:xb,x1:s<0?xa:xb+.45,z0:zA+1,z1:zB-1,h:Math.max(ya,yb)+1,rig:1})}
 C.rig.push([PG,s0,PG.p.length]);mtzQA('MTZ_ESC',[cx,cz,ya,yb,n])}

/* qué sector tiene un sitio especial; t: 'm' manzana, 'p' parque */
function mtzEspecial(i,j,t){if(i===-4&&j===0)return mtzIPU;if(t==='p')return null;if(i===-5&&j===-6)return mtzPediatrico;if(i===-2&&j===-8)return mtzEscalinata;
 if(j===9&&(hstr('blq'+i)>>>0)%2===0)return mtzBloques;return null}
{const f=mtzManzana;mtzManzana=function(C,e){const s=mtzEspecial(C.i,C.j,'m');if(!s)return f(C,e);mtzSuelo(C);return s(C)}}
{const f=mtzPlazuela;mtzPlazuela=function(C){const z=mtzZona(C.i,C.j),s=mtzEspecial(C.i,C.j,z==='parque'||z==='plaza'?'p':'m');if(!s)return f(C);mtzSuelo(C);return s(C)}}
{const f=mtzEsManzana;mtzEsManzana=function(i,j){return!mtzEspecial(i,j,'m')&&f(i,j)}}
