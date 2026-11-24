"""Vehículos genéricos: auto, camioneta, autobús y moto. Carrocería por perfil lateral extruido + biselado; ruedas torneadas."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

def rueda(nombre, r, ancho, pos):
    goma = material('goma', (.03, .03, .03), .9); llanta = material('llanta', (.6, .62, .65), .3, 1.)
    perfil = [(r * .55, -ancho / 2), (r * .9, -ancho / 2), (r, -ancho * .35), (r, ancho * .35), (r * .9, ancho / 2), (r * .55, ancho / 2)]
    g = torno(nombre + '_goma', perfil, goma, 24, 'Y')
    l = torno(nombre + '_llanta', [(0, -ancho * .38), (r * .58, -ancho * .38), (r * .6, -ancho * .3), (r * .2, -ancho * .45), (0, -ancho * .45)], llanta, 16, 'Y')
    o = unir([g, l], nombre); o.location = pos; activo(o); bpy.ops.object.transform_apply(location=True)
    return o

def carroceria(nombre, perfil, ancho, color, ventanas):
    pint = material('pintura_' + nombre, color, .28, .6); vidrio = material('vidrio', (.05, .08, .1), .05, .2)
    cuerpo = perfil_extruido(nombre + '_cuerpo', perfil, ancho, pint, bisel=.06, segmentos=3)
    vs = [perfil_extruido(nombre + '_vent%d' % i, v, ancho + .02, vidrio, bisel=.02) for i, v in enumerate(ventanas)]
    return [cuerpo] + vs

def faros(x, z, ancho, n='faro'):
    m = material('faro', (1, .95, .8), .1, 0, emision=(1, .95, .8)); out = []
    for s in (-1, 1):
        f = torno(n, [(0, 0), (.08, 0), (.08, .03), (0, .03)], m, 12, 'X'); f.location = (x, s * ancho * .36, z); activo(f); bpy.ops.object.transform_apply(location=True); out.append(f)
    return out

def auto(nombre='auto', color=(.7, .1, .08)):
    perf = [(-2.1, .35), (2.1, .35), (2.2, .55), (2.15, .85), (1.1, .95), (.55, 1.45), (-.9, 1.48), (-1.6, 1.0), (-2.15, .92), (-2.2, .55)]
    vent = [[(.48, 1.0), (.95, 1.0), (.5, 1.38), (.1, 1.4)], [(-.05, 1.0), (.38, 1.0), (.03, 1.4), (-.05, 1.4)], [(-.15, 1.0), (-1.45, 1.0), (-.95, 1.4), (-.15, 1.4)]]
    p = carroceria(nombre, perf, 1.8, color, vent)
    for x in (1.35, -1.35):
        for y in (.82, -.82): p.append(rueda('rueda', .36, .26, (x, y, .36)))
    p += faros(2.17, .7, 1.8)
    return unir(p, nombre)

def camioneta(nombre='camioneta', color=(.2, .35, .2)):
    perf = [(-2.4, .5), (2.4, .5), (2.45, .8), (2.4, 1.15), (1.3, 1.25), (.9, 1.95), (-.6, 1.95), (-.7, 1.25), (-2.45, 1.25)]
    vent = [[(.85, 1.3), (1.2, 1.3), (.85, 1.85), (.55, 1.85)], [(.45, 1.3), (-.55, 1.3), (-.55, 1.85), (.45, 1.85)]]
    p = carroceria(nombre, perf, 1.95, color, vent)
    for x in (1.55, -1.55):
        for y in (.9, -.9): p.append(rueda('rueda', .45, .32, (x, y, .45)))
    p += faros(2.43, .95, 1.95)
    return unir(p, nombre)

def autobus(nombre='autobus', color=(.95, .7, .1)):
    perf = [(-5.5, .45), (5.5, .45), (5.6, .8), (5.55, 2.9), (5.3, 3.1), (-5.4, 3.1), (-5.6, 2.9), (-5.6, .8)]
    vent = [[(x, 1.7), (x + 1.3, 1.7), (x + 1.3, 2.7), (x, 2.7)] for x in (-5.0, -3.4, -1.8, -.2, 1.4, 3.0)] + [[(4.6, 1.3), (5.45, 1.3), (5.45, 2.8), (4.6, 2.8)]]
    p = carroceria(nombre, perf, 2.5, color, vent)
    for x in (3.6, -3.4):
        for y in (1.1, -1.1): p.append(rueda('rueda', .52, .36, (x, y, .52)))
    p += faros(5.58, .9, 2.5)
    return unir(p, nombre)

def moto(nombre='moto', color=(.1, .2, .7)):
    pint = material('pintura_moto', color, .3, .6); metal = material('cromo', (.8, .8, .82), .15, 1.)
    tanque = perfil_extruido('tanque', [(-.35, .75), (.35, .78), (.45, .95), (.1, 1.05), (-.5, .95)], .3, pint, .05)
    asiento = perfil_extruido('asiento', [(-.85, .82), (-.3, .85), (-.35, .95), (-.85, .93)], .28, material('cuero', (.05, .04, .04), .6), .04)
    chasis = perfil_extruido('chasis', [(-.75, .45), (.6, .5), (.7, .6), (-.6, .8), (-.85, .7)], .14, metal, .03)
    horq = perfil_extruido('horquilla', [(.55, .95), (.62, .95), (.72, .35), (.65, .35)], .2, metal, .01)
    manubrio = torno('manubrio', [(0, -.38), (.02, -.38), (.02, .38), (0, .38)], metal, 10, 'Y'); manubrio.location = (.58, 0, 1.05); activo(manubrio); bpy.ops.object.transform_apply(location=True)
    p = [tanque, asiento, chasis, horq, manubrio, rueda('rueda', .34, .12, (.75, 0, .34)), rueda('rueda', .34, .14, (-.75, 0, .34))]
    return unir(p, nombre)

def main():
    for fn in (auto, camioneta, autobus, moto):
        limpiar(); ob = fn(); uv_auto(ob)
        for p in ob.data.polygons: p.use_smooth = True
        lo = lods(ob, (1, .4))
        exportar('vehiculo_' + ob.name, [lo[0]])
        exportar('vehiculo_' + ob.name + '_lod1', [lo[1]])
        if '--previa' in sys.argv:
            lo[1].hide_render = True
            previa('vehiculo_' + ob.name, objetivo=(0, 0, .9), dist=6.5 if ob.name != 'autobus' else 12, alto=2.2, muestras=16)

if __name__ == '__main__':
    main()
