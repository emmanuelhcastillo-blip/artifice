/* ===== juego8: armas modernas con detalle real (riel, mira, cargador curvo, culata, silenciador) ===== */
{const GM=0x2c2f36,PL=0x17191d,DK=0x0b0c0f,WD=0x6b4326,OL=0x4a5236,CH=0xb9bdc4;
const slots=(a,n,x0,z0,dz,w,h,c)=>{for(let k=0;k<n;k++)a.push(Bx(x0,h,z0-k*dz,w,.008,dz*.45,c))};
const mag=(a,x,y,z,len,c,curve,r)=>{const m=[[x,y,z],[x,y-len*.5,z-curve*.3],[x,y-len,z-curve]];a.push(Cap(m[0][0],m[0][1],m[0][2],m[1][0],m[1][1],m[1][2],r,r*.96,c),Cap(m[1][0],m[1][1],m[1][2],m[2][0],m[2][1],m[2][2],r*.96,r*.92,c),Bx(x,m[2][1]-.006,m[2][2],r*2.2,.014,r*2.4,shade(c,.7)))};
const optic=(a,y,z,kind)=>{if(kind==='scope'){a.push(Cap(0,y+.06,z,0,y+.06,z-.28,.034,.034,DK),Ell(0,y+.06,z-.29,.052,.052,.025,DK),Ell(0,y+.06,z-.315,.044,.044,.004,0x66c8ff),Ell(0,y+.06,z+.012,.04,.04,.025,DK),Ell(0,y+.06,z+.034,.03,.03,.004,0x66c8ff),
   Cap(0,y+.01,z-.06,0,y+.05,z-.06,.014,.014,DK),Cap(0,y+.01,z-.22,0,y+.05,z-.22,.014,.014,DK),Cap(0,y+.1,z-.12,0,y+.115,z-.12,.012,.012,CH),Cap(.04,y+.06,z-.12,.065,y+.06,z-.12,.012,.012,CH))}
  else{a.push(Bx(0,y+.022,z,.036,.02,.1,DK),Bx(-.021,y+.06,z,.008,.07,.08,DK),Bx(.021,y+.06,z,.008,.07,.08,DK),Bx(0,y+.098,z,.05,.012,.09,DK),Ell(0,y+.06,z-.045,.021,.032,.004,0x77ccff),Ell(0,y+.06,z-.03,.003,.003,.004,0xff3030))}};
const pistol=(L,bw,bh,p,o)=>{const a=[],sl=o.pal?shade(p.m,.85):GM,fr=o.pal?shade(p.m,.6):PL,y=bh*.15;
 a.push(Bx(0,y,-L*.5,bw*.92,bh*.55,L,sl),Bx(0,y-bh*.38,-L*.46,bw*.95,bh*.3,L*.84,fr),
  Cap(0,y-bh*.25,-L*.12,0,y-bh*.25-.17,L*.12,.027,.024,fr),Bx(0,y-bh*.25-.17,L*.12,.056,.015,.05,shade(fr,.7)),
  Cap(0,y-bh*.38,-L*.5,0,y-bh*.38-.038,-L*.62,.006,.006,DK),Cap(0,y-bh*.38,-L*.64,0,y-bh*.38-.03,-L*.55,.005,.005,DK),Bx(0,y-bh*.6,-L*.62,.012,.03,.006,fr),Bx(0,y-bh*.42,-L*.3,.012,.036,.008,DK),
  Cap(0,y,-L*.99,0,y,-L-.02,.012,.012,DK),Bx(0,y+bh*.32,-L*.95,.012,.02,.012,CH),Bx(0,y+bh*.31,-L*.08,.03,.02,.014,DK),Ell(0,y+bh*.32,-L*.06,.003,.003,.004,0xffffff));
 for(let k=0;k<6;k++)a.push(Bx(bw*.47,y+.005,-L*.08-k*.012,.006,bh*.45,.005,DK),Bx(-bw*.47,y+.005,-L*.08-k*.012,.006,bh*.45,.005,DK));
 a.push(Bx(bw*.47,y+bh*.05,-L*.55,.006,.012,.1,DK),Ell(0,y-bh*.05,-L*.84,.014,.016,.004,0xe8e8e8));return a};
const longgun=(T,bw,bh,p,o,kind)=>{const a=[],gm=o.pal?shade(p.m,.8):(kind==='sniper'?OL:GM),pl=o.pal?shade(p.m,.55):PL,ac=o.pal?p.a:CH,fur=kind==='sniper'?OL:pl;
 const ry=bh*.5;
 a.push(Bx(0,0,-.17*T,bw,bh,.3*T,gm),Bx(0,ry+.004,-.2*T,bw*.6,.016,.44*T,gm));
 for(let k=0;k<9;k++)a.push(Bx(0,ry+.014,-.04*T-k*.04*T,bw*.62,.009,.012,DK));
 /* guardamanos */
 const hg=kind==='sniper'?.22:.3;a.push(Bx(0,.0,-(.32+hg/2)*T,bw*1.18,bh*1.02,hg*T,fur));
 for(let k=0;k<5;k++)a.push(Bx(bw*.6,0,-(.36+k*.05)*T,.005,bh*.4,.02,DK),Bx(-bw*.6,0,-(.36+k*.05)*T,.005,bh*.4,.02,DK));
 a.push(Cap(0,.012,-.62*T,0,.012,-.94*T,.013,.011,gm),Bx(0,.02,-.68*T,.03,.05,.04,gm),Cap(0,.04,-.34*T,0,.04,-.68*T,.007,.007,gm));
 /* freno de boca */
 a.push(Cap(0,.012,-.94*T,0,.012,-T,.021,.021,DK),Cap(0,.012,-.955*T,0,.012,-.975*T,.025,.025,gm),Cap(0,.012,-.985*T,0,.012,-T,.025,.025,gm));
 /* miras */
 a.push(Bx(0,ry+.045,-.88*T,.014,.07,.016,gm),Cap(0,ry+.075,-.88*T,0,ry+.085,-.88*T,.004,.004,DK));
 a.push(Bx(0,ry+.025,-.05*T,.034,.03,.03,gm));
 /* ventana de eyección, palanca, selector */
 a.push(Bx(bw*.51,.012,-.18*T,.008,.022,.075*T,DK),Cap(bw*.5,.012,-.28*T,bw*.5+.03,.012,-.285*T,.007,.006,CH),Cap(-bw*.5,-.01,-.08*T,-bw*.5-.02,.004,-.085*T,.004,.004,CH));
 /* empuñadura, guardamonte, gatillo */
 a.push(Cap(0,-bh*.5,-.09*T,0,-bh*.5-.15,-.02*T,.026,.021,pl),Cap(0,-bh*.5,-.15*T,0,-bh*.5-.034,-.165*T,.006,.006,DK),Cap(0,-bh*.5-.034,-.165*T,0,-bh*.5-.034,-.2*T,.006,.006,DK),Cap(0,-bh*.5,-.2*T,0,-bh*.5-.034,-.2*T,.006,.006,DK),Bx(0,-bh*.5-.02,-.168*T,.01,.034,.008,DK));
 /* cargador */
 if(o.mag!==0)mag(a,0,-bh*.5,-.24*T,kind==='sniper'?.1:.2,pl,kind==='sniper'?0:.05,.034);
 /* culata */
 if(o.stock!==0){const sy=kind==='sniper'?.02:0;a.push(Cap(0,0,-.03*T,0,sy-.005,.1*T,bh*.3,bh*.32,gm),Cap(0,sy,.08*T,0,sy-.025,.2*T,bh*.32,bh*.42,fur),Bx(0,sy-.03,.205*T,bw*.9,bh*1.35,.022,0x23252a),Bx(0,sy+bh*.5,.12*T,bw*.8,.03,.12*T,shade(fur,1.1)));
  if(kind!=='sniper')a.push(Cap(0,-.02,.0,0,-.02,.04*T,bh*.5,bh*.55,gm))}
 /* ópticas */
 if(kind==='sniper'||o.scope)optic(a,ry,-.24*T,'scope');else optic(a,ry,-.2*T,'dot');
 if(kind==='sniper'){a.push(Cap(0,-.02,-.55*T,.07,-.12,-.52*T,.008,.007,gm),Cap(0,-.02,-.55*T,-.07,-.12,-.52*T,.008,.007,gm),Cap(bw*.5,.015,-.15*T,bw*.5+.05,.025,-.13*T,.008,.008,CH),Ell(bw*.5+.055,.025,-.13*T,.016,.016,.016,CH))}
 else a.push(Cap(0,-bh*.5-.01,-.44*T,0,-bh*.5-.1,-.455*T,.016,.014,pl));
 return a};
const shotgun=(L,br,bw,bh,p,o)=>{const T=L+br,a=[],gm=GM,wd=o.pal?shade(p.m,1):WD;
 a.push(Bx(0,0,-.2*T,bw,bh,.3*T,gm),Cap(0,.02,-.34*T,0,.02,-T,.019,.017,gm),Cap(0,-.025,-.34*T,0,-.025,-.82*T,.017,.017,gm),Cap(0,-.025,-.82*T,0,-.025,-.84*T,.021,.021,DK),
  Cap(0,.02,-.98*T,0,.02,-T,.022,.022,DK),Ell(0,.043,-.97*T,.007,.007,.007,CH),
  Bx(0,-.02,-.56*T,bw*1.2,bh*.8,.24*T,wd),Bx(0,.0,-.12*T,bw*1.02,bh*.2,.08*T,DK),
  Cap(0,-bh*.5,-.12*T,0,-bh*.5-.14,-.02*T,.024,.02,wd),Cap(0,-bh*.5,-.23*T,0,-bh*.5-.034,-.25*T,.006,.006,DK),
  Cap(0,.0,-.03*T,0,.01,.1*T,bh*.33,bh*.35,wd),Cap(0,.01,.08*T,0,-.04,.24*T,bh*.35,bh*.5,wd),Bx(0,-.045,.25*T,bw*.9,bh*1.5,.022,0x1f1f22),Bx(bw*.52,.01,-.2*T,.008,.025,.07*T,DK));
 for(let k=0;k<6;k++)a.push(Bx(0,-.02-bh*.4,-.46*T-k*.025*T,bw*1.24,.006,.008,shade(wd,.6)));
 a.push(Cap(0,.03,-.97*T,0,.03,-T,.006,.005,CH));return a};
const smg=(L,br,bw,bh,p,o)=>{const T=L+br,a=[],gm=GM;
 a.push(Bx(0,0,-.3*T,bw,bh,.55*T,gm),Bx(0,bh*.5+.004,-.3*T,bw*.6,.014,.5*T,gm),Cap(0,.01,-.58*T,0,.01,-T,.016,.014,gm),Cap(0,.01,-.78*T,0,.01,-T,.026,.026,DK),Cap(0,.01,-.78*T,0,.01,-.79*T,.03,.03,gm),
  Bx(0,.0,-.7*T,bw*1.15,bh*.9,.2*T,PL),Cap(0,-bh*.5,-.4*T,0,-bh*.5-.13,-.35*T,.025,.021,PL),Cap(0,-bh*.5,-.62*T,0,-bh*.5-.07,-.63*T,.014,.012,PL),
  Bx(bw*.5,.01,-.3*T,.008,.02,.1*T,DK),Bx(0,bh*.5+.03,-.1*T,.03,.03,.03,gm),Bx(0,bh*.5+.04,-.9*T,.012,.045,.014,gm),
  Cap(0,-bh*.5,-.2*T,0,-bh*.5-.034,-.22*T,.006,.006,DK));
 mag(a,0,-bh*.5,-.5*T,.24,PL,.02,.026);
 a.push(Cap(0,.0,.0,0,.01,.1*T,.007,.007,CH),Cap(0,.01,.1*T,0,-.05,.28*T,.007,.007,CH),Bx(0,-.02,.28*T,bw*.9,bh*1.1,.018,0x23252a));
 optic(a,bh*.5,-.3*T,'dot');return a};
const gm0=gunModel;
gunModel=function(p,o){const L=o.len,br=o.bar,bw=o.bw,bh=o.bh,id=o.id,T=L+br;let a=null;const pal=!(id==='pistola'||id==='subfusil'||id==='ametralladora'||id==='escopeta'||id==='francotirador');o={...o,pal};
 if(id==='pistola'||(pal&&L<.45&&!o.mag))a=pistol(L,bw*.95,bh*1.0,p,o);
 else if(id==='subfusil'||(pal&&L<.5))a=smg(L,br,bw*.8,bh*.85,p,o);
 else if(id==='escopeta')a=shotgun(L,br,bw*.85,bh*.9,p,o);
 else if(id==='francotirador')a=longgun(T,bw*.8,bh*.9,p,o,'sniper');
 else if(id==='ametralladora'||o.mag||o.stock||L>=.5)a=longgun(T,bw*.8,bh*.9,p,o,'rifle');
 else return gm0(p,o);
 a.gun=true;const y=bh*.15;return{parts:[Pt('body',[0,0,0],a)],hand:[0,0,0],muzzle:[0,pal?y:y,-T],sculpt:1}};
{const sb=sdfBake;sdfBake=function(boxes,pv,role,lod,org,raw,cso){if(boxes&&boxes.gun&&!lod){KO=.0035;LIMO=2.2e7;try{return sb(boxes,pv,role,lod,org,raw,cso||.0095)}finally{KO=null;LIMO=0}}return sb(boxes,pv,role,lod,org,raw,cso)}}
for(const k of Object.keys(eCache))delete eCache[k]}

