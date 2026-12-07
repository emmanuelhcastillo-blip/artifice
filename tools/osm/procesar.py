"""Matanzas real → datos del juego.
Lee las teselas OSM del municipio (descargar.py) y el relieve SRTM, y escribe www/mundo/:
  indice.json             origen, límites, tamaño de tesela, lista de teselas, lugares con nombre
  t/<tx>_<tz>.json        por tesela de 256 m: calles, edificios, áreas, agua, árboles, lugares
  relieve.bin             alturas Int16 (decímetros) en rejilla de 20 m (fila = z, columna = x)
Coordenadas en metros: origen en el Parque de la Libertad, +x este, +z sur (como el juego).
Uso: python3 tools/osm/procesar.py CARPETA_OSM CARPETA_SRTM
Datos: © colaboradores de OpenStreetMap (ODbL) · SRTM (NASA, dominio público)."""
import sys, os, glob, json, math, gzip, random, struct
import xml.etree.ElementTree as ET
import numpy as np
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, box
from shapely.ops import unary_union, linemerge, split, polygonize
from shapely.strtree import STRtree
from shapely.prepared import prep

OSMD, DEMD = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'www', 'mundo'); os.makedirs(OUT + '/t', exist_ok=True)
LAT0, LON0 = 23.04735, -81.57745          # Parque de la Libertad
KX, KZ = 111320 * math.cos(math.radians(LAT0)), 110574
def P(lat, lon): return ((lon - LON0) * KX, -(lat - LAT0) * KZ)
TES = 256

# ---------- 1. leer OSM (sin duplicados) ----------
nodos, vias, rels = {}, {}, {}
for f in sorted(glob.glob(OSMD + '/*.osm')):
    try: root = ET.parse(f).getroot()
    except ET.ParseError: print('mal', f); continue
    for e in root:
        if e.tag == 'node':
            i = int(e.get('id'))
            if i in nodos: continue
            t = {c.get('k'): c.get('v') for c in e if c.tag == 'tag'}
            nodos[i] = (float(e.get('lat')), float(e.get('lon')), t or None)
        elif e.tag == 'way':
            i = int(e.get('id'))
            if i in vias: continue
            vias[i] = ([int(c.get('ref')) for c in e if c.tag == 'nd'], {c.get('k'): c.get('v') for c in e if c.tag == 'tag'})
        elif e.tag == 'relation':
            i = int(e.get('id'))
            if i in rels: continue
            rels[i] = ([(c.get('type'), int(c.get('ref')), c.get('role')) for c in e if c.tag == 'member'], {c.get('k'): c.get('v') for c in e if c.tag == 'tag'})
print('nodos', len(nodos), 'vías', len(vias), 'relaciones', len(rels))
XY = {i: P(n[0], n[1]) for i, n in nodos.items()}
def coords(refs): return [XY[r] for r in refs if r in XY]

# ---------- 2. relieve SRTM ----------
def hgt(nombre):
    p = os.path.join(DEMD, nombre + '.hgt.gz')
    a = np.frombuffer(gzip.open(p).read(), '>i2').reshape(3601, 3601).astype(np.float32); a[a < -500] = 0; return a
D23, D22 = hgt('N23W082'), hgt('N22W082')
def altura(lat, lon):
    t = D23 if lat >= 23 else D22; la0 = 23 if lat >= 23 else 22
    fy, fx = (la0 + 1 - lat) * 3600, (lon + 82) * 3600
    y0, x0 = int(fy), int(fx); y0 = min(max(y0, 0), 3599); x0 = min(max(x0, 0), 3599); ty, tx = fy - y0, fx - x0
    return (t[y0, x0] * (1 - tx) + t[y0, x0 + 1] * tx) * (1 - ty) + (t[y0 + 1, x0] * (1 - tx) + t[y0 + 1, x0 + 1] * tx) * ty

S, N, W, E = 22.952, 23.154, -81.751, -81.406
X0, Z1 = P(S, W); X1, Z0 = P(N, E)
X0, X1, Z0, Z1 = math.floor(X0 / TES) * TES, math.ceil(X1 / TES) * TES, math.floor(Z0 / TES) * TES, math.ceil(Z1 / TES) * TES
REJ = 20; NX, NZ = int((X1 - X0) / REJ) + 1, int((Z1 - Z0) / REJ) + 1
rel = np.zeros((NZ, NX), np.int16)
for iz in range(NZ):
    z = Z0 + iz * REJ; lat = LAT0 - z / KZ
    for ix in range(NX):
        x = X0 + ix * REJ; rel[iz, ix] = int(round(altura(lat, LON0 + x / KX) * 10))
