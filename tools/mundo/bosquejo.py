#!/usr/bin/env python3
"""Bosquejo de Matanzas: mapa dibujado desde los mismos datos que usa el juego (OSM ODbL + SRTM).
Saca dos imágenes: el centro (2 m por píxel) y el municipio (20 m por píxel), y una copia para el juego."""
import json, math, os, struct, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = os.path.join(R, 'juego', 'recursos', 'mundo')
F = os.path.join(R, 'juego', 'recursos', 'fuentes')
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/bosquejo'
os.makedirs(OUT, exist_ok=True)
ind = json.load(open(os.path.join(M, 'indice.json')))
X0, Z0, NX, NZ = ind['relieve']; REJ = ind['rej']
alt = struct.unpack('<%df' % (NX * NZ), open(os.path.join(M, 'relieve.f32'), 'rb').read())
tipos = ind['tipos_calle']
lug = json.load(open(os.path.join(M, 'lugares.json')))
def fuente(n, b=True): return ImageFont.truetype(os.path.join(F, 'BarlowCondensed-%s.ttf' % ('Bold' if b else 'Medium')), n)

def h(x, z):
    i = max(0, min(NX - 1, int((x - X0) / REJ))); j = max(0, min(NZ - 1, int((z - Z0) / REJ)))
    return alt[j * NX + i]

def fondo(x0, z0, mpp, W, H):
    img = Image.new('RGB', (W, H))
    px = img.load()
    for j in range(H):
        z = z0 + j * mpp
        for i in range(W):
            x = x0 + i * mpp
            y = h(x, z)
            if y < 0.3:
                d = min(1.0, max(0.0, -y / 3))
                px[i, j] = (128, 178, 196)
                continue
            dx = h(x + REJ, z) - h(x - REJ, z); dz = h(x, z + REJ) - h(x, z - REJ)
            sh = max(0.0, min(1.0, 0.75 + (-dx * 0.6 + dz * 0.6) / (2 * REJ) * 3.0))
            t = min(1.0, y / 120.0)
            base = (int(236 - 40 * t), int(230 - 22 * t), int(212 - 50 * t))
            px[i, j] = tuple(int(c * (0.78 + 0.3 * sh)) for c in base)
    return img

AREA = {'parque': (170, 204, 140), 'hierba': (190, 214, 160), 'bosque': (140, 182, 120), 'monte': (176, 198, 150),
        'cultivo': (222, 214, 170), 'playa': (240, 226, 180), 'cementerio': (200, 206, 196), 'industrial': (214, 206, 214),
        'agua': (128, 178, 196), 'mar': (128, 178, 196), 'plaza': (232, 226, 214), 'cancha': (170, 204, 140), 'escuela': (236, 220, 200),
        'hospital': (238, 212, 212)}
PARED = [(238, 232, 216), (201, 220, 205), (191, 211, 223), (233, 203, 182), (231, 211, 145), (220, 170, 163), (170, 197, 214), (240, 221, 176)]
CALLE = {'motorway': 9, 'trunk': 8, 'primary': 7, 'secondary': 6, 'tertiary': 5.5, 'residential': 4.5, 'unclassified': 4.5,
         'living_street': 4, 'service': 3, 'track': 2.5, 'footway': 1.5, 'path': 1.2, 'pedestrian': 3, 'steps': 1.5}

