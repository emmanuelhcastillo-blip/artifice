#!/usr/bin/env python3
"""Matanzas más fiel: relieve Copernicus GLO-30 y edificios reales de Overture.

1. Relieve: Copernicus DEM GLO-30 (ESA, 2021, ~30 m), mejor que el SRTM de 2000 que usaba el juego.
   Es un modelo de superficie: en la ciudad incluye los techos. Donde hay muchos edificios se aplana
   ese bulto con una apertura morfológica (mínimo y luego máximo de 5×5 píxeles), mezclada según la densidad
   de edificios, y se pasa a la rejilla del juego (20 m) con interpolación cúbica.
2. Edificios: se quitan las casas que inventaba el juego viejo (g=1) y se ponen los edificios de Overture
   2026-12-16 (huellas de OpenStreetMap, Microsoft y Google detectadas en imágenes de satélite). Los de OSM
   que ya estaban se quedan con su altura y nombre; los de satélite llevan g=2.
Uso: python3 tools/mundo/reconstruir.py CARPETA_DEM edificios_matanzas.parquet
Licencias: Copernicus DEM © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, distribuido por
Copernicus (UE/ESA); Overture Maps (ODbL para edificios; fuentes OSM ODbL, Microsoft ODbL, Google CC BY 4.0)."""
import json, math, os, sys, collections
import numpy as np, rasterio, rasterio.features, shapely, pyarrow.parquet as pq
from scipy import ndimage
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = os.path.join(R, 'juego', 'recursos', 'mundo')
DEMD, PARQ = sys.argv[1], sys.argv[2]
ind = json.load(open(os.path.join(M, 'indice.json')))
LAT0, LON0 = ind['origen']
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110574
X0, Z0, NX, NZ = ind['relieve']; REJ = ind['rej']; TES = ind['tes']; PQ = ind['paquete']
def P(lat, lon): return ((lon - LON0) * KX, -(lat - LAT0) * KZ)

# ---------------------------------------------------------------- edificios de Overture
tab = pq.read_table(PARQ).to_pylist()
geoms, nuevos = [], []
for r in tab:
    g = shapely.from_wkb(r['geometry'])
    geoms.append(g)
    fuentes = {s['dataset'] for s in (r['sources'] or [])}
    if 'OpenStreetMap' in fuentes:
        continue
    nuevos.append((g, r.get('num_floors')))
print('overture', len(tab), 'de satélite', len(nuevos))

# ---------------------------------------------------------------- relieve
src = [rasterio.open(os.path.join(DEMD, 'Copernicus_DSM_COG_10_%s_DEM.tif' % t)) for t in ('N23_00_W082_00', 'N22_00_W082_00')]
dem = np.vstack([s.read(1).astype(np.float32) for s in src])          # filas: lat 24 → 22
tr = rasterio.transform.from_origin(src[0].bounds.left, src[0].bounds.top, 1 / 3600, 1 / 3600)
cubre = rasterio.features.rasterize(((g, 1) for g in geoms), out_shape=dem.shape, transform=tr, fill=0, dtype=np.uint8, all_touched=False)
dens = ndimage.uniform_filter(cubre.astype(np.float32), 5)
w = np.clip((dens - 0.08) * 3.0, 0, 1)
suelo = ndimage.grey_opening(dem, size=(5, 5))
suelo = ndimage.gaussian_filter(suelo, 1.0)
limpio = dem * (1 - w) + suelo * w
print('quitado en ciudad: media %.2f m, máx %.1f m' % (float((dem - limpio)[w > 0.5].mean()), float((dem - limpio).max())))
iz, ix = np.mgrid[0:NZ, 0:NX]
x = X0 + ix * REJ; z = Z0 + iz * REJ
lat = LAT0 - z / KZ; lon = LON0 + x / KX
fila = (src[0].bounds.top - lat) * 3600 - 0.5
col = (lon - src[0].bounds.left) * 3600 - 0.5
nuevo = ndimage.map_coordinates(limpio, [fila, col], order=3, mode='nearest').astype(np.float32)
nuevo[nuevo < 0.3] = -2.6
viejo = np.fromfile(os.path.join(M, 'relieve.f32'), np.float32).reshape(NZ, NX)
tierra = (viejo > 0) & (nuevo > 0)
print('cambio frente a SRTM en tierra: media %.2f m, típica %.2f m' % (float((nuevo - viejo)[tierra].mean()), float(np.abs(nuevo - viejo)[tierra].mean())))
def alt(xx, zz):
    i = int(round((xx - X0) / REJ)); j = int(round((zz - Z0) / REJ)); return float(viejo[j, i]), float(nuevo[j, i])
lug = json.load(open(os.path.join(M, 'lugares.json')))
for n in ['Matanzas', 'Ermita de Monserrate', 'Castillo de San Severino', 'Teatro Sauto', 'Estación Versalles', 'Pueblo Nuevo', 'Cumbre', 'Ciudamar']:
    for l in lug:
        if l['n'] == n:
            a, b = alt(l['x'], l['z']); print('  %-28s SRTM %6.1f m  Copernicus %6.1f m' % (n, a, b)); break
nuevo.tofile(os.path.join(M, 'relieve.f32'))

# ---------------------------------------------------------------- teselas
paquetes = {}
for p in ind['paquetes']:
    paquetes[p] = json.load(open(os.path.join(M, 't', p + '.json')))
quitadas = 0
for d in paquetes.values():
    for t in d.values():
        if 'e' in t:
            antes = len(t['e']); t['e'] = [e for e in t['e'] if e[3] != 1]; quitadas += antes - len(t['e'])
def q(v): return int(round(v * 10))
puestas = 0
for g, pisos in nuevos:
    for pol in (g.geoms if g.geom_type == 'MultiPolygon' else [g]):
        if pol.geom_type != 'Polygon' or pol.area <= 0: continue
        anillo = []
        for lo, la in pol.exterior.coords:
            xx, zz = P(la, lo); anillo += [q(xx), q(zz)]
        c = pol.centroid; cx, cz = P(c.y, c.x)
        if not (X0 < cx < X0 + (NX - 1) * REJ and Z0 < cz < Z0 + (NZ - 1) * REJ): continue
        area = pol.area * KX * KZ
        if area < 12: continue
        if pisos: h = max(1, min(30, float(pisos))) * 3.3 + 1.2
        else: h = 4.6 if area < 260 else 7.5
        tx, tz = math.floor(cx / TES), math.floor(cz / TES); px, pz = math.floor(tx / PQ), math.floor(tz / PQ)
        kp = '%d_%d' % (px, pz)
        paquetes.setdefault(kp, {}).setdefault('%d_%d' % (tx, tz), {}).setdefault('e', []).append([q(h), 'yes', '', 2, anillo])
        puestas += 1
print('casas inventadas quitadas', quitadas, '· edificios de satélite puestos', puestas)
for p, d in paquetes.items():
    json.dump(d, open(os.path.join(M, 't', p + '.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
ind['paquetes'] = sorted(paquetes)
ind['mar'] = [m for m in ind['mar'] if m not in paquetes or True]
ind['fuente'] = ('© colaboradores de OpenStreetMap (ODbL) · edificios Overture Maps 2026-12-16 (OSM, Microsoft, Google) · '
                 'relieve Copernicus DEM GLO-30 © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, Copernicus (UE/ESA)')
json.dump(ind, open(os.path.join(M, 'indice.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
print('listo')
