/* ===== sombras reales del sol (mapa de sombras) ===== */
let SHN=matchMedia('(pointer:coarse)').matches?1024:1536,SHE=matchMedia('(pointer:coarse)').matches?44:52;
const shTex=gl.createTexture(),shFB=gl.createFramebuffer();
gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SHN,SHN,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
let shOK=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;const shSup=shOK;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
gl.useProgram(PM);gl.uniform1i(U.uSh,1);gl.uniform1f(U.uShSize,SHN);gl.uniform1f(U.uShOn,0);gl.uniform1f(U.uSP,0);
const LVP=mat(),LVm=mat(),LPm=mat();
function shadowMats(cx,cz){const f=[-SUN[0],-SUN[1],-SUN[2]];let up=[0,1,0];if(Math.abs(f[1])>.95)up=[0,0,1];
 let r=[f[1]*up[2]-f[2]*up[1],f[2]*up[0]-f[0]*up[2],f[0]*up[1]-f[1]*up[0]];const rl=Math.hypot(...r);r=r.map(v=>v/rl);
 const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],D=110,e=[cx-f[0]*D,-f[1]*D,cz-f[2]*D],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],tx0=-dt(r,e),ty0=-dt(u,e),tex=2*SHE/SHN;
 LVm.fill(0);LVm[0]=r[0];LVm[4]=r[1];LVm[8]=r[2];LVm[12]=Math.round(tx0/tex)*tex;LVm[1]=u[0];LVm[5]=u[1];LVm[9]=u[2];LVm[13]=Math.round(ty0/tex)*tex;LVm[2]=-f[0];LVm[6]=-f[1];LVm[10]=-f[2];LVm[14]=dt(f,e);LVm[15]=1;
 LPm.fill(0);const N=1,Fr=300;LPm[0]=1/SHE;LPm[5]=1/SHE;LPm[10]=-2/(Fr-N);LPm[14]=-(Fr+N)/(Fr-N);LPm[15]=1;mmul(LVP,LPm,LVm)}
let SHF=0;function shadowPass(){if(isTouch&&GFX.q!=='ultra'&&(SHF++&1)&&shTex&&G.state==='play'&&!G.warp){gl.uniform1f(U.uShOn,shOK?1:0);if(shOK){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.activeTexture(gl.TEXTURE0);gl.uniformMatrix4fv(U.uLVP,false,LVP)}return}const on=shOK&&(G.day===undefined?1:G.day)>.14&&(G.space||0)<.3&&G.state!=='menu';
 if(!on){gl.uniform1f(U.uShOn,0);return}
 const cx=P.veh?P.veh.x:P.x,cz=P.veh?P.veh.z:P.z;shadowMats(cx,cz);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,shFB);gl.viewport(0,0,SHN,SHN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2.5,5);
 gl.uniformMatrix4fv(U.uVP,false,LVP);gl.uniform1f(U.uSP,1);gl.uniform1i(U.uInst,0);gl.depthMask(true);
 for(const c of chunks.values()){if(Math.abs(c.i*BLK-cx)>SHE+BLK*.5+6||Math.abs(c.j*BLK-cz)>SHE+BLK*.5+6)continue;/* 24-nov: antes +34 m dibujaba bloques fuera del mapa de sombras */const sy=Math.max(.001,ease(c.t));trs(Mt,0,0,0,0,0,1,sy,1);gl.uniformMatrix4fv(U.uM,false,Mt);if(isTouch&&GFX.q!=='ultra')sombraSector(c);else{if(c.walls)c.walls.draw();if(c.plain)c.plain.draw()}}
 drawObjs(true);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.activeTexture(gl.TEXTURE0);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(U.uSP,0);gl.uniform1f(U.uShOn,1);
 gl.uniformMatrix4fv(U.uLVP,false,LVP)}
