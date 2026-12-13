/* ===== lore: Hálito, el Silencio, Fragmentos, Archivo, tiendas en la ciudad ===== */
const LORE={got:[],intro:0};
try{Object.assign(LORE,JSON.parse(localStorage.getItem('art_lore')||'{}'));if(!Array.isArray(LORE.got))LORE.got=[]}catch(e){LOGE(e)}
const loreSave=()=>{try{localStorage.setItem('art_lore',JSON.stringify(LORE))}catch(e){LOGE(e)}};
const FRAG=[
 ['El primer nombre','Antes del Silencio nadie fabricaba nada. Se nombraba con verdad y la cosa existía. Mi madre nombró el pan y hubo pan. Yo nombré mi miedo y hubo un perro negro bajo la cama.'],
 ['Los Cronistas','Eramos cuarenta. Anotábamos todo lo que se creaba para que no se perdiera. Después alguien propuso anotar también quién tenía derecho a crear. Ahí empezó todo.'],
 ['La ley del Consejo','Artículo 1: el Verbo es propiedad común y lo administra el Consejo. Artículo 2: quien nombre sin permiso será callado. Artículo 3: no se nombrará el Artículo 2.'],
 ['La Fuente','Bajo la torre vieja está la Fuente, el lugar de donde sale el Verbo. El Consejo la cubrió con piedra y puso a un vigilante que no duerme. Por eso crear cuesta Energía: solo te llega un hilo de lo que fue un río.'],
 ['Fusionar es recordar','Cuando mezclas dos cosas no las inventas: las devuelves a la raíz de la que salieron las dos. Un dragón y un tiburón son primos lejanos. Por eso la fusión nunca sale mal, solo sale sorprendente.'],
 ['Los Ecos','Una palabra que nadie vuelve a decir no desaparece: se pudre. Los Ecos son eso. Bandidos, bestias, sombras con hambre de ser nombradas otra vez. No los odies; derrótalos o dales un nombre mejor.'],
 ['La moneda','El Consejo borró casi todas las palabras, pero dejó circular una: «precio». Por eso en Hálito todo se compra. Es la única palabra que les conviene que digamos.'],
 ['Marta','Marta fue la Cronista más joven. Cuando el Consejo ordenó borrar los nombres, ella se los aprendió de memoria uno por uno. Guarda ochocientos, y no se los dice a nadie, para que no se los quiten.'],
 ['El Guardián','Lo pusieron de piedra para que nadie lo reconociera. Pero la piedra no borra la forma de las manos. Las manos del Guardián son manos de quien sabía nombrar.'],
 ['Las ciudades de otros mundos','Cuando el Verbo se cerró, algunas puertas quedaron abiertas hacia otros Hálitos. Allí el Silencio llegó distinto: hay mundos de hielo, de ceniza, de cristal. En todos hay un Guardián.'],
 ['La carta que nunca llegó','«Aurel: si lees esto, ya no tendrás voz. No te enfades con el Consejo, enfádate con quien los dejó. Cuida a Marta. Guarda tu nombre aunque tengas que guardarlo en piedra.»'],
 ['El último Artífice','La profecía de los Cronistas era una sola línea: «Cuando alguien despierte con la voz entera, la Fuente volverá a ser río». Nadie la creyó porque estaba escrita en un margen.']];
function loreCount(){return LORE.got.length}
/* ---- cola de tarjetas ---- */
const LQ=[];function loreCard(t,x,b){LQ.push({t,x,b})}
setInterval(()=>{if(MD||G.state!=='play'||typing||G.paused||!LQ.length)return;const c=LQ.shift();
 mdlOpen(()=>({title:c.t,sub:c.x,rows:[{n:c.b||'Continuar',d:'',p:'',fn(){mdlClose()}}]}));
 if(MD){const s=MD.el.querySelector('.ms');if(s)s.style.cssText='font-size:14px;opacity:1;line-height:1.55;margin:10px 0 12px;white-space:pre-line';const m=MD.el.querySelector('.mm');if(m)m.textContent=''}},450);
