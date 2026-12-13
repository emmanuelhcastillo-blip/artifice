const ERRL={};function LOGE(x){try{const k=String(x&&x.message||x).slice(0,80);ERRL[k]=(ERRL[k]||0)+1;if(ERRL[k]<=2)console.warn('[ARTÍFICE]',k)}catch(_){}}
'use strict';
/* ===== ARTÍFICE · mini motor WebGL2 (sin librerías) ===== */
const $=s=>document.querySelector(s),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,rnd=Math.random;
function mul32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hstr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const rgb=h=>[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];
const q8=v=>clamp(v,0,255)|0;
const shade=(h,f)=>(q8(((h>>16)&255)*f)<<16)|(q8(((h>>8)&255)*f)<<8)|q8((h&255)*f);

const canvas=$('#c');
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){document.body.innerHTML='<p style="color:#fff;padding:24px;font:18px sans-serif">Tu navegador no soporta WebGL2. Prueba con Chrome actualizado.</p>';throw new Error('no webgl2')}

const VS=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec3 aCol;layout(location=3) in vec2 aUV;
layout(location=4) in vec4 aI;layout(location=5) in vec3 aIC;
layout(location=6) in vec2 aJoint;layout(location=7) in vec2 aWeight;
uniform mat4 uBones[24];uniform highp int uSkin;uniform highp sampler2D uBT;
mat4 bm(int i){return mat4(texelFetch(uBT,ivec2(0,i),0),texelFetch(uBT,ivec2(1,i),0),texelFetch(uBT,ivec2(2,i),0),texelFetch(uBT,ivec2(3,i),0));}
uniform mat4 uVP,uM,uLVP;uniform int uInst;uniform float uTime,uSway;
out vec3 vC,vN,vW,vO;out vec2 vUV;out float vD;out highp vec4 vS;
void main(){vec4 w;if(uInst==1){w=vec4(aPos*aI.w+aI.xyz,1.);vC=aIC;vN=aNor;}else{mat4 m=uM;
 if(uSkin==1){m=uM*(uBones[int(aJoint.x)]*aWeight.x+uBones[int(aJoint.y)]*aWeight.y);}
 else if(uSkin==2){vec3 ww=aIC;float w3=max(1.-ww.x-ww.y-ww.z,0.);m=uM*(bm(int(aI.x+.5))*ww.x+bm(int(aI.y+.5))*ww.y+bm(int(aI.z+.5))*ww.z+bm(int(aI.w+.5))*w3);}
 w=m*vec4(aPos,1.);vC=aCol;vN=mat3(m)*aNor;}
if(uSway>.5&&uInst!=1&&uM[3][0]==0.&&uM[3][2]==0.&&uM[0][0]==1.&&vC.g>vC.r*1.12&&vC.g>vC.b*1.05){float hh=w.y-.2;if(hh>0.){float k=hh<1.1?hh*.28:hh*.022;float ph=w.x*.35+w.z*.3;w.x+=(sin(uTime*1.7+ph)+.5*sin(uTime*3.1+ph*2.3))*k*.6;w.z+=sin(uTime*1.3+ph*1.4)*k*.35;}}
vUV=aUV;vW=w.xyz;vO=aPos;{vec4 lp=uLVP*w;vS=vec4(lp.xyz*.5+.5,1.);}gl_Position=uVP*w;vD=gl_Position.w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vC,vN,vW,vO;in vec2 vUV;in float vD;in highp vec4 vS;uniform sampler2DShadow uSh;uniform float uShOn,uSP,uShSize;
uniform sampler2D uTex,uGT,uRelT;uniform vec4 uRelP;uniform int uUseTex,uMode,uGHas;uniform highp int uSkin;uniform vec3 uSun,uFogC,uMul,uCamP;uniform vec2 uFog;uniform float uAlpha,uTime,uFlash,uDay;uniform vec4 uPL;uniform vec4 uLP[4];uniform float uAmb;uniform float uBr,uLo,uRoad;uniform highp sampler2DArray uMA,uMN;uniform float uMatOn,uSceneMat,uToon;
out vec4 o;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h3(vec3(i,1.)),b=h3(vec3(i+vec2(1.,0.),1.)),c=h3(vec3(i+vec2(0.,1.),1.)),d=h3(vec3(i+1.,1.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float shadow(){if(uShOn<.5)return 1.;vec3 s=vS.xyz;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.;
 float e=1.-smoothstep(.8,1.,max(abs(s.x*2.-1.),abs(s.y*2.-1.)));float t=1./uShSize,a=0.;if(uLo>.5)return mix(1.,texture(uSh,vec3(s.xy,s.z-.0012)),e);
 a=texture(uSh,vec3(s.xy,s.z-.0009))*2.;for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)a+=texture(uSh,vec3(s.xy+vec2(float(i)*.8+float(j)*.6,float(j)*.8-float(i)*.6)*t*1.9,s.z-.0011));
 return mix(1.,a/6.,e);}
vec3 tpw(vec3 n){vec3 w=pow(abs(n),vec3(6.));return w/(w.x+w.y+w.z+1e-4);}
void pbm(float L,vec3 p,float sc,vec3 n,out vec3 a,out vec3 nn,out float r){
 p*=sc;vec3 w=tpw(n);vec3 dx=dFdx(p),dy=dFdy(p);a=vec3(0.);r=0.;vec3 tX=vec3(0.,0.,1.),tY=tX,tZ=tX;vec4 q;
 if(w.x>.03){a+=textureGrad(uMA,vec3(p.zy,L),dx.zy,dy.zy).rgb*w.x;if(uLo<.5){q=textureGrad(uMN,vec3(p.zy,L),dx.zy,dy.zy);tX=vec3(q.x*2.-1.,1.-q.y*2.,q.z*2.-1.);r+=q.a*w.x;}else r+=.8*w.x;}
 if(w.y>.03){a+=textureGrad(uMA,vec3(p.xz,L),dx.xz,dy.xz).rgb*w.y;if(uLo<.5){q=textureGrad(uMN,vec3(p.xz,L),dx.xz,dy.xz);tY=vec3(q.x*2.-1.,1.-q.y*2.,q.z*2.-1.);r+=q.a*w.y;}else r+=.8*w.y;}
 if(w.z>.03){a+=textureGrad(uMA,vec3(p.xy,L),dx.xy,dy.xy).rgb*w.z;if(uLo<.5){q=textureGrad(uMN,vec3(p.xy,L),dx.xy,dy.xy);tZ=vec3(q.x*2.-1.,1.-q.y*2.,q.z*2.-1.);r+=q.a*w.z;}else r+=.8*w.z;}
 a/=(w.x>.03?w.x:0.)+(w.y>.03?w.y:0.)+(w.z>.03?w.z:0.)+1e-4;r/=(w.x>.03?w.x:0.)+(w.y>.03?w.y:0.)+(w.z>.03?w.z:0.)+1e-4;
 tX=vec3(tX.xy+n.zy,abs(tX.z)*n.x);tY=vec3(tY.xy+n.xz,abs(tY.z)*n.y);tZ=vec3(tZ.xy+n.xy,abs(tZ.z)*n.z);
 nn=normalize(tX.zyx*w.x+tY.xzy*w.y+tZ.xyz*w.z);}
float relT(vec2 p){return uRelP.x>.5?texture(uRelT,(p/uRelP.w+uRelP.y+1.)/uRelP.z).r:0.;}
void main(){vec3 vWr=vec3(vW.x,vW.y-relT(vW.xz),vW.z);
 if(uSP>.5){o=vec4(0.);return;}
 if(uMode==3){float r=length(vO.xz)*2.;float a=(1.-smoothstep(.16,1.,r))*uAlpha;o=vec4(.025,.027,.035,a);return;}
 vec3 c=vC*uMul;
 if(uGHas==1)c*=texture(uGT,vUV).rgb;
 float gm=0.;vec3 em=vec3(0.);
 if(uUseTex==1){vec2 cu=floor(vUV);float fl=cu.y;float sd=floor(vW.x*.11)+floor(vW.z*.11)*13.;float hb=h3(vec3(cu.x,fl,sd)),hs=h3(vec3(sd,7.,3.));float ty;
  if(fl<.5){ty=hb<.62?4.:hb<.8?5.:hs<.5?0.:2.;}
  else{ty=hs<.3?0.:hs<.55?1.:hs<.72?2.:hs<.88?6.:0.;if(hb>.9)ty=7.;else if(hb>.8&&fl>1.5)ty=3.;}
  vec2 f2=fract(vUV)*.94+.03;vec2 uv2=(f2+vec2(mod(ty,4.),floor(ty/4.)))*vec2(.25,.5);
  vec4 tx=textureGrad(uTex,uv2,dFdx(vUV)*vec2(.25,.5),dFdy(vUV)*vec2(.25,.5));gm=tx.a;
  c=mix(c*tx.rgb,tx.rgb,tx.a*.92);
  float lit=step(.62,h3(vec3(cu.x,fl,sd+5.)))*(1.-smoothstep(.08,.35,uDay));em=vec3(1.,.82,.5)*lit*gm*.9*(1.-step(.5,abs(normalize(vN).y)));}/* solo en paredes: en suelos y plataformas se encendían manchas amarillas */
 vec3 n=normalize(vN);vec3 L=vec3(1.);float hgt=.5;
 if(uSkin==1){
  float kind=floor(vUV.y*.125);
  vec2 uv=vec2(vUV.x,mod(vUV.y,8.));
  float weave=sin(uv.x*85.)*sin(uv.y*121.);
  float seam=1.-smoothstep(.065,.13,abs(fract(uv.x)-.5));
  float fade=1.-smoothstep(.1,.32,length(fwidth(uv)));
  if(kind>.5&&kind<2.5)c*=1.+fade*(weave*.075-seam*.11);
  if(kind>2.5)c*=1.+fade*sin(uv.x*70.+sin(uv.y*2.))*.07;
 }
 float mw=0.,mr=.85;float mL=-1.,msc=.5;vec3 mp=vW,mt=vec3(1.);
 if(uMatOn>.5&&uMode==0){
  if(vUV.x>99.&&uUseTex==0){mL=floor(vUV.x*.01)-1.;msc=max(fract(vUV.x*.01)*2.,.05);float lc=dot(vC,vec3(.3,.59,.11));mt=mix(vec3(1.),vC/(lc+.05)*(.35+.75*lc),clamp(vUV.y,0.,1.));}
  else if(uBr>3.5){
   bool hoja=vC.g>vC.r*1.05&&vC.g>vC.b*1.08;
   vec2 detalle=hoja?vW.xz*1.5:vW.xy*vec2(1.1,.45);
   vec3 albedo=texture(uMA,vec3(detalle,hoja?2.:12.)).rgb;
   float valor=dot(albedo,vec3(.299,.587,.114));
   float peso=(1.-smoothstep(14.,45.,vD))*(hoja?.35:.26)*(1.-smoothstep(.8,.92,min(vC.r,min(vC.g,vC.b))));/* sin grano en globos y piezas casi blancas */
   c*=mix(1.,.75+valor*.95,peso);mw=1.;mr=.92;
  }
  else if(uBr>2.5&&uSceneMat>=0.){
   vec3 a=texture(uMA,vec3(vW.xz*.27,uSceneMat)).rgb;
   c*=mix(vec3(.85),a*2.05,.55);
   if(uSceneMat==8.&&vC.r>vC.g*2.0)em=vC*.42*(.9+.1*sin(vW.z*.9+uTime*1.7));
  }
  else if(uBr>1.5&&n.y>.9){if(uRoad>.5&&uRoad<2.5&&abs(vWr.y)<.05){mL=0.;msc=.3;mt=vec3(1.25);}else if(abs(vWr.y+.06)<.02){mL=5.;msc=.28;}}
  else if(uBr>.5&&uBr<1.5&&uUseTex==0&&n.y>.9){
   if(abs(vWr.y-.16)<.02&&vC.r>.7&&vC.b>vC.r&&vC.b>.78){mL=1.;msc=.45;mt=vec3(1.1);}
   /* césped: sin textura PBR (su relieve fino producía un dibujo de «letras» en pantalla) */
   else if(abs(vWr.y-.16)<.02&&vC.r>.8&&vC.r>vC.b*1.1&&vC.b>.7){mL=3.;msc=.5;mt=vec3(1.15);}
   else if(vWr.y>3.&&vC.r>.2){mL=4.;msc=.55;mt=mix(vec3(1.),vC*2.2,.55);}}
  else if(uBr>.5&&uBr<1.5&&uUseTex==1&&abs(n.y)<.5&&vWr.y>.3){float bh=h3(vec3(floor(vW.x*.09),floor(vW.z*.09),4.));mL=uRoad>2.5?(bh<.45?8.:9.):bh<.4?7.:bh<.72?8.:9.;msc=bh<.4?.55:.4;float lc=dot(vC,vec3(.3,.59,.11));mt=mix(vec3(1.),vC/(lc+.04),.8)*(.55+.9*lc);if(mL==7.)mt=mix(vec3(1.),mt,.5);}
  else if(uBr<.5&&uUseTex==0&&abs(vC.r-.54)<.04&&abs(vC.g-.353)<.035&&abs(vC.b-.212)<.035){mL=12.;mp=vO;msc=2.2;}
  if(mL>=0.){vec3 a,nn;float r;pbm(mL,mp,msc,n,a,nn,r);float wt=uUseTex==1?1.-gm:1.;if(mL==12.)wt=.9;if(mL==2.&&vUV.x<99.){float gl2=dot(a,vec3(.299,.587,.114));a=mix(vC,vec3(.26,.42,.15),.7)*uMul*(.45+gl2*2.1)*mix(vec3(1.),a/(gl2+.12),.18);nn=normalize(mix(n,nn,.18));r=max(r,.97);}c=mix(c,a*mt,wt);n=normalize(mix(n,nn,wt));mw=wt;mr=r;
   if(uRoad>2.5){/* ciudad gastada: baches, grietas, aceite, polvo; paredes con humedad, salitre y repello caído */
    float g1=vn3(vec3(vW.xz*.05,1.)),g2=vn3(vec3(vW.xz*.31,2.)),g3=vn3(vec3(vW.xz*1.7,3.));
    if(mL==0.){float bache=smoothstep(.70,.74,g2*.65+g1*.35+g3*.12);float borde=smoothstep(.66,.70,g2*.65+g1*.35+g3*.12)-bache;
     float grieta=1.-smoothstep(.0,.025,abs(vn3(vec3(vW.xz*.45,7.))-.5))*1.;grieta*=smoothstep(.45,.6,g1);
     float parche=step(.78,vn3(vec3(floor(vW.xz*.25),9.)))*step(.3,g3);
     c=mix(c,c*vec3(.92,.9,.86)+.05,parche*.6);c*=1.-bache*.55;c=mix(c,c*.7,borde*.6);c*=1.-grieta*.45;
     c=mix(c,vec3(.12,.11,.1),smoothstep(.8,.86,vn3(vec3(vW.xz*.6,11.)))*.35);c*=.85+.3*g1;n=normalize(n+vec3(g3-.5,0.,g2-.5)*bache*.8);}
    else if(mL==1.||mL==3.||mL==5.||mL==11.){c*=.78+.32*g1;c=mix(c,c*.6,(1.-smoothstep(0.,.03,abs(g2-.5)))*.5);c=mix(c,vec3(.42,.38,.3),smoothstep(.6,.8,g3)*.18);}
    else if(mL==8.||mL==9.){float h=vWr.y;float hum=(1.-smoothstep(.2,1.6,h))*(.55+.45*vn3(vec3(vW.x*2.,0.,vW.z*2.)));
     float chorro=smoothstep(.55,.8,vn3(vec3(vW.x*2.3+vW.z*2.3,vW.y*.08,4.)))*.5;
     /* desgaste por edificio (g1, escala de 20 m): unas fachadas limpias, otras gastadas; el repello caído se concentra abajo y es raro */
     float gasto=smoothstep(.38,.72,g1),pn=vn3(vec3(vW.x*1.1+vW.z*1.1,vW.y*1.3,5.))*.8+g3*.2,zona=gasto*(.3+.7*(1.-smoothstep(.6,3.2,h)));
     float pela=smoothstep(.72,.8,pn)*zona,ladrillo=smoothstep(.85,.9,pn)*zona;
     c=mix(c,c*vec3(.7,.68,.63),clamp(hum*(.7+.3*gasto)+chorro*(.25+.45*gasto),0.,1.)*.72);c=mix(c,c*vec3(.84,.82,.78),pela*.7);c=mix(c,vec3(.56,.4,.32)*(.85+.3*g3),ladrillo*.5);c*=.93+.1*g1+.04*(g2-.5);}}
   }}
 if(uMode==0&&uUseTex==0&&uLo<.5&&mw<.5&&uSkin==0&&uGHas!=1&&uBr<2.5&&vD<52.){vec3 q=uBr>.5?vW:vO;float bs=.006;
  if(uBr<.5){float mx=max(vC.r,max(vC.g,vC.b)),mn=min(vC.r,min(vC.g,vC.b)),sat=mx-mn;float fine=vn3(q*90.)*.6+vn3(q*230.)*.4,pat;
   if(sat<.14)pat=.5+.5*sin(q.y*260.+vn3(q*25.)*5.);
   else if(vC.g>vC.r*1.1&&vC.g>vC.b*1.05){vec3 s=abs(fract(q*45.+vec3(0.,q.x*12.,0.))-.5);pat=1.-smoothstep(.1,.45,length(s.xy+s.yz*.5));}
   else if(vC.r>vC.g&&vC.g>vC.b&&sat>.07&&sat<.55&&mx>.45)pat=vn3(q*320.);
   else pat=.5+.5*sin(q.x*230.)*sin((q.z+q.y)*230.);
   hgt=fine*.55+pat*.45;bs=.0038;}
  else if(uBr<1.5){hgt=vn3(q*6.)*.4+vn3(q*30.)*.35+vn3(q*90.)*.25;bs=.02;}
  else{hgt=vn3(q*8.)*.4+vn3(q*40.)*.35+vn3(q*140.)*.25;bs=.04;}
  bs*=1.-smoothstep(18.,60.,vD);
  vec3 dpx=dFdx(vW),dpy=dFdy(vW);vec3 r1=cross(dpy,n),r2=cross(n,dpx);float det=dot(dpx,r1);float hb=hgt*bs;vec3 gr=sign(det)*(dFdx(hb)*r1+dFdy(hb)*r2);n=normalize(abs(det)*n-gr);}
 vec3 V=normalize(uCamP-vW);float sp=0.,rim=0.;
 if(uMode!=2){float d0=max(dot(n,uSun),0.);float d=d0*shadow();if(uToon>.5){float sh0=d;d=mix(sh0,smoothstep(.02,.2,sh0)*.75+smoothstep(.45,.65,sh0)*.25,.45);}vec3 amb=mix(vec3(.24,.25,.31),vec3(.56,.64,.88),n.y*.5+.5);amb=mix(amb,amb*.65+uFogC*.4,.3);amb*=uAmb*.8;amb+=vec3(.16,.11,.07)*max(-n.y,0.)*uDay;L=amb+mix(vec3(1.,.5,.22),vec3(1.,.94,.82),smoothstep(.2,.62,uSun.y))*1.18*d;
  sp=pow(max(dot(n,normalize(uSun+V)),0.),mix(36.,18.+60.*(1.-mr),mw))*.22*step(.02,d)*mix(1.,.25+(1.-mr)*1.1,mw);if(uUseTex==1)sp*=.25;sp*=1.-step(.995,n.y)*.85;rim=pow(1.-max(dot(n,V),0.),3.)*.15;if(uToon>.5){sp=smoothstep(.06,.09,sp)*.2;rim=smoothstep(.55,.6,1.-max(dot(n,V),0.))*.12*step(.02,d);}if(uMode==0&&uUseTex==1){vec3 R=reflect(-V,n);float fr=.04+.5*pow(1.-max(dot(n,V),0.),4.);c=mix(c,mix(uFogC,vec3(.55,.7,.95)*(.4+.6*uDay),smoothstep(0.,.7,R.y)),fr*.55);
   vec3 env=mix(uFogC,vec3(.42,.64,1.)*(.3+.7*uDay),smoothstep(0.,.55,R.y));env+=vec3(1.,.9,.7)*pow(max(dot(R,uSun),0.),20.)*1.8*uDay;
   float cl=smoothstep(.45,.72,vn3(vec3(R.xz/(abs(R.y)+.35)*2.2,uTime*.03)))*step(0.,R.y);env=mix(env,vec3(.95,.97,1.)*(.3+.7*uDay),cl*.6);
   em+=env*gm*(.16+.6*fr)*(.35+.65*uDay);c*=1.-gm*.35;}
  if(mw<.5&&uUseTex==0&&n.y>.9&&vWr.y<.3){c*=.93+.12*fract(sin(dot(floor(vW.xz*1.6),vec2(12.9898,78.233)))*43758.5453);}}
 if(mw<.5&&uBr>.5&&abs(n.y)<.5&&vWr.y>.3){vec2 q=abs(n.x)>abs(n.z)?vW.zy:vW.xy;float row=floor(q.y*5.);vec2 br=vec2(q.x*2.5+mod(row,2.)*.5,q.y*5.);vec2 bf=fract(br);float mortar=smoothstep(.0,.07,bf.x)*smoothstep(.0,.1,bf.y);float bv=h3(vec3(floor(br),3.));c*=(.97+.05*vn3(vec3(q*.7,8.)));{float hy=vWr.y;c*=mix(.8,1.,smoothstep(.05,1.3,hy));float st=vn3(vec3((vW.x+vW.z)*1.9,vW.y*.12,2.));c*=1.-.07*smoothstep(.6,.85,st)*smoothstep(.2,2.5,hy);float mo=vn3(vW*.32+vec3(7.));c=mix(c,c*vec3(.82,.85,.8),.25*smoothstep(.6,.8,mo));c*=1.+.06*smoothstep(4.,9.,hy);}c*=.96+.06*sin(vWr.y*2.1);}
 if(mw<.5&&uMode==0&&uUseTex==0&&uLo<.5&&uSkin!=2&&uGHas!=1){float tn=vn3(vO*21.)*.55+vn3(vO*57.)*.45;c*=(.88+.24*tn)*(.82+.36*hgt);}
 if(uBr>1.5&&uRoad>.5&&uRoad<2.5&&n.y>.9&&abs(vWr.y)<.05){vec2 m=mod(vW.xz,44.)-22.;float ax=abs(m.x),az=abs(m.y);bool rX=ax<5.,rZ=az<5.;float aw=max(fwidth(vW.x),fwidth(vW.z))+.001;float pa=0.;vec3 pc=vec3(.95,.95,.9);
  float fade=1.-smoothstep(40.,110.,vD);
  if(rX||rZ){float wr=vn3(vec3(vW.xz*.6,1.))*.5+vn3(vec3(vW.xz*3.,2.))*.5;c*=.9+.16*wr;
   float tr=smoothstep(.5,0.,abs(ax-1.7))+smoothstep(.5,0.,abs(ax-3.4));float tz=smoothstep(.5,0.,abs(az-1.7))+smoothstep(.5,0.,abs(az-3.4));if(rX&&!rZ)c*=1.-.07*tr;if(rZ&&!rX)c*=1.-.07*tz;
   float cr=smoothstep(.62,.7,vn3(vec3(vW.xz*7.,5.)))*smoothstep(.55,.5,vn3(vec3(vW.xz*1.3,9.)));c*=1.-.05*cr*fade;
   if(rX&&!rZ){float yl=1.-smoothstep(.07,.07+aw,abs(ax-.2));pa=max(pa,yl);pc=mix(pc,vec3(.95,.72,.15),yl);float ed=1.-smoothstep(.07,.07+aw,abs(ax-4.35));pa=max(pa,ed*.9);
    float cw=step(5.4,az)*step(az,8.)*step(.5,fract(vW.x*.8))*step(ax,4.2);pa=max(pa,cw*.85);float sl=step(5.1,az)*step(az,5.4)*step(ax,4.2);pa=max(pa,sl*.9);}
   if(rZ&&!rX){float yl=1.-smoothstep(.07,.07+aw,abs(az-.2));pa=max(pa,yl);pc=mix(pc,vec3(.95,.72,.15),yl);float ed=1.-smoothstep(.07,.07+aw,abs(az-4.35));pa=max(pa,ed*.9);
    float cw=step(5.4,ax)*step(ax,8.)*step(.5,fract(vW.z*.8))*step(az,4.2);pa=max(pa,cw*.85);float sl=step(5.1,ax)*step(ax,5.4)*step(az,4.2);pa=max(pa,sl*.9);}
   pa*=step(uRoad,1.5);float wear=.55+.45*vn3(vec3(vW.xz*4.,3.));c=mix(c,pc*(.9+.1*wr),pa*wear*fade);}}
 if(mw<.5&&uMode==0&&uUseTex==0&&uLo<.5&&n.y>.9&&uBr<1.5){float fd=1.-smoothstep(30.,90.,vD);
  if(abs(vWr.y-.16)<.02&&vC.r>.7&&vC.b>vC.r&&vC.b>.78){vec2 g=vW.xz/1.4;vec2 f=abs(fract(g)-.5);float j=smoothstep(.465,.5,max(f.x,f.y));float v=h3(vec3(floor(g),2.));c*=(.92+.14*v)*(1.-.3*j*fd);c*=.94+.1*hn(vW.xz*4.+13.);c*=1.-.18*smoothstep(.66,.8,hn(vW.xz*.8+39.));}
  else if(abs(vWr.y-.24)<.02&&vC.g>vC.r*1.25&&vC.g>vC.b*1.5){float st=.5+.5*sin(vW.x*2.4+vW.z*.5);c*=.9+.16*smoothstep(.3,.7,st);float pt=hn(vW.xz*1.6+52.);c*=.82+.34*pt;c*=.92+.16*hn(vW.xz*14.+78.);float dt=step(.955,h3(vec3(floor(vW.xz*6.),1.)));c=mix(c,vec3(.98,.95,.4),dt*.5*fd);}
  else if(abs(vWr.y-.16)<.02&&vC.r>.8&&vC.r>vC.b*1.1&&vC.b>.7){vec2 g=vW.xz*1.8;g.x+=floor(g.y)*.5;vec2 f=fract(g)-.5;float d=length(f*vec2(1.,1.15));float j=smoothstep(.34,.5,d);c*=(.9+.16*h3(vec3(floor(g),7.)))*(1.-.35*j*fd);}
  else if(vWr.y>3.&&vC.r>.2){vec2 g=vW.xz*2.4;float rw=fract(g.y);float tl=smoothstep(.0,.08,rw)*smoothstep(1.,.92,rw);c*=(.84+.2*h3(vec3(floor(g),9.)))*(.8+.2*tl)*(.9+.14*hn(vW.xz*8.+26.));}}
 if(mw<.5&&uMode==0&&uUseTex==0&&uLo<.5&&uBr>1.5&&abs(vWr.y+.06)<.02){c*=.93+.1*sin((vW.x+vW.z*.6)*3.+hn(vW.xz*.5+104.)*5.);c*=.92+.14*hn(vW.xz*18.+52.);}
 if(mw<.5&&uMode==0&&uUseTex==0&&uLo<.5&&uBr<.5&&abs(vC.r-.54)<.04&&abs(vC.g-.353)<.035&&abs(vC.b-.212)<.035){float gr=sin((vO.z+vO.y*.6)*52.+hn(vO.xz*7.+vO.y)*5.);c*=.86+.14*gr+.06*hn(vO.zx*90.+vO.y*50.);}
 if(uMode!=2&&abs(n.y)<.6&&vWr.y>.2)c*=.7+.3*smoothstep(0.,3.2,vWr.y);
 L=mix(L*vec3(.3,.37,.62),L,uDay);if(uPL.w>.01&&uMode!=2){vec3 dl=uPL.xyz-vW;float dd=length(dl);float at=uPL.w/(1.+.12*dd*dd);L+=vec3(1.,.7,.35)*at*(.35+.65*max(dot(n,dl/max(dd,.01)),0.));}for(int q=0;q<4;q++){vec4 lp=uLP[q];if(lp.w>.01&&uMode!=2){vec3 dl=lp.xyz-vW;float dd=length(dl);float at=lp.w/(1.+.07*dd*dd);L+=vec3(1.,.74,.4)*at*(.22+.78*max(dot(n,dl/max(dd,.01)),0.));}}c*=L;c+=em;c+=vec3(1.,.95,.85)*sp*uDay*(1.+gm*3.)+uFogC*rim*(.35+.65*uDay);
 if(uMode==1){float s=sin(vW.x*.35+uTime*1.3)*sin(vW.z*.3+uTime*.9);c+=vec3(.05,.08,.1)*s+.03;}
 c=mix(c,vec3(1.),uFlash);
 float f=clamp((vD-uFog.x)/(uFog.y-uFog.x),0.,1.);
 vec3 vd=normalize(vW-uCamP);float sg=pow(max(dot(vd,uSun),0.),6.);vec3 fc=uFogC+vec3(.5,.38,.2)*sg*f*uDay;
 c=mix(c,fc,f);
 if(uMode!=2){c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);c=mix(c,c*c*(3.-2.*c),.35);float lu=dot(c,vec3(.3,.59,.11));c*=mix(vec3(.99,1.,1.02),vec3(1.04,1.01,.96),smoothstep(.15,.75,lu));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;}
 o=vec4(c,uAlpha);}`;
const SVS=`#version 300 es
layout(location=0) in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,1.,1.);}`;
const SFS=`#version 300 es
precision highp float;in vec2 v;
uniform vec3 uTop,uHz,uBot,uR,uU,uF,uSunD;uniform vec2 uTan;uniform float uTime,uDay,uCl;out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+3.)*.28+n2(p*4.3+7.)*.14+n2(p*8.7)*.08;}
void main(){vec2 s=v*2.-1.;vec3 d=normalize(uF+uR*s.x*uTan.x+uU*s.y*uTan.y);float y=d.y;
 vec3 c=y>0.?mix(uHz,uTop,pow(smoothstep(0.,.6,y),.7)):mix(uHz,uBot,smoothstep(0.,-.18,y));
 float sd=dot(d,uSunD);vec3 sc=mix(vec3(.82,.9,1.),vec3(1.,.93,.7),uDay);
 c+=sc*pow(max(sd,0.),48.)*.35*(.3+.7*uDay);c+=sc*smoothstep(.9992,.9997,sd)*(uDay>.3?1.4:.9);
 if(y>.02&&uCl>0.){vec2 p=d.xz/(y+.12)*.9+vec2(uTime*.012,uTime*.005);float n=fb(p);float nl=fb(p+uSunD.xz*.07);float cl=smoothstep(.5,.8,n)*smoothstep(.02,.2,y)*uCl*.92;float lit=clamp(.55+(n-nl)*7.,0.,1.15);
  vec3 cb=mix(vec3(.08,.1,.18),mix(vec3(.5,.56,.68),vec3(1.,.985,.95),lit),uDay);vec3 cc=mix(cb,uHz*1.05,.18);cc+=vec3(1.,.8,.5)*pow(max(sd,0.),8.)*.35*uDay*(1.-lit*.5);c=mix(c,cc,cl);
  vec2 p2=d.xz/(y+.35)*vec2(.25,.9)+vec2(uTime*.006,0.);float ci=smoothstep(.5,.85,fb(p2*2.))*smoothstep(.03,.25,y)*.3*uCl*(1.-cl);c=mix(c,mix(vec3(.2,.22,.3),vec3(1.),uDay),ci);}
 o=vec4(c,1.);}`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p}
const PL=[0,0,0,0];const SHADER_T0=performance.now();const PM=prog(VS,FS),PS=prog(SVS,SFS);var SHADER_MS=performance.now()-SHADER_T0;
const U={};['uVP','uM','uInst','uUseTex','uMode','uSun','uFogC','uMul','uFog','uAlpha','uTime','uFlash','uDay','uCamP','uTex','uLVP','uSh','uShOn','uSP','uShSize','uPL','uLP','uBr','uAmb','uLo','uRoad','uMA','uMN','uMatOn','uRelT','uRelP','uSway'].forEach(n=>U[n]=gl.getUniformLocation(PM,n));
const SU={};['uTop','uHz','uBot','uR','uU','uF','uSunD','uTan','uTime','uDay','uCl'].forEach(n=>SU[n]=gl.getUniformLocation(PS,n));
U.uSceneMat=gl.getUniformLocation(PM,'uSceneMat');U.uToon=gl.getUniformLocation(PM,'uToon');U.uBones=gl.getUniformLocation(PM,'uBones[0]');U.uSkin=gl.getUniformLocation(PM,'uSkin');
gl.useProgram(PM);gl.uniform1f(U.uAmb,1);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);

/* ---- matrices (column-major) ---- */
const mat=()=>new Float32Array(16);
function mmul(o,a,b){for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3}return o}
function persp(o,fy,asp,n,f){const t=1/Math.tan(fy/2);o.fill(0);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o}
const _A=mat(),_B=mat(),_C=mat();
/* T*Ry*Rx*S */
function trs(o,x,y,z,ry,rx,sx,sy,sz){const cy=Math.cos(ry),sn=Math.sin(ry),cx=Math.cos(rx),sx_=Math.sin(rx);
 // Ry*Rx columns
 o[0]=cy*sx;o[1]=0;o[2]=-sn*sx;o[3]=0;
 o[4]=sn*sx_*sy;o[5]=cx*sy;o[6]=cy*sx_*sy;o[7]=0;
 o[8]=sn*cx*sz;o[9]=-sx_*sz;o[10]=cy*cx*sz;o[11]=0;
 o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o}
/* local de una parte: T(pv)*Rz*Rx*S */
function partM(o,pv,r){let rx=0,rz=0,sx=1,sy=1,sz=1,ry=0;if(r){rx=r.rx;rz=r.rz;sx=r.sx;sy=r.sy;sz=r.sz;ry=r.ry||0}
 const ca=Math.cos(rx),sa=Math.sin(rx),cb=Math.cos(rz),sb=Math.sin(rz);
 o[0]=cb*sx;o[1]=sb*sx;o[2]=0;o[3]=0;o[4]=-sb*ca*sy;o[5]=cb*ca*sy;o[6]=sa*sy;o[7]=0;o[8]=sb*sa*sz;o[9]=-cb*sa*sz;o[10]=ca*sz;o[11]=0;
if(ry){const c=Math.cos(ry),s=Math.sin(ry);for(const i of[0,4,8]){const x=o[i],z=o[i+2];o[i]=c*x+s*z;o[i+2]=-s*x+c*z}}
 o[12]=pv[0];o[13]=pv[1];o[14]=pv[2];o[15]=1;return o}

/* ---- cámara ---- */
const cam={x:0,y:1.7,z:0,yaw:0,pitch:0,fov:75*PI/180,asp:1,near:.1,far:420};
const Pm=mat(),Vm=mat(),VP=mat(),VPvm=mat(),Id=(()=>{const m=mat();m[0]=m[5]=m[10]=m[15]=1;return m})();
function updateCam(){
 const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
 const r=[cy,0,-sy, sp*sy,cp,sp*cy, cp*sy,-sp,cp*cy];
 Vm[0]=r[0];Vm[1]=r[3];Vm[2]=r[6];Vm[3]=0;Vm[4]=r[1];Vm[5]=r[4];Vm[6]=r[7];Vm[7]=0;Vm[8]=r[2];Vm[9]=r[5];Vm[10]=r[8];Vm[11]=0;
 Vm[12]=-(r[0]*cam.x+r[1]*cam.y+r[2]*cam.z);Vm[13]=-(r[3]*cam.x+r[4]*cam.y+r[5]*cam.z);Vm[14]=-(r[6]*cam.x+r[7]*cam.y+r[8]*cam.z);Vm[15]=1;
 persp(Pm,cam.fov,cam.asp,cam.near,cam.far);mmul(VP,Pm,Vm);
 persp(_A,cam.fov,cam.asp,.02,20);VPvm.set(_A)}

/* ---- mallas ---- */
class GB{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[]}
 q(v,n,cols,uv){const o=this.p.length/3;for(let k=0;k<4;k++){this.p.push(v[k][0],v[k][1],v[k][2]);this.n.push(n[0],n[1],n[2]);const c=cols[k];this.c.push(c[0],c[1],c[2]);this.u.push(uv?uv[k*2]:0,uv?uv[k*2+1]:0)}this.i.push(o,o+1,o+2,o,o+2,o+3)}
 get empty(){return !this.p.length}
 mesh(){return this.empty?null:new Mesh(this)}}
let MESH_PACK=true;
class Mesh{constructor(g){this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.bufs=[];
 const add=(loc,data,sz)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sz,gl.FLOAT,false,0,0);this.bufs.push(b)};
 add(0,g.p,3);
 /* Medida 12: normales Int8 y color Uint8 normalizados (44 → 28 bytes por vértice). Si algún dato no cabe en [-1,1]/[0,1] se deja en float. */
 const nOK=MESH_PACK&&g.n.every(x=>x>=-1.0001&&x<=1.0001),cOK=MESH_PACK&&g.c.every(x=>x>=0&&x<=1.0001);
 const addI=(loc,data,T,norm)=>{const n=data.length/3,a=new T(n*4);for(let k=0;k<n;k++)for(let j=0;j<3;j++){const v=data[k*3+j];a[k*4+j]=T===Int8Array?Math.round(Math.max(-1,Math.min(1,v))*127):Math.round(Math.max(0,Math.min(1,v))*255)}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,T===Int8Array?gl.BYTE:gl.UNSIGNED_BYTE,true,4,0);this.bufs.push(b)};
 if(nOK)addI(1,g.n,Int8Array);else add(1,g.n,3);if(cOK)addI(2,g.c,Uint8Array);else add(2,g.c,3);add(3,g.u,2);
 if(g.joints){add(6,g.joints,2);add(7,g.weights,2)}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);const big=g.p.length/3>65535;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,big?new Uint32Array(g.i):new Uint16Array(g.i),gl.STATIC_DRAW);this.ib=ib;this.type=big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;this.count=g.i.length;gl.bindVertexArray(null)}
 draw(){gl.bindVertexArray(this.vao);gl.drawElements(gl.TRIANGLES,this.count,this.type,0)}
 dispose(){this.bufs.forEach(b=>gl.deleteBuffer(b));gl.deleteBuffer(this.ib);gl.deleteVertexArray(this.vao)}}

/* caja general con colores por vértice (sombra de suelo + caras) */
const FS_={top:1,px:.88,nx:.8,pz:.74,nz:.93,bot:.5};
function box(G,x0,y0,z0,x1,y1,z1,col,o={}){
 const c=rgb(col),f=k=>c.map(v=>v*k),lo=o.lo??.78;
 const w=x1-x0,h=y1-y0,d=z1-z0;let uvx=null,uvz=null;
 if(o.wall){const t=h/3.4,a=d/3.2,b=w/3.2;uvx=[0,0,a,0,a,t,0,t];uvz=[0,0,b,0,b,t,0,t]}
 const side=(k)=>{const a=f(k*lo),b=f(k);return[a,a,b,b]};
 G.q([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],side(FS_.px),uvx);
 G.q([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],side(FS_.nx),uvx);
 G.q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],side(FS_.pz),uvz);
 G.q([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],side(FS_.nz),uvz);
 if(o.top!==false){const t=f(FS_.top);G.q([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],[t,t,t,t],null)}
 if(o.bot){const t=f(FS_.bot);G.q([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],[t,t,t,t],null)}}
/* caja redondeada con normales suaves (aspecto PS2) */
function rbox(G,x0,y0,z0,x1,y1,z1,col,o={}){const w=x1-x0,h=y1-y0,d=z1-z0,m=Math.min(w,h,d);
 if(m<.07||o.seg===1)return box(G,x0,y0,z0,x1,y1,z1,col,{bot:true,lo:o.lo??.82});
 const r=Math.min(o.r??m*.4,m*.5-.002),seg=o.seg||(m>.2?3:2),lo=o.lo??.8,hx=w/2,hy=h/2,hz=d/2,cx=x0+hx,cy=y0+hy,cz=z0+hz,c=rgb(col);
 const ax=hh=>seg===3?[-hh,-hh+r*.5,-hh+r,hh-r,hh-r*.5,hh]:[-hh,-hh+r,hh-r,hh],A=[ax(hx),ax(hy),ax(hz)],H=[hx,hy,hz],ir=[hx-r,hy-r,hz-r];
 for(let f=0;f<6;f++){const a=f>>1,sg=f&1?-1:1,b=(a+1)%3,cc=(a+2)%3,U=A[b],V=A[cc],base=G.p.length/3;
  for(let j=0;j<V.length;j++)for(let i=0;i<U.length;i++){const p=[0,0,0];p[a]=sg*H[a];p[b]=U[i];p[cc]=V[j];
   const q=[Math.max(-ir[0],Math.min(ir[0],p[0])),Math.max(-ir[1],Math.min(ir[1],p[1])),Math.max(-ir[2],Math.min(ir[2],p[2]))];
   let n0=p[0]-q[0],n1=p[1]-q[1],n2=p[2]-q[2];const l=Math.hypot(n0,n1,n2)||1;n0/=l;n1/=l;n2/=l;
   const py=cy+q[1]+n1*r,t=(py-y0)/h,k=(lo+(1-lo)*t)*(n1<-.3?.8:1);
   G.p.push(cx+q[0]+n0*r,py,cz+q[2]+n2*r);G.n.push(n0,n1,n2);G.c.push(c[0]*k,c[1]*k,c[2]*k);G.u.push(0,0)}
  const W=U.length;for(let j=0;j<V.length-1;j++)for(let i=0;i<W-1;i++){const q0=base+j*W+i,q1=q0+1,q2=q0+W+1,q3=q0+W;if(sg>0)G.i.push(q0,q1,q2,q0,q2,q3);else G.i.push(q0,q2,q1,q0,q3,q2)}}}
/* prisma octagonal con eje en X (ruedas) */
function prism(G,cx,cy,cz,th,dia,col){const c=rgb(col),R=dia/2,n=14,x0=cx-th/2,x1=cx+th/2;
 for(let k=0;k<n;k++){const a0=k/n*PI*2,a1=(k+1)/n*PI*2,y0=Math.cos(a0)*R,z0=Math.sin(a0)*R,y1=Math.cos(a1)*R,z1=Math.sin(a1)*R,am=(a0+a1)/2,ny=Math.cos(am),nz=Math.sin(am),s=.85+.15*ny;
  const cc=c.map(v=>v*s);G.q([[x0,cy+y0,cz+z0],[x0,cy+y1,cz+z1],[x1,cy+y1,cz+z1],[x1,cy+y0,cz+z0]],[0,ny,nz],[cc,cc,cc,cc],null);
  const c2=c.map(v=>v*.9);
  G.q([[x1,cy,cz],[x1,cy+y0,cz+z0],[x1,cy+y1,cz+z1],[x1,cy+y1,cz+z1]],[1,0,0],[c2,c2,c2,c2],null);
  G.q([[x0,cy,cz],[x0,cy+y1,cz+z1],[x0,cy+y0,cz+z0],[x0,cy+y0,cz+z0]],[-1,0,0],[c2,c2,c2,c2],null)}}
const unitBoxG=new GB();box(unitBoxG,-.5,-.5,-.5,.5,.5,.5,0xffffff,{bot:true,lo:1});
const unitBox=unitBoxG.mesh();
const unitQuadG=new GB();unitQuadG.q([[-.5,0,.5],[.5,0,.5],[.5,0,-.5],[-.5,0,-.5]],[0,1,0],[[1,1,1],[1,1,1],[1,1,1],[1,1,1]],null);
const unitQuad=unitQuadG.mesh();
const unitPrismG=new GB();prism(unitPrismG,0,0,0,1,1,0xffffff);const unitPrism=unitPrismG.mesh();

function bakePart(boxes,pv,role,lod,org){let sm=null;try{sm=sdfBake(boxes,pv,role,lod,org)}catch(e){console.warn('sdf',e)}if(sm)return sm;const G=new GB();boxes.forEach((b,k)=>{const n=.95+((k*37)%11)/110;
 if(b[7]===1){prism(G,b[0]-pv[0],b[1]-pv[1],b[2]-pv[2],b[3],b[4],b[6])}
 else rbox(G,b[0]-pv[0]-b[3]/2,b[1]-pv[1]-b[4]/2,b[2]-pv[2]-b[5]/2,b[0]-pv[0]+b[3]/2,b[1]-pv[1]+b[4]/2,b[2]-pv[2]+b[5]/2,n<1?shade(b[6],n):b[6],{r:role==='head'?Math.min(b[3],b[4],b[5])*.5:undefined,lo:.82})});return G.mesh()}

/* ---- textura de ventanas ---- */
const winTex=(()=>{const S=256,C=document.createElement('canvas'),M=document.createElement('canvas');C.width=M.width=S*4;C.height=M.height=S*2;const g=C.getContext('2d'),m=M.getContext('2d');
 g.fillStyle='#f0f0f0';g.fillRect(0,0,S*4,S*2);m.fillStyle='#000';m.fillRect(0,0,S*4,S*2);
 const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const GL=(ox,oy,x,y,w,h,ref)=>{R(m,ox+x,oy+y,w,h,'#fff');const gr=g.createLinearGradient(0,oy+y,0,oy+y+h);gr.addColorStop(0,ref?'#7fb4e0':'#4f86b8');gr.addColorStop(.55,'#2c4f74');gr.addColorStop(1,'#15283d');g.fillStyle=gr;g.fillRect(ox+x,oy+y,w,h);
  g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(ox+x,oy+y+h*.55);g.lineTo(ox+x+w*.55,oy+y);g.lineTo(ox+x+w*.8,oy+y);g.lineTo(ox+x,oy+y+h*.85);g.closePath();g.fill();
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(ox+x,oy+y,w,5);g.fillRect(ox+x,oy+y,4,h)};
 const FR=(ox,oy,x,y,w,h,t)=>{R(g,ox+x-t,oy+y-t,w+2*t,h+2*t,'#ffffff');R(g,ox+x-t-6,oy+y-t-6,w+2*t+12,5,'#e4e4e4');R(g,ox+x-t-8,oy+y+h+t,w+2*t+16,10,'#e8e8e8');R(g,ox+x-t-8,oy+y+h+t+10,w+2*t+16,9,'#a9a9a9');R(g,ox+x-t-3,oy+y-t-3,w+2*t+6,3,'#9a9a9a')};
 const cell=(i,f)=>{const ox=(i%4)*S,oy=((i/4)|0)*S;for(let k=0;k<400;k++){g.fillStyle='rgba(0,0,0,'+(Math.random()*.04)+')';g.fillRect(ox+Math.random()*S,oy+Math.random()*S,2+Math.random()*14,1)}f(ox,oy)};
 cell(0,(ox,oy)=>{FR(ox,oy,56,64,144,112,6);GL(ox,oy,56,64,68,112,1);GL(ox,oy,132,64,68,112);R(g,ox+124,oy+64,8,112,'#fff');R(g,ox+56,oy+108,144,6,'#fff');R(g,ox+60,oy+68,28,70,'rgba(236,224,196,.85)')});
 cell(1,(ox,oy)=>{R(g,ox+30,oy+50,44,138,'#c9c9c9');R(g,ox+182,oy+50,44,138,'#c9c9c9');for(let y=56;y<184;y+=9){R(g,ox+32,oy+y,40,3,'#a8a8a8');R(g,ox+184,oy+y,40,3,'#a8a8a8')}FR(ox,oy,86,44,84,150,6);GL(ox,oy,86,44,84,150,1);R(g,ox+86,oy+80,84,5,'#fff')});
 cell(2,(ox,oy)=>{R(g,ox,oy+62,S,112,'#d9d9d9');R(g,ox,oy+54,S,8,'#fff');R(g,ox,oy+174,S,12,'#bdbdbd');GL(ox,oy,10,70,236,96,1);for(let x=66;x<236;x+=56)R(g,ox+x,oy+70,6,96,'#e8e8e8')});
 cell(3,(ox,oy)=>{R(g,ox+30,oy+168,196,16,'#e2e2e2');R(g,ox+30,oy+184,196,8,'#9d9d9d');R(g,ox+30,oy+130,196,5,'#444');for(let x=34;x<226;x+=12)R(g,ox+x,oy+130,3,38,'#444');FR(ox,oy,92,40,72,126,6);GL(ox,oy,92,40,72,126,1);R(g,ox+126,oy+40,4,126,'#fff');R(m,ox+40,oy+150,40,18,'#fff');R(g,ox+44,oy+150,32,18,'#3f8a3a');R(g,ox+54,oy+140,12,12,'#4aa44a')});
 cell(4,(ox,oy)=>{for(let x=0;x<S;x+=32){R(g,ox+x,oy+22,16,40,'#d63a2e');R(g,ox+x+16,oy+22,16,40,'#f4f4f4');R(m,ox+x,oy+22,32,40,'#fff')}R(g,ox,oy+62,S,5,'#6a1a14');R(m,ox,oy+62,S,5,'#fff');
  R(g,ox+14,oy+76,228,140,'#ffffff');GL(ox,oy,22,84,150,124,1);GL(ox,oy,182,84,52,124);R(g,ox+174,oy+84,8,124,'#fff');R(g,ox+22,oy+150,150,5,'#fff');R(m,ox+4,oy+4,248,14,'#fff');R(g,ox+4,oy+4,248,14,'#2b2f3a');R(g,ox+20,oy+8,60,6,'#ffd24a');R(g,ox+100,oy+8,40,6,'#ffd24a')});
 cell(5,(ox,oy)=>{R(g,ox+70,oy+50,116,170,'#fff');R(m,ox+84,oy+64,88,156,'#fff');R(g,ox+84,oy+64,88,156,'#6a4326');R(g,ox+92,oy+72,72,66,'#7d5430');R(g,ox+92,oy+146,72,66,'#7d5430');R(g,ox+156,oy+142,8,8,'#d6b24a');R(g,ox,oy+220,S,36,'#a9a9a9');R(g,ox,oy+232,S,6,'#8e8e8e');R(g,ox+60,oy+30,136,14,'#e6e6e6')});
 cell(6,(ox,oy)=>{R(g,ox+60,oy+80,136,120,'#e9e9e9');g.fillStyle='#fff';g.beginPath();g.arc(ox+128,oy+90,70,Math.PI,0);g.fill();R(g,ox+60,oy+90,136,110,'#fff');R(m,ox+70,oy+90,116,104,'#fff');g.save();g.beginPath();g.arc(ox+128,oy+96,58,Math.PI,0);g.lineTo(ox+186,oy+194);g.lineTo(ox+70,oy+194);g.closePath();g.clip();const gr=g.createLinearGradient(0,oy+40,0,oy+194);gr.addColorStop(0,'#7fb4e0');gr.addColorStop(.5,'#2c4f74');gr.addColorStop(1,'#15283d');g.fillStyle=gr;g.fillRect(ox+60,oy+30,140,170);g.restore();m.save();m.beginPath();m.arc(ox+128,oy+96,58,Math.PI,0);m.lineTo(ox+186,oy+194);m.lineTo(ox+70,oy+194);m.closePath();m.fillStyle='#fff';m.fill();m.restore();R(m,ox+70,oy+90,116,104,'#fff');R(g,ox+124,oy+40,8,156,'#fff');R(g,ox+60,oy+200,136,10,'#cfcfcf')});
 cell(7,(ox,oy)=>{R(g,ox+14,oy+14,228,228,'#e6e6e6');R(g,ox+22,oy+22,212,212,'#f6f6f6');R(g,ox+14,oy+128,228,4,'#c4c4c4');R(g,ox+126,oy+14,4,228,'#c4c4c4');R(g,ox,oy+246,S,10,'#b9b9b9')});
 const a=g.getImageData(0,0,S*4,S*2),b=m.getImageData(0,0,S*4,S*2),d=a.data;for(let i=0;i<d.length;i+=4)d[i+3]=b.data[i];
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,S*4,S*2,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer));gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t})();
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,winTex);gl.uniform1i(U.uTex,0);

/* ---- estado de dibujo ---- */
const SUN=(()=>{const v=[.45,.85,.35],l=Math.hypot(...v);return v.map(a=>a/l)})();
const FOGC=[.84,.93,.98],SKY={top:[.16,.5,.9],hz:[.72,.88,.98]};
let TIME=0;
function setU(mode,tex,alpha,mr,mg,mb,flash){gl.uniform1i(U.uMode,mode);gl.uniform1i(U.uUseTex,tex);gl.uniform1f(U.uAlpha,alpha);gl.uniform3f(U.uMul,mr,mg,mb);gl.uniform1f(U.uFlash,flash||0)}
function setFog(a,b){gl.uniform2f(U.uFog,a,b)}

/* ---- partículas instanciadas (cubitos) ---- */
const NP=1100,pbuf=new Float32Array(NP*7);
const pVao=gl.createVertexArray();gl.bindVertexArray(pVao);
const cubeBufs=(()=>{const g=unitBoxG,add=(loc,data,sz)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sz,gl.FLOAT,false,0,0)};
add(0,g.p,3);add(1,g.n,3);add(2,g.c,3);add(3,g.u,2);
 if(g.joints){add(6,g.joints,2);add(7,g.weights,2)}const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(g.i),gl.STATIC_DRAW);return g.i.length})();
const pInst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pInst);gl.bufferData(gl.ARRAY_BUFFER,pbuf.byteLength,gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.FLOAT,false,28,0);gl.vertexAttribDivisor(4,1);
gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,3,gl.FLOAT,false,28,16);gl.vertexAttribDivisor(5,1);
gl.bindVertexArray(null);
function drawParticles(n){if(!n)return;gl.bindBuffer(gl.ARRAY_BUFFER,pInst);gl.bufferSubData(gl.ARRAY_BUFFER,0,pbuf,0,n*7);gl.uniform1i(U.uInst,1);gl.bindVertexArray(pVao);gl.drawElementsInstanced(gl.TRIANGLES,cubeBufs,gl.UNSIGNED_SHORT,0,n);gl.uniform1i(U.uInst,0)}

/* ---- cielo ---- */
const skyVao=gl.createVertexArray();gl.bindVertexArray(skyVao);{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}gl.bindVertexArray(null);
function drawSky(){gl.useProgram(PS);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.disable(gl.CULL_FACE);
 const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch),tf=Math.tan(cam.fov/2);
 const bruma=G.inSpace?0:clamp((G.wxf||0)*.88+(G.wxd||0)*.2,0,1);
 gl.uniform3f(SU.uR,cy,0,-sy);gl.uniform3f(SU.uU,sp*sy,cp,sp*cy);gl.uniform3f(SU.uF,-cp*sy,sp,-cp*cy);gl.uniform2f(SU.uTan,tf*cam.asp,tf);gl.uniform3f(SU.uSunD,SUN[0],SUN[1],SUN[2]);gl.uniform1f(SU.uTime,TIME);gl.uniform1f(SU.uDay,G.day===undefined?1:G.day);
 gl.uniform1f(SU.uCl,(1-(G.space||0))*(1-bruma*.84));
 gl.uniform3f(SU.uTop,lerp(SKY.top[0],FOGC[0],bruma*.65),lerp(SKY.top[1],FOGC[1],bruma*.65),lerp(SKY.top[2],FOGC[2],bruma*.65));
 gl.uniform3f(SU.uHz,lerp(SKY.hz[0],FOGC[0],bruma),lerp(SKY.hz[1],FOGC[1],bruma),lerp(SKY.hz[2],FOGC[2],bruma));
 gl.uniform3f(SU.uBot,FOGC[0],FOGC[1],FOGC[2]);
 gl.bindVertexArray(skyVao);gl.drawArrays(gl.TRIANGLES,0,3);gl.useProgram(PM);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.enable(gl.CULL_FACE)}

function resize(pr){const w=innerWidth,h=innerHeight;canvas.width=Math.max(2,w*pr|0);canvas.height=Math.max(2,h*pr|0);canvas.style.width=w+'px';canvas.style.height=h+'px';gl.viewport(0,0,canvas.width,canvas.height);cam.asp=w/h}
