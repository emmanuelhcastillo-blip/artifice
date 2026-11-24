/* ===== juego6: árboles, hierba con viento, gente variada, carro y armas de más nivel ===== */

/* ---- árboles con copa de varios lóbulos y tres especies ---- */
treeSc=function(PG,x,z,s,T){const v=hstr(x.toFixed(1)+'|'+z.toFixed(1))%3;
 putGB(PG,scu('tree6_'+v+'_'+T[1],G=>{const rn=mul32(700+v*97),tr=T[0],lf=T[1],lt=T[2];
  if(v===2){/* esbelto, tipo álamo/ciprés */
   tubeG(G,[[0,-.1,0],[.02,1.2,0],[0,3.2,.03]],[.36,.2,.1],tr,7);
   for(let n=0;n<9;n++){const y=1.5+n*.55,r=1.05-Math.abs(n-3.4)*.11;ellG(G,(rn()-.5)*.3,y,(rn()-.5)*.3,r*.75,.62,r*.75,n%3===0?lt:n%2?lf:shade(lf,.8),9,5,.4,n+3)}
   ellG(G,0,6.5,0,.35,.6,.35,lt,8,5,.3,40);return}
  const h=v?4.2:3.4;
  tubeG(G,[[0,-.1,0],[.04,.5,0],[.02,1.4,.02],[0,h-.6,0]],[.62,.4,.28,.2],tr,8);
  for(let k=0;k<3;k++){const a=k*2.1+rn(),dx=Math.cos(a),dz=Math.sin(a);tubeG(G,[[0,1.5+k*.3,0],[dx*.7,2.3+k*.3,dz*.7],[dx*1.5,h-.2+k*.3,dz*1.5]],[.15,.1,.05],tr,6)}
  for(let k=0;k<4;k++){const a=k*1.57+.5;tubeG(G,[[Math.cos(a)*.2,.1,Math.sin(a)*.2],[Math.cos(a)*.8,0,Math.sin(a)*.8]],[.14,.04],tr,5)}
  const N=13;for(let n=0;n<N;n++){const a=n/N*6.283*1.6+rn()*.5,rr=n<2?0:.7+rn()*.95,y=h+(n<2?n*.9+.4:rn()*1.5),top=y>h+1.3;
   ellG(G,Math.cos(a)*rr,y,Math.sin(a)*rr,.85+rn()*.5,.7+rn()*.35,.85+rn()*.5,top?lt:n%3?lf:shade(lf,.78),9,5,.42,v*30+n+7)}
 }),x,.2,z,(v*2.1+x)%6.28,s*1.05)};

/* ---- matas de hierba, flores y césped con viento ---- */
const GRC=[0x4f9a35,0x62ad3d,0x3e8a2e,0x78b648,0x8aa83a];
function grassTuft(i){return scu('tuft'+i,G=>{const rn=mul32(5000+i*31);const n=8+(i%3)*2;
 for(let k=0;k<n;k++){const a=rn()*6.283,r=rn()*.14,lean=.12+rn()*.28,h=.32+rn()*.42,dx=Math.cos(a),dz=Math.sin(a),bx=dx*r,bz=dz*r,c=GRC[(rn()*GRC.length)|0];
  ribG(G,[[bx,0,bz],[bx+dx*lean*.4,h*.55,bz+dz*lean*.4],[bx+dx*lean,h,bz+dz*lean]],[.045,.032,.004],c)}
 if(i%4===0){const fc=[0xf5d23a,0xffffff,0xf06aa8,0xe0412f][(i>>2)%4];for(let k=0;k<3;k++){const a=rn()*6.283,r=.05+rn()*.12;ellG(G,Math.cos(a)*r,.42+rn()*.2,Math.sin(a)*r,.045,.04,.045,fc,6,4)}}})}
