/* ===== ARTÍFICE · parte 1: modelos, objetos, fusión, idioma ===== */
const Bx=(x,y,z,w,h,d,c,s)=>[x,y,z,w,h,d,c,s||0],Pt=(role,pv,boxes)=>({role,pv,boxes});
const mirX=b=>{const c=b.slice();c[0]=-c[0];return c};
const ELEM=['fuego','hielo','rayo','veneno','explosivo'];
const ELCOL={fuego:0xff7a1a,hielo:0x8fe3ff,rayo:0xffe94a,veneno:0x8be04a,explosivo:0xff4040,none:0xffd36a};
const ELPAL={fuego:[0xe2481f,0xffa02a],hielo:[0x9fdcff,0xffffff],rayo:[0xf5d83a,0x4aa8ff],veneno:[0x7bd33a,0x9b3df0],explosivo:[0xc9302c,0xffdd55]};

function wheelPart(x,y,z,dia,th){return Pt('wheel',[x,y,z],[Bx(x,y,z,th,dia,0,0x16181d,1),Bx(x,y,z,th*.5,dia*.9,dia*.1,0x9aa0a8),Bx(x,y,z,th*.5,dia*.1,dia*.9,0x9aa0a8),Bx(x,y,z,th*1.2,dia*.28,dia*.28,0xcfd4da)])}
const GUNS={pistola:{dmg:16,rate:4,ammoMax:60,spread:.008,pellets:1,range:90,proj:'hit'},subfusil:{dmg:9,rate:14,ammoMax:140,spread:.03,pellets:1,range:70,proj:'hit'},
 ametralladora:{dmg:13,rate:10,ammoMax:100,spread:.02,pellets:1,range:110,proj:'hit'},escopeta:{dmg:9,rate:1.3,ammoMax:24,spread:.07,pellets:7,range:40,proj:'hit'},
 francotirador:{dmg:95,rate:.9,ammoMax:10,spread:0,pellets:1,range:300,proj:'hit'},bazuca:{dmg:75,rate:.8,ammoMax:8,spread:0,pellets:1,range:200,proj:'rocket',splash:6},
 lanzallamas:{dmg:5,rate:22,ammoMax:220,spread:.05,pellets:1,range:14,proj:'flame',fx:'fuego'},espada:{dmg:38,rate:2.2,ammoMax:0,spread:0,pellets:1,range:3.4,proj:'melee'}};
