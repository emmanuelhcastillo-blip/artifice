/* ---------- MOTOR DE FUSIÓN: mezcla de conceptos ---------- */
const mixc=(a,b,t)=>{const f=(s)=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t);return(f(16)<<16)|(f(8)<<8)|f(0)};
const isHum=it=>it.kind==='creature'&&it.parts.some(p=>p.role==='eyeL')&&it.parts.some(p=>p.role==='armL');
const isAni=it=>it.kind==='creature'&&!isHum(it);
const REGAL=new Set(['rey','reina','principe','emperador','faraon','mago','angel','demonio','sultan']);
const EVO=[{n:'Alfa',t:0x24242e,sp:0xcfd6de},{n:'Titán',t:0x6a3a1a,sp:0xf0b82e},{n:'Carmesí',t:0x8a1a1a,sp:0x1c1c20},{n:'Real',t:0xe8c860,sp:0x7a2bd0},{n:'Ártico',t:0x9ab8d8,sp:0xffffff}];
const pext=p=>extents([p]);
function recolorParts(parts,fn){for(const p of parts){if(FACE.has(p.role))continue;for(const b of p.boxes)b[6]=fn(b[6])}}
function mkFused(P,S,parts,o){const tr=[...new Set([...P.traits,...S.traits])];const fly=Math.max(P.st.fly||0,S.st.fly||0);
 const pk=o.kind||P.kind,st=o.st||{hp:(P.st.hp||0)+.5*(S.st.hp||0),spd:pk==='vehicle'?Math.max(P.st.spd||0,S.st.spd||0):Math.max(P.st.spd||0,S.st.spd||0),dmg:Math.max(P.st.dmg||0,S.st.dmg||0)+.3*Math.min(P.st.dmg||0,S.st.dmg||0),fly:(pk==='creature'||pk==='vehicle')?fly:0};
 if(st.fly>0&&!tr.includes('volador'))tr.push('volador');
 let gun=o.gun!==undefined?o.gun:(P.kind==='weapon'&&S.kind==='weapon'?mergeGun(P.gun,S.gun):(P.gun||S.gun));gun=gun?{...gun}:null;
 const it={id:o.id||P.id,name:(o.nameText?o.nameText.charAt(0).toUpperCase()+o.nameText.slice(1):o.name).slice(0,34),sn:P.sn+'·'+S.sn,kind:pk,parts,seat:o.seat!==undefined?o.seat:P.seat,hand:o.hand!==undefined?o.hand:P.hand,muzzle:o.muzzle!==undefined?o.muzzle:(P.muzzle||S.muzzle),st,gun,traits:tr,fwd:o.fwd!==undefined?o.fwd:P.fwd,size:o.size||Math.max(P.size,S.size),turret:pk==='struct'&&!!gun,fused:1};
 if(gun&&gun.proj==='melee'&&pk!=='weapon'){it.st.dmg=Math.max(it.st.dmg,gun.dmg);if(!isHum(it))it.gun=null}
 finish(it);it.cost=Math.round(clamp(15+(P.cost+S.cost)*.3,15,55));return it}
