/* Terreno y siluetas propios por planeta, compartiendo la cuadrícula de física y streaming. */
const PAISAJES = [null,
 {suelo:0x4d365c,camino:0x655173, material:8, relieve:[0x322740,0x68448c,0x3c7f8a]},
 {suelo:0x96624b,camino:0x754d3a, material:5, relieve:[0x81513e,0x9b644b,0xb97e58]},
 {suelo:0xa7bdc8,camino:0x718e9e, material:14,relieve:[0xa7bfca,0x7ba6b8,0xd3e2e4]},
 {suelo:0x51413e,camino:0x352d2c, material:8, relieve:[0x3a2e30,0x69453b,0x766360]},
 {suelo:0xb5829a,camino:0x9076a3, material:3, relieve:[0xb86990,0xc99e70,0x8daeb0]},
 {suelo:0x5e6850,camino:0x817258, material:7, relieve:[0x405c46,0x67735a,0x8b8a67]}
];

function sendaPlanetaria(world,x,z) {
 if(world===2)return Math.abs(x-18*Math.sin(z*.033))<7||Math.abs(z)<7;
 if(world===3)return Math.abs(Math.sin((x+z)*.047))<.28||Math.abs(z-22)<5;
 if(world===4)return Math.abs(x-(23+12*Math.sin(z*.05)))<6||Math.abs(z-22)<6;
 if(world===5)return Math.abs(z-18*Math.sin(x*.055))<6||Math.abs(x-22)<5;
 if(world===6)return Math.abs(x-(18+14*Math.sin(z*.034)))<6||Math.abs(z-22)<5;
 return Math.abs(Math.sin(x*.11)*Math.cos(z*.085))<.19;
}

function canalVolcanico(x,z) {
 return Math.abs(x-(-5+10*Math.sin(z*.064)))<3.8 && Math.abs(z-22)>5.5;
}

function terrazasPaisaje(g,x,z,w,d,h,col,fases,lados,r) {
 const rot=r()*PI, base=g.p.length/3;
 const bordes=Array.from({length:lados},()=>.86+r()*.28);
 for(let fila=0;fila<fases.length;fila++){
  const [y,rx,rz,dc,ox=0,oz=0]=fases[fila];
  for(let k=0;k<lados;k++){
   const a=rot+k*2*PI/lados,c=Math.cos(a),s=Math.sin(a),v=bordes[k];
   mv(g,x+(ox+c*rx*v)*w,y*h+.025,z+(oz+s*rz*v)*d,c,fila===fases.length-1?.78:.18,s,rgb(shade(col,dc)),1);
  }
 }
 ring2(g,base,fases.length,lados,true);
 const [y,, ,dc,ox=0,oz=0]=fases[fases.length-1];
 const top=mv(g,x+ox*w,y*h+.028,z+oz*d,0,1,0,rgb(shade(col,dc)),1);
 for(let i=0;i<lados;i++)mt(g,top,top-lados+i,top-lados+(i+1)%lados);
}

const FORMAS_PAISAJE = [
 null,
 [[0,.45,.46,.67],[.24,.50,.44,.83],[.68,.31,.32,1,.09],[1,.022,.018,1.2,.18]],
 [[0,.52,.55,.66],[.18,.54,.52,.89],[.36,.39,.46,.95],[.71,.34,.34,1.1,.07],[1,.28,.29,1.22,.08]],
 [[0,.49,.50,.71],[.23,.50,.43,.86],[.64,.31,.29,1.04,.04],[1,.018,.013,1.32,.17,-.11]],
 [[0,.57,.57,.73],[.38,.49,.50,.90],[.85,.48,.43,1],[1,.37,.42,1.12]],
 [[0,.44,.47,.63],[.34,.52,.48,.83],[.65,.44,.43,1.03],[.88,.31,.30,1.15],[1,.012,.012,1.23]],
 [[0,.54,.51,.72],[.39,.55,.50,.82],[.40,.42,.38,.89],[.74,.42,.38,.97],[.76,.29,.28,1.04],[1,.29,.28,1.07]]
];