print('relieve', NX, 'x', NZ, 'máx', rel.max() / 10, 'm')

# ---------- 3. costa → tierra ----------
costa = [LineString(coords(v[0])) for v in vias.values() if v[1].get('natural') == 'coastline' and len(v[0]) > 1]
marco = box(X0, Z0, X1, Z1)
tierra = None
if costa:
    linea = linemerge(unary_union(costa))
    trozos = split(marco, linea) if not linea.is_empty else [marco]
    tierra_p = []
    for pz in getattr(trozos, 'geoms', [trozos]):
        # tierra = a la izquierda de la línea de costa (convención OSM). Se prueba el relieve en el centro.
        c = pz.representative_point(); lat, lon = LAT0 - c.y / KZ, LON0 + c.x / KX
        if altura(lat, lon) > 0.8: tierra_p.append(pz)
    tierra = unary_union(tierra_p) if tierra_p else None
print('costa', len(costa), 'tierra', None if tierra is None else round(tierra.area / 1e6, 1), 'km²')

# ---------- 4. clasificar ----------
ANCHO = {'motorway': 14, 'trunk': 12, 'primary': 11, 'secondary': 10, 'tertiary': 9, 'unclassified': 7, 'residential': 7.5, 'living_street': 6,
         'service': 4.5, 'pedestrian': 6, 'track': 3.5, 'footway': 2.2, 'path': 1.6, 'steps': 2.4, 'cycleway': 2, 'motorway_link': 8, 'trunk_link': 8,
         'primary_link': 7, 'secondary_link': 7, 'tertiary_link': 7, 'road': 6}
TIPO_C = {k: i for i, k in enumerate(ANCHO)}
SUP = {'asphalt': 0, 'paved': 0, 'concrete': 1, 'paving_stones': 2, 'sett': 2, 'cobblestone': 2, 'unpaved': 3, 'dirt': 3, 'ground': 3, 'gravel': 4, 'compacted': 4, 'sand': 3, 'grass': 5}
AREA = {('leisure', 'park'): 'parque', ('leisure', 'garden'): 'parque', ('landuse', 'grass'): 'hierba', ('leisure', 'pitch'): 'cancha', ('leisure', 'stadium'): 'cancha',
        ('landuse', 'forest'): 'bosque', ('natural', 'wood'): 'bosque', ('natural', 'scrub'): 'monte', ('landuse', 'farmland'): 'cultivo', ('landuse', 'orchard'): 'cultivo',
        ('landuse', 'meadow'): 'hierba', ('natural', 'grassland'): 'hierba', ('landuse', 'residential'): 'residencial', ('landuse', 'industrial'): 'industrial',
        ('landuse', 'commercial'): 'comercial', ('landuse', 'retail'): 'comercial', ('landuse', 'cemetery'): 'cementerio', ('amenity', 'grave_yard'): 'cementerio',
        ('natural', 'beach'): 'playa', ('natural', 'sand'): 'playa', ('natural', 'wetland'): 'humedal', ('landuse', 'railway'): 'industrial', ('amenity', 'school'): 'escuela',
        ('amenity', 'hospital'): 'hospital', ('amenity', 'parking'): 'parqueo', ('place', 'square'): 'plaza', ('highway', 'pedestrian'): 'plaza', ('landuse', 'military'): 'industrial',
        ('natural', 'bare_rock'): 'roca', ('natural', 'cliff'): 'roca', ('landuse', 'village_green'): 'hierba', ('leisure', 'playground'): 'parque'}
def clase_area(t):
    for (k, v), c in AREA.items():
        if t.get(k) == v: return c
    if t.get('natural') == 'water' or t.get('waterway') == 'riverbank' or t.get('landuse') in ('reservoir', 'basin'): return 'agua'
    return None
def altura_edif(t, area):
    try:
        if 'height' in t: return max(2.5, min(120, float(t['height'].split()[0].replace(',', '.'))))
    except ValueError: pass
    try:
        if 'building:levels' in t: return max(1, min(30, float(t['building:levels']))) * 3.3 + 1.2
    except ValueError: pass
    b = t.get('building', 'yes')
    if b in ('apartments',): return 5 * 3.3 + 1
    if b in ('church', 'cathedral'): return 14
    if b in ('industrial', 'warehouse', 'hangar'): return 7
    if b in ('school', 'hospital', 'public', 'civic', 'government', 'office', 'commercial', 'retail', 'hotel'): return 2 * 3.6 + 1
    if b in ('shed', 'hut', 'garage', 'roof', 'kiosk'): return 3
    return 4.6 if area < 260 else 7.5

