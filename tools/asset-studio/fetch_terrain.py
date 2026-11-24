import json,urllib.request,pathlib,hashlib,sys,urllib.parse
root=pathlib.Path(sys.argv[1]);root.mkdir(parents=True,exist_ok=True)
def get(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'ARTIFICE Asset Studio / noncommercial development QA'}),timeout=90) as f:return f.read()
assets=['aerial_grass_rock','rock_path','gravel'];manifest=[]
for i,asset in enumerate(assets):
 d=json.loads(get('https://api.polyhaven.com/files/'+asset))
 for k in ('diff','nor_gl','rough'):
  aliases={'diff':('Diffuse','diff','diffuse'),'nor_gl':('nor_gl','Normal','normal'),'rough':('Rough','rough','Roughness','roughness')}
  key=next((x for x in aliases[k] if x in d),None)
  if key is None:raise ValueError(f'{asset}: missing {k}; available {list(d)}')
  info=d[key]['1k']['jpg'];url=info['url'];u=urllib.parse.urlparse(url)
  assert u.scheme=='https' and u.hostname=='dl.polyhaven.org'
  b=get(url);assert len(b)==info['size']
  if info.get('md5'):assert hashlib.md5(b).hexdigest()==info['md5']
  name=f'{i}-{k}.jpg';(root/name).write_bytes(b);manifest.append({'file':name,'source':'https://polyhaven.com/a/'+asset,'license':'CC0','sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)})
(root/'manifest.json').write_text(json.dumps(manifest,indent=2))
print('TERRAIN MATERIALS VERIFIED',len(manifest),sum(m['bytes'] for m in manifest))
