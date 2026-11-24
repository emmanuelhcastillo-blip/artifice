const ERRL={};function LOGE(x){try{const k=String(x&&x.message||x).slice(0,80);ERRL[k]=(ERRL[k]||0)+1;if(ERRL[k]<=2)console.warn('[ARTÍFICE]',k)}catch(_){}}
/* ===== ARTÍFICE · motor 3: render físico con Three.js (PBR, sombras suaves, luz de cielo) ===== */
const $=s=>document.querySelector(s),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,rnd=Math.random;
function mul32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hstr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const rgb=h=>[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];
const q8=v=>clamp(v,0,255)|0;
const shade=(h,f)=>(q8(((h>>16)&255)*f)<<16)|(q8(((h>>8)&255)*f)<<8)|q8((h&255)*f);
const canvas=$('#c');
const R3=(()=>{try{return new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',stencil:false})}catch(e){document.body.innerHTML='<p style="color:#fff;padding:24px;font:18px sans-serif">Tu teléfono no soporta WebGL2. Prueba con Chrome actualizado.</p>';throw e}})();
R3.outputColorSpace=THREE.SRGBColorSpace;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=1.05;R3.autoClear=false;
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.setPixelRatio(1);
/* ---- estado que el juego escribe (antes: uniforms de WebGL) ---- */
const ST={uM:null,uVP:null,uMode:0,uUseTex:0,uAlpha:1,uMul:[1,1,1],uFlash:0,uBr:0,uRoad:1,uLo:0,uAmb:1,uDay:1,uSP:0,uInst:0,uFog:[70,255],uPL:[0,0,0,0],uLP:new Float32Array(16),uSun:[.45,.85,.35],uCamP:[0,0,0],uFogC:[.84,.93,.98],uTime:0,dm:true};
const U=new Proxy({},{get:(t,k)=>k});
const GLI={COLOR_BUFFER_BIT:16384,DEPTH_BUFFER_BIT:256,
 uniformMatrix4fv(l,t,m){ST[l]=m},uniform1f(l,v){ST[l]=v},uniform1i(l,v){ST[l]=v},uniform2f(l,a,b){ST[l]=[a,b]},uniform3f(l,a,b,c){ST[l]=[a,b,c]},uniform4f(l,a,b,c,d){ST[l]=[a,b,c,d]},
 uniform4fv(l,a){if(l==='uLP')ST.uLP.set(a);else ST[l]=Array.from(a)},depthMask(b){ST.dm=!!b},
 clear(b){if(b===256&&FR.on){FR.pass++;FR.vp[FR.pass]=null}},getExtension(){return null},getParameter(){return 0},checkFramebufferStatus(){return 0}};
const gl=new Proxy(GLI,{get:(t,k)=>k in t?t[k]:(typeof k==='string'&&k===k.toUpperCase()?0:()=>0)});
const PM=0,PS=0,SU=U;
/* ---- matrices (column-major) ---- */
const mat=()=>new Float32Array(16);
function mmul(o,a,b){for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3}return o}
function persp(o,fy,asp,n,f){const t=1/Math.tan(fy/2);o.fill(0);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
const _A=mat(),_B=mat(),_C=mat();
function trs(o,x,y,z,ry,rx,sx,sy,sz){const cy=Math.cos(ry),sn=Math.sin(ry),cx=Math.cos(rx),sx_=Math.sin(rx);
 o[0]=cy*sx;o[1]=0;o[2]=-sn*sx;o[3]=0;o[4]=sn*sx_*sy;o[5]=cx*sy;o[6]=cy*sx_*sy;o[7]=0;o[8]=sn*cx*sz;o[9]=-sx_*sz;o[10]=cy*cx*sz;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o}
function partM(o,pv,r){let rx=0,rz=0,sx=1,sy=1,sz=1,ry=0;if(r){rx=r.rx;rz=r.rz;sx=r.sx;sy=r.sy;sz=r.sz;ry=r.ry||0}
 const ca=Math.cos(rx),sa=Math.sin(rx),cb=Math.cos(rz),sb=Math.sin(rz);
 o[0]=cb*sx;o[1]=sb*sx;o[2]=0;o[3]=0;o[4]=-sb*ca*sy;o[5]=cb*ca*sy;o[6]=sa*sy;o[7]=0;o[8]=sb*sa*sz;o[9]=-cb*sa*sz;o[10]=ca*sz;o[11]=0;
 if(ry){const c=Math.cos(ry),s=Math.sin(ry);for(const i of[0,4,8]){const x=o[i],z=o[i+2];o[i]=c*x+s*z;o[i+2]=-s*x+c*z}}
 o[12]=pv[0];o[13]=pv[1];o[14]=pv[2];o[15]=1;return o}
/* ---- cámara ---- */
const cam={x:0,y:1.7,z:0,yaw:0,pitch:0,fov:75*PI/180,asp:1,near:.1,far:420};
const Pm=mat(),Vm=mat(),VP=mat(),VPvm=mat(),Id=(()=>{const m=mat();m[0]=m[5]=m[10]=m[15]=1;return m})();
function updateCam(){const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);const r=[cy,0,-sy,sp*sy,cp,sp*cy,cp*sy,-sp,cp*cy];
 Vm[0]=r[0];Vm[1]=r[3];Vm[2]=r[6];Vm[3]=0;Vm[4]=r[1];Vm[5]=r[4];Vm[6]=r[7];Vm[7]=0;Vm[8]=r[2];Vm[9]=r[5];Vm[10]=r[8];Vm[11]=0;
 Vm[12]=-(r[0]*cam.x+r[1]*cam.y+r[2]*cam.z);Vm[13]=-(r[3]*cam.x+r[4]*cam.y+r[5]*cam.z);Vm[14]=-(r[6]*cam.x+r[7]*cam.y+r[8]*cam.z);Vm[15]=1;
 persp(Pm,cam.fov,cam.asp,cam.near,cam.far);mmul(VP,Pm,Vm);persp(_A,cam.fov,cam.asp,.02,20);VPvm.set(_A)}
/* ---- mallas: el juego arma geometría, Three.js la dibuja ---- */
class GB{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[]}
 q(v,n,cols,uv){const o=this.p.length/3;for(let k=0;k<4;k++){this.p.push(v[k][0],v[k][1],v[k][2]);this.n.push(n[0],n[1],n[2]);const c=cols[k];this.c.push(c[0],c[1],c[2]);this.u.push(uv?uv[k*2]:0,uv?uv[k*2+1]:0)}this.i.push(o,o+1,o+2,o,o+2,o+3)}
 get empty(){return !this.p.length}
 mesh(){return this.empty?null:new Mesh(this)}}
class Mesh{constructor(g){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));
  G.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));G.setIndex(g.p.length/3>65535?new THREE.Uint32BufferAttribute(g.i,1):new THREE.Uint16BufferAttribute(g.i,1));
  G.computeBoundingSphere();this.geo=G;this.count=g.i.length}
 draw(){REC(this.geo)}
 dispose(){this.geo.dispose()}}
