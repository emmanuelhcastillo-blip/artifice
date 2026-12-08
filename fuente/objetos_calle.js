/* ===== Objetos de calle propios (lotes 08 y 09 del Drive, piezas MTZ-OBJ) =====
   Colocados desde www/mundo/objetos.json (tools/osm/objetos_calle.py) y dibujados como M3D estáticos con dos niveles:
   _c de cerca (< OC.cerca m) y _l de lejos (hasta OC.dist m). Colisión en caja al construir cada tesela. */
const OC={lista:null,dist:55,cerca:16,M:new Float32Array(16),n:0,tri:0};
async function ocCargar(){try{OC.lista=await(await fetch(MR_BASE+'objetos.json')).json()}catch(e){console.warn('objetos de calle',e);OC.lista={o:[]}}}
function ocConstruir(T,cajas){if(!OC.lista)return;const S=MR.TES,x0=T.kx*S,z0=T.kz*S;T.oc=[];
 for(const[id,x,z,giro,c]of OC.lista.o){if(x<x0||x>=x0+S||z<z0||z>=z0+S)continue;const y=mrAlt(x,z);T.oc.push([id,x,y,z,Math.cos(giro),Math.sin(giro)]);
  if(c){const co=Math.abs(Math.cos(giro)),si=Math.abs(Math.sin(giro)),hx=c[0]*co+c[1]*si,hz=c[0]*si+c[1]*co;cajas.push({x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz,h:y+c[2],base:y-.2})}}}
function ocModelo(id,d){const pref=d<OC.cerca?'_c':'_l',otro=d<OC.cerca?'_l':'_c';return g3Get(id+pref)||g3Get(id+otro)}
function ocDibujar(cx,cz){if(typeof G3==='undefined'||!G3.ok)return;let n=0,tri=0;const M=OC.M,D=OC.dist;
 for(const T of MR.tes.values()){if(!T.listo||!T.oc||!T.oc.length)continue;
  for(const[id,x,y,z,c,s]of T.oc){const d=Math.hypot(x-cx,z-cz);if(d>D)continue;if(!mrVisible(x-1,y,z-1,x+1,y+2,z+1))continue;const m=ocModelo(id,d);if(!m)continue;
   M[0]=c;M[1]=0;M[2]=-s;M[3]=0;M[4]=0;M[5]=1;M[6]=0;M[7]=0;M[8]=s;M[9]=0;M[10]=c;M[11]=0;M[12]=x;M[13]=y;M[14]=z;M[15]=1;
   setU(0,0,1,TN[0],TN[1],TN[2],0);gl.uniformMatrix4fv(U.uM,false,M);gl.uniform1i(U.uSkin,0);gl.uniform1i(G3.uGT,6);gl.bindVertexArray(m.vao);
   for(const p of m.meta.prims){if(p.t>=0){gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,m.texs[p.t]);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(G3.uGHas,1)}else gl.uniform1i(G3.uGHas,0);gl.drawElements(gl.TRIANGLES,p.n,m.ibt,p.s*m.ibb);tri+=p.n/3}
   gl.bindVertexArray(null);gl.uniform1i(G3.uGHas,0);n++}}
 OC.n=n;OC.tri=tri}