/* ---- prólogo ---- */
function lorePrologo(){
 loreCard('HÁLITO · EL PRINCIPIO','En Hálito, antes, lo que alguien nombraba con verdad, existía. Los que sabían nombrar así se llamaban Artífices.\n\nHasta que el Consejo de los Cronistas decidió que un mundo donde cualquiera crea es un mundo que no se puede gobernar. Ataron el Verbo a la Fuente, la sellaron bajo un Guardián de piedra y borraron los nombres. A eso lo llaman el Silencio.','Siguiente');
 loreCard('TÚ','Despiertas con la voz entera: eres el último Artífice.\n\nCrear te cuesta Energía porque cada cosa es un recuerdo que el mundo te presta. Fusionar es recordar: dos cosas nombradas juntas vuelven a la raíz de la que salieron.\n\nLos Ecos, palabras olvidadas convertidas en bestias y bandidos, rondan fuera de la ciudad.','Siguiente');
 loreCard('TU OBJETIVO','Reúne tu poder, junta los Fragmentos de memoria (luces moradas en las calles) y llega hasta la Fuente. Entre tanto:\n\n· Las TIENDAS tienen su luz en el radar: allí compras, te curas y recargas.\n· El ARCHIVO (luz violeta) guarda tu diario de Fragmentos.\n· Marta, en la plaza, te dirá por dónde empezar.','Empezar');
 LORE.intro=1;loreSave()}
/* ---- capítulos con lore ---- */
const CHL=[
 ['Despierta, Artífice','Soy Marta. Fui Cronista antes del Silencio. Aún te sale la voz: toca CREAR, di «perro» y nombrarlo será crearlo. Hazlo y vuelve.','Tu primera criatura. Marta sonríe por primera vez en años: nadie había nombrado nada en la plaza desde el Silencio.'],
 ['La mezcla','Dos nombres dichos juntos regresan a la raíz de la que vinieron: eso es fusionar. Crea dos cosas y únelas, a ver qué recuerda el mundo.','«Recordar» sonó fuerte en la plaza. Dos cronistas de la ventana se asomaron y se escondieron.'],
 ['Ruedas','El Silencio nos dejó sin caminos. Nombra un vehículo y súbete con MONTAR: lo que nombras, te lleva.','Con ruedas propias ya puedes llegar a la Fuente. Marta dice que el Consejo nunca previó que alguien fuera tan rápido.'],
 ['Los primeros Ecos','Son Ecos: palabras que nadie volvió a decir y se pudrieron en bandidos. Hoy asaltan las afueras, tres. Acaba con ellos con lo que hayas creado.','Cuando cae un Eco queda una sílaba suelta en el aire. Marta las guarda en un frasco. «No se pierde nada», dice.'],
 ['Una carta urgente','Un Cronista disidente guarda una página del Archivo. Lleva esta carta y habla con él. Y pasa por el ARCHIVO (puerta de luz violeta): ahí quedan tus Fragmentos.','La página decía: «La Fuente volverá a ser río cuando alguien despierte con la voz entera.» Nadie la había leído porque estaba en un margen.'],
 ['Abrir paso','El Consejo tapió el camino de la Fuente con una torre vieja. Derríbala con explosivos o armas pesadas.','La torre cayó y debajo había una escalera. El viento que sube huele a agua. Aún queda el Guardián.'],
 ['La carrera del Consejo','El Consejo aún cree que eres un artífice menor. Gana su carrera y bajarán la guardia.','Ganaste. Un Consejero pagó su apuesta sin mirarte a los ojos: sabe quién eres.'],
 ['El mapa dorado','Mi hermano Aurel enterró el último Fragmento de Verbo que tenía el Consejo. Sigue la luz dorada y tráelo.','Dentro: una carta. «Aurel: guarda tu nombre aunque tengas que guardarlo en piedra.» Marta no dice nada en un buen rato.'],
 ['La banda del Eco Mayor','Los Ecos se juntaron bajo un líder, el Eco Mayor. Ocho. Ve preparado: fusiona, mejora en el Taller, trae lo mejor que hayas creado.','Los Ecos se dispersaron. Los que sobreviven repiten una sola palabra: «Aurel».'],
 ['EL GUARDIÁN','Es él: el Guardián de piedra. Antes de ser piedra fue Aurel, el primer Artífice: se ofreció para custodiar la Fuente cuando el Consejo la ató. Crea algo épico y derríbalo: la piedra se romperá y el Verbo volverá.','']];
