/* ===== ARTÍFICE · léxico 3: motor de palabras (diccionario, relaciones, difuso, genérico) ===== */
def('civil','Civil','persona','creature','hombre mujer persona gente ciudadano chico chica senor senora tipo humano',[0x4a7ac0,0xe0b38a,0x3a3a4a],{hp:60,spd:4.4,dmg:5},p=>humanoid(p,{skin:p.a,shirt:p.m,pants:p.d,head:[Bx(0,1.92,0,.5,.1,.5,0x3a2a1a)]}));
const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ñ/g,'n').replace(/[^a-z0-9_+\s,]/g,' ').replace(/\s+/g,' ').trim();
const STOP=new Set('un una unos unas el la los las lo de del al que quiero quieres crea crear creame crea_me hazme haz hacer dame dar mi mis tu por favor para pon pone poner ponme necesito quisiera ahora aqui alli este esta eso esto ese esa mas muy bien tan algo cosa su sus se me te le les es son ser fue ya yo tengo tiene hay como cual donde cuando porque pero si no ni o u a ante bajo desde entre hacia hasta segun sin tras durante mediante super ultra bien'.split(' '));
/* sinónimos extra → id */
const SYN={};function syn(id,ws){ws.split(' ').forEach(w=>{if(!SYN[w])SYN[w]=id})}
syn('zombi','muertovivo caminante infectado');syn('dragon','wyvern dragona');syn('esqueleto','huesos calavera osamenta');syn('robot','mecha androide cyborg autonomo droide');syn('perro','cachorro chucho can mastin');syn('gato','minino gatito michi felino');syn('paloma','ave pajaro');syn('auto','coche carro automovil vehiculo');syn('moto','motocicleta');syn('bicicleta','bici cleta');
syn('soldado','militar marine comando guerrillero');syn('espada','sable mandoble');syn('bazuca','lanzacohetes rpg misil');syn('tanque','blindado carro_combate');syn('bomba','explosivo');syn('casa','hogar vivienda');syn('castillo','fortaleza');syn('piramide','tumba_faraon');
syn('cocodrilo','lagarto aligator');syn('caballo','corcel');syn('lobo','licantropo');syn('tiburon','megalodon');syn('ballena','cachalote');syn('mono','macaco');syn('oso','osezno');syn('serpiente','vibora anaconda cobra boa');syn('rana','sapo');syn('abeja','avispa');syn('mosca','mosquito zancudo');syn('pez','pescado');syn('conejo','liebre');syn('pavo','pavorreal');syn('gallina','pollo');syn('murcielago','vampiro_alado');syn('trex','tiranosaurio');syn('aguila','halcon gavilan condor');
syn('fantasma','espectro alma espiritu aparicion');syn('alien','extraterrestre marciano');syn('mago','hechicero brujo_mago');syn('ninja','shinobi');syn('caballero','paladin cruzado');syn('rey','monarca emperador sultan');syn('reina','princesa emperatriz');syn('ogro','troll gigante_humano');syn('demonio','diablo satanas lucifer');syn('angel','querubin serafin');
syn('cohete','sputnik apolo');syn('nave','astronave starship');syn('avion','aeroplano jumbo');syn('helicoptero','chopper');syn('barco','buque transatlantico');
syn('pizza','pizzeta');syn('hamburguesa','hamburgesa burger');syn('helado','nieve_dulce paleta');syn('pastel','tarta bizcocho cake');syn('manzana','manzanita');
syn('arbol','arboles bosque');syn('flor','flores florecita');syn('roca','piedra pena guijarro');syn('fogata','hoguera lumbre');syn('cristal','gema');
syn('pistola_portales','portal portales portalgun');syn('constructor','construir edificar');syn('bola_demolicion','demoler derribar derrumbar romper');syn('lanza_singularidad','singularidad');syn('lanza','pica');syn('hacha','hachazo');
/* índice */
const IDX={};
function buildIndex(){for(const k in IDX)delete IDX[k];
 for(const id in BASES){IDX[norm(id)]=id;IDX[norm(BASES[id].n).replace(/ /g,'_')]=id}
 for(const id in BASES)(BASES[id].w||'').split(' ').forEach(w=>{w=norm(w);if(w&&!IDX[w])IDX[w]=id});
 for(const w in SYN)if(BASES[SYN[w]]&&!IDX[w])IDX[w]=SYN[w]}
