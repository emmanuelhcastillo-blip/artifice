/* ===== modelado orgánico: cuerpos esculpidos con elipsoides y cápsulas cónicas (sin cajas) ===== */
function quadruped(p,o){return quad2(p,o)}
function humArms(parts,o,mk){const w=o.w||1,f=o.fwd;for(const sg of[1,-1]){const X=sg*.4*w;parts.push(Pt(sg>0?'armR':'armL',[X,1.36,0],mk(sg,X,f)))}}
function humMech(p,o){const w=o.w||1,m=p.m,a=p.a,d=p.d||shade(m,.6),ey=o.eye||0xff3030,f=o.fwd,dk=shade(m,.45),ac=0xffdd55;
 const body=[Bx(0,1.12,0,.66*w,.62,.4,m),Bx(0,1.2,-.2,.46*w,.36,.06,a),Bx(0,.83,0,.5*w,.2,.32,d),Bx(0,.7,0,.56*w,.12,.34,dk),Cap(0,1.44,0,0,1.55,0,.1,.09,dk),...(o.chest||[])];
 for(const sg of[1,-1])body.push(Cap(sg*.18,1.5,.18,sg*.22,1.95,.2,.03,.02,dk));
 const head=[Bx(0,1.7,0,.46,.4,.42,m),Bx(0,1.72,-.22,.36,.12,.05,0x14171c),Bx(0,1.5,-.12,.34,.06,.18,dk),...(o.head||[])];
 const parts=[Pt('body',[0,0,0],body),Pt('head',[0,1.4,0],head),Pt('eyeL',[-.11,1.71,-.24],[Ell(-.11,1.72,-.25,.07,.035,.02,ey)]),Pt('eyeR',[.11,1.71,-.24],[Ell(.11,1.72,-.25,.07,.035,.02,ey)]),
  Pt('browL',[-.11,1.805,-.24],[Cap(-.17,1.8,-.22,-.05,1.8,-.22,.01,.01,dk)]),Pt('browR',[.11,1.805,-.24],[Cap(.17,1.8,-.22,.05,1.8,-.22,.01,.01,dk)]),Pt('mouth',[0,1.56,-.24],[Bx(0,1.56,-.22,.2,.03,.02,0x14171c)])];
 humArms(parts,o,(sg,X,fw)=>{const k=[Ell(sg*.38*w,1.3,0,.15,.13,.13,a)];if(fw)k.push(Cap(X,1.3,0,X,1.3,-.34,.095,.085,m),Ell(X,1.3,-.36,.1,.1,.1,dk),Cap(X,1.3,-.36,X,1.3,-.64,.085,.07,m),Bx(X,1.3,-.74,.16,.12,.14,dk));
  else k.push(Cap(X,1.28,0,sg*.43*w,1.02,0,.095,.085,m),Ell(sg*.43*w,1.0,0,.1,.1,.1,dk),Cap(sg*.43*w,1.0,0,sg*.43*w,.74,-.02,.09,.07,m),Bx(sg*.43*w,.66,-.03,.17,.16,.15,dk));return k});
 for(const sg of[1,-1]){const x=sg*.17;parts.push(Pt(sg>0?'legR':'legL',[x,.7,0],[Cap(x,.68,0,x,.4,0,.13,.1,m),Ell(x,.38,0,.12,.1,.12,dk),Cap(x,.38,0,x,.14,0,.1,.08,m),Bx(x,.06,-.07,.22,.14,.4,dk)]))}
 return{parts,hand:[.4*w+.05,f?1.25:.95,-.45],fwd:!!f,sculpt:1}}
