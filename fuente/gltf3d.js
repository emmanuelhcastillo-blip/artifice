/* ===== Modelos 3D reales con esqueleto, animaciones y textura (formato M3D) =====
   Arte CC0 de Quaternius y Kenney (ver CREDITOS.md), convertido por tools/biblioteca/convertir.js.
   Se cargan bajo demanda (fetch) y mientras llegan se dibuja el modelo anterior. Usa el modo uSkin==2 del motor:
   4 pesos por vértice, hasta 64 huesos en la textura 7 y textura de color en la 6; la luz, sombras y niebla son las del juego. */
const G3={m:new Map(),pend:new Set(),tx:new Map(),bt:null,frame:0,M:new Float32Array(16),
 ok:typeof M3D_IDX!=='undefined'&&typeof fetch==='function'&&typeof gl.texSubImage2D==='function'};
G3.uBT=gl.getUniformLocation(PM,'uBT');G3.uGT=gl.getUniformLocation(PM,'uGT');G3.uGHas=gl.getUniformLocation(PM,'uGHas');
const G3_CIVILES=true;
/* ---- carga ---- */
function g3Tex(n){let r=G3.tx.get(n);if(r)return r.p;const tex=gl.createTexture();r={tex};
 r.p=new Promise(res=>{const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.activeTexture(gl.TEXTURE0);res(tex)};im.onerror=()=>res(tex);im.src='modelos3d/t/'+n});G3.tx.set(n,r);return r.p}
function g3Parse(buf){const dv=new DataView(buf),L=dv.getUint32(4,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,L)));
 const vo=8+L,nv=meta.nv,io=vo+nv*32,ibB=meta.ib,ni=meta.ni;let ao=io+ni*ibB;ao=(ao+3)&~3;
 const pos=new Float32Array(nv*3),c=meta.c,h=meta.h;for(let i=0;i<nv;i++)for(let a=0;a<3;a++)pos[i*3+a]=c[a]+dv.getInt16(vo+i*32+a*2,true)/32767*h[a];
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf.slice(vo,io),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,32,8);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.UNSIGNED_BYTE,true,32,20);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,32,12);
 if(meta.sk){gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,false,32,24);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,3,gl.UNSIGNED_BYTE,true,32,28)}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ibB===2?new Uint16Array(buf.slice(io,io+ni*2)):new Uint32Array(buf.slice(io,io+ni*4)),gl.STATIC_DRAW);gl.bindVertexArray(null);
 const m={meta,vao,ibt:ibB===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,ibb:ibB,h:Math.max(meta.bb[4]-meta.bb[1],.05),y0:meta.bb[1],ready:false};
 if(meta.sk){const n=meta.nodes.length;m.n=n;m.par=Int16Array.from(meta.nodes.map(x=>x.p));m.dt=new Float32Array(n*3);m.dr=new Float32Array(n*4);m.ds=new Float32Array(n*3);
  meta.nodes.forEach((x,i)=>{m.dt.set(x.t,i*3);m.dr.set(x.r,i*4);m.ds.set(x.s,i*3)});m.jn=Int16Array.from(meta.joints);m.nj=Math.min(m.jn.length,64);m.ibm=new Float32Array(meta.ibm);
  m.anim=new Float32Array(buf.slice(ao,ao+meta.na*4));m.W=new Float32Array(n*16);m.clips=meta.clips;m.names=Object.keys(meta.clips);m.sel={}}
 return m}
function g3Get(id){const m=G3.m.get(id);if(m)return m.ready?m:null;if(G3.pend.has(id)||!G3.ok)return null;G3.pend.add(id);
 fetch('modelos3d/'+id+'.m3d').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const mm=g3Parse(b);return Promise.all(mm.meta.tex.map(g3Tex)).then(ts=>{mm.texs=ts;mm.ready=true;G3.m.set(id,mm)})}).catch(()=>G3.m.set(id,{ready:false,bad:true})).finally(()=>G3.pend.delete(id));return null}
