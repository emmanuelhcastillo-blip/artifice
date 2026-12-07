"""Descarga OSM del municipio Matanzas (relación 5875983) en teselas por la API 0.6 (sin Overpass).
Uso: python3 tools/osm/descargar.py CARPETA   → CARPETA/t_<lat>_<lon>.osm  (se salta las que ya existen; parte en 4 si hay >50k nodos)"""
import sys, os, time, urllib.request, urllib.error
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
S, N, W, E = 22.952, 23.154, -81.751, -81.406; P = 0.025
def baja(s, w, n, e, prof=0):
    f = os.path.join(OUT, 't_%.4f_%.4f_%.4f_%.4f.osm' % (s, w, n, e))
    if os.path.exists(f) and os.path.getsize(f) > 100: return
    url = 'https://api.openstreetmap.org/api/0.6/map?bbox=%f,%f,%f,%f' % (w, s, e, n)
    for intento in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'artifice-juego/1.0 (mapa de juego)'}), timeout=120)
            open(f, 'wb').write(r.read()); print('ok', f, os.path.getsize(f), flush=True); time.sleep(1); return
        except urllib.error.HTTPError as x:
            if x.code == 400 and prof < 3:
                ms, mw = (s + n) / 2, (w + e) / 2
                for a in [(s, w, ms, mw), (s, mw, ms, e), (ms, w, n, mw), (ms, mw, n, e)]: baja(*a, prof + 1)
                return
            print('http', x.code, url, flush=True); time.sleep(5 * (intento + 1))
        except Exception as x: print('err', x, flush=True); time.sleep(5 * (intento + 1))
lat = S
while lat < N:
    lon = W
    while lon < E: baja(round(lat, 4), round(lon, 4), round(min(lat + P, N), 4), round(min(lon + P, E), 4)); lon += P
    lat += P
print('FIN')