function lawn(PG,cx,cz,R,N,ex){const rn=mul32(hstr(cx+','+cz)+77);for(let k=0;k<N;k++){const x=cx+(rn()-.5)*R*2,z=cz+(rn()-.5)*R*2;if(ex&&Math.hypot(x-cx,z-cz)<ex)continue;putGB(PG,grassTuft((rn()*8)|0),x,.24,z,rn()*6.28,.8+rn()*.7)}}
{const f=fuenteSc;fuenteSc=function(PG,x,z,s){f(PG,x,z,s);try{lawn(PG,x,z,13,70,3.4)}catch(e){LOGE(e)}}}
{const f=tree;tree=function(PG,bx,x,z,s){f(PG,bx,x,z,s);try{const rn=mul32(hstr(x.toFixed(1)+z.toFixed(1))+5);for(let k=0;k<7;k++){const a=rn()*6.283,r=1+rn()*2.6;putGB(PG,grassTuft((rn()*8)|0),x+Math.cos(a)*r,.2,z+Math.sin(a)*r,rn()*6.28,.8+rn()*.6)}}catch(e){LOGE(e)}}}

/* ---- gente variada: pieles, pelo, ropa, accesorios ---- */
const SKN=[0xf6d7bd,0xe8bf98,0xd9a577,0xc08a5a,0x9a6a40,0x7a4c2c,0x57341c],HRC=[0x16110d,0x2a1c12,0x4a3020,0x7a5030,0xc8a050,0xa8401c,0x8c8c90,0xe8e0c8],
 PNT=[0x2f4a7a,0x20242c,0xb09a6a,0x4a4e56,0x5a3a26,0x6a7a4a,0x7a2a2a,0x3a3f5a],SHO=[0x1a1a1e,0xf0f0f0,0x6a3a1a,0xc23a2a,0x2a4a8a];
function civOpts(i){const r=mul32(31000+i*977),pk=a=>a[(r()*a.length)|0],fem=i%2===1,skin=pk(SKN),hair=pk(HRC);
 const shirt=hsv2(r(),.3+r()*.45,.4+r()*.5),pants=pk(PNT),h=[],c=[];const o={fem,v2acc:1,skin,shirt,pants,hair,w:fem?.95+r()*.1:.98+r()*.12,thin:fem?.92:1,shoe:pk(SHO),eye:pk([0x2a1a10,0x3a2a1a,0x2a5a7a,0x3a6a3a])};
 const hs=r();
 if(fem){if(hs<.35)h.push(Ell(0,1.63,.075,.088,.15,.05,hair),Ell(-.088,1.65,.01,.018,.1,.055,hair),Ell(.088,1.65,.01,.018,.1,.055,hair));
  else if(hs<.6)h.push(Cap(0,1.76,.09,0,1.54,.13,.024,.012,hair),Ell(0,1.765,.095,.026,.026,.026,pk([0xe0412f,0x2f7de0,0xf5d23a])));
  else if(hs<.8)h.push(Ell(0,1.83,.04,.045,.04,.045,hair));
  else h.push(Ell(0,1.77,.02,.135,.125,.135,hair));
  if(r()<.55)c.push(Ell(0,.74,0,.17*o.w,.17,.12,hsv2(r(),.5,.7)));else if(r()<.5)o.shorts=1;
  if(r()<.3)o.sl=1;}
 else{if(hs<.15)o.bald=1;else if(hs<.25)h.push(Ell(0,1.77,.02,.125,.1,.125,hair));
  if(r()<.32)h.push(Ell(0,1.592,-.07,.062,.048,.04,hair));if(r()<.18)h.push(Ell(0,1.622,-.108,.03,.007,.01,hair));
  if(r()<.28){const hc=hsv2(r(),.6,.7);h.push(Ell(0,1.775,.01,.1,.046,.108,hc),Ell(0,1.752,-.095,.07,.009,.06,shade(hc,.8)))}
  if(r()<.3)o.shorts=1;if(r()<.45)o.sl=1;
  if(r()<.22)c.push(Bx(0,1.2,-.118,.026,.17,.01,0xa82a2a));}
 if(r()<.28)h.push(Ell(-.037,1.678,-.11,.027,.02,.004,0x1a2530),Ell(.037,1.678,-.11,.027,.02,.004,0x1a2530),Cap(-.01,1.682,-.11,.01,1.682,-.11,.003,.003,0x15171b));
 if(r()<.3)c.push(Ell(0,1.2,.125,.13*o.w,.17,.07,hsv2(r(),.5,.5)));
 if(r()<.18)c.push(Ell(0,1.49,0,.09,.03,.082,hsv2(r(),.6,.8)));
 if(r()<.3)c.push(Ell(0,1.22,-.005,.18*o.w,.16,.112,shade(shirt,.7)),Bx(0,1.4,-.075,.08,.03,.03,shade(shirt,.55)));
 o.head=h;o.chest=c;return o}