const FS_={top:1,px:.88,nx:.8,pz:.74,nz:.93,bot:.5};
function box(G,x0,y0,z0,x1,y1,z1,col,o={}){const c=rgb(col),f=k=>c.map(v=>v*k),lo=o.lo??.78;const w=x1-x0,h=y1-y0,d=z1-z0;let uvx=null,uvz=null;
 if(o.wall){const t=h/3.4,a=d/3.2,b=w/3.2;uvx=[0,0,a,0,a,t,0,t];uvz=[0,0,b,0,b,t,0,t]}
 const side=(k)=>{const a=f(k*lo),b=f(k);return[a,a,b,b]};
 G.q([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],side(FS_.px),uvx);G.q([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],side(FS_.nx),uvx);
 G.q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],side(FS_.pz),uvz);G.q([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],side(FS_.nz),uvz);
 if(o.top!==false){const t=f(FS_.top);G.q([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[t,t,t,t],null)}
 if(o.bot){const t=f(FS_.bot);G.q([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],[t,t,t,t],null)}}
function rbox(G,x0,y0,z0,x1,y1,z1,col,o={}){const w=x1-x0,h=y1-y0,d=z1-z0,m=Math.min(w,h,d);
 if(m<.07||o.seg===1)return box(G,x0,y0,z0,x1,y1,z1,col,{bot:true,lo:o.lo??.82});
 const r=Math.min(o.r??m*.4,m*.5-.002),seg=o.seg||(m>.2?3:2),lo=o.lo??.8,hx=w/2,hy=h/2,hz=d/2,cx=x0+hx,cy=y0+hy,cz=z0+hz,c=rgb(col);
 const ax=hh=>seg===3?[-hh,-hh+r*.5,-hh+r,hh-r,hh-r*.5,hh]:[-hh,-hh+r,hh-r,hh],A=[ax(hx),ax(hy),ax(hz)],H=[hx,hy,hz],ir=[hx-r,hy-r,hz-r];
 for(let f=0;f<6;f++){const a=f>>1,sg=f&1?-1:1,b=(a+1)%3,cc=(a+2)%3,U_=A[b],V=A[cc],base=G.p.length/3;
  for(let j=0;j<V.length;j++)for(let i=0;i<U_.length;i++){const p=[0,0,0];p[a]=sg*H[a];p[b]=U_[i];p[cc]=V[j];
   const q=[Math.max(-ir[0],Math.min(ir[0],p[0])),Math.max(-ir[1],Math.min(ir[1],p[1])),Math.max(-ir[2],Math.min(ir[2],p[2]))];
   let n0=p[0]-q[0],n1=p[1]-q[1],n2=p[2]-q[2];const l=Math.hypot(n0,n1,n2)||1;n0/=l;n1/=l;n2/=l;
   const py=cy+q[1]+n1*r,t=(py-y0)/h,k=(lo+(1-lo)*t)*(n1<-.3?.8:1);
   G.p.push(cx+q[0]+n0*r,py,cz+q[2]+n2*r);G.n.push(n0,n1,n2);G.c.push(c[0]*k,c[1]*k,c[2]*k);G.u.push(0,0)}
  const W=U_.length;for(let j=0;j<V.length-1;j++)for(let i=0;i<W-1;i++){const q0=base+j*W+i,q1=q0+1,q2=q0+W+1,q3=q0+W;if(sg>0)G.i.push(q0,q1,q2,q0,q2,q3);else G.i.push(q0,q2,q1,q0,q3,q2)}}}
function prism(G,cx,cy,cz,th,dia,col){const c=rgb(col),R=dia/2,n=14,x0=cx-th/2,x1=cx+th/2;
 for(let k=0;k<n;k++){const a0=k/n*PI*2,a1=(k+1)/n*PI*2,y0=Math.cos(a0)*R,z0=Math.sin(a0)*R,y1=Math.cos(a1)*R,z1=Math.sin(a1)*R,am=(a0+a1)/2,ny=Math.cos(am),nz=Math.sin(am),s=.85+.15*ny;
  const cc=c.map(v=>v*s);G.q([[x0,cy+y0,cz+z0],[x0,cy+y1,cz+z1],[x1,cy+y1,cz+z1],[x1,cy+y0,cz+z0]],[0,ny,nz],[cc,cc,cc,cc],null);
  const c2=c.map(v=>v*.9);G.q([[x1,cy,cz],[x1,cy+y0,cz+z0],[x1,cy+y1,cz+z1],[x1,cy+y1,cz+z1]],[1,0,0],[c2,c2,c2,c2],null);G.q([[x0,cy,cz],[x0,cy+y1,cz+z1],[x0,cy+y0,cz+z0],[x0,cy+y0,cz+z0]],[-1,0,0],[c2,c2,c2,c2],null)}}
const unitBoxG=new GB();box(unitBoxG,-.5,-.5,-.5,.5,.5,.5,0xffffff,{bot:true,lo:1});const unitBox=unitBoxG.mesh();
const unitQuadG=new GB();unitQuadG.q([[-.5,0,.5],[.5,0,.5],[.5,0,-.5],[-.5,0,-.5]],[0,1,0],[[1,1,1],[1,1,1],[1,1,1],[1,1,1]],null);const unitQuad=unitQuadG.mesh();
const unitPrismG=new GB();prism(unitPrismG,0,0,0,1,1,0xffffff);const unitPrism=unitPrismG.mesh();
function bakePart(boxes,pv,role,lod,org){let sm=null;try{sm=sdfBake(boxes,pv,role,lod,org)}catch(e){console.warn('sdf',e)}if(sm)return sm;const G=new GB();boxes.forEach((b,k)=>{const n=.95+((k*37)%11)/110;
 if(b[7]===1){prism(G,b[0]-pv[0],b[1]-pv[1],b[2]-pv[2],b[3],b[4],b[6])}
 else rbox(G,b[0]-pv[0]-b[3]/2,b[1]-pv[1]-b[4]/2,b[2]-pv[2]-b[5]/2,b[0]-pv[0]+b[3]/2,b[1]-pv[1]+b[4]/2,b[2]-pv[2]+b[5]/2,n<1?shade(b[6],n):b[6],{r:role==='head'?Math.min(b[3],b[4],b[5])*.5:undefined,lo:.82})});return G.mesh()}
