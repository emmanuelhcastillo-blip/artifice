const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const [base,candidato,renderer]=process.argv.slice(2);
const sourceMesh=fs.readFileSync(renderer,'utf8').split('class Mesh{')[1].split('/* caja general')[0];
function run(file,patched){
 const log=[],gl={deleteBuffer:b=>log.push(b),deleteVertexArray:a=>log.push(a)};
 const c={gl,fetch:()=>new Promise(()=>{}),performance:{now:()=>0},G:{open:true},P:{x:0,z:0},BLK:44,groundM:null,sandM:null,seaM:{draw(){}},LOGE:e=>{throw e}};
 for(const f of 'terrenoY mkGround pushBoxes solidAt rayBox genChunk disposeChunk streamChunks drawObjs setMode enterWorld startGame spawnAround manageVehs actualizarTransito zoneAt menuCam openMapa freeSpot updCivil updOpen'.split(' '))c[f]=()=>false;
 vm.createContext(c);
 const program='class Mesh{'+sourceMesh+fs.readFileSync(file,'utf8')+`
 MR.ok=true;
 const fields=['walls','plain','det','arb','luz'];
 function m(k){const mesh=Object.create(Mesh.prototype);mesh.bufs=[k+':a',k+':b',k+':c',k+':d'];mesh.ib=k+':i';mesh.vao=k+':vao';return mesh}
 const set=(T,id)=>{for(const f of fields)T[f]=m(id+':'+f);return T};
 function init(key,kx,kz,id){
  const tile=set({k:key,kx,kz,cajas:[{x0:0,x1:12,z0:0,z1:12,h:3}]},id);
  const street={pts:[[0,0],[4,4]]};mrRedAgregar(key,[street]);mrRegistrarCajas(tile);
  MR.calles.set(key,[1]);MR.tes.set(key,tile);return [tile,street];
 }
 const [vecino,viva]=init('0_0',0,0,'vecina');
 const test=[];
 for(let i=0;i<3;i++){
  const [lejos,v]=init('4_0',4,0,'lejos'+i);
  MR.cola={T:lejos,g:{next(){throw new Error('Una tesela expulsada no debería seguir construyéndose')}}};
  mrBombear(0);
  let a=MR.cajas.get('0,0'),r=MR.red.get('0,0');
  test.push({sale:!MR.tes.has('4_0')&&!MR.calles.has('4_0')&&!MR.vias.has('4_0')&&!MR.cola&&v.muerta===true,
    conserva:MR.tes.get('0_0')===vecino&&a.length===1&&a[0].tes==='0_0'&&r.every(x=>x[0]===viva)&&!viva.muerta,
    nulas:fields.filter(f=>lejos[f]===null).length});
  if(typeof mrLiberarMallas==='function')mrLiberarMallas(lejos);
 }
 JSON.stringify(test);
 `;
 const tests=JSON.parse(vm.runInContext(program,c));
 assert.ok(tests.every(t=>t.sale&&t.conserva));
 assert.ok(log.every(x=>!x.includes('vecina')));
 assert.equal(new Set(log).size,log.length);
 assert.equal(tests.reduce((p,t)=>p+t.nulas,0),patched?15:0);
 assert.equal(log.filter(x=>x.endsWith(':vao')).length,patched?15:6);
 assert.equal(log.filter(x=>!x.endsWith(':vao')).length,patched?75:30);
 return {ciclos:tests.length,vao:log.filter(x=>x.endsWith(':vao')).length,buffers:log.filter(x=>!x.endsWith(':vao')).length,vecinas_intactas:true};
}
const result={tipo:'Prueba de regresión del módulo real, WebGL simulado; no medición de Android ni FPS',base:run(base,false),candidato:run(candidato,true)};
console.log(JSON.stringify(result,null,2));
