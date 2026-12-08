from pathlib import Path
import sys
if len(sys.argv)!=5:
 raise SystemExit('Uso: python preparar-arnez-webgl2.py BASE.js CANDIDATO.js ENGINE.js CARPETA_SALIDA')
base,candidato,motor,salida=map(Path,sys.argv[1:])
salida.mkdir(parents=True,exist_ok=True)
engine=motor.read_text()
mesh='class Mesh{'+engine.split('class Mesh{',1)[1].split('/* caja general',1)[0]
common="""const gl=document.getElementById('cv').getContext('webgl2');
const fetch=()=>new Promise(()=>{}),G={open:true},P={x:0,z:0},BLK=44,groundM=null,sandM=null,seaM={draw(){}},LOGE=e=>{throw e};
"""
names='terrenoY mkGround pushBoxes solidAt rayBox genChunk disposeChunk streamChunks drawObjs setMode enterWorld startGame spawnAround manageVehs actualizarTransito zoneAt menuCam openMapa freeSpot updCivil updOpen'.split()
common+='let '+','.join(f'{n}=()=>false' for n in names)+';\n'
test=r'''
const out=[];
try{
 if(!gl)throw Error('WebGL2 unavailable');
 MR.ok=true;
 const groups=['walls','plain','det','arb','luz'];
 const geom={p:[0,0,0,0,1,0,1,0,0],n:[0,0,1,0,0,1,0,0,1],c:[1,1,1,1,1,1,1,1,1],u:[0,0,0,1,1,0],i:[0,1,2]};
 const t=(k,kx)=>Object.assign({k,kx,kz:0,cajas:[]},Object.fromEntries(groups.map(f=>[f,new Mesh(geom)])));
 const v=t('0_0',0);MR.tes.set(v.k,v);
 for(let i=0;i<3;i++){
  const F=t('4_0',4),original=groups.map(k=>F[k]);
  MR.tes.set(F.k,F); mrBombear(0);
  const vivos=original.filter(v=>gl.isVertexArray(v.vao)).length;
  const buffers=original.flatMap(v=>[...v.bufs,v.ib]).filter(b=>gl.isBuffer(b)).length;
  out.push({vao_liberados:5-vivos,buffers_liberados:25-buffers,vecina_intacta:gl.isVertexArray(v.walls.vao)&&gl.isBuffer(v.walls.ib),expulsada:!MR.tes.has(F.k),error_gl:gl.getError()});
  if(typeof mrLiberarMallas==='function')mrLiberarMallas(F);
 }
 document.documentElement.setAttribute('data-resultado',JSON.stringify(out));
}catch(e){document.documentElement.setAttribute('data-error',String(e));}
'''
for n,f in [('base',base),('candidato',candidato)]:
 (salida/('artifice-webgl-'+n+'.html')).write_text('<!doctype html><canvas id="cv"></canvas><script>'+common+mesh+Path(f).read_text()+test+'</script>')