/* ---- textura de fachadas (ventanas, puertas, toldos) ---- */
const winTex=(()=>{const S=256,C=document.createElement('canvas'),M=document.createElement('canvas');C.width=M.width=S*4;C.height=M.height=S*2;const g=C.getContext('2d'),m=M.getContext('2d');
 g.fillStyle='#f0f0f0';g.fillRect(0,0,S*4,S*2);m.fillStyle='#000';m.fillRect(0,0,S*4,S*2);
 const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const GL=(ox,oy,x,y,w,h,ref)=>{R(m,ox+x,oy+y,w,h,'#fff');const gr=g.createLinearGradient(0,oy+y,0,oy+y+h);gr.addColorStop(0,ref?'#7fb4e0':'#4f86b8');gr.addColorStop(.55,'#2c4f74');gr.addColorStop(1,'#15283d');g.fillStyle=gr;g.fillRect(ox+x,oy+y,w,h);
  g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(ox+x,oy+y+h*.55);g.lineTo(ox+x+w*.55,oy+y);g.lineTo(ox+x+w*.8,oy+y);g.lineTo(ox+x,oy+y+h*.85);g.closePath();g.fill();
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(ox+x,oy+y,w,5);g.fillRect(ox+x,oy+y,4,h)};
 const FR=(ox,oy,x,y,w,h,t)=>{R(g,ox+x-t,oy+y-t,w+2*t,h+2*t,'#ffffff');R(g,ox+x-t-6,oy+y-t-6,w+2*t+12,5,'#e4e4e4');R(g,ox+x-t-8,oy+y+h+t,w+2*t+16,10,'#e8e8e8');R(g,ox+x-t-8,oy+y+h+t+10,w+2*t+16,9,'#a9a9a9')};
 const cell=(i,f)=>{const ox=(i%4)*S,oy=((i/4)|0)*S;for(let k=0;k<400;k++){g.fillStyle='rgba(0,0,0,'+(Math.random()*.04)+')';g.fillRect(ox+Math.random()*S,oy+Math.random()*S,2+Math.random()*14,1)}f(ox,oy)};
 cell(0,(ox,oy)=>{FR(ox,oy,56,64,144,112,6);GL(ox,oy,56,64,68,112,1);GL(ox,oy,132,64,68,112);R(g,ox+124,oy+64,8,112,'#fff');R(g,ox+56,oy+108,144,6,'#fff');R(g,ox+60,oy+68,28,70,'rgba(236,224,196,.85)')});
 cell(1,(ox,oy)=>{R(g,ox+30,oy+50,44,138,'#c9c9c9');R(g,ox+182,oy+50,44,138,'#c9c9c9');for(let y=56;y<184;y+=9){R(g,ox+32,oy+y,40,3,'#a8a8a8');R(g,ox+184,oy+y,40,3,'#a8a8a8')}FR(ox,oy,86,44,84,150,6);GL(ox,oy,86,44,84,150,1)});
 cell(2,(ox,oy)=>{R(g,ox,oy+62,S,112,'#d9d9d9');R(g,ox,oy+54,S,8,'#fff');R(g,ox,oy+174,S,12,'#bdbdbd');GL(ox,oy,10,70,236,96,1);for(let x=66;x<236;x+=56)R(g,ox+x,oy+70,6,96,'#e8e8e8')});
 cell(3,(ox,oy)=>{R(g,ox+30,oy+168,196,16,'#e2e2e2');R(g,ox+30,oy+184,196,8,'#9d9d9d');R(g,ox+30,oy+130,196,5,'#444');for(let x=34;x<226;x+=12)R(g,ox+x,oy+130,3,38,'#444');FR(ox,oy,92,40,72,126,6);GL(ox,oy,92,40,72,126,1)});
 cell(4,(ox,oy)=>{for(let x=0;x<S;x+=32){R(g,ox+x,oy+22,16,40,'#d63a2e');R(g,ox+x+16,oy+22,16,40,'#f4f4f4');R(m,ox+x,oy+22,32,40,'#fff')}R(g,ox,oy+62,S,5,'#6a1a14');R(m,ox,oy+62,S,5,'#fff');
  R(g,ox+14,oy+76,228,140,'#ffffff');GL(ox,oy,22,84,150,124,1);GL(ox,oy,182,84,52,124);R(g,ox+174,oy+84,8,124,'#fff');R(g,ox+22,oy+150,150,5,'#fff');R(m,ox+4,oy+4,248,14,'#fff');R(g,ox+4,oy+4,248,14,'#2b2f3a')});
 cell(5,(ox,oy)=>{R(g,ox+70,oy+50,116,170,'#fff');R(m,ox+84,oy+64,88,156,'#fff');R(g,ox+84,oy+64,88,156,'#6a4326');R(g,ox+92,oy+72,72,66,'#7d5430');R(g,ox+92,oy+146,72,66,'#7d5430');R(g,ox+156,oy+142,8,8,'#d6b24a')});
 cell(6,(ox,oy)=>{R(g,ox+60,oy+80,136,120,'#e9e9e9');g.fillStyle='#fff';g.beginPath();g.arc(ox+128,oy+90,70,Math.PI,0);g.fill();R(g,ox+60,oy+90,136,110,'#fff');R(m,ox+70,oy+90,116,104,'#fff');GL(ox,oy,70,90,116,104,1)});
 cell(7,(ox,oy)=>{R(g,ox+14,oy+14,228,228,'#e6e6e6');R(g,ox+22,oy+22,212,212,'#f6f6f6');R(g,ox+14,oy+128,228,4,'#c4c4c4');R(g,ox+126,oy+14,4,228,'#c4c4c4');R(g,ox,oy+246,S,10,'#b9b9b9')});
 const a=g.getImageData(0,0,S*4,S*2),b=m.getImageData(0,0,S*4,S*2),d=a.data;for(let i=0;i<d.length;i+=4)d[i+3]=b.data[i];
 const t=new THREE.DataTexture(new Uint8Array(d.buffer),S*4,S*2,THREE.RGBAFormat);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t})();
