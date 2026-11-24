"""Extract only selected official CC0 asset folders, safely; retain archive SHA-256."""
import pathlib,sys,zipfile,hashlib,json,shutil
archive,out=map(pathlib.Path,sys.argv[1:]);out.mkdir(parents=True,exist_ok=True)
names={'male_casualsuit01','short01','young_caucasian_male'}
manifest=[]
with zipfile.ZipFile(archive) as z:
 for entry in z.infolist():
  p=pathlib.PurePosixPath(entry.filename)
  if entry.is_dir() or p.is_absolute() or '..' in p.parts or entry.file_size>50*1024*1024:continue
  # Some skin packs use flat files under skins/; include only the chosen skin
  if not (names.intersection(p.parts) or any(p.name.startswith(n+'.') or p.name.startswith(n+'_') for n in names)):continue
  target=out.joinpath(*p.parts)
  if not target.resolve().is_relative_to(out.resolve()):raise ValueError('Unsafe path')
  target.parent.mkdir(parents=True,exist_ok=True)
  with z.open(entry) as f,target.open('wb') as g:shutil.copyfileobj(f,g)
  manifest.append({'path':str(p),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'bytes':entry.file_size})
if not manifest:raise ValueError('No selected assets in system archive')
for name,ext in [('male_casualsuit01','.mhclo'),('short01','.mhclo'),('young_caucasian_male','.mhmat')]:
 if len(list(out.rglob(name+ext)))!=1:raise ValueError('Missing selected asset '+name)
h=hashlib.sha256()
with archive.open('rb') as f:
 for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
(out/'selected-manifest.json').write_text(json.dumps({'archive_sha256':h.hexdigest(),'source':'https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html','license':'CC0-1.0','files':manifest},indent=2))
print('SELECTED OFFICIAL ASSETS',len(manifest))
