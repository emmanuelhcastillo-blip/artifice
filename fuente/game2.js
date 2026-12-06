/* ===== ARTÍFICE · parte 2: mundo, combate, jugador, creación ===== */
const BLK=44,LOT=32,RAD=matchMedia('(pointer:coarse)').matches?2:3;let HALF=6,LIM=HALF*BLK+30;
const chunks=new Map(),dyn=[];let PK=[],CKEY='',pkn=0,PKR=[];const DEADP=new Set();
const pb=(G,x,y,z,w,h,d,c)=>box(G,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,c,{lo:1});
const pr=(G,x,y,z,w,h,d,c,r)=>rbox(G,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,c,{lo:.88,r,seg:1});
const BCOL=[0xe0563c,0xf1e6d2,0xdfe5ea,0x74c0ee,0x8793a1,0xf0b84a,0xc9d3dc,0xd96a4a,0xe0563c];
function bld(WG,PG,x,z,w,d,h,col){box(WG,x-w/2,0,z-d/2,x+w/2,h,z+d/2,col,{wall:1,top:false,lo:.68});rbox(PG,x-w/2-.25,h,z-d/2-.25,x+w/2+.25,h+.45,z+d/2+.25,shade(col,.68),{lo:1,r:.2,seg:1})
 const hs=hstr(x.toFixed(1)+','+z.toFixed(1)),r1=(hs%97)/97,sc=shade(col,.8),dk=shade(col,.62);
 rbox(PG,x-w/2-.4,h-.95,z-d/2-.4,x+w/2+.4,h-.35,z+d/2+.4,sc,{lo:.9,r:.18,seg:1});
 for(const sx of[-1,1])for(const sz of[-1,1]){const cx=x+sx*w/2,cz=z+sz*d/2;rbox(PG,cx-.55,0,cz-.55,cx+.55,h,cz+.55,sc,{lo:.88,r:.2,seg:1})}
 if(h>8){const by=1+Math.min(3.4,h*.12);rbox(PG,x-w/2-.3,by,z-d/2-.3,x+w/2+.3,by+.3,z+d/2+.3,sc,{lo:.9,r:.1,seg:1})}
 const ry=h+.45;
 if(r1<.3&&w>6){rbox(PG,x-1.3,ry+1.4,z-1.3,x+1.3,ry+3.4,z+1.3,0x9a7a52,{lo:.9,r:1,seg:3});for(const q of[[-1,-1],[1,-1],[-1,1],[1,1]])pb(PG,x+q[0]*.9,ry,z+q[1]*.9,.2,1.5,.2,0x555a63);rbox(PG,x-1.1,ry+3.4,z-1.1,x+1.1,ry+3.9,z+1.1,0x6a523a,{lo:.9,r:.4,seg:1})}
 else if(r1<.62){for(let n=0;n<3;n++){const ax=x+((n+.5)/3-.5)*w*.6,az=z+(n%2-.5)*d*.4;rbox(PG,ax-.8,ry,az-.7,ax+.8,ry+1.1,az+.7,0xc9ced4,{lo:.9,r:.25,seg:1});rbox(PG,ax-.5,ry+1.1,az-.45,ax+.5,ry+1.4,az+.45,0x6a7078,{lo:.9,r:.12,seg:1})}}
 else if(r1<.85){pb(PG,x,ry,z,.18,5+r1*4,.18,0x777c84);pb(PG,x-.9,ry+4,z,1.8,.12,.12,0x777c84);pb(PG,x,ry+5+r1*4,z,.4,.4,.4,0xff3a3a)}
 else{rbox(PG,x-w*.3,ry,z-d*.3,x+w*.3,ry+1.6,z+d*.3,sc,{lo:.9,r:.3,seg:1});rbox(PG,x-w*.22,ry+1.6,z-d*.22,x+w*.22,ry+2.4,z+d*.22,dk,{lo:.9,r:.3,seg:1})}}
function tree(PG,bx,x,z,s){if(!pOK(x,z,4.6*s,'tree'))return;treeSc(PG,x,z,s,WORLD.tc);bx.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4,h:4})}
function palm(PG,bx,x,z){if(!pOK(x,z,5.6,'palm'))return;palmSc(PG,x,z,WORLD.tc);bx.push({x0:x-.3,x1:x+.3,z0:z-.3,z1:z+.3,h:5})}
function parked(PG,bx,x,z,alongZ,col){PK.push({x,z,yaw:(alongZ?0:1.5708)+(Math.round(x+z)&1?Math.PI:0),k:Math.round(x)+','+Math.round(z)})}
function genChunk(i,j,sync){PK=[];CKEY=i+','+j;pkn=0;PKR=[];const r=mul32(hstr(i+','+j)+11),cx=i*BLK,cz=j*BLK,WG=new GB(),PG=new GB(),boxes=[];
 const edge=Math.max(Math.abs(i),Math.abs(j))>=HALF,d0=clamp(Math.hypot(i,j)/HALF,0,1.2),BR=G.world>0?null:barrio(i,j),hf=(G.open?bhf(i,j):lerp(1.6,.7,Math.min(d0,1)))*(BR?BR.h:1);
 pb(PG,cx,0,cz,LOT+2,.16,LOT+2,edge?0xe9d9a8:0xc3ced9);

 if(edge){for(let n=0;n<4;n++)palm(PG,boxes,cx+(r()-.5)*26,cz+(r()-.5)*26);for(let n=0;n<3;n++){const x=cx+(r()-.5)*24,z=cz+(r()-.5)*24,c=[0xe0412f,0xf5d23a,0x2f7de0,0xf06aa8][(r()*4)|0];sombrillaSc(PG,x,z,c)}}
 else if(r()<(BR?BR.park:.17)){pb(PG,cx,.16,cz,LOT-2,.08,LOT-2,0x6cc04a);for(let n=0;n<9;n++)tree(PG,boxes,cx+(r()-.5)*26,cz+(r()-.5)*26,.8+r()*.6);fuenteSc(PG,cx,cz)}
 else{let bi=0;const dd=DEAD.get(i+','+j),BC2=WORLD.bcol||(BR&&BR.c)||BCOL;const mk=(x,z,w,d,fl)=>{w=Math.max(1,Math.round(w/3.2))*3.2;d=Math.max(1,Math.round(d/3.2))*3.2;fl=Math.max(2,Math.round(fl));let h=fl*3.4;const col=BC2[(r()*BC2.length)|0],rx=r(),rz=r(),k=bi++;
   if(WORLD.shape==='spire'){w=Math.max(3.2,w*.7);d=Math.max(3.2,d*.7);h*=1.35}
   if(dd&&dd.has(k)){rubble(PG,r,x,z,w,d,col);return}
   const hO=h,_k0=i+','+j+','+k,_mh0=150+w*d*hO*.05,_hp0=HPM.has(_k0)?HPM.get(_k0):_mh0;if(_hp0<_mh0*.84)h=bldDmg(WG,PG,x,z,w,d,h,col,1-_hp0/_mh0,_k0);else bld(WG,PG,x,z,w,d,h,col);if(WORLD.shape==='step'&&_hp0>=_mh0*.84){bld(WG,PG,x,z,w*.7,d*.7,h*1.3,shade(col,.92));bld(WG,PG,x,z,w*.42,d*.42,h*1.55,shade(col,.84))}
   const key=i+','+j+','+k,vol=w*d*hO,mhp=150+vol*.05,hp=HPM.has(key)?HPM.get(key):mhp;
   boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:h+.45,bk:k,key,hp,mhp,cx:x,cz:z,w,d,col});
   pb(PG,x+(rx-.5)*w*.5,h+.45,z+(rz-.5)*d*.5,1.6,1,1.6,0x9aa5b1);if(fl>9)pb(PG,x,h+.45,z,.25,4,.25,0xdd3b3b)};
  const L=r();if(L<.4)mk(cx+(r()-.5)*3,cz+(r()-.5)*3,16+r()*10,16+r()*10,(3+r()*8)*hf);
  else if(L<.78){for(const sx of[-1,1])for(const sz of[-1,1])if(r()<.88)mk(cx+sx*8.2,cz+sz*8.2,9.6+r()*3.2,9.6+r()*3.2,(2+r()*7)*hf)}
  else{mk(cx-8,cz,12.8,26,(2+r()*8)*hf);mk(cx+8.5,cz,9.6,22,(2+r()*6)*hf)}}
 const carC=[0xe0412f,0x2f7de0,0xf5d23a,0xf2f4f7,0x3fb04a,0x22262e];
 for(let n=0;n<2;n++){if(r()<.55)parked(PG,boxes,cx+(r()<.5?19.6:24.4),cz+(r()-.5)*28,true,carC[(r()*6)|0]);if(r()<.55)parked(PG,boxes,cx+(r()-.5)*28,cz+(r()<.5?19.6:24.4),false,carC[(r()*6)|0])}
 for(const[x,z]of[[16.6,16.6],[-16.6,16.6]]){if(!pOK(cx+x,cz+z,5.4,'lamp'))continue;lampPost(PG,cx+x,cz+z,x>0?0:Math.PI)}
 if(!edge&&(G.world===0||!G.world))for(const[x,z]of[[16.4,-16.4],[-16.4,-16.4]]){if(!pOK(cx+x,cz+z,4.6,'sema'))continue;semaforo(PG,cx+x,cz+z,x>0?0:Math.PI)}
 decor(PG,boxes,r,cx,cz);if(BR&&!edge)try{barrioProps(PG,boxes,r,cx,cz,BR)}catch(e){LOGE(e)}const c={i,j,boxes,park:PK,props:PKR,walls:WG.mesh(),plain:PG.mesh(),t:sync?1:0,delay:sync?0:rnd()*.25};return c}
function disposeChunk(c){c.walls&&c.walls.dispose();c.plain&&c.plain.dispose()}
function streamChunks(sync){const ci=clamp(Math.round(P.x/BLK),-HALF,HALF),cj=clamp(Math.round(P.z/BLK),-HALF,HALF),need=[];
 for(let a=-RAD;a<=RAD;a++)for(let b=-RAD;b<=RAD;b++){const i=ci+a,j=cj+b;if(Math.abs(i)>HALF||Math.abs(j)>HALF)continue;if(!chunks.has(i+','+j))need.push([a*a+b*b,i,j])}
 need.sort((p,q)=>p[0]-q[0]);let n=sync?99:1;for(const[,i,j]of need){if(n--<=0)break;chunks.set(i+','+j,genChunk(i,j,sync))}
 for(const[k,c]of chunks)if(Math.abs(c.i-ci)>RAD+1||Math.abs(c.j-cj)>RAD+1){disposeChunk(c);chunks.delete(k)}}
