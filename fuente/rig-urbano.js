/* Personajes originales. Una malla ponderada por personaje, con LOD y un esqueleto compartido. */
const ARTICULACIONES = [
 [ -1, 0, .95, 0], [0, 0, 1.08, 0], [1, 0, 1.35, 0], [2, 0, 1.55, 0], [3, 0, 1.64, 0],
 [2, -.23, 1.47, 0], [5, -.32, 1.39, 0], [6, -.38, 1.15, 0], [7, -.42, .93, 0], [8, -.43, .85, 0],
 [2, .23, 1.47, 0], [10, .32, 1.39, 0], [11, .38, 1.15, 0], [12, .42, .93, 0], [13, .43, .85, 0],
 [0, -.13, .94, 0], [15, -.13, .52, -.02], [16, -.13, .10, 0], [17, -.13, .06, -.10],
 [0, .13, .94, 0], [19, .13, .52, -.02], [20, .13, .10, 0], [21, .13, .06, -.10],
 [4, 0, 1.67, -.08]
];
const TRAJES_URBANOS = {
 civil:[0x526e61,0x394656,0xd1b483,0], chef:[0xe6dfca,0x434040,0x972d30,1],
 mesero:[0x2b3344,0x24263b,0xd8d6c5,0], doctor:[0xe5e9df,0x446965,0x3d8681,2],
 cientifico:[0xcdd8d4,0x454765,0x815352,2], granjero:[0x87613f,0x424b53,0xb18e57,3],
 bombero:[0x5e3742,0x373d47,0xe0ad43,4], policia:[0x30475e,0x283746,0xd0b368,3],
 rockero:[0x393244,0x27363a,0xa45855,0], futbolista:[0x286f68,0x424c5b,0xe2b541,0],
 mariachi:[0x443145,0x343142,0xc3935b,3], nino:[0xb16b4b,0x48576a,0xe6c64e,0],
 soldado:[0x657257,0x414d43,0xc2ad7e,4], zombi:[0x6c5761,0x403f4d,0x92775c,0]
};
const PIEL_URBANA = [0xbc8464,0x905c43,0xdba583,0x6f4739,0xb87954,0xa87c6a];
const PELO_URBANO = [0x2e211d,0x281e27,0x4b3024,0x634432,0x362c2d,0x59524c];
const RIG_CACHE = new Map(), ROPA_VECINAL = new Map();
function ropaUrbana(id){
 if(TRAJES_URBANOS[id])return TRAJES_URBANOS[id];
 if(!/^civv[0-9]+$/.test(id))return null;
 let ropa=ROPA_VECINAL.get(id);
 if(!ropa){
  const o=civOpts(Number(id.slice(4)));
  ropa=[o.shirt,o.pants,o.shoe,0,o.skin,o.hair,o.w,o.fem,o.bald,o.shorts];ROPA_VECINAL.set(id,ropa);
 }
 return ropa;
}
const RIG_MUNDO = ARTICULACIONES.map(mat);
const RIG_POSE = new Float32Array(16 * ARTICULACIONES.length);
const RIG_LOCAL = mat(), RIG_MODELO = mat();

