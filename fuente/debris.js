/* ---- fragmentos físicos ---- */
const DB=[];
function spawnDebris(cx,cy,cz,w,h,d,col,n,spd){for(let k=0;k<n;k++){if(DB.length>=300)DB.shift();const s=.25+rnd()*Math.min(1.6,Math.max(w,h,d)*.18);DB.push({x:cx+(rnd()-.5)*w,y:Math.max(.3,cy+(rnd()-.5)*h),z:cz+(rnd()-.5)*d,vx:(rnd()-.5)*spd,vy:2+rnd()*spd*.7,vz:(rnd()-.5)*spd,ry:rnd()*6.28,rx:rnd()*6.28,wy:(rnd()-.5)*9,wx:(rnd()-.5)*9,sx:s*(.6+rnd()*.8),sy:s*(.4+rnd()*.7),sz:s*(.6+rnd()*.8),c:rgb(shade(col,.6+rnd()*.7)),l:12+rnd()*8,rest:0})}}
function updDebris(dt){for(let i=DB.length-1;i>=0;i--){const b=DB[i];b.l-=dt;if(b.l<=0){DB.splice(i,1);continue}if(b.rest)continue;b.vy-=22*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.ry+=b.wy*dt;b.rx+=b.wx*dt;const gh=b.sy*.5;
 if(b.y<gh){b.y=gh;if(Math.abs(b.vy)<2){b.vy=0;b.vx*=.6;b.vz*=.6;b.wy*=.6;b.wx*=.6;if(Math.hypot(b.vx,b.vz)<.4){b.rest=1;b.rx=0}}else{b.vy*=-.3;b.vx*=.7;b.vz*=.7;b.wy*=.6;b.wx*=.6}}}}
function drawDebris(){for(const b of DB){if(behind(b.x,b.z,6))continue;const k=Math.min(1,b.l/2);trs(Mt,b.x,b.y,b.z,b.ry,b.rx,b.sx*k,b.sy*k,b.sz*k);gl.uniformMatrix4fv(U.uM,false,Mt);setU(0,0,1,b.c[0],b.c[1],b.c[2],0);unitBox.draw()}}
/* ---- tiendas con interior ---- */
const SHOPS=new Map();let inShop=null;
const pbb=(G,x,y,z,w,h,d,c)=>box(G,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,c,{lo:1,bot:true});
function shop(PG,boxes,key,x,z,w,d,col,dir,tp){const t=.5,H=3.7,gw=2.7,y=.16,zb=z-dir*(d/2-t/2),zf=z+dir*(d/2-t/2);
 pbb(PG,x,y,z,w,.12,d,0xd9cdb8);
 pbb(PG,x,y,zb,w,H,t,col);pbb(PG,x-(w/2-t/2),y,z,t,H,d-2*t,col);pbb(PG,x+(w/2-t/2),y,z,t,H,d-2*t,col);
 const sw=(w-gw)/2;pbb(PG,x-gw/2-sw/2,y,zf,sw,H,t,col);pbb(PG,x+gw/2+sw/2,y,zf,sw,H,t,col);pbb(PG,x,y+2.9,zf,gw,H-2.9,t,col);
 pbb(PG,x,y+H,z,w+.5,.4,d+.5,shade(col,.7));
 pbb(PG,x,y+H+.5,zf+dir*.3,Math.min(w-1,4.4),.9,.18,SHOPT[tp||0].c);pbb(PG,x,y+H+.55,zf+dir*.42,Math.min(w-1.4,3.8),.6,.06,0xfff2c8);
 pbb(PG,x-w*.18,y+.12,z+dir*.4,w*.5,1.05,.9,0x8a5a36);pbb(PG,x-w*.18,y+1.17,z+dir*.4,w*.5+.1,.1,1.1,0xd8b078);
 const GC=[0xe0412f,0x3fb04a,0x2f7de0,0xf5d23a,0xf0a0c8];
 for(let k=-1;k<=1;k++){const sx=x+k*(w*.27);pbb(PG,sx,y+.12,zb+dir*.55,1.6,2.3,.6,0x6a4a2a);for(let s=0;s<3;s++)for(let g=0;g<3;g++)pbb(PG,sx-.5+g*.5,y+.35+s*.7,zb+dir*.92,.34,.4,.34,GC[(s*3+g+k+5)%5])}
 pbb(PG,x,y+H-.12,z,1.2,.12,1.2,0xfff2a8);
 const R={x0:x-w/2+t,x1:x+w/2-t,z0:z-d/2+t,z1:z+d/2-t,t:tp||0,door:[x,zf+dir*3.2],yaw:dir>0?0:Math.PI};SHOPS.set(key,R);
 boxes.push({x0:x-w/2,x1:x+w/2,z0:Math.min(zb,zb)-t/2,z1:zb+t/2,h:H},{x0:x-w/2,x1:x-w/2+t,z0:z-d/2,z1:z+d/2,h:H},{x0:x+w/2-t,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:H},
  {x0:x-w/2,x1:x-gw/2,z0:zf-t/2,z1:zf+t/2,h:H},{x0:x+gw/2,x1:x+w/2,z0:zf-t/2,z1:zf+t/2,h:H},{x0:x-w*.18-w*.25,x1:x-w*.18+w*.25,z0:z+dir*.4-.45,z1:z+dir*.4+.45,h:1.3})}