const WP=(n,w,pal,len,bar,bw,bh,ex)=>({n,k:'weapon',w,pal,st:{hp:0,spd:0,dmg:0},g:GUNS[n.toLowerCase()]||GUNS[ex.id],b:p=>gunModel(p,{len,bar,bw,bh,...ex})});
const BASES={
 zombi:{n:'Zombi',k:'creature',w:'zombi zombie muerto',pal:{m:0x6fae4e,a:0x3d6fa8,d:0x4a3d6a},st:{hp:55,spd:2.5,dmg:9},b:p=>humanoid(p,{skin:p.m,shirt:p.a,pants:p.d,fwd:1})},
 soldado:{n:'Soldado',k:'creature',w:'soldado humano hombre persona guerrero militar',pal:{m:0x4f7a3a,a:0x2f4a2a,d:0x3b3f2f},st:{hp:80,spd:4.6,dmg:6},b:p=>humanoid(p,{skin:0xe0b38a,shirt:p.m,pants:p.d,head:[Ell(0,1.84,0,.27,.17,.27,p.a),Ell(0,1.74,-.02,.3,.025,.3,shade(p.a,.8))]})},
 robot:{n:'Robot',k:'creature',w:'robot androide',pal:{m:0xaeb8c4,a:0x3a7bd5,d:0x59636f},st:{hp:120,spd:3.2,dmg:12},gun:{dmg:7,rate:1.4,ammoMax:99,spread:.02,pellets:1,range:30,proj:'hit'},b:p=>humanoid(p,{mech:1,skin:p.m,shirt:p.a,pants:p.d,w:1.15,eye:0xff3030,head:[Bx(0,2.0,0,.06,.25,.06,p.d),Bx(0,2.14,0,.14,.1,.14,0xff3030)],chest:[Bx(0,1.1,-.18,.3,.3,.03,0xffdd55)]})},
 esqueleto:{n:'Esqueleto',k:'creature',w:'esqueleto calavera',pal:{m:0xe9e6da,a:0xc9c4b2,d:0xd8d3c0},st:{hp:35,spd:3.4,dmg:8},b:p=>humanoid(p,{bone:1,skin:p.m,shirt:p.a,pants:p.d,thin:.55,w:.8,chest:[Bx(0,1.2,-.18,.5,.06,.03,0x555),Bx(0,1.05,-.18,.5,.06,.03,0x555),Bx(0,.9,-.18,.5,.06,.03,0x555)]})},
 rata:{n:'Rata',k:'creature',w:'rata raton',pal:{m:0x8b8f99,a:0xf0a0a8,d:0x6a6e77},st:{hp:16,spd:5.4,dmg:4},b:p=>quadruped(p,{len:.7,h:.32,lg:.12,tail:.7,tc:0xf0a0a8,ear:.5})},
 perro:{n:'Perro',k:'creature',w:'perro can lobo',pal:{m:0xc58a4a,a:0x3a2a1f,d:0x8a5e30},st:{hp:60,spd:6.2,dmg:10},b:p=>quadruped(p,{len:1.0,h:.5,lg:.45,tail:.5,tup:.25,ear:.35})},
 gato:{n:'Gato',k:'creature',w:'gato gatito felino',pal:{m:0xe8903a,a:0xf4d4b0,d:0xb0661f},st:{hp:35,spd:6.5,dmg:7},b:p=>quadruped(p,{len:.75,h:.38,lg:.3,tail:.7,tup:.3,ear:.6,snout:p.a})},
 paloma:{n:'Paloma',k:'creature',w:'paloma pombo pajaro ave',pal:{m:0x9aa3b0,a:0x3fa07a,d:0x6c7480},st:{hp:12,spd:5,dmg:3,fly:2.6},b:p=>bird(p,{s:.8})},
 dragon:{n:'Dragón',k:'creature',w:'dragon',pal:{m:0x4f9a45,a:0xf0c24a,d:0x2f6a2f},st:{hp:420,spd:4.2,dmg:25,fly:5},gun:{dmg:16,rate:.6,ammoMax:99,spread:.03,pellets:1,range:45,proj:'rocket',splash:3,fx:'fuego'},b:p=>bird(p,{s:2.4,dragon:1,ws:1.3,beak:0xfff0c0,dk:shade(p.m,.65)})},
 arana:{n:'Araña',k:'creature',w:'arana',pal:{m:0x3a2f4a,a:0xb03a5a,d:0x1b1f27},st:{hp:28,spd:4.8,dmg:7},b:p=>spider(p)},
 slime:{n:'Slime',k:'creature',w:'slime baba gelatina limo',pal:{m:0x6ee05a,a:0xb4ff9a,d:0x3fa83a},st:{hp:70,spd:1.9,dmg:11},b:p=>slime(p)},
 bicicleta:{n:'Bicicleta',k:'vehicle',w:'bicicleta bici',pal:{m:0xe0412f,a:0x1b1f27,d:0x222},st:{hp:80,spd:13,dmg:0},b:p=>{const f=p.m,k=0x22262e;
  return{parts:[Pt('body',[0,0,0],[Bx(0,.58,.05,.07,.07,.95,f),Bx(0,.8,.22,.07,.5,.07,f),Bx(0,.42,.5,.07,.5,.07,f),Bx(0,.62,-.5,.07,.75,.07,f),Bx(0,1.0,-.55,.7,.07,.07,k),Bx(-.36,1.0,-.55,.1,.1,.14,0x111111),Bx(.36,1.0,-.55,.1,.1,.14,0x111111),Bx(0,1.05,.25,.18,.07,.4,k),Bx(-.14,.3,.12,.06,.06,.16,k),Bx(.14,.3,.12,.06,.06,.16,k),Bx(0,.97,-.62,.16,.12,.05,0xfff2a8)]),wheelPart(0,.36,-.7,.72,.07),wheelPart(0,.36,.7,.72,.07)],seat:[0,1.45,.25]}}},
 moto:{n:'Moto',k:'vehicle',w:'moto motocicleta',pal:{m:0x2f7de0,a:0xffdd55,d:0x222},st:{hp:120,spd:24,dmg:0},b:p=>{const k=0x1b1f27;
  return{parts:[Pt('body',[0,0,0],[Bx(0,.85,-.05,.42,.38,.8,p.m),Bx(0,.52,.1,.36,.42,.7,0x333b47),Bx(0,.98,.55,.34,.13,.9,k),Bx(0,1.18,-.7,.9,.08,.08,k),Bx(0,1.0,-.85,.26,.26,.16,0xfff2a8),Bx(0,.6,-.78,.08,.95,.08,0x8a919a),Bx(.24,.38,.6,.1,.1,.95,0xaaaaaa),Bx(0,.9,.15,.5,.06,.5,p.a)]),wheelPart(0,.42,-.95,.84,.18),wheelPart(0,.42,.9,.84,.18)],seat:[0,1.65,.5]}}},
 auto:{n:'Auto',k:'vehicle',w:'auto carro coche',pal:{m:0xd9382c,a:0x1b1f27,d:0x222},st:{hp:200,spd:22,dmg:0},b:p=>{const m=p.m;
  const parts=[Pt('body',[0,0,0],[Bx(0,.7,0,1.9,.6,4.2,m),Bx(0,1.25,.35,1.7,.6,2.1,0xbfe3f5),Bx(0,1.58,.35,1.74,.1,2.15,m),Bx(-.6,.78,-2.1,.4,.22,.06,0xfff2a8),Bx(.6,.78,-2.1,.4,.22,.06,0xfff2a8),Bx(-.6,.78,2.1,.4,.2,.06,0xff2a2a),Bx(.6,.78,2.1,.4,.2,.06,0xff2a2a),Bx(0,.42,-2.12,1.9,.2,.1,0x1b1f27),Bx(0,.42,2.12,1.9,.2,.1,0x1b1f27)])];
  for(const x of[-.98,.98])for(const z of[-1.35,1.35])parts.push(wheelPart(x,.42,z,.84,.3));return{parts,seat:[0,1.6,.45]}}},
 tanque:{n:'Tanque',k:'vehicle',w:'tanque',pal:{m:0x6b7a4a,a:0x56633a,d:0x2a2e35},st:{hp:500,spd:8,dmg:0},gun:{dmg:60,rate:.8,ammoMax:30,spread:0,pellets:1,range:200,proj:'rocket',splash:5},b:p=>({parts:[Pt('body',[0,0,0],[Bx(0,.85,0,2.2,.8,4.0,p.m),Bx(-1.3,.5,0,.7,.95,4.5,0x2a2e35),Bx(1.3,.5,0,.7,.95,4.5,0x2a2e35),...[-1.8,-.6,.6,1.8].flatMap(z=>[Bx(-1.32,.5,z,.8,.55,.55,0x555b66),Bx(1.32,.5,z,.8,.55,.55,0x555b66)]),Bx(0,1.5,.2,1.5,.6,1.7,p.a),Bx(0,1.58,-1.9,.24,.24,2.5,0x20242b),Bx(0,1.9,.4,.5,.1,.5,0x333)])],seat:[0,2.4,.3],muzzle:[0,1.58,-3.2]})},
 pistola:WP('Pistola','pistola revolver',{m:0xdfe6ee,a:0x2f7de0},.26,.1,.06,.1,{id:'pistola'}),
 subfusil:WP('Subfusil','subfusil uzi metralleta',{m:0xdfe6ee,a:0xff8a2a},.36,.12,.07,.13,{id:'subfusil',mag:1}),
 ametralladora:WP('Ametralladora','ametralladora fusil ak arma',{m:0x2f7de0,a:0xf2f4f7},.7,.34,.08,.14,{id:'ametralladora',mag:1,stock:1}),
 escopeta:WP('Escopeta','escopeta',{m:0x8a5a36,a:0xcfd6de},.62,.3,.09,.12,{id:'escopeta',stock:1}),
 francotirador:WP('Francotirador','francotirador sniper',{m:0x3a4a3a,a:0x9fd0ff},.9,.5,.07,.12,{id:'francotirador',stock:1,scope:1}),
 bazuca:{n:'Bazuca',k:'weapon',w:'bazuca cohete lanzacohetes misil',pal:{m:0x56633a,a:0xff5a2a},st:{hp:0,spd:0,dmg:0},g:GUNS.bazuca,b:p=>({parts:[Pt('body',[0,0,0],[Bx(0,.04,-.5,.2,.2,1.1,0x2b3442),Bx(0,.04,-1.1,.27,.27,.12,p.m),Bx(0,.04,.1,.25,.25,.1,p.m),Bx(0,-.14,-.2,.07,.18,.1,0x1b212b),Bx(0,.2,-.4,.05,.1,.05,p.a)])],hand:[0,0,0],muzzle:[0,.04,-1.2]})},
 lanzallamas:{n:'Lanzallamas',k:'weapon',w:'lanzallamas',pal:{m:0xe0412f,a:0xffb02a},st:{hp:0,spd:0,dmg:0},g:GUNS.lanzallamas,b:p=>({parts:[Pt('body',[0,0,0],[Bx(0,.08,.25,.22,.3,.42,p.m),Bx(0,0,-.3,.1,.12,.7,0x2b3442),Bx(0,0,-.72,.07,.07,.18,p.a),Bx(0,-.13,-.05,.07,.18,.08,0x1b212b)])],hand:[0,0,0],muzzle:[0,0,-.85]})},
 espada:{n:'Espada',k:'weapon',w:'espada sable katana machete',pal:{m:0xd9a21f,a:0x7a5230},st:{hp:0,spd:0,dmg:0},g:GUNS.espada,b:p=>({parts:[Pt('body',[0,0,0],[Bx(0,0,-.6,.05,.12,1.0,0xdfe6ee),Bx(0,0,-1.14,.04,.07,.12,0xf5fbff),Bx(0,0,-.05,.04,.3,.07,p.m),Bx(0,0,.12,.06,.07,.25,p.a),Bx(0,0,.27,.09,.1,.07,p.m)])],hand:[0,0,0],muzzle:[0,0,-1.1]})},
 casa:{n:'Casa',k:'struct',w:'casa hogar refugio',pal:{m:0xf1e6d2,a:0xd9533b,d:0x5a3a22},st:{hp:300},b:p=>({parts:[Pt('body',[0,0,0],[Bx(0,1.5,0,6,3,6,p.m),Bx(0,3.2,0,6.6,.5,6.6,p.a),Bx(0,3.7,0,5,.5,5,p.a),Bx(0,4.2,0,3.4,.5,3.4,p.a),Bx(0,4.7,0,1.8,.5,1.8,p.a),Bx(0,.9,-3.03,1.1,1.8,.1,p.d),Bx(-1.9,1.8,-3.03,.9,.9,.1,0x9fd4f0),Bx(1.9,1.8,-3.03,.9,.9,.1,0x9fd4f0),Bx(2.4,5.2,1,.7,1.6,.7,0x8a5a36)])]})},
 torre:{n:'Torre',k:'struct',w:'torre',pal:{m:0xb9c3cc,a:0x7f8a96,d:0x20242b},st:{hp:400},b:p=>{const t=[Bx(0,5,0,3,10,3,p.m),Bx(0,10.3,0,4.4,.6,4.4,p.a),Bx(0,6,-1.53,.4,1.4,.1,p.d),Bx(0,2.5,-1.53,1,1.8,.1,p.d)];for(const x of[-1.9,0,1.9])for(const z of[-1.9,1.9]){t.push(Bx(x,11,z,.8,.9,.8,p.a));if(x===0)continue}t.push(Bx(-1.9,11,0,.8,.9,.8,p.a),Bx(1.9,11,0,.8,.9,.8,p.a));return{parts:[Pt('body',[0,0,0],t)]}}},
 muro:{n:'Muro',k:'struct',w:'muro pared barrera',pal:{m:0xc9b79a,a:0x9c8a6c,d:0x333},st:{hp:300},b:p=>{const t=[Bx(0,1.5,0,8,3,.9,p.m)];for(let x=-3.5;x<=3.6;x+=1.75)t.push(Bx(x,3.25,0,.9,.5,1,p.a));return{parts:[Pt('body',[0,0,0],t)]}}},
 piramide:{n:'Pirámide',k:'struct',w:'piramide',pal:{m:0xe6c77a,a:0xc9a24a,d:0x333},st:{hp:500},b:p=>({parts:[Pt('body',[0,0,0],[Bx(0,.6,0,8,1.2,8,p.m),Bx(0,1.8,0,6,1.2,6,p.a),Bx(0,3,0,4,1.2,4,p.m),Bx(0,4.2,0,2,1.2,2,p.a),Bx(0,5.1,0,.8,.6,.8,0xffdd55)])]})},
 castillo:{n:'Castillo',k:'struct',w:'castillo fortaleza',pal:{m:0xb9c3cc,a:0xd9533b,d:0x3a2a1f},st:{hp:900},b:p=>{const t=[Bx(0,2,5,7,4,1,p.m),Bx(0,2,-5,7,4,1,p.m),Bx(5,2,0,1,4,7,p.m),Bx(-5,2,0,1,4,7,p.m),Bx(0,4.5,0,3.5,9,3.5,p.m),Bx(0,9.4,0,4.2,.8,4.2,p.a),Bx(0,1.1,-5.03,2,2.2,.1,p.d)];for(const x of[-5,5])for(const z of[-5,5])t.push(Bx(x,3.2,z,2.4,6.4,2.4,p.m),Bx(x,6.8,z,3,.8,3,p.a));return{parts:[Pt('body',[0,0,0],t)]}}},
 bomba:{n:'Bomba',k:'consumable',w:'bomba granada dinamita mina',pal:{m:0x20242b,a:0xff3a2a,d:0x777},st:{hp:0,spd:0,dmg:80},traits:['explosivo'],b:p=>({parts:[Pt('body',[0,0,0],[Bx(0,.28,0,.55,.55,.55,p.m),Bx(0,.62,0,.14,.14,.14,p.d),Bx(0,.78,0,.05,.2,.05,0xffd24a),Bx(0,.9,0,.1,.08,.1,p.a)])],hand:[0,.3,0]})},
 botiquin:{n:'Botiquín',k:'consumable',w:'botiquin medicina pocion curita',pal:{m:0xf6f6f6,a:0xd33030,d:0x333},st:{hp:0,spd:0,dmg:0},traits:['curativo'],b:p=>({parts:[Pt('body',[0,0,0],[Bx(0,.2,0,.6,.4,.42,p.m),Bx(0,.2,-.22,.36,.1,.02,p.a),Bx(0,.2,-.22,.1,.3,.02,p.a),Bx(0,.44,0,.2,.06,.06,p.d)])],hand:[0,.2,0]})}
};
function extents(parts){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(const p of parts)for(const b of p.boxes){if(b[7]===3){const r1=b[3]/2,r2=b[4]/2;x0=Math.min(x0,b[0]-r1,b[0]+b[8]-r2);x1=Math.max(x1,b[0]+r1,b[0]+b[8]+r2);y0=Math.min(y0,b[1]-r1,b[1]+b[9]-r2);y1=Math.max(y1,b[1]+r1,b[1]+b[9]+r2);z0=Math.min(z0,b[2]-r1,b[2]+b[10]-r2);z1=Math.max(z1,b[2]+r1,b[2]+b[10]+r2);continue}const hz=b[7]===1?b[4]/2:b[5]/2;x0=Math.min(x0,b[0]-b[3]/2);x1=Math.max(x1,b[0]+b[3]/2);y0=Math.min(y0,b[1]-b[4]/2);y1=Math.max(y1,b[1]+b[4]/2);z0=Math.min(z0,b[2]-hz);z1=Math.max(z1,b[2]+hz)}
 return{x0,x1,y0,y1,z0,z1,w:x1-x0,h:y1-y0,d:z1-z0,max:Math.max(x1-x0,y1-y0,z1-z0),n:parts.reduce((a,p)=>a+p.boxes.length,0)}}