function humBone(p,o){const w=o.w||1,b=o.skin||p.m,bd=shade(b,.85),f=o.fwd,dk=0x15110e;
 const body=[Ell(0,.78,0,.2,.1,.12,b),Cap(0,.8,.03,0,1.5,.03,.04,.035,b),Cap(0,1.44,0,0,1.56,0,.035,.03,bd)];
 for(let k=0;k<6;k++){const y=1.38-k*.075,r=.2*(k<4?1+k*.06:1.25-k*.1)*w;for(const sg of[1,-1])body.push(Cap(sg*.03,y,.08,sg*r,y-.02,0,.018,.016,b),Cap(sg*r,y-.02,0,sg*.04,y-.03,-.13,.016,.014,b))}
 body.push(Cap(0,1.42,-.12,0,1.0,-.13,.025,.02,bd),...(o.chest||[]));
 for(const sg of[1,-1])body.push(Ell(sg*.22,1.48,0,.07,.05,.05,b),Cap(sg*.03,1.5,.02,sg*.22,1.48,0,.025,.025,b));
 const head=[Ell(0,1.7,0,.19,.22,.2,b),Ell(0,1.6,-.06,.12,.07,.1,b),Cap(-.1,1.58,-.05,.1,1.58,-.05,.028,.028,bd),Ell(-.08,1.73,-.18,.06,.07,.04,dk),Ell(.08,1.73,-.18,.06,.07,.04,dk),Ell(0,1.64,-.19,.025,.04,.03,dk),
  Ell(0,1.54,-.1,.1,.03,.07,b),...(o.head||[])];
 const parts=[Pt('body',[0,0,0],body),Pt('head',[0,1.4,0],head),Pt('eyeL',[-.11,1.71,-.24],[Ell(-.08,1.73,-.2,.025,.025,.012,0xff4020)]),Pt('eyeR',[.11,1.71,-.24],[Ell(.08,1.73,-.2,.025,.025,.012,0xff4020)]),
  Pt('browL',[-.11,1.805,-.24],[Cap(-.08,1.84,-.19,-.08,1.84,-.19,.005,.005,b)]),Pt('browR',[.11,1.805,-.24],[Cap(.08,1.84,-.19,.08,1.84,-.19,.005,.005,b)]),Pt('mouth',[0,1.56,-.24],[Cap(-.06,1.55,-.18,.06,1.55,-.18,.012,.012,0xe8e4d8)])];
 humArms(parts,o,(sg,X,fw)=>{const k=[];if(fw)k.push(Cap(X,1.3,0,X,1.3,-.34,.032,.028,b),Ell(X,1.3,-.35,.04,.04,.04,bd),Cap(X,1.3,-.35,X,1.3,-.64,.028,.022,b),Ell(X,1.3,-.68,.04,.03,.06,b));
  else k.push(Cap(X,1.4,0,sg*.43*w,1.05,0,.034,.03,b),Ell(sg*.43*w,1.04,0,.04,.04,.04,bd),Cap(sg*.43*w,1.04,0,sg*.43*w,.76,-.03,.03,.024,b),Ell(sg*.43*w,.7,-.04,.05,.07,.025,b));return k});
 for(const sg of[1,-1]){const x=sg*.15;parts.push(Pt(sg>0?'legR':'legL',[x,.7,0],[Cap(x,.74,0,x,.4,-.01,.05,.04,b),Ell(x,.4,-.01,.06,.05,.05,bd),Cap(x,.4,-.01,x,.12,0,.04,.032,b),Ell(x,.06,-.07,.06,.05,.14,b)]))}
 return{parts,hand:[.4*w+.05,f?1.25:.95,-.45],fwd:!!f,sculpt:1}}
