/* ===== léxico 4: bestiario épico (52 tipos × 12 variantes) ===== */
const VARS=[['igneo','Ígneo','ignea',0xd2461a,0xffa21a,'fuego'],['glacial','Glacial','glacial',0x8fd0f0,0xffffff,'hielo'],['ponzonoso','Ponzoñoso','ponzonosa',0x5aa02a,0x9b3df0,'veneno'],['umbrio','Umbrío','umbria',0x2a2236,0x7a4acf,null],['selvatico','Selvático','selvatica',0x2f7a3a,0xc8a030,null],['aureo','Áureo','aurea',0xe0b030,0xfff0a0,null],['carmesi','Carmesí','carmesi',0x9a1424,0x2a0a10,null],['tempestuoso','Tempestuoso','tempestuosa',0x4a5a7a,0xf5d83a,'rayo'],['oseo','Óseo','osea',0xe8e0c8,0x8a8470,null],['cristalino','Cristalino','cristalina',0x7ad0e0,0xe0f8ff,null],['abisal','Abisal','abisal',0x1a3a5a,0x3affd0,null],['desertico','Desértico','desertica',0xc8a060,0x8a5a30,null]];
const BEST=[ // clave,Nombre,tipo,opts,hp,dmg,spd,color
['behemot','Behemot','q',{len:2.6,h:1.5,lg:.9,horns:'A',tusk:1,teeth:1,tail:1.2},420,42,5,0x6a5a4a],
['sabueso_infernal','Sabueso infernal','q',{len:1.6,h:.85,lg:.75,teeth:1,ear:.5,tail:.7},140,22,9.5,0x3a2a2a],
['manticora','Mantícora','q',{len:2,h:1.1,lg:.9,wings:'A',teeth:1,tail:1.6,tup:.5,mane:'D'},220,30,8,0xb07a3a],
['gargola','Gárgola','q',{len:1.3,h:1,lg:.7,wings:'D',horns:'A',teeth:1,ear:0},160,24,7,0x6a6e78],
['kaiju','Kaiju','q',{len:4.2,h:3,lg:2.2,teeth:1,tail:2.8,sn:1.4},900,80,5,0x4a6a4a],
['devorador','Devorador','q',{len:2.2,h:1.1,lg:.6,teeth:1,sn:1.7,ear:0,tail:1},260,36,7.5,0x5a2a3a],
['tortuga_colosal','Tortuga colosal','q',{len:3,h:1.3,lg:.8,shell:'A',tail:.5,ear:0},700,26,2.8,0x5a7a4a],
['mamut_bestial','Mamut bestial','q',{len:2.8,h:1.8,lg:1.2,trunk:1,tusk:1,hump:1,tail:.5},560,38,4.2,0x6a4a30],
['rinoceronte_blindado','Rinoceronte blindado','q',{len:2.4,h:1.4,lg:.8,horn1:'A',shell:'D',tail:.5},480,44,6,0x7a7a82],
['jabali_colmilludo','Jabalí colmilludo','q',{len:1.7,h:.9,lg:.5,tusk:1,ear:.3,tail:.3},170,20,8.5,0x4a3220],
['lobo_alfa','Lobo alfa','q',{len:2.3,h:1.3,lg:1.1,teeth:1,mane:'D',tail:1.1,sn:1.4},300,34,10,0x7a7a82],
['felino_sable','Felino de sables','q',{len:1.9,h:.95,lg:.8,teeth:1,tusk:1,ear:.25,tail:1.2},200,30,11,0xc08a40],
['oso_bestial','Oso bestial','q',{len:2,h:1.5,lg:.8,ear:.2,tail:.2,teeth:1},380,40,6,0x4a3a2a],
['toro_demoniaco','Toro demoníaco','q',{len:2.1,h:1.3,lg:.9,horns:'A',teeth:1,tail:.8},330,38,8,0x4a1a1a],
['hidra','Hidra','q',{len:2.4,h:1.2,lg:.7,neck:1.4,teeth:1,horns:'A',tail:1.5},400,34,5,0x2a6a5a],
['wyvern','Wyvern','q',{len:2.2,h:1.1,lg:.9,neck:.9,wings:'A',teeth:1,tail:2,horn1:'A'},260,32,9,0x6a3a5a],
['saurio_cazador','Saurio cazador','q',{len:2.6,h:1.2,lg:1.1,teeth:1,sn:1.8,ear:0,tail:2},280,40,10,0x5a7a2a],
['tricerato_acorazado','Tricerátops acorazado','q',{len:2.6,h:1.4,lg:.7,horns:'A',horn1:'A',shell:'D',ear:0,tail:.8},520,40,5.5,0x8a7a4a],
['gorila_ancestral','Gorila ancestral','q',{len:1.4,h:1.6,lg:1,ear:.15,tail:0,hump:1},360,36,7,0x2a2a30],
['esfinge','Esfinge','q',{len:2.2,h:1.3,lg:.5,mane:'A',tail:.9,ear:.2},300,28,6,0xc8a060],
['arachnido_acechador','Arácnido acechador','b',{s:1.8,claws:1,hc:'D'},180,26,8,0x2a2a2a],
['escorpion_imperial','Escorpión imperial','b',{s:2.6,claws:1,sting:1},320,36,7,0x8a5a2a],
['escarabajo_acorazado','Escarabajo acorazado','b',{s:2,shell:'A'},300,22,5,0x2a3a5a],
['avispon_gigante','Avispón gigante','b',{s:1.7,wings:0xdfeaff,sting:1},110,24,12,0xe0a020],
['mantis_segadora','Mantis segadora','b',{s:2.1,claws:1,wings:'A'},170,32,9,0x4a8a2a],
['ciempies_colosal','Ciempiés colosal','b',{s:2.4,claws:1,sting:1},260,30,9,0x7a2a1a],
['leviatan','Leviatán','f',{s:5.5,fin:2,mouth:1,fat:1.3},800,70,9,0x2a4a6a],
['tiburon_abisal','Tiburón abisal','f',{s:3.4,fin:2,mouth:1},300,48,12,0x2a3a4a],
['pez_lanza','Pez lanza','f',{s:2.6,long:1,fin:1.4},120,34,14,0x4a7aa0],
['kraken','Kraken','o',{s:3.4},700,60,4,0x6a2a5a],
['medusa_gigante','Medusa gigante','o',{s:2.2},160,26,3,0xb06ad0],
['anemona_carnivora','Anémona carnívora','o',{s:1.8},200,28,2,0xd06a8a],
['espectro','Espectro','g',{s:1.7},120,26,7,0x8a9ab0],
['banshee','Banshee','g',{s:1.4},100,30,9,0xb0c0d8],
['sombra_errante','Sombra errante','g',{s:2.2},180,34,8,0x1a1a26],
['aguila_tormenta','Águila de tormenta','a',{s:2.6,ws:1.6,beak:'A'},180,30,12,0x7a5a3a],
['roc','Roc','a',{s:4,ws:1.7,beak:'A'},320,44,13,0xd0c0a0],
['cuervo_ominoso','Cuervo ominoso','a',{s:2,ws:1.4,beak:'A'},90,18,13,0x1a1a22],
['fenix_ardiente','Fénix ardiente','a',{s:2.4,ws:1.8,beak:'A'},200,34,12,0xe05a20],
['ogro_bruto','Ogro bruto','h',{w:1.6,fwd:1},300,30,4.2,0x7a8a4a],
['trol_de_roca','Trol de roca','h',{w:1.5,fwd:1,hat:'ears'},280,28,4.2,0x7a7a6a],
['coloso_de_piedra','Coloso de piedra','h',{w:2.3,fwd:1,sz:1.9},900,70,4,0x8a8a8a],
['golem_ancestral','Gólem ancestral','h',{w:1.9,thin:1.3,fwd:1,glow:1},600,46,3.6,0x6a6a62],
['guerrero_esqueleto','Guerrero esquelético','h',{w:1,hat:'helm',bone:1},110,18,6.5,0xe8e0c8],
['liche','Liche','h',{w:1,hat:'crown',acc:'cape',bone:1},240,40,4.5,0xd0d0c0],
['vampiro_noble','Vampiro noble','h',{w:1,acc:'cape',hat:'hair'},180,26,7.5,0x3a1a2a],
['licantropo','Licántropo','h',{w:1.4,fwd:1,hat:'ears'},260,36,9.5,0x5a4a3a],
['minotauro','Minotauro','h',{w:1.5,hat:'horns'},340,40,6.5,0x6a3a2a],
['ciclope','Cíclope','h',{w:1.7,fwd:1,sz:1.6},520,48,4.2,0x8a6a5a],
['demonio_alado','Demonio alado','h',{w:1.2,hat:'horns',acc:'wings'},280,38,8,0x8a1a1a],
['centinela_de_arcano','Centinela arcano','h',{w:1.2,hat:'helm',acc:'cape',glow:1},320,34,5,0x4a4a6a],
['nigromante','Nigromante','h',{w:1,hat:'wiz',acc:'cape'},160,40,5,0x2a2a3a],
['horror_sin_rostro','Horror sin rostro','h',{w:1.1,thin:.8,fwd:1},240,36,7,0x5a5a5a],
['ent_ancestral','Ent ancestral','h',{w:1.8,fwd:1,sz:1.8,hat:'hair'},700,44,3.6,0x5a4020]];
function varRewrite(t){if(!varRewrite.re){const adj={};VARS.forEach(v=>{adj[v[1].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')]=v[0];adj[v[2]]=v[0];adj[v[0]]=v[0]});varRewrite.adj=adj;
  const keys=BEST.map(b=>b[0].replace(/_/g,' ')).concat(BEST.map(b=>b[0].split('_')[0]).filter(k=>!IDX[k]||BEST.some(b=>b[0]===IDX[k]||IDX[k].startsWith(b[0]+'_')))).filter((x,i,a)=>a.indexOf(x)===i).sort((a,b)=>b.length-a.length);varRewrite.re=new RegExp('\\b('+keys.join('|')+')\\s+('+Object.keys(adj).join('|')+')\\b','g')}
 return t.replace(varRewrite.re,(m,k,a)=>{const key=k.replace(/ /g,'_'),b=BEST.find(x=>x[0]===key||x[0].split('_')[0]===key);return b?b[0]+'_'+varRewrite.adj[a]:m})}
(function(){const AC={A:1,D:1};
 function decorate(parts,vk,m,ac){const bp=parts.find(p=>p.role==='body')||parts[0];if(!bp)return;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;for(const b of bp.boxes){x0=Math.min(x0,b[0]-b[3]/2);x1=Math.max(x1,b[0]+b[3]/2);y0=Math.min(y0,b[1]-b[4]/2);y1=Math.max(y1,b[1]+b[4]/2);z0=Math.min(z0,b[2]-b[5]/2);z1=Math.max(z1,b[2]+b[5]/2)}
  const W=x1-x0,H=y1-y0,D=z1-z0,cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2,u=Math.max(.12,Math.min(W,H,D)*.5),B=bp.boxes,lite=shade(ac,1.25),dk=shade(m,.4);
  const row=(n,f)=>{for(let i=0;i<n;i++){const t=(i+.5)/n;f(i,z0+D*t)}};
  switch(vk){
  case'igneo':row(5,(i,z)=>{const h=u*(1.6+(i%2)*1.2);B.push(Bx(cx+(i%2?.12:-.12)*W,y1+h/2,z,u*.55,h,u*.55,i%2?0xffd040:ac))});break;
  case'glacial':for(let i=0;i<5;i++){const a=i*1.26,h=u*(2.2+i%3*.9);B.push(Bx(cx+Math.cos(a)*W*.3,y1+h/2-u*.2,cz+Math.sin(a)*D*.3,u*.6,h,u*.6,i%2?0xeaffff:0x9fdcf5))}break;
  case'ponzonoso':for(const s of[-1,1])for(let i=0;i<3;i++)B.push(Bx(cx+s*(W/2+u*.25),cy+u*(i-1)*.9,cz+(i-1)*D*.28,u*.9,u*.9,u*.9,i%2?0x9b3df0:0x7fe030));B.push(Bx(cx,y1+u*.35,cz,W*.5,u*.5,D*.5,0x9b3df0));break;
  case'umbrio':for(let i=0;i<6;i++){const h=u*(2+i%3);B.push(Bx(cx+((i%3)-1)*W*.28,y1+h/2,cz+((i/3|0)-.5)*D*.5,u*.35,h,u*.35,i%2?0x7a4acf:dk))}break;
  case'selvatico':for(let i=0;i<7;i++)B.push(Bx(cx+((i%3)-1)*W*.3,y1+u*.15,z0+D*(i+.5)/7,u*1.1,u*.35,u*1.1,i%2?0x3fa04a:0x1f6a2a));B.push(Bx(cx,cy,z0,W*.9,u*.3,u*.3,0xc8a030));break;
  case'aureo':for(const s of[-1,1])B.push(Bx(cx+s*(W/2+u*.1),cy,cz,u*.35,H*.8,D*.7,0xffd23a));row(4,(i,z)=>B.push(Bx(cx,y1+u*.7,z,u*.5,u*1.4,u*.5,0xfff0a0)));break;
  case'carmesi':row(6,(i,z)=>{const h=u*(1.4+(i%3)*.5);B.push(Bx(cx,y1+h/2,z,u*.4,h,u*.7,i%2?0xe8e0c8:0x5a0a14))});for(const s of[-1,1])B.push(Bx(cx+s*(W/2+u*.5),cy+H*.2,z1-D*.15,u*.5,u*1.8,u*.5,0xe8e0c8));break;
  case'tempestuoso':for(let i=0;i<4;i++)B.push(Bx(cx+(i%2?1:-1)*u*.5,y1+u*(.6+i*.9),cz+(i-1.5)*D*.15,u*.25,u*1.1,u*.25,0xfff060));for(const s of[-1,1])B.push(Bx(cx+s*(W/2+u*1.2),y1+u,cz,u*.7,u*.7,u*.7,0xfff8b0));break;
  case'oseo':for(const s of[-1,1])row(5,(i,z)=>B.push(Bx(cx+s*(W/2+u*.12),cy,z,u*.18,H*.9,u*.28,0xf4efdc)));B.push(Bx(cx,y1+u*.2,cz,u*.35,u*.35,D*.9,0xf4efdc));break;
  case'cristalino':for(let i=0;i<6;i++){const h=u*(1.6+(i*7%5)*.6),a=i*1.05;B.push(Bx(cx+Math.cos(a)*W*.32,y1+h/2-u*.2,cz+Math.sin(a)*D*.32,u*.7,h,u*.7,i%2?0xe0f8ff:0x7ad0e0))}break;
  case'abisal':B.push(Bx(cx,y1+u*1.2,z1-D*.15,u*.18,u*2.4,u*.18,dk));B.push(Bx(cx,y1+u*2.6,z1-D*.15,u*.8,u*.8,u*.8,0x3affd0));row(5,(i,z)=>{for(const s of[-1,1])B.push(Bx(cx+s*(W/2+u*.05),cy,z,u*.25,u*.25,u*.25,0x3affd0))});break;
  case'desertico':{const n=7;row(n,(i,z)=>{const h=H*(.5+.9*Math.sin((i+.5)/n*Math.PI));B.push(Bx(cx,y1+h/2,z,u*.28,h,D/n*1.05,i%2?0xe0b070:0x8a5a30))});for(const s of[-1,1])B.push(Bx(cx+s*(W/2+u*.2),cy,cz,u*.4,H*.6,D*.6,0xb88a50))}break}}
 function bake(b,v){const [key,nm,ty,o0,hp,dmg,spd,col]=b;const v0=v;const m=v?mixc(col,v[3],.62):col,ac=v?v[4]:shade(col,1.4);
  const fix=o=>{const r={};for(const k in o)r[k]=o[k]==='A'?ac:o[k]==='D'?shade(m,.45):o[k];return r};
  const o=fix(o0);if(ty==='q'&&v){const vk=v[0];if(!o.horns&&/igneo|carmesi|abisal|umbrio/.test(vk))o.horns=ac;if(/glacial|cristalino/.test(vk)&&!o.spots)o.spots=0xffffff;if(/tempestuoso|selvatico/.test(vk)&&!o.stripes)o.stripes=ac;if(/aureo/.test(vk)&&!o.mane)o.mane=ac}
  const hasF=ty==='a'||(ty==='q'&&o.wings)||(ty==='b'&&o.wings);
  const st={hp:Math.round(hp*(v?1.08:1)),spd,dmg:Math.round(dmg*(v?1.05:1)),fly:hasF?(ty==='a'?4:3):0};
  let bld;
  if(ty==='q')bld=p=>quad2(p,o);else if(ty==='b')bld=p=>bug(p,o);else if(ty==='f')bld=p=>fish(p,o);else if(ty==='o')bld=p=>octo(p,o);else if(ty==='g')bld=p=>ghost(p,o);else if(ty==='a')bld=p=>bird(p,o);
  else bld=p=>{const hd=o.hat&&HAT[o.hat]?HAT[o.hat](ac):[],ch=o.acc&&ACC[o.acc]?[ACC[o.acc](ac)]:[];const sk=o.bone?p.m:p.m;
   const r=humanoid(p,{w:o.w,fwd:o.fwd,thin:o.thin,skin:sk,shirt:o.bone?shade(p.m,.8):shade(p.m,.75),pants:shade(p.m,.55),eye:o.glow||o.bone?ac:0xffd040,hair:shade(p.m,.4),head:hd,chest:ch});
   if(o.sz>1)r.parts=cloneParts(r.parts,o.sz);return r};
  if(v){const b0=bld;bld=p=>{const r=b0(p);try{decorate(r.parts,v[0],m,ac)}catch(e){LOGE(e)}return r}}
  const pal=[m,ac,shade(m,.5)];const id=v?key+'_'+v[0]:key,name=v?nm+' '+(/a$|ia$/.test(nm.split(' ')[0])&&false?v[2]:v[1]):nm;
  if(BASES[id])return;
  def(id,name,'monstruo','creature',v||IDX[key.split('_')[0]]?'':key.split('_')[0],pal,st,bld,v&&v[5]?{traits:[v[5]]}:{});
  if(!v&&nm.indexOf(' ')<0&&!IDX[nm.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')])BASES[id].w=nm.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')+' '+key}
 for(const b of BEST){bake(b,null);for(const v of VARS)bake(b,v)}
})();
buildIndex();
