/* Regresión de vida urbana y monturas en el juego compilado. */
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');
const {servir}=require('./servidor-estatico');

(async()=>{
 const srv=await servir(path.resolve('www'));
 let browser;
 try{
  browser=await chromium.launch({
   executablePath:process.env.CHROME_BIN||undefined,
   args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],
  });
  const page=await browser.newPage({viewport:{width:800,height:450},isMobile:true,hasTouch:true});
  const errores=[];
  page.on('pageerror',e=>errores.push(e.message));
  await page.addInitScript(()=>{
   requestAnimationFrame=()=>1;
   localStorage.setItem('art_lore','{"intro":1,"got":[]}');
   localStorage.setItem('art_gfx_dev','{}');
  });
  await page.goto(srv.url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.ART&&document.querySelector('#loading').classList.contains('hide'),null,{polling:120});
  const ciudad=await page.evaluate(()=>{
   startGame('open');clearWorldEnts();Object.assign(P,{x:22,y:0,z:22,yaw:0,pitch:0});
   const civil=spawnCiv('civil',22,18,{name:'Vecina'});
   const testigo=spawnCiv('policia',24,18,{name:'Testigo'});
   const antes=d2(civil,P);
   for(const e of [civil,testigo])e.brave=true;
   dmgEnt(civil,5,[],'player');
   const reaccion={civil:civil.team,testigo:testigo.team,fugaTestigo:testigo.fleeT>0,nivel:wantedLvl()};
   for(let i=0;i<55;i++){
    G.time+=1/60;updEnt(civil,1/60);updEnt(testigo,1/60);updPolice(1/60);
   }
   reaccion.huyo=d2(civil,P)>antes+1;reaccion.polInicial=ents.filter(e=>e.police).length;
   for(let i=0;i<70;i++){G.time+=1/60;updPolice(1/60)}
   reaccion.polLlegaron=ents.filter(e=>e.police).length;
   for(const e of ents.slice())if(e.police)removeEnt(e);
   const armado=spawnEnt(eItem('pirata'),'enemy',22,15,1);
   armado.gun={...GUNS.pistola,range:42,rate:1};
   armado.cd=0;
   const pared={x0:20,x1:24,z0:19,z1:19.2,h:4};
   dyn.push(pared);updEnt(armado,1/60);
   reaccion.disparosConMuro=projs.length;
   dyn.pop();armado.cd=0;updEnt(armado,1/60);
   reaccion.disparosSinMuro=projs.length;
   const poli=spawnEnt(eItem('policia'),'enemy',24,20,1);poli.police=true;
   const evento=spawnEnt(eItem('zombi'),'enemy',26,22,1);evento.ev=1;
   P.hp=1;projs.push({team:'enemy',x:P.x,y:1,z:P.z,vx:0,vy:0,vz:0,life:3,dmg:6,col:0xffffff});
   updProj(1/60);
   const respawn={vida:P.hp,nivel:wantedLvl(),policiaRestante:ents.some(e=>e.police),eventoRestante:ents.some(e=>e.ev),proyectiles:projs.length};
   hurtP(25);respawn.protegido=P.hp===100;
   G.time+=7;armado.cd=0;updEnt(armado,1/60);
   respawn.noRecayo=projs.length===0&&armado.desenganchado;
   dmgEnt(armado,1,[],'player');armado.cd=0;updEnt(armado,1/60);
   respawn.reaccionaANuevoAtaque=projs.length>0;
   clearWorldEnts();
   for(let i=0;i<28;i++)managePop();
   reaccion.poblacion=ents.filter(e=>e.team==='civil'&&!e.animal).length;
   return{reaccion,respawn};
  });
  assert.equal(ciudad.reaccion.civil,'civil');
  assert.equal(ciudad.reaccion.testigo,'civil');
  assert.equal(ciudad.reaccion.huyo,true);
  assert.equal(ciudad.reaccion.fugaTestigo,true);
  assert.equal(ciudad.reaccion.nivel,1);
  assert.equal(ciudad.reaccion.polInicial,0);
  assert(ciudad.reaccion.polLlegaron>=1);
  assert(ciudad.reaccion.poblacion<=11);
  assert.equal(ciudad.reaccion.disparosConMuro,0);
  assert(ciudad.reaccion.disparosSinMuro>0);
  assert.deepEqual(ciudad.respawn,{vida:100,nivel:0,policiaRestante:false,eventoRestante:false,proyectiles:0,protegido:true,noRecayo:true,reaccionaANuevoAtaque:true});
  console.log('Ciudad',JSON.stringify(ciudad));

  await page.evaluate(()=>{
   startGame('train');clearWorldEnts();openMk();
  });
  await page.locator('#ti').fill('moto roja de hielo');
  await page.locator('#mkCrear').evaluate(b=>b.click());
  await page.waitForFunction(()=>creating?.phase==='build',null,{polling:100});
  const creacion=await page.evaluate(()=>{
   for(let i=0;i<360&&creating;i++)updCreate(1/60);
   const it=slots[sel],soldado=localItem('soldado sin rifle');
   const firma=it=>JSON.stringify(it.parts.map(p=>({role:p.role,pv:p.pv,boxes:p.boxes.map(b=>b[7]===9?[...b.slice(0,8),MDL_REG[b[8]]]:b)})));
   const palabra='zulquimotica';
   return {id:it.id,kind:it.kind,traits:it.traits,soldado:soldado.id,gun:!!soldado.gun,
    repetible:firma(localItem(palabra))===firma(localItem(palabra)),
    vacio:localItem('¿...?')===null,negacion:localItem('sin portales')===null};
  });
  console.log('Creación',JSON.stringify(creacion));
  assert.equal(creacion.kind,'vehicle');assert(creacion.traits.includes('hielo'));
  assert.equal(creacion.soldado,'soldado');assert.equal(creacion.gun,false);
  assert(creacion.repetible);assert(creacion.vacio);assert(creacion.negacion);

  const vehiculos=await page.evaluate(()=>{
   clearWorldEnts();Object.assign(P,{x:22,y:0,z:22,yaw:0,pitch:0});
   const inicio=sel;
   const caja={x0:12,x1:32,z0:14,z1:21,h:6};const izq={x0:12,x1:21,z0:15,z1:22,h:6},der={x0:23,x1:32,z0:15,z1:22,h:6};
   dyn.push(caja,izq,der);useItem(1/60,true);
   const conserva=!!slots[inicio]&&vehs.length===0;
   dyn.length=0;montar();
   const monto=P.veh?.it.id;
   keys.KeyW=true;
   for(let i=0;i<65;i++)updPlayer(1/60);
   keys.KeyW=false;
   const noSaltaEnMarcha=!!P.veh&&!dismount();
   if(P.veh){P.veh.speed=0;dismount()}
   const bajaEnSuelo=!P.veh&&!solidAt(P.x,P.y+.4,P.z);
   clearWorldEnts();Object.assign(P,{x:22,y:0,z:22,yaw:0});
   const it=makeItem('autobus',{}),v=makeVeh(it,22,22,0,{pop:1});
   const muro={x0:18,x1:26,z0:22+it.ext.z0-1.26,z1:22+it.ext.z0-1.25,h:5};
   dyn.push(muro);v.speed=21;v.slip=0;
   const choque=moveGroundVehicle(v,0,-3);
   const transporteLargo=choque>0&&v.z+it.ext.z0>=muro.z1-.08;
   clearWorldEnts();Object.assign(P,{x:22,y:0,z:22,yaw:0});
   const h=makeVeh(makeItem('helicoptero',{}),22,22,0,{pop:1});mount(h);hud();
   const b=document.querySelector('#tAlt'),nombre=b.textContent;
   const tocar=(el,t)=>el.dispatchEvent(new TouchEvent(t,{bubbles:true,cancelable:true}));
   tocar(document.querySelector('#tJump'),'touchstart');
   for(let i=0;i<120;i++)updVeh(h,1/60,true);
   tocar(document.querySelector('#tJump'),'touchend');
   const alto=h.y,exigeAterrizar=!dismount();
   tocar(b,'touchstart');
   for(let i=0;i<125;i++)updVeh(h,1/60,true);
   tocar(b,'touchend');
   const bajo=h.y,aterriza=dismount();
   clearWorldEnts();Object.assign(P,{x:22,y:0,z:22,yaw:0});
   const nave=makeVeh(makeItem('cohete',{}),22,22,0,{pop:1});mount(nave);hud();spaceInit(0);
   const inicioEspacial=nave.y;
   tocar(b,'touchstart');for(let i=0;i<60;i++)spaceUpdate(1/60);tocar(b,'touchend');
   const bajaEnEspacio=nave.y<inicioEspacial-10;
   const mueble=canRide(makeItem('barril',{}));
   return{conserva,monto,noSaltaEnMarcha,bajaEnSuelo,choque,transporteLargo,nombre,alto,bajo,exigeAterrizar,aterriza,bajaEnEspacio,mueble};
  });
  console.log('Transporte',JSON.stringify(vehiculos));
  assert(vehiculos.conserva);assert.equal(vehiculos.monto,'moto');
  assert(vehiculos.noSaltaEnMarcha&&vehiculos.bajaEnSuelo&&vehiculos.transporteLargo);
  assert.equal(vehiculos.nombre,'BAJAR');assert(vehiculos.alto>4&&vehiculos.bajo<.2&&vehiculos.exigeAterrizar&&vehiculos.aterriza);
  assert(vehiculos.bajaEnEspacio);assert.equal(vehiculos.mueble,false);
  assert.deepEqual(errores,[]);
 }finally{
  if(browser)await browser.close();
  srv.cerrar();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