buildIndex();
/* adjetivos */
const COLORS={rojo:0xe0412f,roja:0xe0412f,rojos:0xe0412f,carmesi:0xc0192b,azul:0x2f7de0,azules:0x2f7de0,verde:0x3fae4a,verdes:0x3fae4a,amarillo:0xf5d23a,amarilla:0xf5d23a,naranja:0xf08a24,anaranjado:0xf08a24,morado:0x8a4fd0,morada:0x8a4fd0,violeta:0x8a4fd0,purpura:0x8a4fd0,lila:0xb08af0,rosa:0xf06aa8,rosado:0xf06aa8,rosada:0xf06aa8,negro:0x23262e,negra:0x23262e,blanco:0xf2f4f7,blanca:0xf2f4f7,gris:0x8b9099,marron:0x7a4a2a,cafe:0x7a4a2a,celeste:0x6ac8f0,turquesa:0x2ac0b0,cian:0x2ac8e8,beige:0xd8c8a0,dorado:null,plateado:null};
const SIZES={mini:.55,minuscula:.45,minusculo:.45,diminuto:.5,pequeno:.7,pequena:.7,chiquito:.6,chiquita:.6,chico:.7,bebe:.6,enano:.6,miniatura:.45,mediano:1,grande:1.6,grandote:1.8,gigante:2.3,gigantesco:2.6,enorme:2.5,inmenso:2.8,colosal:3.2,titanico:3.4,monstruoso:2.6,mega:2.4,megagigante:3.2};
const TRAITW={rapido:'rapido',rapida:'rapido',veloz:'rapido',turbo:'rapido',flash:'rapido',supersonico:'rapido',blindado:'blindado',blindada:'blindado',fuerte:'blindado',resistente:'blindado',acorazado:'blindado',indestructible:'blindado',duro:'blindado',volador:'volador',voladora:'volador',alado:'volador',alada:'volador',alas:'volador',volando:'volador',vuela:'volador',volante:'volador',aereo:'volador',
 fuego:'fuego',ardiente:'fuego',llameante:'fuego',llamas:'fuego',llama:'fuego',incendiario:'fuego',caliente:'fuego',flamigero:'fuego',candente:'fuego',hielo:'hielo',helado:'hielo',helada:'hielo',congelado:'hielo',gelido:'hielo',frio:'hielo',nevado:'hielo',escarcha:'hielo',rayo:'rayo',rayos:'rayo',electrico:'rayo',electrica:'rayo',electrificado:'rayo',trueno:'rayo',tormenta:'rayo',relampago:'rayo',
 veneno:'veneno',venenoso:'veneno',venenosa:'veneno',toxico:'veneno',toxica:'veneno',radiactivo:'veneno',acido:'veneno',quimico:'veneno',explosivo:'explosivo',explosiva:'explosivo',kamikaze:'explosivo',nuclear:'explosivo',atomico:'explosivo',c4:'explosivo',curativo:'curativo'};
