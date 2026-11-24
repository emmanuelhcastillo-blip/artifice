/* ===== ESPACIO: mapa espacial con física propia (inercia, sin gravedad) ===== */
const SP={on:false,bodies:[],ast:[],gems:[],vel:[0,0,0],got:0,land:null,sphere:null,rock:null,t:0};
function mkSphere(rough,seed){const g=new GB(),A=26,B=40;const hs=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233+seed*37.7)*43758.5453;return s-Math.floor(s)};
 const rd=(la,lo)=>1+(rough?(hs(Math.round(la*6),Math.round(lo*6))-.5)*rough+(hs(Math.round(la*13),Math.round(lo*13))-.5)*rough*.5:0);
 for(let a=0;a<=A;a++){const la=a/A*PI;for(let b=0;b<=B;b++){const lo=b/B*PI*2,nx=Math.sin(la)*Math.cos(lo),ny=Math.cos(la),nz=Math.sin(la)*Math.sin(lo),r=rd(la,lo>6.2?0:lo);
  g.p.push(nx*r,ny*r,nz*r);g.n.push(nx,ny,nz);const v=.55+.45*hs(Math.round(la*9),Math.round(((b%B)/B)*PI*2*9));g.c.push(v,v,v);g.u.push(0,0)}}
 for(let a=0;a<A;a++)for(let b=0;b<B;b++){const i0=a*(B+1)+b,i1=i0+B+1;g.i.push(i0,i0+1,i1,i0+1,i1+1,i1)}
 return g.mesh()}
function spaceInit(from){if(!SP.sphere){SP.sphere=mkSphere(0,1);SP.rock=mkSphere(.55,5)}
 const r=mul32(7777);SP.bodies=[];const n=WORLDS.length;
 for(let i=0;i<n;i++){const a=i*2.1+.5,d=2600+i*900+r()*500,R=260+r()*300;SP.bodies.push({i,n:WORLDS[i].n,x:Math.cos(a)*d,y:(r()-.5)*900,z:Math.sin(a)*d,R,col:WORLDS[i].gnd,sky:WORLDS[i].hz,rot:r()*6,sp:(r()-.5)*.05})}
 SP.sun={x:-9000,y:2200,z:-6000,R:1100};
 SP.ast=[];for(let i=0;i<260;i++){const b=SP.bodies[(r()*n)|0],a=r()*6.283,u=r()*2-1,d=b.R*(1.6+r()*5),s=Math.sqrt(1-u*u);SP.ast.push({x:b.x+Math.cos(a)*s*d,y:b.y+u*d*.6,z:b.z+Math.sin(a)*s*d,r:6+r()*r()*60,sx:.7+r()*.6,sz:.7+r()*.6,ry:r()*6,hp:1})}
 SP.gems=[];for(let i=0;i<40;i++){const b=SP.bodies[(r()*n)|0],a=r()*6.283,d=b.R*(1.4+r()*3);SP.gems.push({x:b.x+Math.cos(a)*d,y:b.y+(r()-.5)*b.R,z:b.z+Math.sin(a)*d,got:0})}
 const h=SP.bodies[from]||SP.bodies[0],v=P.veh;v.x=h.x+h.R*2.4;v.y=h.y+h.R*.3;v.z=h.z;P.yaw=Math.PI/2;P.pitch=0;SP.vel=[0,0,0];SP.got=0;SP.land=null;SP.foes=[];SP.foeT=2;SP.on=true;G.inSpace=true;SP.home=from;
 cam.far=60000;cam.near=1;toast('ESPACIO · joystick acelera · arrastra para girar · SALTO sube · acércate a un planeta para aterrizar · FUEGO dispara láser',6500)}
