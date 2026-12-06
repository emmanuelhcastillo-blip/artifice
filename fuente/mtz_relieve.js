/* ===== Relieve real de Matanzas (SRTM, MTZ_MAPA.alturas) =====
   - El terreno es bilineal entre las esquinas de los sectores (cruces de calles); la altura de una esquina es la media de los 4 sectores vecinos.
   - Escala vertical RELIEVE.esc (la horizontal del mapa también está comprimida).
   - Cada edificio (todo lo que pasa por mtzEdif) se sube entero a la altura de su fachada y lleva un zócalo de piedra donde el terreno baja.
   - El resto de la geometría del sector (aceras, árboles, faroles, agua) sigue la pendiente vértice a vértice.
   - El shader recibe el mismo relieve como textura para reconocer acera, césped y calzada a cualquier altura. */
const RELIEVE={esc:.5,E:null,N:0,H:0,tex:null};
function relieveActivo(){return typeof MTZ_MAPA!=='undefined'&&!!MTZ_MAPA&&G.open&&(G.world||0)===0}
function relieveEsquinas(){if(RELIEVE.E&&RELIEVE.H===HALF)return RELIEVE.E;const M=MTZ_MAPA,H=HALF,N=2*H+2,E=new Float32Array(N*N);
 const hc=(i,j)=>{const z=M.celdas&&M.celdas[i+','+j];if(z==='mar')return 0;const a=M.alturas&&M.alturas[i+','+j];return a===undefined?null:a};
 for(let a=0;a<N;a++)for(let b=0;b<N;b++){const i=a-H-1,j=b-H-1;// esquina entre los sectores i,i+1 y j,j+1
  let s=0,n=0;for(const[p,q]of[[0,0],[1,0],[0,1],[1,1]]){const v=hc(i+p,j+q);if(v!==null){s+=v;n++}}
  const borde=Math.max(Math.abs(i+.5),Math.abs(j+.5))>=H+.4;E[b*N+a]=borde||!n?0:s/n*RELIEVE.esc}
 RELIEVE.E=E;RELIEVE.N=N;RELIEVE.H=H;RELIEVE.tex=null;return E}
function terrenoY(x,z){if(!relieveActivo())return 0;const E=relieveEsquinas(),N=RELIEVE.N,H=RELIEVE.H;
 let u=x/BLK+H+.5,v=z/BLK+H+.5;u=Math.min(N-1.0001,Math.max(0,u));v=Math.min(N-1.0001,Math.max(0,v));const a=Math.floor(u),b=Math.floor(v),fx=u-a,fz=v-b;
 return(E[b*N+a]*(1-fx)+E[b*N+a+1]*fx)*(1-fz)+(E[(b+1)*N+a]*(1-fx)+E[(b+1)*N+a+1]*fx)*fz}
/* textura del relieve para el shader */
function relieveUniform(){try{const cp=gl.getParameter(gl.CURRENT_PROGRAM);gl.useProgram(PM);
 if(!relieveActivo()){gl.uniform4f(U.uRelP,0,0,1,BLK);gl.useProgram(cp);return}
 const E=relieveEsquinas();if(!RELIEVE.tex){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,RELIEVE.N,RELIEVE.N,0,gl.RED,gl.FLOAT,E);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.activeTexture(gl.TEXTURE0);RELIEVE.tex=t}
 gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,RELIEVE.tex);gl.activeTexture(gl.TEXTURE0);
 gl.uniform1i(U.uRelT,12);gl.uniform4f(U.uRelP,1,RELIEVE.H,RELIEVE.N,BLK);gl.useProgram(cp)}catch(e){LOGE(e)}}
