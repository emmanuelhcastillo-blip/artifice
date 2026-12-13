/* ===== ARTÍFICE · parte 5: MUNDO ABIERTO (ciudad grande, gente, misiones, bosques) ===== */
const OPENHALF=10; /* Matanzas: mundo más pequeño y con más detalle */
function mkGround(){const mk=(s,y,col)=>{const g=new GB(),c=rgb(col);g.q([[-s,y,s],[s,y,s],[s,y,-s],[-s,y,-s]],[0,1,0],[c,c,c,c],null);return g.mesh()};
 try{groundM.dispose&&groundM.dispose();sandM.dispose&&sandM.dispose()}catch(e){LOGE(e)}
 groundM=mk(HALF*BLK+22,0,0x484a50);sandM=mk(LIM+40,-.06,0xe9d9a8)}
function setMode(mode){const o=mode==='open',h=o?OPENHALF:6,ch=(G.open!==o)||HALF!==h;G.open=o;if(HALF!==h){HALF=h;LIM=h*BLK+30;mkGround()}return ch}

/* ---- biomas ---- */
const vlC=new Map();
function vl(a,b){const k=a+','+b;let v=vlC.get(k);if(v===undefined){v=mul32(hstr('vn'+k)+5)();vlC.set(k,v)}return v}
function vnz(x,y){const a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);return lerp(lerp(vl(a,b),vl(a+1,b),sx),lerp(vl(a,b+1),vl(a+1,b+1),sx),sy)}
function bioOf(i,j){if(!G.open)return'urbano';const d=Math.hypot(i,j);if(G.world>0){if(d<=1.6)return'campo';const n=vnz(i*.24+7,j*.24-3);return n>.5?'bosque':n<.3?'campo':'industria'}if(d<=2.3)return'centro';if(d<=5)return'urbano';
 const n=vnz(i*.24+7,j*.24-3),m=vnz(i*.33-11,j*.33+5);
 if(n>.57)return'bosque';if(n<.36)return'campo';if(m>.66)return'industria';if(m<.32)return'residencial';return'urbano'}
const bioAt=(x,z)=>bioOf(Math.round(x/BLK),Math.round(z/BLK));
function bhf(i,j){const d=Math.hypot(i,j);return d<=2.3?2.1:d<=5?1.25:.85}
const ZN={centro:'CENTRO',urbano:'BARRIO',residencial:'RESIDENCIAL',bosque:'BOSQUE',campo:'CAMPOS',industria:'ZONA INDUSTRIAL'};
function zoneAt(x,z){if(G.world>0)return WORLD.n.toUpperCase();const i=Math.round(x/BLK),j=Math.round(z/BLK);if(Math.max(Math.abs(i),Math.abs(j))>=HALF-1)return'COSTA';if(Math.abs(x)<22&&Math.abs(z)<22)return'PLAZA CENTRAL';return ZN[bioOf(i,j)]||'CIUDAD'}

const genChunkOrig=genChunk;
genChunk=function(i,j,sync){if(!G.open)return genChunkOrig(i,j,sync);PK=[];CKEY=i+','+j;pkn=0;PKR=[];
 if(Math.max(Math.abs(i),Math.abs(j))>=HALF)return genChunkOrig(i,j,sync);
 if(i===0&&j===0)return plazaChunk(i,j,sync);
 const b=bioOf(i,j);if(b==='centro'||b==='urbano')return genChunkOrig(i,j,sync);return chunkOpen(i,j,sync,b)};
const mkChunk=(i,j,sync,boxes,WG,PG)=>({i,j,boxes,park:PK,props:PKR,walls:WG.mesh(),plain:PG.mesh(),t:sync?1:0,delay:sync?0:rnd()*.25});
function plazaChunk(i,j,sync){const WG=new GB(),PG=new GB(),boxes=[];
 pb(PG,0,0,0,LOT+8,.16,LOT+8,0xd9d2c0);pb(PG,0,.16,0,LOT-2,.06,LOT-2,0x6cc04a);
 fuenteSc(PG,0,0,1.6);
 boxes.push({x0:-4.5,x1:4.5,z0:-4.5,z1:4.5,h:1.4});
 for(const[sx,sz]of[[-12,-12],[12,-12],[-12,12],[12,12]])tree(PG,boxes,sx,sz,1.1);
 for(let k=0;k<4;k++){const a=k*Math.PI/2;pb(PG,Math.cos(a)*10,.2,Math.sin(a)*10,k%2?3.2:.9,.6,k%2?.9:3.2,0x8a5a36)}
 for(let k=0;k<8;k++){const a=k*Math.PI/4+.4;if(pOK(Math.cos(a)*14.5,Math.sin(a)*14.5,5.4,'lamp'))lampPost(PG,Math.cos(a)*14.5,Math.sin(a)*14.5,-a)}
 return mkChunk(i,j,sync,boxes,WG,PG)}