function leaveSpace(idx){SP.on=false;G.inSpace=false;SP.land=null;cam.far=420;cam.near=.1;enterWorld(idx)}
function spaceUpdate(dt){G.time+=dt;if(G.warp)updWarp(dt);SP.t+=dt;const v=P.veh;if(!v){leaveSpace(SP.home||0);return}
 lookApply(dt);const f=fwdV(),k=keys,up=(k.Space||tm.up?1:0)-(k.ShiftLeft||k.ControlLeft?1:0),th=(k.KeyW||tm.y<-.3?1:0)-(k.KeyS||tm.y>.3?.6:0),st=(k.KeyA||tm.x<-.3?1:0)-(k.KeyD||tm.x>.3?1:0);
 P.yaw+=st*1.2*dt;const acc=60+(v.it.st.spd||10)*3,vl=SP.vel;
 vl[0]+=f[0]*th*acc*dt;vl[1]+=(f[1]*th*acc+up*40)*dt;vl[2]+=f[2]*th*acc*dt;const dr=Math.exp(-(th?.12:.35)*dt);vl[0]*=dr;vl[1]*=dr;vl[2]*=dr;
 const sp=Math.hypot(vl[0],vl[1],vl[2]),mx=420;if(sp>mx){const q=mx/sp;vl[0]*=q;vl[1]*=q;vl[2]*=q}
 v.x+=vl[0]*dt;v.y+=vl[1]*dt;v.z+=vl[2]*dt;v.yaw=P.yaw;v.speed=sp;
 let near=null,nd=1e9;
 for(const b of SP.bodies){b.rot+=b.sp*dt;const dx=v.x-b.x,dy=v.y-b.y,dz=v.z-b.z,d=Math.hypot(dx,dy,dz)-b.R;if(d<nd){nd=d;near=b}
  if(d<4&&!SP.land){const nx=dx/(d+b.R),ny=dy/(d+b.R),nz=dz/(d+b.R),vn=vl[0]*nx+vl[1]*ny+vl[2]*nz;if(vn<0){vl[0]-=nx*vn*1.5;vl[1]-=ny*vn*1.5;vl[2]-=nz*vn*1.5}}}
 if(near&&nd<90&&!SP.land){SP.land={t:0,idx:near.i};toast('Aterrizando en '+near.n.toUpperCase()+'…',2500)}
 for(const a of SP.ast){if(a.hp<=0)continue;const dx=v.x-a.x,dy=v.y-a.y,dz=v.z-a.z,d=Math.hypot(dx,dy,dz),R=a.r+3.5;if(d<R){const nx=dx/d,ny=dy/d,nz=dz/d,vn=vl[0]*nx+vl[1]*ny+vl[2]*nz;if(vn<0){vl[0]-=nx*vn*1.6;vl[1]-=ny*vn*1.6;vl[2]-=nz*vn*1.6}
   v.x=a.x+nx*R;v.y=a.y+ny*R;v.z=a.z+nz*R;if(Math.abs(vn)>25&&(!SP.hitT||SP.t-SP.hitT>.5)){SP.hitT=SP.t;hurtP(Math.min(25,Math.abs(vn)*.2));G.shake=.8}}}
 for(const g of SP.gems){if(g.got)continue;if(Math.hypot(v.x-g.x,v.y-g.y,v.z-g.z)<16){g.got=1;SP.got++;G.money=(G.money||0)+60;G.score+=30;sfx('ready');toast('Cristal '+SP.got+'/'+SP.gems.length+' · +$60',1200);if(SP.got===SP.gems.length){G.money+=1500;toast('¡Todos los cristales! +$1500',4000)}}}
 if(clicked){clicked=false;sfx('shoot');let best=null,bt=900;for(const a of SP.ast){if(a.hp<=0)continue;const ox=a.x-v.x,oy=a.y-v.y,oz=a.z-v.z,t=ox*f[0]+oy*f[1]+oz*f[2];if(t<0||t>bt)continue;const px=ox-f[0]*t,py=oy-f[1]*t,pz=oz-f[2]*t;if(Math.hypot(px,py,pz)<a.r*1.1){best=a;bt=t}}
  const e=best?bt:700;tracers.push({a:[v.x+f[0]*3,v.y+f[1]*3-1,v.z+f[2]*3],b:[v.x+f[0]*e,v.y+f[1]*e,v.z+f[2]*e],t:.18,c:0x66ffcc,w:.5});
  for(const o of SP.foes){const ox=o.x-v.x,oy=o.y-v.y,oz=o.z-v.z,t=ox*f[0]+oy*f[1]+oz*f[2];if(t<0||t>(best?bt:700))continue;if(Math.hypot(ox-f[0]*t,oy-f[1]*t,oz-f[2]*t)<14){o.hp--;o.hit=.2;sfx('hit');if(o.hp<=0){for(let q=0;q<30;q++)emit(o.x,o.y,o.z,(rnd()-.5)*40,(rnd()-.5)*40,(rnd()-.5)*40,1.2,2,[0xff9a2a,0xffd36a,0x888888][q%3],0);G.money=(G.money||0)+120;G.score+=60;sfx('boom');toast('Nave enemiga destruida · +$120',1500)}break}}
  if(best){best.hp=0;for(let q=0;q<26;q++)emit(best.x+(rnd()-.5)*best.r,best.y+(rnd()-.5)*best.r,best.z+(rnd()-.5)*best.r,(rnd()-.5)*30,(rnd()-.5)*30,(rnd()-.5)*30,1.4,best.r*.12+.5,0x9a8f84,0);G.money=(G.money||0)+15;G.score+=10;sfx('boom')}}
 spaceFoes(dt,v,f);updTracers(dt);updParticles(dt);G.shake=Math.max(0,G.shake-dt*2.2);G.hurtT-=dt;G.hitT-=dt;
 const s=G.shake*.4;cam.x=v.x-f[0]*(v.r*2.6+9)+(rnd()-.5)*s;cam.y=v.y-f[1]*(v.r*2.6+9)+3.2+(rnd()-.5)*s;cam.z=v.z-f[2]*(v.r*2.6+9)+(rnd()-.5)*s;cam.yaw=P.yaw;cam.pitch=clamp(P.pitch,-1.5,1.5);cam.fov=lerp(cam.fov,(78+sp*.03)*PI/180,Math.min(1,dt*4));
 if(SP.land){SP.land.t+=dt;const ov=$('#warp');if(ov)ov.style.opacity=clamp(SP.land.t/1.2,0,1);if(SP.land.t>1.3){const i=SP.land.idx;leaveSpace(i);G.warp={t:1.3,sw:true,t0:1.3};}}
 const sunD=Math.hypot(SP.sun.x-v.x,SP.sun.y-v.y,SP.sun.z-v.z);SUN[0]=(SP.sun.x-v.x)/sunD;SUN[1]=(SP.sun.y-v.y)/sunD;SUN[2]=(SP.sun.z-v.z)/sunD;
 for(const v2 of vehs)if(v2===v)continue;
 if(toastT>0){toastT-=dt;if(toastT<=0)el.toast.classList.remove('on')}
 hudSpace(near,nd,sp)}