/* suelo, arena y mar */
let groundM=(()=>{const G=new GB(),s=HALF*BLK+22,c=rgb(0x484a50);G.q([[-s,0,s],[s,0,s],[s,0,-s],[-s,0,-s]],[0,1,0],[c,c,c,c],null);return G.mesh()})();
let sandM=(()=>{const G=new GB(),s=LIM+40,c=rgb(0xe9d9a8);G.q([[-s,-.06,s],[s,-.06,s],[s,-.06,-s],[-s,-.06,-s]],[0,1,0],[c,c,c,c],null);return G.mesh()})();
const seaM=(()=>{const G=new GB(),s=3000,c=rgb(0x2f9fd6);G.q([[-s,-.7,s],[s,-.7,s],[s,-.7,-s],[-s,-.7,-s]],[0,1,0],[c,c,c,c],null);return G.mesh()})();
/* colisión */
function pushBoxes(o,r,y,bs){let hit=false;for(const b of bs){if(y>b.h-.02)continue;const qx=clamp(o.x,b.x0,b.x1),qz=clamp(o.z,b.z0,b.z1),dx=o.x-qx,dz=o.z-qz,d2=dx*dx+dz*dz;
 if(d2<r*r){hit=true;if(d2>1e-8){const d=Math.sqrt(d2),k=(r-d)/d;o.x+=dx*k;o.z+=dz*k}else{const l=o.x-b.x0,rr=b.x1-o.x,t=o.z-b.z0,bt=b.z1-o.z,m=Math.min(l,rr,t,bt);if(m===l)o.x=b.x0-r;else if(m===rr)o.x=b.x1+r;else if(m===t)o.z=b.z0-r;else o.z=b.z1+r}}}return hit}
function pushOut(o,r,y,permitePortal=true){let hit=false;if(permitePortal&&PORT[0]&&PORT[1]&&portalOpen(o.x,(o.y||0)+.9,o.z))return false;const ci=Math.round(o.x/BLK),cj=Math.round(o.z/BLK);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=chunks.get((ci+a)+','+(cj+b));if(c)hit=pushBoxes(o,r,y,c.boxes)||hit}
 hit=pushBoxes(o,r,y,dyn)||hit;o.x=clamp(o.x,-LIM,LIM);o.z=clamp(o.z,-LIM,LIM);return hit}
function solidAt(x,y,z){if(y<terrenoY(x,z))return true;const ci=Math.round(x/BLK),cj=Math.round(z/BLK);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=chunks.get((ci+a)+','+(cj+b));if(c)for(const q of c.boxes)if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&y<q.h)return true}
 for(const q of dyn)if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&y<q.h)return true;return false}
function rayBox(ox,oy,oz,ix,iy,iz,b){let a=(b.x0-ox)*ix,c=(b.x1-ox)*ix,t0=Math.min(a,c),t1=Math.max(a,c);a=((b.base||0)-oy)*iy;c=(b.h-oy)*iy;t0=Math.max(t0,Math.min(a,c));t1=Math.min(t1,Math.max(a,c));a=(b.z0-oz)*iz;c=(b.z1-oz)*iz;t0=Math.max(t0,Math.min(a,c));t1=Math.min(t1,Math.max(a,c));return t1>=Math.max(t0,0)?Math.max(t0,0):-1}
const invRayo=v=>1/(Math.abs(v)<1e-9?1e-9:v);
function rayWorld(ox,oy,oz,dx,dy,dz,max){let best=max;if(dy<-1e-6){const t=-oy/dy;if(t>0&&t<best)best=t}
 const ix=invRayo(dx),iy=invRayo(dy),iz=invRayo(dz);
 const test=bs=>{for(const b of bs){const t=rayBox(ox,oy,oz,ix,iy,iz,b);if(t>=0&&t<best)best=t}};
 for(const c of chunks.values())test(c.boxes);test(dyn);return best}
function raySphere(ox,oy,oz,dx,dy,dz,cx,cy,cz,r){const vx=cx-ox,vy=cy-oy,vz=cz-oz,b=vx*dx+vy*dy+vz*dz;if(b<0)return-1;const h=vx*vx+vy*vy+vz*vz-b*b;return h>r*r?-1:b-Math.sqrt(r*r-h)}

const volumenesImpacto=new WeakMap();
function rayCriatura(e,ox,oy,oz,dx,dy,dz,alcance){
 const it=e.it,ex=it.ext,escala=e.sc||1,c=Math.cos(e.yaw),s=Math.sin(e.yaw);
 const x=ox-e.x,z=oz-e.z;
 const lx=(x*c-z*s)/escala,ly=(oy-e.y)/escala,lz=(x*s+z*c)/escala;
 const ix=invRayo((dx*c-dz*s)/escala),iy=invRayo(dy/escala),iz=invRayo((dx*s+dz*c)/escala);
 const borde=rayBox(lx,ly,lz,ix,iy,iz,{x0:ex.x0-.08,x1:ex.x1+.08,z0:ex.z0-.08,z1:ex.z1+.08,base:ex.y0-.04,h:ex.y1+.04});
 if(borde<0||borde>=alcance)return -1;
 let volumenes=volumenesImpacto.get(it);
 if(!volumenes){
  const roles=new Set(it.parts.map(p=>p.role));
  const humano=roles.has('armL')&&roles.has('armR')&&!roles.has('tail')&&!roles.has('wingL')&&ex.h>ex.d*1.2;
  if(humano){
   const zonas=[
    {partes:['legL','legR','footL','footR'],abajo:0,arriba:.49,margen:.055},
    {partes:['body','torso'],abajo:.44,arriba:.84,margen:.08},
    {partes:['head'],abajo:.8,arriba:1,margen:.04},
   ];
   volumenes=zonas.map(z=>{
    const partes=it.parts.filter(p=>z.partes.includes(p.role)&&p.boxes.length);
    const a=partes.length?extents(partes):ex,m=z.margen*it.size;
    return{x0:a.x0-m,x1:a.x1+m,z0:a.z0-m,z1:a.z1+m,base:ex.y0+ex.h*z.abajo,h:ex.y0+ex.h*z.arriba};
   });
  }else{
   volumenes=it.parts.filter(p=>p.boxes.length&&!FACE.has(p.role)).map(p=>{
    const a=extents([p]);return{x0:a.x0-.05,x1:a.x1+.05,z0:a.z0-.05,z1:a.z1+.05,base:a.y0-.035,h:a.y1+.035};
   });
  }
  volumenesImpacto.set(it,volumenes);
 }
 let ultimo=alcance;
 for(const v of volumenes){const t=rayBox(lx,ly,lz,ix,iy,iz,v);if(t>=0&&t<ultimo)ultimo=t}
 return ultimo<alcance?ultimo:-1;
}

/* ---- partículas ---- */
const pa=[];for(let i=0;i<NP;i++)pa.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,l:0,L:1,s:0,g:14,c:[1,1,1]});let pidx=0,pcount=0;
function emit(x,y,z,vx,vy,vz,life,size,color,g=14){const p=pa[pidx=(pidx+1)%NP];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.l=p.L=life;p.s=size;p.g=g;p.c=rgb(color)}
function burst(x,y,z,n,spd,life,size,cols,g){for(let k=0;k<n;k++){const a=rnd()*6.283,u=rnd()*2-1,s=Math.sqrt(1-u*u),v=spd*(.3+rnd());emit(x,y,z,Math.cos(a)*s*v,u*v*.9+spd*.3,Math.sin(a)*s*v,life*(.6+rnd()*.6),size*(.5+rnd()),cols[(rnd()*cols.length)|0],g)}}
function updParticles(dt){let n=0;for(let i=0;i<NP;i++){const p=pa[i];if(p.l<=0)continue;p.l-=dt;if(p.l<=0)continue;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.1&&p.g>0){p.y=.1;p.vy*=-.35;p.vx*=.7;p.vz*=.7}
 const o=n*7,s=p.s*Math.min(1,p.l/p.L*2);pbuf[o]=p.x;pbuf[o+1]=p.y;pbuf[o+2]=p.z;pbuf[o+3]=s;pbuf[o+4]=p.c[0];pbuf[o+5]=p.c[1];pbuf[o+6]=p.c[2];n++}pcount=n}

/* ---- sonido (sintetizado) ---- */
let AC=null,NB=null;function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();{const rd=AC.destination,mg=AC.createGain();mg.gain.value=GFX.vol;mg.connect(rd);window.MG=mg;Object.defineProperty(AC,'destination',{get:()=>mg})}NB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){LOGE(e)}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f0,f1,d,type='square',v=.04){const a=AC;if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}
function noise(d,v=.06,f=2500){const a=AC;if(!a||!NB)return;const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;s.buffer=NB;fl.type='lowpass';fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl).connect(g).connect(a.destination);s.start(t);s.stop(t+d)}
const SFX={shoot:()=>{noise(.07,.06,3200);tone(200,60,.07,'sawtooth',.03)},boom:()=>{noise(.5,.16,700);tone(90,30,.4,'sine',.1)},hit:()=>tone(900,500,.04,'square',.025),hurt:()=>{noise(.15,.1,600);tone(160,70,.15,'sawtooth',.05)},
 swing:()=>noise(.1,.05,1500),build:p=>tone(300+p*500,320+p*520,.05,'triangle',.02),ready:()=>{tone(520,520,.1,'square',.04);setTimeout(()=>tone(780,780,.1,'square',.04),90);setTimeout(()=>tone(1040,1040,.18,'square',.04),180)},click:()=>tone(500,500,.04,'square',.02),kill:()=>tone(400,120,.12,'square',.03),fire:()=>noise(.05,.03,1800)};
const sfx=(n,p)=>{if(AC)try{SFX[n]&&SFX[n](p)}catch(e){LOGE(e)}};
const sfxp=sfx;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ===== estado del juego ===== */
const G={state:'menu',mode:'surv',paused:false,time:0,score:0,kills:0,wave:0,toSpawn:0,spawnT:0,nextWave:2,energy:100,shake:0,hurtT:0,hitT:0};
const P={x:22,y:0,z:22,vx:0,vz:0,vy:0,yaw:0,pitch:0,r:.45,hp:100,veh:null,bob:0,ground:true};
const GFX={q:'auto',pr:0,sh:true,shr:0,det:1,auto:true,br:1,vol:.85,mus:1,fps:false};try{Object.assign(GFX,JSON.parse(localStorage.getItem('art_gfx')||'{}'))}catch(e){LOGE(e)}
const slots=[null,null,null,null,null,null];let sel=0,fusing=-1,creating=null,typing=false,listening=false;
const ents=[],projs=[],tracers=[],structs=[],vehs=[];
const keys={},tm={x:0,y:0};let firing=false,clicked=false,fireCd=0,vmKick=0,vmSwing=0,flashT=0,vmCache=null;
const isTouch='ontouchstart' in window&&matchMedia('(pointer:coarse)').matches;
const fwdV=()=>{const cp=Math.cos(cam.pitch);return[-Math.sin(cam.yaw)*cp,Math.sin(cam.pitch),-Math.cos(cam.yaw)*cp]};