/* suelo: malla con pendiente en vez del plano */
function relieveMalla(){const s=HALF*BLK+22,st=BLK/8,n=Math.round(2*s/st),G=new GB(),c=rgb(0x484a50),o=G.p.length/3;
 for(let b=0;b<=n;b++)for(let a=0;a<=n;a++){const x=-s+a*st,z=-s+b*st,y=terrenoY(x,z),dx=terrenoY(x+1,z)-terrenoY(x-1,z),dz=terrenoY(x,z+1)-terrenoY(x,z-1),l=Math.hypot(dx,2,dz);
  G.p.push(x,y,z);G.n.push(-dx/l,2/l,-dz/l);G.c.push(c[0],c[1],c[2]);G.u.push(0,0)}
 for(let b=0;b<n;b++)for(let a=0;a<n;a++){const k=o+b*(n+1)+a;G.i.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
 return G.mesh()}
{let llano=null,conRel=null,clave='';
 const envolver=()=>{if(groundM&&groundM.__rel)return;llano=groundM;groundM={__rel:1,draw(){if(relieveActivo()){const k=HALF+'';if(!conRel||clave!==k){try{conRel&&conRel.dispose&&conRel.dispose()}catch(e){}RELIEVE.E=null;conRel=relieveMalla();clave=k}relieveUniform();conRel.draw()}else{relieveUniform();llano.draw()}},dispose(){try{llano.dispose&&llano.dispose()}catch(e){}}}};
 const f=mkGround;mkGround=function(){f();envolver()};envolver()}
/* ¿el triángulo de la calzada sale por encima? Comprobación de winding: si el suelo no se ve, se invierte. */
/* edificios: se suben enteros a la altura de su fachada */
{const f=mtzEdif;mtzEdif=function(C,x,z,w,d,h,col,draw){if(!C.rig||!relieveActivo())return f(C,x,z,w,d,h,col,draw);
 const L=['PG','DG','LG','NG'].map(k=>[C[k],C[k]?C[k].p.length:0]),nb=C.boxes.length;const r=f(C,x,z,w,d,h,col,draw);
 const lx=x-C.cx,lz=z-C.cz;let fx=x,fz=z;if(Math.abs(lx)>2||Math.abs(lz)>2){if(Math.abs(lx)>Math.abs(lz))fx=C.cx+Math.sign(lx)*16;else fz=C.cz+Math.sign(lz)*16}
 const base=terrenoY(fx,fz);
 for(const[g,s]of L){if(!g)continue;for(let q=s+1;q<g.p.length;q+=3)g.p[q]+=base;C.rig.push([g,s,g.p.length])}
 for(let q=nb;q<C.boxes.length;q++){C.boxes[q].h+=base;C.boxes[q].rig=1}
 const mn=Math.min(terrenoY(x-w/2,z-d/2),terrenoY(x+w/2,z-d/2),terrenoY(x-w/2,z+d/2),terrenoY(x+w/2,z+d/2));
 if(base-mn>.12){const s=C.PG.p.length;mtzB(C.PG,x-w/2-.06,mn-.4,z-d/2-.06,x+w/2+.06,base+.18,z+d/2+.06,0xa9a08c);C.rig.push([C.PG,s,C.PG.p.length])}
 return r}}
function mtzRelieveAplicar(C){if(!relieveActivo())return;
 for(const g of[C.PG,C.DG,C.LG,C.NG,C.WG]){if(!g)continue;const salta=new Uint8Array(g.p.length/3);for(const[gg,s,e]of C.rig)if(gg===g)salta.fill(1,s/3,e/3);
  for(let v=0;v<salta.length;v++)if(!salta[v]){const q=v*3;g.p[q+1]+=terrenoY(g.p[q],g.p[q+2])}}
 for(const b of C.boxes)if(!b.rig)b.h+=terrenoY((b.x0+b.x1)/2,(b.z0+b.z1)/2)}
/* nadie se queda bajo el terreno: gente, enemigos y vehículos */
for(const n of['updCivil','updEnt','updVeh']){try{const f=eval(n);if(typeof f!=='function')continue;const w=function(e,dt){const r=f.apply(this,arguments);if(e&&!e.dead&&relieveActivo()){const t=terrenoY(e.x,e.z);if(!((e.y||0)>=t-.02)){e.y=t;if(e.vy<0)e.vy=0}}return r};
 if(n==='updCivil')updCivil=w;else if(n==='updEnt')updEnt=w;else updVeh=w}catch(e){LOGE(e)}}