/* mismo concepto x2 -> variante mayor, más fuerte y con otro diseño */
function evolve(a,b,nt){const P=(a.ext.max>=b.ext.max?a:b),v=EVO[(P.id.length*7+(P.id.charCodeAt(0)||0)+(a.cost||0))%EVO.length],k=1.3;
 const parts=cloneParts(P.parts,k),hum=isHum(P),cre=P.kind==='creature';
 const bb=P.parts.find(p=>p.role==='body'),mc=bb?bb.boxes[0][6]:0x888888,tint=mixc(v.t,mc,.3);
 recolorParts(parts,c=>shade(mixc(c,tint,.5),.92));
 for(const p of parts){if(FACE.has(p.role))continue;const lg=/^(leg|arm)/.test(p.role);
  if(cre&&(lg||p.role==='body'))for(const b of p.boxes){const f=lg?1.22:1.1;b[3]*=f;if(b[7]!==1)b[5]*=f}}
 const body=parts.find(p=>p.role==='body'),head=parts.find(p=>p.role==='head'),be=body&&pext(body),he=head&&pext(head);
 if(body){
  if(hum){body.boxes.push(Bx(-be.w*.5,be.y1-.1,0,.3,.14,.34,v.sp),Bx(be.w*.5,be.y1-.1,0,.3,.14,.34,v.sp),Bx(0,be.y1-.25,-be.d*.5,be.w*.6,.34,.05,v.sp));
   if(head)head.boxes.push(Bx(0,he.y1+.02,0,he.w*1.1,.1,he.d*1.1,v.sp),Bx(0,he.y1+.2,0,.07,.3,he.d*.8,v.sp))}
  else if(cre){for(let i=0;i<4;i++)body.boxes.push(Bx(0,be.y1+.05,be.z0+be.d*(.22+.19*i),be.w*.62,.14,be.d*.1,v.sp));
   body.boxes.push(Bx(-be.w*.5,be.y1-be.h*.2,be.z0+be.d*.28,.08,be.h*.4,be.d*.22,v.sp),Bx(be.w*.5,be.y1-be.h*.2,be.z0+be.d*.28,.08,be.h*.4,be.d*.22,v.sp));
   if(head)head.boxes.push(Bx(0,he.y1+he.h*.3,he.z0+he.d*.3,he.h*.14,he.h*.7,he.h*.14,v.sp),Bx(-he.w*.4,he.y1,he.z0+he.d*.5,he.h*.1,he.h*.35,he.h*.1,v.sp),Bx(he.w*.4,he.y1,he.z0+he.d*.5,he.h*.1,he.h*.35,he.h*.1,v.sp))}
  else body.boxes.push(Bx(0,be.y1+.05,0,be.w*.28,.07,be.d*.85,v.sp),Bx(-be.w*.5,be.y0+be.h*.45,0,.05,be.h*.12,be.d*.9,v.sp),Bx(be.w*.5,be.y0+be.h*.45,0,.05,be.h*.12,be.d*.9,v.sp))}
 const sc=x=>x&&x.map(q=>q*k),g=P.gun&&{...P.gun,dmg:P.gun.dmg*1.4,ammoMax:Math.round((P.gun.ammoMax||0)*1.3)};
 const tr=[...new Set([...a.traits,...b.traits,'blindado'])];
 const st={hp:(P.st.hp||0)*1.9+10,spd:(P.st.spd||0)*1.1,dmg:(P.st.dmg||0)*1.5+2,fly:P.st.fly||0};
 const it={id:P.id,name:(nt?nt.charAt(0).toUpperCase()+nt.slice(1):P.sn+' '+v.n).slice(0,34),sn:P.sn+'·'+P.sn,kind:P.kind,heal:P.heal||0,parts,seat:sc(P.seat),hand:sc(P.hand),muzzle:sc(P.muzzle),st,gun:g||null,traits:tr,fwd:P.fwd,size:P.size*k,turret:P.turret,fused:1};
 finish(it);it.cost=Math.round(clamp(15+(a.cost+b.cost)*.35,18,58));return it}
/* persona + persona: base de uno, ropa del otro, accesorios y arma combinados */
function gunBoxes(proj,x,y){if(proj==='melee')return[Bx(x,y-.05,-.5,.07,.1,.9,0xd8dee6),Bx(x,y,-.06,.24,.06,.09,GOLD),Bx(x,y,.04,.06,.06,.2,0x5a3a22)];
 if(proj==='rocket')return[Bx(x,y+.28,-.1,.2,.2,.95,0x4a5a3a),Bx(x,y+.28,-.62,.26,.26,.1,0x222222)];
 return[Bx(x,y,-.17,.09,.12,.36,0x23262d),Bx(x,y-.1,-.02,.08,.18,.1,0x23262d),Bx(x,y+.02,-.37,.05,.05,.04,0x777c86)]}