for(let i=0;i<24;i++){const o=civOpts(i);def('civv'+i,'Vecino','persona','creature','zzv'+i,[o.shirt,o.skin,o.pants],{hp:60,spd:4.4,dmg:5},p=>humanoid(p,o))}
{const f=spawnCiv;spawnCiv=function(id,x,z,o){o=o||{};if(id==='civil')id='civv'+(o.name==='Marta'?3:(rnd()*24|0));const e=f(id,x,z,o);if(!e.job&&!e.animal)e.job='vecino';return e}}

/* ---- carro con carrocería suave, cabina de vidrio, faros y detalles ---- */
BASES.auto.b=p=>{const m=p.m,gl=0x24384a,dk=0x14161a,ch=0xd6dae0,rb=0x2b2e35;
 const bx=[Bx(0,.66,0,1.82,.44,4.1,m),Ell(0,.78,-1.35,.88,.26,.95,m),Ell(0,.82,1.5,.86,.26,.62,m),
  Ell(0,1.22,.3,.8,.4,1.15,gl),Ell(0,1.46,.34,.76,.1,.88,m),Cap(-.74,1.1,-.68,-.7,1.38,-.45,.04,.03,m),Cap(.74,1.1,-.68,.7,1.38,-.45,.04,.03,m),
  Cap(-.74,1.1,1.28,-.7,1.38,1.0,.045,.03,m),Cap(.74,1.1,1.28,.7,1.38,1.0,.045,.03,m),
  Ell(-1.02,1.02,-.5,.1,.06,.07,m),Ell(1.02,1.02,-.5,.1,.06,.07,m),
  Ell(-.64,.82,-2.07,.22,.085,.05,0xfff6c0),Ell(.64,.82,-2.07,.22,.085,.05,0xfff6c0),Bx(0,.66,-2.09,.86,.18,.05,dk),Bx(0,.76,-2.1,1.0,.025,.04,ch),
  Ell(-.66,.84,2.08,.22,.08,.05,0xff2a2a),Ell(.66,.84,2.08,.22,.08,.05,0xff2a2a),Bx(0,.84,2.1,1.1,.04,.03,0x8a1010),
  Cap(-.8,.38,-2.1,.8,.38,-2.1,.1,.1,rb),Cap(-.8,.38,2.1,.8,.38,2.1,.1,.1,rb),Bx(0,.46,2.13,.5,.12,.01,0xeeeeee),Bx(0,.42,-2.14,.5,.12,.01,0xeeeeee),
  Bx(-.92,.72,-.35,.03,.34,.02,dk),Bx(.92,.72,-.35,.03,.34,.02,dk),Bx(-.92,.72,.95,.03,.34,.02,dk),Bx(.92,.72,.95,.03,.34,.02,dk),
  Cap(-.93,.88,.1,-.93,.88,.3,.02,.02,ch),Cap(.93,.88,.1,.93,.88,.3,.02,.02,ch),
  Bx(-.97,.4,0,.08,.1,2.7,rb),Bx(.97,.4,0,.08,.1,2.7,rb),Cap(-.55,.35,2.1,-.55,.3,2.28,.04,.04,0x555a62)];
 const parts=[Pt('body',[0,0,0],bx)];
 for(const x of[-.98,.98])for(const z of[-1.35,1.35])parts.push(wheelPart(x,.42,z,.84,.3));return{parts,seat:[0,1.6,.45]}};
for(const k of Object.keys(eCache))if(k==='auto')delete eCache[k];