/* ---- animación ---- */
const G3A={T:new Float32Array(64*3),R:new Float32Array(64*4),S:new Float32Array(64*3),T2:new Float32Array(64*3),R2:new Float32Array(64*4),S2:new Float32Array(64*3),L:new Float32Array(16)};
function g3Sample(m,nm,t,T,R,S){const c=m.clips[nm];if(!c)return;const A=m.anim,tt=c.d>0?t%c.d:0;
 for(const ch of c.ch){const nd=ch[0],pa=ch[1],cnt=ch[2],ot=ch[3],ov=ch[4];let a=0,b=cnt-1;while(a<b){const mid=(a+b+1)>>1;if(A[ot+mid]<=tt)a=mid;else b=mid-1}
  const j=a+1<cnt?a+1:a,t0=A[ot+a],t1=A[ot+j],f=(ch[5]||t1<=t0)?0:Math.min(1,Math.max(0,(tt-t0)/(t1-t0)));
  if(pa===1){const o0=ov+a*4,o1=ov+j*4;let x1=A[o1],y1=A[o1+1],z1=A[o1+2],w1=A[o1+3];const x0=A[o0],y0=A[o0+1],z0=A[o0+2],w0=A[o0+3];if(x0*x1+y0*y1+z0*z1+w0*w1<0){x1=-x1;y1=-y1;z1=-z1;w1=-w1}
   const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f,z=z0+(z1-z0)*f,w=w0+(w1-w0)*f,l=Math.hypot(x,y,z,w)||1;R[nd*4]=x/l;R[nd*4+1]=y/l;R[nd*4+2]=z/l;R[nd*4+3]=w/l}
  else{const o0=ov+a*3,o1=ov+j*3,D=pa===0?T:S;D[nd*3]=A[o0]+(A[o1]-A[o0])*f;D[nd*3+1]=A[o0+1]+(A[o1+1]-A[o0+1])*f;D[nd*3+2]=A[o0+2]+(A[o1+2]-A[o0+2])*f}}}
function g3Huesos(m,out){const n=m.n,T=G3A.T,R=G3A.R,S=G3A.S,L=G3A.L,W=m.W;
 for(let i=0;i<n;i++){const x=R[i*4],y=R[i*4+1],z=R[i*4+2],w=R[i*4+3],sx=S[i*3],sy=S[i*3+1],sz=S[i*3+2];
  L[0]=(1-2*(y*y+z*z))*sx;L[1]=2*(x*y+z*w)*sx;L[2]=2*(x*z-y*w)*sx;L[3]=0;L[4]=2*(x*y-z*w)*sy;L[5]=(1-2*(x*x+z*z))*sy;L[6]=2*(y*z+x*w)*sy;L[7]=0;L[8]=2*(x*z+y*w)*sz;L[9]=2*(y*z-x*w)*sz;L[10]=(1-2*(x*x+y*y))*sz;L[11]=0;L[12]=T[i*3];L[13]=T[i*3+1];L[14]=T[i*3+2];L[15]=1;
  const p=m.par[i],o=i*16;if(p<0){for(let k=0;k<16;k++)W[o+k]=L[k]}else{const po=p*16;for(let c=0;c<4;c++)for(let r=0;r<4;r++)W[o+c*4+r]=W[po+r]*L[c*4]+W[po+4+r]*L[c*4+1]+W[po+8+r]*L[c*4+2]+W[po+12+r]*L[c*4+3]}}
 for(let j=0;j<m.nj;j++){const wo=m.jn[j]*16,io=j*16,oo=j*16;for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[oo+c*4+r]=W[wo+r]*m.ibm[io+c*4]+W[wo+4+r]*m.ibm[io+c*4+1]+W[wo+8+r]*m.ibm[io+c*4+2]+W[wo+12+r]*m.ibm[io+c*4+3]}}
const G3_CLIPS={idle:[/^idle$/,/^flying_idle$/,/idle/,/^static$/],walk:[/^walk$/,/walk/,/^gallop$/,/fast_flying/,/^run/,/sprint|running/],run:[/^run$|^sprint$|running|^gallop$/,/fast_flying/,/^run/,/walk/],
 attack:[/^attack$|_attack$/,/punch|shoot|headbutt|bite|melee/,/attack/],death:[/death|^die$/],hit:[/hitreact/]};