function fusePeople(a,b,nt){const ex=(it,r,n)=>{const p=it.parts.find(q=>q.role===r);return p?p.boxes.slice(n):[]};
 const score=it=>ex(it,'head',4).length+ex(it,'body',3).length*.5+(REGAL.has(it.id)?10:0);
 const R=score(a)>=score(b)?a:b,U=R===a?b:a,W=U.gun?U:R,k=1.06,parts=cloneParts(R.parts,k);
 const col=it=>{const bp=it.parts.find(p=>p.role==='body').boxes;return{sh:bp[0][6],pa:bp[2][6]}},cr=col(R),cu=col(U);
 recolorParts(parts,c=>c===cr.sh?cu.sh:c===cr.pa?cu.pa:c);
 const body=parts.find(p=>p.role==='body'),hasBack=body.boxes.some(q=>q[2]>.15&&q[3]>.3);
 for(const q of ex(U,'body',3)){if(hasBack&&q[2]>.15)continue;const c=cloneParts([{role:'x',pv:[0,0,0],boxes:[q]}],k)[0].boxes[0];body.boxes.push(c)}
 const be=pext(body);if(REGAL.has(R.id)&&!REGAL.has(U.id))body.boxes.push(Bx(-be.w*.5,be.y1-.04,0,.3,.07,.3,GOLD),Bx(be.w*.5,be.y1-.04,0,.3,.07,.3,GOLD),Bx(-.13,be.y1-.3,-.19,.09,.09,.03,GOLD),Bx(.13,be.y1-.3,-.19,.09,.09,.03,0xd33030));
 const gp=W.gun&&W.gun.proj;
 if(W.gun){const dual=gp!=='melee'&&gp!=='rocket';
  for(const r of dual?['armR','armL']:['armR']){const ar=parts.find(p=>p.role===r);if(!ar)continue;const e=pext(ar);ar.boxes.push(...gunBoxes(gp,(e.x0+e.x1)/2,e.y0+.07))}}
 const g=W.gun?{...W.gun,rate:W.gun.rate*(gp!=='melee'&&gp!=='rocket'?1.25:1),dmg:W.gun.dmg*1.1}:null;
 const st={hp:Math.max(a.st.hp,b.st.hp)+.45*Math.min(a.st.hp,b.st.hp),spd:(a.st.spd+b.st.spd)/2+.4,dmg:Math.max(a.st.dmg,b.st.dmg)+.4*Math.min(a.st.dmg,b.st.dmg),fly:Math.max(a.st.fly||0,b.st.fly||0)};
 return mkFused(R,U,parts,{name:R.sn+' '+U.sn,nameText:nt,st,gun:g,hand:R.hand&&R.hand.map(q=>q*k),size:R.size*k,muzzle:W.muzzle,id:R.id})}
/* persona + animal -> centauro */
function centaur(H,A,nt){const parts=cloneParts(A.parts),ap=parts.filter(p=>p.role!=='head'),ae=A.ext,body=ap.find(p=>p.role==='body');if(!body)return null;
 let mb=body.boxes[0];for(const b of body.boxes)if(b[3]*b[4]*b[5]>mb[3]*mb[4]*mb[5])mb=b;
 const mt=mb[1]+mb[4]/2,mz0=mb[2]-mb[5]/2;
 body.boxes=body.boxes.filter(b=>b===mb||!(b[1]-b[4]/2>mb[1]&&b[2]<mb[2]-mb[5]*.1));
 const s=clamp(ae.h/2.5,.65,1.3),dx=0,dy=mt-.72*s+.02,dz=mz0+.34*s;
 const hp=cloneParts(H.parts.filter(p=>!/^leg/.test(p.role)),s,dx,dy,dz);hp.forEach(p=>{if(p.role==='body')p.role='torso'});
 const tors=hp.find(p=>p.role==='torso');if(tors)tors.boxes=tors.boxes.filter(b=>!(b[1]<.74*s+dy&&b[5]<.4*s&&b[3]<.6*s&&false));
 const all=ap.concat(hp);const st={hp:A.st.hp+.6*H.st.hp,spd:A.st.spd*1.08,dmg:Math.max(A.st.dmg,H.st.dmg)+.3*Math.min(A.st.dmg,H.st.dmg),fly:A.st.fly||0};
 const hand=H.hand&&[H.hand[0]*s+dx,H.hand[1]*s+dy,H.hand[2]*s+dz];
 return mkFused(A,H,all,{name:'Centauro '+H.sn,nameText:nt,st,gun:H.gun,hand,muzzle:H.muzzle,size:Math.max(A.size,H.size),id:A.id})}
