/* ===== ARTÍFICE · léxico 2: vehículos, objetos, comida, edificios, armas ===== */
const RC=(p,c)=>c==='m'?p.m:c==='a'?p.a:c==='d'?p.d:c;
const R=(p,a)=>a.map(b=>{const c=b.slice();c[6]=RC(p,b[6]);return c});
function S(id,n,cat,kind,words,pal,st,boxes,extra){def(id,n,cat,kind,words,pal,st,p=>({parts:[Pt('body',[0,0,0],R(p,typeof boxes==='function'?boxes(p):boxes))],hand:[0,.3,0]}),extra)}
const cyl=(x,y,z,w,h,d,c)=>[x,y,z,w,h,d,c,0]; // placeholder (cajas)
/* ---------- vehículos ---------- */
function ground(p,o){const L=o.L,W=o.W,H=o.H,lg=o.lg||.4,wd=o.dia||.8,m=p.m,dk=0x15171c,ch0=0xcfd4da,cl=o.cl||L*.5,ch=o.ch||H*.9,cz=o.cz||L*.1,gl=o.glass||GLS,bx=[Bx(0,lg+H*.5,0,W,H*.92,L,m),Bx(0,lg+.03,0,W*.92,.1,L*.92,dk),Bx(0,lg+H*.96,-L*.3,W*.96,.05,L*.3,shade(m,.88))];
 if(o.cab!==0){bx.push(Bx(0,lg+H+ch*.5,cz,W*.9,ch,cl,gl),Bx(0,lg+H+ch+.04,cz,W*.84,.09,cl*.8,o.roof||m));
  for(const s of[-1,1]){bx.push(Bx(s*W*.44,lg+H+ch*.5,cz-cl*.48,.07,ch,.09,m),Bx(s*W*.44,lg+H+ch*.5,cz+cl*.48,.07,ch,.12,m),Bx(s*(W/2+.1),lg+H+ch*.42,cz-cl*.36,.1,.1,.16,m),Bx(s*(W/2+.01),lg+H*.62,cz-cl*.2,.015,H*.6,.025,dk),Bx(s*(W/2+.01),lg+H*.62,cz+cl*.28,.015,H*.6,.025,dk),Bx(s*(W/2+.02),lg+H*.75,cz-cl*.02,.03,.04,.16,ch0))}
  bx.push(Bx(0,lg+H+ch*.5,cz,W*.9,ch*.9,.07,m))}
 bx.push(Bx(0,lg+H*.2,-L/2-.06,W*1.02,H*.3,.14,ch0),Bx(0,lg+H*.2,L/2+.06,W*1.02,H*.3,.14,ch0),Bx(0,lg+H*.6,-L/2-.03,W*.5,H*.26,.05,dk),Bx(0,lg+H*.6,-L/2-.045,W*.52,H*.04,.03,ch0),Bx(0,lg+H*.32,L/2+.08,.4,.13,.02,0xf2f2f2));
 if(o.front)bx.push(Bx(0,lg+H*.5,-L/2-.03,W,H*.5,.08,0x1b1f27));
 for(const s of[-1,1]){bx.push(Bx(s*W*.3,lg+H*.72,-L/2-.04,W*.22,H*.24,.07,0xfff2a8),Bx(s*W*.3,lg+H*.72,-L/2-.06,W*.26,H*.28,.03,ch0),Bx(s*W*.3,lg+H*.72,L/2+.04,W*.22,H*.2,.06,0xff2a2a));
  for(const z of(o.wz||[-L*.33,L*.33]))bx.push(Bx(s*(W/2+.005),lg+H*.45,z,.05,H*.8,wd*1.2,dk))}
 if(o.stripe)bx.push(Bx(0,lg+H*.5,0,W+.02,H*.18,L*.98,o.stripe));
 if(o.bed)bx.push(Bx(0,lg+H+.3,L*.28,W*.95,.6,L*.4,o.bed));
 if(o.box)bx.push(Bx(0,lg+H+o.box[1]/2,L*.2,W*.98,o.box[1],L*o.box[0],o.boxc||WH));
 if(o.light)bx.push(Bx(0,lg+H+ch+.2,cz,.7,.14,.3,o.light));
 if(o.arm)bx.push(Bx(0,lg+H+ch+.9,-L*.2,.3,.3,L*.6,o.arm),Bx(0,lg+H+ch+.5,-L*.6,.5,.5,.7,0xcfd6de));
 if(o.ladder)bx.push(Bx(0,lg+H+.4,L*.15,.5,.1,L*.55,0xcfd6de));
 const parts=[Pt('body',[0,0,0],bx)];(o.wz||[-L*.33,L*.33]).forEach(z=>{[-1,1].forEach(s=>parts.push(wheelPart(s*(W/2+.02),wd/2,z,wd,o.th||.3)))});
 return{parts,seat:[0,lg+H+ch*.5+.15,cz]}}
const GV=[ // id,nombre,palabras,pal,vel,hp,opts
['jeep','Jeep','jeep todoterreno 4x4',[0x4a7a3a],20,260,{L:3.6,W:1.8,H:.7,cl:1.6,cz:.3,dia:1,glass:0x333b47}],
['camioneta','Camioneta','camioneta pickup',[0xc0392b],21,240,{L:4.4,W:1.9,H:.8,cl:1.6,cz:-.6,bed:0x5a5f68}],
['camion','Camión','camion trailer',[0x2f7de0],16,420,{L:6.5,W:2.3,H:.9,cl:1.7,cz:-2.3,ch:1,dia:1.1,box:[.62,2],wz:[-2.2,1.2,2.6]}],
['autobus','Autobús','autobus bus colectivo guagua omnibus',[0xf5c02a],14,380,{L:7,W:2.4,H:1.6,cl:6.4,cz:0,ch:.9,dia:1,wz:[-2.3,2.3],stripe:0x222}],
['taxi','Taxi','taxi',[0xf5d23a],22,200,{L:4.2,W:1.9,H:.6,cl:2,cz:.3,light:0xffffff,stripe:0x222}],
['patrulla','Patrulla','patrulla policia',[0x1b2a4a],26,230,{L:4.2,W:1.9,H:.6,cl:2,cz:.3,light:0xe0412f,stripe:WH}],
['ambulancia','Ambulancia','ambulancia',[WH],22,260,{L:5,W:2.1,H:1,cl:1.3,cz:-1.6,ch:.8,light:0xe0412f,stripe:RED,dia:.9}],
['camion_bomberos','Camión de bomberos','camion bomberos bombero autobomba',[0xd9382c],19,380,{L:6.5,W:2.2,H:1,cl:1.6,cz:-2,ch:.9,dia:1,ladder:1,light:0xffffff,wz:[-2,1,2.4]}],
['tractor','Tractor','tractor',[0x3fa04a],10,260,{L:3.2,W:1.8,H:.9,cl:1.2,cz:.5,glass:0x4a5a4a,dia:1,lg:.6,wz:[-1.1,1.1]}],
['excavadora','Excavadora','excavadora retroexcavadora pala',[0xf5c02a],9,420,{L:4.2,W:2.2,H:1,cl:1.6,cz:.6,arm:0x5a5f68,dia:1.1,lg:.6}],
['kart','Kart','kart karting',[0xe8481f],23,90,{L:2.1,W:1.2,H:.3,cab:0,dia:.6,lg:.25,th:.25}],
['limusina','Limusina','limusina limo',[0x1b1f27],23,230,{L:7.5,W:1.9,H:.6,cl:5,cz:.4,wz:[-2.5,2.5]}],
['formula1','Fórmula 1','formula1 f1 carreras',[0xe0412f],40,120,{L:4.6,W:1.5,H:.3,cab:0,dia:.8,lg:.3,th:.4,front:1}],
['buggy','Buggy','buggy cuatriciclo',[0xe8903a],19,120,{L:2.4,W:1.6,H:.35,cab:0,dia:.9,lg:.45,th:.4}],
['carrito_golf','Carrito de golf','carrito golf',[WH],9,90,{L:2.6,W:1.3,H:.45,cl:1.4,cz:.4,dia:.6,lg:.3,roof:WH}],
['camion_helados','Camión de helados','camion helados heladero',[0xf4a8c8],11,150,{L:4.4,W:2,H:1,cl:3.2,cz:.3,ch:.8,dia:.9,box:[.4,1]}],
['carroza','Carroza','carroza carruaje carreta calesa',[0x8a5a36],8,100,{L:3,W:1.6,H:.5,cl:1.6,cz:.4,glass:0x8a5a36,dia:1.2,lg:.6,th:.15}],
['limpiador','Cortacésped','cortacesped podadora',[0xd9382c],7,60,{L:1.6,W:1,H:.35,cab:0,dia:.5,lg:.2,th:.2}]];
GV.forEach(r=>def(r[0],r[1],'vehiculo','vehicle',r[2],r[3],{hp:r[5],spd:r[4]},p=>ground(p,r[6])));
/* motos y bici variantes */
def('patineta','Patineta','deporte','vehicle','patineta monopatin skate skateboard',[0xe8481f],{hp:40,spd:14},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.2,0,.5,.06,1.7,p.m),Bx(0,.26,-.85,.5,.06,.2,p.m),Bx(0,.26,.85,.5,.06,.2,p.m)]),wheelPart(-.22,.1,-.55,.2,.08),wheelPart(.22,.1,-.55,.2,.08),wheelPart(-.22,.1,.55,.2,.08),wheelPart(.22,.1,.55,.2,.08)],seat:[0,.5,0]}));
def('scooter','Scooter','deporte','vehicle','scooter patinete',[0x2f9a4a],{hp:50,spd:12},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.18,0,.3,.08,1.1,p.m),Bx(0,.7,-.55,.06,1.1,.06,0x555),Bx(0,1.25,-.55,.6,.06,.06,0x222)]),wheelPart(0,.2,-.6,.4,.08),wheelPart(0,.2,.5,.4,.08)],seat:[0,.4,.2]}));
def('triciclo','Triciclo','vehiculo','vehicle','triciclo',[0xe0412f],{hp:50,spd:9},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.5,-.3,.07,.5,.07,p.m),Bx(0,.82,-.35,.5,.06,.06,0x222),Bx(0,.6,.3,.5,.08,.5,p.m)]),wheelPart(0,.3,-.4,.6,.06),wheelPart(-.3,.25,.4,.5,.06),wheelPart(.3,.25,.4,.5,.06)],seat:[0,.95,.3]}));
def('moto_nieve','Moto de nieve','vehiculo','vehicle','motonieve moto_nieve',[0xe0412f],{hp:110,spd:21},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.6,-.1,.9,.5,2,p.m),Bx(0,.4,.1,1,.15,2.6,0x333),Bx(0,.9,.4,.5,.1,.9,0x222),Bx(0,.95,-.8,.8,.3,.3,GLS),Bx(-.55,.2,-.7,.18,.1,1.4,0x888),Bx(.55,.2,-.7,.18,.1,1.4,0x888)])],seat:[0,1.3,.4]}));
def('trineo','Trineo','vehiculo','vehicle','trineo',[RED],{hp:60,spd:14},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.55,0,1.2,.5,2.4,p.m),Bx(0,.9,.8,1.1,.6,.5,p.m),Bx(-.55,.15,0,.1,.1,3,GOLD),Bx(.55,.15,0,.1,.1,3,GOLD),Bx(-.55,.35,0,.06,.3,.06,GOLD),Bx(.55,.35,0,.06,.3,.06,GOLD)])],seat:[0,1.2,.1]}));
/* acuáticos (en tierra patinan; flotan un poco) */
function boatB(p,o){const L=o.L,W=o.W,h=[Bx(0,.4,0,W,.6,L,p.m),Bx(0,.7,-L*.5,W*.6,.5,.7,p.m),Bx(0,.3,-L*.55,W*.3,.4,.5,p.m),Bx(0,.62,0,W*.9,.06,L*.9,p.a)];
 if(o.cab)h.push(Bx(0,1.25,L*.1,W*.6,.8,L*.35,WH),Bx(0,1.7,L*.1,W*.7,.1,L*.4,p.a));
 if(o.sail)h.push(Bx(0,2.8,0,.12,4,.12,0x8a5a36),Bx(0,3,-.05,.06,3,L*.5,WH),Bx(0,4.3,-.3,.06,.5,.5,RED));
 if(o.smoke)h.push(Bx(0,2.2,L*.15,.4,1,.4,0x333));
 if(o.canon)h.push(Bx(0,.85,-L*.3,.3,.3,1,0x20242b));
 return{parts:[Pt('body',[0,0,0],h)],seat:[0,1.0,L*.2]}}