function humanoid(p,o){if(o.mech)return humMech(p,o);if(o.bone)return humBone(p,o);const w=o.w||1,s=o.skin,sh=o.shirt,pa=o.pants,ey=o.eye||0x111111,f=o.fwd,th=o.thin||1,dkc=shade(pa,.45),hc=o.hair||shade(s,.4),s2=shade(s,.92),bc=shade(o.hair||s,.55);
 const body=[Ell(0,1.14,0,.3*w,.34,.18,sh),Ell(0,.9,0,.25*w,.2,.16,sh),Ell(0,.77,0,.26*w,.14,.17,pa),Ell(0,.8,0,.275*w,.03,.18,dkc),Cap(0,1.4,0,0,1.56,-.01,.085*th,.075*th,s),Ell(0,1.47,0,.15,.05,.13,shade(sh,1.15)),Ell(0,1.2,-.1,.24*w,.2,.1,shade(sh,.95)),...(o.chest||[])];
 const head=[Ell(0,1.69,.01,.215,.24,.225,s),Ell(0,1.58,-.05,.15,.115,.155,s),Cap(0,1.655,-.19,0,1.595,-.265,.035,.024,s2),Ell(-.225,1.665,0,.03,.06,.05,s2),Ell(.225,1.665,0,.03,.06,.05,s2),...(o.head||[])];
 if(!(o.bone||o.noHair||o.bald))head.push(Ell(0,1.8,.035,.235,.17,.245,hc),Ell(0,1.7,.13,.225,.21,.12,hc),Ell(-.215,1.74,0,.03,.1,.14,hc),Ell(.215,1.74,0,.03,.1,.14,hc));
 const eye=sg=>[Ell(sg*.11,1.705,-.225,.052,.036,.03,0xf4f4f4),Ell(sg*.11,1.705,-.248,.028,.03,.014,ey),Ell(sg*.1,1.718,-.258,.01,.01,.006,0xffffff)];
 const parts=[Pt('body',[0,0,0],body),Pt('head',[0,1.4,0],head),Pt('eyeL',[-.11,1.71,-.24],eye(-1)),Pt('eyeR',[.11,1.71,-.24],eye(1)),
  Pt('browL',[-.11,1.805,-.24],[Cap(-.17,1.8,-.215,-.05,1.81,-.222,.014,.014,bc)]),Pt('browR',[.11,1.805,-.24],[Cap(.17,1.8,-.215,.05,1.81,-.222,.014,.014,bc)]),
  Pt('mouth',[0,1.56,-.24],[Ell(0,1.555,-.2,.05,.012,.03,0x4a1a1a)])];
 for(const sg of[1,-1]){const X=sg*.4*w,hs=shade(s,.95),a=[Ell(sg*.37*w,1.31,0,.12,.1,.11,sh)];
  if(f)a.push(Cap(X,1.3,0,X,1.3,-.34,.078*th,.062*th,sh),Cap(X,1.3,-.34,X,1.3,-.62,.062*th,.045*th,o.sl?sh:s),Ell(X,1.3,-.7,.05*th,.04,.075,s));
  else a.push(Cap(X,1.31,0,sg*.43*w,1.03,0,.08*th,.064*th,sh),Cap(sg*.43*w,1.03,0,sg*.43*w,.77,-.035,.062*th,.045*th,o.sl?sh:s),Ell(sg*.43*w,.69,-.045,.05*th,.075,.04*th,hs),Cap(sg*.43*w-sg*.04,.72,-.06,sg*.43*w-sg*.045,.64,-.09,.015,.01,s));
  parts.push(Pt(sg>0?'armR':'armL',[X,1.36,0],a));
  const lx=sg*.15;parts.push(Pt(sg>0?'legR':'legL',[lx,.7,0],[Cap(lx,.72,0,lx,.4,-.01,.125*th,.088*th,pa),Cap(lx,.4,-.01,lx,.14,0,.088*th,.062*th,o.shorts?s:shade(pa,.9)),Ell(lx,.15,0,.07*th,.06,.07*th,o.shoe||dkc),Ell(lx,.065,-.075,.082*th,.065,.17,o.shoe||dkc)]))}
 return{parts,hand:[.4*w+.05,f?1.25:.95,-.45],fwd:!!f,sculpt:1}}