function paisajePlanetario(i,j,sync) {
 PK=[]; CKEY=i+','+j; pkn=0; PKR=[];
 const mundo=G.world, spec=PAISAJES[mundo], r=mul32(hstr(mundo+'|'+i+','+j));
 const cx=i*BLK,cz=j*BLK, WG=new GB(),PG=new GB(),TG=new GB(), boxes=[];
 const paso=BLK/10;
 function suelo(x,z){
  if(mundo===4&&canalVolcanico(x,z))return shade(0xdc5720,.82+.2*Math.cos(x*.8+z));
  const color=sendaPlanetaria(mundo,x,z)?spec.camino:spec.suelo;
  return shade(color,.94+.10*vnz(x*.075,z*.075)+.06*vnz(x*.23,z*.19));
 }
 for(let a=0;a<10;a++)for(let b=0;b<10;b++){
  const x=cx-BLK/2+a*paso,z=cz-BLK/2+b*paso;
  // La altura de la superficie coincide visualmente con la física plana de los portales y los vehículos.
  TG.q([[x,.022,z+paso],[x+paso,.022,z+paso],[x+paso,.022,z],[x,.022,z]],
   [0,1,0],[suelo(x,z+paso),suelo(x+paso,z+paso),suelo(x+paso,z),suelo(x,z)].map(rgb));
 }
 const borde=Math.max(Math.abs(i),Math.abs(j))>=HALF;
 for(let n=0;n<(mundo===6?16:10);n++){
  const x=cx+(r()-.5)*(BLK-7),z=cz+(r()-.5)*(BLK-7);
  if(sendaPlanetaria(mundo,x,z)||Math.hypot(x-22,z-22)<9||boxes.some(b=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2))continue;
  const col=spec.relieve[n%spec.relieve.length],w=1.8+r()*4,d=1.7+r()*4;
  if(mundo===6&&n%3!==0){tree(PG,boxes,x,z,.75+r()*.75);continue}
  if(mundo===5&&n%3===0){
   const h=2+r()*3;
   tubeG(PG,[[x,.02,z],[x+.22,h,z]],.16,shade(col,.75),7);
   latheG(PG,[[.03,h-.36],[.94,h-.27],[1.49,h],[1.09,h+.46],[.03,h+.57]],col,12,x+.22,z);
   boxes.push({x0:x-.31,x1:x+.43,z0:z-.29,z1:z+.29,h});continue;
  }
  const h=(mundo===1?5:mundo===2?2.8:mundo===3?4:mundo===4?2.8:2)+(borde?2:0)+r()*(n%3===0?6:2.1);
  terrazasPaisaje(PG,x,z,w,d,h,col,FORMAS_PAISAJE[mundo],mundo===6?4:7,r);
  boxes.push({x0:x-w*.23,x1:x+w*.23,z0:z-d*.23,z1:z+d*.23,h:h*.68});
 }
 const c=mkChunk(i,j,sync,boxes,WG,PG);
 c.terrain=TG.mesh();
 return c;
}

{
 const antiguo=genChunk;
 genChunk=function(i,j,sync){
  return G.world>0 && G.open ? paisajePlanetario(i,j,sync) : antiguo(i,j,sync);
 };
 const liberar=disposeChunk;
 disposeChunk=function(c){if(c.terrain)c.terrain.dispose();liberar(c)};
 const actualizar=update;
 update=function(dt){
  actualizar(dt);
  if(G.state==='play'&&G.open&&G.world===4&&!P.veh&&P.y<.25&&canalVolcanico(P.x,P.z)){
   G.lavaT=(G.lavaT||0)+dt;
   if(G.lavaT>.64){G.lavaT=0;hurtP(7)}
  }else G.lavaT=0;
 };
}
