"""Dibuja un plano de www/mundo para comprobar los datos. Uso: python3 tools/osm/plano.py SALIDA.png x0 z0 x1 z1 escala(m/px)"""
import sys, json, glob
from PIL import Image, ImageDraw
out, x0, z0, x1, z1, k = sys.argv[1], *map(float, sys.argv[2:7])
W, H = int((x1 - x0) / k), int((z1 - z0) / k); im = Image.new('RGB', (W, H), (236, 226, 200)); d = ImageDraw.Draw(im)
I = json.load(open('www/mundo/indice.json')); T, PQ = I['tes'], I['paquete']
def px(x, z): return ((x - x0) / k, (z - z0) / k)
def pts(a): return [px(a[i] / 10, a[i + 1] / 10) for i in range(0, len(a), 2)]
COL = {'mar': (110, 170, 205), 'agua': (120, 180, 215), 'bosque': (120, 160, 95), 'monte': (160, 180, 120), 'hierba': (175, 205, 135), 'parque': (140, 195, 110), 'cultivo': (210, 215, 150),
       'residencial': (228, 214, 196), 'industrial': (205, 195, 205), 'comercial': (235, 200, 190), 'playa': (240, 225, 170), 'cancha': (150, 200, 140), 'plaza': (225, 220, 210), 'escuela': (240, 220, 180)}
capas = {'a': [], 'r': [], 'c': [], 'e': []}
for f in glob.glob('www/mundo/t/*.json'):
    px_, pz_ = map(int, f.split('/')[-1][:-5].split('_'))
    if (px_ + 1) * T * PQ < x0 or px_ * T * PQ > x1 or (pz_ + 1) * T * PQ < z0 or pz_ * T * PQ > z1: continue
    for t in json.load(open(f)).values():
        for kk in capas: capas[kk] += t.get(kk, [])
for a in capas['a']:
    if len(a[1]) >= 6: d.polygon(pts(a[1]), fill=COL.get(a[0], (220, 215, 200)))
for r in capas['r']: d.line(pts(r[2]), fill=(100, 160, 210), width=max(1, int(r[0] / 10 / k)))
for c in sorted(capas['c'], key=lambda c: c[1]):
    col = (255, 255, 255) if c[0] < 99 else (90, 90, 90)
    if c[0] in (16, 17, 18, 19): col = (200, 180, 150)
    d.line(pts(c[7]), fill=(120, 120, 120), width=max(1, int(c[1] / 10 / k) + 2)); d.line(pts(c[7]), fill=col, width=max(1, int(c[1] / 10 / k)))
for e in capas['e']:
    if len(e[4]) >= 6: d.polygon(pts(e[4]), fill=(200, 120, 100) if not e[3] else (215, 160, 130), outline=(120, 70, 60))
im.save(out); print(W, H)