[['bote','Bote','bote barca lancha',[0xe8481f],12,{L:4,W:1.6,cab:0}],['velero','Velero','velero barco_vela',[0x2f7de0],11,{L:5,W:1.8,sail:1}],['barco','Barco','barco buque crucero ferry',[0x2f7de0],12,{L:8,W:2.8,cab:1,smoke:1}],['pirata_barco','Barco pirata','galeon barco_pirata navio',[0x5a3a22],10,{L:8,W:2.6,sail:1,canon:1}],['kayak','Kayak','kayak canoa piragua',[0xf5c02a],11,{L:3.4,W:.8}],['balsa','Balsa','balsa',[0x8a5a36],7,{L:3,W:2}]].forEach(r=>def(r[0],r[1],'vehiculo','vehicle',r[2],r[3],{hp:140,spd:r[4]},p=>boatB(p,r[5])));
/* voladores */
function plane(p,o){const L=o.L||5,W=o.W||7,c=p.m,a=p.a;const b=[Bx(0,1,0,.9,.9,L,c),Bx(0,1.1,-L*.5,.6,.6,.6,a),Bx(0,1.25,.4,.7,.3,1.2,GLS),Bx(0,1.4,L*.5,.1,.8,.6,a),Bx(0,1.1,L*.5,2,.1,.6,c)];
 const parts=[Pt('body',[0,0,0],b.concat([Bx(0,.95,.1,W,.1,1.4,a)])),Pt('prop',[0,1.0,-L*.5-.3],[Bx(0,1,-L*.5-.35,.1,1.8,.15,0x222),Bx(0,1,-L*.5-.35,1.8,.1,.15,0x222)])];
 if(o.jet){parts.pop();parts[0].boxes.push(Bx(-1.4,.8,.3,.5,.5,1.2,0x555),Bx(1.4,.8,.3,.5,.5,1.2,0x555))}if(o.bi)parts[0].boxes.push(Bx(0,1.9,0,W,.1,1.4,a),Bx(-W*.45,1.45,0,.08,1,.08,0x8a5a36),Bx(W*.45,1.45,0,.08,1,.08,0x8a5a36));
 return{parts,seat:[0,1.5,.4]}}
function heli(p,o){const s=o.s||1;const b=[Bx(0,1.3*s,0,1.6*s,1.4*s,2.6*s,p.m),Bx(0,1.4*s,-1.2*s,1.4*s,1.1*s,.4*s,GLS),Bx(0,1.5*s,2.4*s,.4*s,.4*s,2.4*s,p.m),Bx(0,2*s,3.5*s,.1*s,1*s,.4*s,p.a),Bx(-.7*s,.3*s,0,.1*s,.1*s,3*s,0x333),Bx(.7*s,.3*s,0,.1*s,.1*s,3*s,0x333),Bx(-.7*s,.7*s,0,.1*s,.8*s,.1*s,0x333),Bx(.7*s,.7*s,0,.1*s,.8*s,.1*s,0x333)];
 return{parts:[Pt('body',[0,0,0],b),Pt('rotor',[0,2.2*s,0],[Bx(0,2.1*s,0,.4*s,.3*s,.4*s,0x333),Bx(0,2.3*s,0,6*s,.05*s,.3*s,0x222),Bx(0,2.3*s,0,.3*s,.05*s,6*s,0x222)])],seat:[0,1.5*s,-.3*s]}}
function rocket(p,o){const s=o.s||1;return{parts:[Pt('body',[0,0,0],[Bx(0,2*s,0,1.4*s,3*s,1.4*s,WH),Bx(0,4*s,0,1*s,1*s,1*s,p.m),Bx(0,4.7*s,0,.5*s,.5*s,.5*s,p.m),Bx(0,2.6*s,-.72*s,.6*s,.6*s,.05,GLS),Bx(-1*s,.8*s,0,.2*s,1.4*s,1.2*s,p.m),Bx(1*s,.8*s,0,.2*s,1.4*s,1.2*s,p.m),Bx(0,.8*s,-1*s,1.2*s,1.4*s,.2*s,p.m),Bx(0,.4*s,0,.9*s,.4*s,.9*s,0x555),Bx(0,.1*s,0,.6*s,.3*s,.6*s,0xffb02a)])],seat:[0,2.4*s,0]}}
function ufo(p,o){const s=o.s||1;return{parts:[Pt('body',[0,0,0],[Bx(0,.9*s,0,3.6*s,.35*s,3.6*s,p.m),Bx(0,.7*s,0,2.8*s,.35*s,2.8*s,p.a),Bx(0,1.4*s,0,1.5*s,.7*s,1.5*s,GLS),Bx(0,1.9*s,0,.8*s,.15*s,.8*s,p.a),Bx(0,.4*s,0,1.2*s,.2*s,1.2*s,0xffe94a),...[0,1,2,3,4,5].map(k=>Bx(Math.cos(k)*1.5*s,.9*s,Math.sin(k)*1.5*s,.25*s,.15*s,.25*s,0xffe94a))])],seat:[0,1.6*s,0]}}
const FLY=[['avion','Avión','avion aeroplano avioneta',[WH,0x2f7de0],{hp:200,spd:30,fly:6},p=>plane(p,{})],['avion_caza','Caza','caza jet avion_caza',[0x6a7480,0xff5a2a],{hp:260,spd:48,fly:8},p=>plane(p,{jet:1,L:6,W:5}),{gun:{dmg:12,rate:12,ammoMax:300,spread:.02,pellets:1,range:140,proj:'hit'}}],['biplano','Biplano','biplano',[0xe0412f,0xf5d23a],{hp:140,spd:24,fly:5},p=>plane(p,{bi:1,W:6})],
 ['helicoptero','Helicóptero','helicoptero heli',[0x3a5a3a,0xf5d23a],{hp:300,spd:22,fly:7},p=>heli(p,{})],['helicoptero_mini','Mini helicóptero','dron helicoptero_mini drone',[0xdddddd,0xe0412f],{hp:60,spd:20,fly:5},p=>heli(p,{s:.45})],['cohete','Cohete','cohete nave_espacial transbordador',[RED],{hp:220,spd:36,fly:10},p=>rocket(p,{})],['ovni','OVNI','ovni platillo nave_alien',[0x9aa6b4,0x4ab05a],{hp:240,spd:30,fly:9},p=>ufo(p,{})],
 ['nave','Nave espacial','nave starship caza_espacial',[0xcfd6de,0x2f7de0],{hp:300,spd:38,fly:9},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.9,0,1.2,.6,4,p.m),Bx(0,.9,-2,.5,.4,1.2,p.a),Bx(0,1.3,-.4,.8,.4,1.2,GLS),Bx(-2,.8,.8,3,.1,1.4,p.a),Bx(2,.8,.8,3,.1,1.4,p.a),Bx(-3.4,.9,.9,.2,.5,1.3,p.m),Bx(3.4,.9,.9,.2,.5,1.3,p.m),Bx(-.4,.8,2.1,.3,.3,.3,0xffb02a),Bx(.4,.8,2.1,.3,.3,.3,0xffb02a)])],seat:[0,1.4,-.3],muzzle:[0,.9,-2.6]}),{gun:{dmg:18,rate:8,ammoMax:400,spread:.015,pellets:1,range:160,proj:'hit',fx:'rayo'}}],
 ['globo_aerostatico','Globo aerostático','globo_aerostatico globo_aire',[0xe0412f,0xf5d23a],{hp:80,spd:7,fly:4},p=>({parts:[Pt('body',[0,0,0],[Bx(0,4.2,0,3.4,3.6,3.4,p.m),Bx(0,2.6,0,2.2,.8,2.2,p.a),Bx(0,5.9,0,1.8,.8,1.8,p.a),Bx(0,4.2,0,3.45,.8,3.45,p.a),Bx(0,.55,0,1.4,.8,1.4,0x8a5a36),Bx(-.6,1.5,-.6,.05,1.8,.05,0x333),Bx(.6,1.5,.6,.05,1.8,.05,0x333),Bx(-.6,1.5,.6,.05,1.8,.05,0x333),Bx(.6,1.5,-.6,.05,1.8,.05,0x333)])],seat:[0,1.2,0]})],
 ['alfombra','Alfombra voladora','alfombra alfombra_voladora',[0x7a2aa0,GOLD],{hp:70,spd:15,fly:5},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.8,0,1.8,.08,2.6,p.m),Bx(0,.84,0,1.4,.06,2.2,p.a),Bx(0,.88,0,.8,.06,1.6,p.m),...[-1.3,1.3].flatMap(z=>[Bx(-.8,.78,z,.12,.06,.3,GOLD),Bx(0,.78,z,.12,.06,.3,GOLD),Bx(.8,.78,z,.12,.06,.3,GOLD)])])],seat:[0,1.1,0]})],
 ['escoba_voladora','Escoba voladora','escoba_voladora escoba',[0x8a5a36,0xe8c050],{hp:50,spd:17,fly:4},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.9,0,.08,.08,2.4,p.m),Bx(0,.9,1.4,.4,.35,.9,p.a),Bx(0,.9,1.8,.5,.4,.3,shade(p.a,.8))])],seat:[0,1.15,0]})],
 ['nube_voladora','Nube voladora','nube_voladora nube',[0xf4f8ff,0xd6e4f5],{hp:50,spd:14,fly:4},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.8,0,2.2,.6,2.2,p.m),Bx(-.6,1.1,-.2,1.2,.6,1.2,p.m),Bx(.7,1.0,.3,1.2,.6,1.2,p.a),Bx(0,1.1,.5,1.4,.5,1.2,p.m)])],seat:[0,1.4,0]})],
 ['jetpack','Jetpack','jetpack mochila_cohete',[0xcfd6de,0xff7a1a],{hp:50,spd:16,fly:5},p=>({parts:[Pt('body',[0,0,0],[Bx(-.2,1.1,0,.28,.8,.28,p.m),Bx(.2,1.1,0,.28,.8,.28,p.m),Bx(-.2,.6,0,.18,.3,.18,p.a),Bx(.2,.6,0,.18,.3,.18,p.a),Bx(0,1.1,-.2,.6,.7,.1,0x555)])],seat:[0,1.2,-.4]})],
 ['submarino','Submarino','submarino',[0xf5c02a,0x333b47],{hp:260,spd:10,fly:2},p=>({parts:[Pt('body',[0,0,0],[Bx(0,1,0,1.8,1.6,6,p.m),Bx(0,1,-3.2,1.2,1.2,.6,p.m),Bx(0,2.1,.2,.8,.8,1.4,p.a),Bx(0,2.6,.1,.1,.6,.1,0x333),Bx(.9,1.1,-2.1,.05,.5,.5,0x8fe6ff),Bx(-.9,1.1,-2.1,.05,.5,.5,0x8fe6ff),Bx(0,1,3.1,.2,1.6,.6,p.a)]),Pt('prop',[0,1,3.4],[Bx(0,1,3.45,.1,1.4,.1,0x333),Bx(0,1,3.45,1.4,.1,.1,0x333)])],seat:[0,1.6,.2]})],
 ['dragon_montura','Dragón de monta','dragon_montura',[0x5aaa4a,GOLD],{hp:380,spd:16,fly:6},null]];