function g3Clip(m,want){if(m.sel[want]!==undefined)return m.sel[want];let r=null;const bad=want==='idle'?/attack|hit|shoot|run|jump/:null;
 for(const rx of G3_CLIPS[want]||[]){r=m.names.find(n=>rx.test(n)&&!(bad&&bad.test(n)));if(r)break}return m.sel[want]=r||(want==='idle'?m.names[0]:null)}
function g3Pose(e,m,a){const dt=Math.min(.1,Math.max(0,e.t-(a.last===undefined?e.t:a.last)));a.last=e.t;const sp=e.mv||0,vuela=!!(e.fly||e.it.traits&&e.it.traits.includes('volador'));
 let want=e.atkT>0?'attack':sp>(vuela?.4:.3)?(sp>3.6?'run':'walk'):'idle';let cl=g3Clip(m,want)||g3Clip(m,'walk')||g3Clip(m,'idle');if(want==='idle'&&e.g3asp&&e.g3asp.charla&&m.clips.talk)cl='talk';if(e.anim&&m.clips[e.anim]&&!(e.atkT>0&&e.anim!=='attack'))cl=e.anim;
 if(cl!==a.cur){if(a.cur){a.prev=a.cur;a.pt=a.t;a.fade=.2}a.cur=cl;a.t=a.cur===cl&&want==='attack'?0:a.t||0}
 const rate=(e.g3asp&&e.g3asp.cuerpo&&e.g3asp.cuerpo.viejo?.8:1)*(want==='walk'?Math.min(1.6,Math.max(.6,sp/1.4)):want==='run'?Math.min(1.5,Math.max(.8,sp/4.5)):1);a.t+=dt*rate;
 G3A.T.set(m.dt);G3A.R.set(m.dr);G3A.S.set(m.ds);if(cl)g3Sample(m,cl,a.t,G3A.T,G3A.R,G3A.S);
 if(a.fade>0&&a.prev){a.fade-=dt;a.pt+=dt;const f=Math.max(0,a.fade/.2),n=m.n;G3A.T2.set(m.dt);G3A.R2.set(m.dr);G3A.S2.set(m.ds);g3Sample(m,a.prev,a.pt,G3A.T2,G3A.R2,G3A.S2);
  for(let i=0;i<n*3;i++){G3A.T[i]+=(G3A.T2[i]-G3A.T[i])*f;G3A.S[i]+=(G3A.S2[i]-G3A.S[i])*f}
  for(let i=0;i<n;i++){const o=i*4;let d=G3A.R[o]*G3A.R2[o]+G3A.R[o+1]*G3A.R2[o+1]+G3A.R[o+2]*G3A.R2[o+2]+G3A.R[o+3]*G3A.R2[o+3];const s=d<0?-1:1;let x=G3A.R[o]+(G3A.R2[o]*s-G3A.R[o])*f,y=G3A.R[o+1]+(G3A.R2[o+1]*s-G3A.R[o+1])*f,z=G3A.R[o+2]+(G3A.R2[o+2]*s-G3A.R[o+2])*f,w=G3A.R[o+3]+(G3A.R2[o+3]*s-G3A.R[o+3])*f;const l=Math.hypot(x,y,z,w)||1;G3A.R[o]=x/l;G3A.R[o+1]=y/l;G3A.R[o+2]=z/l;G3A.R[o+3]=w/l}}
 if(m.meta.ropa&&e.g3asp)g3Cuerpo(m,e.g3asp.cuerpo);
 g3Huesos(m,a.b)}
