/* ===== ciudad: piezas esculpidas de una sola malla (postes, árboles, mobiliario) + calles detalladas ===== */
const SCU={};
function scu(key,fn){let g=SCU[key];if(g)return g;g=new GB();fn(g);return SCU[key]=g}
function putGB(PG,g,x,y,z,yaw,s){const o=PG.p.length/3,c=Math.cos(yaw),sn=Math.sin(yaw);s=s||1;
 for(let k=0;k<g.p.length;k+=3){const px=g.p[k]*s,pz=g.p[k+2]*s;PG.p.push(x+px*c+pz*sn,y+g.p[k+1]*s,z-px*sn+pz*c);const nx=g.n[k],nz=g.n[k+2];PG.n.push(nx*c+nz*sn,g.n[k+1],-nx*sn+nz*c)}
 for(let k=0;k<g.c.length;k++)PG.c.push(g.c[k]);for(let k=0;k<g.u.length;k++)PG.u.push(0);for(const t of g.i)PG.i.push(t+o)}
/* constructores de malla: tubos, tornos, elipsoides y cintas (normales suaves, caras orientadas) */
function mv(G,x,y,z,nx,ny,nz,c,k){const l=Math.hypot(nx,ny,nz)||1;G.p.push(x,y,z);G.n.push(nx/l,ny/l,nz/l);G.c.push(c[0]*k,c[1]*k,c[2]*k);G.u.push(0,0);return G.p.length/3-1}
function mt(G,a,b,c){const p=G.p,n=G.n,ux=p[b*3]-p[a*3],uy=p[b*3+1]-p[a*3+1],uz=p[b*3+2]-p[a*3+2],vx=p[c*3]-p[a*3],vy=p[c*3+1]-p[a*3+1],vz=p[c*3+2]-p[a*3+2];
 const gx=uy*vz-uz*vy,gy=uz*vx-ux*vz,gz=ux*vy-uy*vx;if(gx*(n[a*3]+n[b*3]+n[c*3])+gy*(n[a*3+1]+n[b*3+1]+n[c*3+1])+gz*(n[a*3+2]+n[b*3+2]+n[c*3+2])>=0)G.i.push(a,b,c);else G.i.push(a,c,b)}
function ring2(G,o0,n,sd,loop){for(let k=0;k<n-1;k++)for(let j=0;j<sd;j++){const j2=loop?(j+1)%sd:j+1;if(!loop&&j2>=sd)continue;const a=o0+k*sd+j,b=o0+k*sd+j2,c=a+sd,d=b+sd;mt(G,a,b,c);mt(G,b,d,c)}}
function tubeG(G,pts,rad,col,sd){sd=sd||8;const c=rgb(col),n=pts.length,o0=G.p.length/3;
 for(let k=0;k<n;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(n-1,k+1)];let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2];const tl=Math.hypot(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
  let ux=ty,uy=-tx,uz=0,ul=Math.hypot(ux,uy,uz);if(ul<.2){ux=0;uy=tz;uz=-ty;ul=Math.hypot(ux,uy,uz)||1}ux/=ul;uy/=ul;uz/=ul;const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux,r=Array.isArray(rad)?rad[k]:rad;
  for(let j=0;j<sd;j++){const an=j/sd*6.2832,ca=Math.cos(an),sa=Math.sin(an),dx=ca*ux+sa*vx,dy=ca*uy+sa*vy,dz=ca*uz+sa*vz;mv(G,pts[k][0]+dx*r,pts[k][1]+dy*r,pts[k][2]+dz*r,dx,dy,dz,c,.82+.18*(dy*.5+.5))}}
 ring2(G,o0,n,sd,true);for(const e of[0,n-1]){const t=pts[e],a=pts[e?n-2:1],dx=t[0]-a[0],dy=t[1]-a[1],dz=t[2]-a[2],ci=mv(G,t[0],t[1],t[2],dx,dy,dz,c,1);for(let j=0;j<sd;j++)mt(G,ci,o0+e*sd+j,o0+e*sd+(j+1)%sd)}}