/* ---- estado de dibujo ---- */
const SUN=(()=>{const v=[.45,.85,.35],l=Math.hypot(...v);return v.map(a=>a/l)})();
const FOGC=[.84,.93,.98],SKY={top:[.16,.5,.9],hz:[.72,.88,.98]};
let TIME=0;
function setU(mode,tex,alpha,mr,mg,mb,flash){ST.uMode=mode;ST.uUseTex=tex;ST.uAlpha=alpha;ST.uMul=[mr,mg,mb];ST.uFlash=flash||0}
function setFog(a,b){ST.uFog=[a,b]}
const PL=[0,0,0,0];
/* ---- uniforms compartidos por todos los materiales ---- */
const SH={uDay:{value:1},uTime:{value:0},uMatOn:{value:0},uMA:{value:null},uMN:{value:null},uWin:{value:winTex}};
const MATS={on:false,loaded:0};
const GLSL_H=`
uniform float uDay,uTime,uMatOn,uAmbK;uniform highp sampler2DArray uMA,uMN;uniform sampler2D uWin;varying vec3 vW,vO,vNw;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h3(vec3(i,1.)),b=h3(vec3(i+vec2(1.,0.),1.)),c=h3(vec3(i+vec2(0.,1.),1.)),d=h3(vec3(i+1.,1.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
vec3 tpw(vec3 n){vec3 w=pow(abs(n),vec3(6.));return w/(w.x+w.y+w.z+1e-4);}
void pbm(float L,vec3 p,float sc,vec3 n,out vec3 a,out vec3 nn,out float r){
 p*=sc;vec3 w=tpw(n);vec3 dx=dFdx(p),dy=dFdy(p);a=vec3(0.);r=0.;vec3 tX=vec3(0.,0.,1.),tY=tX,tZ=tX;vec4 q;
 if(w.x>.03){a+=textureGrad(uMA,vec3(p.zy,L),dx.zy,dy.zy).rgb*w.x;
#ifndef LO
 q=textureGrad(uMN,vec3(p.zy,L),dx.zy,dy.zy);tX=vec3(q.x*2.-1.,1.-q.y*2.,q.z*2.-1.);r+=q.a*w.x;
#else
 r+=.8*w.x;
#endif
 }
 if(w.y>.03){a+=textureGrad(uMA,vec3(p.xz,L),dx.xz,dy.xz).rgb*w.y;
#ifndef LO
 q=textureGrad(uMN,vec3(p.xz,L),dx.xz,dy.xz);tY=vec3(q.x*2.-1.,1.-q.y*2.,q.z*2.-1.);r+=q.a*w.y;
#else
 r+=.8*w.y;
#endif
 }
 if(w.z>.03){a+=textureGrad(uMA,vec3(p.xy,L),dx.xy,dy.xy).rgb*w.z;
#ifndef LO
 q=textureGrad(uMN,vec3(p.xy,L),dx.xy,dy.xy);tZ=vec3(q.x*2.-1.,1.-q.y*2.,q.z*2.-1.);r+=q.a*w.z;
#else
 r+=.8*w.z;
#endif
 }
 float ws=(w.x>.03?w.x:0.)+(w.y>.03?w.y:0.)+(w.z>.03?w.z:0.)+1e-4;a/=ws;r/=ws;
 tX=vec3(tX.xy+n.zy,abs(tX.z)*n.x);tY=vec3(tY.xy+n.xz,abs(tY.z)*n.y);tZ=vec3(tZ.xy+n.xy,abs(tZ.z)*n.z);
 nn=normalize(tX.zyx*w.x+tY.xzy*w.y+tZ.xyz*w.z);}
`;
/* bloque de superficie: misma lógica de materiales del motor anterior, ahora alimentando PBR */
const GLSL_SURF=`
 vec3 vC=vColor;vec3 c=vC*diffuse;float gm=0.;vec3 em=vec3(0.);vec3 n=normalize(vNw);float hgt=.5;float mw=0.,mr=.85;float mL=-1.,msc=.5;vec3 mp=vW,mt=vec3(1.);
 float vD=length(vW-cameraPosition);
#if UTEX==1
 {vec2 cu=floor(vUv);float fl=cu.y;float sd=floor(vW.x*.11)+floor(vW.z*.11)*13.;float hb=h3(vec3(cu.x,fl,sd)),hs=h3(vec3(sd,7.,3.));float ty;
  if(fl<.5){ty=hb<.62?4.:hb<.8?5.:hs<.5?0.:2.;}else{ty=hs<.3?0.:hs<.55?1.:hs<.72?2.:hs<.88?6.:0.;if(hb>.9)ty=7.;else if(hb>.8&&fl>1.5)ty=3.;}
  vec2 f2=fract(vUv)*.94+.03;vec2 uv2=(f2+vec2(mod(ty,4.),floor(ty/4.)))*vec2(.25,.5);
  vec4 tx=textureGrad(uWin,uv2,dFdx(vUv)*vec2(.25,.5),dFdy(vUv)*vec2(.25,.5));gm=tx.a;c=mix(c*tx.rgb,tx.rgb,tx.a*.92);
  float lit=step(.62,h3(vec3(cu.x,fl,sd+5.)))*(1.-smoothstep(.08,.35,uDay));em=vec3(1.,.82,.5)*lit*gm*2.2;}
#endif
#if MODE==0
 if(uMatOn>.5){
#if BR==2
  if(n.y>.9){
#if ROAD==1
   if(abs(vW.y)<.02){mL=0.;msc=.3;mt=vec3(1.25);}else
#endif
   if(abs(vW.y+.06)<.02){mL=5.;msc=.28;}}
#elif BR==1
#if UTEX==0
  if(n.y>.9){
   if(abs(vW.y-.16)<.02&&vC.r>.7&&vC.b>vC.r&&vC.b>.78){mL=1.;msc=.45;mt=vec3(1.1);}
   else if(abs(vW.y-.24)<.02&&vC.g>vC.r*1.25&&vC.g>vC.b*1.5){mL=2.;msc=.38;}
   else if(abs(vW.y-.16)<.02&&vC.r>.8&&vC.r>vC.b*1.1&&vC.b>.7){mL=3.;msc=.5;mt=vec3(1.15);}
   else if(vW.y>3.&&vC.r>.2){mL=4.;msc=.55;mt=mix(vec3(1.),vC*2.2,.55);}}
#else
  if(abs(n.y)<.5&&vW.y>.3){float bh=h3(vec3(floor(vW.x*.09),floor(vW.z*.09),4.));mL=bh<.4?7.:bh<.72?8.:9.;msc=bh<.4?.55:.4;float lc=dot(vC,vec3(.3,.59,.11));mt=mix(vec3(1.),vC/(lc+.04),.8)*(.55+.9*lc);if(mL==7.)mt=mix(vec3(1.),mt,.5);}
#endif
#else
#if UTEX==0
  if(abs(vC.r-.54)<.04&&abs(vC.g-.353)<.035&&abs(vC.b-.212)<.035){mL=12.;mp=vO;msc=2.2;}
#endif
#endif
  if(mL>=0.){vec3 a,nn;float r;pbm(mL,mp,msc,n,a,nn,r);float wt=1.-gm;if(mL==12.)wt=.9;if(mL==2.)a=mix(vC,vec3(.3,.47,.16),.75)*diffuse*(a/(dot(a,vec3(.333))+.03))*.95;c=mix(c,a*mt,wt);n=normalize(mix(n,nn,wt));mw=wt;mr=r;}}
#if UTEX==0
#ifndef LO
 if(mw<.5){vec3 q=BR>0?vW:vO;float bs=.006;
#if BR==0
  {float mx=max(vC.r,max(vC.g,vC.b)),mn=min(vC.r,min(vC.g,vC.b)),sat=mx-mn;float fine=vn3(q*90.)*.6+vn3(q*230.)*.4,pat;
   if(sat<.14)pat=.5+.5*sin(q.y*260.+vn3(q*25.)*5.);
   else if(vC.g>vC.r*1.1&&vC.g>vC.b*1.05){vec3 s=abs(fract(q*45.+vec3(0.,q.x*12.,0.))-.5);pat=1.-smoothstep(.1,.45,length(s.xy+s.yz*.5));}
   else if(vC.r>vC.g&&vC.g>vC.b&&sat>.07&&sat<.55&&mx>.45)pat=vn3(q*320.);
   else pat=.5+.5*sin(q.x*230.)*sin((q.z+q.y)*230.);
   hgt=fine*.55+pat*.45;bs=.0038;}
#elif BR==1
  hgt=vn3(q*6.)*.4+vn3(q*30.)*.35+vn3(q*90.)*.25;bs=.02;
#else
  hgt=vn3(q*8.)*.4+vn3(q*40.)*.35+vn3(q*140.)*.25;bs=.04;
#endif
  bs*=1.-smoothstep(18.,60.,vD);
  vec3 dpx=dFdx(vW),dpy=dFdy(vW);vec3 r1=cross(dpy,n),r2=cross(n,dpx);float det=dot(dpx,r1);float hb=hgt*bs;vec3 gr=sign(det)*(dFdx(hb)*r1+dFdy(hb)*r2);n=normalize(abs(det)*n-gr);}
 if(mw<.5){float tn=vn3(vO*21.)*.55+vn3(vO*57.)*.45;c*=(.88+.24*tn)*(.82+.36*hgt);}
#endif
 if(mw<.5&&n.y>.9&&vW.y<.3){c*=.93+.12*fract(sin(dot(floor(vW.xz*1.6),vec2(12.9898,78.233)))*43758.5453);}
#endif
#if BR>0
 if(mw<.5&&abs(n.y)<.5&&vW.y>.3){vec2 q=abs(n.x)>abs(n.z)?vW.zy:vW.xy;float row=floor(q.y*5.);vec2 br=vec2(q.x*2.5+mod(row,2.)*.5,q.y*5.);vec2 bf=fract(br);float mortar=smoothstep(.0,.07,bf.x)*smoothstep(.0,.1,bf.y);float bv=h3(vec3(floor(br),3.));c*=(.9+.14*bv)*(.82+.18*mortar);}
#endif
 if(abs(n.y)<.6&&vW.y>.2)c*=.72+.28*smoothstep(0.,3.2,vW.y);
#if BR==2&&ROAD==1
 if(n.y>.9&&abs(vW.y)<.02){vec2 m=mod(vW.xz,44.)-22.;float ax=abs(m.x),az=abs(m.y);bool rX=ax<5.,rZ=az<5.;float aw=max(fwidth(vW.x),fwidth(vW.z))+.001;float pa=0.;vec3 pc=vec3(.95,.95,.9);
  float fade=1.-smoothstep(40.,110.,vD);
  if(rX||rZ){float wr=vn3(vec3(vW.xz*.6,1.))*.5+vn3(vec3(vW.xz*3.,2.))*.5;c*=.86+.3*wr;
   float tr=smoothstep(.5,0.,abs(ax-1.7))+smoothstep(.5,0.,abs(ax-3.4));float tz=smoothstep(.5,0.,abs(az-1.7))+smoothstep(.5,0.,abs(az-3.4));if(rX&&!rZ)c*=1.-.07*tr;if(rZ&&!rX)c*=1.-.07*tz;
   float cr=smoothstep(.62,.7,vn3(vec3(vW.xz*7.,5.)))*smoothstep(.55,.5,vn3(vec3(vW.xz*1.3,9.)));c*=1.-.25*cr*fade;
   if(rX&&!rZ){float yl=1.-smoothstep(.07,.07+aw,abs(ax-.2));pa=max(pa,yl);pc=mix(pc,vec3(.95,.72,.15),yl);float ed=1.-smoothstep(.07,.07+aw,abs(ax-4.35));pa=max(pa,ed*.9);
    float cw=step(5.4,az)*step(az,8.)*step(.5,fract(vW.x*.8))*step(ax,4.2);pa=max(pa,cw*.85);float sl=step(5.1,az)*step(az,5.4)*step(ax,4.2);pa=max(pa,sl*.9);}
   if(rZ&&!rX){float yl=1.-smoothstep(.07,.07+aw,abs(az-.2));pa=max(pa,yl);pc=mix(pc,vec3(.95,.72,.15),yl);float ed=1.-smoothstep(.07,.07+aw,abs(az-4.35));pa=max(pa,ed*.9);
    float cw=step(5.4,ax)*step(ax,8.)*step(.5,fract(vW.z*.8))*step(az,4.2);pa=max(pa,cw*.85);float sl=step(5.1,ax)*step(ax,5.4)*step(az,4.2);pa=max(pa,sl*.9);}
   float wear=.55+.45*vn3(vec3(vW.xz*4.,3.));c=mix(c,pc*(.9+.1*wr),pa*wear*fade);}}
#endif
#if MODE==1
 {float s=sin(vW.x*.35+uTime*1.3)*sin(vW.z*.3+uTime*.9);c+=vec3(.05,.08,.1)*s+.03;
  vec2 g=vW.xz*.25+vec2(uTime*.05,uTime*.03);float h1=hn(g*3.)+hn(g*7.+3.)*.5;float h2=hn(g*3.+vec2(.07,0.))+hn(g*7.+vec2(3.07,3.))*.5;float h4=hn(g*3.+vec2(0.,.07))+hn(g*7.+vec2(3.,3.07))*.5;
  n=normalize(vec3((h1-h2)*.6,1.,(h1-h4)*.6));mr=.06;mw=1.;}
#endif
 diffuseColor.rgb=pow(max(c,vec3(0.)),vec3(2.2));`;
