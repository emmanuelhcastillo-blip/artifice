import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
fs.mkdirSync('qa-evidence',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:820,height:460},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p=await context.newPage(), errors=[],report=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
async function load(name){
 await p.locator('#file').setInputFiles(path.resolve('qa-fixtures',name+'.glb'));
 await p.waitForFunction(n=>document.querySelector('#status').textContent===n+'.glb · importado',name,{timeout:60000});
 await p.waitForTimeout(200);
 const s=await p.evaluate(()=>window.__assetQA.snapshot());
 assert(s.meshes>0&&s.draws>1&&s.triangles>2&&s.colors>3,name+' must render geometry with visible color variation');
 assert.equal(s.glError,0,name+' GL error');
 await p.locator('#viewport').scrollIntoViewIfNeeded();
 await p.evaluate(()=>window.scrollTo(0,0));
 await p.screenshot({path:'qa-evidence/'+name+'.jpg',type:'jpeg',quality:94});
 await p.locator('#viewport').screenshot({path:'qa-evidence/'+name+'-viewport.jpg',type:'jpeg',quality:96});
 report.push({model:name,...s});return s;
}
try{
 await p.goto('http://127.0.0.1:4173/?qa=1');await p.waitForFunction(()=>window.__assetQA);
 const fox=await load('Fox');assert(fox.maps>0&&fox.skinned>0&&fox.joints>0&&fox.clips.length>0);
 const deformation=await p.evaluate(()=>window.__assetQA.deformation());assert(deformation>1e-5,'Fox vertices did not deform');report.push({foxVertexDisplacement:deformation});
 await p.locator('#bones').check();await p.locator('#collider').check();let s=await p.evaluate(()=>window.__assetQA.snapshot());assert(s.bonesVisible&&s.boundsVisible);
 await p.locator('#bones').uncheck();await p.locator('#collider').uncheck();
 const human=await load('CesiumMan');assert(human.maps>0&&human.skinned>0&&human.joints>0&&human.clips.length>0);
 const humanD=await p.evaluate(()=>window.__assetQA.deformation());assert(humanD>1e-5);report.push({humanVertexDisplacement:humanD});
 const helmet=await load('DamagedHelmet');assert(helmet.maps>0&&helmet.normals>0&&helmet.roughness>0,'PBR maps missing');
 await p.locator('#wire').check();assert((await p.evaluate(()=>window.__assetQA.snapshot())).wire);await p.locator('#wire').uncheck();
 await p.locator('#quality').selectOption('low');s=await p.evaluate(()=>window.__assetQA.snapshot());assert.equal(s.pixelRatio,1);assert.equal(s.shadow,false);
 await p.locator('#quality').selectOption('mobile');assert((await p.evaluate(()=>window.__assetQA.snapshot())).shadow);
 const alpha=await load('AlphaBlendModeTest');assert(alpha.alpha>0&&alpha.alphaTextured>0,'alpha textured material not loaded');
 // File inputs and quality selectors can scroll the mobile layout.
 // Scroll the actual viewport into view before sending screen-coordinate CDP events.
 const cdp=await context.newCDPSession(p);
 await p.locator('canvas').scrollIntoViewIfNeeded();
 await p.evaluate(()=>{window.__touchTrace=[];const canvas=document.querySelector('canvas');for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])canvas.addEventListener(type,e=>window.__touchTrace.push({type,pointerType:e.pointerType,x:e.clientX,y:e.clientY}));});
 const area=await p.evaluate(()=>{const c=document.querySelector('canvas'),r=c.getBoundingClientRect(),v=window.visualViewport;const left=Math.max(0,r.left),right=Math.min(v?.width||innerWidth,r.right),top=Math.max(0,r.top),bottom=Math.min(v?.height||innerHeight,r.bottom);return {left,right,top,bottom,width:innerWidth,height:innerHeight,scrollY:scrollY}});
 const x=Math.round(area.left+(area.right-area.left)*.35),y=Math.round(area.top+(area.bottom-area.top)*.48),dx=Math.min(100,Math.floor((area.right-area.left)*.28)),dy=Math.min(30,Math.floor((area.bottom-area.top)*.15));
 assert(dx>=30&&dy>=5,'canvas not sufficiently visible: '+JSON.stringify(area));
 assert(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)===document.querySelector('canvas'),{x,y}),'gesture start must hit canvas');
 const before=await p.evaluate(()=>window.__assetQA.snapshot());
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});
 for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:Math.round(x+dx*i/8),y:Math.round(y+dy*i/8),id:0}]});await p.waitForTimeout(30);}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await p.waitForTimeout(450);
 const after=await p.evaluate(()=>window.__assetQA.snapshot()),trace=await p.evaluate(()=>window.__touchTrace);
 const delta=Math.hypot(...before.camera.map((x,i)=>x-after.camera[i]));
 report.push({touchDiagnostics:{area,start:[x,y],delta,before:before.camera,after:after.camera,trace}});
 assert(trace.some(e=>e.type==='pointerdown'&&e.pointerType==='touch')&&trace.some(e=>e.type==='pointermove'&&e.pointerType==='touch'),'touch input did not reach canvas');
 assert(delta>1e-4,'touch orbit failed: '+JSON.stringify({delta,trace}));
 report.push({touchOrbit:true,shaderErrors:errors});
 // Compare the same asset before and after repeated replacement; do not confuse different assets with leaks.
 const baseline=await load('DamagedHelmet');
 for(let i=0;i<3;i++){await load('CesiumMan');await load('DamagedHelmet');}
 const final=await p.evaluate(()=>window.__assetQA.snapshot());
 report.push({reloadCycles:3,baseline:baseline.gpuMemory,final:final.gpuMemory});
 assert(final.gpuMemory.geometries<=baseline.gpuMemory.geometries+1,'geometry leak after replacement');
 assert(final.gpuMemory.textures<=baseline.gpuMemory.textures+1,'texture leak after replacement');assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS: PBR, 2 rigged assets with real vertex deformation, textured alpha, touch orbit and quality controls');
}finally{fs.writeFileSync('qa-evidence/report.json',JSON.stringify({report,errors},null,2));await browser.close()}