function latheG(G,prof,col,sd,ox,oz){sd=sd||12;ox=ox||0;oz=oz||0;const c=rgb(col),n=prof.length,o0=G.p.length/3;
 for(let k=0;k<n;k++){const a=prof[Math.max(0,k-1)],b=prof[Math.min(n-1,k+1)],dr=b[0]-a[0],dy=b[1]-a[1];let nr=dy,ny=-dr;const l=Math.hypot(nr,ny)||1;nr/=l;ny/=l;
  for(let j=0;j<sd;j++){const an=j/sd*6.2832,ca=Math.cos(an),sa=Math.sin(an);mv(G,ox+ca*prof[k][0],prof[k][1],oz+sa*prof[k][0],ca*nr,ny,sa*nr,c,.84+.16*(ny*.5+.5))}}
 ring2(G,o0,n,sd,true)}
function ellG(G,cx,cy,cz,rx,ry,rz,col,sg,rg,jit,seed){sg=sg||9;rg=rg||6;jit=jit||0;const c=rgb(col),rn=mul32((seed||1)*7919+13),o0=G.p.length/3,jt=[];for(let k=0;k<(rg+1)*sg;k++)jt.push(1+jit*(rn()-.5));
 for(let k=0;k<=rg;k++){const th=k/rg*Math.PI,st=Math.sin(th),ct=Math.cos(th);for(let j=0;j<sg;j++){const an=j/sg*6.2832,dx=st*Math.cos(an),dz=st*Math.sin(an),dy=ct,f=k===0||k===rg?1:jt[k*sg+j];
   mv(G,cx+dx*rx*f,cy+dy*ry*f,cz+dz*rz*f,dx/rx,dy/ry,dz/rz,c,.72+.28*(dy*.5+.5))}}
 ring2(G,o0,rg+1,sg,true)}
function ribG(G,pts,wid,col){const c=rgb(col),n=pts.length,o0=G.p.length/3;
 for(let k=0;k<n;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(n-1,k+1)];let tx=b[0]-a[0],tz=b[2]-a[2];const l=Math.hypot(tx,tz)||1,px=-tz/l*wid[k],pz=tx/l*wid[k];
  mv(G,pts[k][0]-px,pts[k][1],pts[k][2]-pz,0,1,0,c,.9);mv(G,pts[k][0]+px,pts[k][1],pts[k][2]+pz,0,1,0,c,.9)}
 for(let k=0;k<n-1;k++){const a=o0+k*2;mt(G,a,a+1,a+2);mt(G,a+1,a+3,a+2)}
 const m=G.p.length/3-o0;for(let k=0;k<m;k++){G.p.push(G.p[(o0+k)*3],G.p[(o0+k)*3+1],G.p[(o0+k)*3+2]);G.n.push(0,-1,0);G.c.push(G.c[(o0+k)*3],G.c[(o0+k)*3+1],G.c[(o0+k)*3+2]);G.u.push(0,0)}
 for(let k=0;k<n-1;k++){const a=o0+m+k*2;mt(G,a,a+1,a+2);mt(G,a+1,a+3,a+2)}}