const MATC=new Map();
function mkStd(mode,tex,br,road,lo,wind){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0});
 const def={MODE:mode,UTEX:tex,BR:br,ROAD:road};if(lo)def.LO=1;if(wind)def.WIND=1;m.defines=def;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,SH);s.uniforms.uAmbK=m.userData.amb;
  s.vertexShader='varying vec3 vW,vO,vNw;uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef WIND
 {vec3 w=(modelMatrix*vec4(transformed,1.)).xyz;if(color.g>color.r*1.12&&color.g>color.b*1.05){float hh=w.y-.2;if(hh>0.){float k=hh<1.1?hh*.28:hh*.022;float ph=w.x*.35+w.z*.3;transformed.x+=(sin(uTime*1.7+ph)+.5*sin(uTime*3.1+ph*2.3))*k*.6;transformed.z+=(cos(uTime*1.3+ph)+.4*sin(uTime*2.7+ph))*k*.45;}}}
#endif`).replace('#include <project_vertex>','#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;vO=position;vNw=normalize(mat3(modelMatrix)*objectNormal);');
  s.fragmentShader=GLSL_H+s.fragmentShader.replace('#include <color_fragment>',GLSL_SURF)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,clamp(mr,.04,1.),mw);roughnessFactor=mix(roughnessFactor,.06,gm);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize((viewMatrix*vec4(n,0.)).xyz);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=em;')
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n irradiance*=uAmbK;')};
 m.customProgramCacheKey=()=>'a3_'+mode+tex+br+road+(lo?1:0)+(wind?1:0);return m}
