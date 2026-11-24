"""Download one CC0 model via Poly Haven's documented public API; validate checksums.
Source credits retained. No bulk harvesting or external runtime calls.
"""
import json, urllib.request, pathlib, hashlib, sys, urllib.parse, re
root=pathlib.Path(sys.argv[1]).resolve();root.mkdir(parents=True,exist_ok=True)
asset=sys.argv[2] if len(sys.argv)>2 else "modular_fort_01"; ua="ARTIFICE-AssetStudio/1.0 (architecture QA; GitHub emmanuelhcastillo-blip/artifice)"
def get(url):
 req=urllib.request.Request(url,headers={"User-Agent":ua})
 with urllib.request.urlopen(req,timeout=90) as r:return r.read()
def safe(name):
 p=pathlib.PurePosixPath(urllib.parse.unquote(name))
 if p.is_absolute() or ".." in p.parts:raise ValueError("Unsafe asset path "+name)
 return p
def download(meta,name):
 if not isinstance(meta,dict) or "url" not in meta:raise ValueError("Invalid file metadata")
 url=meta["url"];u=urllib.parse.urlparse(url)
 if u.scheme!="https" or u.hostname!="dl.polyhaven.org":raise ValueError("Unexpected asset host "+url)
 data=get(url)
 if meta.get("size") is not None and len(data)!=meta["size"]:raise ValueError("Size mismatch "+name)
 if meta.get("md5") and hashlib.md5(data).hexdigest()!=meta["md5"]:raise ValueError("Checksum mismatch "+name)
 p=root/safe(name);p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
 return {"path":name,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"url":url}
doc=json.loads(get("https://api.polyhaven.com/files/"+asset))
entry=doc["gltf"]["1k"]["gltf"]
files=[download(entry,"fort.gltf")]
includes=entry.get("include",{})
for name,meta in includes.items():files.append(download(meta,name))
g=json.loads((root/"fort.gltf").read_text())
for e in g.get("buffers",[])+g.get("images",[]):
 uri=e.get("uri","")
 if uri and not uri.startswith("data:") and not (root/safe(uri)).is_file():raise ValueError("Missing dependency "+uri)
manifest={"id":asset,"source":"https://polyhaven.com/a/"+asset,"author":"See linked source","license":"CC0-1.0","resolution":"1k","files":files}
(root/"manifest.json").write_text(json.dumps(manifest,indent=2))
print("ARCHITECTURE ASSET VERIFIED",len(files),sum(f["bytes"] for f in files))