def anillos_rel(r):
    outer, inner = [], []
    for typ, ref, role in r[0]:
        if typ != 'way' or ref not in vias: continue
        (outer if role != 'inner' else inner).append(LineString(coords(vias[ref][0])))
    def poligonos(ls):
        if not ls: return []
        return [p for p in polygonize(unary_union(ls))]
    po = poligonos(outer); pi = poligonos(inner)
    res = []
    for p in po:
        for h in pi:
            if p.contains(h.representative_point()): p = p.difference(h)
        res.append(p)
    return res

calles, edificios, areas, rios, arboles, lugares = [], [], [], [], [], []
def pol_via(refs):
    c = coords(refs)
    if len(c) >= 4 and refs[0] == refs[-1]:
        p = Polygon(c)
        if not p.is_valid: p = p.buffer(0)
        return p
    return None
for vid, (refs, t) in vias.items():
    if not t: continue
    if 'highway' in t and t['highway'] in ANCHO and not (t.get('area') == 'yes'):
        c = coords(refs)
        if len(c) < 2: continue
        w = ANCHO[t['highway']]
        try:
            if 'width' in t: w = max(1.5, min(30, float(t['width'].split()[0].replace(',', '.'))))
            elif 'lanes' in t: w = max(w, int(t['lanes']) * 3.2)
        except ValueError: pass
        calles.append(dict(l=LineString(c), w=w, k=TIPO_C[t['highway']], s=SUP.get(t.get('surface'), -1), b=1 if t.get('bridge') else 0,
                           ly=int(t.get('layer', '0') or 0) if (t.get('layer', '0') or '0').lstrip('-').isdigit() else 0, n=t.get('name', ''), o=1 if t.get('oneway') == 'yes' else 0))
    elif 'building' in t or 'building:part' in t:
        p = pol_via(refs)
        if p is None or p.is_empty or p.area < 6: continue
        edificios.append(dict(p=p, h=altura_edif(t, p.area), b=t.get('building', 'yes'), n=t.get('name', ''), a=t.get('amenity', '')))
    elif t.get('waterway') in ('river', 'stream', 'canal', 'drain', 'ditch'):
        c = coords(refs)
        if len(c) > 1: rios.append(dict(l=LineString(c), w={'river': 24, 'canal': 8, 'stream': 4}.get(t['waterway'], 2), n=t.get('name', '')))
    elif t.get('railway') in ('rail', 'narrow_gauge'):
        c = coords(refs)
        if len(c) > 1: calles.append(dict(l=LineString(c), w=3.2, k=99, s=-1, b=1 if t.get('bridge') else 0, ly=0, n=t.get('name', 'vía férrea'), o=0))
    else:
        ca = clase_area(t)
        if ca:
            p = pol_via(refs)
            if p is not None and not p.is_empty: areas.append(dict(p=p, c=ca, n=t.get('name', '')))
for rid, r in rels.items():
    t = r[1]
    if t.get('type') != 'multipolygon': continue
    if 'building' in t:
        for p in anillos_rel(r):
            if p.area >= 6: edificios.append(dict(p=p, h=altura_edif(t, p.area), b=t.get('building', 'yes'), n=t.get('name', ''), a=t.get('amenity', '')))
    else:
        ca = clase_area(t)
        if ca:
            for p in anillos_rel(r): areas.append(dict(p=p, c=ca, n=t.get('name', '')))
for i, (lat, lon, t) in nodos.items():
    if not t: continue
    x, z = XY[i]
    if t.get('natural') == 'tree': arboles.append((x, z, 0 if 'palm' not in (t.get('genus', '') + t.get('species', '') + t.get('leaf_type', '')).lower() else 1))
    elif t.get('natural') == 'palm': arboles.append((x, z, 1))
    n = t.get('name')
    if n and any(k in t for k in ('amenity', 'shop', 'tourism', 'historic', 'leisure', 'place', 'office', 'craft', 'man_made', 'railway', 'public_transport')):
        tipo = next(t[k] + ':' + k for k in ('amenity', 'shop', 'tourism', 'historic', 'leisure', 'place', 'office', 'craft', 'man_made', 'railway', 'public_transport') if k in t)
        lugares.append(dict(x=round(x, 1), z=round(z, 1), n=n, t=tipo))
for e in edificios:
    if e['n']:
        c = e['p'].representative_point(); lugares.append(dict(x=round(c.x, 1), z=round(c.y, 1), n=e['n'], t='edificio:' + e['b']))
