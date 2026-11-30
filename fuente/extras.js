/* ===== policía / búsqueda, carreras ===== */
let PT=0,lastLvl=0;
function heatAdd(n){if(!G.open||G.world!==0||NET.on)return;G.heat=Math.min(5.99,(G.heat||0)+n)}
function wantedLvl(){return Math.floor(G.heat||0)}
function denunciarAgresion(e){
 if(!G.open||G.world!==0||NET.on||G.time<(e.denunciaHasta||0))return;
 e.denunciaHasta=G.time+2.5;
 heatAdd(.42);
 G.heat=Math.max(1.22,G.heat);
}
function cerrarPersecucion(){
 G.heat=0;PT=0;lastLvl=0;
}
function updPolice(dt){
 if(!G.open||G.state!=='play'||G.world!==0||NET.on)return;
 const L=wantedLvl();
 if(L>0)G.heat=Math.max(0,G.heat-dt*.028);
 if(L>lastLvl){
  if(!lastLvl)PT=1.35;
  toast('¡Te buscan! '+'★'.repeat(L)+' · la policía viene',2900);
 }else if(!L&&lastLvl)toast('La policía abandonó la búsqueda',2300);
 lastLvl=L;
 let activos=0;
 for(const e of ents.slice())if(e.police){
  if(!L||d2(e,P)>145){e.dead=true;removeEnt(e)}
  else activos++;
 }
 if(!L)return;
 if(G.time<(P.protegidoHasta||0))return;
 PT-=dt;
 const refuerzos=Math.min(4,1+L);
 if(activos>=refuerzos||PT>0)return;
 PT=2.2;
 for(let i=0;i<6;i++){
  const a=rnd()*PI*2,d=24+rnd()*14;
  let x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;
  if(i%2)x=laneOf(x);else z=laneOf(z);
  if(Math.abs(x)>LIM-12||Math.abs(z)>LIM-12||Math.hypot(x-P.x,z-P.z)<18||!freeSpot(x,z,.7))continue;
  const e=spawnEnt(eItem('policia'),'enemy',x,z,1+L*.08);
  e.police=true;e.name='Policía';e.idle=0;e.cd=.9;
  e.gun={...(L>=3?GUNS.subfusil:GUNS.pistola),dmg:L>=3?7:9,range:L>=3?42:34,rate:L>=3?2.4:1.3};
  return;
 }
}
function plantCarrera(){const a0=rnd()*6.283,R=95+rnd()*35,cx=P.x+Math.cos(a0)*R,cz=P.z+Math.sin(a0)*R,n=7,cps=[];
 for(let k=0;k<n;k++){const a=a0+Math.PI+k*6.283/n;cps.push({x:clamp(cx+Math.cos(a)*R,-LIM+30,LIM-30),z:clamp(cz+Math.sin(a)*R,-LIM+30,LIM-30)})}
 return{type:'carrera',cps,n,k:0,limit:100+n*8,reward:260,title:'Carrera: punto 1/'+n,text:'¡Carrera por la ciudad! Pasa por los '+n+' puntos dorados antes de que se acabe el tiempo. Mejor en vehículo.'}}
/* ===== mundos alienígenas: criaturas propias, jefe y misión ===== */
function wildlife(){const night=(G.day===undefined?1:G.day)<.25,want=night?16:11,ws=ents.filter(e=>e.wild);
 for(const e of ws)if(d2(e,P)>190)removeEnt(e);
 if(ws.length>=want)return;for(let t=0;t<8;t++){const a=rnd()*6.283,d=50+rnd()*90,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;if(Math.abs(x)>LIM-16||Math.abs(z)>LIM-16||!freeSpot(x,z,1.2))continue;
  const l=WORLD.en,tw=l.reduce((s,q)=>s+q[1],0);let r=rnd()*tw,id=l[0][0];for(const q of l){if((r-=q[1])<=0){id=q[0];break}}
  const e=spawnEnt(eItem(id),'enemy',x,z,1+rnd()*.3);e.wild=true;e.idle=34;return}}
function alienStart(){G.heat=0;SHOPS.clear();DB.length=0;
 for(let t=0;t<30;t++){const a=rnd()*6.283,d=130+rnd()*60,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;if(Math.abs(x)>LIM-30||Math.abs(z)>LIM-30)continue;if(!freeSpot(x,z,2.5))continue;
  const e=spawnEnt(eItem(WORLD.boss),'enemy',x,z,3);e.idle=70;e.wild=true;e.boss=true;e.name='Jefe de '+WORLD.n;
  G.mis={type:'cazar',boss:1,foes:[e],x,z,reward:700,title:'Jefe de '+WORLD.n,text:''};toast('Misión: derrota al jefe de '+WORLD.n+' (mira el radar)',5000);return}}