/* gordos, flacos y niños: escala lateral (x,z) de pelvis/columna/muslos compensada en los hijos */
function g3Cuerpo(m,b){if(!b)return;const S=G3A.S,ix=m.bix||(m.bix=(()=>{const o={};(m.meta.nodes||[]).forEach((n,i)=>o[n.n]=i);return o})()),g=b.g;
 const sc=(n,x,z)=>{const i=ix[n];if(i===undefined)return;S[i*3]*=x;S[i*3+2]*=z};
 if(Math.abs(g)>.005){const p=1+g*.45,b1x=1+g*.85,b1z=1+g*1.35,b2x=1+g*.7,b2z=1+g*1.05,b3=1+g*.35,t=1+g*.55,cf=1+g*.25;
  sc('pelvis',p,p);sc('spine_01',b1x/p,b1z/p);sc('spine_02',b2x/b1x,b2z/b1z);sc('spine_03',b3/b2x,b3/b2z);sc('neck_01',1/b3,1/b3);
  for(const l of['_l','_r']){sc('thigh'+l,t/p,t/p);sc('calf'+l,cf/t,cf/t);sc('foot'+l,1/cf,1/cf);sc('clavicle'+l,1/b3,1/b3);sc('upperarm'+l,1+g*.3,1+g*.3);sc('lowerarm'+l,1/(1+g*.3),1/(1+g*.3))}}
 if(b.nino){const i=ix.Head;if(i!==undefined){S[i*3]*=1.2;S[i*3+1]*=1.2;S[i*3+2]*=1.2}}}
/* ---- qué modelo le toca a cada criatura ---- */
const G3_MAPA=[[/zombi|zombie|momia|ghoul|no.?muert/,['zombie','zombie_grunt']],[/esquelet|calavera|liche|huesos/,['skeleton','skeleton_grunt','skeleton_crew']],[/robot|androide|cyborg|mecha|automata|centinela|gol.?em.*mec/,['robot_gunner','robot_walker','robot_large','mech']],
 [/tiranosaur|t.?rex/,['trex']],[/triceratops/,['triceratops']],[/raptor/,['raptor']],[/dino|saurio|jurasic/,['dino','raptor','triceratops']],[/dragon|wyrm|hidra|wyvern/,['dragon','dragon_whelp','wyvern']],
 [/lobo|licantrop|huargo/,['wolf','wolf_cartoon']],[/perro|husky|shiba|pug|cachorro|\bcan\b/,['husky','shiba','pug']],[/gato|felino|tigre|\bleon\b|pantera|jaguar|puma/,['cat']],[/zorro|\bfox\b/,['fox']],[/ciervo|venado|alce|\breno\b|alce/,['deer','stag']],
 [/\brana\b|sapo/,['frog']],[/abeja|avispa|avispon|abejorro/,['bee','armored_bee']],[/murcielago/,['bat']],[/cangrejo|langosta|crab/,['crab']],[/fantasma|espectro|espiritu|poltergeist|sombra/,['ghost','ghost_skull']],
 [/demonio|diablo|\bimp\b|infernal|sucubo/,['demon','demon_blue','imp']],[/orco|ogro|trol|troll|gigante|bruto|minotauro|cíclope|ciclope/,['orc_brute','ninja_brute']],[/goblin|duende/,['goblin']],[/yeti|abominable|sasquatch|bigfoot/,['yeti']],
 [/hongo|seta|champi/,['mushroom_imp','mushroom_king']],[/slime|baba|gelatina|limo\b/,['slime_green','slime_pink','slime_spiky','slime_horned']],[/ninja/,['blob_ninja']],[/alien|extraterrestre|marciano/,['alien_big','blob_alien']],[/pirata/,['pirate']],
 [/mago|hechicero|brujo|nigromante|bruja/,['blob_wizard']],[/pajaro|\bave\b|aguila|paloma|loro|cuervo|buho|halcon|fenix|roc\b/,['blob_bird','fluffy_flyer']],[/soldado|militar|comando|mercenario/,['soldier']],[/astronauta/,['astronaut']],
 [/cabra|oveja|toro|vaca|caballo|burro|camello/,['stag','deer']],[/oso\b|gorila|mono\b/,['yeti','orc_brute']]];