function cloneParts(parts,k=1,dx=0,dy=0,dz=0){return parts.map(p=>({role:p.role,pv:[p.pv[0]*k+dx,p.pv[1]*k+dy,p.pv[2]*k+dz],boxes:p.boxes.map(b=>[b[0]*k+dx,b[1]*k+dy,b[2]*k+dz,b[3]*k,b[4]*k,b[5]*k,b[6],b[7],...xtra(b,k,k,k)])}))}
const KIND_COST={creature:25,weapon:18,vehicle:32,struct:30,consumable:12,thing:16};
function finish(it){it.ext=extents(it.parts);it.r=clamp(Math.max(it.ext.w,it.ext.d)*.4,.3,8);
 const el=ELEM.find(t=>it.traits.includes(t));if(it.gun&&el)it.gun.fx=el;
 it.ammo=it.gun?it.gun.ammoMax:0;it.meshes=null;return it}
function ensureMeshes(it){if(!it.meshes)it.meshes=it.parts.map(p=>bakePart(p.boxes,p.pv,p.role,0,it.kind==='creature'));return it}
function makeItem(id,mods={},nameText){const B=BASES[id],pal={...B.pal},tr=new Set([...(B.traits||[]),...(mods.traits||[])]);
 const el=ELEM.find(t=>(mods.traits||[]).includes(t));
 if(el){pal.a=ELPAL[el][1];if(B.k!=='weapon')pal.m=ELPAL[el][0]}
 if(mods.color!=null){pal.m=mods.color;pal.a=shade(mods.color,.7)}
 const bt=B.b(pal);let parts=bt.parts;if(mods.style)parts=restyle(parts,mods.style);const liv=B.k==='creature';let size=mods.size||1;if(mods.titan)size=liv?5:Math.max(size,2.4);if(mods.god&&liv)size=Math.max(size,2);if(mods.god&&liv)parts=parts.concat(haloParts(parts));if(size!==1)parts=cloneParts(parts,size);
 const st={hp:0,spd:0,dmg:0,fly:0,...B.st};const sz=Math.pow(size,1.4);st.hp*=sz;st.dmg*=sz;if(B.k!=='vehicle'&&B.k!=='struct')st.spd*=Math.pow(size,-.15);
 const gun=B.k==='weapon'?{...B.g}:(B.gun?{...B.gun}:null);if(gun){gun.dmg*=sz;if(B.k==='weapon'&&size>1)gun.ammoMax=Math.round(gun.ammoMax*size)}
 if(tr.has('rapido')){st.spd*=1.5;if(gun&&B.k==='weapon')gun.rate*=1.4}
 if(tr.has('blindado')){st.hp*=2;if(gun&&B.k==='weapon')gun.dmg*=1.3}
 if(tr.has('volador')&&B.k!=='weapon'&&B.k!=='struct'&&B.k!=='consumable')st.fly=Math.max(st.fly,2.4);
 if(mods.god&&liv){tr.add('volador');st.fly=Math.max(st.fly,2+size*1.2);st.hp*=1.5;st.dmg*=1.3}
 const nm=nameText?nameText.charAt(0).toUpperCase()+nameText.slice(1):B.n;
 const it={id,name:nm.slice(0,34),sn:B.n,kind:B.k,heal:B.heal||0,parts,seat:bt.seat&&bt.seat.map(v=>v*size),hand:bt.hand&&bt.hand.map(v=>v*size),muzzle:bt.muzzle&&bt.muzzle.map(v=>v*size),st,gun,traits:[...tr],fwd:bt.fwd,size};
 if(mods.god&&liv)it.god=1;finish(it);it.cost=Math.round(clamp(KIND_COST[B.k]*(.8+.3*size)+it.traits.length*4,10,60));return it}