const STYLEW={oro:'oro',dorado:'oro',dorada:'oro',doradas:'oro',madera:'madera',maderas:'madera',piedra:'piedra',pedregoso:'piedra',rocoso:'piedra',cristal:'cristal',cristalino:'cristal',vidrio:'cristal',transparente:'fantasma',metal:'metal',metalico:'metal',hierro:'metal',acero:'metal',plata:'metal',plateado:'metal',cromado:'metal',oxidado:'oxido',oxidada:'oxido',viejo:'oxido',vieja:'oxido',antiguo:'oxido',slime:'slime',gelatinoso:'slime',viscoso:'slime',babosa:'slime',lava:'lava',magma:'lava',volcanico:'lava',fantasmal:'fantasma',espectral:'fantasma',oscuro:'oscuro',oscura:'oscuro',sombrio:'oscuro',maldito:'oscuro',maldita:'oscuro',siniestro:'oscuro',nocturno:'oscuro',neon:'neon',brillante:'neon',luminoso:'neon',fluorescente:'neon',arcoiris:'arcoiris',multicolor:'arcoiris',colorido:'arcoiris',colorida:'arcoiris',rainbow:'arcoiris',caramelo:'caramelo',dulce:'caramelo',azucarado:'caramelo',pastel_color:'caramelo'};
const TRAIT_NOUN={fuego:'fogata',hielo:'hielo_bloque',veneno:'hongo',rayo:'varita',explosivo:'bomba',volador:'pegaso',rapido:'formula1',blindado:'tanque'};
/* relaciones: lo que cada cosa "lleva" y su elemento natural (motor de relación) */
const REL_EL={dragon:'fuego',fenix:'fuego',demonio:'fuego',volcan:'fuego',fogata:'fuego',bombero:'fuego',yeti:'hielo',pinguino:'hielo',iglu:'hielo',muneco_nieve:'hielo',hielo_bloque:'hielo',abeja:'veneno',serpiente:'veneno',escorpion:'veneno',rana:'veneno',arana:'veneno',hongo:'veneno',alien:'rayo',mago:'rayo',ovni:'rayo',medusa:'rayo',nube:'rayo',robot:'rayo',estrella:'rayo',sol:'fuego',dinamita:'explosivo',cangrejo:null};
const RELW={};for(const r of HUM)if(r[8]&&BASES[r[8]])RELW[r[0]]=r[8];
const BESTIARY={}; /* palabra→cat para "dame un animal" */
const CATW={animal:'animal',animales:'animal',bestia:'animal',bicho:'animal',mascota:'animal',monstruo:'monstruo',monstruos:'monstruo',criatura:'monstruo',persona:'persona',personaje:'persona',gente:'persona',arma:'arma',armas:'arma',vehiculo:'vehiculo',vehiculos:'vehiculo',transporte:'vehiculo',edificio:'edificio',construccion:'edificio',comida:'comida',alimento:'comida',fruta:'comida',naturaleza:'naturaleza',planta:'naturaleza',mueble:'mueble',espacio:'espacio',magia:'magia',musica:'musica',instrumento:'musica',deporte:'deporte',objeto:'objeto',cosa:'objeto',algo:'objeto',sorpresa:'*',aleatorio:'*',random:'*',cualquiera:'*',azar:'*'};
function idsOfCat(c){return Object.keys(BASES).filter(i=>c==='*'||CAT[i]===c)}
/* similitud */
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function variants(w){const v=[w];if(w.length>3){if(/ces$/.test(w))v.push(w.slice(0,-3)+'z');if(/es$/.test(w))v.push(w.slice(0,-2));if(/s$/.test(w))v.push(w.slice(0,-1));
 const d=w.replace(/(ec|c)?it([oa])s?$/,'$2');if(d!==w)v.push(d,d.slice(0,-1),d.slice(0,-1)+'e');const e2=w.replace(/(ill|ot|on|az)([oa])s?$/,'$2');if(e2!==w)v.push(e2);
 if(/(a|o)s$/.test(w)){v.push(w.slice(0,-2)+'o',w.slice(0,-2)+'a')}if(/a$/.test(w))v.push(w.slice(0,-1)+'o');if(/o$/.test(w))v.push(w.slice(0,-1)+'a')}return v}
const KEYS=()=>Object.keys(IDX);
function lookup(w){for(const v of variants(w))if(IDX[v])return{id:IDX[v],how:'exacto'};
 if(w.length>=4){let best=null,bd=9;const lim=w.length>=8?2:1;for(const k of KEYS()){if(k.length<4)continue;const d=lev(w,k);if(d<=lim&&d<bd){bd=d;best=k}}if(best)return{id:IDX[best],how:'parecido a "'+best.replace(/_/g,' ')+'"'};
  if(w.length>=5){for(const k of KEYS()){if(k.length>=5&&(k.startsWith(w)||w.startsWith(k)))return{id:IDX[k],how:'relacionado con "'+k.replace(/_/g,' ')+'"'}}}}
 return null}