/* ---- HUD ---- */
const el={hp:$('#hpf'),hpt:$('#hpt'),en:$('#enf'),ent:$('#ent'),sc:$('#sc'),wv:$('#wv'),stat:$('#stat'),toast:$('#toast'),slots:[...document.querySelectorAll('.slot')],red:$('#red'),hm:$('#hm')};
let toastT=0;function toast(m,ms=2600){el.toast.textContent=m;el.toast.classList.add('on');toastT=ms/1000}
function stat(a,b){el.stat.innerHTML=a?`<div class="l1">${a}</div>${b?`<div class="l2">${b}</div>`:''}`:''}
const KL={creature:'CRIATURA',weapon:'ARMA',vehicle:'VEHÍCULO',struct:'ESTRUCTURA',consumable:'ÍTEM',thing:'OBJETO'};
function slotUI(){slots.forEach((it,i)=>{const e=el.slots[i];e.classList.toggle('sel',i===sel);e.classList.toggle('fus',fusing===i);e.classList.toggle('empty',!it);
 e.querySelector('span').textContent=it?it.name:'VACÍO';e.querySelector('small').textContent=it?(it.kind==='weapon'&&it.gun&&it.gun.proj!=='melee'?(it.gun.ammoMax>=900?'∞ ENERGÍA':`${it.ammo} / ${it.gun.ammoMax}`):KL[it.kind]+(it.fused?' · FUSIÓN':'')):''})}
function refreshVM(){vmCache=slots[sel];if(vmCache)ensureMeshes(vmCache)}
function selectSlot(i){if(fusing>=0){if(i!==fusing&&slots[i]){startFusion(fusing,i)}else{fusing=-1;toast('Fusión cancelada')}slotUI();return}sel=i;refreshVM();slotUI();sfx('click')}
function giveItem(it){let i=slots.findIndex(s=>!s);if(i<0){i=sel;toast('Slots llenos: reemplazaste '+slots[i].name)}slots[i]=it;sel=i;refreshVM();slotUI()}

/* ===== entidades ===== */
const newPR=it=>it.parts.map(()=>({rx:0,rz:0,ry:0,sx:1,sy:1,sz:1}));
function spawnEnt(it,team,x,z,hpMul=1){ensureMeshes(it);const st=it.st,fly=it.traits.includes('volador')?Math.max(st.fly,2.4):st.fly;
 const e={it,team,x,y:fly||0,z,yaw:rnd()*6.28,hp:Math.max(5,st.hp)*hpMul,max:Math.max(5,st.hp)*hpMul,spd:st.spd||3,dmg:st.dmg||5,gun:it.gun,fly,r:it.r,h:it.ext.h,t:rnd()*6,cd:1+rnd(),burn:0,slow:0,pois:0,flash:0,avoid:0,side:rnd()<.5?1:-1,pop:team==='ally'?.01:1,pr:newPR(it),tr:it.traits,mv:0,spin:0,hov:rnd()*6};
 if(team==='ally'&&CAT[it.id]==='persona'){e.name=uniqueName();e.job=it.name;e.line=ALLYL[(rnd()*ALLYL.length)|0]}
 if(it.god)e.god=1;ents.push(e);return e}
const elemOf=tr=>tr.filter(t=>ELEM.includes(t));
let depth=0;
function dmgEnt(e,d,fx,src){if(e.hp<=0||e.dead)return;if(e.god)return;e.hp-=d;e.flash=.09;e.hurtT=.4;if(src==='player'&&e.team==='enemy')e.desenganchado=false;
 if(e.team==='civil'){
  asustarCivil(e,P.x,P.z,7);
  if(src==='player'&&!e.animal){denunciarAgresion(e);for(const testigo of ents)if(testigo!==e&&testigo.team==='civil'&&!testigo.net&&d2(e,testigo)<9)asustarCivil(testigo,P.x,P.z,3)}
 }fx=fx||[];
 if(fx.includes('shrink')||fx.includes('launch')||fx.includes('desint'))fxEnt(e,fx);if(fx.includes('fuego'))e.burn=3.5;if(fx.includes('hielo'))e.slow=3;if(fx.includes('veneno'))e.pois=4;if(fx.includes('fuego')||fx.includes('veneno'))e.ultimoEstado=src;
 if(depth<2){depth++;
  if(fx.includes('rayo')){let n=0;for(const o of ents)if(o!==e&&o.team===e.team&&n<2&&Math.hypot(o.x-e.x,o.z-e.z)<9){n++;dmgEnt(o,d*.5,[],src);tracers.push({a:[e.x,e.y+e.h*.6,e.z],b:[o.x,o.y+o.h*.6,o.z],t:.12,c:ELCOL.rayo,w:.06})}}
  if(fx.includes('explosivo'))explode(e.x,e.y+e.h*.5,e.z,3.2,d*.7,src==='enemy'?'enemy':'player',true);
  depth--}
 if(e.hp<=0)killEnt(e,src)}
function killEnt(e,src){if(e.police&&src==='player')heatAdd(1.6);const i=ents.indexOf(e);if(i<0)return;ents.splice(i,1);e.dead=true;const c=e.it.parts[0].boxes[0][6],cx=[c,shade(c,.8),shade(c,1.2)];if(e.team!=='civil')spawnDebris(e.x,e.y+e.r,e.z,e.r*2,e.r*2,e.r*2,c,7,6);
 burst(e.x,e.y+e.h*.5,e.z,14,5,.9,.28*Math.max(.6,e.h/1.5),cx,16);sfx('kill');
 if(e.team==='civil'&&src==='player'&&!e.animal){G.rep=(G.rep||0)-8;heatAdd(1.2);toast('Hiciste daño a un civil · reputación '+G.rep,2500)}
 if(e.team==='enemy'&&!e.ev){G.kills++;G.score+=10+(e.max>200?90:0);G.energy=Math.min(100,G.energy+6)}
 if(e.tr.includes('explosivo'))explode(e.x,e.y+e.h*.5,e.z,4,e.dmg*2,e.team==='enemy'?'enemy':'player',true)}
function hurtP(d){if(G.mode==='train'||G.state!=='play'||G.time<(P.protegidoHasta||0))return;P.hp-=d;G.hurtT=.35;sfx('hurt');P.lastHit=G.time;if(P.hp<=0){P.hp=0;die()}}
function explode(x,y,z,R,dmg,team,nofx,demo){if(demo===undefined)demo=1;if(demo>0)hurtBuildings(x,y,z,R+1.5,dmg*demo);for(const e of ents)if(!e.fly&&e.y<.5){const d=Math.hypot(e.x-x,e.z-z);if(d<R*1.2&&e.hp>0)e.vy=Math.max(e.vy||0,7*(1-d/(R*1.2)))}
 burst(x,y,z,26,R*2.2,.7,.5,[0xffd36a,0xff7a1a,0xff4a1a,0x555555],6);burst(x,y,z,10,R*1.2,1.1,.8,[0x333333,0x555555],-1);PL[0]=x;PL[1]=y+1;PL[2]=z;PL[3]=Math.min(3.5,R*.7);sfx('boom');G.shake=Math.min(1,G.shake+R/(6+Math.hypot(x-P.x,z-P.z)*.2));
 for(const e of ents.slice()){const tgt=(team==='enemy')?e.team==='ally':(e.team==='enemy'||e.team==='civil');if(!tgt)continue;const d=Math.hypot(e.x-x,e.y+e.h/2-y,e.z-z);if(d<R+e.r){dmgEnt(e,dmg*(1-clamp(d/(R+e.r),0,1)*.7),nofx?null:null,team==='enemy'?'enemy':'player')}}
 if(team==='enemy'||true){const d=Math.hypot(P.x-x,P.y+1-y,P.z-z);if(d<R+.5&&(team==='enemy'||team==='player'||team==='neutral'))hurtP(dmg*(1-clamp(d/(R+.5),0,1)*.7)*(team==='enemy'?1:.35))}}
function entShoot(e,tg,gun){const sx=e.x,sy=e.y+e.h*.6,sz=e.z,tx=tg.x,ty=(tg.y||0)+(tg.h||1.7)*.5,tz=tg.z;let dx=tx-sx,dy=ty-sy,dz=tz-sz;const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
 const sp=gun.proj==='rocket'?24:34,sd=gun.spread||.02;dx+=(rnd()-.5)*sd*2;dy+=(rnd()-.5)*sd*2;dz+=(rnd()-.5)*sd*2;
 projs.push({x:sx,y:sy,z:sz,vx:dx*sp,vy:dy*sp,vz:dz*sp,dmg:gun.dmg,team:e.team,fx:gun.fx?[gun.fx]:[],splash:gun.splash||(gun.proj==='rocket'?3:0),life:gun.range/sp+.3,col:ELCOL[gun.fx||'none'],size:gun.proj==='rocket'?.4:.2});sfx('fire')}
function updProj(dt){for(let i=projs.length-1;i>=0;i--){const p=projs[i];if(!p)continue;p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.grav)p.vy-=p.grav*dt;portalProj(p);let hit=p.life<=0||solidAt(p.x,p.y,p.z);
 if(p.hole){if(hit){holes.push({x:p.x,y:Math.max(p.y,1.4),z:p.z,t:6,r:0});sfx('boom');projs.splice(i,1)}continue}
 if(p.bomb){if(p.life<=0){explode(p.x,Math.max(.3,p.y),p.z,6,p.dmg,'player',false,4);projs.splice(i,1)}else if(p.y<.2){p.y=.2;p.vy*=-.4;p.vx*=.7;p.vz*=.7}continue}
 if(!hit){if(p.team==='enemy'){if(Math.hypot(p.x-P.x,p.z-P.z)<P.r+.5&&p.y>P.y-.2&&p.y<P.y+1.9){hit='p'}else for(const e of ents)if(e.team==='ally'&&Math.hypot(e.x-p.x,e.z-p.z)<e.r+.3&&p.y<e.y+e.h){hit=e;break}}
  else for(const e of ents)if((e.team==='enemy'||e.team==='civil')&&Math.hypot(e.x-p.x,e.z-p.z)<e.r+.3&&p.y>e.y-.2&&p.y<e.y+e.h+.2){hit=e;break}}
 if(p.splash&&!p.noTrail&&rnd()<.8)emit(p.x,p.y,p.z,(rnd()-.5)*.5,.3,(rnd()-.5)*.5,.5,.25,0x888888,0);
 if(hit){projs.splice(i,1);if(p.splash)explode(p.x,p.y,p.z,p.splash,p.dmg,p.team==='enemy'?'enemy':'player',false,p.team==='enemy'?0:(p.demo||3));else{burst(p.x,p.y,p.z,5,3,.4,.12,[p.col],12);if(hit==='p')hurtP(p.dmg);else if(hit!==true){dmgEnt(hit,p.dmg,p.fx,p.team)}}}}}
