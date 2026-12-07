"""Genera los planos del mapa del juego desde www/mundo: municipio entero (16 m/px) y centro (2 m/px), en WebP.
Uso: python3 tools/osm/mapa.py"""
import json, glob
from PIL import Image, ImageDraw
I = json.load(open('www/mundo/indice.json')); T, PQ = I['tes'], I['paquete']; X0, Z0, X1, Z1 = I['limites']
MAR = (118, 168, 196); TIERRA = (226, 218, 196)
COL = {'mar': MAR, 'agua': (120, 175, 205), 'bosque': (150, 178, 120), 'monte': (178, 192, 140), 'hierba': (192, 208, 155), 'parque': (160, 200, 128), 'cultivo': (218, 214, 168),
       'residencial': (232, 220, 204), 'industrial': (212, 204, 210), 'comercial': (236, 210, 196), 'playa': (240, 226, 178), 'cancha': (168, 204, 150), 'plaza': (230, 224, 214),
       'escuela': (238, 222, 190), 'cementerio': (205, 210, 195), 'humedal': (170, 195, 170), 'roca': (200, 195, 185)}
tes = {}
for f in glob.glob('www/mundo/t/*.json'): tes.update(json.load(open(f)))
def plano(out, x0, z0, x1, z1, k, edif):
    W, H = int((x1 - x0) / k), int((z1 - z0) / k); im = Image.new('RGB', (W, H), TIERRA); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) / k, (z - z0) / k); pts = lambda a: [P(a[i] / 10, a[i + 1] / 10) for i in range(0, len(a), 2)]
    sel = []
    for key in I['mar']:
        kx, kz = map(int, key.split('_')); d.rectangle([((kx * T - x0) / k, (kz * T - z0) / k), (((kx + 1) * T - x0) / k, ((kz + 1) * T - z0) / k)], fill=MAR)
    for key, t in tes.items():
        kx, kz = map(int, key.split('_'))
        if (kx + 1) * T < x0 or kx * T > x1 or (kz + 1) * T < z0 or kz * T > z1: continue
        sel.append(t)
        if t.get('m'): d.rectangle([P(kx * T, kz * T), P((kx + 1) * T, (kz + 1) * T)], fill=MAR)
    for t in sel:
        for a in sorted(t.get('a', []), key=lambda a: a[0] != 'mar'):
            if len(a[1]) >= 6: d.polygon(pts(a[1]), fill=COL.get(a[0], TIERRA))
    for t in sel:
        for r in t.get('r', []): d.line(pts(r[2]), fill=(110, 165, 200), width=max(1, int(r[0] / 10 / k)))
    for t in sel:
        for c in sorted(t.get('c', []), key=lambda c: c[1]):
            w = max(1, int(c[1] / 10 / k + .5)); col = (255, 252, 245) if c[0] < 99 else (95, 90, 88)
            if c[0] in (11, 12, 13, 14): col = (215, 200, 175); w = max(1, w - 1)
            if c[0] < 99 and c[1] >= 90: col = (250, 222, 140)
            d.line(pts(c[7]), fill=col, width=w)
    if edif:
        for t in sel:
            for e in t.get('e', []):
                if len(e[4]) >= 6: d.polygon(pts(e[4]), fill=(214, 168, 140) if e[3] else (196, 140, 118), outline=(160, 110, 92))
    im.save(out, 'WEBP', quality=78); print(out, W, H)
plano('www/mundo/mapa-municipio.webp', X0, Z0, X1, Z1, 16, False)
plano('www/mundo/mapa-centro.webp', -1600, -1500, 2200, 1800, 2, True)