function mergeGun(a,b){if(!a)return b&&{...b};if(!b)return{...a};const pr={rocket:3,flame:2,hit:1,melee:0};
 return{dmg:a.dmg+.6*b.dmg,rate:Math.max(a.rate,b.rate),ammoMax:a.ammoMax+b.ammoMax,spread:Math.max(a.spread,b.spread),pellets:Math.max(a.pellets,b.pellets),range:Math.max(a.range,b.range),proj:pr[a.proj]>=pr[b.proj]?a.proj:b.proj,splash:Math.max(a.splash||0,b.splash||0),fx:a.fx||b.fx}}
const FACE=new Set(['eyeL','eyeR','browL','browR','mouth']);
function chimera(parts,P,S){const pe=P.ext,se=S.ext,kk=clamp(pe.h/Math.max(se.h,.4),.4,2.4),pc=[(pe.x0+pe.x1)/2,(pe.z0+pe.z1)/2],sc=[(se.x0+se.x1)/2,(se.z0+se.z1)/2];
 const anc={head:[0,pe.y0+pe.h*.8,pe.z0+pe.d*.15],tail:[0,pe.y0+pe.h*.5,pe.z1-pe.d*.05],wingL:[pe.x0+pe.w*.3,pe.y0+pe.h*.7,pc[1]],wingR:[pe.x1-pe.w*.3,pe.y0+pe.h*.7,pc[1]]};
 for(const role of['head','tail','wingL','wingR','legL','legR','armL','armR']){const sp=S.parts.find(p=>p.role===role);if(!sp)continue;
  const i=parts.findIndex(p=>p.role===role);let a=i>=0?parts[i].pv:anc[role];if(!a)continue;a=a.slice();
  const dx=a[0]-sp.pv[0]*kk,dy=a[1]-sp.pv[1]*kk,dz=a[2]-sp.pv[2]*kk;const np=cloneParts([sp],kk,dx,dy,dz)[0];if(i>=0)parts[i]=np;else parts.push(np);if(role==='head'){for(let q=parts.length-1;q>=0;q--)if(FACE.has(parts[q].role))parts.splice(q,1)}}
 const pb=parts.find(p=>p.role==='body'),sb=S.parts.find(p=>p.role==='body');
 if(pb&&sb){const mid=(pe.z0+pe.z1)/2,sx=clamp(pe.w/Math.max(se.w,.2),.4,2.5),sy=clamp(pe.h/Math.max(se.h,.2),.4,2.5),sz=clamp(pe.d/Math.max(se.d,.2),.4,2.5);
  const keep=pb.boxes.filter(b=>b[2]<=mid||b[1]>pe.y0+pe.h*.75),add=sb.boxes.filter(b=>(b[2]-sc[1])*sz+pc[1]>mid&&b[1]-se.y0<se.h*.75).map(b=>[(b[0]-sc[0])*sx+pc[0],(b[1]-se.y0)*sy+pe.y0,(b[2]-sc[1])*sz+pc[1],b[3]*sx,b[4]*sy,b[7]===1?b[5]:b[5]*sz,b[6],b[7],...xtra(b,sx,sy,sz)]);
  if(keep.length&&add.length)pb.boxes=keep.concat(add)}}