function updTracers(dt){for(let i=tracers.length-1;i>=0;i--){tracers[i].t-=dt;if(tracers[i].t<=0)tracers.splice(i,1)}}
/* IA de criaturas */
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function updEnt(e,dt){if(e.dead)return;e.t+=dt;e.cd-=dt;e.flash-=dt;e.pop=Math.min(1,e.pop+dt*3);
 if(e.burn>0){e.burn-=dt;e.hp-=6*dt;if(rnd()<.4)emit(e.x+(rnd()-.5)*e.r,e.y+rnd()*e.h,e.z+(rnd()-.5)*e.r,0,2,0,.5,.2,rnd()<.5?0xff7a1a:0xffd36a,-2)}
 if(e.pois>0){e.pois-=dt;e.hp-=4*dt}if(e.slow>0)e.slow-=dt;if(e.hp<=0){killEnt(e,e.ultimoEstado||'dot');return}
 if(e.team==='civil'){updCivil(e,dt);return}
 if(e.team==='enemy'&&G.open){
  if(e.police&&!wantedLvl()){e.dead=true;removeEnt(e);return}
  const distancia=d2(e,P),alcance=e.police?88:(e.idle||42);
  if(e.desenganchado&&distancia>alcance+8)e.desenganchado=false;
  if(e.desenganchado||G.time<(P.protegidoHasta||0)||distancia>alcance){
   e.mv=0;
   if(e.vy||(!e.fly&&e.y>0)){e.vy=(e.vy||0)-24*dt;e.y=Math.max(terrenoY(e.x,e.z),e.y+e.vy*dt);if(!e.y)e.vy=0}
   return;
  }
 }
 if(e.idle&&e.team==='enemy'&&d2(e,P)>e.idle){e.mv=0;if(e.vy||e.y>0){e.vy=(e.vy||0)-24*dt;e.y=Math.max(terrenoY(e.x,e.z),e.y+e.vy*dt)}return}
 let tg=null,td=1e9;
 if(e.team==='enemy'){tg=P;td=d2(e,P);for(const a of ents)if(a.team==='ally'){const d=d2(e,a);if(d<td-4){td=d;tg=a}}}
 else{for(const a of ents)if(a.team==='enemy'){const d=d2(e,a);if(d<td){td=d;tg=a}}if(td>32)tg=null;
  if(e.tr.includes('curativo')&&d2(e,P)<8&&P.hp<100)P.hp=Math.min(100,P.hp+5*dt)}
 const ranged=e.gun&&e.gun.proj!=='melee';let to=tg,stop=0;
 let visible=true;
 if(tg&&ranged){
  const dx=tg.x-e.x,dy=(tg.y||0)+(tg.h||1.7)*.55-(e.y+e.h*.62),dz=tg.z-e.z,d=Math.hypot(dx,dy,dz)||1;
  if(d<e.gun.range){
   if(e.cd<=0||e.vistaObjetivo!==tg||e.vistaHasta<G.time){
    e.vistaObjetivo=tg;e.vistaHasta=G.time+.14;
    e.vistaLibre=rayWorld(e.x,e.y+e.h*.62,e.z,dx/d,dy/d,dz/d,d)>=d-.22;
   }
   visible=e.vistaLibre;
  }
 }
 if(tg)stop=ranged?e.gun.range*.48:(e.r+(tg.r||.5)+.35);else if(e.team==='ally'){to=P;stop=4.5}
 if(!visible)stop=1.5;
 let sp=e.spd*(e.slow>0?.4:1);e.mv=0;
 if(to){const dx=to.x-e.x,dz=to.z-e.z,d=Math.hypot(dx,dz)||1;let ax=dx/d,az=dz/d;
  if(d>stop){if(e.avoid>0){e.avoid-=dt;const c=Math.cos(e.side*1.1),s=Math.sin(e.side*1.1);const nx=ax*c-az*s,nz=ax*s+az*c;ax=nx;az=nz}
   e.x+=ax*sp*dt;e.z+=az*sp*dt;e.mv=sp;const ty=Math.atan2(-ax,-az);let df=ty-e.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));e.yaw+=df*Math.min(1,dt*8)}
  else{const ty=Math.atan2(-dx,-dz);let df=ty-e.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));e.yaw+=df*Math.min(1,dt*8)}
  if(tg&&e.cd<=0){if(ranged&&visible&&d<e.gun.range){entShoot(e,tg,e.gun);e.cd=1/Math.max(.3,e.gun.rate)}
   else if(!ranged&&d<e.r+(tg.r||.5)+.9&&Math.abs((tg.y||0)-(e.y||0))<Math.max(1.8,e.h||0)){const fx=elemOf(e.tr);if(tg===P)hurtP(e.dmg);else dmgEnt(tg,e.dmg,fx,e.team);e.cd=.8;if(e.tr.includes('explosivo')){killEnt(e,'kamikaze');return}}}}
 if(pushOut(e,e.r,e.y)){e.avoid=.7;if(rnd()<.3)e.side=-e.side}
 for(const o of ents)if(o!==e&&!o.dead&&!o.net){const dx=e.x-o.x,dz=e.z-o.z,m=e.r+o.r,d=Math.hypot(dx,dz);if(d<m*.8&&d>1e-4){e.x+=dx/d*dt*2;e.z+=dz/d*dt*2}}
 pushOut(e,e.r,e.y);
 const gT=terrenoY(e.x,e.z);if(e.vy||(e.y>gT+.01&&!e.fly)){e.vy=(e.vy||0)-24*dt;e.y+=e.vy*dt;if(e.y<=gT){if(e.vy<-12)dmgEnt(e,Math.abs(e.vy)*2.2,null,'player');e.y=gT;e.vy=0}}else if(e.fly){const near=tg&&e.team==='enemy'&&d2(e,tg)<7&&e.fly<4;const ty=near?(tg.y||0)+.8:gT+e.fly;e.y+=(ty+Math.sin(e.t*2)*.25-e.y)*Math.min(1,dt*2)}else e.y=gT;
 if(e.tr.includes('fuego')&&rnd()<.15)emit(e.x+(rnd()-.5)*e.r,e.y+rnd()*e.h,e.z+(rnd()-.5)*e.r,0,1.5,0,.5,.16,0xff9a2a,-2);
 if(e.tr.includes('hielo')&&rnd()<.1)emit(e.x+(rnd()-.5)*e.r,e.y+rnd()*e.h,e.z+(rnd()-.5)*e.r,0,-.5,0,.8,.12,0xdff6ff,0);
 if(e.tr.includes('rayo')&&rnd()<.12)emit(e.x+(rnd()-.5)*e.r,e.y+rnd()*e.h,e.z+(rnd()-.5)*e.r,rnd()-.5,rnd(),rnd()-.5,.2,.14,0xffe94a,0);
 if(e.tr.includes('veneno')&&rnd()<.1)emit(e.x+(rnd()-.5)*e.r,e.y+rnd()*e.h,e.z+(rnd()-.5)*e.r,0,1,0,.7,.15,0x8be04a,-1)}
function animEnt(e,dt){e.hurtT=Math.max(0,(e.hurtT||0)-dt);e.atkT=e.cd>.45&&e.team==='enemy'?1:0;e.talkT=(typeof dlgNpc!=='undefined'&&dlgNpc===e)?1:0;const k=Math.min(1,e.mv/2.5),s=Math.sin(e.t*(2+e.mv*1.7))*.85*k;
 e.it.parts.forEach((p,i)=>{const r=e.pr[i],ro=p.role;r.rx=0;r.rz=0;r.sx=r.sy=r.sz=1;
  if(ro==='legR'||ro==='armL')r.rx=e.it.fwd&&ro==='armL'?s*.2:s;else if(ro==='legL'||ro==='armR')r.rx=e.it.fwd&&ro==='armR'?-s*.2:-s;
  else if(ro==='eyeL'||ro==='eyeR'){const ph=(e.t*.9+(e.id||e.x)*.37)%3.4;r.sy=ph>3.28?.12:1;if(e.hurtT>0)r.sy=.35}
  else if(ro==='browL'||ro==='browR'){const sg=ro==='browL'?1:-1,an=e.team==='enemy'?.42:e.team==='ally'?-.12:0;r.rz=sg*(an+(e.hurtT>0?-.3:0));r.sy=1}
  else if(ro==='mouth'){const sp=e.talkT>0?Math.abs(Math.sin(e.t*13))*2.2:0,att=e.atkT>0?2.4:0;r.sy=1+Math.max(sp,att,e.hurtT>0?2.8:0);r.sx=e.hurtT>0?.7:1;r.rz=e.team==='enemy'?3.1416:0}
  else if(ro==='wingR')r.rz=-Math.sin(e.t*9)*.8;else if(ro==='wingL')r.rz=Math.sin(e.t*9)*.8;
  else if(ro==='tail')r.rx=0,r.rz=Math.sin(e.t*3)*.4;else if(ro==='jelly'){const b=Math.sin(e.t*3)*.1;r.sy=1+b;r.sx=r.sz=1-b*.5}else if(ro==='wheel')r.rx=e.spin})}
/* ===== oleadas ===== */

const eCache={};const eItem=id=>eCache[id]||(eCache[id]=makeItem(id,{}));
function spawnEnemy(id){id=id||(()=>{const l=WORLD.en.filter(t=>t[2]<=G.wave+(G.world?2:0));let s=0;for(const t of l)s+=t[1];let r=rnd()*s;for(const t of l){if((r-=t[1])<=0)return t[0]}return'zombi'})();
 for(let k=0;k<14;k++){const a=rnd()*6.283,d=38+rnd()*28,x=clamp(P.x+Math.cos(a)*d,-LIM+10,LIM-10),z=clamp(P.z+Math.sin(a)*d,-LIM+10,LIM-10);const o={x,z};if(!pushOut(o,1.5,0)&&!solidAt(x,.5,z)){const e=spawnEnt(eItem(id),'enemy',x,z,1+G.wave*.12);return e}}}
function updWaves(dt){if(G.open)return;if(G.mode==='train'){G.spawnT-=dt;const n=ents.filter(e=>e.team==='enemy'&&!e.ev).length;if(n<4&&G.spawnT<=0){spawnEnemy(['zombi','rata','paloma'][(rnd()*3)|0]);G.spawnT=2.5}return}
 if(G.toSpawn>0){G.spawnT-=dt;if(G.spawnT<=0){G.spawnT=.7;G.toSpawn--;spawnEnemy()}}
 else if(!ents.some(e=>e.team==='enemy')){G.nextWave-=dt;if(G.nextWave<=0){G.wave++;G.nextWave=3.5;G.toSpawn=Math.min(4+G.wave*2,24);if(G.wave>1){G.energy=Math.min(100,G.energy+25);P.hp=Math.min(100,P.hp+20);toast('Oleada '+G.wave+' · +energía y +salud')}
   if(G.wave%5===0){const e=spawnEnemy(WORLD.boss);toast('¡JEFE: '+BASES[WORLD.boss].n+'!')}}}}

