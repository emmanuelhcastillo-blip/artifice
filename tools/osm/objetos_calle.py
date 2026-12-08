"""Colocación de los objetos de calle propios (lotes 08 y 09, MTZ-OBJ) -> www/mundo/objetos.json.
Solo se colocan piezas cuyo lugar se puede situar:
 - MTZ-OBJ-001 banco de la Catedral: en las 12 posiciones de banco que OSM tiene dentro del parque de la Catedral.
 - MTZ-OBJ-013 macetón con palmera y MTZ-OBJ-012 sombrilla: a lo largo del bulevar de Narváez (calle 97, tramo x 100..370).
   La posición exacta de cada uno NO está medida: es un reparto regular sobre la línea de OSM (interpretación).
Formato de cada objeto: [id, x, z, giro, [medio_ancho_x, medio_fondo_z, alto] o 0]."""
import xml.etree.ElementTree as ET, math, json
LAT0, LON0 = 23.04735, -81.57745
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110574
P = lambda la, lo: ((lo - LON0) * KX, -(la - LAT0) * KZ)
r = ET.parse('tools/osm/matanzas-centro.osm').getroot()
N = {n.get('id'): P(float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
T = {n.get('id'): {x.get('k'): x.get('v') for x in n.iter('tag')} for n in r.iter('node')}
out = []
# 1. bancos de la Catedral (parque OSM 'La Catedral': x 22..76, z 83..104). Miran a la fila central del parque (z 93.5).
for i, t in T.items():
    if t.get('amenity') != 'bench': continue
    x, z = N[i]
    if 22 < x < 76 and 83 < z < 104:
        fz = 1 if z < 93.5 else -1
        out.append(['mtz_obj_001_banco_catedral', round(x, 2), round(z, 2), round(math.atan2(0, -fz), 4), [0.9, 0.4, 0.85]])
# 2. bulevar de Narváez
for w in r.iter('way'):
    t = {x.get('k'): x.get('v') for x in w.iter('tag')}
    if t.get('name', '').startswith('Narváez') and t.get('highway') == 'pedestrian':
        pts = [N[n.get('ref')] for n in w.iter('nd') if n.get('ref') in N]
        acc, k = 0.0, 0
        for a, b in zip(pts, pts[1:]):
            l = math.hypot(b[0] - a[0], b[1] - a[1])
            if l < .01: continue
            tx, tz = (b[0] - a[0]) / l, (b[1] - a[1]) / l
            s = (12 - acc % 12) % 12
            while s < l:
                x, z = a[0] + tx * s, a[1] + tz * s
                if 100 <= x <= 370:
                    lado = 1 if k % 2 else -1
                    if k % 5 == 2:  # cada cinco puntos, una sombrilla sobre el eje
                        out.append(['mtz_obj_012', round(x, 2), round(z, 2), 0, [0.1, 0.1, 1.8]])
                    else:
                        out.append(['mtz_obj_013', round(x - tz * 1.8 * lado, 2), round(z + tx * 1.8 * lado, 2), round(k * 1.3 % 6.28, 3), [0.6, 0.6, 1.0]])
                    k += 1
                s += 12
            acc += l
json.dump({'fuente': 'OpenStreetMap (ODbL) + lotes 08/09 propios', 'o': out}, open('www/mundo/objetos.json', 'w'), separators=(',', ':'))
from collections import Counter
print(len(out), Counter(o[0] for o in out))