function chunkOpen(i,j,sync,b){const r=mul32(hstr(i+','+j)+11),cx=i*BLK,cz=j*BLK,WG=new GB(),PG=new GB(),boxes=[],dd=DEAD.get(i+','+j);let bi=0;
 const B=(x,z,w,d,h,col)=>{const k=bi++;if(G.world>0)col=WORLD.bcol[(k*7+Math.abs(i)*3+Math.abs(j))%WORLD.bcol.length];if(dd&&dd.has(k)){rubble(PG,r,x,z,w,d,col);return}bld(WG,PG,x,z,w,d,h,col);const key=i+','+j+','+k,mhp=150+w*d*h*.05,hp=HPM.has(key)?HPM.get(key):mhp;boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:h+.45,bk:k,key,hp,mhp,cx:x,cz:z,w,d,col})};
 const solid=(x,z,w,d,h,col)=>{const kd=col===0x7a8088?'roca':col===0xd9b84a?'bala':'cont';if(!pOK(x,z,h+.2,kd))return;if(kd==='roca')rockSc(PG,x,z,Math.max(w,d)*.75);else if(kd==='bala')balaSc(PG,x,z,h);else contSc(PG,x,z,w,d,h,col);boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h:h+.16})};
 const carC=[0xe0412f,0x2f7de0,0xf5d23a,0xf2f4f7,0x3fb04a,0x22262e];
 if(b==='bosque'){pb(PG,cx,0,cz,BLK-8,.16,BLK-8,(G.world>0?shade(WORLD.tc[1],.55):0x4f9a3a));
  for(let n=0;n<28;n++)tree(PG,boxes,cx+(r()-.5)*(BLK-10),cz+(r()-.5)*(BLK-10),.8+r()*1);
  for(let n=0;n<6;n++){const x=cx+(r()-.5)*34,z=cz+(r()-.5)*34;solid(x,z,1+r()*1.6,1+r()*1.6,.8+r()*.9,0x7a8088)}
  for(let n=0;n<10;n++)pr(PG,cx+(r()-.5)*36,.16,cz+(r()-.5)*36,1.6,1,1.6,0x3d8a3a,.5);
  if(r()<.2){B(cx+(r()-.5)*14,cz+(r()-.5)*14,7,6,3.4,0x8a5a36);pb(PG,cx+9,.16,cz+9,1.6,.5,1.6,0xff7a1a)}}
 else if(b==='campo'){pb(PG,cx,0,cz,BLK-8,.16,BLK-8,G.world>0?shade(WORLD.tc[2],.7):0xb8c455);
  for(let row=0;row<8;row++)pb(PG,cx-15+row*4.3,.17,cz+2,2.4,.3,BLK-14,row%2?0x6fb04a:0xc9a84a);
  for(let k=-8;k<=8;k++){pb(PG,cx+k*2.3,.16,cz-BLK/2+4.5,.2,1.2,.2,0x8a5a36);pb(PG,cx+k*2.3,.16,cz+BLK/2-4.5,.2,1.2,.2,0x8a5a36)}
  if(r()<.45)B(cx+(r()-.5)*12,cz-14,13,10,5.5,0xb03a2a);
  for(let n=0;n<3;n++)solid(cx+(r()-.5)*30,cz+(r()-.5)*30,1.8,1.8,1.5,0xd9b84a);
  for(let n=0;n<3;n++)tree(PG,boxes,cx+(r()-.5)*34,cz+(r()-.5)*34,1)}
 else if(b==='industria'){pb(PG,cx,0,cz,LOT+2,.16,LOT+2,0x8a929c);
  B(cx-8,cz,14,26,6.5,0x9aa5b1);if(r()<.7)B(cx+11,cz-8,10,12,5,0xb08a5a);if(r()<.6)B(cx+11,cz+10,9,9,8,0x7f8a9a);
  for(let n=0;n<6;n++)solid(cx+(r()-.5)*28,cz+(r()-.5)*28,2.5,6,2.6,[0xd9482a,0x2f7de0,0xf5b83a,0x3fb04a][(r()*4)|0]);
  if(r()<.6){solid(cx+14,cz+14,2.4,2.4,20,0x6a4a3a)}
  if(r()<.5)parked(PG,boxes,cx+19.6,cz+(r()-.5)*20,true,carC[(r()*6)|0])}
 else{pb(PG,cx,0,cz,LOT+2,.16,LOT+2,0xc3ced9);const PAS=[0xf2e3c6,0xe8b4a0,0xa8c8e8,0xc9e0a8,0xf0d070,0xd9c0e8];
  for(const sx of[-1,1])for(const sz of[-1,1]){const x=cx+sx*8.5,z=cz+sz*8.5;pb(PG,x,.16,z,14,.06,14,0x6cc04a);
   let isS=0;{const bw=8+r()*2.5,bd=7+r()*2.5,bh=r()<.35?6.8:3.4,bc=PAS[(r()*6)|0];if(sx>0&&sz<0&&r()<.6){isS=1;shop(PG,boxes,i+','+j,x,z,Math.max(bw,9),Math.max(bd,8),bc,-sz,Math.abs(i*7+j*13)%6)}else B(x,z,bw,bd,bh,bc)}if(r()<.7&&!isS)tree(PG,boxes,x+sx*4.8,z+sz*4.8,.7+r()*.5)}
  if(r()<.6)parked(PG,boxes,cx+19.6,cz+(r()-.5)*24,true,carC[(r()*6)|0])}
 for(const[x,z]of[[16.6,16.6],[-16.6,16.6]]){if(pOK(cx+x,cz+z,5.4,'lamp'))lampPost(PG,cx+x,cz+z,x>0?0:Math.PI)}
 return mkChunk(i,j,sync,boxes,WG,PG)}