/* ===== vehículos y estructuras ===== */
function makeVeh(it,x,z,yaw,o){o=o||{};ensureMeshes(it);const cr=it.kind==='creature',fl=(it.traits.includes('volador')||it.st.fly>0)&&it.kind!=='struct';
 const sp=it.kind==='vehicle'?(it.st.spd||10):cr?clamp((it.st.spd||4)*1.7,6,26):it.kind==='struct'?6:9;
 if(!it.seat){const e=it.ext;it.seat=[0,Math.max(e.y1*(cr?.92:1)+.45,1.3),cr?(e.z0+e.z1)*.5*.2:0]}
 const sp0=it.kind==='vehicle'&&it.st.fly>=8||/cohete|nave|ovni|espacial|astro|ufo|platillo|starship/.test(norm(it.name+' '+it.id));const v={space:sp0,it,x,y:o.y||0,z,yaw,speed:0,vy:0,spin:0,pop:o.pop==null?.01:o.pop,hp:o.hp||it.st.hp||60,ammo:it.ammo,gun:it.gun,fly:fl,max:Math.max(sp,fl&&it.kind!=='vehicle'?11:0),pr:newPR(it),r:Math.max(.8,Math.min(it.ext.w,it.ext.d)*.45),t:0};
 const q={x:v.x,z:v.z,y:v.y};pushOut(q,v.r,v.y,false);v.x=q.x;v.z=q.z;vehs.push(v);{const mx=G.open?30:10;while(vehs.length>mx){let i=vehs.findIndex(q=>q.ambient&&q!==P.veh);if(i<0)i=vehs.findIndex(q=>q!==P.veh);if(i<0)break;const old=vehs.splice(i,1)[0];if(P.veh===old)dismount()}}return v}
const huellasTransporte=new WeakMap();
function huellaTransporte(it){
 let forma=huellasTransporte.get(it);
 if(forma)return forma;
 const ex=it.ext,largo=ex.d>=ex.w,radio=Math.max(.24,Math.min(ex.w,ex.d)*.48);
 const minimo=largo?ex.z0:ex.x0,maximo=largo?ex.z1:ex.x1;
 const inicio=Math.min((minimo+maximo)*.5,minimo+radio),fin=Math.max(inicio,maximo-radio);
 const n=Math.min(9,Math.max(1,Math.ceil((fin-inicio)/(radio*1.15))+1));
 const centro=largo?(ex.x0+ex.x1)*.5:(ex.z0+ex.z1)*.5;
 const puntos=Array.from({length:n},(_,i)=>{
  const p=n===1?(minimo+maximo)*.5:lerp(inicio,fin,i/(n-1));
  return largo?[centro,p]:[p,centro];
 });
 forma={radio,puntos,alcance:Math.hypot(Math.max(Math.abs(ex.x0),Math.abs(ex.x1)),Math.max(Math.abs(ex.z0),Math.abs(ex.z1)))};
 huellasTransporte.set(it,forma);return forma;
}
function resolverTransporte(o,it,yaw,propio){
 const {radio,puntos,alcance}=huellaTransporte(it),c=Math.cos(yaw),s=Math.sin(yaw);
 const inicioX=o.x,inicioZ=o.z;
 const cerca=vehs.filter(v=>v!==propio&&Math.abs(v.y-o.y)<1.65&&Math.hypot(v.x-inicioX,v.z-inicioZ)<huellaTransporte(v.it).alcance+alcance+.5);
 for(const [ax,az] of puntos){
  const x=o.x+ax*c+az*s,z=o.z-ax*s+az*c;
  const p={x,z,y:o.y};
  pushOut(p,radio,o.y,false);
  for(const v of cerca){
   const otra=huellaTransporte(v.it),cv=Math.cos(v.yaw),sv=Math.sin(v.yaw);
   for(const [bx,bz] of otra.puntos){
    const dx=p.x-(v.x+bx*cv+bz*sv),dz=p.z-(v.z-bx*sv+bz*cv);
    const d=Math.hypot(dx,dz),minimo=otra.radio+radio;
    if(d>=minimo)continue;
    if(d>.001){const k=(minimo-d)/d;p.x+=dx*k;p.z+=dz*k}
    else{p.x+=c*minimo;p.z-=s*minimo}
   }
  }
  o.x+=p.x-x;o.z+=p.z-z;
 }
 return Math.hypot(o.x-inicioX,o.z-inicioZ)>.002;
}
function lugarTransporte(it,montarAqui){
 const c=Math.cos(P.yaw),s=Math.sin(P.yaw),radio=huellaTransporte(it).radio;
 const delante=Math.max(1.9,it.ext.z1+P.r+.75);
 const lateral=Math.max(1.1,radio+P.r+.38);
 const candidatos=montarAqui?[[0,0],[lateral,0],[-lateral,0],[0,delante]]:[[0,delante],[lateral,delante],[-lateral,delante]];
 for(const [lado,frente] of candidatos){
  const x=P.x+c*lado-s*frente,z=P.z-s*lado-c*frente;
  const y=groundH(x,z,P.y+.05,radio),p={x,y,z};
  if(y+1.1<P.y||resolverTransporte(p,it,P.yaw,null))continue;
  return{x,y,z};
 }
 toast('Busca un espacio libre para colocar '+it.name,2200);
 return null;
}
function placeVehicle(it){
 const p=lugarTransporte(it,false);
 if(!p)return null;
 const v=makeVeh(it,p.x,p.z,P.yaw,{y:p.y});v.mine=1;return v;
}
const NORIDE=new Set(['zombi','esqueleto','robot','soldado','civil','slime']);
function canRide(it){
 if(!it)return false;
 if(it.kind==='vehicle')return true;
 const c=it.cat||CAT[it.id];
 return it.kind==='creature'&&(c==='animal'||(c==='monstruo'&&!NORIDE.has(it.id)));
}
function puntosAcceso(v){
 const e=v.it.ext,c=Math.cos(v.yaw),s=Math.sin(v.yaw);
 const frente=-Math.max(.4,-e.z0)+.12,atras=Math.max(.4,e.z1)+.12;
 return [[e.x1+.72,0],[e.x0-.72,0],[0,atras],[0,frente]].map(([x,z])=>({x:v.x+c*x+s*z,z:v.z-s*x+c*z}));
}
function alcanceMontura(v){
 if(!canRide(v.it)||v.wreck||v.dead||v.hp<=0||Math.abs(v.y-P.y)>2.2)return Infinity;
 const centros=[...puntosAcceso(v),v];
 let mejor=Infinity;
 for(const p of centros){
  const dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);
  if(d>=mejor||d>3.2)continue;
  if(d<.05||rayWorld(P.x,P.y+1.15,P.z,dx/d,0,dz/d,d)>=d-.07)mejor=d;
 }
 return mejor;
}
function rideSlot(){
 if(P.veh)return dismount();
 const it=slots[sel];
 if(!canRide(it)){toast('Elige un animal o un vehículo para montar');return false}
 const p=lugarTransporte(it,true);
 if(!p)return false;
 const v=makeVeh(it,p.x,p.z,P.yaw,{y:p.y,pop:1});v.mine=1;
 if(!mount(v))return false;
 slots[sel]=null;refreshVM();slotUI();
 burst(v.x,v.y+.5,v.z,14,3,.6,.2,[0x9fd0ff,0xffffff],6);sfx('ready');return true;
}
function mountAlly(e){
 if(!canRide(e.it)||e.dead)return false;
 const v=makeVeh(e.it,e.x,e.z,e.yaw,{y:e.y,hp:e.hp,pop:1});v.mine=1;
 if(!mount(v))return false;
 removeEnt(e);return true;
}
function mount(v){
 if(!v||!canRide(v.it)||v.wreck||v.hp<=0)return false;
 if(v.ambient||v.parked){
  heatAdd(.55);
  for(const e of ents)if(d2(e,v)<11)asustarCivil(e,v.x,v.z,3.5);
 }
 if(v.parked){PARKED.delete(v.parked);PARKDEAD.add(v.parked);v.parked=null}
 v.ambient=false;
 Object.assign(P,{veh:v,x:v.x,y:v.y,z:v.z,yaw:v.yaw,pitch:0,vx:0,vy:0,vz:0,jbuf:0,coy:0,climbing:false});
 toast(v.fly?'Montado · SUBIR y BAJAR controlan la altura':'Montado · MONTAR para bajar');
 return true;
}
function dismount(forzado=false){
 const v=P.veh;
 if(!v)return false;
 if(SP.on&&!forzado){toast('No puedes bajar en el espacio',1500);return false}
 const suelo=groundH(v.x,v.z,v.y+.05,v.r);
 const aire=v.y-suelo>1.3;
 if(!forzado&&(aire||Math.abs(v.speed)>4.2)){
  toast(aire?'Aterriza antes de bajar':'Reduce la velocidad antes de bajar',1800);return false;
 }
 let salida=null;
 for(const p of puntosAcceso(v)){
  if(Math.abs(p.x)>LIM-P.r||Math.abs(p.z)>LIM-P.r)continue;
  const y=forzado&&aire?v.y:groundH(p.x,p.z,v.y+.05,P.r);
  if(!forzado&&Math.abs(v.y-y)>1.3)continue;
  const prueba={x:p.x,y,z:p.z};
  if(pushOut(prueba,P.r,y,false)||solidAt(p.x,y+1.45,p.z))continue;
  const dx=p.x-v.x,dz=p.z-v.z,d=Math.hypot(dx,dz)||1;
  if(rayWorld(v.x,Math.max(y,v.y)+.9,v.z,dx/d,0,dz/d,d)<d-.1)continue;
  if(vehs.some(o=>o!==v&&Math.abs(o.y-y)<1.6&&Math.hypot(o.x-p.x,o.z-p.z)<huellaTransporte(o.it).radio+P.r))continue;
  salida={x:p.x,y,z:p.z};break;
 }
 if(!salida){
  if(!forzado){toast('No hay espacio para bajar. Mueve el vehículo.',2100);return false}
  salida={x:v.x,y:v.y+.15,z:v.z};pushOut(salida,P.r,salida.y,false);
 }
 Object.assign(P,{...salida,veh:null,vx:0,vy:0,vz:0,ground:!aire,jbuf:0,coy:0});
 tm.up=tm.down=tm.jump=false;P.jh=true;
 return true;
}
// La conducción terrestre conserva velocidad y agarre lateral entre fotogramas.
function driveGround(v,dt){
 const throttle=(keys.KeyW?1:0)-(keys.KeyS?1:0);
 const steer=(keys.KeyA?1:0)-(keys.KeyD?1:0);
 const gas=throttle||clamp(-tm.y,-1,1);
 const turn=steer||clamp(-tm.x,-1,1);
 const handbrake=keys.Space||tm.up;
 const prev=v.speed;
 const braking=gas*prev<0&&Math.abs(prev)>.3;
 const target=handbrake||braking?0:gas*v.max*(gas<0?.45:1);
 const rate=handbrake?18:braking?24:Math.abs(gas)>.03?Math.max(5,v.max*1.05):3.2;
 v.speed+=clamp(target-prev,-rate*dt,rate*dt);
 const oldSteer=v.steer||0;
 v.steer=lerp(oldSteer,turn,1-Math.exp(-10*dt));
 const speed=(prev+v.speed)*.5;
 const wheelbase=Math.max(1,v.it.ext.d*.6);
 const angle=v.steer*.53/(1+Math.abs(speed)*.055);
 let yawStep=clamp(speed*Math.tan(angle)/wheelbase,-2.2,2.2)*dt;
 if(Math.abs(yawStep)>.001&&resolverTransporte({x:v.x,y:v.y,z:v.z},v.it,v.yaw+yawStep,v))yawStep=0;
 const side=clamp((v.slip||0)+speed*yawStep,-Math.abs(speed)*.4,Math.abs(speed)*.4);
 v.slip=side*Math.exp(-(handbrake?1.8:7)*dt);
 const yaw=v.yaw+yawStep*.5;
 v.yaw+=yawStep;P.yaw+=yawStep;
 const dx=(-Math.sin(yaw)*speed+Math.cos(yaw)*v.slip)*dt;
 const dz=(-Math.cos(yaw)*speed-Math.sin(yaw)*v.slip)*dt;
 const impact=moveGroundVehicle(v,dx,dz);
 v.bodyPitch=lerp(v.bodyPitch||0,clamp((v.speed-prev)/Math.max(.001,dt)*.004,-.095,.095),1-Math.exp(-8*dt));
 const bike=v.it.id==='moto';
 const lean=bike?.25:.10;
 const rollRate=bike?.025:-.013;
 v.bodyRoll=lerp(v.bodyRoll||0,clamp(yawStep/Math.max(dt,.001)*speed*rollRate,-lean,lean),1-Math.exp(-7*dt));
 if(impact){
  if(impact>8&&(HEAVY.has(v.it.id)||v.it.size>=2)){
   hurtBuildings(v.x-Math.sin(v.yaw)*v.r*1.4,1.5,v.z-Math.cos(v.yaw)*v.r*1.4,v.r+1,impact*14);
  }
  if(impact>5)G.shake=Math.min(1,G.shake+impact*.017);
 }
}
function moveGroundVehicle(v,dx,dz){
 const length=Math.hypot(dx,dz);
 if(!length)return 0;
 // Pasos menores que el radio impiden saltarse un muro entre dos fotogramas.
 const steps=Math.ceil(length/(Math.min(v.r,huellaTransporte(v.it).radio)*.5));
 let sx=dx/steps,sz=dz/steps,impact=0;
 const o={x:v.x,z:v.z,y:v.y};
 for(let i=0;i<steps;i++){
  const x=o.x+sx,z=o.z+sz;
  o.x=x;o.z=z;resolverTransporte(o,v.it,v.yaw,v);
  const nx=o.x-x,nz=o.z-z,error=Math.hypot(nx,nz);
  if(error<.00001)continue;
  const ux=nx/error,uz=nz/error;
  const inward=sx*ux+sz*uz;
  if(inward>=0)continue;
  const stepLength=Math.hypot(sx,sz);
  const normalSpeed=Math.abs(v.speed)*Math.min(1,-inward/stepLength);
  impact=Math.max(impact,normalSpeed);
  v.speed*=1-Math.min(1,-inward/stepLength)*.8;
  v.slip*=.45;
  sx-=inward*ux;sz-=inward*uz;
 }
 v.x=o.x;v.z=o.z;
 return impact;
}
function updVeh(v,dt,ridden){v.t+=dt;v.pop=Math.min(1,v.pop+dt*3);
 if(ridden&&!v.wreck){
  if(v.it.kind==='vehicle'&&!v.fly)driveGround(v,dt);
  else{
   const gas=(keys.KeyW?1:0)-(keys.KeyS?1:0)||clamp(-tm.y,-1,1);
   const giro=(keys.KeyA?1:0)-(keys.KeyD?1:0)||clamp(-tm.x,-1,1);
   v.speed=lerp(v.speed,gas*v.max*(gas<0?.45:1),1-Math.exp(-2.4*dt));
   let dy=giro*1.7*dt*clamp(Math.abs(v.speed)/4,v.fly?.35:0,1)*Math.sign(v.speed||1);
   if(Math.abs(dy)>.001&&resolverTransporte({x:v.x,y:v.y,z:v.z},v.it,v.yaw+dy,v))dy=0;
   v.yaw+=dy;P.yaw+=dy;
   if(v.fly){
    const up=(keys.Space||tm.up?1:0)-(keys.ShiftLeft||keys.ControlLeft||tm.down?1:0);
    const piso=groundH(v.x,v.z,v.y+.1,v.r),tope=Math.max(piso,v.space?340:60);
    const siguiente=clamp(v.y+up*(v.y>55&&v.space?42:8)*dt,piso,tope);
    if(!resolverTransporte({x:v.x,y:siguiente,z:v.z},v.it,v.yaw,v))v.y=siguiente;
   }
   moveGroundVehicle(v,-Math.sin(v.yaw)*v.speed*dt,-Math.cos(v.yaw)*v.speed*dt);
  }
  if(!v.fly&&v.y>0){
   const piso=groundH(v.x,v.z,v.y+.05,v.r);
   v.vy=v.y>piso?(v.vy||0)-22*WORLD.g*dt:0;
   v.y=Math.max(piso,v.y+v.vy*dt);
  }
  if(Math.abs(v.speed)>7)for(const e of ents)if((e.team==='enemy'||e.team==='civil')&&Math.hypot(e.x-v.x,e.z-v.z)<e.r+v.r+.6&&(!e.rammed||G.time-e.rammed>.4)&&v.y<e.y+e.h+1){e.rammed=G.time;dmgEnt(e,Math.abs(v.speed)*3,elemOf(v.it.traits),'player');if(v.it.traits.includes('explosivo'))explode(e.x,e.y+1,e.z,4,40,'player')}
 }else if(v.ambient&&v.trafico){actualizarTransito(v,dt)}else{const rest=Math.exp(-7*dt);v.speed*=Math.exp(-2*dt);v.slip=(v.slip||0)*rest;v.bodyPitch=(v.bodyPitch||0)*rest;v.bodyRoll=(v.bodyRoll||0)*rest;v.steer=(v.steer||0)*rest;const piso=groundH(v.x,v.z,v.y+.1,v.r);
  if(v.y>piso){const siguiente=Math.max(piso,v.y-4*dt);if(!resolverTransporte({x:v.x,y:siguiente,z:v.z},v.it,v.yaw,v))v.y=siguiente}}
 v.spin+=v.speed*dt/.4;{const ms=Math.abs(v.speed),k=Math.min(1,ms/2.5),sn=Math.sin(v.t*(2+ms*1.1))*.85*k,air=v.fly&&(v.y>.3||ridden);
  v.it.parts.forEach((p,i)=>{const r=v.pr[i],ro=p.role;if(ro==='wheel'){r.rx=-v.spin;r.ry=p.pv[2]<(v.it.ext.z0+v.it.ext.z1)*.5?(v.steer||0)*.45:0;}else if(ro==='legR'||ro==='armL')r.rx=sn;else if(ro==='legL'||ro==='armR')r.rx=-sn;
   else if(ro==='wingR')r.rz=-Math.sin(v.t*(air?9:2))*(air?.8:.15);else if(ro==='wingL')r.rz=Math.sin(v.t*(air?9:2))*(air?.8:.15);else if(ro==='tail')r.rz=Math.sin(v.t*3)*.4;
   else if(ro==='jelly'){const b=Math.sin(v.t*3)*.1;r.sy=1+b;r.sx=r.sz=1-b*.5}else if(ro==='rotor')r.ry=v.t*(air?26:5);else if(ro==='prop')r.rz=v.t*(air||ms>1?32:4)})}
 if(v.fly&&v.y>.3&&rnd()<.3)emit(v.x,v.y+.2,v.z,(rnd()-.5)*.5,-1,(rnd()-.5)*.5,.4,.14,0xdddddd,0)}