/* ---- vehículos terrestres con carrocería, cristales, faros y detalles ---- */
{const sb2=sdfBake;sdfBake=function(boxes,pv,role,lod,org,raw,cso){if(boxes&&boxes.car&&!lod){KO=.03;LIMO=1.4e7;try{return sb2(boxes,pv,role,lod,org,raw,cso||.06)}finally{KO=null;LIMO=0}}return sb2(boxes,pv,role,lod,org,raw,cso)}}
ground=function(p,o){const L=o.L,W=o.W,H=o.H,lg=o.lg||.34,wd=o.dia||.8,m=p.m,dk=0x101216,chr=0xd6dae0,gl=o.glass||0x22384a,ch=o.cab===0?0:(o.ch||H*.95),cl=o.cl||L*.5,cz=o.cz===undefined?L*.1:o.cz,belt=lg+H*.74,wz=o.wz||[-L*.33,L*.33];
 const bx=[Bx(0,lg+H*.37,0,W,H*.74,L,m),Bx(0,lg+.03,0,W*.9,.1,L*.94,dk)];
 const fz0=-L/2,fz1=cz-cl/2,rz0=cz+cl/2,rz1=L/2;
 if(o.cab!==0){bx.push(Bx(0,belt+.02,(fz0+fz1)/2,W*.96,H*.1,Math.max(.3,fz1-fz0),m),Bx(0,belt+.01,(rz0+rz1)/2,W*.96,H*.1,Math.max(.3,rz1-rz0),m),
  Bx(0,belt+ch*.42,cz,W*.88,ch*.86,cl,gl),Bx(0,belt+ch*.86,cz,W*.8,ch*.28,cl*.86,gl),Bx(0,belt+ch+.015,cz,W*.82,.07,cl*.82,o.roof||m));
  for(const s of[-1,1]){bx.push(Cap(s*W*.42,belt,fz1,s*W*.38,belt+ch,cz-cl*.38,.035,.03,m),Cap(s*W*.42,belt,rz0,s*W*.38,belt+ch,cz+cl*.4,.045,.04,m),Bx(s*W*.435,belt+ch*.45,cz+cl*.04,.05,ch*.9,.07,dk),
   Ell(s*(W/2+.1),belt+ch*.12,fz1+.25,.09,.06,.07,m),
   Bx(s*(W/2+.005),belt-H*.12,cz-cl*.2,.014,H*.55,.022,dk),Bx(s*(W/2+.005),belt-H*.12,cz+cl*.06,.014,H*.55,.022,dk),Bx(s*(W/2+.005),belt-H*.12,cz+cl*.42,.014,H*.55,.022,dk),
   Cap(s*(W/2+.012),belt-H*.04,cz-cl*.1,s*(W/2+.012),belt-H*.04,cz+.02,.014,.014,chr),Cap(s*(W/2+.012),belt-H*.04,cz+cl*.18,s*(W/2+.012),belt-H*.04,cz+cl*.3,.014,.014,chr))}}
 const hl=belt-H*.07;
 for(const s of[-1,1]){bx.push(Ell(s*W*.33,hl,fz0-.01,W*.13,H*.1,.05,0xfff3c8),Ell(s*W*.33,hl,fz0-.035,W*.07,H*.06,.02,0xffffff),Ell(s*W*.33,hl,rz1+.01,W*.13,H*.09,.05,0xff2a2a),
  Ell(s*(W/2),lg+wd*.5,wz[0],.07,wd*.15,wd*.56,shade(m,.9)),Ell(s*(W/2),lg+wd*.5,wz[wz.length-1],.07,wd*.15,wd*.56,shade(m,.9)),Bx(s*(W/2+.012),lg+H*.12,0,.02,.06,L*.55,dk),
  Cap(s*W*.3,lg+H*.12,rz1+.07,s*W*.3,lg+H*.12,rz1+.2,.025,.022,0x555a62))}
 bx.push(Cap(-W*.46,lg+H*.2,fz0-.05,W*.46,lg+H*.2,fz0-.05,H*.13,H*.13,0x2b2e35),Cap(-W*.46,lg+H*.2,rz1+.05,W*.46,lg+H*.2,rz1+.05,H*.13,H*.13,0x2b2e35),
  Bx(0,belt-H*.2,fz0-.015,W*.5,H*.2,.05,dk),Bx(0,belt-H*.1,fz0-.02,W*.54,.022,.03,chr),Bx(0,belt-H*.3,fz0-.05,W*.3,.035,.03,0xdddddd),Bx(0,lg+H*.3,rz1+.07,.46,.11,.012,0xf2f2f2),Bx(0,belt-H*.1,rz1+.02,W*.7,.04,.03,0x8a1010));
 if(o.front)bx.push(Bx(0,lg+H*.5,fz0-.03,W,H*.5,.08,0x1b1f27));
 if(o.stripe)bx.push(Bx(0,lg+H*.4,0,W+.02,H*.14,L*.98,o.stripe));
 if(o.bed)bx.push(Bx(0,lg+H*.74+.04,L*.28,W*.96,.05,L*.38,o.bed),Bx(-W*.47,belt+.14,L*.28,.07,.3,L*.4,m),Bx(W*.47,belt+.14,L*.28,.07,.3,L*.4,m),Bx(0,belt+.14,L*.28+L*.2,W*.96,.3,.07,m),Bx(0,belt+.14,rz0+.02,W*.96,.3,.07,m));
 if(o.box)bx.push(Bx(0,lg+H+o.box[1]/2,L*.2,W*.98,o.box[1],L*o.box[0],o.boxc||0xffffff));
 if(o.light)bx.push(Bx(0,belt+ch+.12,cz,.7,.14,.3,o.light),Bx(0,belt+ch+.12,cz,.5,.1,.31,0xe0412f));
 if(o.arm)bx.push(Bx(0,belt+ch+.9,-L*.2,.3,.3,L*.6,o.arm),Bx(0,belt+ch+.5,-L*.6,.5,.5,.7,0xcfd6de));
 if(o.ladder)bx.push(Bx(0,belt+ch+.4,L*.15,.5,.1,L*.55,0xcfd6de));
 bx.car=true;
 const parts=[Pt('body',[0,0,0],bx)];wz.forEach(z=>{[-1,1].forEach(s=>parts.push(wheelPart(s*(W/2+.02),wd/2,z,wd,o.th||.3)))});
 return{parts,seat:[0,belt+ch*.5+.1,cz]}};
BASES.auto.b=p=>ground(p,{L:4.2,W:1.85,H:.62,cl:2.1,cz:.35,dia:.84,lg:.34});
for(const k of Object.keys(eCache))delete eCache[k];