function gunModel(p,o){const m=p.m,a=p.a,d=0x2b3442,L=o.len,br=o.bar,bw=o.bw,bh=o.bh,dk=0x1b212b,y=bh*.25;
 const bx=[Bx(0,0,-L/2,bw,bh,L,d),Bx(0,bh*.2,-L/2,bw*1.05,bh*.22,L*.55,m),
  Cap(0,y,-L+.02,0,y,-L-br,bw*.3,bw*.22,dk),Ell(0,y,-L-br*.92,bw*.36,bw*.36,.018,a),Ell(0,y,-L-br*.62,bw*.32,bw*.32,.012,a),
  Cap(0,-bh*.3,.03,0,-bh*.3-.24,.12,.052,.043,m),Ell(0,-bh*.3-.13,.075,.056,.1,.06,shade(m,.85)),
  Cap(0,-bh*.5,-.16,0,-bh*.5-.075,-.08,.012,.012,d),Cap(0,-bh*.5-.075,-.08,0,-bh*.5-.04,.02,.012,.012,d),Cap(0,-bh*.45,-.1,0,-bh*.45-.05,-.08,.01,.007,a),
  Ell(0,bh*.5+.01,.0,bw*.4,.02,.05,dk)];
 if(o.mag)bx.push(Cap(0,-bh*.5,-L*.45,0,-bh*.5-.15,-L*.45+.015,bw*.4,bw*.38,a),Cap(0,-bh*.5-.15,-L*.45+.015,0,-bh*.5-.29,-L*.45+.08,bw*.38,bw*.36,a));
 if(o.stock)bx.push(Cap(0,.01,.05,0,-.04,.36,bh*.55,bh*.6,m),Ell(0,-.05,.4,bw*.5,bh*.75,.035,shade(a,.7)));
 if(o.scope)bx.push(Cap(0,bh*.5+.08,-L*.66,0,bh*.5+.08,-L*.22,.042,.042,0x111111),Ell(0,bh*.5+.08,-L*.67,.055,.055,.02,a),Ell(0,bh*.5+.08,-L*.21,.05,.05,.02,a),Cap(0,bh*.5,-L*.55,0,bh*.5+.08,-L*.55,.012,.012,0x111111),Cap(0,bh*.5,-L*.35,0,bh*.5+.08,-L*.35,.012,.012,0x111111),Ell(0,bh*.5+.12,-L*.45,.02,.02,.04,a));
 else bx.push(Cap(0,bh*.5,-L+.03,0,bh*.5+.04,-L+.03,.01,.008,0x111111),Cap(0,bh*.5,-.03,0,bh*.5+.035,-.03,.02,.01,0x111111));
 return{parts:[Pt('body',[0,0,0],bx)],hand:[0,0,0],muzzle:[0,y,-L-br],sculpt:1}}