for a in areas:
    if a['n']:
        c = a['p'].representative_point(); lugares.append(dict(x=round(c.x, 1), z=round(c.y, 1), n=a['n'], t='area:' + a['c']))
print('calles', len(calles), 'edificios OSM', len(edificios), 'áreas', len(areas), 'ríos', len(rios), 'árboles', len(arboles), 'lugares', len(lugares))

# ---------- 5. relleno de casas donde OSM no las tiene (casas en hilera a lo largo de calles reales) ----------
urbano = unary_union([a['p'] for a in areas if a['c'] in ('residencial', 'comercial')] + [e['p'].buffer(40) for e in edificios])
calles_auto = [c for c in calles if c['k'] in (TIPO_C['residential'], TIPO_C['tertiary'], TIPO_C['secondary'], TIPO_C['primary'], TIPO_C['unclassified'], TIPO_C['living_street'])]
bloqueo = [e['p'] for e in edificios] + [c['l'].buffer(c['w'] / 2 + 1.6) for c in calles if c['k'] != 99] + [r['l'].buffer(r['w'] / 2 + 3) for r in rios] + \
          [a['p'] for a in areas if a['c'] in ('agua', 'parque', 'cancha', 'plaza', 'cementerio', 'playa', 'humedal', 'escuela', 'hospital', 'parqueo')]
