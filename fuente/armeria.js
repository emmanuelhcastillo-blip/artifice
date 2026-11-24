/* ===== ARMERÍA · un modelo propio y distinto para cada arma =====
   Ejes: la mano en el origen, el cañón/hoja hacia -Z, arriba +Y. Primitivas suaves del motor (cápsulas, elipsoides, cajas redondeadas).
   Los colores salen de la paleta del objeto (p.m principal, p.a acento), así el color por elemento y la fusión siguen funcionando.
   Se conservan los 7 modelos realistas de armas de fuego (pistola, subfusil, ametralladora, escopeta, francotirador, revólver, rifle). */
const ARM=(()=>{
 const T=(z0,z1,r,c,y=0,x=0,r2)=>Cap(x,y,z0,x,y,z1,r,r2==null?r:r2,c),               // tubo a lo largo de Z
  V=(x0,y0,z0,x1,y1,z1,r,c,r2)=>Cap(x0,y0,z0,x1,y1,z1,r,r2==null?r:r2,c),             // cápsula libre
  Bk=(x,y,z,w,h,d,c)=>Bx(x,y,z,w,h,d,c),E=(x,y,z,rx,ry,rz,c)=>Ell(x,y,z,rx,ry,rz,c);
 const OSC=0x1d2128,MET=0x8c949e,CROMO=0xd5dbe2,MAD=0x7a4a26,CUERO=0x3a2618,ORO=0xd8a83a,COBRE=0xc8743a;
 const anillo=(z,R,t,c,y=0,n=12)=>{const o=[];for(let i=0;i<n;i++){const a=i/n*6.283;o.push(E(Math.cos(a)*R,y+Math.sin(a)*R,z,t,t,t*.8,c))}return o};
 const anilloY=(y,R,t,c,z=0,n=12)=>{const o=[];for(let i=0;i<n;i++){const a=i/n*6.283;o.push(E(Math.cos(a)*R,y,z+Math.sin(a)*R,t,t*.7,t,c))}return o};
 const helice=(z0,z1,R,vueltas,r,c,y=0)=>{const o=[],n=Math.round(vueltas*10);let px=R,py=y,pz=z0;for(let i=1;i<=n;i++){const t=i/n,a=t*vueltas*6.283,x=Math.cos(a)*R,yy=y+Math.sin(a)*R,z=z0+(z1-z0)*t;o.push(V(px,py,pz,x,yy,z,r,c));px=x;py=yy;pz=z}return o};
 const empu=(c,g=OSC,z=.02)=>[V(0,-.02,z,0,-.21,z+.08,.045,c,.04),E(0,-.12,z+.05,.05,.09,.055,c),V(0,-.05,z-.1,0,-.1,z-.04,.01,g),V(0,-.1,z-.04,0,-.05,z+.02,.01,g),V(0,-.05,z-.06,0,-.08,z-.03,.008,g)];
 const culata=(c,z=.06)=>[V(0,0,z,0,-.06,z+.3,.05,c,.065),E(0,-.07,z+.33,.04,.1,.03,shade(c,.7))];
 const R=(bx,mz,my=0,ex)=>Object.assign({parts:[Pt('body',[0,0,0],bx)],hand:[0,0,0],muzzle:[0,my,mz],sculpt:1},ex||{});
 const D={
 /* ---------- cuerpo a cuerpo ---------- */
 espada:p=>R([Bk(0,0,-.62,.012,.075,.98,CROMO),V(0,0,-1.1,0,0,-1.2,.03,CROMO,.002),Bk(0,.0,-.62,.016,.018,.9,0xb8c2cc),
  V(0,-.16,-.06,0,.16,-.06,.03,p.m,.025),E(0,-.17,-.06,.035,.035,.035,p.a),E(0,.17,-.06,.035,.035,.035,p.a),T(-.05,.2,.03,CUERO),...anillo(.04,.032,.01,p.m,0,6),...anillo(.12,.032,.01,p.m,0,6),E(0,0,.24,.045,.045,.045,p.m)],-1.15),
 hacha:p=>R([T(-.95,.25,.032,MAD),E(0,.06,-.86,.03,.14,.13,CROMO),Bk(0,-.04,-.82,.035,.24,.18,MET),E(0,-.16,-.78,.025,.06,.14,CROMO),V(0,.06,-.88,0,.18,-.92,.02,MET),...anillo(.1,.034,.01,p.a,0,6),...anillo(.18,.034,.01,p.a,0,6),E(0,0,.26,.04,.04,.04,p.m)],-.95,0,{hand:[0,0,.05]}),
 martillo:p=>R([T(-.75,.25,.03,MAD),T(-1.0,-.7,.09,MET,0,0),E(0,0,-1.02,.1,.1,.03,CROMO),V(0,0,-.72,0,0,-.62,.07,MET,.05),...anillo(-.85,.095,.018,p.m,0,10),...anillo(.15,.034,.01,p.a,0,6)],-1.0),
 lanza:p=>R([T(-1.3,.6,.022,MAD),V(0,0,-1.3,0,0,-1.62,.05,CROMO,.003),E(0,0,-1.28,.04,.015,.06,MET),...anillo(-1.26,.03,.012,p.m,0,8),E(0,0,-1.2,.03,.03,.03,p.a),T(-.2,.15,.026,CUERO),V(0,0,.6,0,0,.66,.025,MET,.012)],-1.6,0,{hand:[0,0,.1]}),
 tridente:p=>R([T(-1.15,.6,.022,p.a),V(-.14,0,-1.2,.14,0,-1.2,.025,ORO),V(-.14,0,-1.2,-.14,0,-1.5,.018,ORO,.003),V(.14,0,-1.2,.14,0,-1.5,.018,ORO,.003),V(0,0,-1.18,0,0,-1.62,.022,ORO,.003),
  E(0,0,-1.16,.05,.05,.04,p.m),...anillo(-1.1,.03,.01,ORO,0,8),T(-.15,.15,.026,CUERO)],-1.6),
 katana:p=>{const o=[];for(let i=0;i<10;i++){const t=i/10,z=-.12-t*1.0,y=t*t*.07;o.push(Bk(0,y,z-.05,.008,.045-t*.012,.11,CROMO))}o.push(V(0,.07,-1.12,0,.075,-1.2,.012,CROMO,.002));
  o.push(E(0,0,-.08,.075,.075,.012,ORO),T(-.07,.26,.026,0x1b1b22),...helice(-.06,.25,.026,5,.007,p.m),E(0,0,.27,.03,.03,.02,ORO));return R(o,-1.2)},
 daga:p=>R([Bk(0,0,-.2,.01,.05,.3,CROMO),V(0,0,-.35,0,0,-.42,.02,CROMO,.002),V(-.07,0,-.04,.07,0,-.04,.016,p.m),E(-.075,0,-.04,.02,.02,.02,p.a),E(.075,0,-.04,.02,.02,.02,p.a),T(-.03,.12,.022,CUERO),E(0,0,.14,.03,.03,.03,p.m)],-.42),
 cuchillo:p=>R([Bk(0,-.01,-.17,.008,.05,.26,CROMO),V(0,.012,-.3,0,-.02,-.33,.012,CROMO,.002),Bk(0,.015,-.12,.01,.012,.12,0x9aa4ae),T(-.04,.13,.022,OSC),...anillo(.02,.024,.006,MET,0,6),...anillo(.1,.024,.006,MET,0,6)],-.33),
 garrote:p=>{const o=[T(-.75,.2,.035,MAD,0,0,.06),E(0,0,-.8,.08,.08,.12,MAD)];for(let i=0;i<8;i++){const a=i*2.4,z=-.45-i*.05;o.push(V(Math.cos(a)*.06,Math.sin(a)*.06,z,Math.cos(a)*.11,Math.sin(a)*.11,z,.014,MET,.003))}o.push(T(.05,.2,.04,CUERO));return R(o,-.85)},
 pico:p=>R([T(-.9,.25,.028,MAD),V(-.35,0,-.9,.35,.05,-.92,.04,MET,.012),V(.35,.05,-.92,.42,.12,-.92,.012,CROMO,.002),V(-.35,0,-.9,-.42,-.06,-.9,.012,CROMO,.002),E(0,0,-.9,.06,.06,.06,MET),...anillo(.15,.032,.01,p.a,0,6)],-.95),
 pala:p=>R([T(-.7,.3,.025,MAD),E(0,0,-.92,.15,.02,.2,MET),V(0,0,-.72,0,0,-.78,.03,MET,.02),V(-.1,0,.32,.1,0,.32,.022,p.m),V(-.1,0,.32,0,0,.25,.018,p.m),V(.1,0,.32,0,0,.25,.018,p.m)],-1.1),
 motosierra:p=>{const o=[Bk(0,0,.0,.16,.2,.32,p.m),Bk(0,.09,.0,.17,.04,.2,shade(p.m,.75)),V(0,.13,-.1,0,.13,.12,.025,OSC),V(-.09,.04,-.05,-.09,.04,.1,.03,OSC),Bk(0,-.02,-.55,.025,.1,.6,MET),E(0,-.02,-.85,.012,.05,.05,MET)];
  for(let i=0;i<14;i++){const z=-.27-i*.042;o.push(Bk(0,.06,z,.03,.02,.02,0xcfd6dd),Bk(0,-.1,z,.03,.02,.02,0xcfd6dd))}o.push(...empu(OSC,MET,.12));return R(o,-.85)},
 latigo:p=>{const o=[T(-.02,.3,.025,CUERO),E(0,0,.32,.035,.035,.035,p.a)];let x=0,y=0,z=-.02;for(let i=0;i<14;i++){const a=i*.55,r=.12+i*.012,nx=Math.cos(a)*r*.5,ny=-.06-i*.025,nz=-.05-Math.sin(a)*r;o.push(V(x,y,z,nx,ny,nz,.014-i*.0007,p.m));x=nx;y=ny;z=nz}return R(o,-.3)},
 escoba:p=>{const o=[T(-.9,.5,.022,MAD),T(-1.02,-.9,.045,p.a)];for(let i=0;i<16;i++){const a=i/16*6.283;o.push(V(Math.cos(a)*.03,Math.sin(a)*.03,-1.0,Math.cos(a)*.1,Math.sin(a)*.08,-1.42,.012,ORO,.008))}return R(o,-1.4)},
 varita:p=>{const o=[T(-.32,.1,.012,0x2a1a12,0,0,.016),E(0,0,.11,.02,.02,.02,p.a),...helice(-.02,.1,.016,3,.004,ORO)];for(let i=0;i<5;i++){const a=i/5*6.283+1.57;o.push(V(0,0,-.36,Math.cos(a)*.07,Math.sin(a)*.07,-.36,.014,p.m,.003))}o.push(E(0,0,-.36,.03,.03,.012,0xfff3a8));return R(o,-.36)},
 guitarra:p=>R([E(0,0,.05,.2,.08,.18,p.m),E(0,0,-.17,.15,.07,.13,p.m),E(0,.045,-.03,.06,.02,.06,OSC),Bk(0,.04,.08,.12,.01,.03,0x111111),T(-.85,-.2,.028,MAD),Bk(0,0,-.95,.07,.025,.16,MAD),
  ...[-.03,-.01,.01,.03].map(x=>V(x,.035,.1,x,.035,-.86,.002,CROMO)),...[-.02,.02].flatMap(x=>[E(x*2.5,0,-.92,.012,.012,.03,CROMO),E(x*2.5,0,-.98,.012,.012,.03,CROMO)])],-.95,0,{hand:[0,0,-.4]}),
 balon:p=>R([E(0,0,-.18,.13,.13,.13,p.m),...anillo(-.18,.13,.012,p.a,0,18),...anilloY(0,.13,.012,p.a,-.18,18)],-.18),
 regalo:p=>R([Bk(0,0,-.2,.28,.24,.28,p.m),Bk(0,.0,-.2,.29,.25,.06,ORO),Bk(0,0,-.2,.06,.25,.29,ORO),E(-.06,.15,-.2,.07,.04,.03,ORO),E(.06,.15,-.2,.07,.04,.03,ORO),E(0,.14,-.2,.025,.025,.025,shade(ORO,.8))],-.2),
 bola_demolicion:p=>{const o=[T(-.1,.25,.035,CUERO),...anillo(-.12,.04,.012,MET,0,8)];let z=-.15;for(let i=0;i<5;i++){o.push(...anilloY(0,.035,.008,MET,z-.04,8));z-=.07}o.push(E(0,0,-.75,.2,.2,.2,0x2a2d33));
  for(let i=0;i<10;i++){const a=i*2.4,b=i*1.1;o.push(V(Math.cos(a)*Math.sin(b)*.19,Math.cos(b)*.19,-.75+Math.sin(a)*Math.sin(b)*.19,Math.cos(a)*Math.sin(b)*.29,Math.cos(b)*.29,-.75+Math.sin(a)*Math.sin(b)*.29,.03,MET,.004))}return R(o,-.75)},
 sable_luz:p=>R([T(-.02,.28,.032,0x50565f),...anillo(.04,.034,.008,OSC,0,8),...anillo(.18,.034,.008,OSC,0,8),Bk(.03,0,.1,.012,.03,.05,p.m),E(0,0,-.03,.04,.04,.015,CROMO),T(-1.25,-.03,.018,0xf4ffff),T(-1.27,-.03,.034,p.a)],-1.25),
 shuriken:p=>{const o=[E(0,0,-.12,.035,.012,.035,OSC)];for(let i=0;i<4;i++){const a=i/4*6.283;o.push(V(0,0,-.12,Math.cos(a)*.16,0,-.12+Math.sin(a)*.16,.03,CROMO,.002))}o.push(...anilloY(0,.03,.006,p.m,-.12,8));return R(o,-.12)},
 boomerang:p=>R([V(0,0,-.05,-.08,0,-.38,.035,p.m,.025),V(0,0,-.05,.3,0,-.18,.035,p.m,.025),E(0,0,-.05,.05,.02,.05,p.a),V(-.07,.01,-.3,-.08,.01,-.36,.012,p.a),V(.25,.01,-.16,.29,.01,-.18,.012,p.a)],-.2),
 granada:p=>{const o=[E(0,0,-.08,.07,.07,.09,0x3f5a2e)];for(let i=0;i<6;i++)o.push(...anillo(-.15+i*.028,.072,.008,shade(0x3f5a2e,.75),0,10));o.push(T(.0,.04,.03,MET),V(0,.03,.02,0,.08,.05,.008,MET),V(0,.08,.05,0,.05,.12,.01,MET),...anilloY(.05,.025,.004,CROMO,.0,8));return R(o,-.08)},
 /* ---------- arcos y lanzadores ---------- */
 tirachinas:p=>R([T(-.02,.18,.025,MAD),V(0,0,-.02,-.07,.12,-.1,.022,MAD),V(0,0,-.02,.07,.12,-.1,.022,MAD),V(-.07,.12,-.1,.0,.08,.0,.006,p.m),V(.07,.12,-.1,.0,.08,.0,.006,p.m),E(0,.08,.0,.02,.015,.02,CUERO)],-.12,.1),
 arco:p=>{const o=[T(-.06,.08,.03,CUERO)];let a0=[0,0,0];for(const s of[1,-1]){let prev=[0,0,0];for(let i=1;i<=8;i++){const t=i/8,y=s*t*.62,z=-.18*Math.sin(t*2.6)*0+(-.08-.14*t*t),pt=[0,y,z];o.push(V(prev[0],prev[1],prev[2],pt[0],pt[1],pt[2],.022-.012*t,i<3?p.m:MAD));prev=pt}o.push(E(0,s*.62,-.22,.015,.015,.015,p.a))}
  o.push(V(0,.62,-.22,0,-.62,-.22,.003,0xeeeeee),T(-.7,.0,.006,MAD,.0,.02),V(.02,0,-.7,.02,0,-.78,.012,MET,.002),...[1,-1].map(s=>V(.02,0,-.02,.02,s*.03,.04,.004,p.m)));return R(o,-.78)},
 ballesta:p=>R([Bk(0,0,-.25,.06,.07,.6,MAD),V(-.38,0,-.48,0,0,-.52,.022,p.m,.03),V(.38,0,-.48,0,0,-.52,.022,p.m,.03),V(-.38,0,-.48,0,.02,-.08,.003,0xeeeeee),V(.38,0,-.48,0,.02,-.08,.003,0xeeeeee),
  T(-.55,-.05,.008,MET,.045),...empu(MAD,MET,.02),...culata(MAD,.08)],-.55,.045),
 ballesta_serrada:p=>{const o=[Bk(0,0,-.25,.07,.08,.6,OSC),V(-.4,0,-.5,0,0,-.52,.025,p.m,.03),V(.4,0,-.5,0,0,-.52,.025,p.m,.03),V(-.4,0,-.5,0,.02,-.08,.003,0xeeeeee),V(.4,0,-.5,0,.02,-.08,.003,0xeeeeee),E(0,.05,-.62,.14,.008,.14,CROMO)];
  for(let i=0;i<10;i++){const a=i/10*6.283;o.push(V(Math.cos(a)*.13,.05,-.62+Math.sin(a)*.13,Math.cos(a+.3)*.17,.05,-.62+Math.sin(a+.3)*.17,.012,CROMO,.002))}o.push(...empu(OSC,MET),...culata(OSC,.08));return R(o,-.75,.05)},
 bazuca:null,lanzallamas:null,
 mortero:p=>R([T(-.7,.05,.075,0x4a5a3a),E(0,0,-.7,.085,.085,.02,OSC),...anillo(-.15,.08,.014,OSC,0,10),V(0,-.1,-.3,0,-.3,-.15,.02,MET),V(0,-.1,-.3,.15,-.28,-.35,.02,MET),Bk(0,-.08,.1,.3,.03,.3,MET),Bk(0,.1,-.35,.04,.06,.05,p.m),...empu(OSC,MET,-.25)],-.72),
 canon:p=>R([T(-.9,.05,.11,0x2b2f36,0,0,.13),E(0,0,-.92,.13,.13,.04,ORO),...anillo(-.7,.12,.02,ORO,0,12),...anillo(-.2,.135,.02,ORO,0,12),E(0,0,.1,.14,.14,.1,0x2b2f36),E(0,0,.22,.05,.05,.05,ORO),...empu(MAD,ORO,-.05),V(-.15,0,-.3,.15,0,-.3,.02,MAD)],-.92),
 minigun:p=>{const o=[E(0,0,.0,.12,.12,.18,OSC),T(-.25,-.12,.1,MET),E(0,0,-.95,.1,.1,.02,MET),E(0,0,-.55,.1,.1,.02,MET)];for(let i=0;i<6;i++){const a=i/6*6.283;o.push(T(-1.0,-.2,.022,0x2f3540,Math.sin(a)*.065,Math.cos(a)*.065))}
  o.push(Bk(0,-.18,.05,.18,.16,.22,p.m),V(-.14,.12,-.05,-.14,.2,.1,.02,OSC),V(-.14,.2,.1,.14,.2,.1,.02,OSC),V(.14,.2,.1,.14,.12,-.05,.02,OSC),...empu(OSC,MET,.12));return R(o,-1.02)},
 salva_misiles:p=>{const o=[Bk(0,.05,-.2,.26,.24,.6,p.m),Bk(0,.05,-.2,.27,.05,.55,shade(p.m,.7))];for(let i=0;i<6;i++){const x=(i%3-1)*.075,y=.0+(i<3?.06:-.04)+.05;o.push(T(-.52,-.48,.03,OSC,y,x),E(x,y,-.47,.022,.022,.012,0xff4a2a))}
  o.push(Bk(.17,.12,-.15,.06,.06,.12,OSC),E(.17,.12,-.22,.03,.03,.01,0x6af0ff),...empu(OSC,MET,.05),V(0,.18,.05,0,.18,-.3,.02,OSC));return R(o,-.52,.08)},
 mina:p=>{const o=[T(-.5,.0,.06,0x3a4a3a),E(0,0,-.22,.15,.15,.15,0x3a4a3a)];for(let i=0;i<10;i++){const a=i/10*6.283;o.push(V(0,0,-.22,Math.cos(a)*.16,Math.sin(a)*.16,-.22,.03,shade(0x3a4a3a,.8)))}
  o.push(...anillo(-.48,.065,.012,0xffc23a,0,10),...empu(OSC,MET,.05),...culata(0x3a4a3a,.08));return R(o,-.5)},
 /* ---------- energía y ciencia ---------- */
 laser:p=>R([E(0,.0,-.1,.045,.06,.18,0xeef2f6),Bk(0,.04,-.12,.05,.02,.24,p.a),T(-.34,-.24,.022,0xeef2f6),...anillo(-.3,.03,.01,p.a,0,10),E(0,0,-.35,.018,.018,.01,0x8affff),...empu(0xeef2f6,p.a,.02),E(0,.065,-.05,.02,.02,.03,0x8affff)],-.36),
 plasma:p=>R([Bk(0,0,-.3,.12,.14,.6,0x2a3038),E(0,.12,-.28,.07,.05,.18,0x58ff8a),...anillo(-.28,.07,.012,OSC,.12,10),T(-.85,-.6,.05,0x2a3038),...[0,1,2,3,4].map(i=>E(0,0,-.66-i*.04,.065,.065,.008,p.a)),E(0,0,-.86,.03,.03,.01,0x58ff8a),
  ...empu(OSC,MET,.02),...culata(0x2a3038,.06)],-.88),
 railgun:p=>R([Bk(0,0,-.1,.12,.15,.5,0x262a31),Bk(0,.06,-.75,.03,.03,1.0,CROMO),Bk(0,-.06,-.75,.03,.03,1.0,CROMO),...[0,1,2,3,4,5].flatMap(i=>[Bk(0,0,-.35-i*.14,.08,.16,.02,p.a)]),T(-.4,-.0,.035,0x3a8aff,0,.08),
  T(-.4,-.0,.035,0x3a8aff,0,-.08),...empu(OSC,MET,.05),...culata(0x262a31,.15)],-1.25),
 hielo_pistola:p=>{const o=[E(0,0,-.08,.05,.07,.18,0xd8f2ff),E(0,.09,-.05,.04,.04,.1,0x7ad8ff),T(-.36,-.22,.024,0xa8e4ff)];for(let i=0;i<6;i++){const a=i/6*6.283;o.push(V(Math.cos(a)*.03,Math.sin(a)*.03,-.3,Math.cos(a)*.07,Math.sin(a)*.07,-.42,.012,0xe8f8ff,.002))}
  o.push(V(0,.06,-.1,0,.14,-.16,.012,0xe8f8ff,.002),V(.03,.06,-.04,.06,.13,-.02,.01,0xe8f8ff,.002),...empu(0xa8e4ff,0x6aaacc,.04));return R(o,-.4)},
 pistola_portales:p=>R([E(0,0,-.1,.06,.06,.2,0xeef0f2),E(0,0,-.1,.065,.03,.12,OSC),T(-.32,-.28,.04,OSC),V(0,.03,-.3,0,.08,-.42,.014,0xff9a2a,.006),V(0,-.03,-.3,0,-.08,-.42,.014,0x3aa8ff,.006),V(.03,0,-.3,.08,0,-.42,.012,OSC,.004),
  E(0,0,-.34,.025,.025,.025,0xffffff),E(0,.06,.0,.03,.03,.06,0xff9a2a),...empu(0xeef0f2,OSC,.05)],-.4),
 lanza_singularidad:p=>R([Bk(0,0,-.1,.14,.16,.4,0x1a1a24),E(0,0,-.55,.16,.16,.16,0x0a0a10),...anillo(-.55,.2,.02,0x9a5aff,0,16),...anilloY(0,.2,.015,0xc89aff,-.55,16),T(-.4,-.25,.06,0x2a2a38),T(-.8,-.7,.04,0x2a2a38),E(0,0,-.82,.03,.03,.01,0xc89aff),...empu(OSC,MET,.05),...culata(0x1a1a24,.1)],-.82),
 teletransportador:p=>R([E(0,0,-.1,.05,.06,.16,0x5a2a8a),V(0,.03,-.22,0,.03,-.42,.012,CROMO),V(0,-.03,-.22,0,-.03,-.42,.012,CROMO),V(0,.03,-.42,0,.06,-.46,.012,CROMO,.004),V(0,-.03,-.42,0,-.06,-.46,.012,CROMO,.004),
  E(0,0,-.32,.02,.02,.02,0xe0a8ff),...anillo(-.2,.06,.01,0xe0a8ff,0,10),...empu(0x5a2a8a,CROMO,.04)],-.45),
 reductor:p=>R([T(-.25,.05,.035,0x4a5560),V(0,0,-.25,0,0,-.38,.035,0xd8dee6,.14),E(0,0,-.38,.14,.14,.01,0x6affc8),V(0,0,-.3,0,0,-.5,.006,CROMO,.004),E(0,0,-.5,.014,.014,.014,0xff4a8a),...anillo(-.1,.04,.01,p.a,0,8),...empu(0x4a5560,MET,.05)],-.5),
 antigravedad:p=>{const o=[T(-.6,.0,.05,0x2a3040)];for(let i=0;i<4;i++)o.push(...anillo(-.15-i*.13,.09+i*.012,.014,i%2?0x7af0ff:p.a,0,14));o.push(E(0,0,-.62,.045,.045,.02,0x7af0ff),E(0,.08,-.05,.04,.03,.08,0x7af0ff),...empu(0x2a3040,MET,.05),...culata(0x2a3040,.06));return R(o,-.62)},
 desintegrador:p=>{const o=[E(0,0,-.1,.06,.07,.2,0x3a1a1a),T(-.75,-.25,.012,0xff5a3a),V(0,0,-.75,0,0,-.82,.012,0xffd0a0,.002)];for(let i=0;i<3;i++){const a=i/3*6.283;o.push(V(Math.cos(a)*.02,Math.sin(a)*.02,-.3,Math.cos(a)*.08,Math.sin(a)*.08,-.45,.01,0x5a2a2a,.004),V(Math.cos(a)*.08,Math.sin(a)*.08,-.45,Math.cos(a)*.02,Math.sin(a)*.02,-.65,.008,0x5a2a2a,.003))}
  o.push(...anillo(-.25,.04,.01,0xff5a3a,0,8),...empu(0x3a1a1a,MET,.04));return R(o,-.82)},
 tesla:p=>R([Bk(0,0,-.05,.1,.12,.35,0x3a3f48),T(-.62,-.2,.03,COBRE),...helice(-.6,-.22,.055,7,.009,COBRE),E(0,0,-.7,.075,.075,.075,CROMO),...anillo(-.7,.09,.012,0xffe94a,0,12),E(0,.1,0,.05,.04,.1,0xffe94a),...empu(OSC,MET,.08)],-.72),
 constructor:p=>R([Bk(0,0,-.1,.12,.14,.36,0xf2c23a),Bk(0,.0,-.1,.125,.04,.36,OSC),Bk(0,.13,-.08,.1,.12,.12,0x6aa8ff),Bk(0,.13,-.08,.08,.1,.1,0x8ac8ff),T(-.42,-.28,.035,MET),Bk(0,0,-.43,.09,.09,.02,OSC),
  Bk(-.07,0,-.2,.015,.08,.18,OSC),...empu(OSC,0xf2c23a,.05)],-.44),
 pistola_slime:p=>R([E(0,0,-.08,.06,.07,.18,0x2a4a2a),E(0,.12,-.05,.07,.07,.09,0x7aff5a),...anilloY(.12,.07,.01,0x2a4a2a,-.05,10),T(-.36,-.22,.03,0x2a4a2a,0,0,.05),E(0,0,-.37,.06,.06,.015,0x7aff5a),E(.02,-.04,-.38,.02,.03,.02,0x7aff5a),...empu(0x2a4a2a,MET,.04)],-.38),
 taser:p=>R([Bk(0,0,-.08,.06,.09,.24,0xf5d23a),Bk(0,.0,-.08,.065,.03,.25,OSC),Bk(0,0,-.22,.07,.08,.04,OSC),V(-.02,.02,-.24,-.02,.02,-.3,.006,CROMO,.003),V(.02,.02,-.24,.02,.02,-.3,.006,CROMO,.003),
  V(-.02,.02,-.3,.02,.02,-.3,.003,0x8affff),...empu(OSC,0xf5d23a,.03)],-.3),
 canon_agujero:p=>R([T(-.7,.05,.1,0x101018,0,0,.13),E(0,0,-.72,.12,.12,.12,0x050508),...anillo(-.72,.15,.015,0xa86aff,0,16),...anillo(-.5,.12,.018,0x3a2a5a,0,12),...anillo(-.3,.13,.018,0x3a2a5a,0,12),
  E(0,.15,-.1,.05,.04,.12,0xa86aff),...empu(OSC,MET,.12),...culata(0x101018,.15)],-.85),
 onda:p=>R([T(-.4,.0,.04,0x2a3a4a),V(0,0,-.4,0,0,-.6,.04,0x9ab0c8,.16),...anillo(-.62,.15,.012,p.a,0,16),...anillo(-.52,.11,.012,p.a,0,14),...anillo(-.44,.07,.012,p.a,0,12),...empu(0x2a3a4a,MET,.05),...culata(0x2a3a4a,.06)],-.62),
 gravedad:p=>{const o=[E(0,0,-.1,.07,.08,.22,0x3a3f4a),E(0,0,-.38,.05,.05,.05,0x7a5aff)];for(let i=0;i<3;i++){const a=i/3*6.283+.5;o.push(V(Math.cos(a)*.04,Math.sin(a)*.04,-.28,Math.cos(a)*.12,Math.sin(a)*.12,-.42,.016,MET,.01),V(Math.cos(a)*.12,Math.sin(a)*.12,-.42,Math.cos(a)*.06,Math.sin(a)*.06,-.5,.012,MET,.004))}
  o.push(...anillo(-.25,.075,.012,0x7a5aff,0,10),...empu(0x3a3f4a,MET,.05));return R(o,-.5)},
 escupe_acido:p=>R([E(0,0,-.1,.08,.08,.2,0x5a6a2a),E(0,.1,-.05,.07,.06,.07,0xb8ff3a),E(.06,.08,-.15,.04,.04,.04,0xb8ff3a),E(-.05,.09,.04,.035,.035,.035,0xb8ff3a),V(0,0,-.28,0,-.02,-.45,.045,0x5a6a2a,.02),
  E(0,-.03,-.46,.03,.03,.03,0xb8ff3a),...[0,1,2].map(i=>V(0,.07,-.2+i*.07,0,.11,-.22+i*.07,.01,0x3a4a1a,.003)),...empu(0x3a4a1a,MET,.05)],-.47),
 rifle_vampirico:p=>R([Bk(0,0,-.35,.08,.1,.75,0x2a0a12),Bk(0,.06,-.35,.085,.02,.7,ORO),T(-1.0,-.7,.022,0x1a0a0e),Bk(0,-.05,-1.05,.012,.05,.3,CROMO),V(0,-.03,-1.18,0,-.06,-1.24,.012,CROMO,.002),
  E(0,.1,-.3,.03,.03,.08,0xd01a2a),...anillo(-.3,.032,.006,ORO,.1,8),...empu(0x2a0a12,ORO,.05),...culata(0x2a0a12,.06)],-1.0),
 baliza_orbital:p=>R([Bk(0,0,-.15,.09,.12,.38,0x2a3040),E(0,.14,-.05,.09,.01,.09,CROMO),V(0,.08,-.05,0,.14,-.05,.012,MET),V(0,.14,-.05,0,.3,.02,.006,MET),E(0,.3,.02,.012,.012,.012,0xff3a3a),T(-.5,-.33,.018,OSC),
  E(0,0,-.5,.02,.02,.01,0xff3a3a),Bk(0,.05,.05,.07,.06,.06,0x6af0ff),...empu(OSC,MET,.08)],-.5),
 };
 return D})();
for(const id in ARM){const f=ARM[id];if(!f||!BASES[id])continue;const B=BASES[id];B.b=p=>f(p)}
for(const k of Object.keys(eCache))delete eCache[k];
/* armas con más detalle: celdas de ~1,3 cm y menos suavizado (antes 3 cm: anillos, bobinas y filos se derretían) */
{const em=ensureMeshes;ensureMeshes=function(it){if(it&&it.kind==='weapon'&&!it.meshes){const m0=MQ,k0=KO;MQ=Math.max(MQ,2.4);KO=.0045;try{return em(it)}finally{MQ=m0;KO=k0}}return em(it)}}