for(let i=0;i<CH.length;i++){CH[i].n=CHL[i][0];CH[i].x=CHL[i][1]}
{const f=storyDone;storyDone=function(m){const idx=m&&m.story;f(m);if(idx==null||!CHL[idx])return;
 if(CHL[idx][2])loreCard(CHL[idx][0].toUpperCase()+' · COMPLETADO',CHL[idx][2],'Continuar');
 if(idx===CH.length-1){const n=loreCount(),full=n>=FRAG.length;
  loreCard(full?'EL VERBO VUELVE':'LA PIEDRA SE ROMPE',full?
   'Al caer, el Guardián abre los ojos: es Aurel. «Leíste todos los márgenes», dice. «Entonces sabes que el Consejo no era el enemigo: lo era el miedo a la voz de los demás.»\n\nLa Fuente vuelve a ser río. Marta, por fin, dice en voz alta ochocientos nombres. Todo Hálito se llena de cosas nuevas.\n\n(FINAL VERDADERO: reuniste los '+FRAG.length+' Fragmentos.)':
   'El Guardián se desmorona y la Fuente vuelve a correr, pero a medias: sin todos los Fragmentos no sabes qué nombres devolver primero. Marta cree que alguien, con paciencia, aún puede completar el relato.\n\n(Fragmentos: '+n+' de '+FRAG.length+'. Busca el resto para el final verdadero.)','Fin')}}}