function placeStruct(it){const f=fwdV(),yaw=Math.round(P.yaw/(PI/2))*(PI/2),x=Math.round(P.x+f[0]*(it.ext.d/2+5)),z=Math.round(P.z+f[2]*(it.ext.d/2+5)),odd=Math.abs(Math.round(yaw/(PI/2)))%2===1;
 const hx=Math.max(Math.abs(it.ext.x0),Math.abs(it.ext.x1)),hz=Math.max(Math.abs(it.ext.z0),Math.abs(it.ext.z1)),bx={x0:x-(odd?hz:hx),x1:x+(odd?hz:hx),z0:z-(odd?hx:hz),z1:z+(odd?hx:hz),h:it.ext.y1};
 if(P.x>bx.x0-.6&&P.x<bx.x1+.6&&P.z>bx.z0-.6&&P.z<bx.z1+.6){toast('Muy cerca: da un paso atrás');return false}
 ensureMeshes(it);dyn.push(bx);const s={it,x,z,yaw,bx,pop:.01,cd:1,gun:it.gun,pr:null,t:0,hp:it.st.hp};structs.push(s);if(structs.length>8){const o=structs.shift();dyn.splice(dyn.indexOf(o.bx),1)}
 burst(x,.3,z,18,4,.7,.3,[0xcfd6de,0xa0a8b2],10);sfx('boom');return true}
function updStruct(s,dt){s.pop=Math.min(1,s.pop+dt*2.5);s.t+=dt;if(!s.gun)return;s.cd-=dt;if(s.cd>0)return;
 let tg=null,td=s.gun.range;for(const e of ents)if(e.team==='enemy'){const d=Math.hypot(e.x-s.x,e.z-s.z);if(d<td){td=d;tg=e}}
 if(tg){const top={x:s.x,y:s.it.ext.y1-.5,z:s.z,h:1,team:'ally',it:s.it};entShoot({x:s.x,y:s.it.ext.y1-.5,z:s.z,h:.5,team:'ally'},tg,s.gun);s.cd=1/Math.max(.3,s.gun.rate);s.yaw=Math.atan2(-(tg.x-s.x),-(tg.z-s.z))*0}}