/* ---- gente ---- */
const NAMES=['Marta','Yoel','Lázaro','Dayana','Roberto','Camila','Néstor','Aylín','Pedro','Sofía','Andrés','Yamila','Raúl','Luisa','Tomás','Elena','Omar','Rosa','Iván','Clara','Mateo','Nuria','Hugo','Inés','Darío','Paula','Ernesto','Lidia','Ramón','Vera'];
const CIVS=['civil','civil','civil','civil','chef','mesero','doctor','rockero','bombero','cientifico','futbolista','mariachi','nino','policia'];
const JOBS={civil:'vecino',chef:'cocinero',mesero:'mesero',doctor:'doctor',granjero:'granjero',rockero:'músico',bombero:'bombero',cientifico:'científico',futbolista:'futbolista',mariachi:'mariachi',nino:'niño',policia:'policía'};
const ANIM_B=['ciervo','conejo','zorro','ciervo','conejo'],ANIM_C=['vaca','oveja','caballo','cerdo','cabra'];
const CHAT={civil:['Buen día. Aquí nadie se aburre, siempre pasa algo.','Dicen que por los bosques hay campamentos de bandidos.','Ayer vi a alguien armar un cohete en plena calle. Esta ciudad…'],
 chef:['Mi cocina nunca cierra. ¿Has comido hoy?','El secreto es la paciencia… y mucha sal.'],mesero:['Hoy hay mucho trabajo. Pero la propina sale buena.','Si buscas comida, sigue las calles del centro.'],
 doctor:['Cuídate. De noche la ciudad se pone brava.','Un botiquín a tiempo salva el día.'],rockero:['¡La ciudad suena distinto a las tres de la mañana!','Algún día toco en la plaza central.'],
 bombero:['Si ves humo, no te acerques. Hoy ya apagué tres.','Los edificios caen más fácil de lo que crees.'],cientifico:['Dicen que se puede viajar a otros mundos en una nave. Yo lo creo.','Mis portales no funcionan… todavía.'],
 futbolista:['Entreno por las mañanas en el parque.','¿Una pachanga? Otro día, tengo prisa.'],mariachi:['¡Ay ay ay! Hoy toco en una boda.','La plaza tiene la mejor acústica.'],
 nino:['¡Mira, un jugador! ¿Tienes un cohete?','Mi mamá dice que no hable con extraños.'],policia:['Circula, ciudadano. Todo en orden… por ahora.','Si ves bandidos, avísame. Yo… llamo refuerzos.'],
 granjero:['Los campos están lindos este año.','Cuidado con los lobos en el bosque.']};
const ALLYL=['Aquí estoy, jefe. Dime a quién me llevo por delante.','Me creaste hace nada y ya me gusta este mundo.','¿Contra quién peleamos hoy?','Te sigo a donde vayas.'];
const usedN=new Set();function uniqueName(){for(let t=0;t<30;t++){const n=NAMES[(rnd()*NAMES.length)|0];if(!ents.some(e=>e.name===n))return n}return NAMES[(rnd()*NAMES.length)|0]+' '+(2+((rnd()*8)|0))}
const NIGHTL=['A esta hora lo mejor es ir con cuidado.','Qué oscuro está todo, ¿no?','Ya es tarde… hay que descansar.'];
function spawnCiv(id,x,z,o){o=o||{};const e=spawnEnt(eItem(id),'civil',x,z,1);e.sc=.94+rnd()*.14;e.job=JOBS[id]||'';e.animal=!!o.animal;e.name=e.animal?null:(o.name||NAMES[(rnd()*NAMES.length)|0]);
 e.spd=e.animal?2.6:1.5+rnd()*.9;const dx=x-laneOf(x),dz=z-laneOf(z);
 e.ejeAcera=Math.abs(dx)<Math.abs(dz)?'z':'x';
 const lateral=e.ejeAcera==='z'?dx:dz;
 e.off=(Math.sign(lateral)||1)*(5.45+rnd()*.7);e.wait=rnd()*3;e.tx=x;e.tz=z;e.giver=!!o.giver;e.lhp=e.hp;
 const pool=(CHAT[id]||CHAT.civil);e.line=pool[(rnd()*pool.length)|0];return e}