/* hash y rng */
function hs(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h>>>0}
function srng(seed){let a=seed||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* constructor genérico para palabras que no existen */
const HATK=Object.keys(HAT);
function genBase(word){const key='g:'+word;if(BASES[key])return key;const h=hs(word),r=srng(h),hue=r(),m=hsv2(hue,.55+r()*.3,.85),a=hsv2((hue+.08+r()*.1)%1,.7,.75),d=shade(m,.55);
 const kind0=/(ero|era|ista|dor|dora|ico|ica|ano|ana|ino|ina)$/.test(word)?'persona':/(mobil|coche|carro|moto|cleta)$/.test(word)?'auto':/(avion|plano|jet)$/.test(word)?'avion':/(saurio|ptero)$/.test(word)?'dino':/(torre|casa|edificio|templo|palacio)$/.test(word)?'struct':/(espada|pistola|rifle|gun|arma|cana)$/.test(word)?'arma':null;
 const pick=kind0||(r()<.28&&/[oa]$/.test(word)&&word.length>=5?'bestia':'cosa');
 let def_;
 if(pick==='persona')def_=['creature','persona',{hp:70,spd:4.6,dmg:8},(q,r)=>humanoid(q,{skin:0xe0b38a,shirt:q.m,pants:q.a,head:HAT[HATK[h%HATK.length]](hsv2((hue+.5)%1,.6,.8)),w:.9+r()*.5})];
 else if(pick==='auto')def_=['vehicle','vehiculo',{hp:200,spd:22},(q,r)=>ground(q,{L:3.8+r()*1.5,W:1.8,H:.7,cl:1.8,cz:.3})];
 else if(pick==='avion')def_=['vehicle','vehiculo',{hp:200,spd:28,fly:6},q=>plane(q,{})];
 else if(pick==='dino')def_=['creature','animal',{hp:220,spd:5.5,dmg:24},q=>quad2(q,{len:1.9,h:.85,lg:.9,tail:1.8,ear:0,sn:1.4,teeth:1,stripes:shade(q.m,.6)})];
 else if(pick==='struct')def_=['struct','edificio',{hp:350},q=>stack(q,[[6,3,6,'m'],[6.6,.5,6.6,'a'],[4,2.5,4,'m'],[4.4,.5,4.4,'a'],[2,2,2,'m']],{door:0x4a2a12,win:1})];
 else if(pick==='arma')def_=['weapon','arma',{hp:0,spd:0,dmg:0},(q,r)=>gunModel(q,{len:.5+r()*.5,bar:.3,bw:.08,bh:.13,stock:r()<.5?1:0,mag:r()<.5?1:0})];
 else if(pick==='bestia'){const L=.8+r()*1.2,H=.4+r()*.7;def_=['creature','animal',{hp:60+Math.floor(r()*80),spd:3.5+r()*4,dmg:6+Math.floor(r()*10)},(q,r)=>quad2(q,{len:L,h:H,lg:.25+r()*.8,neck:r()<.3?r()*1.2:0,tail:r()<.8?.3+r()*1:0,ear:r()<.7?.2+r()*.6:0,horns:r()<.3?hsv2(hue,.1,.95):0,spots:r()<.3?a:0,teeth:r()<.4,mane:r()<.2?a:0})]}
 else{const t=h%6;
  const gens=[(q,r)=>{const b=[],n=3+(h%3);let y=0;for(let k=0;k<n;k++){const w=2.1-k*(1.5/n),hh=.5+r()*.4;b.push(Bx(0,y+hh/2,0,w,hh,w,k%2?q.a:q.m));y+=hh}b.push(Bx(0,y+.3,0,.3,.6,.3,GOLD));return b},
   q=>[Bx(0,.2,0,1.4,.4,1.4,q.d),Bx(0,1.1,0,1.2,1.2,1.2,q.m),Bx(0,1.1,0,1.5,.12,1.5,q.a),Bx(0,1.1,0,.12,1.5,1.5,q.a)],
   q=>[Bx(0,1,0,.14,2,.14,q.d),Bx(0,2,0,1.8,1,.2,q.m),Bx(0,2.3,-.11,1.5,.2,.05,q.a),Bx(0,1.8,-.11,1.2,.2,.05,WH)],
   q=>[Bx(0,.8,0,.6,1.6,.6,q.m),Bx(.5,.5,.2,.4,1,.4,q.a),Bx(-.45,.4,-.2,.4,.8,.4,q.m),Bx(.1,1.8,0,.3,.4,.3,WH)],
   q=>[Bx(0,.7,0,1.6,1.1,1.1,q.m),Bx(0,.15,0,1.8,.3,1.3,q.d),Bx(-.4,.8,-.56,.3,.3,.05,q.a),Bx(.3,.8,-.56,.3,.3,.05,0xffe94a),Bx(.4,1.5,0,.06,.6,.06,q.d),Bx(.4,1.85,0,.2,.2,.2,RED)],
   q=>[Bx(0,.5,0,1.2,1,1.2,q.m),Bx(0,1.3,0,.8,.6,.8,q.a),Bx(0,1.8,0,.4,.5,.4,q.m),Bx(0,2.2,0,.2,.3,.2,GOLD)]];
  def_=['thing','objeto',{hp:90},(q,r)=>({parts:[Pt('body',[0,0,0],gens[t](q,r))],hand:[0,.3,0]})]}
 def(key,word.charAt(0).toUpperCase()+word.slice(1),def_[1],def_[0],'',[m,a,d],def_[2],q=>def_[3](q,srng(h^0x96c4b2aa)));return key}
/* ---------- análisis de la frase ---------- */
const SEP=/\s(con|y|e|mas|montado en|montada en|montado sobre|sobre|encima de|en|sentado en|llevando|cargando|armado con|armado de|equipado con|que lleva|junto a|\+|,)\s|\+|,/;
function parse(text){const t=varRewrite(norm(text).replace(/[^a-z0-9_+\s,]/g,' '));const segs=(' '+t+' ').split(SEP).map(s=>(s||'').trim()).filter(s=>s&&!/^(con|y|e|mas|en|sobre|montado en|montada en|montado sobre|encima de|sentado en|llevando|cargando|armado con|armado de|equipado con|que lleva|junto a|\+|,)$/.test(s));
 const out={items:[],mods:{traits:[]},unknown:[],notes:[],sinArma:false};
 const gm=out.mods;
 for(const seg of segs){
  const toks=seg.split(' ').filter(Boolean),it={ids:[],mods:{traits:[]},raw:seg};
  const negacion=toks.indexOf('sin');
  if(negacion>=0){
   const descartado=toks.splice(negacion);
   it.raw=toks.join(' ');
   out.sinArma||=descartado.slice(1).some(w=>CATW[w]==='arma'||variants(w).some(v=>BASES[IDX[v]]?.k==='weapon'));
  }
  for(let i=0;i<toks.length;i++){let w=toks[i];if(!w)continue;
   {let ok=false;for(const sk of[1,2]){const nx=toks[i+sk];if(!nx||(sk===2&&!/^(de|del|la|el|los|las)$/.test(toks[i+1])))continue;for(const v of variants(nx)){const bi=w+'_'+v;if(IDX[bi]){it.ids.push({id:IDX[bi],how:'exacto'});i+=sk;ok=true;break}}if(ok)break}if(ok)continue}
   if(STOP.has(w))continue;
   if(/^(titan|titanes|titanica|titanico)$/.test(w)){it.mods.titan=1;continue}if(/^(dios|diosa|divino|divina|deidad|divinidad|celestial|sagrado|sagrada)$/.test(w)){it.mods.god=1;continue}
   const sv=variants(w);const col=sv.find(v=>v in COLORS);if(col){if(COLORS[col]!=null)it.mods.color=COLORS[col];else it.mods.style='oro';continue}
   const sz=sv.find(v=>v in SIZES);if(sz){it.mods.size=SIZES[sz];continue}
   const tr=sv.find(v=>v in TRAITW);if(tr&&!(IDX[w]&&BASES[IDX[w]].n.toLowerCase()===w)){const T=TRAITW[tr];if(!it.mods.traits.includes(T))it.mods.traits.push(T);if(T==='fuego'||T==='hielo'||T==='rayo'||T==='veneno')it._elw=w;continue}
   const sy=sv.find(v=>v in STYLEW);if(sy){if(IDX[w]||IDX[sy]){(it.amb=it.amb||[]).push({sy,L:{id:IDX[w]||IDX[sy],how:'exacto'}});continue}it.mods.style=STYLEW[sy];continue}
   if(CATW[w]){it.cat=CATW[w];continue}
   const L=lookup(w);if(L){it.ids.push(L);continue}
   out.unknown.push(w)}
  if(it.amb){if(it.ids.length){it.amb.forEach(a=>{it.mods.style=STYLEW[a.sy]})}else if(it.amb.length>1){it.mods.style=STYLEW[it.amb[0].sy];it.ids.push(it.amb[1].L)}else it.ids.push(it.amb[0].L)}
  out.items.push(it)}
 return out}
function mkItem(id,mods,name,noRel){const B=BASES[id];const el=ELEM.find(t=>mods.traits.includes(t));
 let it=makeItem(id,mods,name);
 if(!noRel){const nat=REL_EL[id];if(nat&&!el&&!it.traits.includes(nat)){it.traits.push(nat);if(it.gun)it.gun.fx=nat}}
 return it}
function localItem(text){const P=parse(text);const nm=text.trim().replace(/\s+/g,' ');const name=nm.charAt(0).toUpperCase()+nm.slice(1);
 const nouns=[];let carry={traits:[]};
 for(const s of P.items){
  const mods={...s.mods,traits:[...s.mods.traits]};
  if(s.ids.length){s.ids.forEach((o,k)=>nouns.push({id:o.id,mods:k===0?mods:{traits:[]},how:o.how}));continue}
  if(s.cat){const pool=idsOfCat(s.cat);if(pool.length)nouns.push({id:pool[(Math.random()*pool.length)|0],mods,how:'al azar'});continue}
  carry.traits.push(...mods.traits);if(mods.titan)carry.titan=1;if(mods.god)carry.god=1;if(mods.color!=null&&carry.color==null)carry.color=mods.color;if(mods.size&&!carry.size)carry.size=mods.size;if(mods.style&&!carry.style)carry.style=mods.style}
 const nt=P.items.map(s=>s.raw).join(' ');const INT=[[/(otro|nuevo|alterno|alternativo|otra)\s+(mundo|planeta|universo|tierra|dimension)|viajar|viaje|espacio|llevame al cielo|salir del planeta/,'cohete'],[/curar|curame|sanar|medico|salvame/,'botiquin'],[/defender|defiende|defensa|protege|proteger|guardia/,'torreta'],[/construir|construye|edifica|levantar|obra/,'constructor'],[/destruir|destruye|demoler|derribar|romper|aplastar/,'bola_demolicion'],[/volar|volando|vuelame/,'jetpack'],[/(abre|abrir|hacer|crear)? ?portales?/,'pistola_portales']];
 if(!nouns.some(n=>n.how==='exacto'&&n.id!=='planeta'&&n.id!=='puerta_magica')){const hi=INT.find(a=>a[0].test(nt));if(hi){nouns.length=0;nouns.push({id:hi[1],mods:{traits:[],...carry},how:'entendí tu intención'});carry={traits:[]}}}
 if(!nouns.length&&(carry.god||carry.titan)&&!P.unknown.length){const pool=(carry.god?['leon','aguila','caballo','dragon','lobo','ciervo','elefante']:['gorila','dragon','oso','tiburon','lobo','elefante']).filter(i=>BASES[i]);if(pool.length){nouns.push({id:pool[(Math.random()*pool.length)|0],mods:{...carry,traits:[...carry.traits]},how:'al azar'});carry={traits:[]}}}
 if(!nouns.length){
  if(P.unknown.length){const w=P.unknown.sort((a,b)=>b.length-a.length)[0];const id=genBase(w);nouns.push({id,mods:{traits:[],...carry},how:'inventado'});carry={traits:[]}}
  else if(carry.traits.length){const T=carry.traits[0];nouns.push({id:TRAIT_NOUN[T]||'fogata',mods:{traits:[]}})}
  else{return null}}
 /* los modificadores sueltos (alas, fuego, oro…) van al primer sustantivo */
 const first=nouns[0].mods;first.traits=[...new Set([...(first.traits||[]),...carry.traits])];if(carry.titan)first.titan=1;if(carry.god)first.god=1;if(carry.color!=null&&first.color==null)first.color=carry.color;if(carry.size&&!first.size)first.size=carry.size;if(carry.style&&!first.style)first.style=carry.style;
 /* varios sustantivos sin "con": también se fusionan ("perro tiburón") */
 let items=nouns.slice(0,4).map((n,i)=>mkItem(n.id,n.mods,i===0?name:null,i>0));
 /* el motor de relaciones: personajes sin arma explícita llevan la suya */
 if(items.length===1&&items[0].kind==='creature'&&RELW[nouns[0].id]&&!P.sinArma){const w=makeItem(RELW[nouns[0].id],{traits:[]});items[0]=fuse(items[0],w,name)}
 let r=items[0];for(let i=1;i<items.length;i++)r=fuse(r,items[i],name);
 if(r.name!==name)r.name=name.slice(0,34);r.note=nouns.map(n=>n.how).filter(x=>x&&x!=='exacto')[0]||'';return r}
/* ---------- diccionario para el panel ---------- */
const CATN={persona:'Personas',animal:'Animales',monstruo:'Monstruos',arma:'Armas',vehiculo:'Vehículos',edificio:'Edificios',comida:'Comida',naturaleza:'Naturaleza',espacio:'Espacio',mueble:'Muebles',objeto:'Objetos',magia:'Magia',musica:'Música',deporte:'Deportes'};
function lexicon(){const o={};for(const id in BASES){if(id.startsWith('g:'))continue;const c=CAT[id]||'objeto';(o[c]=o[c]||[]).push({id,n:BASES[id].n,k:BASES[id].k})}return o}
function lexCount(){return Object.keys(BASES).filter(i=>!i.startsWith('g:')).length}
