/* ===== juego5: combate cuerpo a cuerpo con sensación, bloqueo/parada, hitos por barrio, mapa ===== */
/* ---- herrería ---- */
SHOPT.push({n:'HERRERÍA',p:140,k:'w',ids:['espada','katana','hacha','martillo','lanza','tridente','daga','garrote','motosierra','latigo','sable_luz','bola_demolicion'],c:0xcfd6de});SHOPFIX['1,1']=SHOPT.length-1;
SHOPT[0].ids.push('katana','hacha');
/* ---- parada de tiempo al golpear ---- */
{const f=update;update=function(dt){if(G.hs>0){G.hs-=dt;dt*=.12}return f(dt)}}
{const s=document.createElement('style');s.textContent='#blk{position:fixed;inset:0;pointer-events:none;z-index:30;box-shadow:inset 0 0 60px 12px #5fd0ff99;opacity:0;transition:opacity .12s}#blk.on{opacity:1}#blk.p{box-shadow:inset 0 0 90px 24px #ffffffcc}';document.head.appendChild(s)}
const blkEl=el0('blk');
const isMel=it=>it&&it.kind==='weapon'&&it.gun&&it.gun.proj==='melee';
let pvs=0;
{const f=updEvents;updEvents=function(dt){f(dt);if(G.state!=='play'||G.paused)return;
 if(G.blockT>0){G.blockT-=dt;G.parryT-=dt;if(G.blockT<=0)blkEl.className=''}if(G.blockCd>0)G.blockCd-=dt;
 const it=slots[sel];
 if(isMel(it)&&vmSwing>.95&&pvs<=.95){const fw=fwdV(),g=it.gun;let hits=0;
  for(const e of ents){if(e.team!=='enemy'&&e.team!=='civil')continue;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d<g.range+e.r&&(dx*fw[0]+dz*fw[2])/Math.max(d,.01)>.35){hits++;if(!e.boss&&!(e.it&&e.it.titan)){e.x+=dx/Math.max(d,.1)*1.4;e.z+=dz/Math.max(d,.1)*1.4}}}
  const cols=g.fx==='rayo'?[0x9fe8ff,0xffffff]:g.fx==='fuego'?[0xff8a2a,0xffd060]:[0xe6ecf4,0xc0c8d4];
  for(let k=0;k<9;k++){const a=-.9+k*.225,ya=Math.atan2(fw[0],fw[2])+a,r=g.range*(.55+.35*Math.random());emit(P.x+Math.sin(ya)*r,P.y+1.25-Math.abs(a)*.25,P.z+Math.cos(ya)*r,fw[0]*3,0,fw[2]*3,.22,.1,cols[k&1],0)}
  if(hits){G.hs=.07;G.shake=Math.min(1,(G.shake||0)+.3);vibr(25);const q=ents.find(e=>e.team==='enemy'&&Math.hypot(e.x-P.x,e.z-P.z)<g.range+1);if(q)burst(q.x,(q.y||0)+1,q.z,6,4,.4,.1,[0xffe27a,0xffffff],14)}}
 pvs=vmSwing}}