const fq=(PG,x0,z0,x1,z1,y,col)=>{const c=rgb(col);PG.q([[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],[0,1,0],[c,c,c,c],null)};
const fqr=(PG,x,z,len,wid,ang,y,col)=>{const c=rgb(col),ca=Math.cos(ang),sa=Math.sin(ang),h=len/2,w=wid/2,P=[[-h,-w],[h,-w],[h,w],[-h,w]].map(([a,b])=>[x+a*ca-b*sa,y,z+a*sa+b*ca]);PG.q([P[3],P[2],P[1],P[0]],[0,1,0],[c,c,c,c],null)};
const SM=0x4a5362,SD=0x2b313b;
const R_=(G,x0,y0,z0,x1,y1,z1,c,r)=>rbox(G,x0,y0,z0,x1,y1,z1,c,{lo:.9,r:r||.05,seg:1});
function lampPost(PG,x,z,yaw){putGB(PG,scu('lamp',G=>{latheG(G,[[0,0],[.26,0],[.27,.1],[.19,.2],[.15,.36],[.105,.9],[.16,1],[.12,1.12],[.08,1.3],[.066,3.1],[.092,3.16],[.066,3.22],[.058,5.3],[0,5.34]],SM,8);
  tubeG(G,[[0,5.2,0],[.14,5.56,0],[.5,5.74,0],[.95,5.78,0],[1.32,5.69,0]],[.058,.055,.05,.045,.04],SM,6);
  latheG(G,[[0,5.76],[.16,5.74],[.3,5.64],[.36,5.56],[.3,5.5],[0,5.5]],SD,10,1.48,0);ellG(G,1.48,5.47,0,.27,.05,.27,0xfff2a8,12,3)}),x,.16,z,yaw,1)}
function semaforo(PG,x,z,yaw){putGB(PG,scu('semaforo',G=>{latheG(G,[[0,0],[.22,0],[.22,.14],[.13,.26],[.09,.42],[.075,4.3],[0,4.34]],SM,8);
  tubeG(G,[[0,4.05,0],[.5,4.38,0],[1.3,4.5,0],[2.4,4.46,0]],[.07,.065,.06,.05],SM,6);R_(G,2.22,3.46,-.15,2.58,4.52,.15,0x1d2128,.07);
  for(const[y,c]of[[4.2,0xff2a2a],[3.99,0x6a5a1a],[3.78,0x1f6a2a]]){ellG(G,2.4,y,-.15,.09,.09,.035,c,10,5);R_(G,2.3,y+.09,-.24,2.5,y+.13,-.12,0x14161a,.02)}
  R_(G,-.14,2.3,-.12,.14,2.74,.12,0x1d2128,.04);ellG(G,0,2.6,-.12,.07,.07,.03,0xff2a2a,8,4);ellG(G,0,2.42,-.12,.07,.07,.03,0x2a5a2a,8,4)}),x,.16,z,yaw,1)}
function treeSc(PG,x,z,s,T){const v=hstr(x.toFixed(1)+'|'+z.toFixed(1))%3;putGB(PG,scu('tree'+v+'_'+T[1],G=>{const rn=mul32(900+v*131);
  tubeG(G,[[0,-.1,0],[0,.3,0],[.03,1,0],[0,1.9,0]],[.5,.3,.22,.17],T[0],7);tubeG(G,[[0,1.4,0],[.4,2,.1],[.8,2.7,.2]],[.13,.1,.06],T[0],6);tubeG(G,[[0,1.6,0],[-.35,2.3,-.1],[-.7,3,-.3]],[.12,.09,.05],T[0],6);tubeG(G,[[0,1.9,0],[.05,2.6,.3],[.1,3.4,.7]],[.1,.07,.05],T[0],6);
  for(let n=0;n<7;n++){const a=n/7*6.283+rn()*.6,rr=n?.75+rn()*.6:0,y=3.0+(n?rn()*1.1:.95),top=y>3.5;ellG(G,Math.cos(a)*rr,y,Math.sin(a)*rr,1+rn()*.5,.85+rn()*.35,1+rn()*.5,top?T[2]:n%2?T[1]:shade(T[1],.82),8,5,.3,v*20+n)}}),x,.2,z,(v*2.1+x)%6.28,s*1.05)}
function palmSc(PG,x,z,T){const v=hstr(x.toFixed(1)+z.toFixed(1))&1;putGB(PG,scu('palm'+v+'_'+T[1],G=>{const tr=0x9a7040,cr=[1.1,5.0];
  tubeG(G,[[0,-.1,0],[.1,1.2,0],[.35,2.5,0],[.7,3.8,0],[cr[0],cr[1],0]],[.3,.22,.18,.15,.12],tr,7);
  for(let n=0;n<8;n++){const a=n/8*6.283+v,dx=Math.cos(a),dz=Math.sin(a);ribG(G,[[cr[0],cr[1],0],[cr[0]+dx*.7,cr[1]+.5,dz*.7],[cr[0]+dx*1.5,cr[1]+.55,dz*1.5],[cr[0]+dx*2.2,cr[1]+.15,dz*2.2],[cr[0]+dx*2.7,cr[1]-.5,dz*2.7]],[.03,.3,.42,.28,.02],n%2?T[1]:shade(T[1],.82))}
  for(let k=0;k<3;k++)ellG(G,cr[0]+Math.cos(k*2.1)*.2,cr[1]-.25,Math.sin(k*2.1)*.2,.15,.15,.15,0x6a4a22,8,5)}),x,.16,z,v*1.6,1)}
function bushSc(PG,x,z,lf,s){putGB(PG,scu('bush'+lf,G=>{ellG(G,0,.5,0,.8,.5,.7,lf,10,6,.3,1);ellG(G,.55,.4,.25,.5,.4,.45,shade(lf,.82),9,5,.3,2);ellG(G,-.45,.42,-.25,.5,.42,.45,shade(lf,.9),9,5,.3,3);ellG(G,.1,.85,.1,.45,.3,.4,shade(lf,1.12),8,5,.3,4)}),x,.16,z,x*3,s||1)}
function hydrantSc(PG,x,z){putGB(PG,scu('hid',G=>{const R=0xd8322a,D=0xaa2a22;latheG(G,[[0,0],[.25,0],[.25,.07],[.18,.12],[.15,.22],[.15,.56],[.2,.6],[.16,.68],[.17,.74],[.11,.86],[0,.9]],R,12);
  tubeG(G,[[-.1,.5,0],[-.3,.5,0]],.09,D,8);tubeG(G,[[.1,.5,0],[.3,.5,0]],.09,D,8);tubeG(G,[[0,.5,-.1],[0,.5,-.26]],.1,0xc0c0c0,8);tubeG(G,[[0,.88,0],[0,.97,0]],.06,D,6)}),x,.16,z,x*5,1)}
function benchSc(PG,x,z,yaw){putGB(PG,scu('banco',G=>{const W=0x8a5a36,I=0x2f3640;for(let k=0;k<3;k++)R_(G,-.85,.43,-.22+k*.17,.85,.49,-.1+k*.17,W,.015);for(let k=0;k<2;k++)R_(G,-.85,.68+k*.17,.27,.85,.78+k*.17,.31,W,.015);
  for(const s of[-.75,.75]){tubeG(G,[[s,0,-.2],[s,.43,-.15]],.035,I,6);tubeG(G,[[s,0,.25],[s,.43,.25],[s,.95,.3]],.035,I,6);tubeG(G,[[s,.6,-.2],[s,.6,.05],[s,.46,.28]],.03,I,6)}}),x,.16,z,yaw,1)}
function binSc(PG,x,z){putGB(PG,scu('bin',G=>{latheG(G,[[0,0],[.2,0],[.27,.05],[.3,.85],[.34,.88],[.32,.95],[.12,1.0],[0,1.02]],0x3f6a50,12);tubeG(G,[[0,.2,0],[0,.8,0]],.0,0x3f6a50,3);
  for(const y of[.3,.7])latheG(G,[[.3,y],[.32,y],[.32,y+.03],[.3,y+.03]],0x2b4a38,12)}),x,.16,z,0,1)}
function balaSc(PG,x,z,h){putGB(PG,scu('bala',G=>{tubeG(G,[[-.75,.8,0],[.75,.8,0]],.8,0xd9b84a,12);for(const t of[-.45,0,.45])tubeG(G,[[t-.02,.8,0],[t+.02,.8,0]],.83,0xb8993a,12);ellG(G,0,.8,0,.12,.12,.12,0x8a6a2a,6,4)}),x,.16,z,x*3,1)}
function contSc(PG,x,z,w,d,h,col){const yw=Math.abs(x*7+z)%3>1?0:1.5708,L=Math.max(w,d)/2,W=Math.min(w,d)/2,c2=shade(col,.78);const g=scu('cont'+col+'_'+L+'_'+W+'_'+h,G=>{R_(G,-L,0,-W,L,h,W,col,.08);for(let k=-L+.35;k<L-.2;k+=.42)R_(G,k,.1,-W-.04,k+.14,h-.1,W+.04,c2,.02);R_(G,-L-.03,.1,-W*.9,-L+.02,h-.1,W*.9,shade(col,.6),.02);tubeG(G,[[L+.01,.2,-W*.5],[L+.01,h-.2,-W*.5]],.04,0x9a9fa6,5);tubeG(G,[[L+.01,.2,W*.5],[L+.01,h-.2,W*.5]],.04,0x9a9fa6,5)});putGB(PG,g,x,.16,z,(w>=d?0:1.5708),1)}
function rockSc(PG,x,z,s){putGB(PG,scu('rock',G=>{ellG(G,0,.4,0,.9,.5,.75,0x8d949c,9,6,.35,5);ellG(G,.5,.3,.2,.6,.35,.5,0x767d86,8,5,.35,6);ellG(G,-.4,.5,-.2,.5,.4,.45,0x9aa1a8,8,5,.35,7)}),x,.1,z,x*7,s)}
function sombrillaSc(PG,x,z,c){putGB(PG,scu('somb'+c,G=>{tubeG(G,[[0,0,0],[0,2.6,0]],.04,0xeeeeee,6);latheG(G,[[0,2.55],[.5,2.5],[1.1,2.3],[1.65,2.0],[1.7,1.95],[1.55,1.97],[1.1,2.22],[.5,2.42],[0,2.47]],c,16);ellG(G,0,2.62,0,.14,.1,.14,shade(c,.7),8,4)}),x,.16,z,0,1)}
function fuenteSc(PG,x,z,s){putGB(PG,scu('fuente',G=>{const S=0xcfd6de;latheG(G,[[0,0],[2.7,0],[2.78,.12],[2.68,.56],[2.42,.56],[2.36,.42],[0,.42]],S,24);latheG(G,[[2.3,.47],[0,.47]],0x6fd0f0,24);
  latheG(G,[[0,.42],[.34,.42],[.3,.55],[.2,.95],[.2,1.5],[.6,1.62],[1.25,1.92],[1.3,1.98],[1.1,1.9],[.95,1.84],[0,1.76]],S,16);latheG(G,[[.95,1.86],[0,1.86]],0x6fd0f0,16);tubeG(G,[[0,1.8,0],[0,2.5,0]],.05,0xe8f6ff,6);ellG(G,0,2.55,0,.2,.14,.2,0xe8f6ff,8,4)}),x,.16,z,0,s||1)}
function roadDetail(PG,r,cx,cz){const A=0x30333a,Y=0xe0b930,Wh=0xe8e8e2;
 fq(PG,cx+17.2,cz-22,cx+26.8,cz+22,.006,A);fq(PG,cx-22,cz+17.2,cx+22,cz+26.8,.006,A);
 for(const t of[17.2,26.25]){fq(PG,cx+t,cz-17.2,cx+t+.55,cz+17.2,.008,0x1f2126);fq(PG,cx-17.2,cz+t,cx+17.2,cz+t+.55,.008,0x1f2126)}
 fq(PG,cx+21.78,cz-17.2,cx+21.9,cz+17.2,.01,Y);fq(PG,cx+22.1,cz-17.2,cx+22.22,cz+17.2,.01,Y);fq(PG,cx-17.2,cz+21.78,cx+17.2,cz+21.9,.01,Y);fq(PG,cx-17.2,cz+22.1,cx+17.2,cz+22.22,.01,Y);
 for(const t of[17.95,25.95]){fq(PG,cx+t,cz-17.2,cx+t+.13,cz+17.2,.01,Wh);fq(PG,cx-17.2,cz+t,cx+17.2,cz+t+.13,.01,Wh)}
 for(const t of[20.2,23.8]){fq(PG,cx+t-.35,cz-17.2,cx+t+.35,cz+17.2,.007,0x2a2c32);fq(PG,cx-17.2,cz+t-.35,cx+17.2,cz+t+.35,.007,0x2a2c32)}
 for(let n=0;n<4;n++){const al=r()<.5,u=(r()-.5)*30,v=17.8+r()*8.4,w=.8+r()*1.8,h=.6+r()*1.4,c=r()<.5?0x3a3d44:0x25272c;if(al)fq(PG,cx+v,cz+u,cx+v+h,cz+u+w,.0075,c);else fq(PG,cx+u,cz+v,cx+u+w,cz+v+h,.0075,c)}
 for(let n=0;n<6;n++){const al=r()<.5,u=(r()-.5)*30,v=18.5+r()*7,a=r()*3.14,l=1.2+r()*2.4;if(al)fqr(PG,cx+v,cz+u,l,.05,a,.0085,0x15171a);else fqr(PG,cx+u,cz+v,l,.05,a,.0085,0x15171a)}
 for(const s of[-9,9])for(const q of[18.5,25.5]){fq(PG,cx+q-.2,cz+s-.4,cx+q+.2,cz+s+.4,.0095,0x121417);for(let k=-1;k<=1;k++)fq(PG,cx+q-.2,cz+s+k*.22-.02,cx+q+.2,cz+s+k*.22+.02,.0105,0x3a3d44);
  fq(PG,cx+s-.4,cz+q-.2,cx+s+.4,cz+q+.2,.0095,0x121417);for(let k=-1;k<=1;k++)fq(PG,cx+s+k*.22-.02,cz+q-.2,cx+s+k*.22+.02,cz+q+.2,.0105,0x3a3d44)}
 for(let t=-16;t<=16;t+=2){for(const s of[-1,1]){fq(PG,cx+t,cz+s*14.6-.03,cx+t+.07,cz+s*17+.0,.1605,0x9aa4b0);fq(PG,cx+s*14.6,cz+t,cx+s*17,cz+t+.07,.1605,0x9aa4b0)}}
 // Pasos de peatones en el cruce que comunica este sector con los vecinos.
 for(let n=0;n<7;n++){
  const a=18.8+n*.94;
  fq(PG,cx+a,cz+16.3,cx+a+.47,cz+17.75,.014,0xbcb8ae);
  fq(PG,cx+16.3,cz+a,cx+17.75,cz+a+.47,.014,0xbcb8ae);
 }
 for(const s of[-1,1]){fq(PG,cx-17,cz+s*14.6-.03,cx+17,cz+s*14.6+.03,.1605,0x9aa4b0);fq(PG,cx+s*14.6-.03,cz-17,cx+s*14.6+.03,cz+17,.1605,0x9aa4b0)}}
/* ---- detalles de fachada y azotea (piezas modeladas) ---- */
function tanqueSc(PG,x,y,z){putGB(PG,scu('tanque',G=>{for(const[sx,sz]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])tubeG(G,[[sx,0,sz],[sx*.85,1.2,sz*.85]],.05,0x4a4f58,5);
 latheG(G,[[0,1.2],[.95,1.2],[1,1.3],[1,2.5],[.95,2.62],[.6,2.9],[0,3]],0x9a7a52,14);for(const t of[1.6,2.1])latheG(G,[[1,t],[1.04,t],[1.04,t+.07],[1,t+.07]],0x3a3f48,14);tubeG(G,[[.4,2.9,.1],[.4,3.3,.1]],.04,0x4a4f58,5)}),x,y,z,0,1)}
