"""Select actual licensed source meshes and distinct skin textures from official CC0 archive."""
import pathlib,sys,zipfile,hashlib,json,shutil,posixpath
archive,out=map(pathlib.Path,sys.argv[1:3]);out.mkdir(parents=True,exist_ok=True)
sex=sys.argv[3] if len(sys.argv)>3 else 'male'
if sex not in ('male','female'):raise ValueError('Invalid body selection')
P=pathlib.PurePosixPath
manifest=[]
with zipfile.ZipFile(archive) as z:
 entries={P(e.filename):e for e in z.infolist() if not e.is_dir() and not P(e.filename).is_absolute() and '..' not in P(e.filename).parts and e.file_size<=50*1024*1024}
 def unique(name):
  hits=[p for p in entries if p.name==name]
  if len(hits)!=1:raise ValueError('Expected unique '+name+': '+str(hits))
  return hits[0]
 def fields(p):
  result={}
  for line in z.read(entries[p]).decode('utf8',errors='replace').splitlines():
   a=line.split(None,1)
   if len(a)==2 and not a[0].startswith('#'):result[a[0].lower()]=a[1].strip()
  return result
 def dependency(p,rel):
  q=P(posixpath.normpath(str(p.parent/rel)))
  if q not in entries:raise ValueError('Missing archive dependency '+str(q))
  return q
 base=unique('young_caucasian_'+sex+'.mhmat');short=unique('short01.mhclo')
 def matches(name):return 'female' in name if sex=='female' else 'male' in name and 'female' not in name
 if sex=='male':clothes=unique('male_casualsuit01.mhclo')
 else:
  options=sorted((p for p in entries if p.suffix=='.mhclo' and matches(p.stem.lower()) and 'casual' in p.stem.lower()),key=lambda p:p.stem)
  if not options:raise ValueError('No authored female casual fitting asset found')
  clothes=options[0]
 hair_candidates=[p for p in entries if p.suffix=='.mhclo' and p.parent.parent==short.parent.parent and p!=short]
 priorities=('long01','ponytail01','bob01','short02','braid01','medium01')
 hair_candidates.sort(key=lambda p:(priorities.index(p.stem) if p.stem in priorities else 99,p.stem))
 hair=[short]
 for p in hair_candidates:
  try:
   a=fields(p);m=dependency(p,a['material']);tex=fields(m);dependency(m,tex.get('diffusetexture',tex.get('basecolortexture','')));dependency(p,a['obj_file'])
  except (KeyError,ValueError):continue
  hair.append(p)
  if len(hair)==3:break
 if len(hair)<3:raise ValueError('Need three source hairstyles; discovered '+str(hair_candidates))
 def diffuse(p):
  a=fields(p);return dependency(p,a.get('diffusetexture',a.get('basecolortexture','')))
 skins=[base];seen={hashlib.sha256(z.read(entries[diffuse(base)])).hexdigest()}
 candidates=[p for p in entries if p.suffix=='.mhmat' and p!=base and (p.parent==base.parent or 'skins' in p.parts) and matches(p.stem.lower())]
 candidates.sort(key=lambda p:(0 if 'young' in p.stem else 1,p.stem))
 for p in candidates:
  try:q=diffuse(p)
  except ValueError:continue
  digest=hashlib.sha256(z.read(entries[q])).hexdigest()
  if digest in seen:continue
  skins.append(p);seen.add(digest)
  if len(skins)==4:break
 if len(skins)<3:raise ValueError('Need at least three distinct skin textures; found '+str(skins))
 chosen=set()
 for p in [clothes,*hair]:
  chosen.update(q for q in entries if q.is_relative_to(p.parent))
  a=fields(p);m=dependency(p,a['material']);chosen.add(m);chosen.add(dependency(p,a['obj_file']))
  for k,v in fields(m).items():
   if k in ('diffusetexture','basecolortexture','normalmaptexture','normalmap','roughnessmaptexture','roughnesstexture'):chosen.add(dependency(m,v))
 for p in skins:
  chosen.add(p)
  for k,v in fields(p).items():
   if k in ('diffusetexture','basecolortexture','normalmaptexture','normalmap','roughnessmaptexture','roughnesstexture'):chosen.add(dependency(p,v))
 for p in sorted(chosen):
  target=out.joinpath(*p.parts)
  if not target.resolve().is_relative_to(out.resolve()):raise ValueError('Unsafe path')
  target.parent.mkdir(parents=True,exist_ok=True)
  with z.open(entries[p]) as a,target.open('wb') as b:shutil.copyfileobj(a,b)
  manifest.append({'path':str(p),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':entries[p].file_size})
 selection={'body':sex,'clothes':clothes.stem,'hair':[p.stem for p in hair],'skins':[{'id':p.stem,'material':str(p),'diffuse':str(diffuse(p))} for p in skins]}
 (out/'appearance-selection.json').write_text(json.dumps(selection,indent=2))
h=hashlib.sha256()
with archive.open('rb') as stream:
 for chunk in iter(lambda:stream.read(1024*1024),b''):h.update(chunk)
(out/'selected-manifest.json').write_text(json.dumps({'archive_sha256':h.hexdigest(),'source':'https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html','license':'CC0-1.0','files':manifest,'appearance':selection},indent=2))
print('SELECTED OFFICIAL ASSETS',json.dumps(selection))