/* animal + vehículo -> mecha */
function mecha(A,V,nt){const parts=cloneParts(A.parts),vb=V.parts.find(p=>p.role==='body'),vm=vb?vb.boxes[0][6]:0x8890a0,va=(V.parts.find(p=>/^wheel/.test(p.role))||{boxes:[[0,0,0,0,0,0,0x222222]]}).boxes[0][6];
 recolorParts(parts,c=>shade(mixc(c,vm,.6),1.05));
 const body=parts.find(p=>p.role==='body'),head=parts.find(p=>p.role==='head');
 if(body){const be=pext(body);
  body.boxes.push(Bx(-be.w*.5,be.y1,be.z0+be.d*.5,.06,be.h*.55,be.d*.5,shade(vm,.7)),Bx(be.w*.5,be.y1,be.z0+be.d*.5,.06,be.h*.55,be.d*.5,shade(vm,.7)),Bx(-be.w*.28,be.y1+.28,be.z1-.1,.1,.55,.1,0x3a3a3f),Bx(be.w*.28,be.y1+.28,be.z1-.1,.1,.55,.1,0x3a3a3f),Bx(0,be.y1+.04,0,be.w*.8,.1,be.d*.7,mixc(vm,va,.5)));
  if(vb){const cab=vb.boxes.filter(b=>b[1]>V.ext.y0+V.ext.h*.5),k=clamp(be.d*.38/Math.max(V.ext.d,.5),.2,1.2);
   cab.forEach(b=>body.boxes.push(Bx(((b[0]-(V.ext.x0+V.ext.x1)/2)*k),be.y1+.14+(b[1]-V.ext.y0-V.ext.h*.5)*k,be.z0+be.d*.5+(b[2]-(V.ext.z0+V.ext.z1)/2)*k,b[3]*k,b[4]*k,b[7]===1?b[5]:b[5]*k,b[6],b[7])))}}
 if(head){const he=pext(head);head.boxes.push(Bx(-he.w*.28,he.y0+he.h*.7,he.z0-.02,.12,.12,.05,0xfff4b0),Bx(he.w*.28,he.y0+he.h*.7,he.z0-.02,.12,.12,.05,0xfff4b0),Bx(0,he.y1+.03,0,he.w*.9,.07,he.d*.9,shade(vm,.6)))}
 const w=V.parts.find(p=>/^wheel/.test(p.role));
 if(w){const we=pext(w),legs=parts.filter(p=>/^leg/.test(p.role));for(const l of legs){const e=pext(l),k=clamp(e.w*3.2/Math.max(we.h,.3),.25,1.6);
  const wp=cloneParts([w],k,(e.x0+e.x1)/2-k*(we.x0+we.x1)/2,e.y0-k*(we.y0+we.y1)/2+we.h*k*.42,(e.z0+e.z1)/2-k*(we.z0+we.z1)/2)[0];wp.role='wheelF';parts.push(wp)}}
 const st={hp:A.st.hp+.7*V.st.hp,spd:Math.max(A.st.spd,V.st.spd*.8),dmg:Math.max(A.st.dmg,V.st.dmg)+.3*Math.min(A.st.dmg,V.st.dmg),fly:Math.max(A.st.fly||0,V.st.fly||0)};
 return mkFused(A,V,parts,{name:'Mecha '+A.sn,nameText:nt,st,gun:A.gun||V.gun,id:A.id,size:A.size*1.15})}