/* ---- armas modernas más detalladas ---- */
gunModel=function(p,o){const m=p.m,a=p.a,d=0x1d2128,L=o.len,br=o.bar,bw=o.bw,bh=o.bh,dk=0x111418,y=bh*.25,poly=0x181a1f,rifle=L>.5;
 const bx=[Bx(0,0,-L/2,bw,bh,L,d),Bx(0,bh*.22,-L/2,bw*1.04,bh*.24,L*.58,m),Bx(0,bh*.5,-L*.45,bw*.55,.014,L*.7,dk),
  Cap(0,y,-L+.02,0,y,-L-br,bw*.3,bw*.22,dk),Ell(0,y,-L-br*.92,bw*.38,bw*.38,.02,a),Ell(0,y,-L-br*.6,bw*.33,bw*.33,.012,dk),
  Cap(0,-bh*.3,.03,0,-bh*.3-.25,.13,.052,.043,poly),Ell(0,-bh*.3-.14,.08,.058,.1,.062,poly),
  Cap(0,-bh*.5,-.16,0,-bh*.5-.075,-.08,.012,.012,dk),Cap(0,-bh*.5-.075,-.08,0,-bh*.5-.04,.02,.012,.012,dk),Cap(0,-bh*.45,-.1,0,-bh*.45-.05,-.08,.01,.007,a),
  Bx(bw*.52,bh*.15,-L*.3,.012,.03,.07,dk),Cap(bw*.5,bh*.35,-L*.12,bw*.9,bh*.35,-L*.12,.012,.012,a)];
 if(o.mag)bx.push(Cap(0,-bh*.5,-L*.45,0,-bh*.5-.16,-L*.45+.02,bw*.42,bw*.4,poly),Cap(0,-bh*.5-.16,-L*.45+.02,0,-bh*.5-.3,-L*.45+.09,bw*.4,bw*.38,poly),Bx(0,-bh*.5-.07,-L*.45-bw*.2,bw*.7,.02,.012,a));
 if(o.stock)bx.push(Cap(0,.01,.05,0,-.04,.36,bh*.55,bh*.65,poly),Ell(0,-.05,.4,bw*.5,bh*.8,.04,0x0e0f12));
 if(rifle){bx.push(Cap(0,-bh*.5,-L*.78,0,-bh*.5-.1,-L*.78,.022,.022,poly),Bx(0,y+bw*.3,-L-br*.55,bw*.7,.02,.04,dk));for(let k=0;k<5;k++)bx.push(Bx(0,bh*.5+.006,-L*.2-k*L*.1,bw*.5,.012,.01,0x000000))}
 if(o.scope)bx.push(Cap(0,bh*.5+.085,-L*.66,0,bh*.5+.085,-L*.22,.046,.046,0x0d0d10),Ell(0,bh*.5+.085,-L*.67,.06,.06,.022,0x66c8ff),Ell(0,bh*.5+.085,-L*.21,.052,.052,.02,a),Cap(0,bh*.5,-L*.55,0,bh*.5+.085,-L*.55,.014,.014,0x0d0d10),Cap(0,bh*.5,-L*.35,0,bh*.5+.085,-L*.35,.014,.014,0x0d0d10),Ell(0,bh*.5+.135,-L*.45,.022,.022,.04,a));
 else if(rifle)bx.push(Bx(0,bh*.5+.035,-L*.5,.05,.04,.08,dk),Ell(0,bh*.5+.05,-L*.5-.03,.02,.02,.012,0xff3030),Cap(0,bh*.5,-L+.03,0,bh*.5+.05,-L+.03,.012,.01,0x0d0d10),Cap(0,bh*.5,-.03,0,bh*.5+.04,-.03,.022,.012,0x0d0d10));
 else bx.push(Cap(0,bh*.5,-L+.03,0,bh*.5+.04,-L+.03,.012,.009,0xf0f0f0),Cap(0,bh*.5,-.03,0,bh*.5+.035,-.03,.022,.012,0x0d0d10));
 return{parts:[Pt('body',[0,0,0],bx)],hand:[0,0,0],muzzle:[0,y,-L-br],sculpt:1}};
for(const k of Object.keys(eCache))delete eCache[k];
