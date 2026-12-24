#!/usr/bin/env python3
"""Copia los datos reales de Matanzas (www/mundo, OSM ODbL + SRTM) al juego Godot.
El relieve pasa de Int16 en decímetros a float32 en metros (mar = -2.6) para leerlo sin bucles en GDScript."""
import json, os, shutil, struct, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(R, 'www', 'mundo'); DST = os.path.join(R, 'juego', 'recursos', 'mundo')
os.makedirs(os.path.join(DST, 't'), exist_ok=True)
ind = json.load(open(os.path.join(SRC, 'indice.json')))
raw = open(os.path.join(SRC, 'relieve.bin'), 'rb').read()
n = len(raw) // 2
vals = struct.unpack('<%dh' % n, raw)
out = bytearray(n * 4)
for i, v in enumerate(vals):
    h = v * 0.1
    struct.pack_into('<f', out, i * 4, -2.6 if h < 0.5 else h)
open(os.path.join(DST, 'relieve.f32'), 'wb').write(out)
json.dump(ind, open(os.path.join(DST, 'indice.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
for f in os.listdir(os.path.join(SRC, 't')):
    d = json.load(open(os.path.join(SRC, 't', f)))
    json.dump(d, open(os.path.join(DST, 't', f), 'w'), separators=(',', ':'), ensure_ascii=False)
shutil.copy(os.path.join(SRC, 'lugares.json'), os.path.join(DST, 'lugares.json'))
shutil.copy(os.path.join(SRC, 'sectores', 'libertad.json'), os.path.join(DST, 'libertad.json'))
print('relieve', ind['relieve'], n, 'muestras; teselas', len(os.listdir(os.path.join(DST, 't'))))