/* vehículo/arma/estructura/cosa: mitad delantera de uno + trasera del otro, no apilados */
function blendBody(P,S,ax,nt){const pe=P.ext,se=S.ext,c=[clamp(pe.w/Math.max(se.w,.2),.5,2),clamp(pe.h/Math.max(se.h,.2),.5,2),clamp(pe.d/Math.max(se.d,.2),.5,2)];
 const pcx=(pe.x0+pe.x1)/2,pcz=(pe.z0+pe.z1)/2,scx=(se.x0+se.x1)/2,scz=(se.z0+se.z1)/2,mid=ax===0?pcx:pcz;
 const tb=b=>[(b[0]-scx)*c[0]+pcx,(b[1]-se.y0)*c[1]+pe.y0,(b[2]-scz)*c[2]+pcz,b[3]*c[0],b[4]*c[1],b[7]===1?b[5]:b[5]*c[2],mixc(b[6],P.parts[0].boxes[0][6],.2),b[7],...xtra(b,c[0],c[1],c[2])];
 const parts=cloneParts(P.parts),pb=parts.find(p=>p.role==='body'),sb=S.parts.find(p=>p.role==='body');if(!pb||!sb)return null;
 const ci=ax===0?0:2;pb.boxes=pb.boxes.filter(b=>b[ci]<=mid);
 const add=sb.boxes.map(tb).filter(b=>b[ci]>mid);if(!pb.boxes.length||!add.length)return null;pb.boxes.push(...add);
 for(const sp of S.parts){if(sp.role==='body'||/wheel/.test(sp.role)||parts.some(p=>p.role===sp.role))continue;
  parts.push({role:sp.role,pv:[(sp.pv[0]-scx)*c[0]+pcx,(sp.pv[1]-se.y0)*c[1]+pe.y0,(sp.pv[2]-scz)*c[2]+pcz],boxes:sp.boxes.map(tb)})}
 const k=1.12,sc=cloneParts(parts,k);const q=x=>x&&x.map(v=>v*k);
 const st={hp:(P.st.hp||0)+.6*(S.st.hp||0),spd:Math.max(P.st.spd||0,S.st.spd||0),dmg:Math.max(P.st.dmg||0,S.st.dmg||0)+.4*Math.min(P.st.dmg||0,S.st.dmg||0),fly:Math.max(P.st.fly||0,S.st.fly||0)};
 return mkFused(P,S,sc,{name:P.sn+' '+S.sn,nameText:nt,st,seat:q(P.seat),hand:q(P.hand),muzzle:q(P.muzzle||S.muzzle),size:Math.max(P.size,S.size)*k})}
function fuse1(a,b,nt){const R={vehicle:4,creature:3,struct:2,thing:1.6,weapon:1,consumable:0};let P=a,S=b;if(R[b.kind]>R[a.kind]){P=b;S=a}
 try{let r=null;const ha=isHum(a),hb=isHum(b);
  if(a.id===b.id&&a.kind!=='consumable')r=evolve(a,b,nt);
  else if(ha&&hb)r=fusePeople(a,b,nt);
  else if((ha&&isAni(b))||(hb&&isAni(a)))r=ha?centaur(a,b,nt):centaur(b,a,nt);
  else if((isAni(a)&&b.kind==='vehicle')||(isAni(b)&&a.kind==='vehicle'))r=isAni(a)?mecha(a,b,nt):mecha(b,a,nt);
  else if(isAni(a)&&isAni(b)){r=fuseOld(a,b,nt);r.name=nt?r.name:('Quimera '+P.sn+'-'+S.sn).slice(0,34)}
  else if(a.kind===b.kind&&(a.kind==='vehicle'||a.kind==='weapon'||a.kind==='struct'||a.kind==='thing'))r=blendBody(P,S,a.kind==='struct'?0:2,nt);
  if(r)return r}catch(e){console.warn('fusion',e)}
 return fuseOld(a,b,nt)}
function fuse(a,b,nt){const r=fuse1(a,b,nt);if((a.god||b.god)&&r.kind==='creature'){r.god=1;if(!r.traits.includes('volador'))r.traits.push('volador');r.st.fly=Math.max(r.st.fly||0,3);if(!r.parts.some(p=>p.role==='halo')){r.parts=r.parts.concat(haloParts(r.parts));finish(r)}}return r}