def dibujar(nombre, x0, z0, x1, z1, mpp, detalle, limpio=False):
    W = int((x1 - x0) / mpp); H = int((z1 - z0) / mpp)
    print(nombre, W, H)
    img = fondo(x0, z0, mpp, W, H)
    d = ImageDraw.Draw(img, 'RGBA')
    P = lambda x, z: ((x - x0) / mpp, (z - z0) / mpp)
    t0x = math.floor(x0 / 256); t1x = math.floor(x1 / 256); t0z = math.floor(z0 / 256); t1z = math.floor(z1 / 256)
    paqs = set()
    for tx in range(t0x, t1x + 1):
        for tz in range(t0z, t1z + 1):
            paqs.add((math.floor(tx / 4), math.floor(tz / 4)))
    teselas = []
    mar = set(ind['mar'])
    for tx in range(t0x, t1x + 1):
        for tz in range(t0z, t1z + 1):
            if '%d_%d' % (tx, tz) in mar:
                a = P(tx * 256, tz * 256); b = P(tx * 256 + 256, tz * 256 + 256)
                d.rectangle((a[0], a[1], b[0] + 1, b[1] + 1), fill=(128, 178, 196))
    for (px, pz) in paqs:
        f = os.path.join(M, 't', '%d_%d.json' % (px, pz))
        if os.path.exists(f):
            teselas += list(json.load(open(f)).values())
    ring = lambda r: [P(r[k] * 0.1, r[k + 1] * 0.1) for k in range(0, len(r) - 1, 2)]
    for t in teselas:
        for a in t.get('a', []):
            if a[0] in AREA and len(a[1]) >= 6:
                d.polygon(ring(a[1]), fill=AREA[a[0]] + (255,))
    for t in teselas:
        for r in t.get('r', []):
            w = max(2, r[0] * 0.1 / mpp)
            d.line(ring(r[2]), fill=(110, 164, 186), width=int(w), joint='curve')
    orden = sorted([c for t in teselas for c in t.get('c', [])], key=lambda c: CALLE.get(tipos[c[0]] if c[0] < len(tipos) else 'tren', 1))
    for c in orden:
        tipo = 'tren' if c[0] == 99 else (tipos[c[0]] if c[0] < len(tipos) else 'road')
        if not detalle and CALLE.get(tipo, 0) < 5.5 and tipo != 'tren':
            continue
        w = max(1, (c[1] * 0.1 if detalle else CALLE.get(tipo, 3) * 6) / mpp)
        pts = ring(c[7])
        if len(pts) < 2: continue
        if tipo == 'tren':
            d.line(pts, fill=(120, 110, 104), width=max(1, int(w * 0.6)))
            continue
        col = (255, 255, 255) if CALLE.get(tipo, 3) < 6 else (252, 214, 140)
        if detalle:
            d.line(pts, fill=(150, 144, 136), width=int(w + 2), joint='curve')
        d.line(pts, fill=col, width=int(w), joint='curve')
    if detalle:
        for t in teselas:
            for e in t.get('e', []):
                if len(e[4]) < 6: continue
                r = ring(e[4])
                cx = sum(p[0] for p in r) / len(r); cz = sum(p[1] for p in r) / len(r)
                col = PARED[int(abs(math.sin(cx * 12.9898 + cz * 78.233) * 43758.5453)) % len(PARED)]
                if e[1] in ('industrial', 'warehouse', 'roof', 'shed'): col = (196, 196, 200)
                d.polygon(r, fill=col + (255,), outline=(120, 112, 104, 255))
    if limpio:
        return img
    # nombres
    barrios = {'suburb', 'neighbourhood', 'quarter', 'village', 'town', 'hamlet'}
    hitos = ('attraction', 'artwork', 'museum', 'theatre', 'place_of_worship', 'monument', 'memorial', 'viewpoint',
             'townhall', 'library', 'university', 'hospital', 'cinema', 'arts_centre', 'stadium')
    puestos = []
    def poner(texto, x, z, f, col, borde=(255, 255, 255)):
        X, Z = P(x, z)
        if X < 0 or Z < 0 or X > W or Z > H: return
        bb = d.textbbox((X, Z), texto, font=f, anchor='mm')
        for q in puestos:
            if not (bb[2] < q[0] or bb[0] > q[2] or bb[3] < q[1] or bb[1] > q[3]): return
        puestos.append(bb)
        d.text((X, Z), texto, font=f, fill=col, anchor='mm', stroke_width=max(2, f.size // 9), stroke_fill=borde)
    fb = fuente(int(46 if detalle else 30)); fh = fuente(22 if detalle else 16, False)
    for l in sorted(lug, key=lambda l: 0 if l['t'].split(':')[0] in ('suburb', 'town') else 1):
        tt = l['t'].split(':')
        if l['t'].endswith(':place') and tt[0] in barrios:
            poner(l['n'].upper(), l['x'], l['z'], fb, (60, 52, 44))
    if detalle:
        for l in lug:
            if any(l['t'].startswith(hh) for hh in hitos) and l['n'] and not l['n'].startswith('#'):
                X, Z = P(l['x'], l['z'])
                if 0 < X < W and 0 < Z < H:
                    d.ellipse((X - 5, Z - 5, X + 5, Z + 5), fill=(196, 72, 44), outline=(255, 255, 255), width=2)
                    poner(l['n'], l['x'], l['z'] - 14 * mpp, fh, (120, 40, 28))
        for t in teselas:
            for e in t.get('e', []):
                if e[2] and len(e[4]) >= 6:
                    r = ring(e[4]); cx = sum(p[0] for p in r) / len(r) * mpp + x0; cz = sum(p[1] for p in r) / len(r) * mpp + z0
                    poner(e[2], cx, cz, fh, (40, 40, 40))
    # rótulo, escala y norte
    ft = fuente(64 if detalle else 44); fs = fuente(26 if detalle else 20, False)
    d.rectangle((0, 0, W, 108 if detalle else 80), fill=(20, 24, 30, 210))
    d.text((32, 54 if detalle else 40), 'MATANZAS · bosquejo del mundo de ARTÍFICE' if detalle else 'MUNICIPIO DE MATANZAS · bosquejo', font=ft, fill=(250, 238, 214), anchor='lm')
    d.text((W - 32, 54 if detalle else 40), '© OpenStreetMap (ODbL) · edificios Overture 2026-12 · relieve Copernicus GLO-30', font=fs, fill=(220, 210, 190), anchor='rm')
    largo = 500 if detalle else 5000
    lx = 40; ly = H - 50
    d.rectangle((lx - 12, ly - 44, lx + largo / mpp + 60, ly + 22), fill=(255, 255, 255, 210))
    d.line((lx, ly, lx + largo / mpp, ly), fill=(30, 30, 30), width=6)
    d.text((lx + largo / mpp / 2, ly - 22), ('%d m' % largo) if largo < 1000 else ('%d km' % (largo // 1000)), font=fs, fill=(30, 30, 30), anchor='mm')
    nx = W - 70; ny = H - 90
    d.polygon([(nx, ny - 40), (nx - 18, ny + 14), (nx, ny + 2), (nx + 18, ny + 14)], fill=(30, 30, 30))
    d.text((nx, ny + 36), 'N', font=fs, fill=(30, 30, 30), anchor='mm')
    img.save(os.path.join(OUT, nombre + '.png'), optimize=True)
    return img

c = dibujar('matanzas-centro', -2560, -1792, 3328, 2560, 2.0, True)
m = dibujar('matanzas-municipio', ind['limites'][0], ind['limites'][1], ind['limites'][2], ind['limites'][3], 20.0, False)
# copia ligera para el juego (sin rótulo de cabecera recortado)
c.resize((c.width * 2 // 3, c.height * 2 // 3), Image.LANCZOS).save(os.path.join(R, 'juego', 'recursos', 'mapa', 'centro.png'), optimize=True) if os.makedirs(os.path.join(R, 'juego', 'recursos', 'mapa'), exist_ok=True) is None else None
# minimapa del juego: el mismo plano sin nombres ni rótulos (los nombres girados se cortan)
mini = dibujar('minimapa', -2560, -1792, 3328, 2560, 2.0, True, True)
mini.convert('RGB').save(os.path.join(R, 'juego', 'recursos', 'mapa', 'mini.jpg'), quality=86)
print('listo')