const G3_GENTE=typeof M3D_IDX!=='undefined'&&M3D_IDX.persona_h?['persona_h','persona_m']:['mini_male_a','mini_female_a','mini_male_b','mini_female_b','mini_male_c','mini_female_c','mini_male_d','mini_female_d','mini_male_e','mini_female_e','mini_male_f','mini_female_f','worker','rogue','adventurer'];
/* aspecto de cada vecino (colores de ropa de diario en Matanzas: camisas claras, guayaberas, pullovers, jeans y caqui) */
const G3_PIEL=[[1.04,1,.96],[1,.95,.88],[.95,.86,.76],[.88,.76,.63],[.8,.66,.52],[.7,.55,.42],[.58,.44,.33],[.47,.35,.26],[.38,.28,.21]],G3_PIELW=[.13,.14,.13,.13,.12,.1,.1,.08,.07];
const G3_CAMISA=[0xf2f0ea,0x4a7fb5,0xbcd3e6,0x6f95c4,0xd8584a,0x9b2d3a,0x6e8b4e,0x2f3b52,0x2e6b4f,0x8a4f7d,0x3e8f8b,0xf4f4f4,0x5b5f66,0x222222,0x7a3e8c];
const G3_PANT=[0x3b4d6e,0x2e3a52,0x5a6b85,0xb9a57e,0x8a7a5e,0x2a2a2c,0x4a4a4e,0x6b5a46,0xe8e2d4,0x7a2e35];
const G3_ZAP=[0x1e1e20,0x3d2a1e,0x5c4030,0xe8e8e8,0x2b3550,0x8a6a4a];const G3_PELO=[0x16120f,0x241a13,0x3a2a1c,0x5a4026,0x8a8580,0xcfc9c0,0x6b3a22];
function g3Aspecto(e,m){if(e.g3asp)return e.g3asp;const rn=mul32(hstr((e.name||'')+(e.it&&e.it.id||'')+((e.x*13)|0)+((e.z*7)|0))),c=h=>rgb(h),pk=a=>a[(rn()*a.length)|0];
 const pkPiel=()=>{let r=rn(),i=0;while(i<G3_PIELW.length-1&&(r-=G3_PIELW[i])>0)i++;return G3_PIEL[i]};
 /* cuerpo: gordura (-.14 flaco … +.4 gordo), estatura, niño, viejo */
 const nino=!e.poli&&rn()<.13,viejo=!nino&&rn()<.2,gr=rn(),gord=e.poli?rn()*.12:gr<.3?-.14*rn():gr<.62?rn()*.1:gr<.86?.12+rn()*.14:.26+rn()*.16;
 const cuerpo={g:nino?rn()*.12-.04:gord,alto:nino?.56+rn()*.16:(.9+rn()*.15)*(viejo?.96:1),nino,viejo};const gs=m.meta.prims.map(p=>p.g).filter(g=>/^pelo/.test(g)),pelo=viejo&&rn()<.35?null:nino?pk(gs):pk(gs.filter(g=>g!=='pelo_rapado').concat(['pelo_rapado']));
 if(e.poli)return e.g3asp={cuerpo,piel:pkPiel(),camisa:c(0x8fa8c4),pantalon:c(0x1c2640),zapatos:c(0x111111),pelo:'pelo_rapado',pc:c(0x16120f),barba:false,cejas:c(0x2a2018),ojos:[1,1,1],charla:true};
 const uni=nino&&rn()<.6,dia=(G.day===undefined?1:G.day)>.3;
 return e.g3asp={cuerpo,piel:pkPiel(),camisa:c(uni&&dia?0xf4f2ec:pk(G3_CAMISA)),pantalon:c(uni&&dia?pk([0x6e1d2a,0x6e1d2a,0xb8922e]):pk(G3_PANT)),zapatos:c(pk(G3_ZAP)),pelo:pelo,pc:c(viejo?pk([0x8a8580,0xcfc9c0]):pk(G3_PELO)),barba:!nino&&rn()<.25,cejas:c(0x2a2018),ojos:[1,1,1],charla:rn()<.4}}