function bird(p,o){const s=o.s||1,c=p.m,a=p.a,d=shade(c,.7),bk=o.beak||0xf0a030,ws=o.ws||1,pl=shade(c,1.15);
 const body=[Ell(0,.5*s,.02*s,.28*s,.26*s,.46*s,c),Ell(0,.42*s,.1*s,.24*s,.2*s,.38*s,pl),Ell(0,.52*s,.44*s,.15*s,.1*s,.3*s,d),Ell(0,.55*s,.78*s,.1*s,.02*s,.3*s,a),Ell(-.08*s,.55*s,.76*s,.07*s,.02*s,.28*s,d),Ell(.08*s,.55*s,.76*s,.07*s,.02*s,.28*s,d)];
 for(const sg of[1,-1]){const x=sg*.1*s;body.push(Cap(x,.38*s,.04*s,x,.1*s,.02*s,.05*s,.025*s,bk),Cap(x,.06*s,.02*s,x,.03*s,-.14*s,.022*s,.012*s,bk),Cap(x,.06*s,.02*s,x+sg*.07*s,.03*s,-.1*s,.02*s,.01*s,bk),Cap(x,.06*s,.02*s,x-sg*.06*s,.03*s,-.1*s,.02*s,.01*s,bk))}
 const head=[Cap(0,.62*s,-.25*s,0,.86*s,-.45*s,.15*s,.1*s,c),Ell(0,.88*s,-.5*s,.14*s,.13*s,.15*s,c),Ell(0,.78*s,-.44*s,.12*s,.1*s,.12*s,a),Cap(0,.87*s,-.6*s,0,.84*s,-.8*s,.055*s,.012*s,bk),Cap(0,.84*s,-.62*s,0,.82*s,-.74*s,.04*s,.01*s,shade(bk,.85)),Ell(-.09*s,.92*s,-.55*s,.026*s,.03*s,.026*s,0x111111),Ell(.09*s,.92*s,-.55*s,.026*s,.03*s,.026*s,0x111111)];
 if(o.dragon){for(const sg of[-1,1])head.push(Cap(sg*.1*s,1.0*s,-.46*s,sg*.15*s,1.3*s,-.34*s,.045*s,.01*s,0xfff0c0));head.push(Ell(0,.82*s,-.78*s,.1*s,.08*s,.14*s,c));for(let k=0;k<5;k++)body.push(Cap(0,.7*s,(-.3+k*.2)*s,0,.9*s,(-.25+k*.2)*s,.05*s,.01*s,a))}
 const parts=[Pt('body',[0,0,0],body),Pt('head',[0,.8*s,-.4*s],head)],wx=.26*s;
 for(const sg of[1,-1]){const X=sg*wx,e=sg*(wx+.5*ws*s),t=sg*(wx+1*ws*s);parts.push(Pt(sg>0?'wingR':'wingL',[X,.62*s,0],[Cap(X,.63*s,-.04*s,e,.66*s,-.05*s,.07*s,.045*s,c),Cap(e,.66*s,-.05*s,t,.6*s,.0,.045*s,.015*s,c),Ell(sg*(wx+.42*ws*s),.62*s,.12*s,.44*s*ws,.03*s,.3*s,d),Ell(sg*(wx+.8*ws*s),.6*s,.22*s,.25*s*ws,.02*s,.25*s,a),Ell(sg*(wx+1.0*ws*s),.6*s,.2*s,.13*s*ws,.015*s,.2*s,d)]))}
 if(o.dragon){const t=[];let y=.55*s,z=.5*s;for(let k=0;k<5;k++){const r=(.2-k*.04)*s;t.push(Cap(0,y,z,0,y-.02*s,z+.45*s,r,r*.8,k%2?a:c));y-=.02*s;z+=.45*s}parts.push(Pt('tail',[0,.55*s,.5*s],t))}
 return{parts,hand:[0,.5*s,-.5*s],sculpt:1}}
