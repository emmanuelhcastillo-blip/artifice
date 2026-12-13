import zipfile, os, sys, struct
old, www, out = sys.argv[1:4]
zi = zipfile.ZipFile(old)
zo = zipfile.ZipFile(out, 'w')
def put(ni,data,**kw):
    if ni.compress_type==0:
        al=4096 if ni.filename.endswith('.so') else 4
        off=zo.fp.tell()+30+len(ni.filename.encode())
        pad=(-off)%al
        if pad and pad<4: pad+=al
        if pad: ni.extra=struct.pack('<HH',0xD935,pad-4)+b'\0'*(pad-4)
    zo.writestr(ni,data,**kw)
keep_pub = {'assets/public/cordova.js','assets/public/cordova_plugins.js'}
n_old=n_new=0
for info in zi.infolist():
    nm = info.filename
    if nm.startswith('META-INF/') and (nm.endswith(('.SF','.RSA','.EC','.DSA')) or nm=='META-INF/MANIFEST.MF'):
        continue
    if nm.startswith('assets/public/') and nm not in keep_pub:
        continue
    data = zi.read(nm)
    ni = zipfile.ZipInfo(nm, date_time=info.date_time); ni.compress_type = info.compress_type; ni.external_attr = info.external_attr
    put(ni, data); n_old+=1
for root,_,files in os.walk(www):
    for f in sorted(files):
        p = os.path.join(root,f); rel = os.path.relpath(p, www).replace(os.sep,'/')
        ni = zipfile.ZipInfo('assets/public/'+rel, date_time=(1981,1,1,1,1,0))
        ni.compress_type = zipfile.ZIP_DEFLATED
        ni.external_attr = 0o644<<16
        with open(p,'rb') as fh: put(ni, fh.read(), compresslevel=9)
        n_new+=1
zo.close(); print('viejas',n_old,'nuevas',n_new)
