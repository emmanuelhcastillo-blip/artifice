/* Tráfico urbano, con prioridad alterna, frenado anticipado y cesión de paso. */
const carrilUrbano = v => Math.round((v-22)/BLK)*BLK+22;
function viaUrbana(b){return b==='parque'||b==='centro'||b==='urbano'||b==='residencial'||b==='industria'}

function actualizarTransito(v,dt){
 if(!v.transito){
  const norte=Math.abs(Math.cos(v.yaw))>.7;
  const eje=norte?'z':'x', lateral=norte?'x':'z';
  const sentido=Math.sign(norte?-Math.cos(v.yaw):-Math.sin(v.yaw));
  v.transito={eje,lateral,sentido,vel:5.4+rnd()*3.6};
  v[lateral]=carrilUrbano(v[lateral])+2.35*(norte?-sentido:sentido);
  v.yaw=norte?(sentido>0?PI:0):(sentido>0?-PI/2:PI/2);
 }
 const {eje,lateral,sentido,vel}=v.transito;
 const ahora=v[eje],siguiente=carrilUrbano(ahora+sentido*(BLK*.5-.15));
 const dist=(siguiente-ahora)*sentido;
 const iv=carrilUrbano(v[lateral]);
 const fase=(G.time+(Math.round((siguiente+iv)/BLK)%5)+5)%16;
 const rojo=eje==='z'?fase>=7:fase<8||fase>=15;
 const proximo=ahora+sentido*(v.r+2.2);
 let deseada=vel;
 if(!viaUrbana(bioAt(eje==='x'?proximo:v.x,eje==='z'?proximo:v.z))||Math.abs(proximo)>LIM-13){
  if(Math.hypot(v.x-P.x,v.z-P.z)>28){v.ambient=false;v.trafficExpired=true;return}
  deseada=0;
 }
 if(rojo&&dist>4.95&&dist<15)deseada=Math.min(deseada,Math.max(0,(dist-5.2)*1.25));
 const frenar=(o,radio)=>{
  const frente=(o[eje]-ahora)*sentido;
  if(frente>0&&frente<15&&Math.abs(o[lateral]-v[lateral])<2.15&&o.y<2)
   deseada=Math.min(deseada,Math.max(0,1.35*(frente-radio-v.r-1)));
 };
 if(!P.veh)frenar(P,P.r);
 for(const e of ents)if(e.team==='civil'&&e.hp>0)frenar(e,e.r);
 for(const otro of vehs)if(otro!==v)frenar(otro,otro.r);
 v.speed=lerp(v.speed,deseada,Math.min(1,dt*(deseada<v.speed?5.8:1.7)));
 v[eje]+=v.speed*dt*sentido;
}