function getMat(mode,tex,br,road,lo,wind,dm,mul,fl,al,amb,fog){
 const key=mode+'|'+tex+'|'+br+'|'+road+'|'+lo+'|'+wind+'|'+dm+'|'+fog+'|'+Math.round(mul[0]*64)+','+Math.round(mul[1]*64)+','+Math.round(mul[2]*64)+'|'+Math.round(fl*20)+'|'+Math.round(al*40)+'|'+Math.round(amb*20);
 let m=MATC.get(key);if(m)return m;
 if(mode===2){m=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});m.color.setRGB(mul[0],mul[1],mul[2],THREE.SRGBColorSpace);}
 else{m=mkStd(mode,tex,br,road,lo,wind);m.userData.amb={value:amb};m.color.setRGB(mul[0],mul[1],mul[2]);m.envMapIntensity=.9;if(fl>0){m.emissive.setRGB(fl*1.6,fl*1.6,fl*1.6)}if(mode===1){m.roughness=.06}}
 m.fog=fog;m.depthWrite=dm;if(al<.999){m.transparent=true;m.opacity=al}m.side=THREE.FrontSide;MATC.set(key,m);return m}
/* ---- texturas PBR reales (color + normal/rugosidad) en arreglos 2D ---- */
function loadMats(){if(typeof MATB==='undefined')return;const S=512,NL=MATB.length;const arr=[MATB,MATN].map(()=>new Uint8Array(S*S*4*NL));let left=NL*2;
 const cv=document.createElement('canvas');cv.width=cv.height=S;const cx=cv.getContext('2d',{willReadFrequently:true});
 const fin=()=>{if(--left)return;[0,1].forEach(k=>{const t=new THREE.DataArrayTexture(arr[k],S,S,NL);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;(k?SH.uMN:SH.uMA).value=t});SH.uMatOn.value=1;MATS.on=true};
 [MATB,MATN].forEach((src,k)=>src.forEach((u,l)=>{const im=new Image();im.onload=()=>{try{cx.clearRect(0,0,S,S);cx.drawImage(im,0,0,S,S);arr[k].set(cx.getImageData(0,0,S,S).data,l*S*S*4);MATS.loaded++}catch(e){LOGE(e)}fin()};im.onerror=fin;im.src=u}))}
{const z=new THREE.DataArrayTexture(new Uint8Array(4*16).fill(128),1,1,16);z.needsUpdate=true;SH.uMA.value=z;SH.uMN.value=z}
/* ---- escena, luces y cámaras ---- */
const SC=new THREE.Scene();SC.matrixWorldAutoUpdate=false;
const cam3=new THREE.PerspectiveCamera(75,1,.1,420),camVM=new THREE.PerspectiveCamera(75,1,.02,20);camVM.layers.set(1);
const sunL=new THREE.DirectionalLight(0xffffff,3);sunL.castShadow=true;sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.03;sunL.layers.enableAll();SC.add(sunL);SC.add(sunL.target);
const hemiL=new THREE.HemisphereLight(0xbcd4ff,0x6b5a48,.55);hemiL.layers.enableAll();SC.add(hemiL);
const flashL=new THREE.PointLight(0xffb35a,0,0,2);flashL.layers.enableAll();SC.add(flashL);
const lampL=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xffb870,0,26,2);l.layers.enableAll();SC.add(l);return l});
for(const o of [sunL,sunL.target,hemiL,flashL,...lampL]){o.matrixWorldAutoUpdate=true}
let SHN=matchMedia('(pointer:coarse)').matches?1024:2048,SHE=matchMedia('(pointer:coarse)').matches?44:56;let shOK=true;const shSup=true;const LVP=mat(),shTex=null;
function shadowMats(){}function shadowPass(){}
function setShadowRes3(n){if(n&&n!==SHN){SHN=n}if(sunL.shadow.mapSize.x!==SHN){sunL.shadow.mapSize.set(SHN,SHN);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}}}
/* ---- cielo (mismo cielo pintado del juego) + mapa de entorno para reflejos ---- */
const SKYF=`varying vec3 vd;uniform vec3 uTop,uHz,uBot,uSunD;uniform float uTime,uDay,uCl,uLin;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+3.)*.28+n2(p*4.3+7.)*.14+n2(p*8.7)*.08;}
void main(){vec3 d=normalize(vd);float y=d.y;
 vec3 c=y>0.?mix(uHz,uTop,pow(smoothstep(0.,.6,y),.7)):mix(uHz,uBot,smoothstep(0.,-.18,y));
 float sd=dot(d,uSunD);vec3 sc=mix(vec3(.82,.9,1.),vec3(1.,.93,.7),uDay);
 c+=sc*pow(max(sd,0.),48.)*.35*(.3+.7*uDay);c+=sc*smoothstep(.9992,.9997,sd)*(uDay>.3?1.4:.9)*(1.+uLin*6.);
 if(y>.02&&uCl>0.){vec2 p=d.xz/(y+.12)*.9+vec2(uTime*.012,uTime*.005);float n=fb(p);float nl=fb(p+uSunD.xz*.07);float cl=smoothstep(.5,.8,n)*smoothstep(.02,.2,y)*uCl*.92;float lit=clamp(.55+(n-nl)*7.,0.,1.15);
  vec3 cb=mix(vec3(.08,.1,.18),mix(vec3(.5,.56,.68),vec3(1.,.985,.95),lit),uDay);vec3 cc=mix(cb,uHz*1.05,.18);cc+=vec3(1.,.8,.5)*pow(max(sd,0.),8.)*.35*uDay*(1.-lit*.5);c=mix(c,cc,cl);
  vec2 p2=d.xz/(y+.35)*vec2(.25,.9)+vec2(uTime*.006,0.);float ci=smoothstep(.5,.85,fb(p2*2.))*smoothstep(.03,.25,y)*.3*uCl*(1.-cl);c=mix(c,mix(vec3(.2,.22,.3),vec3(1.),uDay),ci);}
 gl_FragColor=vec4(uLin>.5?pow(c,vec3(2.2)):c,1.);}`;