const laneOf=v=>Math.round((v-22)/BLK)*BLK+22;
function asustarCivil(e,x,z,duracion){
 if(e.team!=='civil'||e.net||e.dead)return;
 if(!(e.fleeT>0)){e.rutaHuida=null;e.rutaSiguiente=0}
 e.fleeT=Math.max(e.fleeT||0,duracion);e.amenazaX=x;e.amenazaZ=z;
 if(e.talking&&dlgNpc===e)closeDlg();
}
function civTarget(e){
 const b=bioAt(e.x,e.z),city=b==='centro'||b==='urbano'||b==='residencial'||b==='industria';
 if(e.animal||!city){
  const a=rnd()*6.283,d=8+rnd()*18;
  e.tx=clamp(e.x+Math.cos(a)*d,-LIM+14,LIM-14);e.tz=clamp(e.z+Math.sin(a)*d,-LIM+14,LIM-14);return;
 }
 let eje=e.ejeAcera;
 if(!eje){
  const distX=Math.abs(e.x-(laneOf(e.x)+e.off)),distZ=Math.abs(e.z-(laneOf(e.z)+e.off));
  eje=e.ejeAcera=distX<distZ?'z':'x';
 }
 let sentido=e.sentidoAcera||(rnd()<.5?1:-1);
 const pos=e[eje];
 if(Math.abs(pos+sentido*22)>LIM-17)sentido=-sentido;
 e.sentidoAcera=sentido;
 if(eje==='x'){e.tx=clamp(e.x+sentido*22,-LIM+14,LIM-14);e.tz=laneOf(e.z)+e.off}
 else{e.tz=clamp(e.z+sentido*22,-LIM+14,LIM-14);e.tx=laneOf(e.x)+e.off}
}
function rutaHuidaCivil(e){
 const angulo=Math.atan2(e.x-e.amenazaX,e.z-e.amenazaZ);
 let mejor=null,paso=0;
 for(const giro of [0,e.side*.45,-e.side*.45,e.side*.9,-e.side*.9,e.side*1.32,-e.side*1.32]){
  const a=angulo+giro,dx=Math.sin(a),dz=Math.cos(a);
  const libre=rayWorld(e.x,e.y+Math.min(.65,e.h*.5),e.z,dx,0,dz,14);
  const d=Math.max(0,libre-e.r-.35),valor=d*(1-Math.abs(giro)*.2);
  if(valor>paso){paso=valor;mejor={x:clamp(e.x+dx*d,-LIM+.6,LIM-.6),z:clamp(e.z+dz*d,-LIM+.6,LIM-.6)}}
  if(d>12&&giro===0)break;
 }
 return mejor||{x:e.x,z:e.z};
}
function updCivil(e,dt){
 if(e.lhp===undefined)e.lhp=e.hp;
 if(e.hp<e.lhp-.5)asustarCivil(e,P.x,P.z,7);
 e.lhp=e.hp;
 {const gT=terrenoY(e.x,e.z);if(e.vy||e.y>gT+.01){e.vy=(e.vy||0)-24*dt;e.y+=e.vy*dt;if(e.y<=gT){e.y=gT;e.vy=0}}else e.y=gT}
 const dP=d2(e,P);
 if(e.animal&&dP<(P.veh?12:6))asustarCivil(e,P.x,P.z,2.2);
 if(!e.animal&&P.veh&&Math.abs(P.veh.speed)>7&&dP<9)asustarCivil(e,P.veh.x,P.veh.z,2.3);
 let sp=e.spd,tx=e.tx,tz=e.tz;e.mv=0;
 const huye=e.fleeT>0;
 if(huye){
  e.fleeT=Math.max(0,e.fleeT-dt);e.wait=0;
  if((!e.rutaHuida||d2(e,e.rutaHuida)<1.15)&&G.time>=(e.rutaSiguiente||0)){
   e.rutaHuida=rutaHuidaCivil(e);e.rutaSiguiente=G.time+.4;
  }
  if(!e.rutaHuida)return;
  tx=e.rutaHuida.x;tz=e.rutaHuida.z;sp=e.animal?6.2:4.8;
 }else{
  e.rutaHuida=null;
  if(e.talking){const a=Math.atan2(e.x-P.x,e.z-P.z);e.yaw+=Math.atan2(Math.sin(a-e.yaw),Math.cos(a-e.yaw))*Math.min(1,dt*8);return}
  if(e.stay)return;
  if(e.wait>0){e.wait-=dt;return}
  if(!Number.isFinite(tx)||!Number.isFinite(tz)||Math.hypot(tx-e.x,tz-e.z)<1.3){e.wait=1+rnd()*3;civTarget(e);return}
 }
 const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);
 if(d<.05)return;
 let ax=dx/d,az=dz/d;
 // Ceder un poco de espacio entre peatones conserva su destino.
 for(const o of ents){
  if(o===e||o.team!=='civil'||o.net||o.dead)continue;
  const rx=e.x-o.x,rz=e.z-o.z,dd=rx*rx+rz*rz;
  if(dd>.0025&&dd<1.55){const k=.65*(1-dd/1.55)/Math.sqrt(dd);ax+=rx*k;az+=rz*k}
 }
 if(e.avoid>0){
  e.avoid=Math.max(0,e.avoid-dt);
  const c=Math.cos(e.side*.58),s=Math.sin(e.side*.58),nx=ax*c-az*s;
  az=ax*s+az*c;ax=nx;
 }
 const norma=Math.hypot(ax,az)||1,ox=e.x,oz=e.z;
 e.x+=ax/norma*sp*dt;e.z+=az/norma*sp*dt;
 const choque=pushOut(e,e.r,e.y),avance=Math.hypot(e.x-ox,e.z-oz);
 e.mv=avance/Math.max(.001,dt);
 if(avance>.003){const a=Math.atan2(ox-e.x,oz-e.z);e.yaw+=Math.atan2(Math.sin(a-e.yaw),Math.cos(a-e.yaw))*Math.min(1,dt*8)}
 e.atasco=choque&&avance<sp*dt*.45?(e.atasco||0)+dt:0;
 if(choque&&e.avoid===0)e.avoid=.45;
 if(e.atasco>.55){
  e.atasco=0;e.side=-e.side;
  if(huye)e.rutaHuida=null;
  else{e.sentidoAcera=-(e.sentidoAcera||1);civTarget(e)}
 }
}

