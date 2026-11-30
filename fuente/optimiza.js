/* Vegetación cercana y copas simplificadas se agrupan por sector. */
let vegetacionSector=null;
function colocarArbolUrbano(destino,detalle,simple,...pose){
 putGB(vegetacionSector?.arboles||destino,detalle(),...pose);
 if(vegetacionSector)putGB(vegetacionSector.arbolesLejos,simple(),...pose);
}
function colocarHierba(destino,mata,...pose){
 putGB(vegetacionSector?.hierba||destino,mata,...pose);
}
{
 const generar=genChunk;
 genChunk=function(...args){
  const previo=vegetacionSector;
  const lote={arboles:new GB(),arbolesLejos:new GB(),hierba:new GB()};
  vegetacionSector=lote;
  try{
   const c=generar(...args);
   for(const k of Object.keys(lote))if(lote[k].i.length)c[k]=lote[k].mesh();
   return c;
  }finally{vegetacionSector=previo}
 };
 const retirar=disposeChunk;
 disposeChunk=function(c){
  retirar(c);c.arboles?.dispose();c.arbolesLejos?.dispose();c.hierba?.dispose();
 };
}
function dibujarVegetacion(c){
 const x=c.i*BLK-cam.x,z=c.j*BLK-cam.z,dist=x*x+z*z;
 const umbral=GFX.lo?43:GFX.q==='ultra'?86:62;
 const detallada=dist<umbral*umbral?c.arboles:c.arbolesLejos;
 const hierba=dist<(GFX.lo?31:45)**2?c.hierba:null;
 if(!detallada&&!hierba)return;
 gl.uniform1f(U.uBr,4);setU(0,0,1,1,1,1,0);
 detallada?.draw();hierba?.draw();
 gl.uniform1f(U.uBr,1);
}