const skyU={uTop:{value:new THREE.Vector3()},uHz:{value:new THREE.Vector3()},uBot:{value:new THREE.Vector3()},uSunD:{value:new THREE.Vector3()},uTime:{value:0},uDay:{value:1},uCl:{value:1},uLin:{value:0},
 uR:{value:new THREE.Vector3()},uU:{value:new THREE.Vector3()},uF:{value:new THREE.Vector3()},uTan:{value:new THREE.Vector2()}};
const skyScene=new THREE.Scene(),skyCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const m=new THREE.ShaderMaterial({uniforms:skyU,depthTest:false,depthWrite:false,vertexShader:'varying vec3 vd;uniform vec3 uR,uU,uF;uniform vec2 uTan;void main(){vd=uF+uR*position.x*uTan.x+uU*position.y*uTan.y;gl_Position=vec4(position.xy,.9999,1.);}',fragmentShader:SKYF});
 const ms=new THREE.Mesh(g,m);ms.frustumCulled=false;skyScene.add(ms)}
const envScene=new THREE.Scene();{const eu=Object.assign({},skyU,{uLin:{value:1},uCl:{value:1}});const m=new THREE.ShaderMaterial({uniforms:eu,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vd;void main(){vd=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKYF});
 envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),m));envScene.userData.u=eu}
const pmrem=new THREE.PMREMGenerator(R3);let envRT=null,envDay=-9,envT=-99,envSp=-9;
function updEnv(day,sp){if(Math.abs(day-envDay)<.04&&Math.abs(sp-envSp)<.05&&TIME-envT<20)return;envDay=day;envSp=sp;envT=TIME;
 const eu=envScene.userData.u;for(const k of['uTop','uHz','uBot','uSunD'])eu[k]=skyU[k];eu.uDay={value:skyU.uDay.value};eu.uTime={value:0};eu.uCl={value:skyU.uCl.value};
 envScene.children[0].material.uniforms=eu;envScene.updateMatrixWorld(true);const rt=pmrem.fromScene(envScene,0,.1,100);if(envRT)envRT.dispose();envRT=rt;SC.environment=rt.texture}
function drawSky(){FR.sky=true}
/* ---- partículas (cubitos) instanciadas ---- */
const NP=1100,pbuf=new Float32Array(NP*7);
const partMesh=(()=>{const m=new THREE.InstancedMesh(unitBox.geo,new THREE.MeshStandardMaterial({roughness:.7}),NP);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NP*3),3);m.frustumCulled=false;m.count=0;m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.castShadow=false;SC.add(m);return m})();
function drawParticles(n){if(!n)return;const a=partMesh.instanceMatrix.array,c=partMesh.instanceColor.array;n=Math.min(n,NP);
 for(let i=0;i<n;i++){const o=i*7,s=pbuf[o+3],k=i*16;a[k]=s;a[k+1]=0;a[k+2]=0;a[k+3]=0;a[k+4]=0;a[k+5]=s;a[k+6]=0;a[k+7]=0;a[k+8]=0;a[k+9]=0;a[k+10]=s;a[k+11]=0;a[k+12]=pbuf[o];a[k+13]=pbuf[o+1];a[k+14]=pbuf[o+2];a[k+15]=1;
  const r=pbuf[o+4],g=pbuf[o+5],b=pbuf[o+6];c[i*3]=r*r;c[i*3+1]=g*g;c[i*3+2]=b*b}
 partMesh.count=n;partMesh.instanceMatrix.needsUpdate=true;partMesh.instanceColor.needsUpdate=true;FR.parts=true}