const g3Norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function g3Mapa(e){const it=e.it;if(e.g3m!==undefined)return e.g3m;let r=null;
 if(it&&!it.fused&&!it.recipe&&!it.god&&!(it.parts&&it.parts.some(p=>/wheel/.test(p.role)))){const id=it.id||'',B=typeof BASES!=='undefined'&&BASES[id],txt=g3Norm(id+' '+(it.name||'')+' '+(B&&B.w||'')),h=hstr(id+(e.name||'')+((e.x*7)|0));
  if(G3_CIVILES&&typeof JOBS!=='undefined'&&JOBS[id])r=G3_GENTE[h%G3_GENTE.length];
  else for(const[rx,ms]of G3_MAPA)if(rx.test(txt)){r=ms[h%ms.length];break}}
 if(r&&typeof M3D_IDX!=='undefined'&&!M3D_IDX[r])r=null;return e.g3m=r}
/* ---- dibujo ---- */
function g3Init(){if(G3.bt)return;G3.bt=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,G3.bt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4,64,0,gl.RGBA,gl.FLOAT,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0)}
function g3Dibujar(e,M,nc){if(!G3.ok)return false;let id=g3Mapa(e);if(!id)return false;
 /* nivel de detalle: modelo fino de cerca, ligero de lejos (mismo esqueleto y regiones) */
 if(typeof M3D_IDX!=='undefined'&&M3D_IDX[id+'_l']){const d=Math.hypot(e.x-cam.x,e.z-cam.z);if(d>14||nc)id=id+'_l';}
 let m=g3Get(id);if(!m&&id.endsWith('_l'))m=g3Get(id.slice(0,-2));else if(!m&&M3D_IDX[id+'_l'])m=g3Get(id+'_l');if(!m)return false;g3Init();
 const sk=m.meta.sk;let a=e.g3;if(!a)a=e.g3={b:new Float32Array(64*16),pf:-1,t:Math.random()*3};
 /* Medida 14: LOD de animación. Cerca (<20 m) cada fotograma; 20–40 m cada 2; más lejos cada 4. La sombra reutiliza la pose. */
 if(sk&&a.pf!==G3.frame){const d=Math.hypot(e.x-cam.x,e.z-cam.z),paso=d<20?1:d<40?2:4;if(a.pf<0||G3.frame-a.pf>=paso||G3.frame<a.pf){g3Pose(e,m,a);a.pf=G3.frame}}
 const asp0=m.meta.ropa?g3Aspecto(e,m):null,s=Math.max(e.h||1.8,.2)/m.h*(asp0&&asp0.cuerpo?asp0.cuerpo.alto:1),Mm=G3.M;Mm.set(M);for(let k=0;k<3;k++){Mm[k]*=-s;Mm[4+k]*=s;Mm[8+k]*=-s}Mm[13]-=m.y0*s*(M[5]||1);
 setU(0,0,1,TN[0],TN[1],TN[2],e.flash>0?.75:0);gl.uniformMatrix4fv(U.uM,false,Mm);
 if(sk){gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,G3.bt);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4,m.nj,gl.RGBA,gl.FLOAT,a.b,0);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(U.uSkin,2)}
 gl.uniform1i(G3.uBT,7);gl.uniform1i(G3.uGT,6);gl.bindVertexArray(m.vao);
 const asp=m.meta.ropa?g3Aspecto(e,m):null,fl=e.flash>0?.75:0;
 for(const p of m.meta.prims){let k=null;if(asp&&p.g){if(/^pelo/.test(p.g)){if(p.g!==asp.pelo)continue;k=asp.pc}else if(p.g==='barba'){if(!asp.barba)continue;k=asp.pc}else k=asp[p.g];if(k)setU(0,0,1,TN[0]*k[0],TN[1]*k[1],TN[2]*k[2],fl)}
  if(p.t>=0){gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,m.texs[p.t]);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(G3.uGHas,1)}else gl.uniform1i(G3.uGHas,0);gl.drawElements(gl.TRIANGLES,p.n,m.ibt,p.s*m.ibb)}
 gl.bindVertexArray(null);gl.uniform1i(U.uSkin,0);gl.uniform1i(G3.uGHas,0);return true}
{const f=drawObjs;drawObjs=function(nc){if(!nc)G3.frame++;return f(nc)}}
{const f=dibujarRigUrbano;dibujarRigUrbano=function(e,M,nc){
 const civ=G3_CIVILES&&e.team==='civil'&&!e.animal&&G3_GENTE[0]==='persona_h';
 if(civ){try{if(g3Dibujar(e,M,nc))return true}catch(x){LOGE(x);G3.ok=false}}
 if(f(e,M,nc))return true;
 try{return !civ&&e.netTeam!=='jug'&&g3Dibujar(e,M,nc)}catch(x){LOGE(x);G3.ok=false;return false}
}}
/* ---- vehículos: modelos estáticos (Kenney Car Kit) con el tamaño del vehículo del juego ---- */
const G3_VEH=[[/patrulla|policia/,['police_car']],[/ambulancia/,['ambulance']],[/bombero/,['firetruck']],[/basura/,['garbage_truck']],[/taxi/,['taxi']],[/tractor/,['tractor']],[/excavadora|pala mecanica/,['digger']],
 [/kart|buggy/,['kart_a','kart_b','kart_c','kart_d','kart_e']],[/deportivo|carrera|superauto|formula/,['race_car','sedan_sports','hatchback_sports','race_car_future']],[/camion|trailer|transporte/,['truck','truck_flat','delivery_flat']],[/camioneta|furgon|van\b|reparto/,['van','delivery_van']],
 [/jeep|todoterreno|suv|4x4/,['suv','suv_luxury']],[/ovni|nave|platillo/,['racer_ship','speeder_a','speeder_b','speeder_c']],[/cohete/,['rocket']],[/auto\b|coche|carro|sedan|limusina|automovil/,['sedan','sedan_sports','hatchback_sports','suv']]];
