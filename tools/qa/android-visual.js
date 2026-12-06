const {chromium}=require('playwright');
const path=require('node:path');
const [file='www/index.html',out='qa-web/artifice']=process.argv.slice(2);
require('node:fs').mkdirSync(path.dirname(out),{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await b.newContext({viewport:{width:820,height:460},hasTouch:true,isMobile:true});
 const p=await ctx.newPage(), errors=[];
 p.on('pageerror',e=>{errors.push(String(e));console.log('Error',String(e))});
 p.on('console',m=>{if(m.type()==='warning'&&m.text().startsWith('[ARTÍFICE]'))console.log(m.text())});
 await p.addInitScript(()=>{
   localStorage.setItem('art_lore',JSON.stringify({intro:1,got:[]}));
   localStorage.setItem('art_gfx_dev','{}');
   localStorage.setItem('art_gfx',JSON.stringify({q:'alto',pr:.75,sh:true,shr:1024,det:1,auto:false}));
   Math.random=(()=>{let k=123123;return()=>((k=Math.imul(k,1664525)+1013904223|0)>>>0)/4294967296})();
   const W=WebGL2RenderingContext.prototype, f=W.bindFramebuffer,o=W.drawElements;
   let fb;
   window.__draw={n:0,main:0,shadow:0,total:0};
   W.bindFramebuffer=function(t,v){fb=v;return f.apply(this,arguments)};
   W.drawElements=function(t,n){const d=window.__draw;d.n++;d[fb?'shadow':'main']+=n/3;return o.apply(this,arguments)};
 });
 await p.goto('file://'+path.resolve(file),{waitUntil:'domcontentloaded',timeout:60000});
 await p.waitForFunction(()=>typeof startGame==='function'&&typeof MATS!=='undefined'&&MATS.on&&chunks.size>0,null,{timeout:55000});
 await p.evaluate(()=>{if(typeof render==='function')window.__booted=true});
 await p.evaluate(()=>{
   startGame('open');G.day=.78;G.paused=true;P.yaw=0;P.pitch=0;
   ents.length=0;vehs.length=0;P.x=22;P.z=22;cam.x=22;cam.z=22;cam.y=1.64;cam.yaw=0;cam.pitch=0;
   const targets=['civil','policia','doctor','rockero','bombero'];
   targets.forEach((id,i)=>{const e=spawnCiv(id,19.4+i*1.3,17.4,{name:'V'+i});e.yaw=Math.PI;e.mv=i===0?5:i===1?2.2:0;e.t=2.1;
     if(typeof avanzarRigUrbano==='function'){for(let k=0;k<14;k++)avanzarRigUrbano(e,.03)}
   });
 });
 const sample=()=>p.evaluate(()=>new Promise(resolve=>{
   let n=0, d=window.__draw;d.main=d.shadow=d.n=0;
   const tick=()=>{if(n++<4)requestAnimationFrame(tick);else resolve({tri:d.main/n,shadow:d.shadow/n,calls:d.n/n,gl:gl.getError(),rigs:ents.filter(e=>e.rigU).length,actores:ents.map(e=>[e.it.id,!!e.rigU]),chunks:chunks.size,paisajes:[...chunks.values()].filter(c=>c.terrain).length})};
   requestAnimationFrame(tick);
 }));
 const city=await sample(); console.log('Ciudad',city);
 if(city.gl||city.rigs!==5||city.tri+city.shadow===0)throw Error('La escena urbana o los cinco rigs no se dibujaron');
 await p.screenshot({path:out+'-ciudad.png',timeout:60000});
 for(const idx of [1,2,3,4,5,6]){
  await p.evaluate(i=>{enterWorld(i,true);G.paused=true;G.day=.76;cam.x=22;cam.y=2.2;cam.z=22;cam.yaw=.5;cam.pitch=-.085;},idx);
  const res=await sample();
  console.log('Planeta',idx,res);
  if(res.gl||res.paisajes===0||res.tri+res.shadow===0)throw Error('Planeta sin terreno o con error WebGL: '+idx);
  if(idx===2||idx===6)await p.screenshot({path:out+'-mundo'+idx+'.png',timeout:60000});
 }
 console.log('Errores de página:',errors.length);await b.close();if(errors.length)process.exit(2);
})().catch(e=>{console.error(e);process.exit(1)});