/* ---- población y vehículos ---- */
const CARS=['jeep','camioneta','taxi','patrulla','kart','buggy','camion','autobus','carrito_golf','limusina'];
function removeEnt(e){const i=ents.indexOf(e);if(i>=0)ents.splice(i,1)}
function freeSpot(x,z,r){const o={x,z};return!pushOut(o,r,0)&&!solidAt(x,.5,z)}
function spawnAround(humanos=true,animales=true){for(let t=0;t<10;t++){const a=rnd()*6.283,d=45+rnd()*75;let x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;if(Math.abs(x)>LIM-16||Math.abs(z)>LIM-16)continue;
  const b=bioAt(x,z),wild=b==='bosque'||b==='campo';
  if(wild){if(!animales||ents.filter(e=>e.animal&&!e.dead).length>=5)continue;if(!freeSpot(x,z,.8))continue;const id=b==='bosque'?ANIM_B[(rnd()*ANIM_B.length)|0]:ANIM_C[(rnd()*ANIM_C.length)|0];spawnCiv(id,x,z,{animal:true});return true}
  if(!humanos)continue;
  if(rnd()<.5)x=laneOf(x)+(rnd()<.5?-1:1)*(5.45+rnd()*.65);else z=laneOf(z)+(rnd()<.5?-1:1)*(5.45+rnd()*.65);
  if(!freeSpot(x,z,.6))continue;const id=CIVS[(rnd()*CIVS.length)|0];spawnCiv(id,x,z,{giver:rnd()<.22});return true}return false}
function manageVehs(){if(G.world>0)return;for(let i=vehs.length-1;i>=0;i--)if(vehs[i].trafficExpired&&vehs[i]!==P.veh)vehs.splice(i,1);const amb=vehs.filter(v=>v.ambient);for(const v of amb)if(v!==P.veh&&Math.hypot(v.x-P.x,v.z-P.z)>260){vehs.splice(vehs.indexOf(v),1)}
 if(vehs.filter(v=>v.ambient).length<6&&!G.noVeh){for(let t=0;t<8;t++){const a=rnd()*6.283,d=40+rnd()*110;let x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;if(Math.abs(x)>LIM-20||Math.abs(z)>LIM-20)continue;const alongZ=rnd()<.5;
   if(alongZ)x=laneOf(x)+(rnd()<.5?-1:1)*2.4;else z=laneOf(z)+(rnd()<.5?-1:1)*2.4;const b=bioAt(x,z);if(b==='bosque'||b==='campo')continue;if(!freeSpot(x,z,2.4))continue;
   const v=makeVeh(makeItem(CARS[(rnd()*CARS.length)|0],{}),x,z,alongZ?(rnd()<.5?0:Math.PI):(rnd()<.5?1.5708:-1.5708));if(v){v.ambient=true;v.trafico=true}break}}}
function managePop(){if(G.world>0){wildlife();return}const night=(G.day===undefined?1:G.day)<.25,mr=typeof mrActivo==='function'&&mrActivo(),want=night?(mr?12:5):(mr?(GFX&&GFX.lo?16:24):11),civs=ents.filter(e=>e.team==='civil'&&!e.net&&!e.dead);
 for(const e of civs)if(!e.keep&&!e.recv&&d2(e,P)>(mr?140:175))removeEnt(e);
 const actuales=civs.filter(e=>ents.includes(e));
 const gente=actuales.filter(e=>!e.animal);
 const masGente=gente.length<want,masAnimales=actuales.filter(e=>e.animal).length<3;
 if(masGente||masAnimales){spawnAround(masGente,masAnimales);/* con mucho déficit (al llegar a una zona) se repuebla más rápido */if(masGente&&gente.length<want*.6)spawnAround(true,false)}
 manageVehs()}