function block(){if((G.blockCd||0)>0||P.veh)return;G.blockT=.7;G.parryT=.22;G.blockCd=1.2;blkEl.className='on p';setTimeout(()=>{if(G.blockT>0&&G.parryT<=0)blkEl.className='on'},230);sfx('swing')}
{const f=altFire;altFire=function(){const it=slots[sel];if(G.state==='play'&&!typing&&!inShop&&!P.veh&&isMel(it))return block();return f()}}
{const f=hurtP;hurtP=function(d){if(G.blockT>0&&d>0){if(G.parryT>0){sfx('hit');G.shake=Math.min(1,(G.shake||0)+.5);G.hs=.09;vibr([20,30,20]);toast('¡PARADA!',700);for(const e of ents)if(e.team==='enemy'&&Math.hypot(e.x-P.x,e.z-P.z)<6){const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;e.x+=dx/l*3;e.z+=dz/l*3;dmgEnt(e,12+UP.dmg*3,[],'player')}burst(P.x,P.y+1.2,P.z,12,6,.4,.1,[0xffffff,0x9fe8ff],12);return}burst(P.x,P.y+1.2,P.z,5,3,.3,.08,[0x9fe8ff],12);d*=.25}return f(d)}}
{const b=document.getElementById('tAlt');}
/* ---- hitos por barrio ---- */
const LMK=[];
const LMN=['CHIMENEA GRANDE','MIRADOR DEL ÁRBOL','TORRE DEL RELOJ','ARCO DEL MERCADO','TORRE CRISTAL'];
function landmarkChunk(i,j,sync,k){const WG=new GB(),PG=new GB(),boxes=[],cx=i*BLK,cz=j*BLK,T=[0x8a5a36,0x4ab04a,0x6cc04a],solid=(x,z,w,d,h)=>boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});
 pb(PG,cx,0,cz,LOT+2,.16,LOT+2,0xc3ced9);pb(PG,cx,.16,cz,LOT-2,.06,LOT-2,k===1?0x6cc04a:0xd9d2c0);
 if(k===0){pb(PG,cx,.2,cz-7,7,3,7,0x8a5a4a);for(let s=0;s<10;s++)pb(PG,cx,3.2+s*3.6,cz-7,3.6-s*.2,3.6,3.6-s*.2,s%3===0?0xc0392b:0xd9d2c8);pb(PG,cx,39.4,cz-7,3.2,.5,3.2,0x222);solid(cx,cz-7,7,7,40);
  tanqueSc(PG,cx+9,.16,cz+5);tanqueSc(PG,cx+9,.16,cz-3);solid(cx+9,cz+1,3,10,3);for(const[x,z,c]of[[-9,6,0xc0392b],[-9,9.4,0x2c6fb3],[-5,10,0xd4a017]])if(pOK(cx+x,cz+z,2.8,'cont')){contSc(PG,cx+x,cz+z,3,1.25,2.6,c);solid(cx+x,cz+z,3,1.3,2.7)}}
 else if(k===1){treeSc(PG,cx,cz,3.4,T);solid(cx,cz,2,2,12);fuenteSc(PG,cx+10,cz+9,.8);solid(cx+10,cz+9,4.4,4.4,1);for(let n=0;n<6;n++){const a=n*1.047,x=cx+Math.cos(a)*6,z=cz+Math.sin(a)*6;benchSc(PG,x,z,-a+1.57)}for(let n=0;n<8;n++){const a=n*.785+.3;bushSc(PG,cx+Math.cos(a)*10.5,cz+Math.sin(a)*10.5,T[1],1)}}
 else if(k===2){const S=0xe8d4a8;pb(PG,cx,.16,cz,7,10,7,0xd9b48a);pb(PG,cx,10.1,cz,5.2,15,5.2,S);pb(PG,cx,25,cz,6,.7,6,0xb5654a);for(const[dx,dz,w,d]of[[0,2.7,3.4,.25],[0,-2.7,3.4,.25],[2.7,0,.25,3.4],[-2.7,0,.25,3.4]]){pb(PG,cx+dx,21.5,cz+dz,w,3.4,d,0xffffff);pb(PG,cx+dx*1.02,23.1,cz+dz*1.02,d>.3?.18:.3,1.5,w>.3?.18:.3,0x222)}
  for(let s=0;s<6;s++)pb(PG,cx,25.7+s*1.3,cz,5-s*.8,1.3,5-s*.8,0xb5654a);pb(PG,cx,33.6,cz,.2,3,.2,0x333);solid(cx,cz,7,7,30);fuenteSc(PG,cx+10,cz-9,.7);solid(cx+10,cz-9,4,4,1);for(let n=0;n<4;n++)benchSc(PG,cx-10,cz-8+n*5,Math.PI/2)}
 else if(k===3){for(const sx of[-8,8]){pb(PG,cx+sx,.2,cz,2,15,2,0xd0d6de);solid(cx+sx,cz,2,2,15)}pb(PG,cx,15,cz,19,2.6,1.4,0xf06aa8);pb(PG,cx,15.3,cz+.75,16,1.6,.1,0xfff2c8);for(let n=0;n<7;n++)pb(PG,cx-7.5+n*2.5,17.8,cz,.5,.5,.5,[0xffd23a,0x7ae0ff,0xff6a8a][n%3]);
  for(let n=0;n<6;n++){const x=cx-10+n*4,z=cz+(n%2?8:-8);if(pOK(x,z,2,'p5'))sombrillaSc(PG,x,z,[0xe0412f,0xf5d23a,0x2f7de0,0xf06aa8][n%4]);pb(PG,x,.2,z,1.6,.9,1.1,0x8a5a36)}}
 else{bld(WG,PG,cx,cz,14,14,66,0x5aa0d8);boxes.push({x0:cx-7,x1:cx+7,z0:cz-7,z1:cz+7,h:66.5});pb(PG,cx,66.6,cz,.3,6,.3,0xdd3b3b);for(let n=0;n<4;n++)tree(PG,boxes,cx+(n<2?-12:12),cz+(n%2?12:-12),.9)}
 for(const[x,z]of[[-15,12],[15,12]])if(pOK(cx+x,cz+z,5.4,'lamp'))lampPost(PG,cx+x,cz+z,0);
 if(!LMK.some(m=>m.i===i&&m.j===j))LMK.push({i,j,x:cx,z:cz,n:LMN[k]});
 return mkChunk(i,j,sync,boxes,WG,PG)}
{const f=openRadar;openRadar=function(dot){f(dot);for(const m of LMK)dot(m.x,m.z,'#ffffff',5)}}
{const f=zoneAt;zoneAt=function(x,z){const i=Math.round(x/BLK),j=Math.round(z/BLK),m=LMK.find(q=>q.i===i&&q.j===j);return m?m.n:f(x,z)}}
/* ---- mapa completo ---- */
const BCl={0:'#7d8793',1:'#e9c4b8',2:'#c9a27a',3:'#e0563c',4:'#5aa0d8'};
function openMapa(){if(G.state!=='play'||typing||document.getElementById('mapo'))return;const W=Math.min(innerHeight-70,innerWidth*.6,420),N=2*HALF+1,cs=W/N;
 const el=document.createElement('div');el.id='mapo';el.style.cssText='position:fixed;inset:0;z-index:75;background:#070b14ee;display:flex;gap:16px;align-items:center;justify-content:center;color:#fff;font:600 12px sans-serif';
 el.innerHTML='<canvas width="'+W+'" height="'+W+'" style="border:2px solid #ff9a3a;border-radius:6px"></canvas><div style="max-width:200px;line-height:1.7"><b style="letter-spacing:.2em;color:#ff9a3a">MAPA DE HÁLITO</b><br><span style="color:#ffd23a">■</span> Tienda<br><span style="color:#b06aff">■</span> Archivo<br><span style="color:#fff">★</span> Hito<br><span style="color:#ff4a3a">●</span> Misión<br><span style="color:#6bff9a">▲</span> Tú<br><br><span style="opacity:.7">Toca para cerrar</span></div>';document.body.appendChild(el);
 G.paused=true;typing=true;document.body.classList.add('uiopen');const x=el.querySelector('canvas').getContext('2d');
 const px=wx=>((wx/BLK+HALF+.5)/N)*W;
 for(let i=-HALF;i<=HALF;i++)for(let j=-HALF;j<=HALF;j++){let c;const edge=Math.max(Math.abs(i),Math.abs(j))>=HALF;if(edge)c='#e9d9a8';else{const bo=bioOf(i,j);c=bo==='agua'?'#4f93c9':bo==='parque'?'#6fbf5a':bo==='bosque'?'#4a8a4a':bo==='campo'?'#8ab86a':bo==='industria'?'#7d8793':bo==='residencial'?'#e9c4b8':BCl[BAR.indexOf(barrio(i,j))]}
  x.fillStyle=c;x.fillRect((i+HALF)*cs,(j+HALF)*cs,cs-1,cs-1);const tp=edge?undefined:shopTp(i,j);if(tp!==undefined){x.fillStyle=tp===6?'#b06aff':'#ffd23a';x.fillRect((i+HALF)*cs+cs*.3,(j+HALF)*cs+cs*.3,cs*.4,cs*.4)}
  if(!edge&&lmAt(i,j)>=0){x.fillStyle='#fff';x.font=(cs*.8|0)+'px sans-serif';x.textAlign='center';x.fillText('★',(i+HALF+.5)*cs,(j+HALF+.8)*cs)}}
 x.fillStyle='#fff';x.fillRect(px(0)-3,px(0)-3,6,6);
 const mt=(typeof missionTarget==='function')?missionTarget():null;if(mt){x.fillStyle='#ff4a3a';x.beginPath();x.arc(px(mt.x),px(mt.z),5,0,7);x.fill()}
 x.save();x.translate(px(P.x),px(P.z));x.rotate(-P.yaw);x.fillStyle='#6bff9a';x.beginPath();x.moveTo(0,-7);x.lineTo(-5,5);x.lineTo(5,5);x.fill();x.restore();
 const close=()=>{el.remove();G.paused=false;typing=false;document.body.classList.remove('uiopen');try{requestLock()}catch(e){}};el.addEventListener('click',close)}
{const b=document.getElementById('tMap');if(b)b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();openMapa()})}
addEventListener('keydown',e=>{if(e.code==='KeyM'&&!typing)openMapa()});

/* pulido visual: viñeta */
(function(){const st=document.createElement('style');st.textContent='#vig{position:fixed;inset:0;pointer-events:none;z-index:3;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 58%,rgba(0,0,0,.36) 100%)}';document.head.appendChild(st);const v=document.createElement('div');v.id='vig';document.body.appendChild(v)})();