/* ---- registro de dibujos del cuadro y volcado a Three.js ---- */
const FR={on:false,pass:0,vp:[],n:0,sky:false,parts:false,fogMain:[70,255]};const POOL=[];
function REC(geo){if(!FR.on||ST.uSP>.5)return;const M=ST.uM||Id;let o=POOL[FR.n];
 if(!o){o=new THREE.Mesh(geo,MATC.values().next().value||new THREE.MeshBasicMaterial());o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;SC.add(o);POOL.push(o)}
 FR.n++;o.visible=true;o.geometry=geo;o.matrixWorld.fromArray(M);
 if(FR.vp[FR.pass]==null)FR.vp[FR.pass]=ST.uVP;const vm=ST.uVP===VPvm;
 const fog=ST.uFog[0]<1e4;if(fog&&ST.uFog[0]!==FR.fogMain[0])FR.fogMain=ST.uFog;
 const mode=ST.uInst?0:ST.uMode,wind=mode===0&&ST.uBr===1&&M[12]===0&&M[14]===0&&M[0]===1?1:0;
 o.material=getMat(mode,ST.uUseTex|0,ST.uBr|0,ST.uRoad>.5?1:0,ST.uLo>.5?1:0,wind,ST.dm,ST.uMul,ST.uFlash,ST.uAlpha,ST.uAmb,fog);
 const ly=vm?1:0;o.layers.set(ly);o.renderOrder=FR.n;
 o.castShadow=!vm&&mode===0&&ST.uAlpha>.999&&ST.dm;o.receiveShadow=!vm&&mode!==2}
function frameBegin(){FR.on=true;FR.pass=0;FR.vp.length=0;FR.n=0;FR.sky=false;FR.parts=false;partMesh.count=0;ST.uSP=0}
const _v3=new THREE.Vector3(),_c=new THREE.Color();
function frameEnd(){FR.on=false;for(let i=FR.n;i<POOL.length;i++)POOL[i].visible=false;
 const day=clamp(ST.uDay,0,1.2),dayS=(G.day===undefined?1:G.day),sp=G.space||0;
 /* cámaras */
 cam3.fov=cam.fov*180/PI;cam3.aspect=cam.asp;cam3.near=cam.near;cam3.far=cam.far;cam3.updateProjectionMatrix();
 cam3.matrixWorldInverse.fromArray(Vm);cam3.matrixWorld.copy(cam3.matrixWorldInverse).invert();cam3.matrixAutoUpdate=false;cam3.position.set(cam.x,cam.y,cam.z);
 camVM.fov=cam3.fov;camVM.aspect=cam.asp;camVM.updateProjectionMatrix();camVM.matrixAutoUpdate=false;camVM.matrixWorld.identity();camVM.matrixWorldInverse.identity();
 /* cielo */
 const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),spn=Math.sin(cam.pitch),tf=Math.tan(cam.fov/2);
 skyU.uR.value.set(cy,0,-sy);skyU.uU.value.set(spn*sy,cp,spn*cy);skyU.uF.value.set(-cp*sy,spn,-cp*cy);skyU.uTan.value.set(tf*cam.asp,tf);skyU.uSunD.value.set(SUN[0],SUN[1],SUN[2]);
 skyU.uTime.value=TIME;skyU.uDay.value=dayS;skyU.uCl.value=1-sp;skyU.uTop.value.set(...SKY.top);skyU.uHz.value.set(...SKY.hz);skyU.uBot.value.set(FOGC[0],FOGC[1],FOGC[2]);
 SH.uDay.value=dayS;SH.uTime.value=TIME;
 /* luces: sol / luna, cielo, destello del arma, farolas */
 const su=ST.uSun,sh=clamp(su[1]*1.6,0,1),warm=_c.setRGB(1,.5,.22).lerp(new THREE.Color(1,.94,.82),clamp((su[1]-.2)/.42,0,1));
 const night=1-clamp(day,0,1);sunL.color.copy(warm).lerp(new THREE.Color(.45,.55,.95),night*.8);sunL.intensity=(G.inSpace?3.2:3.1*Math.max(.12,day)*(.35+.65*sh));
 const tgx=P.veh?P.veh.x:P.x,tgz=P.veh?P.veh.z:P.z;sunL.target.position.set(tgx,0,tgz);sunL.position.set(tgx+su[0]*110,su[1]*110,tgz+su[2]*110);
 if(G.inSpace){sunL.target.position.set(cam.x,cam.y,cam.z);sunL.position.set(cam.x+su[0]*100,cam.y+su[1]*100,cam.z+su[2]*100)}
 sunL.updateMatrixWorld();sunL.target.updateMatrixWorld();
 const shOn=shOK&&GFX.sh!==false&&dayS>.14&&sp<.3&&G.state!=='menu'&&!G.inSpace;sunL.castShadow=shOn;
 if(shOn){setShadowRes3(SHN);const c=sunL.shadow.camera;c.left=-SHE;c.right=SHE;c.top=SHE;c.bottom=-SHE;c.near=1;c.far=300;c.updateProjectionMatrix()}
 hemiL.color.setRGB(.62,.72,.95).lerp(new THREE.Color(.12,.15,.3),night*.85);hemiL.groundColor.setRGB(.42,.36,.3).multiplyScalar(.4+.6*day);hemiL.intensity=G.inSpace?.08:.55*(.35+.65*day);
 const pl=ST.uPL;flashL.position.set(pl[0],pl[1],pl[2]);flashL.intensity=pl[3]>.01?pl[3]*30:0;flashL.updateMatrixWorld();
 const lp=ST.uLP;for(let i=0;i<4;i++){const w=lp[i*4+3];lampL[i].intensity=w>.01?w*28:0;lampL[i].position.set(lp[i*4],lp[i*4+1],lp[i*4+2]);lampL[i].updateMatrixWorld()}
 /* niebla */
 const fg=FR.fogMain;const fc=new THREE.Color().setRGB(FOGC[0],FOGC[1],FOGC[2],THREE.SRGBColorSpace);if(!SC.fog)SC.fog=new THREE.Fog(fc,fg[0],fg[1]);else{SC.fog.color.copy(fc);SC.fog.near=fg[0];SC.fog.far=fg[1]}
 R3.toneMappingExposure=G.inSpace?1.1:1.0+.15*night;
 if(!G.inSpace)updEnv(dayS,sp);SC.environmentIntensity=G.inSpace?.15:(.45+.55*day);
 /* dibujo */
 R3.setClearColor(0x000000,1);R3.clear();
 if(FR.sky)R3.render(skyScene,skyCam);
 cam3.layers.set(0);R3.render(SC,cam3);
 if(FR.vp.length>1||POOL.some((o,i)=>i<FR.n&&o.layers.mask===2)){R3.clearDepth();R3.render(SC,camVM)}}
function resize(pr){const w=innerWidth,h=innerHeight;canvas.width=Math.max(2,w*pr|0);canvas.height=Math.max(2,h*pr|0);canvas.style.width=w+'px';canvas.style.height=h+'px';R3.setViewport(0,0,canvas.width,canvas.height);cam.asp=w/h}