function antenaSc(PG,x,y,z){putGB(PG,scu('antena',G=>{tubeG(G,[[0,0,0],[0,4.2,0]],.05,0x777c84,6);for(const t of[2.6,3.3])tubeG(G,[[-.6+(t-2.6)*.3,t,0],[.6-(t-2.6)*.3,t,0]],.022,0x9aa0a8,5);ellG(G,0,3.9,0,.34,.07,.34,0xe8e8e8,10,3);ellG(G,0,4.25,0,.08,.08,.08,0xff3a3a,6,4)}),x,y,z,x,1)}
function acSc(PG,x,y,z,yaw){putGB(PG,scu('ac',G=>{R_(G,-.45,-.28,-.1,.45,.28,.3,0xd8dce0,.05);ellG(G,0,0,.31,.22,.22,.02,0x2a2d33,10,3);for(const k of[-1,0,1])R_(G,-.4,k*.08-.01,.3,.4,k*.08+.01,.32,0x9aa0a8,.005);R_(G,-.45,-.34,.0,.45,-.28,.2,0x6a7078,.02)}),x,y,z,yaw,1)}
function toldoSc(PG,x,y,z,yaw,w){const n=Math.max(4,Math.round(w/.5)),sw=w/n;putGB(PG,scu('toldo'+w.toFixed(1),G=>{for(let k=0;k<n;k++)ribG(G,[[-w/2+sw*(k+.5),.35,0],[-w/2+sw*(k+.5),.0,1.3]],[sw/2,sw/2],k%2?0xf2f0e6:0xd8402f);R_(G,-w/2,-.28,1.28,w/2,.02,1.34,0xd8402f,.01);tubeG(G,[[-w/2+.05,.35,0],[-w/2+.05,-.3,1.3]],.02,0x3a3f48,4);tubeG(G,[[w/2-.05,.35,0],[w/2-.05,-.3,1.3]],.02,0x3a3f48,4)}),x,y,z,yaw,1)}
function puertaSc(PG,x,y,z,yaw){putGB(PG,scu('puerta',G=>{R_(G,-.7,0,-.02,.7,2.4,.12,0x3a3f48,.04);R_(G,-.55,.08,.1,.55,2.3,.16,0x6a4a2a,.03);ellG(G,.38,1.1,.19,.04,.04,.04,0xe0c060,6,4);R_(G,-.8,2.4,-.02,.8,2.5,.2,0x2a2d33,.02);R_(G,-.9,-.02,0,.9,.06,.5,0xa8afb8,.02)}),x,y,z,yaw,1)}
function bldExtras(PG,x,z,w,d,h,col){const hs=hstr(x.toFixed(1)+','+z.toFixed(1)),fl=Math.round(h/3.4);if(w<6||d<6)return;
 const face=hs%4,ya=[0,Math.PI,Math.PI/2,-Math.PI/2][face],hw=(face<2?d:w)/2,ox=face===2?hw:face===3?-hw:0,oz=face===0?hw:face===1?-hw:0,wl=(face<2?w:d);
 if(fl>=2){puertaSc(PG,x+ox,.16,z+oz,ya);toldoSc(PG,x+ox,3.05,z+oz,ya,Math.min(3.6,wl*.4))}
 const f2=(face+1+(hs>>3)%3)%4,ya2=[0,Math.PI,Math.PI/2,-Math.PI/2][f2],hw2=(f2<2?d:w)/2,ex=f2===2?hw2:f2===3?-hw2:0,ez=f2===0?hw2:f2===1?-hw2:0,wl2=(f2<2?w:d),px=f2<2?1:0;
 if(fl>=3){const n=1+(hs>>5)%2;for(let k=0;k<n;k++){const y=3.4*(1+(k+(hs>>6))%Math.max(1,fl-1))+1.2,t=((k+.5)/n-.5)*wl2*.7;acSc(PG,x+ex+(px?t:.0)+(f2===2?.1:f2===3?-.1:0),y,z+ez+(px?0:t)+(f2===0?.1:f2===1?-.1:0),ya2)}}
 const ry=h+.45;if(w>=8&&d>=8){const q=hs%5;if(q===0)tanqueSc(PG,x+(hs%7-3)*.4,ry,z+(hs%5-2)*.4);else if(q===1)antenaSc(PG,x+w*.2,ry,z-d*.15)}}

