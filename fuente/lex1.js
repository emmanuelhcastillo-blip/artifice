/* ===== ARTÍFICE · léxico 1: constructores, animales, personajes, materiales ===== */
const CAT={};
function def(id,n,cat,kind,words,pal,st,b,extra){BASES[id]={n,k:kind,w:words,pal:{m:pal[0],a:pal[1]!=null?pal[1]:shade(pal[0],.7),d:pal[2]!=null?pal[2]:shade(pal[0],.5)},st:{hp:40,spd:0,dmg:0,...st},b,...extra};CAT[id]=cat}
for(const id in BASES)CAT[id]=BASES[id].k==='weapon'?'arma':BASES[id].k==='vehicle'?'vehiculo':BASES[id].k==='struct'?'edificio':id==='bomba'||id==='botiquin'?'objeto':'monstruo';
const GOLD=0xf0b82e,WOOD=0x8a5a36,GLS=0xbfe3f5,DK=0x1b1f27,WH=0xf2f4f7,STL=0xcfd6de,RED=0xe0412f;
/* ---------- materiales: recolorean cualquier cosa ---------- */
function lumOf(h){return(((h>>16)&255)*.3+((h>>8)&255)*.59+(h&255)*.11)/255}
const tint=(base,l,k=1.45)=>shade(base,clamp(l*k,.12,1.4));
function hsv2(h,s,v){const f=n=>{const k=(n+h*6)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return(q8(f(5)*255)<<16)|(q8(f(3)*255)<<8)|q8(f(1)*255)}
const STY={oro:(c,i)=>lumOf(c)<.14?c:tint(GOLD,lumOf(c),1.3),madera:(c,i)=>lumOf(c)<.14?c:tint(0x9a6b3a,lumOf(c),1.5),piedra:(c,i)=>lumOf(c)<.12?c:tint(0x8b9099,lumOf(c),1.5),
 cristal:(c,i)=>lumOf(c)<.12?c:tint(0x8fe6ff,lumOf(c),1.5),metal:(c,i)=>lumOf(c)<.12?c:tint(0x9aa6b4,lumOf(c),1.4),oxido:(c,i)=>lumOf(c)<.12?c:tint(0x9a5a30,lumOf(c),1.5),
 slime:(c,i)=>lumOf(c)<.12?c:tint(0x6ee05a,lumOf(c),1.4),lava:(c,i)=>lumOf(c)<.1?0x3a1208:tint(0xff6a1a,lumOf(c)+.35,1.1),fantasma:(c,i)=>tint(0xe8f0ff,lumOf(c)*.5+.5,1.1),
 oscuro:(c,i)=>shade(c,.35),neon:(c,i)=>hsv2((i*.13)%1,.85,1),arcoiris:(c,i)=>hsv2((i*.071)%1,.7,.95),caramelo:(c,i)=>hsv2((i*.37)%1,.35,1),hielo:(c,i)=>tint(0xbfe8ff,lumOf(c)*.6+.4,1.1)};
function restyle(parts,st){const f=STY[st];if(!f)return parts;let i=0;return parts.map(p=>({role:p.role,pv:p.pv,boxes:p.boxes.map(b=>{const c=b.slice();c[6]=f(b[6],i++);return c})}))}
/* ---------- sombreros y accesorios ---------- */
const HAT={crown:c=>[Bx(0,1.95,0,.5,.14,.5,c),Bx(-.18,2.06,0,.1,.14,.1,c),Bx(0,2.08,0,.1,.18,.1,c),Bx(.18,2.06,0,.1,.14,.1,c)],top:c=>[Bx(0,1.9,0,.72,.06,.72,c),Bx(0,2.16,0,.46,.5,.46,c)],
 wiz:c=>[Bx(0,1.9,0,.8,.06,.8,c),Bx(0,2.12,0,.5,.4,.5,c),Bx(0,2.48,0,.3,.34,.3,c),Bx(0,2.76,0,.12,.24,.12,c)],helm:c=>[Bx(0,1.97,0,.54,.22,.54,c),Bx(0,1.66,-.25,.4,.08,.04,shade(c,.6))],
 cap:c=>[Bx(0,1.94,0,.5,.12,.5,c),Bx(0,1.9,-.3,.4,.04,.2,c)],cow:c=>[Bx(0,1.9,0,.95,.05,.95,c),Bx(0,2.05,0,.5,.3,.5,c)],hair:c=>[Bx(0,1.92,.03,.5,.12,.5,c),Bx(0,1.7,.24,.5,.5,.06,c)],
 horns:c=>[Bx(-.2,2.0,0,.08,.3,.08,c),Bx(.2,2.0,0,.08,.3,.08,c)],halo:c=>[Bx(0,2.18,0,.5,.05,.5,c)],chef:c=>[Bx(0,2.05,0,.55,.45,.55,c)],beard:c=>[Bx(0,1.5,-.2,.4,.3,.08,c)],
 ant:c=>[Bx(0,2.1,0,.05,.4,.05,c),Bx(0,2.35,0,.14,.14,.14,c)],ears:c=>[Bx(-.3,1.8,0,.12,.4,.1,c),Bx(.3,1.8,0,.12,.4,.1,c)],santa:c=>[Bx(0,1.95,0,.54,.18,.54,RED),Bx(0,2.12,0,.36,.2,.36,RED),Bx(0,2.26,0,.14,.14,.14,WH),Bx(0,1.5,-.2,.42,.35,.08,WH)],
 bandana:c=>[Bx(0,1.9,0,.52,.1,.52,c),Bx(0,1.84,.28,.2,.2,.06,c)],mask:c=>[Bx(0,1.66,-.24,.48,.16,.04,c)],visor:c=>[Bx(0,1.68,-.25,.4,.2,.05,c)],turban:c=>[Bx(0,1.95,0,.56,.22,.56,c),Bx(0,2.1,0,.3,.14,.3,c)],
 bucket:c=>[Bx(0,1.95,0,.6,.22,.6,c)],sombrero:c=>[Bx(0,1.9,0,1.1,.05,1.1,c),Bx(0,2.1,0,.4,.4,.4,c)],pointy:c=>[Bx(0,2.0,0,.4,.25,.4,c),Bx(0,2.25,0,.2,.25,.2,c)],bear:c=>[Bx(0,2.05,0,.55,.4,.55,c)]};
const ACC={cape:c=>Bx(0,1.0,.22,.64,.95,.06,c),pack:c=>Bx(0,1.1,.3,.45,.6,.25,c),tank:c=>Bx(0,1.15,.3,.35,.7,.3,c),belt:c=>Bx(0,.75,0,.62,.1,.36,c),vest:c=>Bx(0,1.1,0,.64,.5,.38,c),wings:c=>Bx(0,1.2,.25,1.5,.7,.05,c),tie:c=>Bx(0,1.1,-.18,.1,.4,.03,c),apron:c=>Bx(0,.95,-.18,.5,.6,.03,c),stripe:c=>Bx(0,1.05,0,.62,.14,.36,c),badge:c=>Bx(.15,1.25,-.18,.12,.12,.03,c)};
/* ---------- humanoides (muchos personajes) ---------- */
const HUM=[ // id,nombre,palabras, camisa, piel, pantalón, {head,chest,w,thin,eye,fwd}, stats, rel
['rey','Rey','rey',0xc0392b,0xe0b38a,0x5a3a22,{head:HAT.crown(GOLD).concat(HAT.beard(0xe8e8e8)),chest:[ACC.cape(0xa02020)]},{hp:110,spd:3.8,dmg:12},'espada'],
['reina','Reina','reina princesa',0x8a4fd0,0xe8c09a,0x6a3a9a,{head:HAT.crown(GOLD).concat(HAT.hair(0x3a2a1a)),chest:[ACC.cape(0x6a2aa0)]},{hp:90,spd:4.2,dmg:10},'varita'],
['caballero','Caballero','caballero paladin templario',STL,STL,0x6c7480,{head:HAT.helm(STL),chest:[ACC.cape(RED)],w:1.15},{hp:150,spd:3.4,dmg:14},'espada'],
['ninja','Ninja','ninja asesino',0x22262e,0x22262e,0x22262e,{head:HAT.bandana(RED),eye:0xffffff,chest:[ACC.belt(RED)]},{hp:70,spd:7,dmg:12},'katana'],
['samurai','Samurái','samurai ronin',0x3a4a8a,0xe0b38a,0x2a2a3a,{head:HAT.helm(0x2a2a3a),chest:[ACC.belt(GOLD)]},{hp:100,spd:5.2,dmg:15},'katana'],
['pirata','Pirata','pirata corsario',0xb03a2a,0xe0b38a,0x2a2a3a,{head:HAT.cap(0x1b1f27).concat(HAT.beard(0x2a1a0a)),chest:[ACC.belt(0x5a3a22)]},{hp:90,spd:4.5,dmg:11},'espada'],
['vaquero','Vaquero','vaquero cowboy',0x4a7ac0,0xe0b38a,0x5a4a8a,{head:HAT.cow(0x8a5a36),chest:[ACC.vest(0x8a5a36)]},{hp:80,spd:4.6,dmg:9},'revolver'],
['payaso','Payaso','payaso clown',0xe040a0,0xf4e0d0,0x2f7de0,{head:HAT.hair(0x3fb04a).concat(HAT.ears(0x3fb04a)),w:1.2,eye:0xe0412f},{hp:60,spd:4.4,dmg:8}],
['astronauta','Astronauta','astronauta cosmonauta',WH,WH,WH,{head:HAT.bucket(WH).concat(HAT.visor(0xf0b82e)),chest:[ACC.tank(0xcfd6de)],w:1.2},{hp:100,spd:4,dmg:8,fly:0}],
['bombero','Bombero','bombero',0xd9382c,0xe0b38a,0x3a3a2a,{head:HAT.helm(0xf5d23a),chest:[ACC.stripe(0xf5d23a)]},{hp:110,spd:4.2,dmg:9},'lanzallamas'],
['doctor','Doctor','doctor medico enfermero',WH,0xe0b38a,0x4a9ac0,{head:HAT.cap(WH),chest:[ACC.tie(0xd33030)]},{hp:70,spd:4.4,dmg:5,},'botiquin'],
['policia','Policía','policia',0x2a4a8a,0xe0b38a,0x1b2a4a,{head:HAT.cap(0x1b2a4a),chest:[ACC.badge(GOLD),ACC.belt(DK)]},{hp:90,spd:4.8,dmg:9},'pistola'],
['mago','Mago','mago hechicero brujo',0x5a3aa0,0xe0b38a,0x3a2a6a,{head:HAT.wiz(0x5a3aa0).concat(HAT.beard(0xe8e8e8)),chest:[ACC.cape(0x3a2a80)]},{hp:70,spd:4,dmg:14},'varita'],
['bruja','Bruja','bruja',0x3a2a4a,0x7ac07a,0x2a1a3a,{head:HAT.wiz(0x2a1a3a).concat(HAT.hair(0x222222)),chest:[ACC.cape(0x1b1f27)]},{hp:70,spd:4.2,dmg:13},'escoba'],
['vampiro','Vampiro','vampiro dracula',0x1b1f27,0xe8e0e0,0x2a2a3a,{head:HAT.hair(0x111111),chest:[ACC.cape(0x8a1a1a)],eye:0xff2020},{hp:100,spd:6,dmg:14}],
['momia','Momia','momia',0xe8dcc0,0xe8dcc0,0xdccfb0,{chest:[ACC.stripe(0xc8b890)],fwd:1},{hp:70,spd:2.6,dmg:10}],
['alien','Alien','alien extraterrestre marciano',0x4ab05a,0x6fd07a,0x3a8a4a,{head:HAT.ant(0x6fd07a),eye:0x111111,w:.8,thin:.8},{hp:70,spd:5,dmg:9,},'laser'],
['ogro','Ogro','ogro trol troll',0x7a9a4a,0x8aaa5a,0x5a4a2a,{head:HAT.horns(0xe8e0c0),w:1.6},{hp:220,spd:2.6,dmg:22}],
['enano','Enano','enano',0x6a8a3a,0xe0b38a,0x5a3a22,{head:HAT.helm(0x8a6a3a).concat(HAT.beard(0xc0702a))},{hp:90,spd:3.6,dmg:11},'hacha'],
['nino','Niño','nino chico kid',0xf0b82e,0xe0b38a,0x2f7de0,{head:HAT.cap(RED)},{hp:35,spd:5.4,dmg:4},'tirachinas'],
['chef','Chef','chef cocinero',WH,0xe0b38a,0x333333,{head:HAT.chef(WH),chest:[ACC.apron(0xf4f4f4)]},{hp:70,spd:4.4,dmg:8},'cuchillo'],
['futbolista','Futbolista','futbolista jugador',0x2f9a4a,0xc89a6a,WH,{head:HAT.hair(0x222222),chest:[ACC.stripe(WH)]},{hp:70,spd:7,dmg:8},'balon'],
['boxeador','Boxeador','boxeador luchador',RED,0xc89a6a,0x2f7de0,{w:1.3,chest:[ACC.belt(GOLD)]},{hp:130,spd:5,dmg:16}],
['minero','Minero','minero',0xd9a21f,0xc89a6a,0x4a5a8a,{head:HAT.helm(0xf5d23a),chest:[ACC.vest(0xf0f0f0)]},{hp:100,spd:3.8,dmg:12},'pico'],
['granjero','Granjero','granjero campesino',0x4a8a3a,0xe0b38a,0x4a5a8a,{head:HAT.sombrero(0xd9c070)},{hp:80,spd:4,dmg:10},'pala'],
['buzo','Buzo','buzo',0x2a5aa0,0x2a5aa0,0x2a5aa0,{head:HAT.bucket(0x2a5aa0).concat(HAT.visor(0x8fe6ff)),chest:[ACC.tank(0xe0b020)]},{hp:90,spd:3.8,dmg:9},'tridente'],
['cientifico','Científico','cientifico',WH,0xe0b38a,0x3a3a3a,{head:HAT.hair(0xdddddd),eye:0x2f7de0},{hp:60,spd:4,dmg:6},'laser'],
['santa','Papá Noel','santa noel',RED,0xe0b38a,RED,{head:HAT.santa(RED),chest:[ACC.belt(DK)],w:1.4},{hp:120,spd:3.4,dmg:10},'regalo'],
['superheroe','Superhéroe','superheroe heroe',0x2f7de0,0xe0b38a,RED,{head:HAT.mask(0x22262e),chest:[ACC.cape(RED)],w:1.15},{hp:140,spd:6.5,dmg:16,fly:2.6}],
['demonio','Demonio','demonio diablo',0xa01a1a,0xd04a3a,0x5a1a1a,{head:HAT.horns(0xf0e0c0),chest:[ACC.cape(0x6a0a0a)],eye:0xffe040},{hp:130,spd:5,dmg:16},'tridente'],
['angel','Ángel','angel',WH,0xf0d0b0,WH,{head:HAT.halo(GOLD),chest:[ACC.wings(WH)],eye:0x2f7de0},{hp:90,spd:5,dmg:11,fly:2.4}],
['duende','Duende','duende elfo hada',0x3fa04a,0xe0b38a,0x5a3a22,{head:HAT.pointy(0x3fa04a).concat(HAT.ears(0xe0b38a)),w:.8},{hp:45,spd:6.4,dmg:7},'arco'],
['guerrero','Guerrero','guerrero barbaro vikingo',0x8a5a36,0xc89a6a,0x4a3a2a,{head:HAT.helm(0xa0a8b0).concat(HAT.horns(0xf0e8d0)),w:1.4},{hp:150,spd:4.4,dmg:16},'hacha'],
['arquero','Arquero','arquero cazador',0x3a7a3a,0xe0b38a,0x5a4a2a,{head:HAT.hair(0x6a3a1a),chest:[ACC.pack(0x5a3a22)]},{hp:70,spd:5.2,dmg:8},'arco'],
['cavernicola','Cavernícola','cavernicola',0xb08a5a,0xc89a6a,0x8a6a3a,{head:HAT.hair(0x3a2a1a),w:1.3},{hp:110,spd:4.2,dmg:14},'garrote'],
['ladron','Ladrón','ladron bandido',0x3a3a3a,0xe0b38a,0x2a2a2a,{head:HAT.mask(0x111111).concat(HAT.cap(0x333333)),chest:[ACC.pack(0xd9a21f)]},{hp:60,spd:6.2,dmg:8},'cuchillo'],
['rockero','Rockero','rockero cantante roquero',0x1b1f27,0xe0b38a,0x3a3a5a,{head:HAT.hair(0xc040a0),chest:[ACC.stripe(RED)]},{hp:70,spd:5,dmg:9},'guitarra'],
['mariachi','Mariachi','mariachi charro',0x1b2a4a,0xc89a6a,0x1b2a4a,{head:HAT.sombrero(0x2a2a2a),chest:[ACC.tie(0xd33030),ACC.stripe(GOLD)]},{hp:80,spd:4.6,dmg:8},'guitarra'],
['torero','Torero','torero matador',0xd04a8a,0xc89a6a,0xd04a8a,{head:HAT.hair(0x111111),chest:[ACC.cape(RED)]},{hp:80,spd:5.8,dmg:10},'espada'],
['mesero','Mesero','mesero camarero',WH,0xe0b38a,0x222222,{chest:[ACC.tie(DK)]},{hp:60,spd:5.4,dmg:5}],
['yeti','Yeti','yeti',0xe8f0ff,0xe8f0ff,0xe8f0ff,{w:1.6,eye:0x2f7de0,fwd:1},{hp:200,spd:4,dmg:20}],
['zombi_nino','Zombi Niño','zombinino',0x6fae4e,0x6fae4e,0x2f7de0,{fwd:1,w:.7},{hp:30,spd:3.2,dmg:5}]];
HUM.forEach(r=>def(r[0],r[1],'persona','creature',r[2],[r[3],r[4],r[5]],r[7],p=>humanoid(p,{skin:r[4]===r[3]?p.m:r[4],shirt:p.m,pants:r[5],...r[6]}),{rel:r[8]}));
/* ---------- animales ---------- */
function quad2(p,o){const L=o.len,H=o.h,lg=o.lg,c=p.m,a=p.a,d=o.leg||shade(c,.7),by=lg+H/2,nk=o.neck||0,hz=-L/2-H*.3,hy=lg+H*.9+nk,sn=o.sn||1,bl=o.belly||shade(c,1.2),sw=o.sw||1,sc=o.snout||a;
 const body=[Ell(0,by+H*.04,-L*.2,H*.5,H*.54,L*.3,c),Ell(0,by,L*.22,H*.47,H*.5,L*.3,c),Ell(0,by,0,H*.46,H*.46,L*.4,c),Ell(0,by-H*.22,-L*.02,H*.38,H*.3,L*.38,bl),
  Cap(0,by+H*.12,-L*.3,0,hy-H*.05,hz+H*.15,H*.34,H*.25,c)];
 if(o.stripes)for(let k=0;k<4;k++)body.push(Ell(0,by+H*.02,-L*.3+k*L*.2,H*.5,H*.54,L*.035,o.stripes));
 if(o.spots)for(let k=0;k<5;k++)body.push(Ell((k%2?1:-1)*H*.44,by+H*.12*(k%3-1),-L*.28+k*L*.15,H*.07,H*.15,H*.15,o.spots));
 if(o.hump)body.push(Ell(0,by+H*.62,0,H*.3,H*.38,L*.2,c));
 if(o.shell)body.push(Ell(0,by+H*.38,0,H*.6,H*.42,L*.47,o.shell),Ell(0,by+H*.64,0,H*.3,H*.2,L*.3,shade(o.shell,1.2)));
 if(o.mane)body.push(Ell(0,hy-H*.05,hz+H*.45,H*.42,H*.5,H*.32,o.mane),Cap(0,hy,hz+H*.4,0,by+H*.4,-L*.1,H*.25,H*.1,o.mane));
 const head=[Ell(0,hy,hz,H*.38,H*.35,H*.4,c),Cap(0,hy-H*.04,hz-H*.2,0,hy-H*.1,hz-H*.55*sn,H*.24,H*.15*sw,sc),Cap(0,hy-H*.18,hz-H*.12,0,hy-H*.2,hz-H*.45*sn,H*.14,H*.09,shade(sc,.85)),
  Ell(0,hy-H*.06,hz-H*.58*sn,H*.08*sw,H*.06,H*.07,0x151515)];
 for(const sg of[-1,1]){head.push(Ell(sg*H*.2,hy+H*.1,hz-H*.27,H*.06,H*.065,H*.05,0x0a0a0a),Ell(sg*H*.2,hy+H*.19,hz-H*.22,H*.1,H*.04,H*.08,shade(c,.8)));
  if(o.ear!==0)head.push(Cap(sg*H*.22,hy+H*.26,hz+H*.08,sg*H*.3,hy+H*.26+H*(o.ear||.3),hz+H*.02,H*.13,H*.03,d));
  if(o.horns)head.push(Cap(sg*H*.2,hy+H*.3,hz-H*.02,sg*H*.34,hy+H*.62,hz-H*.08,H*.07,H*.04,o.horns),Cap(sg*H*.34,hy+H*.62,hz-H*.08,sg*H*.26,hy+H*.88,hz-H*.2,H*.04,H*.012,o.horns));
  if(o.tusk)head.push(Cap(sg*H*.3,hy-H*.25,hz-H*.35,sg*H*.32,hy-H*.62,hz-H*.6,.06,.03,0xf4f0e0),Cap(sg*H*.32,hy-H*.62,hz-H*.6,sg*H*.2,hy-H*.5,hz-H*.95,.03,.01,0xf4f0e0));
  if(o.teeth)head.push(Cap(sg*H*.1,hy-H*.2,hz-H*.5*sn,sg*H*.1,hy-H*.38,hz-H*.52*sn,.035,.008,WH))}
 if(o.horn1)head.push(Cap(0,hy+H*.15,hz-H*.35,0,hy+H*.75,hz-H*.55,H*.07,H*.012,o.horn1));
 if(o.trunk)head.push(Cap(0,hy-H*.1,hz-H*.45,0,hy-H*.55,hz-H*.62,H*.15,H*.1,c),Cap(0,hy-H*.55,hz-H*.62,0,hy-H*.95,hz-H*.5,H*.1,H*.07,c),Cap(0,hy-H*.95,hz-H*.5,0,hy-H*1.05,hz-H*.78,H*.07,H*.05,c));
 const parts=[Pt('body',[0,0,0],body),Pt('head',[0,hy,hz],head)];
 [[.3,-.34,'legR'],[-.3,-.34,'legL'],[.3,.34,'legL'],[-.3,.34,'legR']].forEach(([x,z,r])=>{const X=x*H,Z=z*L,fr=z<0,r0=Math.min(H*.17,Math.max(lg*.45,.05)),py=Math.max(.04,lg*.07),lb=[];
  if(fr){lb.push(Ell(X,lg*.92,Z,H*.2,H*.26,H*.27,c),Cap(X,lg*.95,Z,X,lg*.55,Z+lg*.05,r0,r0*.7,c),Cap(X,lg*.55,Z+lg*.05,X,lg*.1,Z-lg*.02,r0*.7,r0*.5,d))}
  else{lb.push(Ell(X,lg*.9,Z,H*.2,H*.28,H*.28,c),Cap(X,lg*.95,Z,X,lg*.58,Z-lg*.18,r0*1.05,r0*.7,c),Cap(X,lg*.58,Z-lg*.18,X,lg*.28,Z+lg*.2,r0*.7,r0*.5,d),Cap(X,lg*.28,Z+lg*.2,X,lg*.08,Z+lg*.12,r0*.5,r0*.45,d))}
  lb.push(Ell(X,py,Z-H*.08,H*.15,py,H*.2,d));for(const k of[-1,0,1])lb.push(Cap(X+k*H*.07,py,Z-H*.16,X+k*H*.08,py*.6,Z-H*.3,H*.035,.01,0xe8e0cc));
  parts.push(Pt(r,[X,lg,Z],lb))});
 if(o.tail!==0){const tl=o.tail||.4,ty=o.tup||0,y0=by+H*.1,tc=o.tc||shade(c,.85);parts.push(Pt('tail',[0,y0,L/2],[Cap(0,y0,L/2-.05,0,y0+ty*.3,L/2+tl*.35,H*.15,H*.11,tc),Cap(0,y0+ty*.3,L/2+tl*.35,0,y0+ty*.7,L/2+tl*.7,H*.11,H*.07,tc),Cap(0,y0+ty*.7,L/2+tl*.7,0,y0+ty,L/2+tl,H*.07,H*.025,tc)]))}
 if(o.wings){const w=H*1.3,wc=o.wings;for(const sg of[1,-1]){const S=[sg*H*.4,by+H*.5,0],E=[sg*(H*.4+w*.4),by+H*.75,-L*.05],Wr=[sg*(H*.4+w*.9),by+H*.55,-L*.1],wb=shade(wc,.8);
   parts.push(Pt(sg>0?'wingR':'wingL',S,[Cap(...S,...E,H*.08,H*.05,c),Cap(...E,...Wr,H*.05,H*.035,c),Cap(...Wr,sg*(H*.4+w*1.1),by+H*.2,-L*.28,.03,.012,wb),Cap(...Wr,sg*(H*.4+w*1.15),by+H*.15,0,.03,.012,wb),Cap(...Wr,sg*(H*.4+w*.95),by+H*.2,L*.25,.03,.012,wb),Ell(sg*(H*.4+w*.55),by+H*.42,0,w*.5,.03,L*.3,wc)]))}}
 return{parts,hand:[0,by+H*.6,-L*.4]}}
const ANI=[ // id,nombre,palabras,[m,a,d],stats,opts
['vaca','Vaca','vaca toro',[WH,0x222222,0xcccccc],{hp:90,spd:3.4,dmg:10},{len:1.5,h:.75,lg:.6,tail:.7,spots:0x222222,horns:0xeeeeee,snout:0xf0b0a0}],
['caballo','Caballo','caballo yegua potro',[0x8a5a36,0x3a2410,0x6a4020],{hp:100,spd:8.5,dmg:10},{len:1.7,h:.7,lg:.9,neck:.4,tail:.9,mane:0x3a2410,ear:.25,sn:1.3}],
['cerdo','Cerdo','cerdo puerco chancho',[0xf0a0b0,0xe08090],{hp:70,spd:3.6,dmg:7},{len:1.0,h:.6,lg:.3,tail:.2,snout:0xe08090,ear:.2}],
['oveja','Oveja','oveja borrego',[0xf4f4f0,0x333333],{hp:50,spd:4,dmg:5},{len:1.0,h:.7,lg:.4,tail:.2,snout:0x333333,belly:0xf4f4f0}],
['cabra','Cabra','cabra chivo',[0xd8d0c0,0x555555],{hp:55,spd:5.5,dmg:9},{len:1.0,h:.5,lg:.5,tail:.2,horns:0x555555}],
['conejo','Conejo','conejo liebre',[0xe8e0d8,0xf0a0b0],{hp:25,spd:7.5,dmg:4},{len:.7,h:.4,lg:.25,tail:.15,ear:1.1,tc:WH}],
['zorro','Zorro','zorro',[0xe8702a,WH,0x5a2a10],{hp:45,spd:7,dmg:8},{len:1,h:.45,lg:.4,tail:.9,tup:.1,tc:0xe8702a,ear:.5,sn:1.2,snout:WH}],
['lobo','Lobo','lobo',[0x8a9098,0x333333],{hp:75,spd:7.5,dmg:13},{len:1.2,h:.55,lg:.55,tail:.7,ear:.5,sn:1.3,teeth:1}],
['oso','Oso','oso',[0x6a4a2a,0xc8a070],{hp:200,spd:4.5,dmg:20},{len:1.6,h:.95,lg:.5,tail:.2,ear:.2,snout:0xc8a070}],
['panda','Panda','panda',[WH,0x222222,0x222222],{hp:180,spd:3.8,dmg:15},{len:1.5,h:.95,lg:.5,tail:.15,ear:.25,leg:0x222222,snout:0x222222,spots:0x222222}],
['tigre','Tigre','tigre',[0xe8903a,0x222222],{hp:120,spd:7.2,dmg:18},{len:1.5,h:.7,lg:.55,tail:1,tup:.2,stripes:0x222222,ear:.25,teeth:1}],
['leon','León','leon',[0xd9a860,0x7a4a1a],{hp:130,spd:7,dmg:18},{len:1.5,h:.75,lg:.6,tail:.9,tc:0x7a4a1a,mane:0x7a4a1a,ear:.2,teeth:1}],
['elefante','Elefante','elefante',[0x9aa0aa,0xeeeeee],{hp:400,spd:3.6,dmg:30},{len:2.4,h:1.5,lg:1.1,tail:.8,trunk:1,tusk:1,ear:.9,sw:1.5}],
['jirafa','Jirafa','jirafa',[0xe8c050,0x8a5a20],{hp:140,spd:6,dmg:10},{len:1.7,h:.8,lg:1.5,neck:1.6,tail:.8,spots:0x8a5a20,horns:0x8a5a20,ear:.3}],
['mono','Mono','mono chimpance simio',[0x8a5a30,0xe0b090],{hp:60,spd:6.5,dmg:9},{len:.8,h:.7,lg:.5,tail:1.1,tup:.3,ear:.3,snout:0xe0b090}],
['gorila','Gorila','gorila',[0x3a3a40,0x777777],{hp:260,spd:4.4,dmg:24},{len:1.3,h:1.1,lg:.7,tail:0,ear:.2,snout:0x777777}],
['canguro','Canguro','canguro',[0xc88a50,0xe8c090],{hp:90,spd:7,dmg:11},{len:1.2,h:.8,lg:.9,neck:.4,tail:1.2,tup:-.2,ear:.8}],
['cebra','Cebra','cebra',[WH,0x222222],{hp:95,spd:8,dmg:9},{len:1.6,h:.7,lg:.9,neck:.35,tail:.8,stripes:0x222222,mane:0x222222,ear:.25}],
['rinoceronte','Rinoceronte','rinoceronte rino',[0x8a8f98,0xcfd6de],{hp:300,spd:5,dmg:28},{len:2,h:1.1,lg:.7,tail:.5,horn1:0xeeeeee,ear:.3}],
['hipopotamo','Hipopótamo','hipopotamo hipo',[0x8a7a9a,0xd8a0b0],{hp:280,spd:3.8,dmg:24},{len:2,h:1.1,lg:.4,tail:.3,ear:.2,sw:1.6,teeth:1}],
['camello','Camello','camello dromedario',[0xc8a060,0x8a6a30],{hp:110,spd:5,dmg:8},{len:1.7,h:.8,lg:.9,neck:.5,hump:1,tail:.6}],
['ciervo','Ciervo','ciervo venado reno',[0xa86a3a,0xe8d0b0],{hp:70,spd:8,dmg:9},{len:1.4,h:.6,lg:.8,neck:.3,tail:.3,horns:0x8a6a3a,ear:.3}],
['burro','Burro','burro asno',[0x8a8a90,0xd0d0d8],{hp:70,spd:5.5,dmg:8},{len:1.3,h:.6,lg:.7,neck:.2,tail:.6,ear:1}],
['tortuga','Tortuga','tortuga',[0x6aa05a,0x4a7a3a],{hp:150,spd:1.6,dmg:6},{len:1,h:.35,lg:.15,tail:.2,shell:0x6a8a3a,ear:0,snout:0x6aa05a}],
['cocodrilo','Cocodrilo','cocodrilo caiman lagarto',[0x4a8a3a,0xc8d890],{hp:150,spd:5,dmg:22},{len:2.2,h:.4,lg:.2,tail:1.2,ear:0,sn:2.2,sw:1.3,teeth:1,stripes:0x2a5a2a}],
['serpiente','Serpiente','serpiente culebra',[0x6aaa3a,0xe8d040],{hp:40,spd:5.5,dmg:12},{len:1.8,h:.22,lg:.04,tail:1.2,ear:0,spots:0xe8d040,sn:.5}],
['rana','Rana','rana sapo',[0x4ab04a,0xe8e040],{hp:25,spd:6,dmg:4},{len:.7,h:.45,lg:.2,tail:0,ear:0,snout:0xe8e040}],
['unicornio','Unicornio','unicornio',[WH,0xf06aa8],{hp:110,spd:9,dmg:14},{len:1.7,h:.7,lg:.9,neck:.4,tail:.9,tc:0xf06aa8,mane:0xf06aa8,horn1:GOLD,ear:.25}],
['pegaso','Pegaso','pegaso',[WH,0x8fe6ff],{hp:110,spd:9,dmg:12,fly:3},{len:1.7,h:.7,lg:.9,neck:.4,tail:.9,tc:0x8fe6ff,mane:0x8fe6ff,wings:WH,ear:.25}],
['dinosaurio','Dinosaurio','dinosaurio dino',[0x5aaa4a,0xe8d870],{hp:200,spd:5.5,dmg:22},{len:1.8,h:.8,lg:.9,tail:1.8,ear:0,sn:1.4,teeth:1,stripes:0x3a7a2a}],
['trex','T-Rex','trex tiranosaurio rex',[0x7a8a4a,0xd8c880],{hp:380,spd:6,dmg:35},{len:2.4,h:1.2,lg:1.4,neck:.5,tail:2.2,ear:0,sn:1.6,sw:1.4,teeth:1}],
['triceratops','Triceratops','triceratops',[0x8a8a5a,0xd8c090],{hp:300,spd:4.4,dmg:26},{len:2.2,h:1,lg:.6,tail:1.2,ear:0,horns:0xeeeeee,horn1:0xeeeeee,mane:0xa07a4a}],
['perro_lobo','Hiena','hiena',[0xb09a60,0x4a3a1a],{hp:80,spd:7.4,dmg:13},{len:1.2,h:.55,lg:.5,tail:.4,spots:0x4a3a1a,ear:.4,teeth:1}],
['murcielago','Murciélago','murcielago',[0x3a2f4a,0x6a4a8a],{hp:20,spd:7,dmg:5,fly:3},null],
['aguila','Águila','aguila halcon',[0x7a5a30,WH,0x4a3a20],{hp:35,spd:7.5,dmg:9,fly:4},null],
['loro','Loro','loro guacamayo papagayo',[0x3fb04a,RED,0x2a7a30],{hp:20,spd:5.5,dmg:3,fly:2.6},null],
['buho','Búho','buho lechuza',[0x8a6a4a,0xe8d0a0],{hp:30,spd:5.5,dmg:6,fly:3},null],
['pinguino','Pingüino','pinguino',[0x222222,WH,0x111111],{hp:40,spd:3.4,dmg:4},null],
['gallina','Gallina','gallina pollo',[WH,RED],{hp:20,spd:4,dmg:3},null],
['gallo','Gallo','gallo',[0xd9a21f,RED],{hp:28,spd:4.6,dmg:5},null],
['pato','Pato','pato',[0xf5d23a,0xf08a24],{hp:20,spd:4,dmg:3},null],
['flamenco','Flamenco','flamenco',[0xf080a0,0xe05080],{hp:30,spd:5,dmg:4,fly:2.2},null],
['cuervo','Cuervo','cuervo',[0x22262e,0x555566],{hp:22,spd:6,dmg:5,fly:3},null],
['pavo','Pavo','pavo pavorreal',[0x2a8a9a,0x3fb04a],{hp:40,spd:4,dmg:4},null],
['fenix','Fénix','fenix',[0xe8481f,0xf5d23a],{hp:140,spd:7.5,dmg:18,fly:4},null],
['hormiga','Hormiga','hormiga',[0x6a2a1a,0x8a3a2a],{hp:12,spd:6,dmg:3},null],['abeja','Abeja','abeja avispa',[0xf5d23a,0x222222],{hp:12,spd:6.5,dmg:4,fly:2},null],
['mariposa','Mariposa','mariposa',[0xf06aa8,0xf5d23a],{hp:10,spd:4.5,dmg:2,fly:2.4},null],['escarabajo','Escarabajo','escarabajo',[0x1b2a4a,0x2f7de0],{hp:35,spd:4,dmg:7},null],
['mosca','Mosca','mosca mosquito zancudo',[0x2a2a2a,0x555555],{hp:8,spd:7,dmg:2,fly:2},null],['escorpion','Escorpión','escorpion alacran',[0xc89a40,0x8a5a20],{hp:45,spd:5,dmg:12},null],
['cangrejo','Cangrejo','cangrejo',[0xe0412f,0xf08a60],{hp:50,spd:4,dmg:10},null],['camaron','Camarón','camaron camarao langosta',[0xf08a60,0xe0412f],{hp:30,spd:5,dmg:5},null],
['caracol','Caracol','caracol',[0xc8a070,0x8a5a30],{hp:25,spd:1.2,dmg:2},null],
['pez','Pez','pez pescado',[0xf08a24,0xf5d23a],{hp:15,spd:5,dmg:3,fly:1.6},null],['tiburon','Tiburón','tiburon',[0x6a7a8a,WH],{hp:180,spd:7,dmg:26,fly:1.8},null],
['ballena','Ballena','ballena orca',[0x3a5a8a,0xe8f0ff],{hp:500,spd:4,dmg:30,fly:3},null],['delfin','Delfín','delfin',[0x6a9ac0,0xe0f0ff],{hp:90,spd:8,dmg:10,fly:2},null],
['pulpo','Pulpo','pulpo calamar',[0xa05ab0,0xd080e0],{hp:80,spd:4,dmg:12},null],['medusa','Medusa','medusa',[0xc080e0,0xf0c0ff],{hp:30,spd:3,dmg:8,fly:2.2},null],
['fantasma','Fantasma','fantasma espiritu',[0xe8f0ff,0x2f7de0],{hp:40,spd:4.5,dmg:8,fly:1.8},null],
['peluche','Peluche','peluche osito',[0xc8905a,0xf0d0a0],{hp:40,spd:4,dmg:3},{len:.7,h:.6,lg:.2,tail:.1,ear:.25,snout:0xf0d0a0}]];
const BIRDO={murcielago:{s:.6,ws:1.6,dk:0x2a1f3a,beak:0x2a1f3a},aguila:{s:1.2,ws:1.3,beak:0xf5d23a},loro:{s:.8,beak:0x333333},buho:{s:.9,ws:.9,beak:0xf0a030},pinguino:{s:1,ws:.4,beak:0xf0a030},gallina:{s:.9,ws:.4},gallo:{s:1.1,ws:.4},pato:{s:.9,ws:.5,beak:0xf08a24},flamenco:{s:1.4,ws:.8,beak:0x333333},cuervo:{s:.9,ws:1.1,beak:0x333333},pavo:{s:1.3,ws:.5},fenix:{s:1.6,ws:1.6,beak:GOLD}};
const BUGO={hormiga:{s:.8},abeja:{s:.7,wings:0xdfeaff,sting:1},mariposa:{s:.9,wings:0xf06aa8},escarabajo:{s:1,shell:0x2f7de0},mosca:{s:.5,wings:0xdfeaff},escorpion:{s:1.2,claws:1,sting:1},cangrejo:{s:1.1,claws:1},camaron:{s:1,claws:1,sting:1},caracol:{s:.9,shell:0xc8a070}};
const FISHO={pez:{s:1},tiburon:{s:2.6,fin:2,mouth:1},ballena:{s:6,fat:1.6},delfin:{s:2.4,long:1}};
ANI.forEach(r=>{const id=r[0],cat='animal',o=r[5];let b;
 if(o)b=p=>quad2(p,o);else if(BIRDO[id])b=p=>bird(p,BIRDO[id]);else if(BUGO[id])b=p=>bug(p,BUGO[id]);else if(FISHO[id])b=p=>fish(p,FISHO[id]);else if(id==='pulpo')b=p=>octo(p,{s:1.1});else if(id==='medusa')b=p=>octo(p,{s:.8});else b=p=>ghost(p,{s:1.1});
 def(id,r[1],cat,'creature',r[2],r[3],r[4],b)});
BASES.pinguino.st.fly=0;BASES.gallina.st.fly=0;BASES.gallo.st.fly=0;BASES.pato.st.fly=0;BASES.pavo.st.fly=0;
BASES.dragon.w='dragon';CAT.dragon=CAT.zombi=CAT.esqueleto=CAT.robot=CAT.slime=CAT.arana='monstruo';CAT.soldado='persona';['rata','perro','gato','paloma'].forEach(i=>CAT[i]='animal');