FLY.forEach(r=>{if(r[5])def(r[0],r[1],'vehiculo','vehicle',r[2],r[3],r[4],r[5],r[6]||{})});
/* ---------- armas: cuerpo a cuerpo ---------- */
function mel(p,o){const L=o.L,hd=o.hd||[],hz=.05;const b=[Bx(0,0,0,.06,.06,.5,o.hc||p.a)];if(o.blade)b.push(Bx(0,0,-.25-L/2,o.bw||.05,o.bh||.1,L,o.bc||STL));if(o.shaft)b.push(Bx(0,0,-.2-o.shaft/2,.06,.06,o.shaft,o.hc||p.a));hd.forEach(h=>b.push(h(p)));return{parts:[Pt('body',[0,0,0],b)],hand:[0,0,0],muzzle:[0,0,-.3-(o.tip||L||o.shaft||1)]}}
const MG={melee:{dmg:30,rate:2,ammoMax:0,spread:0,pellets:1,range:3.2,proj:'melee'}};const mg=(d,r,rg)=>({...MG.melee,dmg:d,rate:r,range:rg||3.2});
function W2(id,n,words,pal,g,b,heal){def(id,n,'arma','weapon',words,pal,{hp:0,spd:0,dmg:0},b,{g,hand:[0,0,0]})}
W2('hacha','Hacha','hacha hachuela',[0x8a5a36,STL],mg(45,1.6,3.2),p=>mel(p,{L:0,shaft:1.1,hd:[()=>Bx(0,.04,-1.15,.04,.5,.4,STL),()=>Bx(0,.04,-1.28,.04,.5,.15,0xe8eef4)],hc:0x8a5a36}));
W2('martillo','Martillo','martillo mazo maza',[0x8a5a36,0x777],mg(60,1.1,3),p=>mel(p,{L:0,shaft:1,hd:[()=>Bx(0,0,-1.1,.35,.35,.6,0x777)],hc:0x8a5a36}));
W2('lanza','Lanza','lanza pica jabalina',[0x8a5a36,STL],mg(40,1.5,4.4),p=>mel(p,{L:0,shaft:2.2,hd:[()=>Bx(0,0,-2.5,.1,.1,.4,STL)],hc:0x8a5a36,tip:2.5}));
W2('tridente','Tridente','tridente',[GOLD,GOLD],mg(42,1.5,4),p=>mel(p,{L:0,shaft:1.8,hd:[()=>Bx(0,0,-2.1,.35,.06,.06,GOLD),()=>Bx(-.17,0,-2.25,.04,.04,.35,GOLD),()=>Bx(.17,0,-2.25,.04,.04,.35,GOLD),()=>Bx(0,0,-2.28,.04,.04,.4,GOLD)],hc:GOLD,tip:2.3}));
W2('katana','Katana','katana',[0x222,STL],mg(52,2.6,3.6),p=>mel(p,{L:1.3,bh:.07,bw:.03,hc:0x222,bc:0xeef4fa,tip:1.4}));
W2('daga','Daga','daga puñal punal navaja',[0x8a5a36,STL],mg(24,4,2.2),p=>mel(p,{L:.5,bh:.08,hc:0x8a5a36}));
W2('cuchillo','Cuchillo','cuchillo',[0x333,STL],mg(20,4.4,2),p=>mel(p,{L:.4,bh:.07,hc:0x333}));
W2('garrote','Garrote','garrote palo bate porra tronco',[0x8a5a36,0x6a4020],mg(34,1.7,3),p=>mel(p,{L:0,shaft:1.1,hd:[()=>Bx(0,0,-1.1,.18,.18,.4,0x8a5a36)],hc:0x8a5a36}));
W2('pico','Pico','pico zapapico',[0x777,0x8a5a36],mg(40,1.6,3),p=>mel(p,{L:0,shaft:1,hd:[()=>Bx(0,0,-1.1,.05,.08,.9,0x888)],hc:0x8a5a36}));
W2('pala','Pala','pala',[0x777,0x8a5a36],mg(30,1.8,3),p=>mel(p,{L:0,shaft:1,hd:[()=>Bx(0,0,-1.2,.3,.04,.4,0x888)],hc:0x8a5a36}));
W2('motosierra','Motosierra','motosierra sierra',[0xe8903a,STL],mg(10,22,2.4),p=>mel(p,{L:.9,bh:.14,bw:.05,hc:p.m,bc:0xaaaaaa}));
W2('latigo','Látigo','latigo fusta',[0x5a3a22,0x333],mg(20,3,6),p=>mel(p,{L:0,shaft:3,hd:[],hc:0x5a3a22}));
W2('escoba','Escoba','escoba',[0x8a5a36,0xe8c050],mg(18,2.2,3),p=>mel(p,{L:0,shaft:1.4,hd:[()=>Bx(0,0,-1.55,.3,.3,.3,0xe8c050)],hc:0x8a5a36}));
W2('varita','Varita mágica','varita baston cetro bastón',[0x5a3a22,0xe8d0ff],{dmg:26,rate:3,ammoMax:90,spread:.01,pellets:1,range:90,proj:'hit',fx:'rayo'},p=>mel(p,{L:0,shaft:.6,hd:[()=>Bx(0,0,-.85,.1,.1,.1,0xffe94a)],hc:0x5a3a22,tip:.9}));
W2('guitarra','Guitarra','guitarra guitarra_electrica',[0xe0412f,WH],{dmg:12,rate:6,ammoMax:150,spread:.04,pellets:3,range:30,proj:'hit',fx:'explosivo'},p=>mel(p,{L:0,shaft:1,hd:[()=>Bx(0,0,.1,.5,.12,.6,p.m),()=>Bx(0,.08,-.5,.06,.02,1,0x222)],hc:0x333,tip:1}));
W2('balon','Balón','balon pelota_futbol pelota',[WH,0x222],{dmg:30,rate:1.4,ammoMax:30,spread:.01,pellets:1,range:80,proj:'rocket',splash:2.5},p=>({parts:[Pt('body',[0,0,0],[Bx(0,0,-.3,.4,.4,.4,WH),Bx(0,.1,-.3,.2,.2,.42,0x222),Bx(.1,-.1,-.3,.42,.2,.2,0x222)])],hand:[0,0,0],muzzle:[0,0,-.6]}));
W2('regalo','Regalo','regalo paquete obsequio',[RED,GOLD],{dmg:90,rate:.6,ammoMax:6,spread:0,pellets:1,range:60,proj:'rocket',splash:5},p=>({parts:[Pt('body',[0,0,0],[Bx(0,0,-.3,.5,.5,.5,p.m),Bx(0,0,-.3,.52,.1,.52,p.a),Bx(0,0,-.3,.1,.52,.52,p.a),Bx(0,.3,-.3,.2,.12,.1,p.a)])],hand:[0,0,0],muzzle:[0,0,-.6]}));
W2('tirachinas','Tirachinas','tirachinas honda resortera',[0x8a5a36,0x222],{dmg:15,rate:3,ammoMax:80,spread:.02,pellets:1,range:50,proj:'hit'},p=>({parts:[Pt('body',[0,0,0],[Bx(0,-.1,0,.06,.4,.06,p.m),Bx(-.1,.15,0,.05,.3,.05,p.m),Bx(.1,.15,0,.05,.3,.05,p.m),Bx(0,.2,.04,.2,.02,.02,p.a)])],hand:[0,0,0],muzzle:[0,.3,-.2]}));
W2('arco','Arco','arco flecha arco_flechas',[0x8a5a36,0xeeeeee],{dmg:36,rate:1.8,ammoMax:36,spread:.006,pellets:1,range:140,proj:'hit'},p=>({parts:[Pt('body',[0,0,0],[Bx(0,0,-.3,.05,1.3,.07,p.m),Bx(0,.55,-.45,.05,.2,.06,p.m),Bx(0,-.55,-.45,.05,.2,.06,p.m),Bx(0,0,-.2,.01,1.1,.01,0xeeeeee),Bx(0,0,-.5,.02,.02,.7,0xcc9966)])],hand:[0,0,0],muzzle:[0,0,-.9]}));
W2('ballesta','Ballesta','ballesta',[0x8a5a36,0x777],{dmg:60,rate:1,ammoMax:20,spread:.004,pellets:1,range:170,proj:'hit'},p=>({parts:[Pt('body',[0,0,0],[Bx(0,0,-.2,.08,.1,.8,p.m),Bx(0,0,-.5,.9,.05,.08,0x777),Bx(0,.08,-.4,.03,.04,.6,0xcc9966),Bx(0,-.15,.1,.07,.25,.09,0x333)])],hand:[0,0,0],muzzle:[0,.05,-.9]}));
W2('shuriken','Shuriken','shuriken estrella_ninja',[0x555,STL],{dmg:22,rate:5,ammoMax:90,spread:.02,pellets:1,range:60,proj:'hit'},p=>({parts:[Pt('body',[0,0,0],[Bx(0,0,-.3,.5,.03,.1,STL),Bx(0,0,-.3,.1,.03,.5,STL),Bx(0,0,-.3,.12,.04,.12,0x333)])],hand:[0,0,0],muzzle:[0,0,-.6]}));
W2('boomerang','Boomerang','boomerang',[0xd9a21f,0x8a5a36],{dmg:28,rate:2,ammoMax:40,spread:.01,pellets:1,range:60,proj:'hit'},p=>({parts:[Pt('body',[0,0,0],[Bx(-.2,0,-.3,.5,.04,.14,p.m),Bx(.18,0,-.45,.14,.04,.5,p.m)])],hand:[0,0,0],muzzle:[0,0,-.7]}));
W2('laser','Pistola láser','laser pistola_laser rayo_laser blaster',[0xcfd6de,0xff3a3a],{dmg:20,rate:6,ammoMax:150,spread:.005,pellets:1,range:140,proj:'hit',fx:'explosivo'},p=>gunModel(p,{len:.34,bar:.14,bw:.08,bh:.13,mag:0,id:'pistola'}));
W2('plasma','Rifle de plasma','plasma rifle_plasma',[0x6a7480,0x4ab0ff],{dmg:30,rate:5,ammoMax:120,spread:.015,pellets:1,range:130,proj:'rocket',splash:2.2,fx:'rayo'},p=>gunModel(p,{len:.8,bar:.4,bw:.1,bh:.16,mag:1,stock:1,id:'ametralladora'}));
W2('railgun','Railgun','railgun cañon_electrico',[0x9aa6b4,0xffe94a],{dmg:160,rate:.5,ammoMax:8,spread:0,pellets:1,range:400,proj:'hit',fx:'rayo'},p=>gunModel(p,{len:1,bar:.6,bw:.12,bh:.17,stock:1,scope:1,id:'francotirador'}));
W2('revolver','Revólver','revolver colt',[0x777,0x8a5a36],{dmg:34,rate:2,ammoMax:36,spread:.006,pellets:1,range:100,proj:'hit'},p=>gunModel(p,{len:.3,bar:.14,bw:.06,bh:.1,id:'pistola'}));
W2('minigun','Minigun','minigun ametralladora_giratoria',[0x555b66,0xf5c02a],{dmg:8,rate:30,ammoMax:600,spread:.06,pellets:1,range:100,proj:'hit'},p=>gunModel(p,{len:.9,bar:.5,bw:.16,bh:.18,mag:1,id:'ametralladora'}));
W2('rifle','Rifle','rifle carabina fusil',[0x8a5a36,0x777],{dmg:30,rate:3,ammoMax:60,spread:.01,pellets:1,range:150,proj:'hit'},p=>gunModel(p,{len:.8,bar:.46,bw:.07,bh:.12,stock:1,id:'escopeta'}));
W2('mortero','Mortero','mortero cañon_mano',[0x4a5a3a,0x333],{dmg:90,rate:.5,ammoMax:6,spread:.03,pellets:1,range:200,proj:'rocket',splash:7},p=>mel(p,{L:0,shaft:.8,hd:[()=>Bx(0,0,-.5,.28,.28,.8,0x4a5a3a)],hc:0x333,tip:.9}));
W2('canon','Cañón','canon canon_pirata',[0x2a2e35,0x8a5a36],{dmg:80,rate:.7,ammoMax:12,spread:.01,pellets:1,range:200,proj:'rocket',splash:5},p=>({parts:[Pt('body',[0,0,0],[Bx(0,0,-.5,.4,.4,1.2,0x2a2e35),Bx(0,0,-1.1,.5,.5,.2,0x2a2e35),Bx(0,-.3,-.2,.6,.3,.6,0x8a5a36)])],hand:[0,0,0],muzzle:[0,0,-1.25]}));
W2('hielo_pistola','Rayo congelante','rayo_congelante pistola_hielo',[0xbfe8ff,0x4ab0ff],{dmg:14,rate:8,ammoMax:150,spread:.04,pellets:1,range:40,proj:'flame',fx:'hielo'},p=>gunModel(p,{len:.4,bar:.2,bw:.1,bh:.14,id:'pistola'}));
W2('granada','Granada','granada',[0x4a5a3a,0x888],{dmg:70,rate:.9,ammoMax:8,spread:0,pellets:1,range:45,proj:'rocket',splash:5},p=>({parts:[Pt('body',[0,0,0],[Bx(0,0,-.3,.3,.4,.3,0x4a5a3a),Bx(0,.25,-.3,.1,.1,.1,0x888),Bx(.1,.3,-.3,.2,.04,.04,0xffd24a)])],hand:[0,0,0],muzzle:[0,0,-.5]}));
/* ---------- consumibles / comida ---------- */
function CS(id,n,cat,words,pal,heal,boxes,tr){def(id,n,cat,'consumable',words,pal,{hp:0,spd:0,dmg:0},p=>({parts:[Pt('body',[0,0,0],R(p,boxes))],hand:[0,.2,0]}),{heal,traits:tr||['curativo']})}
CS('manzana','Manzana','comida','manzana',[0xe0412f,0x3fa04a],25,[[0,.3,0,.5,.5,.5,'m'],[0,.62,0,.05,.16,.05,0x5a3a22],[.1,.62,0,.18,.03,.1,'a']]);
CS('banana','Banana','comida','banana platano banano',[0xf5d23a,0x6a4a1a],25,[[0,.15,0,.2,.2,.6,'m'],[0,.27,-.25,.2,.2,.3,'m'],[0,.1,.35,.1,.1,.1,'a']]);
CS('sandia','Sandía','comida','sandia melon',[0x3fa04a,0xe0412f],40,[[0,.35,0,.9,.7,.9,'m'],[0,.35,0,.92,.1,.92,0x1f6a2f],[0,.72,0,.5,.04,.5,'a']]);
CS('zanahoria','Zanahoria','comida','zanahoria',[0xf08a24,0x3fa04a],20,[[0,.35,0,.2,.7,.2,'m'],[0,.8,0,.2,.2,.2,'a'],[0,.95,0,.1,.12,.1,'a']]);
CS('pizza','Pizza','comida','pizza',[0xf5c02a,0xe0412f],45,[[0,.1,0,1,.14,1,0xd9a860],[0,.2,0,.9,.06,.9,'m'],[.2,.25,.1,.16,.05,.16,'a'],[-.2,.25,-.15,.16,.05,.16,'a'],[.1,.25,-.3,.16,.05,.16,'a'],[-.25,.25,.2,.16,.05,.16,'a']]);
CS('hamburguesa','Hamburguesa','comida','hamburguesa burger',[0xd9a860,0x6a3a1a],45,[[0,.1,0,.7,.2,.7,'m'],[0,.25,0,.78,.12,.78,'a'],[0,.34,0,.8,.06,.8,0x6fae4e],[0,.4,0,.7,.08,.7,0xe0412f],[0,.52,0,.7,.22,.7,'m']]);
CS('taco','Taco','comida','taco burrito',[0xf5d78a,0x6fae4e],35,[[0,.25,0,.7,.4,.3,'m'],[0,.3,0,.6,.4,.2,'a'],[0,.5,0,.5,.1,.3,0xe0412f]]);
CS('helado','Helado','comida','helado',[0xf4a8c8,0xd9a860],30,[[0,.3,0,.3,.6,.3,'a'],[0,.75,0,.5,.4,.5,'m'],[0,1.05,0,.35,.25,.35,WH]]);
CS('pastel','Pastel','comida','pastel torta tarta cumpleanos',[0xf4a8c8,0x8a4a2a],60,[[0,.25,0,1,.5,1,'a'],[0,.55,0,1.02,.12,1.02,'m'],[0,.9,0,.7,.4,.7,'a'],[0,1.12,0,.72,.1,.72,'m'],[0,1.3,0,.06,.28,.06,WH],[0,1.48,0,.06,.1,.06,0xffb02a]]);
CS('dona','Dona','comida','dona donut rosquilla',[0xf4a8c8,0xd9a860],35,[[0,.15,0,.7,.3,.7,'a'],[0,.31,0,.72,.08,.72,'m'],[0,.2,0,.2,.34,.2,0x5a3a22]]);
CS('galleta','Galleta','comida','galleta cookie',[0xc88a50,0x5a3a22],20,[[0,.1,0,.6,.1,.6,'m'],[.12,.17,.1,.1,.04,.1,'a'],[-.15,.17,-.1,.1,.04,.1,'a']]);
CS('pan','Pan','comida','pan baguette',[0xd9a860,0xb0802f],25,[[0,.2,0,.4,.35,1,'m'],[0,.4,0,.3,.06,.9,'a']]);
CS('queso','Queso','comida','queso',[0xf5d23a,0xd9a21f],25,[[0,.2,0,.8,.4,.6,'m'],[.2,.3,-.3,.14,.14,.02,'a'],[-.2,.15,-.3,.14,.14,.02,'a']]);
CS('huevo','Huevo','comida','huevo',[WH,0xf5d23a],15,[[0,.25,0,.35,.5,.35,'m'],[0,.55,0,.25,.1,.25,'m']]);
CS('sopa','Sopa','comida','sopa caldo guiso',[0xf08a24,0xcfd6de],40,[[0,.2,0,.8,.4,.8,'a'],[0,.4,0,.7,.04,.7,'m']]);
CS('cafe','Café','comida','cafe taza te',[0x6a3a1a,WH],20,[[0,.2,0,.4,.4,.4,'a'],[0,.4,0,.34,.03,.34,'m'],[.25,.22,0,.1,.2,.06,'a']]);
CS('pocion_vida','Poción de vida','magia','pocion pocion_vida elixir',[0xe0412f,0xbfe3f5],80,[[0,.3,0,.4,.5,.4,'m'],[0,.65,0,.14,.2,.14,'a'],[0,.78,0,.2,.08,.2,0x8a5a36]]);
CS('pocion_azul','Poción de energía','magia','pocion_energia pocion_mana pocion_azul',[0x2f7de0,0xbfe3f5],50,[[0,.3,0,.4,.5,.4,'m'],[0,.65,0,.14,.2,.14,'a'],[0,.78,0,.2,.08,.2,0x8a5a36]]);
CS('jeringa','Jeringa','objeto','jeringa vacuna inyeccion',[0xbfe3f5,0xe0412f],60,[[0,0,0,.1,.1,.6,'m'],[0,0,-.4,.02,.02,.3,0xcccccc],[0,0,.35,.2,.2,.04,'a']]);
CS('corazon','Corazón','magia','corazon',[0xe0412f,0xff8a9a],100,[[-.15,.4,0,.3,.3,.2,'m'],[.15,.4,0,.3,.3,.2,'m'],[0,.2,0,.5,.3,.2,'m'],[0,.05,0,.2,.15,.2,'m']]);
CS('hongo_curativo','Hongo mágico','magia','hongo_magico champinon',[0xe0412f,WH],55,[[0,.2,0,.2,.4,.2,'a'],[0,.5,0,.7,.2,.7,'m'],[.15,.62,.1,.12,.05,.12,WH],[-.2,.58,-.1,.12,.05,.12,WH]]);
CS('dinamita','Dinamita','arma','dinamita tnt explosivo',[RED,0x333],0,[[-.12,.35,0,.14,.7,.14,'m'],[.12,.35,0,.14,.7,.14,'m'],[0,.35,0,.14,.7,.14,'m'],[0,.4,0,.5,.1,.15,0x333],[0,.82,0,.03,.2,.03,0xffd24a]],['explosivo']);
BASES.dinamita.st.dmg=100;
/* ---------- objetos / escenarios / naturaleza ---------- */
const TH=(id,n,cat,words,pal,boxes,st,ex)=>S(id,n,cat,'thing',words,pal,{hp:80,...st},boxes,ex);
TH('arbol','Árbol','naturaleza','arbol roble',[0x3fa04a,0x8a5a36],[[0,1,0,.7,2,.7,'a'],[0,2.6,0,2.6,1.6,2.6,'m'],[0,3.7,0,1.8,1,1.8,shade(0x3fa04a,1.15)]]);
TH('pino','Pino','naturaleza','pino abeto conifera',[0x2f7a3a,0x6a4020],[[0,.6,0,.5,1.2,.5,'a'],[0,1.5,0,2.6,.8,2.6,'m'],[0,2.3,0,2,.8,2,'m'],[0,3.1,0,1.4,.8,1.4,'m'],[0,3.8,0,.7,.7,.7,'m']]);
TH('palmera','Palmera','naturaleza','palmera palma coco',[0x3fa04a,0x9a6b3a],[[0,1.5,0,.4,3,.4,'a'],[0,3.1,0,.7,.2,.7,0x6a4020],[0,3.3,0,2.8,.1,.5,'m'],[0,3.3,0,.5,.1,2.8,'m'],[1,3.1,1,1.4,.1,.4,'m'],[-1,3.1,-1,1.4,.1,.4,'m']]);
TH('cactus','Cactus','naturaleza','cactus',[0x3a8a4a,0xf08aa8],[[0,1,0,.6,2,.6,'m'],[.55,1.4,0,.7,.3,.3,'m'],[.8,1.8,0,.3,.9,.3,'m'],[-.5,1.0,0,.6,.3,.3,'m'],[-.75,1.4,0,.3,.7,.3,'m'],[0,2.05,0,.3,.1,.3,'a']]);
TH('flor','Flor','naturaleza','flor margarita rosa tulipan girasol',[0xf5d23a,0x3fa04a],[[0,.5,0,.08,1,.08,'a'],[0,1.05,0,.4,.14,.4,0x8a4a1a],[.3,1.05,0,.3,.1,.2,'m'],[-.3,1.05,0,.3,.1,.2,'m'],[0,1.05,.3,.2,.1,.3,'m'],[0,1.05,-.3,.2,.1,.3,'m']]);
TH('hongo','Hongo','naturaleza','hongo seta',[0xe0412f,WH],[[0,.5,0,.5,1,.5,'a'],[0,1.2,0,1.8,.5,1.8,'m'],[.5,1.35,.3,.3,.1,.3,WH],[-.5,1.35,-.3,.3,.1,.3,WH],[0,1.45,-.5,.3,.1,.3,WH]]);
TH('roca','Roca','naturaleza','roca piedra peña peñasco',[0x8b9099,0x6a6e77],[[0,.5,0,1.8,1,1.6,'m'],[.4,1.1,.1,1,.7,.9,'a'],[-.6,.3,.5,.8,.6,.6,'m']],{hp:300});
TH('cristal','Cristal','naturaleza','cristal gema cuarzo',[0x8fe6ff,0xffffff],[[0,.8,0,.6,1.6,.6,'m'],[.5,.5,.2,.4,1,.4,'a'],[-.45,.4,-.2,.4,.8,.4,'m'],[0,1.7,0,.3,.3,.3,WH]]);
TH('fogata','Fogata','naturaleza','fogata hoguera fuego llama',[0xff7a1a,0xffd24a],[[-.4,.1,0,.2,.2,1,0x6a4020],[.4,.1,0,.2,.2,1,0x6a4020],[0,.1,.3,1,.2,.2,0x6a4020],[0,.5,0,.6,.7,.6,'m'],[0,.7,0,.35,.7,.35,'a'],[0,1.1,0,.15,.4,.15,WH]],{hp:50});
TH('hielo_bloque','Bloque de hielo','naturaleza','hielo iceberg bloque_hielo',[0xbfe8ff,0xffffff],[[0,.9,0,1.8,1.8,1.8,'m'],[.3,2,0,1,.8,1,'a'],[-.9,.4,.8,.8,.8,.8,'m']],{hp:200});
TH('volcan','Volcán','naturaleza','volcan',[0x6a4a3a,0xff6a1a],[[0,.8,0,7,1.6,7,'m'],[0,2,0,5,1,5,'m'],[0,3,0,3,1,3,'m'],[0,3.6,0,1.8,.3,1.8,'a'],[0,4.1,0,.8,.8,.8,0xffd24a]],{hp:600});
TH('arcoiris','Arcoíris','naturaleza','arcoiris',[0xe0412f,0x2f7de0],[...[0xe0412f,0xf08a24,0xf5d23a,0x3fa04a,0x2f7de0,0x7a2aa0].flatMap((c,i)=>[[-3.4+i*.0,1.8+i*0,0,.01,.01,.01,c]]).slice(0,0),...[0xe0412f,0xf08a24,0xf5d23a,0x3fa04a,0x2f7de0,0x7a2aa0].flatMap((c,i)=>[[-3.2,1+(i*0),0,.01,.01,.01,c]]).slice(0,0),[-3,1.2,0,.5,2.4,.4,0xe0412f],[3,1.2,0,.5,2.4,.4,0xe0412f],[-2.5,2.6,0,.5,.7,.4,0xf5d23a],[2.5,2.6,0,.5,.7,.4,0xf5d23a],[-1.5,3.4,0,1.6,.5,.4,0x3fa04a],[1.5,3.4,0,1.6,.5,.4,0x3fa04a],[0,3.7,0,1.8,.5,.4,0x2f7de0]],{hp:100});
TH('nube','Nube','naturaleza','nube',[0xf4f8ff,0xd6e4f5],[[0,2,0,2.6,.9,1.6,'m'],[-.9,2.4,0,1.4,.8,1.2,'m'],[.8,2.5,.1,1.6,.9,1.3,'a'],[0,2.8,0,1.4,.6,1,'m']],{hp:40});
TH('sol','Sol','espacio','sol',[0xffd24a,0xff9a1a],[[0,2.5,0,2,2,2,'m'],[0,2.5,0,2.6,.5,.5,'a'],[0,2.5,0,.5,2.6,.5,'a'],[0,2.5,0,.5,.5,2.6,'a']]);
TH('luna','Luna','espacio','luna',[0xe8eaf0,0xb8bcc8],[[0,2.5,0,2,2,2,'m'],[.5,2.8,-1.01,.5,.5,.05,'a'],[-.4,2.2,-1.01,.7,.6,.05,'a']]);
TH('estrella','Estrella','espacio','estrella',[0xffe94a,0xffb02a],[[0,2,0,1.4,1.4,.5,'m'],[0,2,0,.5,2.4,.5,'a'],[0,2,0,2.4,.5,.5,'a']]);
TH('planeta','Planeta','espacio','planeta saturno tierra mundo',[0x2f7de0,0x3fa04a],[[0,2.5,0,2.6,2.6,2.6,'m'],[.4,3,.4,1.5,1.2,1.5,'a'],[0,2.5,0,4.2,.1,4.2,0xe8c080]]);
TH('agujero_negro','Agujero negro','espacio','agujero_negro',[0x111122,0x7a2aa0],[[0,2.5,0,1.6,1.6,1.6,'m'],[0,2.5,0,4,.1,4,'a'],[0,2.5,0,3,.2,3,0xff6a1a]]);
TH('meteorito','Meteorito','espacio','meteorito asteroide cometa',[0x5a4a3a,0xff6a1a],[[0,1,0,1.6,1.4,1.6,'m'],[.5,1.6,.2,.8,.6,.8,'a'],[-1,.8,1,.7,.6,1.4,0xff9a3a]],{hp:200});
TH('banco','Banco','mueble','banco banca',[0x8a5a36,0x333],[[0,.5,0,2,.14,.6,'m'],[0,.9,.3,2,.6,.1,'m'],[-.85,.25,0,.12,.5,.5,'a'],[.85,.25,0,.12,.5,.5,'a']]);
TH('mesa','Mesa','mueble','mesa escritorio',[0x8a5a36,0x6a4020],[[0,.8,0,2,.12,1.2,'m'],[-.9,.4,-.5,.12,.8,.12,'a'],[.9,.4,-.5,.12,.8,.12,'a'],[-.9,.4,.5,.12,.8,.12,'a'],[.9,.4,.5,.12,.8,.12,'a']]);
TH('silla','Silla','mueble','silla',[0x8a5a36,0x6a4020],[[0,.5,0,.7,.1,.7,'m'],[0,1,.3,.7,.8,.08,'m'],[-.3,.25,-.3,.08,.5,.08,'a'],[.3,.25,-.3,.08,.5,.08,'a'],[-.3,.25,.3,.08,.5,.08,'a'],[.3,.25,.3,.08,.5,.08,'a']]);
TH('cama','Cama','mueble','cama',[0xe0412f,WH],[[0,.35,0,1.6,.4,2.4,0x8a5a36],[0,.65,.1,1.5,.25,2.1,'a'],[0,.75,-.7,1,.2,.5,WH],[0,.9,1.15,1.6,.8,.1,0x8a5a36]]);
TH('sofa','Sofá','mueble','sofa sillon',[0x2f7de0,0x1f5ab0],[[0,.4,0,2.4,.5,1,'m'],[0,.95,.4,2.4,.8,.25,'a'],[-1.1,.7,0,.3,.5,1,'a'],[1.1,.7,0,.3,.5,1,'a']]);
TH('tv','Televisor','objeto','tv television pantalla',[0x1b1f27,0x4ab0ff],[[0,1,0,1.8,1.1,.15,'m'],[0,1,-.08,1.6,.9,.03,'a'],[0,.4,0,.5,.1,.4,'m'],[0,.2,0,.2,.3,.1,'m']]);
TH('computadora','Computadora','objeto','computadora ordenador pc laptop',[0x9aa6b4,0x4ab0ff],[[0,.7,0,1.2,.8,.1,'m'],[0,.7,-.06,1.1,.7,.03,'a'],[0,.1,.1,1.2,.1,.8,'m'],[0,.2,.3,1,.04,.5,0x333]]);
TH('piano','Piano','musica','piano',[0x1b1f27,WH],[[0,.9,0,2.4,.8,1.2,'m'],[0,.55,-.7,2.2,.1,.4,WH],[0,.62,-.7,1.6,.05,.3,0x222],[-1,.25,.4,.12,.5,.12,'m'],[1,.25,.4,.12,.5,.12,'m'],[0,1.5,.4,2.4,.8,.1,'m']]);
TH('tambor','Tambor','musica','tambor bateria',[0xe0412f,WH],[[0,.5,0,.9,.8,.9,'m'],[0,.92,0,.95,.06,.95,WH],[0,.5,0,.95,.1,.95,'a']]);
TH('globo','Globo','objeto','globo',[0xe0412f,0x333],[[0,2,0,1,1.2,1,'m'],[0,2.7,0,.5,.4,.5,'m'],[0,1.2,0,.02,1.2,.02,0x888]],{hp:10});
TH('regalo_caja','Caja de regalo','objeto','caja_regalo paquete_regalo',[0xe0412f,GOLD],[[0,.5,0,1,1,1,'m'],[0,.5,0,1.03,1.03,.2,'a'],[0,.5,0,.2,1.03,1.03,'a'],[0,1.1,0,.5,.2,.2,'a']]);
TH('cofre','Cofre','objeto','cofre tesoro baul',[0x8a5a36,GOLD],[[0,.4,0,1.4,.8,.9,'m'],[0,.9,0,1.4,.3,.9,'m'],[0,.7,-.46,.2,.3,.05,'a'],[0,.5,0,1.42,.1,.92,'a']]);
TH('trono','Trono','mueble','trono',[GOLD,RED],[[0,.5,0,1.4,.5,1.2,'m'],[0,1.7,.5,1.4,2.4,.25,'m'],[-.7,.9,0,.2,.8,1,'m'],[.7,.9,0,.2,.8,1,'m'],[0,1.5,0,1.1,.12,1,'a'],[0,3,.5,.4,.4,.2,'a']]);
TH('estatua','Estatua','objeto','estatua monumento escultura',[0x9aa0aa,0x777],[[0,.5,0,1.8,1,1.8,'a'],[0,2,0,.8,2,.6,'m'],[0,3.4,0,.6,.7,.6,'m'],[-.6,2.2,0,.3,1.6,.3,'m'],[.6,2.2,0,.3,1.6,.3,'m']],{hp:400});
TH('fuente','Fuente','objeto','fuente',[0x9aa0aa,0x4ab0ff],[[0,.3,0,3,.6,3,'m'],[0,.65,0,2.6,.1,2.6,'a'],[0,1.2,0,.4,1.2,.4,'m'],[0,1.9,0,1.6,.2,1.6,'m'],[0,2.1,0,1.2,.1,1.2,'a']]);
TH('farola','Farola','objeto','farola lampara_calle poste',[0x333b47,0xfff2a8],[[0,2,0,.2,4,.2,'m'],[0,4.1,0,.4,.5,.4,'a'],[0,4.4,0,.6,.1,.6,'m']]);
TH('semaforo','Semáforo','objeto','semaforo',[0x333b47,0xe0412f],[[0,2,0,.2,4,.2,'m'],[0,4,0,.5,1.3,.4,'m'],[0,4.4,-.21,.28,.28,.04,'a'],[0,4,-.21,.28,.28,.04,0xf5d23a],[0,3.6,-.21,.28,.28,.04,0x3fa04a]]);
TH('columpio','Columpio','objeto','columpio',[0xe0412f,0x333],[[-1.2,1.2,0,.14,2.4,.14,'m'],[1.2,1.2,0,.14,2.4,.14,'m'],[0,2.4,0,2.6,.14,.14,'m'],[-.4,1.2,0,.03,2.2,.03,'a'],[.4,1.2,0,.03,2.2,.03,'a'],[0,.4,0,.9,.08,.4,0x8a5a36]]);
TH('tobogan','Tobogán','objeto','tobogan resbaladilla',[0xf5c02a,0x2f7de0],[[0,1.5,.8,1,.1,.1,'a'],[-.5,1.5,.8,.1,3,.1,'m'],[.5,1.5,.8,.1,3,.1,'m'],[0,3,.8,1,.1,1,'a'],[0,1.5,-.4,.8,.1,3,'m'],[-.45,1.7,-.4,.1,.4,3,'m'],[.45,1.7,-.4,.1,.4,3,'m']]);
TH('noria','Noria','objeto','noria rueda_la_fortuna',[0xe0412f,0x2f7de0],[[0,5,0,.4,.4,.4,'a'],[0,5,0,8,.2,.2,'m'],[0,5,0,.2,8,.2,'m'],[-2.8,7.8,0,.2,.2,.2,'m'],[0,9,0,1,.7,.7,'a'],[0,1,0,.4,2,.4,0x333],[4,5,0,1,.7,.7,'a'],[-4,5,0,1,.7,.7,'a'],[0,1,0,5,.2,.6,0x333]],{hp:300});
TH('molino','Molino de viento','edificio','molino',[0xf1e6d2,0x8a5a36],[[0,2,0,3,4,3,'m'],[0,4.3,0,3.4,.6,3.4,'a'],[0,5,0,2,1,2,'a'],[0,4.4,-1.6,.3,3.6,.1,'a'],[0,4.4,-1.6,3.6,.3,.1,'a']]);
TH('puerta_magica','Puerta mágica','magia','puerta_magica arco_magico',[0x7a2aa0,0x4ab0ff],[[-1.4,2,0,.5,4,.6,0x333b47],[1.4,2,0,.5,4,.6,0x333b47],[0,4.2,0,3.4,.5,.6,0x333b47],[0,2,0,2.3,3.9,.1,'m'],[0,2,0,1.4,3,.12,'a']],{hp:200});
TH('totem','Tótem','objeto','totem',[0x8a5a36,0xe0412f],[[0,1,0,1,2,1,'m'],[0,2.5,0,1,1,1,'a'],[0,3.5,0,1,1,1,0x3fa04a],[0,4.3,0,1.6,.4,.4,'a']],{hp:200});
TH('lapida','Lápida','objeto','lapida tumba cementerio',[0x8b9099,0x555],[[0,.7,0,1,1.4,.25,'m'],[0,1.5,0,.8,.3,.25,'m'],[0,.7,-.14,.1,.6,.03,'a'],[0,.9,-.14,.4,.1,.03,'a']]);
TH('ataud','Ataúd','objeto','ataud',[0x5a3a22,0x333],[[0,.5,0,1,.5,2.2,'m'],[0,.78,0,.8,.06,2,'a']]);
TH('barril','Barril','objeto','barril tonel',[0x8a5a36,0x777],[[0,.6,0,1,1.2,1,'m'],[0,.3,0,1.04,.1,1.04,'a'],[0,.9,0,1.04,.1,1.04,'a']],{hp:60});
TH('caja','Caja','objeto','caja cajon cubo',[0xc89a5a,0x8a5a36],[[0,.6,0,1.2,1.2,1.2,'m'],[0,.6,0,1.24,.14,1.24,'a'],[0,.6,0,.14,1.24,1.24,'a']],{hp:60});
TH('escalera','Escalera','objeto','escalera',[0x8a5a36,0x6a4020],[[-.4,1.5,0,.1,3,.1,'m'],[.4,1.5,0,.1,3,.1,'m'],...[.3,.8,1.3,1.8,2.3,2.8].map(y=>[0,y,0,.8,.08,.1,'a'])],{hp:50});
TH('puerta','Puerta','objeto','puerta',[0x8a5a36,GOLD],[[0,1.1,0,1.2,2.2,.15,'m'],[.4,1.1,-.1,.1,.1,.06,'a']]);
TH('espejo','Espejo','objeto','espejo',[0x8fe6ff,GOLD],[[0,1.2,0,1,1.8,.1,'a'],[0,1.2,-.06,.84,1.64,.03,'m']]);
TH('reloj','Reloj','objeto','reloj reloj_pared',[WH,0x333],[[0,1.2,0,1.2,1.2,.2,'m'],[0,1.2,-.11,.08,.5,.03,'a'],[.1,1.2,-.11,.3,.06,.03,'a']]);
TH('libro','Libro','objeto','libro cuaderno',[0x8a2a2a,0xf5ead0],[[0,.15,0,.7,.3,.9,'m'],[.04,.15,0,.64,.24,.84,'a']]);
TH('moneda','Moneda','objeto','moneda oro dinero billete',[GOLD,0xfff2a8],[[0,.6,0,.8,.8,.1,'m'],[0,.6,-.06,.5,.5,.04,'a']],{hp:10});
TH('diamante','Diamante','objeto','diamante brillante joya',[0x8fe6ff,0xffffff],[[0,.8,0,.7,.7,.7,'m'],[0,1.3,0,.5,.4,.5,'a'],[0,.3,0,.4,.4,.4,'m']],{hp:50});
TH('corona','Corona','objeto','corona',[GOLD,RED],[[0,.2,0,.8,.3,.8,'m'],[-.3,.5,-.3,.14,.3,.14,'m'],[.3,.5,-.3,.14,.3,.14,'m'],[-.3,.5,.3,.14,.3,.14,'m'],[.3,.5,.3,.14,.3,.14,'m'],[0,.3,-.41,.14,.14,.03,'a']]);
TH('trofeo','Trofeo','objeto','trofeo copa premio',[GOLD,0x555],[[0,.2,0,.7,.4,.7,'a'],[0,.6,0,.2,.5,.2,'m'],[0,1.1,0,.8,.7,.6,'m'],[-.5,1.1,0,.15,.4,.1,'m'],[.5,1.1,0,.15,.4,.1,'m']]);
TH('llave','Llave','objeto','llave',[GOLD,0xfff2a8],[[0,.9,0,.1,1.6,.1,'m'],[0,1.8,0,.5,.5,.1,'m'],[.2,.3,0,.3,.1,.1,'m'],[.2,.55,0,.3,.1,.1,'m']],{hp:30});
TH('bandera','Bandera','objeto','bandera estandarte',[0xe0412f,WH],[[0,2,0,.12,4,.12,0x8a5a36],[.9,3.5,0,1.8,1.1,.05,'m'],[.9,3.5,0,1.8,.35,.06,'a']]);
TH('tienda_campana','Tienda de campaña','objeto','tienda_campana carpa_camping',[0xe8903a,0x2f7de0],[[0,.8,0,3,1.6,.1,'m'],[-.7,.8,0,.1,1.6,3,'m'],[.7,.8,0,.1,1.6,3,'m'],[0,1.5,0,.3,.3,3,'a'],[0,.6,-1.52,.9,1.2,.05,0x222]]);
TH('ancla','Ancla','objeto','ancla',[0x333b47,0x555],[[0,1,0,.2,2,.2,'m'],[0,1.9,0,.8,.2,.2,'m'],[0,.3,0,1.4,.2,.2,'m'],[-.7,.5,0,.2,.5,.2,'m'],[.7,.5,0,.2,.5,.2,'m'],[0,2.2,0,.4,.4,.2,'a']]);
TH('paraguas','Paraguas','objeto','paraguas sombrilla',[0xe0412f,0x555],[[0,1,0,.06,2,.06,'a'],[0,2,0,2.2,.2,2.2,'m'],[0,2.2,0,1.2,.2,1.2,'m'],[0,2.35,0,.3,.2,.3,'m']]);
TH('lampara','Lámpara','objeto','lampara luz bombilla',[0xfff2a8,0x333],[[0,.05,0,.6,.1,.6,'a'],[0,.7,0,.06,1.3,.06,'a'],[0,1.5,0,.7,.5,.7,'m']]);
TH('muneco_nieve','Muñeco de nieve','naturaleza','muneco_nieve hombre_nieve',[WH,0xf08a24],[[0,.6,0,1.4,1.2,1.4,'m'],[0,1.6,0,1,.9,1,'m'],[0,2.35,0,.7,.7,.7,'m'],[0,2.35,-.45,.08,.08,.3,'a'],[-.15,2.5,-.36,.08,.08,.04,0x111111],[.15,2.5,-.36,.08,.08,.04,0x111111],[0,2.8,0,.6,.1,.6,0x222],[0,3,0,.4,.4,.4,0x222]]);
TH('calabaza','Calabaza','naturaleza','calabaza',[0xf08a24,0x3fa04a],[[0,.5,0,1.3,1,1.3,'m'],[0,1.05,0,.15,.25,.15,'a'],[-.25,.6,-.66,.2,.2,.03,0x222],[.25,.6,-.66,.2,.2,.03,0x222],[0,.3,-.66,.5,.14,.03,0x222]],{hp:60});
TH('nido','Nido','naturaleza','nido',[0x8a5a36,0xf4f0e0],[[0,.2,0,1.2,.4,1.2,'m'],[0,.35,0,.8,.1,.8,0x6a4020],[-.2,.45,0,.22,.25,.22,'a'],[.2,.45,.1,.22,.25,.22,'a']],{hp:20});
TH('telarana','Telaraña','naturaleza','telarana red',[0xeeeeee,0xcccccc],[[0,2,0,3,.05,.05,'m'],[0,2,0,.05,3,.05,'m'],[0,2,0,2.2,.04,.04,'a'],[0,2,0,.04,2.2,.04,'a'],[0,2,0,1.2,1.2,.03,'m']],{hp:20});
TH('dado','Dado','deporte','dado',[WH,0x222],[[0,.6,0,1.2,1.2,1.2,'m'],[0,1.22,0,.3,.04,.3,'a'],[-.3,.9,-.61,.2,.2,.03,'a'],[.3,.3,-.61,.2,.2,.03,'a']]);
TH('portatil_pelota','Pelota','deporte','pelota esfera bola',[0xe0412f,WH],[[0,.5,0,1,1,1,'m'],[0,.5,0,1.02,.2,1.02,'a']],{hp:30});
TH('red_voley','Red de voleibol','deporte','red porteria',[WH,0x333],[[-2,1.2,0,.12,2.4,.12,'a'],[2,1.2,0,.12,2.4,.12,'a'],[0,1.9,0,4,.8,.04,'m']]);
TH('catapulta','Catapulta','arma','catapulta trebuchet',[0x8a5a36,0x6a4020],[[0,.4,0,2,.4,3,'m'],[-.8,1,0,.2,1.4,.2,'a'],[.8,1,0,.2,1.4,.2,'a'],[0,1.9,-.2,.2,.2,3.2,'a'],[0,2,-1.7,.8,.1,.8,'m']],{hp:150});
TH('espantapajaros','Espantapájaros','objeto','espantapajaros',[0xd9a860,0x4a7ac0],[[0,1.3,0,.2,2.6,.2,0x6a4020],[0,2,0,2.2,.2,.2,0x6a4020],[0,2.5,0,.5,.5,.5,'m'],[0,2.85,0,.9,.1,.9,0x6a4020],[0,2.1,0,.7,.9,.3,'a']]);
TH('buzon','Buzón','objeto','buzon',[0x2f7de0,0xf5d23a],[[0,.5,0,.2,1,.2,'a'],[0,1.2,0,.8,.7,.6,'m'],[0,1.25,-.31,.4,.1,.03,'a']]);
TH('hidrante','Hidrante','objeto','hidrante',[0xe0412f,0xf5d23a],[[0,.4,0,.5,.8,.5,'m'],[0,.9,0,.6,.14,.6,'m'],[.34,.5,0,.2,.2,.2,'a'],[-.34,.5,0,.2,.2,.2,'a']],{hp:90});
TH('robot_cubo','Cubo','objeto','cubo bloque',[0x8fe6ff,0xffffff],[[0,.75,0,1.5,1.5,1.5,'m'],[0,.75,0,1.52,.2,1.52,'a']]);
TH('torre_agua','Torre de agua','edificio','torre_agua tanque_agua',[0x8b9099,0x2f7de0],[[-1,1.5,-1,.2,3,.2,'m'],[1,1.5,-1,.2,3,.2,'m'],[-1,1.5,1,.2,3,.2,'m'],[1,1.5,1,.2,3,.2,'m'],[0,3.8,0,3,1.6,3,'a'],[0,4.8,0,3.2,.3,3.2,'m']],{hp:250});
/* ---------- edificios ---------- */
function stack(p,L,o){const b=[];let y=0,mx=0;L.forEach(([w,h,d,c,e])=>{b.push(Bx(0,y+h/2,0,w,h,d,RC(p,c)));y+=h;mx=Math.max(mx,w)});
 if(o&&o.win){for(let k=0;k<(o.win);k++){b.push(Bx(-L[0][0]*.3,1.5+k*2,-L[0][2]/2-.03,.8,.9,.08,0x9fd4f0),Bx(L[0][0]*.3,1.5+k*2,-L[0][2]/2-.03,.8,.9,.08,0x9fd4f0))}}
 if(o&&o.door)b.push(Bx(0,.9,-L[0][2]/2-.03,1.1,1.8,.1,o.door));
 if(o&&o.top)b.push(...o.top(y));return{parts:[Pt('body',[0,0,0],b)]}}