/* ---- misiones ---- */
function dirTxt(x,z){const dx=x-P.x,dz=z-P.z,d=Math.round(Math.hypot(dx,dz)/10)*10,a=Math.atan2(dx,-dz);return'a unos '+d+' m al '+['norte','noreste','este','sureste','sur','suroeste','oeste','noroeste'][(Math.round(a/(Math.PI/4))+8)%8]}
function findPlace(bn,mn,mx){for(let t=0;t<70;t++){const a=rnd()*6.283,d=mn+rnd()*(mx-mn),x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;if(Math.abs(x)>LIM-45||Math.abs(z)>LIM-45)continue;if(bn&&bioAt(x,z)!==bn)continue;return{x,z}}return null}
const WEAPR=['rifle','revolver','laser','plasma','ballesta','tesla','bola_demolicion','pistola_portales','constructor','sable_luz','canon','lanza_singularidad','reductor','antigravedad'];
function newPlan(g,fT){const sp=!fT&&storyPlan(g);if(sp)return sp;const T=fT||['cazar','cazar','entrega','recolectar','explorar','crear','demoler','tienda','fusionar','carrera','carrera','tesoro'][(rnd()*12)|0],nm=g.name||'Alguien';let p=null;
 if(T==='cazar'){const pl=findPlace(null,150,320)||{x:P.x+160,z:P.z};const n=4+((rnd()*3)|0);p={type:'cazar',x:pl.x,z:pl.z,n,reward:110+n*25,title:'Limpiar el campamento',text:'Unos bandidos se instalaron '+dirTxt(pl.x,pl.z)+' ('+zoneAt(pl.x,pl.z).toLowerCase()+'). Son '+n+'. Acaba con ellos y te pago.'}}
 else if(T==='entrega'){const pl=findPlace(null,140,300)||{x:P.x-160,z:P.z};const rn=NAMES[(rnd()*NAMES.length)|0];p={type:'entrega',x:pl.x,z:pl.z,rn,reward:100+Math.round(Math.hypot(pl.x-P.x,pl.z-P.z)/3),title:'Paquete para '+rn,text:'Necesito que lleves este paquete a '+rn+', que está '+dirTxt(pl.x,pl.z)+'. Cuando lo encuentres, habla con esa persona.'}}
 else if(T==='recolectar'){const pl=findPlace('bosque',110,380)||findPlace('campo',110,380)||findPlace(null,150,300)||{x:P.x+150,z:P.z};p={type:'recolectar',x:pl.x,z:pl.z,n:5,reward:120,title:'Recolectar hierbas (0/5)',text:'Me faltan hierbas curativas. Hay cinco por '+zoneAt(pl.x,pl.z).toLowerCase()+', '+dirTxt(pl.x,pl.z)+'. Brillan en verde.'}}
 else if(T==='explorar'){const b=['bosque','industria','campo','residencial'][(rnd()*4)|0],pl=findPlace(b,160,420)||findPlace(null,200,400)||{x:P.x+220,z:P.z};p={type:'explorar',x:pl.x,z:pl.z,reward:90+Math.round(Math.hypot(pl.x-P.x,pl.z-P.z)/4),title:'Explorar: '+zoneAt(pl.x,pl.z).toLowerCase(),text:'¿Has ido a la zona '+zoneAt(pl.x,pl.z).toLowerCase()+' '+dirTxt(pl.x,pl.z)+'? Ve y échale un vistazo por mí.'}}
 else if(T==='carrera'){p=plantCarrera()}
 else if(T==='tesoro'){const pl=findPlace('bosque',120,360)||findPlace(null,150,350)||{x:P.x+200,z:P.z};p={type:'explorar',x:pl.x,z:pl.z,reward:320,title:'Tesoro enterrado',text:'Encontré un mapa viejo: hay un tesoro '+dirTxt(pl.x,pl.z)+', por '+zoneAt(pl.x,pl.z).toLowerCase()+'. Ve a donde brilla la luz dorada.'}}
 else if(T==='demoler'){const n=2+((rnd()*2)|0);p={type:'demoler',n,k:0,reward:100+n*45,title:'Derribar edificios (0/'+n+')',text:'La ciudad necesita espacio. Derriba '+n+' edificios con explosivos o armas pesadas.'}}
 else if(T==='tienda'){let bs=null,bd=1e9;for(const[k,R]of SHOPS){const x=(R.x0+R.x1)/2,z=(R.z0+R.z1)/2,d=Math.hypot(x-P.x,z-P.z);if(d>60&&d<bd){bd=d;bs={x,z}}}if(bs)p={type:'explorar',x:bs.x,z:bs.z,reward:70,title:'Visita la tienda',text:'Hay una tienda '+dirTxt(bs.x,bs.z)+'. Entra y descansa, allí te curas y recargas munición.'};else p={type:'explorar',x:P.x+200,z:P.z,reward:90,title:'Explorar',text:'Echa un vistazo por '+dirTxt(P.x+200,P.z)+'.'}}
 else if(T==='fusionar'){p={type:'crear',kind:'creature',fuse:1,reward:150,title:'Fusiona dos cosas',text:'Muéstrame algo nuevo: crea una criatura que mezcle dos cosas (por ejemplo «dragón tiburón»).'}}
 else{const K=[['vehicle','un vehículo'],['weapon','un arma'],['creature','una criatura'],['struct','una construcción']][(rnd()*4)|0];p={type:'crear',kind:K[0],reward:80,title:'Crea '+K[1],text:'Dicen que puedes inventar cosas de la nada. Demuéstralo: crea '+K[1]+' con el botón CREAR.'}}
 p.text='«'+p.text+' Te pago $'+p.reward+'.»';return p}
function startMission(p,g){const m=Object.assign({},p);G.mis=m;G.lastMade=null;
 if(m.type==='cazar'){m.foes=[];const ids=['ladron','vaquero','pirata'];for(let k=0;k<m.n;k++){for(let t=0;t<8;t++){const x=m.x+(rnd()-.5)*18,z=m.z+(rnd()-.5)*18;if(!freeSpot(x,z,1.2))continue;const e=spawnEnt(eItem(ids[(rnd()*3)|0]),'enemy',x,z,1.2);e.idle=42;m.foes.push(e);break}}
  if(!m.foes.length){const e=spawnEnt(eItem('ladron'),'enemy',m.x,m.z,1.2);e.idle=42;m.foes.push(e)}}
 else if(m.type==='entrega'){let x=m.x,z=m.z;for(let t=0;t<12&&!freeSpot(x,z,.8);t++){x=m.x+(rnd()-.5)*16;z=m.z+(rnd()-.5)*16}const e=spawnCiv(CIVS[(rnd()*CIVS.length)|0],x,z,{name:m.rn});e.stay=true;e.keep=true;e.recv=true;m.recv=e;m.x=x;m.z=z}
 else if(m.type==='recolectar'){m.pick=[];m.k=0;for(let k=0;k<m.n;k++){let x=m.x+(rnd()-.5)*30,z=m.z+(rnd()-.5)*30;for(let t=0;t<8&&!freeSpot(x,z,.6);t++){x=m.x+(rnd()-.5)*34;z=m.z+(rnd()-.5)*34}if(typeof mtzEnCalle==='function'){const q=mtzEnCalle({x,z});x=q.x;z=q.z}m.pick.push({x,z,got:false})}}
 if(g)g.givenOnce=true;toast('Misión aceptada: '+m.title,3500);sfx('ready')}
