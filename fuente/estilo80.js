/* ===== estilo cómic 70s (archivo estilo80.js) =====
   - el shader principal sombrea por bandas (uToon);
   - la escena se dibuja en una textura y una pasada final añade contorno de tinta (a partir de la profundidad),
     cielo synthwave con sol rayado, niebla de atardecer, colores neón y viñeta.
   Se activa con ESTILO80.activar(true) o desde Ajustes. */
const ESTILO80=(()=>{const R={on:false,ok:true,w:0,h:0};
 let fb=null,fbS=null,tC=null,tD=null,tS=null,prog=null,u={};
 const vs=`#version 300 es
 out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
 const fs=`#version 300 es
 precision highp float;in vec2 vUv;out vec4 o;
 uniform sampler2D uC,uDs,uDf;uniform vec2 uPx;uniform float uN,uF,uT,uDia,uHora,uAA,uCal;uniform vec3 uCam,uSol,uFw,uRi,uUp;uniform vec2 uTan;
 float lin(float d,float n,float f){float z=d*2.-1.;return 2.*n*f/(f+n-z*(f-n));}
 float ls(vec2 uv){return lin(texture(uDs,uv).r,uN,uF);}
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float nubeF(vec2 p){return vn(p)*.55+vn(p*2.1+3.7)*.3+vn(p*4.3+9.1)*.15;}
 // trama de imprenta (puntos Ben-Day) en pantalla, girada 45°
 float trama(vec2 px,float cobertura,float tam){vec2 q=mat2(.707,-.707,.707,.707)*px/tam;vec2 f=fract(q)-.5;float r=sqrt(clamp(cobertura,0.,1.))*.62;return 1.-smoothstep(r-.08,r+.08,length(f));}
 // ciclo de 24 h en cómic: noche azul tinta con estrellas y luna, amanecer/atardecer en bandas naranja-rosa, día azul
 float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec3 horizonte(float se,float oc,float dia){return mix(mix(vec3(.1,.12,.3),vec3(.55,.83,.9),dia),vec3(1.,.58,.36),oc);}
 vec3 cielo(vec3 d,vec2 px){float y=d.y;float ph=(uHora-6.)/24.*6.2832,se=sin(ph);
  vec3 sd=normalize(vec3(cos(ph)*.9,se,.35)),md=normalize(vec3(-cos(ph)*.9,-se,.3));
  float dia=smoothstep(-.1,.28,se),oc=clamp(1.-abs(se)*3.,0.,1.),no=1.-smoothstep(-.25,.05,se);
  vec3 alto=mix(mix(vec3(.03,.05,.17),vec3(.13,.47,.72),dia),vec3(.46,.36,.62),oc*.7),bajo=horizonte(se,oc,dia);
  float lado=max(0.,dot(normalize(d.xz+1e-4),normalize(sd.xz+1e-4)));bajo=mix(bajo,vec3(1.,.4,.26),oc*lado*.55);
  vec3 c=y>.32?alto:y>.12?mix(alto,bajo,.5):bajo;
  if(oc>.05&&y>.02&&y<.1)c=mix(c,vec3(1.,.78,.4),oc*(.5+.4*lado));
  
  if(y<0.)c=bajo*.92;
  // estrellas de cómic (punto + cruz) que titilan
  if(no>.05&&y>.03){vec2 q=d.xz/(y+.25)*38.;vec2 cel=floor(q),f=fract(q)-.5;float h=hh(cel);
   if(h>.93){vec2 o=vec2(hh(cel+3.1),hh(cel+7.7))*.5-.25;vec2 g=abs(f-o);float tw=.6+.4*sin(uT*2.+h*40.);
    float st=step(length(f-o),.06*tw)+step(g.x,.018)*step(g.y,.16*tw)+step(g.y,.018)*step(g.x,.16*tw);c=mix(c,vec3(1.,.96,.8),clamp(st,0.,1.)*no);}}
  // sol plano con contorno (más grande y naranja al atardecer)
  {float a=1.-dot(d,sd),sr=.0045*(1.+oc*1.6);if(se>-.08){if(a<sr)c=mix(vec3(1.,.86,.3),vec3(1.,.5,.2),oc);if(abs(a-sr)<.0007)c=vec3(.12,.07,.1);}}
  // luna crema con cráteres y contorno
  {float a=1.-dot(d,md),mr=.0032;if(se<.08&&a<mr){vec3 l=vec3(.97,.93,.78);vec3 r=normalize(cross(md,vec3(0.,1.,0.))),u=cross(r,md);vec2 p=vec2(dot(d-md,r),dot(d-md,u))/sqrt(2.*mr);
    if(length(p-vec2(.25,.2))<.22||length(p+vec2(.3,.1))<.15||length(p-vec2(-.1,-.35))<.12)l*=.82;c=l;}if(se<.08&&abs(a-mr)<.0006)c=vec3(.12,.07,.1);}
  // nubes de cómic: blancas de día, rosadas al atardecer, azul pizarra de noche
  if(y>.02){vec2 q=d.xz/(y+.12)*.55+vec2(uT*.006,0.);float n=nubeF(q*1.7);float k=.64;
   float wq=fwidth(n)*1.4+.002;
   if(n>k){float sh2=nubeF(q*1.7+vec2(.05,.08));vec3 luz=mix(mix(vec3(.3,.34,.52),vec3(.99,.97,.92),dia),vec3(1.,.72,.55),oc),som=mix(mix(vec3(.16,.18,.32),vec3(.78,.84,.92),dia),vec3(.72,.46,.6),oc);c=mix(som,luz,1.-smoothstep(n-.09,n+.01,sh2));}
   float borde=1.-smoothstep(0.,wq*.9,abs(n-k));c=mix(c,c*.8,borde*.5*smoothstep(.02,.15,y));}
  return c;}
 // FXAA (suavizado de bordes rápido) sobre la imagen de la escena
 vec3 fxaa(vec2 uv){const vec3 L=vec3(.299,.587,.114);vec3 nw=texture(uC,uv+vec2(-1.,-1.)*uPx).rgb,ne=texture(uC,uv+vec2(1.,-1.)*uPx).rgb,sw=texture(uC,uv+vec2(-1.,1.)*uPx).rgb,se=texture(uC,uv+vec2(1.,1.)*uPx).rgb,m=texture(uC,uv).rgb;
  float a=dot(nw,L),b=dot(ne,L),c=dot(sw,L),d=dot(se,L),e=dot(m,L),mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));if(mx-mn<max(.03,mx*.1))return m;
  vec2 dir=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float rd=max((a+b+c+d)*.03125,1./128.),rc=1./(min(abs(dir.x),abs(dir.y))+rd);dir=clamp(dir*rc,-8.,8.)*uPx;
  vec3 A=.5*(texture(uC,uv+dir*(1./3.-.5)).rgb+texture(uC,uv+dir*(2./3.-.5)).rgb),B=A*.5+.25*(texture(uC,uv-dir*.5).rgb+texture(uC,uv+dir*.5).rgb);float lb=dot(B,L);return(lb<mn||lb>mx)?A:B;}
 void main(){vec2 uv=vUv;vec2 px=uv/uPx;vec3 col=uAA>.5?fxaa(uv):texture(uC,uv).rgb;float dS=texture(uDs,uv).r,dF=texture(uDf,uv).r;
  vec3 dir=normalize(uFw+(uv.x*2.-1.)*uTan.x*uRi+(uv.y*2.-1.)*uTan.y*uUp);
  bool vm=dF<.9999;float l=ls(uv);bool cieloP=!vm&&dS>=.99999;
  if(cieloP){col=cielo(dir,px);}
  else{
   // relleno limpio: suavizado bilateral que respeta bordes de profundidad y color (quita grano y ruido de texturas)
   if(false){vec3 sm=col;float w=1.;for(int k=0;k<8;k++){float a=float(k)*.785+.39;vec2 o=vec2(cos(a),sin(a))*uPx*1.7;vec3 c2=texture(uC,uv+o).rgb;float l2=ls(uv+o);
     float wk=exp(-dot(c2-col,c2-col)*90.)*.5*step(abs(l2-l),l*.015+.02);sm+=c2*wk;w+=wk;}col=sm/w;}
   // color plano: el tono se conserva y la luz se reduce a 4 bandas limpias
   float lu=dot(col,vec3(.299,.587,.114));vec3 tono=col/(lu+.001);
   float b=.2+.2*smoothstep(.17,.21,lu)+.26*smoothstep(.41,.45,lu)+.22*smoothstep(.7,.74,lu);b=lu;
   col=clamp(tono*b,0.,1.2);col=mix(vec3(dot(col,vec3(.333))),col,.97);
   col=mix(col,col*vec3(1.03,1.,.95),.25);
   {float ph=(uHora-6.)/24.*6.2832,se=sin(ph),dd=smoothstep(-.1,.28,se),oc=clamp(1.-abs(se)*3.,0.,1.);
    // hora dorada: luz miel en vez de morado
    col=mix(col,col*vec3(1.18,.92,.7),oc*.45);col+=vec3(.22,.13,.06)*oc*(1.-smoothstep(.1,.5,lu))*dd;col=mix(col,vec3(dot(col,vec3(.333)))*vec3(1.25,.92,.72),oc*.4*(1.-smoothstep(.2,.6,lu)));
    // noche: azul tinta suave y desaturado; las ventanas y farolas conservan su calor
    float no=1.-dd,lw=smoothstep(.22,.42,lu)*step(col.b*1.15,col.r);vec3 nc=mix(vec3(dot(col,vec3(.333))),col,.3)*vec3(.7,.74,.88);col=mix(col,mix(nc*1.12,col*vec3(1.45,1.05,.5),lw),no);
    if(!vm){float f=smoothstep(140.,uF*.95,l);col=mix(col,horizonte(se,oc,dd)*(.8+.2*dd),f*f*.7);}}
  }
  // de noche: halo cálido alrededor de faroles y ventanas encendidas
  {float ph=(uHora-6.)/24.*6.2832,no=1.-smoothstep(-.1,.28,sin(ph));if(no>.05&&!cieloP){vec3 gsum=vec3(0.);for(int k=0;k<12;k++){float a=float(k)*.5236;vec2 o=vec2(cos(a),sin(a))*uPx*(k%2==0?7.:15.);vec3 c2=texture(uC,uv+o).rgb;float w=smoothstep(.35,.7,dot(c2,vec3(.299,.587,.114)))*step(c2.b*1.25,c2.r);gsum+=vec3(1.,.72,.38)*w;}
   col+=gsum/12.*1.1*no;}}
  // oclusión ambiental en pantalla: rincones, aleros y pies de pared más oscuros
  if(!cieloP&&!vm&&uCal>.5){float ao=0.,rr=clamp(36./l,1.5,16.),j0=.39;for(int k=0;k<8;k++){float a=float(k)*.785+j0;vec2 o=vec2(cos(a),sin(a))*rr*uPx*(1.+float(k%2));float l2=ls(uv+o),dd=l-l2;ao+=clamp(dd/(l*.03+.25),0.,1.)*(1.-smoothstep(l*.15+1.5,l*.3+4.,dd));}
   col*=1.-ao/8.*.55;}
  // tinta: saltos de profundidad y pliegues, más gruesa cerca
  float e=0.;{float g=clamp(1.6-l/40.,.8,1.6);vec2 p2=uPx*g;
   float lx1=ls(uv+vec2(p2.x,0.)),lx0=ls(uv-vec2(p2.x,0.)),ly1=ls(uv+vec2(0.,p2.y)),ly0=ls(uv-vec2(0.,p2.y));
   float salto=max(max(abs(lx1-l),abs(lx0-l)),max(abs(ly1-l),abs(ly0-l)))/l;
   float il=1./l,pl=(abs(1./lx1+1./lx0-2.*il)+abs(1./ly1+1./ly0-2.*il))/il;
   e=smoothstep(.03,.07,salto)+smoothstep(.02,.05,pl)*.6;
   if(!cieloP){vec3 a1=texture(uC,uv+vec2(p2.x,0.)).rgb,a0=texture(uC,uv-vec2(p2.x,0.)).rgb,b1=texture(uC,uv+vec2(0.,p2.y)).rgb,b0=texture(uC,uv-vec2(0.,p2.y)).rgb;
    float ce=length(a1-a0)+length(b1-b0);e=max(e,smoothstep(.42,.7,ce)*.45*(1.-smoothstep(12.,45.,l)));}
   if(cieloP)e=0.;e*=(1.-smoothstep(18.,90.,l)*.85)*.75;
   float m1=texture(uDf,uv+vec2(p2.x,0.)).r,m0=texture(uDf,uv-vec2(p2.x,0.)).r,m2=texture(uDf,uv+vec2(0.,p2.y)).r,m3=texture(uDf,uv-vec2(0.,p2.y)).r;
   float bm=step(m1,.9999)+step(m0,.9999)+step(m2,.9999)+step(m3,.9999);if(!vm&&bm>.5)e=1.;if(vm)e=bm<3.5?1.:0.;}
  /* sin tinta: los contornos parpadeaban en líneas discontinuas al moverse */
  // papel: tono crema y grano
  col=col*vec3(1.,.99,.96);
  vec2 v=uv-.5;col*=1.-dot(v,v)*.2;
  o=vec4(clamp(col,0.,1.),1.);}`;
 function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('estilo80: '+gl.getShaderInfoLog(s));return s}
 function init(){prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('estilo80: '+gl.getProgramInfoLog(prog));
  for(const n of['uC','uDs','uDf','uPx','uN','uF','uT','uFw','uRi','uUp','uTan','uCam','uSol','uDia','uHora','uAA','uCal'])u[n]=gl.getUniformLocation(prog,n)}
 const tex=(f,w,h,ty,fi)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,fi],[gl.TEXTURE_MAG_FILTER,fi],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
 function tamano(){const w=canvas.width,h=canvas.height;if(w===R.w&&h===R.h&&fb)return;R.w=w;R.h=h;
  for(const t of[tC,tD,tS])if(t)gl.deleteTexture(t);for(const f of[fb,fbS])if(f)gl.deleteFramebuffer(f);
  gl.activeTexture(gl.TEXTURE11);tC=tex(gl.RGBA8,w,h,0,gl.LINEAR);tD=tex(gl.DEPTH_COMPONENT24,w,h,0,gl.NEAREST);tS=tex(gl.DEPTH_COMPONENT24,w,h,0,gl.NEAREST);
  fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tC,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tD,0);
  const okA=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  fbS=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbS);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tS,0);gl.drawBuffers([gl.NONE]);
  const okB=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);
  if(!okA||!okB)throw new Error('estilo80: framebuffer incompleto')}
 // la escena borra la profundidad antes del arma en primera persona: guardamos antes una copia de la profundidad de la escena
 let copiado=false;const clear0=gl.clear.bind(gl);
 gl.clear=function(m){if(R.activo&&m===gl.DEPTH_BUFFER_BIT&&gl.getParameter(gl.FRAMEBUFFER_BINDING)===fb){
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fbS);gl.blitFramebuffer(0,0,R.w,R.h,0,0,R.w,R.h,gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);copiado=true}
  return clear0(m)};
 const inv=new Float32Array(16);
 function invertir(m,o){const a=m,b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
  let d=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!d)return;d=1/d;
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
  o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
  o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
  o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[12]*b03-a[13]*b01+a[14]*b00)*d}
 const f=render;
 render=function(){
  if(!R.on||!R.ok||G.inSpace){R.activo=false;gl.useProgram(PM);gl.uniform1f(U.uToon,0);return f()}
  try{if(!prog){const t0=performance.now();init();window.SHADER80_MS=performance.now()-t0}tamano()}catch(e){LOGE(e);R.ok=false;return f()}
  R.activo=true;copiado=false;window.FB_DESTINO=fb;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.useProgram(PM);gl.uniform1f(U.uToon,1);
  let r;try{r=f()}finally{window.FB_DESTINO=null;R.activo=false}
  if(!copiado){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fbS);gl.blitFramebuffer(0,0,R.w,R.h,0,0,R.w,R.h,gl.DEPTH_BUFFER_BIT,gl.NEAREST);}
  // la profundidad final sin arma = 1 en todo: así la máscara del arma queda vacía
  if(!copiado){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.clear(gl.DEPTH_BUFFER_BIT)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,R.w,R.h);
  const pr=gl.getParameter(gl.CURRENT_PROGRAM),dt=gl.isEnabled(gl.DEPTH_TEST),cf=gl.isEnabled(gl.CULL_FACE),bl=gl.isEnabled(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.useProgram(prog);
  gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,tC);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,tS);gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,tD);
  gl.uniform1i(u.uC,8);gl.uniform1i(u.uDs,9);gl.uniform1i(u.uDf,10);gl.uniform2f(u.uPx,1/R.w,1/R.h);gl.uniform1f(u.uN,cam.near);gl.uniform1f(u.uF,cam.far);gl.uniform1f(u.uT,TIME);
  gl.uniform1f(u.uDia,clamp(G.day===undefined?1:G.day,0,1));gl.uniform1f(u.uHora,G.hour===undefined?12:G.hour);gl.uniform1f(u.uAA,GFX.aa===false?0:1);gl.uniform1f(u.uCal,GFX.cq===0?0:1);{const fw=fwdV(),rl=Math.hypot(fw[2],fw[0])||1,ri=[-fw[2]/rl,0,fw[0]/rl],up=[ri[1]*fw[2]-ri[2]*fw[1],ri[2]*fw[0]-ri[0]*fw[2],ri[0]*fw[1]-ri[1]*fw[0]],t=Math.tan(cam.fov/2);gl.uniform3f(u.uFw,fw[0],fw[1],fw[2]);gl.uniform3f(u.uRi,ri[0],ri[1],ri[2]);gl.uniform3f(u.uUp,up[0],up[1],up[2]);gl.uniform2f(u.uTan,t*R.w/R.h,t)}gl.uniform3f(u.uCam,cam.x,cam.y,cam.z);gl.uniform3f(u.uSol,SUN[0],SUN[1],SUN[2]);
  gl.bindVertexArray&&gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
  for(const k of[10,9,8]){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,null)}gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(pr);if(dt)gl.enable(gl.DEPTH_TEST);if(cf)gl.enable(gl.CULL_FACE);if(bl)gl.enable(gl.BLEND);
  return r};
 R.activar=v=>{R.on=!!v;try{localStorage.setItem('art_80',v?'1':'0')}catch(e){}};
 R.on=true;try{R.on=localStorage.getItem('art_80')!=='0'}catch(e){}
 try{if(GFX.comic===false)R.on=false}catch(e){}
 return R})();
