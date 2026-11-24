"""Create a fail-closed experimental asset manifest. No internet needed."""
import argparse, hashlib, json, pathlib, struct, urllib.parse
GROUPS = ('architecture-assets','terrain-assets','world-assets','lab-assets','character-assets','anatomy-assets')
CC0 = 'CC0-1.0'
QA = 'QA-only: production rights not cleared'
MPFB = 'https://github.com/makehumancommunity/mpfb2/tree/650c5c53bd6989a8ac264f31fa1d11d4a0c7bd8a/src/mpfb/data'
THREE = 'https://github.com/mrdoob/three.js/tree/r180/examples'
KHR = 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/e124e8d8d7330a5372bc2b4d00d39a4a9d7997ea/Models'
def digest(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
 return h.hexdigest()
def resolve_file(base,name):
 u=urllib.parse.urlparse(name)
 if u.scheme or u.netloc or u.query or u.fragment:raise ValueError('External file URI '+name)
 p=(base/urllib.parse.unquote(u.path)).resolve()
 if not p.is_relative_to(base.resolve()) or not p.is_file():raise ValueError('Missing/unsafe file '+name)
 return p
def gltf_info(p):
 if p.suffix=='.glb':
  with p.open('rb') as f:
   magic,version,total,n,kind=struct.unpack('<5I',f.read(20))
   if magic!=0x46546c67 or version!=2 or total!=p.stat().st_size or kind!=0x4e4f534a:raise ValueError('Invalid GLB '+str(p))
   g=json.loads(f.read(n))
 else:g=json.loads(p.read_text())
 for e in g.get('images',[])+g.get('buffers',[]):
  uri=e.get('uri')
  if uri and not uri.startswith('data:'):resolve_file(p.parent,uri)
 acc=g.get('accessors',[]);tri=vert=morph=0
 for m in g.get('meshes',[]):
  for q in m['primitives']:
   n=acc[q['attributes']['POSITION']]['count'];vert+=n
   if q.get('mode',4)==4:tri+=(acc[q['indices']]['count'] if 'indices' in q else n)//3
   morph=max(morph,len(q.get('targets',[])))
 return {'vertices':vert,'triangles':tri,'materials':len(g.get('materials',[])),'textures':len(g.get('textures',[])),'skins':len(g.get('skins',[])),'joints':max([len(s['joints']) for s in g.get('skins',[])]+[0]),'animations':len(g.get('animations',[])),'morphs':morph}
def build(root):
 root=root.resolve();entries={};declared=set()
 def add(p,source,license,kind,derived=False,expected=None):
  p=p.resolve()
  if not p.is_relative_to(root) or not p.is_file():raise ValueError('Invalid file')
  rel=p.relative_to(root).as_posix();sha=digest(p)
  if expected and sha!=expected:raise ValueError('Hash mismatch '+rel)
  if rel in entries:raise ValueError('Duplicate catalog path '+rel)
  e={'path':rel,'source':source,'license':license,'productionApproved':license==CC0,'kind':kind,'derived':derived,'sha256':sha,'bytes':p.stat().st_size}
  if p.suffix in ('.gltf','.glb'):e['geometry']=gltf_info(p)
  entries[rel]=e
 for d in GROUPS:
  if not (root/d).is_dir():raise ValueError('Missing asset group '+d)
 for d in ['architecture-assets','world-assets/fort','world-assets/barrels','world-assets/crate','world-assets/tree']:
  p=root/d;manifest=json.loads((p/'manifest.json').read_text())
  if manifest['license']!=CC0:raise ValueError('Unexpected license '+d)
  for x in manifest['files']:
   f=resolve_file(p,x['path'])
   if f.stat().st_size!=x['bytes']:raise ValueError('Size mismatch '+str(f))
   add(f,manifest['source'],CC0,'model' if f.suffix in ('.gltf','.glb') else 'dependency',expected=x['sha256'])
  declared.add((p/'manifest.json').relative_to(root).as_posix())
 for x in json.loads((root/'terrain-assets/manifest.json').read_text()):
  if x['license'] not in ('CC0',CC0):raise ValueError('Unexpected terrain license')
  add(resolve_file(root/'terrain-assets',x['file']),x['source'],CC0,'texture',expected=x['sha256'])
 declared.add('terrain-assets/manifest.json')
 sky=json.loads((root/'world-assets/sky.json').read_text())
 if sky['license'] not in ('CC0',CC0):raise ValueError('Unexpected sky license')
 add(root/'world-assets/sky.hdr',sky['source'],CC0,'hdri',expected=sky['sha256']);declared.add('world-assets/sky.json')
 add(root/'world-assets/tree/lod.glb','https://polyhaven.com/a/shrub_02',CC0,'model-lod',True)
 add(root/'anatomy-assets/face-study.glb',MPFB,CC0,'anatomy-study',True)
 for name in ['grass.jpg','Soldier.glb','Lantern.glb','DamagedHelmet.glb']:
  source=THREE if name in ['grass.jpg','Soldier.glb'] else KHR+'/'+name.removesuffix('.glb')
  add(root/'lab-assets'/name,source,QA,'reference-fixture')
 for name in ['Michelle','Soldier','DamagedHelmet']:
  add(root/'character-assets'/(name+'.glb'),KHR+'/DamagedHelmet' if name=='DamagedHelmet' else THREE,QA,'reference-fixture')
 add(root/'world-assets/Michelle.glb',THREE,QA,'reference-fixture')
 for name in ['Fox','CesiumMan']:
  add(root/'world-assets'/(name+'.glb'),KHR+'/'+name,QA,'reference-fixture')
 for d in GROUPS:
  for p in (root/d).rglob('*'):
   if p.is_file() and p.relative_to(root).as_posix() not in entries and p.relative_to(root).as_posix() not in declared:raise ValueError('Uncatalogued asset '+str(p))
 files=sorted(entries.values(),key=lambda e:e['path'])
 return {'version':1,'distribution':'internal experimental QA only','assets':files,'summary':{'files':len(files),'bytes':sum(x['bytes'] for x in files),'productionApproved':sum(x['productionApproved'] for x in files),'qaOnly':sum(not x['productionApproved'] for x in files)}}
def main():
 a=argparse.ArgumentParser();a.add_argument('root',type=pathlib.Path);a.add_argument('--production',action='store_true');args=a.parse_args();m=build(args.root)
 if args.production and m['summary']['qaOnly']:raise SystemExit('Production release blocked: reference assets not cleared')
 (args.root/'asset-catalog.json').write_text(json.dumps(m,indent=2))
 print('ASSET CATALOG VERIFIED',json.dumps(m['summary']))
if __name__=='__main__':main()