function completeMission(){const m=G.mis;if(!m)return;setTimeout(()=>storyDone(m),0);G.mis=null;G.money=(G.money||0)+m.reward;G.score+=m.reward>>1;P.hp=100;G.energy=100;G.done=(G.done||0)+1;
 for(const e of ents)if(e.recv)removeEnt(e);let extra='';
 if(rnd()<.55){const id=WEAPR[(rnd()*WEAPR.length)|0];try{const it=makeItem(id,{});giveItem(it);extra=' · '+it.name}catch(e){LOGE(e)}}
 toast('Misión completada · +$'+m.reward+extra,4500);sfx('ready');saveOpen()}
function failMission(why){if(!G.mis)return;G.mis=null;toast(why,3500)}
function saveOpen(){if(typeof NET!=='undefined'&&NET.on)return;try{localStorage.setItem('art_open',JSON.stringify({money:G.money||0,done:G.done||0}))}catch(e){LOGE(e)}}
function missionTarget(){const m=G.mis;if(!m)return null;
 if(m.type==='cazar'){let b=null,bd=1e9;for(const e of m.foes)if(ents.includes(e)){const d=d2(e,P);if(d<bd){bd=d;b=e}}return b?{x:b.x,z:b.z}:null}
 if(m.type==='entrega')return m.recv?{x:m.recv.x,z:m.recv.z}:null;
 if(m.type==='recolectar'){let b=null,bd=1e9;for(const p of m.pick)if(!p.got){const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<bd){bd=d;b=p}}return b?{x:b.x,z:b.z}:null}
 if(m.type==='carrera')return m.cps[Math.min(m.k,m.n-1)];
 if(m.type==='explorar')return{x:m.x,z:m.z};return null}
function missionTick(){const m=G.mis;if(!m)return;let done=false;
 if(m.type==='cazar'){const left=m.foes.filter(e=>ents.includes(e)).length;m.title=(m.boss?'Jefe: ':'Bandidos: ')+(m.boss?(left?'sigue vivo':'derrotado'):'quedan '+left);done=left===0}
 else if(m.type==='entrega'){if(!ents.includes(m.recv)){failMission('La persona de la entrega ya no está. Misión cancelada.');return}}
 else if(m.type==='recolectar'){for(const p of m.pick)if(!p.got&&Math.hypot(p.x-P.x,p.z-P.z)<2.8){p.got=true;m.k++;sfx('ready');toast('Hierba '+m.k+'/'+m.n,1200)}m.title='Recolectar hierbas ('+m.k+'/'+m.n+')';done=m.k>=m.n}
 else if(m.type==='explorar'){done=Math.hypot(m.x-P.x,m.z-P.z)<16}
 else if(m.type==='carrera'){m.t=(m.t||0)+.15;const c=m.cps[m.k];if(m.t>m.limit){failMission('Se acabó el tiempo de la carrera');return}if(c&&Math.hypot(c.x-P.x,c.z-P.z)<15){m.k++;sfx('ready');toast('Punto '+m.k+'/'+m.n,1000)}m.title='Carrera: punto '+Math.min(m.k+1,m.n)+'/'+m.n+' · '+Math.max(0,Math.ceil(m.limit-m.t))+' s';done=m.k>=m.n}
 else if(m.type==='demoler'){m.title='Derribar edificios ('+m.k+'/'+m.n+')';done=m.k>=m.n}
 else if(m.type==='crear'){done=!!(G.lastMade&&G.lastMade.kind===m.kind&&(!m.fuse||G.lastMade.fused))}
 if(done)completeMission()}
const misEl=document.getElementById('mis');
function misHud(){const m=G.mis;if(!G.open||!m){if(misEl&&!misEl.classList.contains('hide'))misEl.classList.add('hide');return}
 misEl.classList.remove('hide');const tg=missionTarget();let d='',rot=0,ar=false;
 if(tg){const dx=tg.x-P.x,dz=tg.z-P.z,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);d=Math.round(Math.hypot(dx,dz))+' m';rot=Math.atan2(dx*cy-dz*sy,-dx*sy-dz*cy)*180/PI;ar=true}else d=m.type==='crear'?'pulsa CREAR':'';
 document.getElementById('misT').textContent=m.title;document.getElementById('misD').textContent=d;const a=document.getElementById('misA');a.style.display=ar?'inline-block':'none';a.style.transform='rotate('+rot+'deg)'}
function openRadar(dot){if(!G.open)return;for(const e of ents)if(e.team==='civil'&&!e.animal){if(e.giver&&!G.mis)dot(e.x,e.z,'#ffd23a',5);else if(G.mis&&G.mis.recv===e)dot(e.x,e.z,'#6bff9a',5)}
 const tg=missionTarget();if(tg)dot(tg.x,tg.z,'#ffd23a',6)}
function drawOpen(){if(!G.open)return;const t=TIME,m=G.mis,E=(x,y,z,ry,sx,sy,sz,r,g,b)=>{trs(Mt,x,y+terrenoY(x,z),z,ry,0,sx,sy,sz);/* sobre el suelo real: en Matanzas el terreno está a ~18 m y las marcas quedaban enterradas, solo asomaba la columna */gl.uniformMatrix4fv(U.uM,false,Mt);setU(2,0,1,r,g,b,0);unitBox.draw()};
 if(m){if(m.type==='recolectar')for(const p of m.pick)if(!p.got)E(p.x,1+Math.sin(t*3+p.x)*.2,p.z,t*2,.55,.55,.55,.35,1,.5);
  const tg=missionTarget();if(tg)E(tg.x,40,tg.z,0,.45,80,.45,1,.82,.2)}
 for(const e of ents)if(e.team==='civil'&&!e.animal){if(e.giver&&!m)E(e.x,e.y+e.h*(e.sc||1)+.9+Math.sin(t*3)*.12,e.z,t*3,.3,.3,.3,1,.82,.2);else if(m&&m.recv===e)E(e.x,e.y+e.h*(e.sc||1)+.9+Math.sin(t*3)*.12,e.z,t*3,.3,.3,.3,.4,1,.5)}}