/* ===== jugador ===== */
function die(){cerrarPersecucion();resetEvents();
 if(G.open){
  for(const e of ents.slice()){
   if(e.net)continue;
   if(e.police){e.dead=true;removeEnt(e);continue}
   if(e.team==='enemy'&&d2(e,P)<Math.max(65,e.idle||0)){e.desenganchado=true;e.cd=1;e.mv=0}
  }
  for(let i=projs.length-1;i>=0;i--)if(projs[i].team==='enemy')projs.splice(i,1);
  firing=clicked=false;for(const k in keys)keys[k]=false;
  tm.x=tm.y=0;tm.jump=tm.up=tm.down=tm.sprint=false;
  P.jbuf=P.coy=0;P.climbing=false;
 }
if(SP.on){SP.on=false;G.inSpace=false;cam.far=420;cam.near=.1;enterWorld(SP.home||0)}if(G.open){G.money=Math.floor((G.money||0)*.8);P.hp=100;P.x=22;P.z=22;P.y=0;
 for(const [x,z] of [[22,22],[22,18],[22,26],[18,22],[26,22],[22,14],[22,30]]){
  if(freeSpot(x,z,P.r)){P.x=x;P.z=z;break}
 }P.vx=P.vz=P.vy=0;P.veh=null;P.ground=true;P.protegidoHasta=G.time+6;G.energy=100;toast('Te desmayaste… despiertas en la plaza (−20% dinero)',4000);return}
 G.state='dead';document.exitPointerLock&&document.exitPointerLock();$('#dscore').textContent=G.score;$('#dwave').textContent=Math.max(1,G.wave);$('#dead').classList.remove('hide')}
function eye(){if(P.veh){const v=P.veh,s=v.it.seat||[0,1.5,0],c=Math.cos(v.yaw),sn=Math.sin(v.yaw);return[v.x+s[0]*c+s[2]*sn,v.y+s[1],v.z-s[0]*sn+s[2]*c]}return[P.x,P.y+1.68+Math.sin(P.bob)*.045*clamp(Math.hypot(P.vx,P.vz)/6,0,1),P.z]}
function updPlayer(dt){
 if(typing||G.state!=='play'){P.vx*=.8;P.vz*=.8}
 if(P.veh){const v=P.veh;updVeh(v,dt,!typing);if(P.veh===v){P.x=v.x;P.z=v.z;P.y=v.y}}
 else{const k=typing?{}:keys;let ix=(k.KeyD?1:0)-(k.KeyA?1:0)+tm.x,iz=(k.KeyS?1:0)-(k.KeyW?1:0)+tm.y;const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
  const sp=((k.ShiftLeft||tm.sprint)&&l>.4?10.5:6.6)*(P.hp<25?.85:1),c=Math.cos(P.yaw),s=Math.sin(P.yaw),wx=(c*ix+s*iz)*sp,wz=(-s*ix+c*iz)*sp,a=1-Math.exp(-(P.ground?16:4.5)*dt);
  const jh=!!(k.Space||tm.jump);if(jh&&!P.jh)P.jbuf=.14;P.jh=jh;P.jbuf=Math.max(0,(P.jbuf||0)-dt);P.coy=P.ground?.1:Math.max(0,(P.coy||0)-dt);
  P.vx=lerp(P.vx,wx,a);P.vz=lerp(P.vz,wz,a);if(P.jbuf>0&&P.coy>0){P.vy=7.8;P.ground=false;P.coy=0;P.jbuf=0}
  if(!jh&&P.vy>3&&!P.ground)P.vy-=40*dt;
  P.vy-=22*WORLD.g*dt;P.y+=P.vy*dt;P.x+=P.vx*dt;P.z+=P.vz*dt;
  let gh=groundH(P.x,P.z,P.y+.02,P.r);if(P.ground&&gh>P.y&&gh-P.y<=.6)P.y=gh;
  if(P.y<=gh&&P.vy<=0){if(!P.ground&&P.vy<-9)G.shake=Math.max(G.shake,.12);P.y=gh;P.vy=0;P.ground=true}else if(P.y>gh+.03)P.ground=false;
  pushOut(P,P.r,P.y);climb(dt,jh);P.bob+=Math.hypot(P.vx,P.vz)*dt*1.5}
 if(!NET.on&&P.hp<100&&G.time-(P.lastHit||-9)>5)P.hp=Math.min(100,P.hp+4*dt)}
function useItem(dt,edge){const it=slots[sel];fireCd-=dt;
 if(edge&&!P.veh&&!typing){const c=nearComp();if(c){const f=fwdV(),dx=c.x-P.x,dz=c.z-P.z,d=Math.hypot(dx,dz)||1;if(!it||(dx*f[0]+dz*f[2])/d>.75){openEv();return}}}
 const gunSrc=P.veh&&P.veh.gun?P.veh:(it&&it.kind==='weapon'?it:null);
 if(gunSrc&&(firing||edge)){const g=gunSrc.gun||gunSrc.it.gun;if(fireCd<=0)shoot(g,gunSrc)}
 else if(it&&edge&&!P.veh){
  if(it.kind==='creature'){const f=fwdV(),o={x:P.x+f[0]*3,z:P.z+f[2]*3};pushOut(o,.8,0);const e=spawnEnt(it,'ally',o.x,o.z);burst(o.x,.5,o.z,16,3,.6,.2,[0x9fd0ff,0xffffff],6);sfx('ready');
   if(ents.filter(a=>a.team==='ally').length>12){const old=ents.find(a=>a.team==='ally'&&!a.god)||ents.find(a=>a.team==='ally');if(!old.god)ents.splice(ents.indexOf(old),1)}slots[sel]=null;refreshVM();slotUI();toast(it.name+' te acompaña')}
  else if(it.kind==='vehicle'){const v=placeVehicle(it);if(!v)return;burst(v.x,.5,v.z,16,3,.6,.2,[0x9fd0ff,0xffffff],6);slots[sel]=null;refreshVM();slotUI();toast('Toca MONTAR cerca para subirte')}
  else if(it.kind==='struct'){if(placeStruct(it)){slots[sel]=null;refreshVM();slotUI();if(it.id==='computadora')toast('Acércate, mírala y toca FUEGO para abrir la computadora',4500)}}
  else if(it.kind==='thing'){const v=placeVehicle(it);if(!v)return;burst(v.x,.5,v.z,16,3,.6,.2,[0x9fd0ff,0xffffff],6);slots[sel]=null;refreshVM();slotUI();toast(it.name+' colocado')}
  else if(it.kind==='consumable'){if(it.id==='boton_anticreacion'){antiCreacion();return}if(it.id==='bomba'){const f=fwdV();projs.push({x:P.x,y:P.y+1.6,z:P.z,vx:f[0]*16,vy:f[1]*16+4,vz:f[2]*16,grav:18,life:1.3,bomb:1,dmg:it.st.dmg||80,team:'player',fx:[],splash:0,col:0x222222,size:.35});slots[sel]=null;refreshVM();slotUI();sfx('swing')}
   else{const h=it.heal||(it.id==='botiquin'?60:35);P.hp=Math.min(100,P.hp+h);G.energy=Math.min(100,G.energy+h*.15);burst(P.x,P.y+1,P.z,14,2,.8,.14,[0x6bff9a,0xffffff],-3);slots[sel]=null;refreshVM();slotUI();toast('+'+h+' salud')}}}}
function muzzleWorld(){const f=fwdV(),r=[Math.cos(cam.yaw),0,-Math.sin(cam.yaw)];return[cam.x+f[0]*.9+r[0]*.25,cam.y+f[1]*.9-.18,cam.z+f[2]*.9+r[2]*.25]}
function shoot(g,holder){
 if(g.proj==='melee'){
  fireCd=1/g.rate;vmSwing=1;sfx('swing');const f=fwdV(),mano=P.y+1.1;let hit=false;
  for(const e of ents.slice()){
   if(e.dead||(e.team!=='enemy'&&e.team!=='civil')||!netPuedeDañar(e))continue;
   const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);
   if(d>=g.range+e.r||(dx*f[0]+dz*f[2])/Math.max(d,.01)<=.35)continue;
   const dy=clamp(mano,e.y+.12,e.y+Math.max(.12,e.h-.12))-mano,l=Math.hypot(dx,dy,dz);
   if(Math.abs(dy)>.9||rayWorld(P.x,mano,P.z,dx/l,dy/l,dz/l,l)<l-.08)continue;
   dmgEnt(e,g.dmg,g.fx?[g.fx]:[],'player');hit=true;
  }
  if(g.demo){const q=rayWorld(cam.x,cam.y,cam.z,f[0],f[1],f[2],g.range+.5);if(q<g.range+.5){const hx=cam.x+f[0]*q,hy=cam.y+f[1]*q,hz=cam.z+f[2]*q;hurtBuildings(hx,hy,hz,.9,g.dmg*g.demo);burst(hx,hy,hz,8,4,.5,.2,[0x999999,0x666666],10);G.shake=Math.min(1,G.shake+.2);hit=true}}
  if(hit){G.hitT=.12;sfx('hit')}return;
 }
 if(holder.ammo<=0){fireCd=.3;toast('Sin munición · toca RECARGA (10 energía)');return}
 holder.ammo--;fireCd=1/g.rate;vmKick=1;flashT=.05;{const m0=muzzleWorld();PL[0]=m0[0];PL[1]=m0[1];PL[2]=m0[2];PL[3]=1.4}slotUI();const f=fwdV(),m=muzzleWorld();sfx(g.proj==='rocket'?'boom':'shoot');
 if(SPECIAL[g.proj]){SPECIAL[g.proj](g,f,m);return}
 if(g.proj==='rocket'){for(let q=0;q<(g.pellets||1);q++){const sp=g.spread||0,a=f[0]+(rnd()-.5)*sp*2,b=f[1]+(rnd()-.5)*sp*2,c=f[2]+(rnd()-.5)*sp*2,l=Math.hypot(a,b,c);projs.push({x:m[0],y:m[1],z:m[2],vx:a/l*46,vy:b/l*46,vz:c/l*46,dmg:g.dmg,team:'player',fx:g.fx?[g.fx]:[],splash:g.splash||5,life:g.range/46,col:0xffaa44,size:.35,demo:g.demo||3})}G.shake=Math.min(1,G.shake+.15);return}
 const right=[Math.cos(cam.yaw),0,-Math.sin(cam.yaw)],up=[-Math.sin(cam.pitch)*-Math.sin(cam.yaw),Math.cos(cam.pitch),-Math.sin(cam.pitch)*-Math.cos(cam.yaw)];
 for(let k=0;k<(g.pellets||1);k++){let dx=f[0]+(rnd()-.5)*g.spread*2*right[0]+(rnd()-.5)*g.spread*2*up[0],dy=f[1]+(rnd()-.5)*g.spread*2*up[1],dz=f[2]+(rnd()-.5)*g.spread*2*right[2]+(rnd()-.5)*g.spread*2*up[2];const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;
  let best=null,bt=rayWorld(cam.x,cam.y,cam.z,dx,dy,dz,g.range);
  for(const e of ents)if(!e.dead&&(e.team==='enemy'||e.team==='civil')&&netPuedeDañar(e)){
   const t=e.net?raySphere(cam.x,cam.y,cam.z,dx,dy,dz,e.x,e.y+e.h*.5,e.z,Math.max(e.r*.9,e.h*.45)):rayCriatura(e,cam.x,cam.y,cam.z,dx,dy,dz,bt);
   if(t>=0&&t<bt){bt=t;best=e}
  }
  let bv=null;for(const v of vehs)if(v!==P.veh&&!v.wreck){const t=raySphere(cam.x,cam.y,cam.z,dx,dy,dz,v.x,(v.y||0)+.9,v.z,v.r*1.3);if(t>=0&&t<bt){bt=t;bv=v;best=null}}
  const ex=cam.x+dx*bt,ey=cam.y+dy*bt,ez=cam.z+dz*bt,fx=g.fx?[g.fx]:[];
  if(best){dmgEnt(best,g.dmg,fx,'player');if(!best.net)G.hitT=.12;sfx('hit');burst(ex,ey,ez,4,3,.35,.1,[0xff4a3a],10)}else{burst(ex,ey,ez,3,2.5,.35,.1,[0xdddddd,0xaaaaaa],10);if(bv)dmgVeh(bv,g.dmg*(g.proj==='flame'?.5:1.3),'player');else if(bt<g.range&&ey>.3&&g.proj!=='melee'){const pp=propAt(ex,ey,ez);if(pp)dmgProp(pp,g.dmg*(g.proj==='flame'?.5:2));hurtBuildings(ex,ey,ez,1.1,g.dmg*(g.proj==='flame'?.25:1.6))}}
  if(g.proj==='flame'){for(let q=0;q<3;q++)emit(m[0],m[1],m[2],f[0]*9+(rnd()-.5)*2,f[1]*9+(rnd()-.5)*2,f[2]*9+(rnd()-.5)*2,.45,.35,[0xff9a2a,0xffd36a,0xff4a1a][q],-1);if(best)best.burn=3.5}
  else tracers.push({a:m,b:[ex,ey,ez],t:.07,c:ELCOL[g.fx||'none'],w:g.fx?.045:.03});
  if(g.fx==='explosivo'&&best==null&&bt<g.range)explode(ex,ey,ez,2.5,g.dmg*.8,'player')}}