arbol_b = STRtree(bloqueo); upr = prep(urbano) if not urbano.is_empty else None
tierra_pr = prep(tierra) if tierra is not None else None
rnd = random.Random(1693)
nuevas, rejilla = [], {}
def choca_nueva(q):
    a, b, c, d = q.bounds
    for gx in range(int(a // 16), int(c // 16) + 1):
        for gz in range(int(b // 16), int(d // 16) + 1):
            for o in rejilla.get((gx, gz), ()):
                if q.intersects(o) and q.intersection(o).area > .5: return True
    return False
def anota(q):
    a, b, c, d = q.bounds
    for gx in range(int(a // 16), int(c // 16) + 1):
        for gz in range(int(b // 16), int(d // 16) + 1): rejilla.setdefault((gx, gz), []).append(q)
for c in calles_auto:
    L = c['l']; off = c['w'] / 2 + 1.7
    if upr is None or not upr.intersects(L): continue
    for lado in (1, -1):
        try: o = L.offset_curve(off * lado)
        except Exception: continue
        if o.is_empty or o.geom_type != 'LineString': continue
        s = 2.0
        while s < o.length - 4:
            fr = rnd.uniform(5.5, 9.5); fondo = rnd.uniform(11, 22)
            if s + fr > o.length - 1: break
            a, b = o.interpolate(s), o.interpolate(s + fr)
            dx, dz = b.x - a.x, b.y - a.y; l = math.hypot(dx, dz) or 1; nx, nz = -dz / l * lado, dx / l * lado
            q = Polygon([(a.x, a.y), (b.x, b.y), (b.x + nx * fondo, b.y + nz * fondo), (a.x + nx * fondo, a.y + nz * fondo)])
            # la normal debe alejarse de la calle
            if L.distance(Point(q.centroid)) < off: q = Polygon([(a.x, a.y), (b.x, b.y), (b.x - nx * fondo, b.y - nz * fondo), (a.x - nx * fondo, a.y - nz * fondo)])
            if not q.is_valid or q.area < 30: s += fr; continue
            cen = q.centroid
            if not upr.contains(cen) or (tierra_pr and not tierra_pr.contains(cen)): s += fr; continue
            if any(q.intersects(bloqueo[k]) and q.intersection(bloqueo[k]).area > .5 for k in arbol_b.query(q)) or choca_nueva(q): s += fr + 1; continue
            pis = 1 if rnd.random() < .78 else 2
            nuevas.append(dict(p=q, h=4.6 if pis == 1 else 8.2, b='house', n='', a='', g=1)); anota(q)
            s += fr
print('casas de relleno', len(nuevas))
edificios += nuevas

# ---------- 6. teselas ----------
def q(v): return int(round(v * 10))      # decímetros
def lin(l): return [q(v) for xy in l.coords for v in xy]
def anillo(p):
    if p.geom_type == 'MultiPolygon': p = max(p.geoms, key=lambda g: g.area)
    p = p.simplify(0.15)
    r = list(p.exterior.coords)[:-1]
    if Polygon(r).exterior.is_ccw: r = r[::-1]        # sentido fijo (horario en x,z)
    return [q(v) for xy in r for v in xy], [[q(v) for xy in list(h.coords)[:-1] for v in xy] for h in p.interiors]
tes = {}
def T(x, z): return (int(math.floor(x / TES)), int(math.floor(z / TES)))
def poner(k, cosa, kx, kz): tes.setdefault((kx, kz), {}).setdefault(k, []).append(cosa)
def cubre(g):
    if g.is_empty: return
    a, b, c, d = g.bounds
    for kx in range(int(math.floor(a / TES)), int(math.floor(c / TES)) + 1):
        for kz in range(int(math.floor(b / TES)), int(math.floor(d / TES)) + 1): yield kx, kz
def recorta(l, kx, kz, m):
    g = l.intersection(box(kx * TES - m, kz * TES - m, (kx + 1) * TES + m, (kz + 1) * TES + m))
    return [x for x in getattr(g, 'geoms', [g]) if x.geom_type == 'LineString' and x.length > .05]
for c in calles:
    l = c['l'].simplify(.2)
    for kx, kz in cubre(l.buffer(c['w'])):
        for t in recorta(l, kx, kz, 8):
            poner('c', [c['k'], q(c['w']), c['s'], c['b'], c['ly'], c['o'], c['n'], lin(t)], kx, kz)
for i, e in enumerate(edificios):
    kx, kz = T(*e['p'].representative_point().coords[0])
    r, h = anillo(e['p'])
    poner('e', [q(e['h']), e['b'], e['n'], e.get('g', 0), r] + ([h] if h else []), kx, kz)
for a in areas:
    p = a['p'].simplify(0.5)
    for kx, kz in cubre(p):
        cel = box(kx * TES, kz * TES, (kx + 1) * TES, (kz + 1) * TES)
        pi = p.intersection(cel)
        for g in getattr(pi, 'geoms', [pi]):
            if g.geom_type == 'Polygon' and g.area > 4:
                r, h = anillo(g); poner('a', [a['c'], r] + ([h] if h else []), kx, kz)
for rr in rios:
    l = rr['l'].simplify(.5)
    for kx, kz in cubre(l.buffer(rr['w'])):
        for t in recorta(l, kx, kz, 30): poner('r', [q(rr['w']), rr['n'], lin(t)], kx, kz)
for x, z, pal in arboles:
    kx, kz = T(x, z); poner('v', [q(x), q(z), pal], kx, kz)
for l in lugares:
    kx, kz = T(l['x'], l['z']); poner('l', [q(l['x']), q(l['z']), l['n'], l['t']], kx, kz)
# mar: por tesela, el polígono de mar (marco − tierra)
if tierra is not None:
    mar = marco.difference(tierra)
    for kx in range(int(X0 / TES), int(X1 / TES)):
        for kz in range(int(Z0 / TES), int(Z1 / TES)):
            cel = box(kx * TES, kz * TES, (kx + 1) * TES, (kz + 1) * TES)
            m = mar.intersection(cel)
            if m.is_empty: continue
            if m.area > cel.area * .999: poner('m', 1, kx, kz); continue
            for g in getattr(m, 'geoms', [m]):
                if g.geom_type == 'Polygon' and g.area > 4: r, h = anillo(g); poner('a', ['mar', r] + ([h] if h else []), kx, kz)
for f in glob.glob(OUT + '/t/*.json'): os.remove(f)
PQ = 4; paq = {}
for (kx, kz), d in tes.items():
    if d.get('m') == [1] and len(d) == 1: continue      # mar abierto: no hace falta guardarlo
    paq.setdefault((kx // PQ, kz // PQ), {})['%d_%d' % (kx, kz)] = d
for (px, pz), d in paq.items():
    json.dump(d, open('%s/t/%d_%d.json' % (OUT, px, pz), 'w'), ensure_ascii=False, separators=(',', ':'))
rel.astype('<i2').tofile(OUT + '/relieve.bin')
json.dump(dict(origen=[LAT0, LON0], tes=TES, paquete=PQ, rej=REJ, relieve=[X0, Z0, NX, NZ], limites=[X0, Z0, X1, Z1],
               paquetes=sorted('%d_%d' % k for k in paq),
               mar=sorted('%d_%d' % k for k, d in tes.items() if d.get('m') == [1] and len(d) == 1),
               tipos_calle=list(ANCHO) + ['tren'],
               fuente='© colaboradores de OpenStreetMap (ODbL) · relieve SRTM (NASA)'),
          open(OUT + '/indice.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(sorted(lugares, key=lambda l: l['n']), open(OUT + '/lugares.json', 'w'), ensure_ascii=False, separators=(',', ':'))
tam = sum(os.path.getsize(f) for f in glob.glob(OUT + '/t/*.json'))
print('teselas', len(tes), 'tamaño', round(tam / 1e6, 1), 'MB')