/* ---- Fragmentos de memoria ---- */
const FRP=[];let frT=0;
function frScan(){FRP.length=0;if(!G.open||(G.world||0)!==0)return;const pi=Math.round(P.x/BLK),pj=Math.round(P.z/BLK);
 for(let i=pi-3;i<=pi+3;i++)for(let j=pj-3;j<=pj+3;j++){if(i===0&&j===0)continue;if(Math.max(Math.abs(i),Math.abs(j))>=HALF)continue;
  const h=hstr('fr'+i+','+j)>>>0;if(h%5)continue;const id=(h>>>3)%FRAG.length;if(LORE.got.includes(id))continue;
  const a=((h>>>7)%1000)/1000;FRP.push({id,x:i*BLK+22,z:j*BLK+(a-.5)*22})}}
{const f=updEvents;updEvents=function(dt){f(dt);if(G.state!=='play'||G.paused||P.hp<=0)return;frT-=dt;if(frT<=0){frT=1;frScan()}
 for(const q of FRP)if(!LORE.got.includes(q.id)&&Math.hypot(q.x-P.x,q.z-P.z)<2.8){LORE.got.push(q.id);loreSave();G.money=(G.money||0)+40;sfx('ready');vibr(40);
  loreCard('FRAGMENTO '+loreCount()+' / '+FRAG.length+' · '+FRAG[q.id][0],FRAG[q.id][1]+'\n\n+$40 · queda guardado en el Archivo.','Guardar');frScan();break}}}
{const f=drawOpen;drawOpen=function(){f();if(!G.open)return;const t=TIME,E=(x,y,z,ry,sx,sy,sz,r,g,b)=>{trs(Mt,x,y+terrenoY(x,z),z,ry,0,sx,sy,sz);/* sobre el suelo real: en Matanzas el terreno está a ~18 m y las marcas quedaban enterradas, solo asomaba la columna */gl.uniformMatrix4fv(U.uM,false,Mt);setU(2,0,1,r,g,b,0);unitBox.draw()};
 for(const q of FRP){E(q.x,1.4+Math.sin(t*2.4+q.id)*.2,q.z,t*1.6,.6,.9,.6,.75,.45,1);/* sin columna de luz de 48 m: en pantalla parecía una raya rota; el fragmento se ve en el radar */}
 for(const[k,R]of SHOPS){const x=(R.x0+R.x1)/2,z=(R.z0+R.z1)/2;const dd=Math.hypot(x-P.x,z-P.z);if(dd>260||dd<16||(typeof mrActivo==='function'&&mrActivo()))continue;const c=SHOPT[R.t].c;E(x,30,z,0,.4,60,.4,((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255)}}}
{const f=openRadar;openRadar=function(dot){f(dot);for(const q of FRP)dot(q.x,q.z,'#b36bff',4);for(const[k,R]of SHOPS)dot((R.x0+R.x1)/2,(R.z0+R.z1)/2,R.t===6?'#b06aff':'#ffd23a',6)}}
/* ---- Archivo y diario ---- */
SHOPT.push({n:'ARCHIVO DEL VERBO',p:0,k:'l',ids:[],c:0xb06aff});
function openDiario(){mdlOpen(()=>({title:'ARCHIVO DEL VERBO',sub:'Fragmentos: '+loreCount()+' de '+FRAG.length+'. Hálito, el Silencio y la Fuente: lo que has reunido.',rows:FRAG.map((q,i)=>{const g=LORE.got.includes(i);return{n:g?(i+1)+'. '+q[0]:(i+1)+'. ???',d:g?q[1]:'Fragmento sin encontrar: busca luces moradas en las calles de Hálito.',p:g?'✓':'',fn(){}}}).concat([{n:'Repetir el prólogo',d:'Vuelve a leer cómo empezó todo',p:'',fn(){mdlClose();lorePrologo()}}])}))}
{const f=openTienda;openTienda=function(R){if(SHOPT[R.t]&&SHOPT[R.t].k==='l')return openDiario();return f(R)}}
/* ---- tiendas y archivo en la ciudad ---- */
const SHOPFIX={'1,0':0,'0,1':1,'-1,0':6,'0,-1':4};
function shopTp(i,j){if(!(G.open&&(G.world||0)===0&&Math.max(Math.abs(i),Math.abs(j))<HALF&&!(i===0&&j===0)))return undefined;const k=i+','+j,h=hstr('sh'+k)>>>0;let tp=SHOPFIX[k];if(tp===undefined&&h%100<12)tp=h%6;return tp}
function lmAt(i,j){if(!(G.open&&(G.world||0)===0&&Math.max(Math.abs(i),Math.abs(j))<HALF-1&&!(i===0&&j===0)))return -1;if(shopTp(i,j)!==undefined)return -1;const bo=bioOf(i,j);if(bo!=='centro'&&bo!=='urbano')return -1;if((hstr('lm'+i+','+j)>>>0)%9)return -1;return BAR.indexOf(barrio(i,j))}
{const f=genChunk;genChunk=function(i,j,sync){const k=i+','+j,tp=shopTp(i,j);
 if(tp!==undefined){try{PK=[];CKEY=k;pkn=0;PKR=[];return shopChunk(i,j,sync,tp)}catch(e){LOGE(e)}}
 const lm=lmAt(i,j);if(lm>=0){try{PK=[];CKEY=k;pkn=0;PKR=[];return landmarkChunk(i,j,sync,lm)}catch(e){LOGE(e)}}
 return f(i,j,sync)}}
function shopChunk(i,j,sync,tp){const WG=new GB(),PG=new GB(),boxes=[],cx=i*BLK,cz=j*BLK,r=mul32(hstr(i+','+j)+7),COL=[0xe9d8b8,0xcfe0d0,0xf0c8c0,0xc8d8f0];
 pb(PG,cx,0,cz,LOT+2,.16,LOT+2,0xc3ced9);pb(PG,cx,.16,cz,LOT-2,.06,LOT-2,0xd9d2c0);
 shop(PG,boxes,k2(i,j),cx,cz-5,13,10.5,tp===6?0xcdb8f0:COL[(r()*4)|0],1,tp);
 for(const[sx,sz]of[[-11,12],[11,12],[-11,-13],[11,-13]])tree(PG,boxes,cx+sx,cz+sz,.9);
 for(const[x,z]of[[-8,10],[8,10],[-15,0],[15,0]])if(pOK(cx+x,cz+z,5.4,'lamp'))lampPost(PG,cx+x,cz+z,x>0?0:Math.PI);
 const carC=[0xe0412f,0x2f7de0,0xf5d23a,0xf2f4f7,0x3fb04a];for(let n=0;n<2;n++)if(r()<.7)parked(PG,boxes,cx+(r()<.5?-6:6)+ (r()-.5)*2,cz+9.5,false,carC[(r()*5)|0]);
 return mkChunk(i,j,sync,boxes,WG,PG)}
const k2=(i,j)=>i+','+j;
/* ---- arranque: prólogo la primera vez ---- */
{const f=startGame;startGame=function(mode){f(mode);if(mode==='open'&&!NET.on&&!LORE.intro)setTimeout(lorePrologo,1500)}}

/* ---- luz y sombras: una sola vez, restablece el modo ligero que quitaba detalle y sombras ---- */
if(!GFX.v3){GFX.v3=1;GFX.lo=GFX.q==='bajo'?1:0;if(GFX.q!=='bajo')GFX.sh=true;applyGfx()}