const ST=(id,n,words,pal,L,o,hp)=>def(id,n,'edificio','struct',words,pal,{hp:hp||300},p=>stack(p,L,o));
ST('cabana','Cabaña','cabana choza bohio rancho',[0x9a6b3a,0x6a3a22,0x4a2a12],[[5,2.6,5,'m'],[5.6,.5,5.6,'a'],[4,.5,4,'a'],[2.4,.5,2.4,'a']],{door:0x4a2a12,win:1});
ST('rascacielos','Rascacielos','rascacielos edificio_alto',[0x7aa0c0,0x5a7a9a,0x20242b],[[9,6,9,'m'],[8,12,8,'m'],[6,10,6,'a'],[3,6,3,'a'],[.4,5,.4,'d']],{win:6,door:0x20242b},600);
ST('faro','Faro','faro',[WH,RED,0x20242b],[[5,3,5,'m'],[4,3,4,'a'],[3.6,3,3.6,'m'],[3.2,3,3.2,'a'],[3.6,1.4,3.6,0xfff2a8],[4.2,.6,4.2,'d'],[1.2,1,1.2,'a']],{door:0x4a2a12},400);
ST('iglesia','Iglesia','iglesia catedral capilla',[0xe8dcc0,0x8a4a2a,0x333],[[8,5,12,'m'],[8.6,.8,12.6,'a']],{door:0x4a2a12,win:2,top:y=>[Bx(0,y+2.5,5,3,5,3,0xe8dcc0),Bx(0,y+5.4,5,3.4,.8,3.4,0x8a4a2a),Bx(0,y+6.6,5,.3,1.6,.3,GOLD),Bx(0,y+6.8,5,1.2,.3,.3,GOLD)]},500);
ST('templo','Templo','templo pagoda santuario',[0xd9533b,0xf5d23a,0x333],[[8,1,8,0x777],[6,3,6,'m'],[9,.5,9,'a'],[5,2.2,5,'m'],[8,.5,8,'a'],[3.6,1.8,3.6,'m'],[6,.5,6,'a'],[1,1,1,'a']],{door:0x222},500);
ST('granero','Granero','granero establo',[0xc0392b,WH,0x333],[[8,4,10,'m'],[8.4,.5,10.4,'a'],[5,1.4,10.4,'m'],[2,1,10.4,'m']],{door:WH},350);
ST('hospital','Hospital','hospital clinica',[WH,0xe0412f,0x4a9ac0],[[12,6,8,'m'],[6,3,6,'a']],{win:2,door:0x4a9ac0,top:y=>[Bx(0,y+1.2,0,2,2,.4,0xe0412f),Bx(0,y+1.2,0,.6,3,.4,0xe0412f)]},500);
ST('escuela','Escuela','escuela colegio',[0xe8c050,0xc0392b,0x333],[[12,4,7,'m'],[12.6,.6,7.6,'a'],[3,2,3,'m']],{win:2,door:0x4a2a12},400);
ST('tienda','Tienda','tienda supermercado almacen',[0x4ab0a0,0xf5d23a,0x333],[[8,3.4,6,'m'],[8.6,.8,6.6,'a']],{win:1,door:0x333},300);
ST('gasolinera','Gasolinera','gasolinera',[WH,0xe0412f,0x333],[[10,.4,6,0x555],[.4,4,.4,'m'],[10,.8,6.4,'a']],{},300);
ST('estadio','Estadio','estadio coliseo',[0xb9c3cc,0x3fa04a,0x333],[[16,.5,16,'a'],[18,4,18,'m'],[13,.6,13,'a']],{},800);
ST('puente','Puente','puente',[0x9aa0aa,0x777,0x333],[[16,1,4,'m'],[16,.6,.4,'a']],{},400);
ST('carcel','Cárcel','carcel prision',[0x777,0x333,0x111],[[8,4,8,'m'],[8.6,.6,8.6,'a']],{door:0x111,win:1},500);
ST('bunker','Búnker','bunker refugio_antiaereo',[0x6a7a4a,0x4a5a3a,0x222],[[8,2.4,8,'m'],[7,.6,7,'a'],[2,.8,.6,0x111]],{},800);
ST('fabrica','Fábrica','fabrica industria',[0x8a6a5a,0x555,0x333],[[12,5,8,'m'],[12.4,.5,8.4,'a']],{win:1,door:0x333,top:y=>[Bx(-4,y+3,0,1.6,6,1.6,'a'==='a'?0x555:0),Bx(-4,y+6.2,0,2,.5,2,0x333),Bx(0,y+.8,0,6,1.6,6,0x777)]},500);
ST('iglu','Iglú','iglu',[0xeaf4ff,0xbfe3f5,0x222],[[7,1.4,7,'m'],[5.6,1.4,5.6,'m'],[3.6,1.2,3.6,'m'],[1.6,.8,1.6,'a']],{door:0x222},300);
ST('carpa_circo','Carpa de circo','carpa circo',[0xe0412f,WH,0x333],[[8,2,8,'m'],[6.6,1.6,6.6,'a'],[5,1.4,5,'m'],[3.4,1.2,3.4,'a'],[1.6,1,1.6,'m'],[.15,2,.15,0x8a5a36]],{door:0x222},300);
ST('mansion','Mansión','mansion palacio',[0xf1e6d2,0xa0522d,0x333],[[14,5,8,'m'],[14.6,.7,8.6,'a'],[10,.7,6,'m'],[4,2,4,'a']],{door:0x4a2a12,win:2},500);
ST('hangar','Hangar','hangar',[0x9aa6b4,0x6a7480,0x222],[[12,5,16,'m'],[12.6,.6,16.6,'a'],[8,.6,16.6,'m']],{door:0x222},500);
ST('torre_eiffel','Torre Eiffel','torre_eiffel eiffel torre_hierro',[0x6a5a4a,0x8a7a6a,0x222],[[10,2,10,'m'],[7,3,7,'a'],[5,3,5,'m'],[3.4,3,3.4,'a'],[2,3,2,'m'],[1.2,3,1.2,'a'],[.6,3,.6,'m'],[.2,2,.2,'a']],{},600);
ST('piramide_maya','Pirámide maya','piramide_maya zigurat',[0x8a9a7a,0x6a7a5a,0x222],[[12,2,12,'m'],[10,2,10,'a'],[8,2,8,'m'],[6,2,6,'a'],[4,2,4,'m'],[2.4,1.4,2.4,'a']],{},600);
ST('arco_triunfo','Arco','arco_triunfo arco_piedra',[0xd8d0c0,0xb8b0a0,0x222],[[1.5,6,3,'m']],{top:y=>[Bx(5,3,0,1.5,6,3,0xd8d0c0),Bx(2.5,y+.5,0,8,1.4,3.4,0xb8b0a0)]},500);
ST('nave_base','Base espacial','base_espacial estacion',[0xcfd6de,0x2f7de0,0x222],[[8,2,8,'m'],[6,1.6,6,'a'],[2,3,2,'m']],{top:y=>[Bx(0,y+.3,0,8,.2,.8,0x4ab0ff),Bx(0,y+.3,0,.8,.2,8,0x4ab0ff),Bx(0,y+1.6,0,2.4,1.2,2.4,GLS)]},500);
ST('puesto','Puesto vigía','puesto_vigia atalaya',[0x8a5a36,0x6a4020,0x222],[[1,4,1,'m'],[4,.4,4,'a'],[3.4,1.6,3.4,'m'],[4.4,.5,4.4,'a']],{},250);
/* torretas (estructuras que disparan) */
def('torreta','Torreta','arma','struct','torreta cañon_torre ametralladora_fija',[0x6a7480,0xe0412f,0x222],{hp:260},p=>({parts:[Pt('body',[0,0,0],[Bx(0,.3,0,1.8,.6,1.8,p.m),Bx(0,.9,0,1,.7,1,p.a),Bx(0,1,-.8,.2,.2,1.4,0x20242b)])],muzzle:[0,1,-1.5]}),{gun:{dmg:14,rate:6,ammoMax:999,spread:.02,pellets:1,range:60,proj:'hit'}});