function bug(p,o){const s=o.s||1,c=p.m,a=p.a,d=o.leg||0x1b1f27,hc=o.hc||c;
 const body=[Ell(0,.4*s,.12*s,.2*s,.17*s,.3*s,c),Ell(0,.44*s,.64*s,.19*s,.18*s,.32*s,a),Cap(0,.42*s,.35*s,0,.43*s,.45*s,.09*s,.13*s,shade(c,.8))];
 if(o.sting)body.push(Cap(0,.5*s,.9*s,0,.8*s,1.1*s,.06*s,.01*s,a),Ell(0,.5*s,.92*s,.07*s,.07*s,.08*s,a));
 if(o.shell)for(const sg of[-1,1])body.push(Ell(sg*.11*s,.57*s,.28*s,.14*s,.1*s,.42*s,o.shell));
 const head=[Ell(0,.45*s,-.3*s,.15*s,.14*s,.15*s,hc),Ell(-.09*s,.5*s,-.4*s,.06*s,.07*s,.05*s,0x111111),Ell(.09*s,.5*s,-.4*s,.06*s,.07*s,.05*s,0x111111),Cap(-.04*s,.38*s,-.42*s,-.03*s,.35*s,-.56*s,.035*s,.01*s,d),Cap(.04*s,.38*s,-.42*s,.03*s,.35*s,-.56*s,.035*s,.01*s,d)];
 for(const sg of[-1,1]){head.push(Cap(sg*.06*s,.55*s,-.38*s,sg*.14*s,.9*s,-.55*s,.015*s,.008*s,d));if(o.claws)head.push(Cap(sg*.15*s,.4*s,-.38*s,sg*.3*s,.4*s,-.62*s,.07*s,.045*s,a),Cap(sg*.3*s,.4*s,-.62*s,sg*.17*s,.4*s,-.8*s,.045*s,.01*s,a),Cap(sg*.3*s,.4*s,-.62*s,sg*.36*s,.4*s,-.8*s,.035*s,.01*s,a))}
 const parts=[Pt('body',[0,0,0],body),Pt('head',[0,.45*s,-.3*s],head)];
 for(let k=0;k<3;k++)for(const sg of[1,-1]){const z=(.1+k*.22)*s,q=(k-1)*.05*s;parts.push(Pt((k+(sg>0))%2?'legR':'legL',[sg*.18*s,.3*s,z],[Cap(sg*.17*s,.36*s,z,sg*.38*s,.46*s,z+q,.035*s,.025*s,d),Cap(sg*.38*s,.46*s,z+q,sg*.52*s,.03*s,z+q*2,.025*s,.01*s,d)]))}
 if(o.wings){const ww=o.wings;for(const sg of[1,-1])parts.push(Pt(sg>0?'wingR':'wingL',[sg*.2*s,.6*s,.2*s],[Ell(sg*.55*s,.64*s,.3*s,.38*s,.012*s,.2*s,ww),Ell(sg*.5*s,.62*s,.5*s,.25*s,.01*s,.15*s,shade(ww,.9))]))}
 return{parts,hand:[0,.5*s,-.5*s],sculpt:1}}
function fish(p,o){const s=o.s||1,c=p.m,a=p.a,ft=o.fat||1,fn=o.fin||1,bl=o.belly||shade(c,1.3);
 const body=[Ell(0,.55*s,0,.2*s*ft,.27*s,.55*s,c),Ell(0,.46*s,-.08*s,.18*s*ft,.17*s,.42*s,bl),Cap(0,.55*s,.4*s,0,.55*s,.72*s,.14*s*ft,.05*s,c),Ell(-.17*s*ft,.62*s,-.4*s,.035*s,.05*s,.05*s,0x111111),Ell(.17*s*ft,.62*s,-.4*s,.035*s,.05*s,.05*s,0x111111),Ell(0,.86*s*fn,.05*s,.025*s,.22*s*fn,.28*s,a),Ell(0,.3*s,.3*s,.02*s,.12*s,.12*s,a)];
 if(o.mouth)body.push(Ell(0,.4*s,-.55*s,.12*s,.05*s,.06*s,WH));if(o.long)body.push(Cap(0,.6*s,-.5*s,0,.6*s,-1.0*s,.05*s,.01*s,0xdddddd));
 return{parts:[Pt('body',[0,0,0],body),Pt('tail',[0,.55*s,.6*s],[Ell(0,.65*s,.85*s,.03*s,.22*s,.18*s,a),Ell(0,.42*s,.85*s,.03*s,.2*s,.17*s,a)]),Pt('legR',[.2*s,.4*s,0],[Ell(.3*s*ft,.4*s,-.05*s,.14*s,.025*s,.16*s,a)]),Pt('legL',[-.2*s,.4*s,0],[Ell(-.3*s*ft,.4*s,-.05*s,.14*s,.025*s,.16*s,a)])],hand:[0,.5*s,-.6*s],sculpt:1}}
