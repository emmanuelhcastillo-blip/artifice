import json,urllib.request,pathlib,hashlib,sys,urllib.parse
p=pathlib.Path(sys.argv[1]);p.mkdir(parents=True,exist_ok=True)
ua="ARTIFICE Asset Studio / noncommercial development QA"
def get(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":ua}),timeout=90) as f:return f.read()
a=json.loads(get("https://api.polyhaven.com/files/kloofendal_48d_partly_cloudy_puresky"))["hdri"]["1k"]["hdr"]
u=urllib.parse.urlparse(a["url"])
assert u.scheme=="https" and u.hostname=="dl.polyhaven.org"
b=get(a["url"])
assert len(b)==a["size"]
if a.get("md5"):assert hashlib.md5(b).hexdigest()==a["md5"]
(p/"sky.hdr").write_bytes(b)
(p/"sky.json").write_text(json.dumps({"source":"https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky","license":"CC0","sha256":hashlib.sha256(b).hexdigest()},indent=2))