function updShops(dt){let s=null;for(const[k,R]of SHOPS)if(P.x>R.x0&&P.x<R.x1&&P.z>R.z0&&P.z<R.z1&&P.y<2.5&&!P.veh){s=k;break}
 if(s){if(inShop!==s)toast(SHOPT[SHOPS.get(s).t].k==='l'?'ARCHIVO DEL VERBO · toca COMPRAR para abrir tu diario de Fragmentos':SHOPT[SHOPS.get(s).t].n+' · toca COMPRAR · aquí también te curas',3500);try{for(const sl of slots){const g=sl&&(sl.gun||(sl.it&&sl.it.gun));if(g&&g.ammoMax>0&&sl.ammo<g.ammoMax)sl.ammo=Math.min(g.ammoMax,sl.ammo+dt*6)}}catch(e){LOGE(e)}P.hp=Math.min(100,P.hp+dt*14);G.energy=Math.min(100,G.energy+dt*25)}inShop=s}

function civFight(e){e.team='enemy';e.idle=0;e.fleeT=0;e.stay=false;e.talking=false;e.dmg=Math.max(e.dmg||0,7);e.cd=.5;e.spd=Math.max(e.spd||0,5);if(rnd()<.45&&typeof GUNS!=='undefined'){e.gun={...GUNS.pistola,dmg:6,range:38,rate:1.2};}toast((e.name||'Un civil')+' se defiende'+(e.gun?' con un arma':'')+'!',2200);G.rep=(G.rep||0)-2}
/* ---- tipos de tienda ---- */
const SHOPT=[{n:'ARMERÍA',p:200,k:'w',ids:['pistola','subfusil','ametralladora','escopeta','francotirador','rifle','revolver','laser','plasma','ballesta','tesla','sable_luz'],c:0xff5a3a},
 {n:'CONCESIONARIO',p:260,k:'v',ids:['auto','moto','jeep','camion','bicicleta','autobus','tractor','helicoptero','avion','ovni','cohete'],c:0x3a8aff},
 {n:'MASCOTAS',p:120,k:'a',ids:['perro','gato','conejo','zorro','lobo','loro'],c:0x3acf6a},
 {n:'SUPERMERCADO',p:50,k:'h',ids:['botiquin'],c:0x7aff4a},
 {n:'FARMACIA',p:70,k:'h',ids:['botiquin'],c:0xffffff},
 {n:'TIENDA DE TODO',p:90,k:'w',ids:['bomba','granada','botiquin','pistola_portales','constructor','reductor','antigravedad'],c:0xf5c23a}];
function buyShop(){if(!inShop)return;const R=SHOPS.get(inShop),T=SHOPT[R.t];if((G.money||0)<T.p){toast('Necesitas $'+T.p+' · tienes $'+(G.money||0),2200);return}
 const ids=T.ids.filter(i=>BASES[i]);if(!ids.length)return;const id=ids[(rnd()*ids.length)|0];let it;try{it=makeItem(id,{})}catch(e){toast('No hay stock ahora');return}
 G.money-=T.p;sfx('ready');if(T.k==='h'){P.hp=100;G.energy=100;toast('Comida y medicinas: salud y energía al máximo · −$'+T.p,2600);return}
 if(T.k==='w'||it.kind==='weapon'||it.kind==='consumable'){giveItem(it);toast('Compraste: '+it.name+' · −$'+T.p,2600)}
 else if(T.k==='v'){const v=makeVeh(it,R.door[0],R.door[1],R.yaw,{pop:.5});vehs.push(v);toast('Compraste: '+it.name+' · está en la puerta · −$'+T.p,3000)}
 else{const e=spawnEnt(it,'ally',R.door[0],R.door[1],1);e.name=null;toast('Tu nueva mascota: '+it.name+' · −$'+T.p,2800)}}