function crearMallaUrbana(ropa, variante, cerca) {
 const g = new GB();
 g.joints=[]; g.weights=[];
 const [camisa,pantalon,detalle,casco,tono,cabello,contextura=1,silueta=false,calvo=false,bermuda=false] = ropa;
 const piel = ropa===TRAJES_URBANOS.zombi ? 0x879875 : (tono??PIEL_URBANA[variante]);
 const pelo = cabello??PELO_URBANO[variante];
 const ancho = [.96,1.08,.85,1.16,.92,1.01][variante]*contextura;
 const vestido = casco===2 ? .017 : 0;
 const lados = cerca ? 12 : 6;
 // Secciones elípticas: altura, centro X/Z, radios, dos articulaciones y peso de la segunda.
 function forma(perfil, color, material, n=lados, arco=2*PI) {
  const inicio = g.p.length/3, c = rgb(color);
  const cerrado = arco===2*PI, columnas = n+1;
  for (let i=0;i<perfil.length;i++) {
   const [y,x,z,rx,rz,a,b=a,peso=0] = perfil[i];
   const p0=perfil[Math.max(0,i-1)],p1=perfil[Math.min(perfil.length-1,i+1)];
   const dy=Math.abs(p1[0]-p0[0])||.001;
   for (let j=0;j<=n;j++) {
    const ang=arco*j/n+(cerrado?0:-arco/2+PI);
    const ca=Math.cos(ang),si=Math.sin(ang);
    const nx=ca/Math.max(rx,.005),nz=si/Math.max(rz,.005);
    const ny=-((p1[3]-p0[3])*nx*ca+(p1[4]-p0[4])*nz*si+
      (p1[1]-p0[1])*nx+(p1[2]-p0[2])*nz)/dy;
    const d=Math.hypot(nx,ny,nz)||1, luz=.96+.04*Math.sin(j/n*PI);
    g.p.push(x+rx*ca,y,z+rz*si); g.n.push(nx/d,ny/d,nz/d);
    g.c.push(c[0]*luz,c[1]*luz,c[2]*luz); g.u.push(j/n*3,i/(perfil.length-1)*4+material*8);
    g.joints.push(a,b); g.weights.push(1-peso,peso);
   }
  }
  for(let i=0;i<perfil.length-1;i++)for(let j=0;j<n;j++){
   const a=inicio+i*columnas+j,b=a+1,c=a+columnas,d=c+1;
   mt(g,a,c,b); mt(g,b,c,d);
  }
 }
 function volumen(x,y,z,rx,ry,rz,col,b,material=0,n=lados) {
  forma([[-1,.015],[-.68,.73],[0,1],[.68,.73],[1,.015]]
   .map(([k,s])=>[y+k*ry,x,z,rx*s,rz*s,b]),col,material,n);
 }
 forma([
  [.88,0,0,.14*ancho,.10,0],[.96,0,.005,.177*ancho,.12,0],
  [1.07,0,0,(.152+vestido-(silueta?.019:0))*ancho,.108,0,1,.55],[1.22,0,0,(.169+vestido)*ancho,.124,1,2,.30],
  [1.38,0,.003,.219*ancho,.135,2],[1.47,0,.015,.215*ancho,.105,2],[1.54,0,.008,.08,.075,2,3,.3]
 ],camisa,1);
 forma([[.87,0,0,.153*ancho,.084,0],[.95,0,0,.181*ancho,.116,0],[1.015,0,0,.172*ancho,.112,0,1,.15]],pantalon,2);
 forma([[1.01,0,0,.174*ancho,.113,0,1,.15],[1.035,0,0,.17*ancho,.112,0,1,.19]],0x383034,3);
 volumen(0,1.57,0,.058,.11,.06,piel,3);
 const cara = [.94,1.05,.98,1.12,.88,1.02][variante];
 forma([[1.60,0,-.018,.043,.055,3,4,.8],[1.64,0,-.025,.081*cara,.086,4],
  [1.702,0,-.009,.106*cara,.101,4],[1.76,0,.003,.111*cara,.103,4],
  [1.82,0,.008,.10*cara,.092,4],[1.874,0,.012,.063*cara,.059,4],[1.893,0,.012,.005,.005,4]],piel,0,cerca?16:8);
 for (const s of [-1,1]) {
  volumen(s*.104*cara,1.708,.01,.021,.042,.023,piel,4,0,6);
  if(cerca) {
   volumen(s*.043*cara,1.747,-.098,.024,.011,.009,0xe6d7c3,4,0,8);
   volumen(s*.043*cara,1.746,-.105,.009,.009,.004,0x2d2526,4,0,8);
   volumen(s*.045*cara,1.766,-.098,.026,.005,.007,pelo,4,0,8);
  }
 }
 if(cerca){
  volumen(0,1.712,-.108,.024,.034,.025,piel,4);
  volumen(0,1.665,-.097,.032,.005,.007,shade(piel,.53),23);
  volumen(0,1.649,-.079,.034,.013,.013,shade(piel,.92),23);
 }
 const peinado = [1.91,1.88,1.96,1.90,1.93,1.88][variante];
 if(!calvo)forma([[1.802,0,.014,.112*cara,.098,4],[1.855,0,.014,.102*cara,.093,4],
  [peinado-.025,variante===2?.022:0,.018,.067,.067,4],[peinado,0,.02,.007,.009,4]],pelo,3);
 if(!calvo&&(silueta||variante===2||variante===4))volumen(0,1.71,.083,.105,.127,.062,pelo,4,3,8);
 if(casco){
  const col=casco===1?0xeddfc2:detalle;
  volumen(0,casco===1?1.933:1.855,.006,.128,casco===1?.142:.074,.121,col,4,1);
  if(casco!==1)volumen(0,1.832,-.07,.14,.014,.111,shade(col,.77),4,3);
 }
 for (const s of [-1,1]) {
  const brazo=s<0?6:11, clav=brazo-1, codo=brazo+1, mano=brazo+2, dedo=brazo+3;
  const muslo=s<0?15:19, rodilla=muslo+1, pie=muslo+2, punta=muslo+3;
  const manga=variante===2||camisa===TRAJES_URBANOS.futbolista[0];
  forma([[.92,s*.42,0,.037,.035,mano],[1.02,s*.402,0,.043,.046,codo,mano,.25],
   [1.13,s*.382,0,.051,.05,codo],[1.19,s*.371,0,.055,.055,brazo,codo,.5],
   [1.29,s*.344,0,.066,.062,brazo],[1.39,s*.304,0,.074,.07,clav,brazo,.65],
   [1.46,s*.276,.005,.058,.062,clav,brazo,.25]],manga?piel:camisa,manga?0:1);
  if(manga)forma([[1.255,s*.354,0,.07,.064,brazo],[1.39,s*.306,0,.077,.074,clav,brazo,.65],[1.47,s*.273,.005,.061,.065,clav,brazo,.25]],camisa,1);
  forma([[.81,s*.431,-.002,.023,.021,mano,dedo,.86],[.85,s*.429,0,.032,.025,mano,dedo,.55],[.92,s*.42,0,.036,.034,mano],[.96,s*.416,0,.034,.033,codo,mano,.83]],piel,0);
  if(cerca)volumen(s*.4,.88,-.026,.014,.039,.02,piel,mano,0,6);
  forma([[.093,s*.13,0,.054,.063,rodilla,pie,.75],[.23,s*.13,.015,.057,.068,rodilla],
   [.38,s*.13,.01,.073,.082,rodilla],[.51,s*.13,-.02,.072,.075,muslo,rodilla,.58],
   [.64,s*.13,-.004,.091,.086,muslo],[.79,s*.135,0,.108*ancho,.096,muslo],
   [.925,s*.107,0,.098*ancho,.091,0,muslo,.54]],bermuda?piel:pantalon,bermuda?0:2);
  if(bermuda)forma([[.45,s*.13,-.02,.08,.09,muslo,rodilla,.78],[.6,s*.132,-.01,.091,.094,muslo,rodilla,.08],[.79,s*.135,0,.111*ancho,.099,muslo],[.926,s*.107,0,.10*ancho,.093,0,muslo,.54]],pantalon,2);
  forma([[.028,s*.13,-.059,.071,.127,pie,punta,.55],[.049,s*.13,-.057,.073,.128,pie,punta,.52],
   [.112,s*.13,-.022,.064,.072,pie],[.155,s*.13,.005,.056,.057,rodilla,pie,.8]],0x352d30,3);
  if(cerca){
   volumen(s*.13,.072,-.079,.064,.023,.084,shade(detalle,.60),punta,3,8);
   volumen(s*.10,1.315,-.121,.049,.039,.011,shade(camisa,.80),2,1,8);
   if(casco===3||casco===4)volumen(s*.102,1.39,-.13,.026,.025,.012,detalle,2,3,6);
  }
 }
 if(cerca)volumen(0,1.028,-.112,.035,.029,.014,detalle,0,3,8);
 return g.mesh();
}