/* ---- barrios ---- */
const BAR=[
 {n:'DISTRITO INDUSTRIAL',h:.55,park:.04,c:[0x8793a1,0xb08a3a,0x6e7780,0xc9d3dc,0xa65e2e,0x5d6b78]},
 {n:'BARRIO RESIDENCIAL',h:.5,park:.3,c:[0xf4d6c8,0xd8e8c8,0xf6e8b0,0xcfe0f4,0xf0c0cc,0xe8d0a8]},
 {n:'CASCO HISTÓRICO',h:.7,park:.24,c:[0xd9b48a,0xc9a27a,0xe8d4a8,0xb5654a,0xe6c9a0,0xa8805a]},
 {n:'ZONA COMERCIAL',h:1,park:.1,c:null},
 {n:'DISTRITO FINANCIERO',h:1.3,park:.06,c:[0x74c0ee,0x5aa0d8,0x8fb4cc,0xdfe5ea,0x4f6f8f,0x9bc7e0]}];
function barrio(i,j){const d=Math.hypot(i,j),v=vnz(i*.2+3.3,j*.2+11.7);let k=v<.22?0:v<.42?1:v<.62?2:v<.82?3:4;if(d<=2.3&&k<2)k=2+((Math.abs(i)+Math.abs(j))&1?2:1);return BAR[k]}
function barrioProps(PG,bx,r,cx,cz,B){const T=[0x8a5a36,0x4ab04a,0x6cc04a],k=BAR.indexOf(B);
 for(let n=0;n<4;n++){const side=r()<.5,off=(r()<.5?-1:1)*(15.2+r()*1.2),t=(r()-.5)*29,x=side?cx+off:cx+t,z=side?cz+t:cz+off,q=r();
  if(k===0&&n<3){if(pOK(x,z,2.8,'cont')){contSc(PG,x,z,3,1.25,2.6,[0xc0392b,0x2c6fb3,0xd4a017,0x4a8f4a][(q*4)|0]);bx.push({x0:x-1.5,x1:x+1.5,z0:z-.65,z1:z+.65,h:2.7})}}
  else if(k===1){if(q<.5){if(pOK(x,z,5,'p7')){treeSc(PG,x,z,.8+q,T);bx.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4,h:5})}}else if(pOK(x,z,1,'p0'))bushSc(PG,x,z,T[1],1)}
  else if(k===2){if(q<.4){if(pOK(x,z,1,'p3'))benchSc(PG,x,z,Math.PI+(Math.abs(x-cx)>Math.abs(z-cz)?(x>cx?Math.PI/2:-Math.PI/2):(z>cz?0:Math.PI)))}else if(q<.7){if(pOK(x,z,5,'p7')){treeSc(PG,x,z,1,T);bx.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4,h:5})}}else if(pOK(x,z,1,'p4'))binSc(PG,x,z)}
  else if(k===3&&n<2){if(pOK(x,z,2,'p5'))sombrillaSc(PG,x,z,[0xe0412f,0xf5d23a,0x2f7de0,0xf06aa8][(q*4)|0])}
  else if(k===4&&n<2){if(pOK(x,z,1,'p4'))binSc(PG,x,z)}}}