function fuseOld(a,b,nameText){const R={vehicle:4,creature:3,struct:2,thing:1.6,weapon:1,consumable:0};let P=a,S=b;if(R[b.kind]>R[a.kind]){P=b;S=a}
 const pe=P.ext,se=S.ext,pk=P.kind,sk=S.kind;let k=1,dx=0,dy=0,dz=0,add=null,chim=0;
 if(sk==='weapon'&&pk==='creature'){k=clamp(pe.h*.42/Math.max(se.d,.3),.35,3);const h=P.hand||[pe.w*.4,pe.h*.55,-pe.d*.3];dx=h[0];dy=h[1];dz=h[2]}
 else if(sk==='weapon'&&pk==='vehicle'){k=clamp(pe.d*.4/Math.max(se.d,.3),.4,3);dy=pe.y1+.12*k;dz=-pe.d*.1}
 else if(sk==='weapon'&&pk==='struct'){k=clamp(pe.w*.45/Math.max(se.d,.3),.5,4);dy=pe.y1+.15*k}
 else if(sk==='weapon'&&pk==='weapon'){k=1;dy=pe.h*.9}
 else if(sk==='creature'&&pk==='vehicle'){k=.7;dy=P.seat?P.seat[1]-1.15*k-.25:pe.y1;dz=P.seat?P.seat[2]:0}
 else if(sk==='creature'&&pk==='creature'){chim=1}
 else if(sk==='struct'){k=clamp(pe.w*.5/Math.max(se.w,1),.1,1);dy=pe.y1}
 else if(sk==='consumable'){k=clamp(.3*Math.max(pe.w,pe.h,pe.d)/Math.max(se.max,.2),.3,1.6);dy=pe.y1*.65;dz=pe.d*.3}
 else{k=.6;dy=pe.y1}
 const parts=cloneParts(P.parts);if(chim)chimera(parts,P,S);const extra=chim?[]:(add||cloneParts(S.parts,k,dx,dy,dz));
 if(!add&&(sk==='weapon'||sk==='consumable'||sk==='struct'||pk==='vehicle'))extra.forEach(p=>{if(!/wheel/.test(p.role))p.role='body'});
 parts.push(...extra);
 const tr=[...new Set([...P.traits,...S.traits])];const fly=Math.max(P.st.fly||0,S.st.fly||0);
 const st={hp:(P.st.hp||0)+.5*(S.st.hp||0),spd:pk==='vehicle'?P.st.spd:Math.max(P.st.spd||0,S.st.spd||0),dmg:Math.max(P.st.dmg||0,S.st.dmg||0)+.3*Math.min(P.st.dmg||0,S.st.dmg||0),fly:(pk==='creature'||pk==='vehicle')?fly:0};
 if(st.fly>0&&!tr.includes('volador'))tr.push('volador');
 let gun=(pk==='weapon'&&sk==='weapon')?mergeGun(P.gun,S.gun):(P.gun||S.gun);gun=gun?{...gun}:null;
 const it={id:P.id,name:(nameText?nameText.charAt(0).toUpperCase()+nameText.slice(1):(P.sn+' + '+S.sn)).slice(0,34),sn:P.sn+'·'+S.sn,kind:pk,parts,seat:P.seat,hand:P.hand,muzzle:P.muzzle||(gun&&sk==='weapon'?S.muzzle:null),st,gun,traits:tr,fwd:P.fwd,size:Math.max(P.size,S.size),turret:pk==='struct'&&!!gun,fused:1};
 if(sk==='weapon'&&!(pk==='weapon')&&gun&&!it.muzzle)it.muzzle=null;
 if(gun&&gun.proj==='melee'&&pk!=='weapon'){it.st.dmg=Math.max(it.st.dmg,gun.dmg);it.gun=null}
 finish(it);it.cost=Math.round(clamp(15+(P.cost+S.cost)*.3,15,55));return it}
