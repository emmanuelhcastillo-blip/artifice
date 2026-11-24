"""Tienda con interior (paredes con hueco de puerta y vitrinas, mostrador, estantes con productos, letrero, lámparas)
y objetos urbanos: farola, banca, papelera, árbol con tronco ramificado y hojas en tarjetas."""
import sys, os, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

def muro_con_huecos(nombre, largo, alto, grosor, huecos, mat, pos, rotz=0):
    """Muro (eje X) con huecos rectangulares (x0, x1, z0, z1) recortados con booleanas."""
    m = caja_redondeada(nombre, (largo, grosor, alto), (0, 0, alto / 2), mat, 0)
    for i, (x0, x1, z0, z1) in enumerate(huecos):
        c = caja_redondeada('corte', (x1 - x0, grosor * 3, z1 - z0), ((x0 + x1) / 2, 0, (z0 + z1) / 2), mat, 0)
        b = m.modifiers.new('b%d' % i, 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'
        aplicar_mods(m); bpy.data.objects.remove(c)
    m.location = pos; m.rotation_euler.z = rotz; activo(m); bpy.ops.object.transform_apply(location=True, rotation=True)
    return m

def tienda(nombre='tienda', ancho=10, fondo=8, alto=4, color=(.75, .55, .4)):
    random.seed(7)
    pared = material('estuco', color, .9); piso = material('piso_baldosa', (.75, .72, .66), .35); techo = material('techo', (.9, .9, .88), .9)
    vid = material('vitrina', (.4, .55, .6), .05, .1); mad = material('madera_mueble', (.45, .28, .15), .55); met = material('metal_estante', (.5, .52, .55), .4, 1.)
    g = .25; P = []
    P.append(caja_redondeada('piso', (ancho, fondo, .15), (0, 0, .075), piso, 0))
    P.append(caja_redondeada('techo', (ancho + .4, fondo + .4, .25), (0, 0, alto + .12), techo, .03))
    P.append(muro_con_huecos('frente', ancho, alto, g, [(-1, 1, .15, 2.6), (-4.3, -1.6, 1, 2.8), (1.6, 4.3, 1, 2.8)], pared, (0, -fondo / 2, 0)))
    P.append(caja_redondeada('vitrina_i', (2.7, .04, 1.8), (-2.95, -fondo / 2, 1.9), vid, 0)); P.append(caja_redondeada('vitrina_d', (2.7, .04, 1.8), (2.95, -fondo / 2, 1.9), vid, 0))
    P.append(muro_con_huecos('fondo', ancho, alto, g, [], pared, (0, fondo / 2, 0)))
    P.append(muro_con_huecos('izq', fondo, alto, g, [(-1.5, 1.5, 1.2, 2.6)], pared, (-ancho / 2, 0, 0), math.pi / 2))
    P.append(muro_con_huecos('der', fondo, alto, g, [], pared, (ancho / 2, 0, 0), math.pi / 2))
    # mostrador en L
    P.append(caja_redondeada('mostrador', (3.5, .7, 1.05), (-2.5, 1.0, .6), mad, .03)); P.append(caja_redondeada('mostrador_tapa', (3.7, .85, .06), (-2.5, 1.0, 1.15), material('marmol', (.92, .9, .86), .2), .01))
    # estantes con productos de colores
    cols = [(.85, .2, .15), (.2, .6, .25), (.2, .35, .8), (.95, .8, .2), (.9, .5, .7), (.95, .95, .95)]
    for k, x in enumerate((1.5, 3.4)):
        for nivel in range(4):
            z = .35 + nivel * .55
            P.append(caja_redondeada('balda', (1.6, .45, .04), (x, fondo / 2 - .45, z), met, .005))
            for j in range(6):
                c = cols[random.randrange(len(cols))]; h = .18 + random.random() * .14
                if random.random() < .5:
                    P.append(_en(torno('lata', [(0, 0), (.07, 0), (.07, h), (.05, h + .02), (0, h + .02)], material('prod_%d' % cols.index(c), c, .4, .3), 10), (x - .65 + j * .26, fondo / 2 - .45, z + .02)))
                else:
                    P.append(caja_redondeada('caja', (.18, .14, h), (x - .65 + j * .26, fondo / 2 - .45, z + .02 + h / 2), material('prod_%d' % cols.index(c), c, .6), .01))
        for sx in (-.8, .8):
            P.append(caja_redondeada('pata', (.05, .05, 2.2), (x + sx, fondo / 2 - .45, 1.1), met, 0))
    # lámparas de techo y letrero
    luz = material('lampara', (1, .95, .85), .3, 0, emision=(1, .92, .75))
    for x in (-2.5, 2.5): P.append(_en(torno('lampara', [(0, 0), (.3, 0), (.18, .2), (.02, .3), (0, .3)], luz, 16), (x, 0, alto - .35)))
    P.append(caja_redondeada('letrero', (4.4, .2, .8), (0, -fondo / 2 - .2, alto - .3), material('letrero', (.9, .3, .1), .4, 0, emision=(.9, .3, .1)), .04))
    return unir(P, nombre)

def _en(ob, pos):
    ob.location = pos; activo(ob); bpy.ops.object.transform_apply(location=True); return ob

def farola():
    met = material('farola_metal', (.12, .14, .16), .45, .8); luz = material('farola_luz', (1, .9, .7), .2, 0, emision=(1, .9, .7))
    poste = torno('poste', [(0, 0), (.16, 0), (.16, .25), (.08, .35), (.06, 4.6), (0, 4.6)], met, 14)
    brazo = torno('brazo', [(0, 0), (.04, 0), (.04, 1.1), (0, 1.1)], met, 8, 'X'); _en(brazo, (0, 0, 4.5))
    cab = torno('cabeza', [(0, 0), (.28, .0), (.22, .12), (.05, .18), (0, .18)], met, 16); _en(cab, (1.1, 0, 4.32))
    foco = torno('foco', [(0, 0), (.22, 0), (0, -.06)], luz, 12); _en(foco, (1.1, 0, 4.32))
    return unir([poste, brazo, cab, foco], 'farola')

def banca():
    mad = material('banca_madera', (.5, .3, .15), .6); met = material('banca_hierro', (.1, .1, .1), .5, .8)
    P = [caja_redondeada('tabla%d' % i, (1.8, .12, .05), (0, -.2 + i * .14, .45), mad, .01) for i in range(3)]
    P += [caja_redondeada('resp%d' % i, (1.8, .05, .12), (0, .17, .6 + i * .16), mad, .01) for i in range(2)]
    for x in (-.75, .75): P.append(_rot_en(perfil_extruido('pata', [(-.25, 0), (-.2, 0), (0, .42), (.15, .42), (.2, .9), (.15, .9), (.1, .47), (-.05, .47), (-.18, 0)], .06, met, .005), (x, 0, 0)))
    return unir(P, 'banca')

def _rot_en(ob, pos):
    ob.rotation_euler.z = math.pi / 2; ob.location = pos; activo(ob); bpy.ops.object.transform_apply(location=True, rotation=True); return ob

def papelera():
    return torno('papelera', [(0, 0), (.22, 0), (.26, .8), (.28, .82), (.28, .86), (.24, .86), (.2, .1), (0, .1)], material('papelera', (.12, .3, .2), .5, .5), 20)

def hoja_textura():
    """Textura de hojas propia (RGBA 256×256) para las tarjetas de follaje."""
    img = bpy.data.images.new('hojas', 256, 256, alpha=True); px = [0.] * (256 * 256 * 4); random.seed(3)
    for _ in range(140):
        cx, cy, r = random.random() * 256, random.random() * 256, 10 + random.random() * 16; ang = random.random() * math.pi
        g = .45 + random.random() * .4
        for y in range(int(max(0, cy - r)), int(min(256, cy + r))):
            for x in range(int(max(0, cx - r)), int(min(256, cx + r))):
                dx, dy = x - cx, y - cy; u = dx * math.cos(ang) + dy * math.sin(ang); v = -dx * math.sin(ang) + dy * math.cos(ang)
                if (u / r) ** 2 + (v / (r * .45)) ** 2 < 1:
                    i = (y * 256 + x) * 4; px[i:i + 4] = [g * .45, g, g * .3, 1]
    img.pixels.foreach_set(px); img.update(); img.file_format = 'PNG'; img.pack()
    return img

def arbol(semilla=1):
    random.seed(semilla)
    corteza = material('corteza', (.28, .18, .1), .9)
    # tronco y ramas con Skin
    vs = [(0, 0, 0), (0, 0, 1.6), (0, 0, 3.0)]; ed = [(0, 1), (1, 2)]; rad = [.22, .16, .1]
    for k in range(5):
        a = k / 5 * math.tau + random.random(); h = 1.8 + random.random() * 1.2; L = 1.2 + random.random() * .8
        base = 1 if h < 2.4 else 2
        vs.append((math.cos(a) * L, math.sin(a) * L, h + .9)); ed.append((base, len(vs) - 1)); rad.append(.05)
    me = bpy.data.meshes.new('tronco'); me.from_pydata(vs, ed, []); t = bpy.data.objects.new('tronco', me); bpy.context.scene.collection.objects.link(t)
    t.modifiers.new('s', 'SKIN'); t.modifiers.new('sub', 'SUBSURF').levels = 1
    for i, r in enumerate(rad): t.data.skin_vertices[0].data[i].radius = (r, r)
    t.data.skin_vertices[0].data[0].use_root = True
    aplicar_mods(t); t.data.materials.append(corteza)
    # follaje: tarjetas cruzadas con textura alfa
    img = hoja_textura(); fm = bpy.data.materials.new('follaje'); fm.use_nodes = True
    bs = fm.node_tree.nodes['Principled BSDF']; tx = fm.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = img
    fm.node_tree.links.new(tx.outputs['Color'], bs.inputs['Base Color']); fm.node_tree.links.new(tx.outputs['Alpha'], bs.inputs['Alpha'])
    bs.inputs['Roughness'].default_value = .7
    try: fm.blend_method = 'CLIP'
    except Exception: pass
    bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    centros = [v for v in vs[3:]] + [(0, 0, 3.4)]
    for c in centros:
        for k in range(6):
            a = random.random() * math.pi; s = 1.1 + random.random() * .6; cz = c[2] + (random.random() - .3) * .8
            dx, dy = math.cos(a) * s, math.sin(a) * s; ox, oy = (random.random() - .5) * .8, (random.random() - .5) * .8
            q = [bm.verts.new((c[0] + ox - dx, c[1] + oy - dy, cz - s * .7)), bm.verts.new((c[0] + ox + dx, c[1] + oy + dy, cz - s * .7)),
                 bm.verts.new((c[0] + ox + dx, c[1] + oy + dy, cz + s * .7)), bm.verts.new((c[0] + ox - dx, c[1] + oy - dy, cz + s * .7))]
            f = bm.faces.new(q)
            for l, (u, v) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = (u, v)
    fol = malla_desde(bm, 'follaje', [fm])
    return unir([fol, t], 'arbol_%d' % semilla)

def main():
    trabajos = [('tienda', tienda, (0, 0, 1.5), 14, 5), ('farola', farola, (.5, 0, 2.5), 6, 2), ('banca', banca, (0, 0, .5), 3, 1.2),
                ('papelera', papelera, (0, 0, .5), 2.2, 1), ('arbol_1', lambda: arbol(1), (0, 0, 2.5), 9, 2), ('arbol_2', lambda: arbol(2), (0, 0, 2.5), 9, 2)]
    for nombre, fn, obj, d, al in trabajos:
        limpiar(); ob = fn(); ob.name = nombre
        if nombre != 'tienda' and not nombre.startswith('arbol'): uv_auto(ob)
        exportar(('edificio_' if nombre == 'tienda' else 'prop_') + nombre, [ob])
        if '--previa' in sys.argv:
            previa(('edificio_' if nombre == 'tienda' else 'prop_') + nombre, objetivo=obj, dist=d, alto=al, muestras=16)
            if nombre == 'tienda':  # vista del interior por la puerta
                sc = bpy.context.scene; c = sc.camera; c.location = (0, -6.5, 1.7); c.rotation_euler = (math.radians(88), 0, 0)
                sc.render.filepath = os.path.join(PREVIAS, 'edificio_tienda_interior.png'); bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    main()
