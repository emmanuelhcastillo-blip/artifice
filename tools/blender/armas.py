"""Armas modernas genéricas (sin marcas ni réplicas): pistola, subfusil, rifle, escopeta, francotirador.
Se modelan por contorno lateral extruido + biselado + piezas torneadas (cañón, mira)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

POLI = lambda: material('polimero', (.06, .065, .07), .55)
META = lambda: material('metal_pavonado', (.16, .17, .19), .32, 1.)
MADE = lambda: material('madera', (.36, .2, .1), .5)
ACEN = lambda: material('acento', (.75, .45, .12), .45)



def _mover(ob, d):
    ob.location = d
    activo(ob); bpy.ops.object.transform_apply(location=True)
    return ob


def pistola():
    corredera = perfil_extruido('corredera', [(-.02, .1), (.19, .1), (.2, .115), (.2, .14), (-.03, .14), (-.035, .12)], .028, META(), .003)
    marco = perfil_extruido('marco', [(-.02, .1), (.17, .1), (.17, .085), (.06, .085), (.045, .06), (.02, .06), (0, .085), (-.005, .1)], .03, POLI(), .004)
    empu = perfil_extruido('empunadura', [(-.03, .1), (.02, .1), (0, -.01), (-.055, -.012), (-.05, .02)], .032, POLI(), .006)
    guard = perfil_extruido('guardamonte', [(.0, .085), (.055, .085), (.055, .075), (.008, .075)], .012, POLI(), .002)
    mira = perfil_extruido('mira', [(.18, .14), (.19, .14), (.19, .15), (.18, .15)], .008, META(), .0)
    c = _mover(torno('canon', [(0, 0), (.007, 0), (.007, .02), (0, .02)], META(), 12, 'X'), (.2, 0, .125))
    return unir([corredera, marco, empu, guard, mira, c], 'pistola')


def rifle(nombre='rifle', largo=.42, culata=True, cargador=True, madera=False, mira_larga=False, canon_largo=.25):
    cuerpo = perfil_extruido('cuerpo', [(0, .02), (largo, .02), (largo, .08), (largo * .1, .085), (0, .07)], .045, META(), .005)
    guard = perfil_extruido('guardamanos', [(largo * .55, .015), (largo + .12, .015), (largo + .12, .075), (largo * .55, .08)], .05, MADE() if madera else POLI(), .008)
    piezas = [cuerpo, guard]
    piezas.append(_mover(torno('canon', [(0, 0), (.011, 0), (.011, canon_largo), (.014, canon_largo), (.014, canon_largo + .04), (0, canon_largo + .04)], META(), 14, 'X'), (largo + .1, 0, .05)))
    piezas.append(perfil_extruido('pistolete', [(largo * .18, .02), (largo * .28, .02), (largo * .22, -.09), (largo * .14, -.09)], .035, POLI(), .006))
    if cargador:
        piezas.append(perfil_extruido('cargador', [(largo * .38, .02), (largo * .5, .02), (largo * .54, -.12), (largo * .42, -.13)], .03, POLI(), .004))
    if culata:
        piezas.append(perfil_extruido('culata', [(0, .075), (0, .02), (-.05, -.01), (-.26, -.05), (-.27, .09), (-.05, .085)], .04, MADE() if madera else POLI(), .01))
    rl = .16 if mira_larga else .07
    piezas.append(_mover(torno('mira', [(0, 0), (.018 if mira_larga else .012, 0), (.014 if mira_larga else .012, rl), (0, rl)], META(), 14, 'X'), (largo * .25, 0, .11)))
    piezas.append(perfil_extruido('riel', [(largo * .2, .085), (largo * .75, .085), (largo * .75, .095), (largo * .2, .095)], .02, META(), .0))
    return unir(piezas, nombre)


def main():
    salida = []
    for fn, nom in [(pistola, 'pistola'),
                    (lambda: rifle('rifle'), 'rifle'),
                    (lambda: rifle('subfusil', .26, culata=True, canon_largo=.08), 'subfusil'),
                    (lambda: rifle('escopeta', .38, cargador=False, madera=True, canon_largo=.32), 'escopeta'),
                    (lambda: rifle('francotirador', .5, mira_larga=True, canon_largo=.45), 'francotirador')]:
        limpiar()
        ob = fn(); ob.name = nom
        for p in ob.data.polygons: p.use_smooth = False
        uv_auto(ob)
        exportar('arma_' + nom, [ob])
        if '--previa' in sys.argv:
            ob.scale = (4, 4, 4); activo(ob); bpy.ops.object.transform_apply(scale=True)
            ob.location.z = .6
            previa('arma_' + nom, objetivo=(.4, 0, .7), dist=2.2, alto=.5, muestras=16)

if __name__ == '__main__':
    main()
