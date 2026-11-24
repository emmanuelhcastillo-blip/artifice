/* Cajas de frustum calculadas una vez por cámara. Las sombras estáticas usan un proxy reducido. */
const PLANOS_CAMARA = new Float32Array(24);
function prepararFrustum() {
 for(let i=0;i<6;i++){
  const eje=i>>1,signo=i%2?-1:1, p=i*4;
  for(let k=0;k<4;k++)PLANOS_CAMARA[p+k]=VP[k*4+3]+signo*VP[k*4+eje];
 }
}

function cajaVisible(x,y,z,rx,ry,rz) {
 const p=PLANOS_CAMARA;
 for(let i=0;i<24;i+=4){
  if(p[i]*x+p[i+1]*y+p[i+2]*z+p[i+3]+
   Math.abs(p[i])*rx+Math.abs(p[i+1])*ry+Math.abs(p[i+2])*rz<0)return false;
 }
 return true;
}

function visibilidadSector(c) {
 const alto=c.alturaVisual??(c.alturaVisual=Math.max(14,...c.boxes.map(b=>b.h+12)));
 return cajaVisible(c.i*BLK,alto*.56,c.j*BLK,BLK*.65,alto*.66,BLK*.65);
}

function sombraSector(c) {
 if(c.shadowProxy===undefined){
  const g=new GB();
  for(const b of c.boxes){
   box(g,b.x0,0,b.z0,b.x1,b.h,b.z1,0x222222);
  }
  c.shadowProxy=g.mesh();
 }
 if(c.shadowProxy)c.shadowProxy.draw();
}

{
 const retirar=disposeChunk;
 disposeChunk=function(c){if(c.shadowProxy)c.shadowProxy.dispose();retirar(c)};
}