function reload(){{const it=slots[sel];if(!P.veh&&it&&it.kind==='weapon'&&it.gun){if(it.gun.proj==='build'){cycleShape();return}if(it.gun.proj==='portal'){clearPortals();return}}}
 const src=P.veh&&P.veh.gun?P.veh:(slots[sel]&&slots[sel].kind==='weapon'?slots[sel]:null);if(!src){return}const g=src.gun||src.it.gun;if(g.ammoMax<=0||src.ammo>=g.ammoMax)return;if(G.energy<10){toast('Necesitas 10 de energía');return}G.energy-=10;src.ammo=g.ammoMax;slotUI();sfx('ready');toast('Recargado')}
function dropItem(){if(slots[sel]){toast('Descartaste '+slots[sel].name);slots[sel]=null;refreshVM();slotUI()}}

/* ===== sistema de creación ===== */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function requestCreate(text,fromVoice,forja=null){
 text=(text||'').trim().slice(0,70);
 if(!text||G.state!=='play')return;
 if(creating){toast('Espera: ya estoy montando algo');return}
 const solicitud={phase:'think',text,t:0,forja};
 creating=solicitud;ac();stat('<b class="dot"></b> ENTENDIENDO',esc('“'+text+'”'));
 await wait(380);
 if(creating!==solicitud)return;
 let it;
 try{it=localItem(text)}catch(e){LOGE(e)}
 const valida=it&&(!forja||(netCoopForjaActiva(forja)&&it.kind===forja.clase&&
  (it.kind!=='weapon'||it.gun?.dmg>0&&!['build','portal'].includes(it.gun.proj))));
 if(!valida){
  creating=null;stat('');
  if(forja&&netCoopForjaActiva(forja)){
   netCoopEnviar('cancelar',{intento:forja.intento});
   toast(forja.clase==='weapon'?'La misión necesita un arma que haga daño.':'La misión necesita un vehículo.');
  }else if(!forja)toast('Escribe qué quieres crear, por ejemplo «moto de hielo» o «sorpresa»');
  return;
 }
 if(!forja&&G.energy<it.cost){
  creating=null;stat('');toast(`Energía insuficiente: necesitas ${it.cost} (tienes ${Math.floor(G.energy)})`);return;
 }
 if(!forja)G.energy-=it.cost;
 try{startBuild(it,forja?'CREANDO JUNTOS':'MONTANDO',null,forja)}
 catch(e){
  creating=null;stat('');LOGE(e);
  if(forja&&netCoopForjaActiva(forja))netCoopEnviar('cancelar',{intento:forja.intento});
  else if(!forja)G.energy=Math.min(100,G.energy+it.cost);
 }
}
function startFusion(a,b){const A=slots[a],B=slots[b];fusing=-1;if(creating){toast('Espera: ya estoy montando algo');slotUI();return}
 let it;try{it=fuse(A,B,null)}catch(e){console.error(e);toast('Esa fusión no se pudo');slotUI();return}
 if(G.energy<it.cost){toast(`Energía insuficiente: fusionar cuesta ${it.cost}`);slotUI();return}G.energy-=it.cost;
 creating={phase:'build',fuse:[a,b]};startBuild(it,'FUSIONANDO',[a,b])}
function startBuild(it,label,fuseSlots,forja=null){ensureMeshes(it);const n=it.ext.n,order=[];
 it.parts.forEach(p=>p.boxes.forEach(b=>order.push(b)));order.sort((p,q)=>p[1]-q[1]);
 creating={phase:'build',it,label,t:0,dur:clamp(1.3+n*.035,1.6,4),order,fuse:fuseSlots,forja};slotUI()}
function updCreate(dt){const c=creating;if(!c)return;
 if(c.phase==='build'&&c.it){c.t+=dt;const p=clamp(c.t/c.dur,0,1);stat(`${c.label} ${esc(c.it.name.toUpperCase())} ${Math.floor(p*100)}%`,`<span class="bar2"><i style="width:${p*100}%"></i></span>`);
  if(((c.t*14)|0)!==(((c.t-dt)*14)|0))sfxp('build',p);
  if(p>=1){const it=c.it;if(c.forja){creating=null;stat('');netCoopResultado(it,c.forja);return}G.lastMade=it;if(c.fuse){const[a,b]=c.fuse;const lo=Math.min(a,b),hi=Math.max(a,b);slots[lo]=it;slots[hi]=null;sel=lo}else giveItem(it);refreshVM();slotUI();
   const h=holoPos();burst(cam.x+h[0],cam.y+h[1],cam.z+h[2],20,3,.7,.12,[0x9fd0ff,0xffffff,0xff9a2a],2);sfx('ready');toast(`¡Listo: ${it.name}!`+(it.kind==='creature'?' · FUEGO para invocar':it.kind==='weapon'?' · FUEGO para disparar':it.kind==='vehicle'?' · FUEGO para colocar':it.kind==='struct'?' · FUEGO para construir':' · FUEGO para usar'));creating=null;stat('')}}}
function holoPos(){const f=fwdV(),r=[Math.cos(cam.yaw),0,-Math.sin(cam.yaw)];return[f[0]*1.4-r[0]*.5,f[1]*1.4,f[2]*1.4-r[2]*.5]}
/* voz y texto */
let voiceFails=0,lastVoice='';
function voiceMsg(code){return({'not-allowed':'Permiso de micrófono denegado. Actívalo en Ajustes del teléfono, o escribe con el micrófono de tu teclado.','service-not-allowed':'Este navegador no deja usar la voz aquí (suele pasar en apps). Usa el micrófono de tu teclado en la caja.','no-speech':'No te oí. Acércate al micrófono y habla.','audio-capture':'No encuentro micrófono.','network':'La voz necesita internet (el reconocimiento va por la red).','language-not-supported':'Idioma no soportado, pruebo otro.','aborted':''})[code]||'La voz falló ('+code+'). Escribe en la caja.'}
function listen(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR||!window.isSecureContext&&location.protocol!=='file:'&&location.hostname!=='localhost'){toast('Aquí no hay voz del navegador: escribe, y usa el micrófono 🎤 de tu teclado');openMk();return}
 if(listening||creating)return;const langs=['es-419','es-ES','es-MX'];const r=new SR();r.lang=langs[voiceFails%3];r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
 let got=false,txt='';listening=true;lastVoice='';stat('<b class="dot"></b> ESCUCHANDO','Di qué quieres crear…');
 const fin=(ok)=>{if(!listening&&!ok)return;listening=false;clearTimeout(tm0);try{r.abort()}catch(e){LOGE(e)}};
 const tm0=setTimeout(()=>{if(listening){try{r.stop()}catch(e){LOGE(e)}}},9000);
 r.onresult=e=>{txt='';let isF=false;for(let i=0;i<e.results.length;i++){txt+=e.results[i][0].transcript+' ';if(e.results[i].isFinal)isF=true}txt=txt.trim();lastVoice=txt;stat('<b class="dot"></b> ESCUCHANDO','“'+esc(txt)+'”');
  if(isF&&!got){got=true;voiceFails=0;listening=false;clearTimeout(tm0);try{r.stop()}catch(x){LOGE(x)}requestCreate(txt,true)}};
 r.onerror=e=>{clearTimeout(tm0);if(got)return;listening=false;stat('');const m=voiceMsg(e.error);if(e.error!=='aborted'){voiceFails++;toast(m);if(e.error==='not-allowed'||e.error==='service-not-allowed'||voiceFails>=2)setTimeout(openMk,700)}};
 r.onend=()=>{clearTimeout(tm0);if(listening){listening=false;stat('');if(!got){if(lastVoice){got=true;requestCreate(lastVoice,true)}else{voiceFails++;toast(voiceMsg('no-speech'));if(voiceFails>=2)setTimeout(openMk,700)}}}};
 try{r.start()}catch(e){listening=false;stat('');voiceFails++;toast('No pude abrir el micrófono. Usa la caja de texto.');openMk()}}
const mk=$('#mk'),ti=$('#ti');
function openMk(){if(G.state!=='play'||typing)return;typing=true;document.body.classList.add('uiopen');mk.classList.remove('hide');for(const k in keys)keys[k]=false;firing=false;setTimeout(()=>ti.focus(),10)}
function closeMk(){const h=$('#hint');if(h)h.textContent='';typing=false;document.body.classList.remove('uiopen');mk.classList.add('hide');ti.blur();ti.value=''}
