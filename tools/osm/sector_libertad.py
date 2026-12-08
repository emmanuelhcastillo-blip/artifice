#!/usr/bin/env python3
"""Extrae del OSM el Parque de la Libertad (Matanzas) y sus cuatro frentes
-> www/mundo/sectores/libertad.json  (metros locales: x este, z sur; origen = mundo_real.js)
Uso: python3 tools/osm/sector_libertad.py"""
import json, math, xml.etree.ElementTree as ET, os
LAT0, LON0 = 23.04735, -81.57745
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110574
def P(lat, lon): return (round((lon - LON0) * KX, 2), round(-(lat - LAT0) * KZ, 2))
RAIZ = os.path.dirname(os.path.abspath(__file__))
r = ET.parse(os.path.join(RAIZ, 'matanzas-centro.osm')).getroot()
N = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in r.findall('node')}
T = lambda e: {t.get('k'): t.get('v') for t in e.findall('tag')}
W = {w.get('id'): w for w in r.findall('way')}
def anillo(wid): return [P(*N[nd.get('ref')]) for nd in W[wid].findall('nd') if nd.get('ref') in N]
X0, X1, Z0, Z1 = -135, -40, -8, 75          # interior del parque
dentro = lambda x, z: X0 <= x <= X1 and Z0 <= z <= Z1
out = dict(fuente='OpenStreetMap (ODbL) - matanzas-centro.osm', bancos=[], farolas=[], arboles=[], estatuas=[], escalones=[], muros=[], senderos=[])
for n in r.findall('node'):
    t = T(n)
    if not t: continue
    x, z = P(float(n.get('lat')), float(n.get('lon')))
    if not dentro(x, z): continue
    if t.get('amenity') == 'bench': out['bancos'].append([x, z])
    elif t.get('highway') == 'street_lamp': out['farolas'].append([x, z])
    elif t.get('natural') == 'tree': out['arboles'].append([x, z, 1 if 'palm' in (t.get('genus', '') + t.get('species', '') + t.get('leaf_type', '')).lower() else 0])
    elif t.get('tourism') == 'artwork' or t.get('historic') in ('memorial', 'monument'):
        out['estatuas'].append(dict(x=x, z=z, nombre=t.get('name', ''), artista=t.get('artist_name', ''), alto=float((t.get('height') or '0').split()[0])))
rel = {}
for re_ in r.findall('relation'):
    rel[re_.get('id')] = [(m.get('ref'), m.get('role')) for m in re_.findall('member') if m.get('type') == 'way']
plaza = rel['14496533']
out['plaza'] = dict(borde=anillo([m for m, ro in plaza if ro == 'outer'][0]),
                    canteros=[anillo(m) for m, ro in plaza if ro == 'inner'])
fu = rel['16942396']
out['leda'] = dict(borde=anillo([m for m, ro in fu if ro == 'outer'][0]), vaso=anillo([m for m, ro in fu if ro == 'inner'][0]),
                   anillo_paso=anillo('1185568296'), muro=anillo('1087353333'))
for wid, w in W.items():
    t = T(w); a = anillo(wid)
    if not a: continue
    cx = sum(p[0] for p in a) / len(a); cz = sum(p[1] for p in a) / len(a)
    if not dentro(cx, cz): continue
    if t.get('highway') == 'steps': out['escalones'].append(dict(p=a, n=int(t.get('step_count', 0) or 0)))
    elif t.get('barrier') in ('wall', 'fence') and wid != '1087353333': out['muros'].append(dict(p=a, tipo=t['barrier'], memorial=t.get('historic') == 'memorial'))
    elif t.get('highway') == 'footway': out['senderos'].append(a)
out['techos_oeste'] = [anillo(w) for w, ww in W.items() if T(ww).get('building') == 'roof' and -132 < anillo(w)[0][0] < -125]
json.dump(out, open(os.path.join(RAIZ, '../../www/mundo/sectores/libertad.json'), 'w'), separators=(',', ':'))
print({k: len(v) if isinstance(v, list) else '-' for k, v in out.items()})