function g3MapaVeh(it){if(it.g3v!==undefined)return it.g3v;let r=null;if(!it.fused&&!it.recipe&&typeof BASES!=='undefined'){const B=BASES[it.id],txt=g3Norm(it.id+' '+(it.name||'')+' '+(B&&B.w||'')),h=hstr(it.id+(it.name||''));
  for(const[rx,ms]of G3_VEH)if(rx.test(txt)){r=ms[h%ms.length];break}}
 if(r&&typeof M3D_IDX!=='undefined'&&!M3D_IDX[r])r=null;return it.g3v=r}
function g3DibujarVeh(it,M){if(!G3.ok||it.kind!=='vehicle')return false;const id=g3MapaVeh(it);if(!id)return false;const m=g3Get(id);if(!m)return false;
 const mw=m.meta.bb[3]-m.meta.bb[0],md=m.meta.bb[5]-m.meta.bb[2],ex=it.ext||{},s=Math.max(ex.w||1,ex.d||1)/Math.max(mw,md,.1),Mm=G3.M;Mm.set(M);
 /* el largo del modelo va en Z o en X: se gira para que coincida con el del vehículo */
 const giro=(md>=mw)===((ex.d||0)>=(ex.w||0));/* el frente de los modelos mira a +Z y el del juego a -Z: se giran 180° (antes iban marcha atrás) */if(giro){for(let k=0;k<3;k++){Mm[k]*=-s;Mm[4+k]*=s;Mm[8+k]*=-s}}else{for(let k=0;k<3;k++){const a=M[k],c=M[8+k];Mm[k]=-c*s;Mm[8+k]=a*s;Mm[4+k]*=s}}
 Mm[13]-=m.y0*s*(M[5]||1);setU(0,0,1,TN[0],TN[1],TN[2],0);gl.uniformMatrix4fv(U.uM,false,Mm);gl.uniform1i(U.uSkin,0);gl.uniform1i(G3.uGT,6);gl.bindVertexArray(m.vao);
 for(const p of m.meta.prims){if(p.t>=0){gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,m.texs[p.t]);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(G3.uGHas,1)}else gl.uniform1i(G3.uGHas,0);gl.drawElements(gl.TRIANGLES,p.n,m.ibt,p.s*m.ibb)}
 gl.bindVertexArray(null);gl.uniform1i(G3.uGHas,0);return true}
{const f=drawItem;drawItem=function(it,M,pr,fl){try{if(it&&it.kind==='vehicle'&&g3DibujarVeh(it,M))return}catch(x){LOGE(x);G3.ok=false}return f(it,M,pr,fl)}}