function avanzarRigUrbano(e, dt) {
 const id = e.it.id;
 if (!ropaUrbana(id) || e.it.god || e.it.size!==1 || e.it.fused || e.it.recipe || e.team==='ally' || e.it.parts.some(p=>p.role==='wingL'||p.role==='tail')) return;
 if(e.rigU===undefined)e.rigU={variante:hstr(e.name||id+'|'+e.x+'|'+e.z)%PIEL_URBANA.length,fase:e.yaw,mv:0};
 const a=e.rigU;
 a.mv=lerp(a.mv,e.mv,Math.min(1,dt*9));
 a.fase=(a.fase+dt*a.mv*PI*(a.mv>3.8?1.05:1.35))%(2*PI);
}

function dibujarRigUrbano(e, modelo, profundidad) {
 const a=e.rigU, ropa=ropaUrbana(e.it.id);
 if(!a||!ropa)return false;
 const dx=e.x-cam.x,dz=e.z-cam.z,dy=e.y-cam.y;
 const cerca=!profundidad && dx*dx+dz*dz+dy*dy<(GFX.lo?13:23)**2;
 const clave=e.it.id+'|'+a.variante+'|'+cerca;
 let malla=RIG_CACHE.get(clave);
 if(!malla){
  if(RIG_CACHE.size>=90){
   const primero=RIG_CACHE.keys().next().value;RIG_CACHE.get(primero).dispose();RIG_CACHE.delete(primero);
  }
  malla=crearMallaUrbana(ropa,a.variante,cerca);RIG_CACHE.set(clave,malla);
 }
 const ciclo=Math.sin(a.fase),vel=clamp(a.mv/1.5,0,1),carrera=clamp((a.mv-2.8)/2.0,0,1);
 const tiempo=e.t, golpe=clamp((e.hurtT||0)*2.8,0,1);
 const reposo=Math.sin(tiempo*2+.1*a.variante), habla=e.talkT?Math.sin(tiempo*12)*.06:0;
 const ambos = (s,fase) => {
  const apoyo=fase<PI, avance=apoyo?1-2*fase/PI:-Math.cos(fase-PI);
  const altura=apoyo?0:(.11+.11*carrera)*Math.sin(fase-PI);
  const z=-(.22+.21*carrera)*avance*vel;
  const y=-.813+altura*vel;
  const flex=-2*Math.acos(clamp(Math.hypot(y,z)/.84,0,.9999));
  const cadera=Math.atan2(-z,-y)-flex*.5;
  return [cadera,flex,-cadera-flex+(apoyo?0:.24*Math.sin(fase-PI))*vel,
    .04*s*ciclo*vel, -ciclo*s*(.32+.40*carrera)*vel];
 };
 const izq=ambos(-1,(a.fase+2*PI)%(2*PI)),der=ambos(1,(a.fase+3*PI)%(2*PI));
 for(let i=0;i<ARTICULACIONES.length;i++){
  const [padre,x,y,z]=ARTICULACIONES[i], base=ARTICULACIONES[padre];
  let rx=0,rz=0,ry=0,sube=0;
  if(i===0){sube=-.021+Math.abs(ciclo)*(.026+.034*carrera)*vel;rz=ciclo*.05*vel;ry=ciclo*.10*vel}
  if(i===1){rx=-.12*carrera+.04*golpe;ry=-ciclo*.12*vel}
  if(i===2){rx=reposo*.023+.15*golpe;ry=-ciclo*.09*vel}
  if(i===3){ry=Math.sin(tiempo*1.15+a.variante)*.1*(1-vel);rx=-.04*reposo}
  if(i===4)rx=.04*ciclo*vel;
  if(i===23)rx=habla;
  for(const [inicio,pierna,s,m] of [[5,15,-1,izq],[10,19,1,der]]){
   if(i===inicio){rz=s*(.05+.07*vel);rx=m[4]*.13}
   if(i===inicio+1){rx=m[4]-(e.atkT?.45:0);rz=s*.05}
   if(i===inicio+2)rx=-.12-.45*carrera-.20*Math.max(0,m[4])-.10*Math.abs(habla);
   if(i===inicio+3){rx=.05*Math.sin(a.fase+.7);ry=s*.09}
   if(i===inicio+4)rx=-.09-carrera*.2;
   if(i===pierna){rx=m[0];rz=m[3]}
   if(i===pierna+1)rx=m[1];
   if(i===pierna+2)rx=m[2];
   if(i===pierna+3)rx=.20*Math.max(0,-ciclo*s)*vel;
  }
  partM(RIG_LOCAL,[x-(base?.[1]||0),y-(base?.[2]||0)+sube,z-(base?.[3]||0)],{rx,ry,rz,sx:1,sy:1,sz:1});
  const b=RIG_MUNDO[i];
  if(base)mmul(b,RIG_MUNDO[padre],RIG_LOCAL);else b.set(RIG_LOCAL);
  const off=i*16;
  RIG_POSE.set(b,off);
  for(let k=0;k<3;k++)RIG_POSE[off+12+k]=b[12+k]-b[k]*x-b[4+k]*y-b[8+k]*z;
 }
 setU(0,0,1,...TN,e.flash>0?.75:0);
 RIG_MODELO.set(modelo);
 const escala=clamp(e.it.ext.h/1.90,.53,1.3);
 for(let i=0;i<12;i++)RIG_MODELO[i]*=escala;
 gl.uniformMatrix4fv(U.uM,false,RIG_MODELO);
 gl.uniformMatrix4fv(U.uBones,false,RIG_POSE);
 gl.uniform1i(U.uSkin,1);
 malla.draw();
 gl.uniform1i(U.uSkin,0);
 return true;
}
