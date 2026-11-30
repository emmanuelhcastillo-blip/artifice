/* Repite las escenas de render y da un resultado reproducible de combate local. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const {servir}=require('./servidor-estatico');

(async()=>{
 const raiz=path.resolve(process.env.ARTIFICE_QA_WWW||'www');
 const servidor=await servir(raiz);
 let navegador;
 try{
  navegador=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,
   args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pagina=await navegador.newPage({viewport:{width:800,height:450},hasTouch:true,isMobile:true});
  const errores=[];
  pagina.on('pageerror',e=>errores.push(e.message));
  await pagina.addInitScript(()=>{
   requestAnimationFrame=()=>1;
   localStorage.setItem('art_lore','{"intro":1,"got":[]}');
   localStorage.setItem('art_gfx_dev','{}');
   localStorage.setItem('art_gfx','{"q":"alto","pr":0.65,"sh":true,"shr":1024,"det":1,"auto":false}');
   let semilla=123123;
   Math.random=()=>((semilla=Math.imul(semilla,1664525)+1013904223|0)>>>0)/4294967296;
   const G=WebGL2RenderingContext.prototype;
   const enlazar=G.bindFramebuffer;
   let destino;
   G.bindFramebuffer=function(...args){destino=args[1];return enlazar.apply(this,args)};
   window.drawQA={llamadas:0,triangulos:0,sombra:0};
   for(const [nombre,cuenta] of [['drawElements',1],['drawArrays',2],['drawElementsInstanced',1],['drawArraysInstanced',2]]){
    const fn=G[nombre];
    G[nombre]=function(...args){
     const n=args[cuenta]/3*(nombre.endsWith('Instanced')?args[4]:1);
     drawQA.llamadas++;drawQA.triangulos+=n;if(destino)drawQA.sombra+=n;
     return fn.apply(this,args);
    };
   }
  });
  await pagina.goto(servidor.url,{waitUntil:'domcontentloaded'});
  await pagina.waitForFunction(()=>window.ART&&document.querySelector('#loading').classList.contains('hide'),null,{polling:120});
  await pagina.evaluate(()=>{
   startGame('open');clearWorldEnts();G.paused=true;G.wxf=0;TIME=14;
   for(const c of chunks.values())c.t=1;
   for(const [id,x,z] of [['civil',21,21],['doctor',25,18],['bombero',18,15],['mariachi',20,10]]){
    const e=spawnCiv(id,x,z,{name:id});e.yaw=3.35;e.t=1.1;avanzarRigUrbano(e,.04);
   }
   makeVeh(makeItem('taxi',{}),25,11,0,{pop:1});
   makeVeh(makeItem('jeep',{}),19,3,3.14,{pop:1});
   Object.assign(cam,{x:22,y:2.1,z:27,yaw:.04,pitch:-.045});render();
  });
  await pagina.waitForFunction(()=>G3.pend.size===0,null,{polling:100});
  const escenas=[
   ['plaza',{x:22,y:2.1,z:27,yaw:.04,pitch:-.045}],
   ['avenida',{x:22,y:2.4,z:3,yaw:0,pitch:-.025}],
  ];
  const medir=async(campos,niebla=0,captura=false)=>pagina.evaluate(({campos,niebla,captura})=>{
   Object.assign(cam,campos);G.wxf=niebla;
   const valores=[],aplicar=setFog,dibujarGLTF=g3Dibujar;
   let cambiosDeAspecto=0;
   setFog=(a,b)=>{valores.push([a,b]);aplicar(a,b)};
   g3Dibujar=(e,...args)=>{if(e.rigU)cambiosDeAspecto++;return dibujarGLTF(e,...args)};
   Object.assign(drawQA,{llamadas:0,triangulos:0,sombra:0});
   try{render();render()}finally{setFog=aplicar;g3Dibujar=dibujarGLTF}
   const info={};for(const k of Object.keys(drawQA))info[k]=Math.round(drawQA[k]/2);
   info.gl=gl.getError();info.nieblas=valores;info.cambiosDeAspecto=cambiosDeAspecto;
   if(captura)info.png=canvas.toDataURL('image/png');
   return info;
  },{campos,niebla,captura});
  const renderizados={};
  for(const [nombre,campos] of escenas)renderizados[nombre]=await medir(campos);
  const destino=process.env.ARTIFICE_QA_CAPTURAS;
  const niebla=await medir(escenas[0][1],.9,!!destino);
  if(destino){
   fs.mkdirSync(destino,{recursive:true});
   const plaza=await medir(escenas[0][1],0,true);
   fs.writeFileSync(path.join(destino,'niebla.png'),Buffer.from(niebla.png.split(',')[1],'base64'));
   fs.writeFileSync(path.join(destino,'plaza.png'),Buffer.from(plaza.png.split(',')[1],'base64'));
   delete niebla.png;
  }
  console.log('Render',JSON.stringify({...renderizados,niebla}));

  const combate=await pagina.evaluate(()=>{
   clearWorldEnts();Object.assign(P,{x:22,y:0,z:26,yaw:0,pitch:0});
   Object.assign(cam,{x:22,y:1,z:26,yaw:0,pitch:0});
   const e=spawnEnt(makeItem('zombi',{}),'enemy',22,20,10);e.yaw=0;e.sc=1;
   const disparar=(lado,h)=>{
    cam.x=22+lado;cam.y=h;e.hp=e.max;
    shoot({...GUNS.pistola,spread:0},{ammo:2});
    return e.hp<e.max;
   };
   const casos={pecho:disparar(0,e.h*.6),cabeza:disparar(0,e.h*.92),
    piernas:disparar(0,.23),alLado:disparar(e.r*1.55,e.h*.52),sobreCabeza:disparar(0,e.h+.15)};
   const pared={x0:20.8,x1:23,z0:22,z1:22.03,h:4};
   dyn.push(pared);casos.disparoEnMuro=disparar(0,e.h*.6);
   cam.y=1.65;e.x=22.5;firing=true;aimAssist(.1);casos.ayudaEnMuro=P.yaw!==0;
   dyn.pop();aimAssist(.1);casos.ayudaVisible=P.yaw<0;firing=false;P.yaw=0;
   e.x=22;e.z=24.3;
   const espada={...GUNS.espada,proj:'melee',range:2.4,demo:0};
   const golpear=()=>{e.hp=e.max;shoot(espada,{ammo:0});return e.hp<e.max};
   dyn.push({...pared,z0:25,z1:25.03});casos.espadaEnMuro=golpear();dyn.pop();
   casos.espadaLibre=golpear();e.y=3.1;casos.espadaDesdeAbajo=golpear();
   return casos;
  });
  console.log('Combate',JSON.stringify(combate));
  if(!process.argv.includes('--medir')){
   const planetas=await pagina.evaluate(()=>[2,6].map(w=>{
    enterWorld(w,true);Object.assign(cam,{x:22,y:2.2,z:22,yaw:.45,pitch:-.05});render();
    return{w,gl:gl.getError(),terreno:[...chunks.values()].some(c=>!!c.terrain)};
   }));
   console.log('Planetas',JSON.stringify(planetas));
   for(const p of planetas){assert.equal(p.gl,0);assert(p.terreno)}
  }
  assert.deepEqual(errores,[]);
  if(!process.argv.includes('--medir')){
   for(const {gl,triangulos,cambiosDeAspecto} of Object.values(renderizados)){
    assert.equal(gl,0);assert(triangulos>10000);assert.equal(cambiosDeAspecto,0);
   }
   assert(niebla.nieblas.some(([a,b])=>a<30&&b<85));
   assert(!niebla.nieblas.some(([a,b])=>a===70&&b===255),'El render anuló la niebla al dibujar el mundo');
   assert.deepEqual(combate,{pecho:true,cabeza:true,piernas:true,alLado:false,sobreCabeza:false,
    disparoEnMuro:false,ayudaEnMuro:false,ayudaVisible:true,espadaEnMuro:false,espadaLibre:true,espadaDesdeAbajo:false});
  }
 }finally{if(navegador)await navegador.close();servidor.cerrar()}
})().catch(e=>{console.error(e);process.exitCode=1});