function octo(p,o){const s=o.s||1,c=p.m,pa=p.a,parts=[Pt('jelly',[0,0,0],[Ell(0,1.2*s,.03*s,.4*s,.5*s,.4*s,c),Ell(0,1.55*s,.02*s,.3*s,.2*s,.3*s,shade(c,1.2)),Ell(-.2*s,1.1*s,-.36*s,.085*s,.085*s,.05*s,WH),Ell(.2*s,1.1*s,-.36*s,.085*s,.085*s,.05*s,WH),Ell(-.2*s,1.1*s,-.4*s,.04*s,.055*s,.02*s,0x111111),Ell(.2*s,1.1*s,-.4*s,.04*s,.055*s,.02*s,0x111111)])];
 for(let k=0;k<6;k++){const an=k/6*6.283,cx=Math.cos(an),cz=Math.sin(an),x=cx*.3*s,z=cz*.3*s;parts.push(Pt(k%2?'legR':'legL',[x,.75*s,z],[Cap(x,.8*s,z,cx*.55*s,.45*s,cz*.55*s,.1*s,.07*s,pa),Cap(cx*.55*s,.45*s,cz*.55*s,cx*.78*s,.14*s,cz*.78*s,.07*s,.04*s,pa),Cap(cx*.78*s,.14*s,cz*.78*s,cx*.95*s,.06*s,cz*.95*s,.04*s,.014*s,shade(pa,1.2))]))}
 return{parts,hand:[0,1*s,-.5*s],sculpt:1}}
function ghost(p,o){const s=o.s||1,c=p.m,k=0x111111,pl=[Cap(0,1.5*s,0,0,.3*s,0,.44*s,.2*s,c),Ell(0,1.78*s,-.02*s,.36*s,.34*s,.33*s,c),Ell(-.14*s,1.82*s,-.3*s,.07*s,.1*s,.04*s,k),Ell(.14*s,1.82*s,-.3*s,.07*s,.1*s,.04*s,k),Ell(0,1.58*s,-.3*s,.1*s,.07*s,.04*s,k),Ell(0,.28*s,.14*s,.2*s,.18*s,.34*s,c),Ell(-.18*s,.3*s,.05*s,.14*s,.14*s,.28*s,c)];
 for(const sg of[-1,1])pl.push(Cap(sg*.36*s,1.45*s,0,sg*.58*s,.95*s,-.22*s,.11*s,.06*s,c),Ell(sg*.6*s,.9*s,-.26*s,.07*s,.1*s,.06*s,c));
 return{parts:[Pt('jelly',[0,0,0],pl)],hand:[0,1*s,-.5*s],sculpt:1}}
function spider(p){const c=p.m,d=0x1b1f27,ab=[Ell(0,.62,.38,.38,.35,.5,c),Ell(0,.85,.38,.16,.1,.3,p.a),Ell(0,.55,-.3,.28,.22,.3,d),Ell(-.1,.66,-.55,.05,.05,.04,0xff2020),Ell(.1,.66,-.55,.05,.05,.04,0xff2020),Ell(-.05,.72,-.5,.03,.03,.03,0xff2020),Ell(.05,.72,-.5,.03,.03,.03,0xff2020),Cap(-.08,.48,-.52,-.07,.32,-.6,.05,.015,d),Cap(.08,.48,-.52,.07,.32,-.6,.05,.015,d)],parts=[Pt('body',[0,0,0],ab)];
 for(let k=0;k<4;k++)for(const sg of[1,-1]){const z=-.3+k*.25,q=(k-1.5)*.18;parts.push(Pt(((k+(sg>0))%2)?'legR':'legL',[sg*.25,.55,z],[Cap(sg*.22,.56,z,sg*.8,1.0,z+q,.07,.045,d),Cap(sg*.8,1.0,z+q,sg*1.3,.7,z+q*1.5,.045,.03,d),Cap(sg*1.3,.7,z+q*1.5,sg*1.45,.02,z+q*1.7,.03,.01,d)]))}
 return{parts,hand:[0,.6,-.6],sculpt:1}}
function slime(p){const c=p.m;return{parts:[Pt('jelly',[0,0,0],[Ell(0,.45,0,.5,.45,.5,c),Ell(0,.82,0,.3,.14,.3,shade(c,1.15)),Ell(-.2,.6,-.42,.07,.09,.05,0x111111),Ell(.2,.6,-.42,.07,.09,.05,0x111111),Ell(0,.4,-.46,.14,.03,.04,0x111111)])],hand:[0,.5,-.5],sculpt:1}}