function spaceFoes(dt,v,f){SP.foeT-=dt;SP.foes=SP.foes.filter(o=>o.hp>0);
 if(SP.foes.length<4&&SP.foeT<=0){SP.foeT=9;const a=rnd()*6.283,u=rnd()-.5,d=700+rnd()*300;if(!SP.fit){try{SP.fit=makeItem('ovni',{});ensureMeshes(SP.fit);SP.fpr=SP.fit.parts.map(()=>({rx:0,rz:0,sx:1,sy:1,sz:1,ry:0}))}catch(e){SP.fit=null}}
  if(SP.fit)SP.foes.push({x:v.x+Math.cos(a)*d,y:v.y+u*d*.5,z:v.z+Math.sin(a)*d,hp:3,cd:2,yaw:0,hit:0})}
 for(const o of SP.foes){const dx=v.x-o.x,dy=v.y-o.y,dz=v.z-o.z,d=Math.hypot(dx,dy,dz)||1,sp=d>160?120:d<70?-60:0;o.x+=dx/d*sp*dt;o.y+=dy/d*sp*dt;o.z+=dz/d*sp*dt;o.yaw=Math.atan2(-dx,-dz);o.hit=Math.max(0,o.hit-dt);o.cd-=dt;
  if(d<420&&o.cd<=0){o.cd=1.6+rnd();tracers.push({a:[o.x,o.y,o.z],b:[v.x+(rnd()-.5)*8,v.y+(rnd()-.5)*8,v.z+(rnd()-.5)*8],t:.2,c:0xff4a3a,w:.6});if(rnd()<.55){hurtP(6);G.shake=.5;sfx('hurt')}}}}
