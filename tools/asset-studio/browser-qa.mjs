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
 await p.screenshot({path:'qa-evidence/'+name+'.png'});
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
 const cdp=await context.newCDPSession(p);const rect=await p.locator('canvas').boundingBox();const x=Math.round(rect.x+rect.width*.5),y=Math.round(rect.y+rect.height*.5);
 const before=await p.evaluate(()=>window.__assetQA.snapshot());await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:0}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+90,y:y+25,id:0}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(400);
 const after=await p.evaluate(()=>window.__assetQA.snapshot());assert(Math.hypot(...before.camera.map((x,i)=>x-after.camera[i]))>1e-4,'touch orbit failed');
 report.push({touchOrbit:true,shaderErrors:errors});assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS: PBR, 2 rigged assets with real vertex deformation, textured alpha, touch orbit and quality controls');
}finally{fs.writeFileSync('qa-evidence/report.json',JSON.stringify({report,errors},null,2));await browser.close()}