/* ---- diálogo ---- */
let dlgNpc=null,talkNear=null;const dlgEl=document.getElementById('dlg'),talkEl=document.getElementById('talkp');
function chatLine(e){const night=(G.day===undefined?1:G.day)<.25;if(night&&rnd()<.5)return NIGHTL[(rnd()*NIGHTL.length)|0];return e.line}
function openDlg(e){if(typing||G.state!=='play'||P.veh)return;dlgNpc=e;e.talking=true;typing=true;document.body.classList.add('uiopen');for(const k in keys)keys[k]=false;firing=false;try{document.exitPointerLock&&document.exitPointerLock()}catch(x){LOGE(x)}
 let txt,btn;const nm=(e.name||'')+(e.job?' · '+e.job:'');
 if(G.mis&&G.mis.recv===e){const r=G.mis.reward;txt='«¡Ah, el paquete! Justo a tiempo. Toma, esto es para ti.»  (+$'+r+')';btn='<button class="btn" data-a="done" type="button">GRACIAS</button>'}
 else if(e.giver&&!G.mis){e.plan=e.plan||newPlan(e);txt=e.plan.text;btn='<button class="btn" data-a="ok" type="button">ACEPTAR</button><button class="btn alt" data-a="no" type="button">AHORA NO</button>'}
 else if(e.giver&&G.mis){txt='«Primero termina lo que tienes: '+G.mis.title+'. Luego vuelve y hablamos.»';btn='<button class="btn alt" data-a="no" type="button">CERRAR</button>'}
 else{txt='«'+chatLine(e)+'»';btn='<button class="btn alt" data-a="no" type="button">CERRAR</button>'}
 dlgEl.innerHTML='<h4>'+nm.toUpperCase()+'</h4><p>'+txt+'</p><div class="dr">'+btn+'</div>';dlgEl.classList.remove('hide')}
function closeDlg(){if(!dlgNpc)return;dlgNpc.talking=false;dlgNpc=null;dlgEl.classList.add('hide');typing=false;document.body.classList.remove('uiopen');requestLock()}
dlgEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!dlgNpc)return;const a=b.dataset.a,n=dlgNpc;
 if(a==='ok'){const p=n.plan;n.plan=null;closeDlg();startMission(p,n)}else if(a==='done'){closeDlg();completeMission()}else closeDlg()});
function talk(){if(G.state!=='play'||typing||P.veh)return;if(talkNear)openDlg(talkNear)}
function nearTalk(){let b=null,bd=4.4;if(!typing&&!P.veh&&G.state==='play')for(const e of ents)if(!e.net&&((e.team==='civil'&&!e.animal)||(e.team==='ally'&&e.name))&&e.hp>0){const d=d2(e,P);if(d<bd){bd=d;b=e}}
 talkNear=b;if(b){const q=G.mis&&G.mis.recv===b?' · entrega':b.giver&&!G.mis?' · tiene un encargo':'';const t='HABLAR con '+b.name+q+(isTouch?'':'  [T]');if(talkEl.textContent!==t)talkEl.textContent=t;talkEl.classList.remove('hide')}else talkEl.classList.add('hide')}
talkEl.addEventListener('click',talk);talkEl.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();talk()},{passive:false});
window.addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat)talk();else if(dlgNpc&&(e.code==='Escape'||e.code==='Enter')){e.preventDefault();e.stopPropagation();const ok=dlgEl.querySelector('[data-a=ok],[data-a=done]');if(e.code==='Enter'&&ok)ok.click();else closeDlg()}},true);

/* ---- bucle ---- */
let opT=0,opP=0,opZ='';
function updOpen(dt){if(G.state!=='play')return;opT-=dt;opP-=dt;
 if(opT<=0){opT=.15;nearTalk();if(G.open){missionTick();misHud();const z=zoneAt(P.x,P.z);if(z!==opZ){opZ=z;G.zoneN=z;if(opZ)toast('Zona: '+z,1600)}}}
 if(G.open&&opP<=0){opP=.6;managePop()}}
function openInit(){let sv={};try{sv=JSON.parse(localStorage.getItem('art_open')||'{}')}catch(e){LOGE(e)}G.money=sv.money||0;G.done=sv.done||0;G.mis=null;G.lastMade=null;opZ='';opT=0;opP=0;dlgNpc=null;
 const m=spawnCiv('civil',29,25,{name:'Marta',giver:true});m.stay=true;m.keep=true;m.yaw=Math.PI*.75;
 for(let k=0;k<6;k++)spawnAround();manageVehs();
 toast(isTouch?'MUNDO ABIERTO · Habla con Marta (botón HABLAR) para tu primera misión':'MUNDO ABIERTO · Habla con Marta (T) para tu primera misión',7000)}
const _tf=document.getElementById('mbtns');if(_tf)document.getElementById('bOpen').addEventListener('click',()=>startGame('open'));