function hudSpace(near,nd,sp){const set=(k,v,f)=>{if(hc[k]!==v){hc[k]=v;f(v)}};set('hp',Math.ceil(P.hp),v=>{el.hp.style.width=v+'%';el.hpt.textContent=v});set('sc',G.score,v=>el.sc.textContent=v);
 set('wv','ESPACIO',v=>el.wv.textContent=v);set('clk','SIN GRAVEDAD',v=>$('#clk').textContent=v);
 set('inf','$ '+(G.money||0)+' · '+Math.round(sp)+' m/s · '+(near?near.n+' '+Math.round(Math.max(0,nd))+' m':'')+' · 💎'.replace(' · 💎','')+' CRISTALES '+SP.got+'/'+SP.gems.length,v=>$('#inf').textContent=v);
 set('red',G.hurtT>0,v=>el.red.classList.toggle('on',v))}
function renderSpace(){const v=P.veh;{const sd=Math.hypot(SP.sun.x-v.x,SP.sun.y-v.y,SP.sun.z-v.z)||1;SUN[0]=(SP.sun.x-v.x)/sd;SUN[1]=(SP.sun.y-v.y)/sd;SUN[2]=(SP.sun.z-v.z)/sd}gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform1f(U.uDay,1);gl.uniform1f(U.uAmb,.1);gl.uniform3f(U.uCamP,cam.x,cam.y,cam.z);gl.uniform3f(U.uSun,SUN[0],SUN[1],SUN[2]);gl.uniform3f(U.uFogC,0,0,.01);setFog(1e8,2e8);gl.uniform1f(U.uTime,TIME);gl.uniform1i(U.uInst,0);gl.uniform4f(U.uPL,0,0,0,0);gl.uniform1f(U.uBr,0);gl.depthMask(true);
 G.stars=1;setFog(1e5,2e5);drawStars();setFog(1e8,2e8);
 setU(2,0,1,1,.93,.7,0);trs(Mt,SP.sun.x,SP.sun.y,SP.sun.z,0,0,SP.sun.R,SP.sun.R,SP.sun.R);gl.uniformMatrix4fv(U.uM,false,Mt);SP.sphere.draw();
 for(const b of SP.bodies){const c=b.col;setU(0,0,1,Math.min(1.4,c[0]*.8+.15),Math.min(1.4,c[1]*.8+.15),Math.min(1.4,c[2]*.8+.15),0);trs(Mt,b.x,b.y,b.z,b.rot,0,b.R,b.R,b.R);gl.uniformMatrix4fv(U.uM,false,Mt);SP.sphere.draw()}
 gl.uniform1f(U.uAmb,.18);for(const a of SP.ast){if(a.hp<=0)continue;const dx=a.x-cam.x,dz=a.z-cam.z;if(dx*dx+dz*dz>9e6)continue;setU(0,0,1,.62,.58,.54,0);trs(Mt,a.x,a.y,a.z,a.ry+SP.t*.05,0,a.r*a.sx,a.r,a.r*a.sz);gl.uniformMatrix4fv(U.uM,false,Mt);SP.rock.draw()}
 gl.uniform1f(U.uAmb,1);for(const g of SP.gems){if(g.got)continue;const s=3+Math.sin(SP.t*3)*.5;setU(2,0,1,.3,1,.95,0);trs(Mt,g.x,g.y,g.z,SP.t*2,SP.t,s,s*1.6,s);gl.uniformMatrix4fv(U.uM,false,Mt);unitBox.draw()}
 for(const b of SP.bodies){setU(2,0,.16,b.sky[0],b.sky[1],b.sky[2],0);gl.depthMask(false);trs(Mt,b.x,b.y,b.z,0,0,b.R*1.07,b.R*1.07,b.R*1.07);gl.uniformMatrix4fv(U.uM,false,Mt);SP.sphere.draw();gl.depthMask(true)}
 gl.uniform1f(U.uAmb,.6);if(SP.fit)for(const o of SP.foes){setU(0,0,1,1,1,1,o.hit>0?.6:0);trs(Mt,o.x,o.y,o.z,o.yaw,0,3,3,3);drawItem(SP.fit,Mt,SP.fpr,o.hit>0?.6:0)}
 gl.uniform1f(U.uAmb,.5);trs(Mt,v.x,v.y,v.z,P.yaw,clamp(P.pitch,-1.2,1.2),1,1,1);drawItem(v.it,Mt,v.pr,0);gl.uniform1f(U.uAmb,1);
 if(SP.sphere){setU(2,0,.7,.4,1,.9,0);for(const t of tracers)lineBox(t.a,t.b,t.w||.3,t.c,.8)}
 setU(0,0,1,1,1,1,0);drawParticles(pcount)}
