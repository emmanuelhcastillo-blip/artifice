# Guagua urbana de Matanzas (ómnibus chino de piso alto, sin marca): blanca con olas azul y roja
# en los costados, frente curvo con parabrisas grande, espejos en brazos, ventanillas corridas y
# dos puertas. Como las paradas junto al parque en Santa Teresa del video «Cuba en 360».
#
#   /root/bvenv/bin/python guagua.py <salida.glb> [lejos]
#
# Ejes de Blender: X ancho, Y largo (hacia delante +Y), Z arriba.
import math
import sys

import bpy  # noqa: E402  (bpy primero: registra bmesh y mathutils)
import bmesh
from mathutils import Vector

SALIDA = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else (sys.argv[1] if len(sys.argv) > 1 else "/tmp/guagua.glb")
LEJOS = "lejos" in sys.argv
SUB = 1 if LEJOS else 2
SEG_ESF = 8 if LEJOS else 16
SEG_RUEDA = 14 if LEJOS else 32

bpy.ops.wm.read_factory_settings(use_empty=True)
escena = bpy.context.scene


def material(nombre, color, metal=0.0, rugosidad=0.5, emision=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1.0)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rugosidad
    if emision > 0.0:
        b.inputs["Emission Color"].default_value = (*color, 1.0)
        b.inputs["Emission Strength"].default_value = emision
    return m


# los nombres importan: en Godot "pintura" y "techo" se pintan del color de cada carro
M_PINTURA = material("pintura", (0.75, 0.08, 0.08), 0.1, 0.35)
M_TECHO = material("techo", (0.95, 0.94, 0.9), 0.1, 0.35)
M_VIDRIO = material("vidrio", (0.12, 0.16, 0.2), 0.0, 0.1)
M_CROMO = material("cromo", (0.8, 0.82, 0.86), 1.0, 0.22)
M_GOMA = material("goma", (0.05, 0.05, 0.055), 0.0, 0.9)
M_BLANCO = material("banda_blanca", (0.95, 0.95, 0.93), 0.0, 0.6)
M_FARO = material("faro", (1.0, 0.96, 0.82), 0.0, 0.2, 0.6)
M_PILOTO = material("piloto", (0.85, 0.08, 0.06), 0.0, 0.3, 0.3)
M_OSCURO = material("oscuro", (0.04, 0.04, 0.045), 0.0, 0.9)


def objeto(nombre, malla):
    o = bpy.data.objects.new(nombre, malla)
    escena.collection.objects.link(o)
    return o


def suavizar(o, niveles=SUB):
    mod = o.modifiers.new("sub", "SUBSURF")
    mod.levels = niveles
    mod.render_levels = niveles
    for p in o.data.polygons:
        p.use_smooth = True


def aplicar(o):
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


M_ACERO = material("acero", (0.55, 0.56, 0.58), 0.6, 0.4)



L_MEDIO = 5.4    # medio largo
A_MEDIO = 1.25   # medio ancho
ALTO = 3.15
SUELO = 0.38

M_AZUL = material("azul", (0.1, 0.3, 0.75), 0.1, 0.4)
M_ROJO = material("rojo", (0.85, 0.12, 0.12), 0.1, 0.4)
M_GRIS = material("gris_bajo", (0.35, 0.36, 0.38), 0.0, 0.7)


def caja_redonda(nombre, centro, medidas, radio, mat, segs=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=centro)
    o = bpy.context.active_object
    o.name = nombre
    o.scale = medidas
    bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new("bisel", "BEVEL")
    b.width = radio
    b.segments = segs
    b.limit_method = "NONE"
    aplicar(o)
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.append(mat)
    return o


# caja blanca con todas las esquinas redondeadas; el frente más redondo arriba
cuerpo = caja_redonda("carroceria", (0, 0, SUELO + (ALTO - SUELO) / 2), (A_MEDIO * 2, L_MEDIO * 2, ALTO - SUELO), 0.22, M_PINTURA, 3 if LEJOS else 5)
# pasos de rueda
EJES = (3.55, -2.6)
R_RUEDA = 0.5
for y in EJES:
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=R_RUEDA + 0.07, depth=3.0, location=(0, y, R_RUEDA + 0.02), rotation=(0, math.pi / 2, 0))
    cil = bpy.context.active_object
    b = cuerpo.modifiers.new("paso", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = cil
    b.solver = "EXACT"
    aplicar(cuerpo)
    bpy.data.objects.remove(cil, do_unlink=True)
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=R_RUEDA + 0.06, depth=2.3, location=(0, y, R_RUEDA + 0.02), rotation=(0, math.pi / 2, 0))
    h = bpy.context.active_object
    h.data.materials.append(M_OSCURO)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y, 0.0))
    corte = bpy.context.active_object
    corte.scale = (3.0, 1.6, 2 * SUELO + 0.02)
    b = h.modifiers.new("bajo", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = corte
    b.solver = "EXACT"
    aplicar(h)
    bpy.data.objects.remove(corte, do_unlink=True)

# faldón gris oscuro abajo
caja_redonda("faldon", (0, 0, SUELO + 0.12), (A_MEDIO * 2 + 0.01, L_MEDIO * 2 - 0.3, 0.24), 0.05, M_GRIS, 2)

def tubo_curva(nombre, puntos, radio, mat):
    cu = bpy.data.curves.new(nombre, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radio
    cu.bevel_resolution = 1 if LEJOS else 3
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(puntos) - 1)
    for p, q in zip(sp.points, puntos):
        p.co = (*q, 1.0)
    o = objeto(nombre, cu)
    o.data.materials.append(mat)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.convert(target="MESH")
    return bpy.context.active_object


def suave_xy(pts, n=24):
    # curva de Catmull-Rom por los puntos de control
    out = []
    for i in range(len(pts) - 1):
        p0 = Vector(pts[max(0, i - 1)])
        p1 = Vector(pts[i])
        p2 = Vector(pts[i + 1])
        p3 = Vector(pts[min(len(pts) - 1, i + 2)])
        for k in range(n):
            t = k / n
            out.append(tuple(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                                    + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)))
    out.append(tuple(pts[-1]))
    return out



X = A_MEDIO + 0.004
# parabrisas grande algo curvo y vidrio de la ruta encima
caja_redonda("parabrisas", (0, L_MEDIO + 0.004, 2.05), (A_MEDIO * 2 - 0.2, 0.02, 1.45), 0.08, M_VIDRIO, 2)
caja_redonda("letrero_ruta", (0, L_MEDIO + 0.006, 2.92), (1.5, 0.02, 0.26), 0.03, M_OSCURO, 2)
caja_redonda("luneta", (0, -L_MEDIO - 0.004, 2.3), (A_MEDIO * 2 - 0.4, 0.02, 0.9), 0.06, M_VIDRIO, 2)
# ventanillas corridas con parales, a los dos lados
for sx in (-1, 1):
    y = -L_MEDIO + 0.5
    while y < L_MEDIO - 1.6:
        largo = 1.25
        if sx > 0 and 2.2 < y + largo / 2 < 3.6:   # hueco de la puerta delantera, lado derecho
            y += largo + 0.08
            continue
        caja_redonda("ventana", (sx * X, y + largo / 2, 2.2), (0.02, largo, 1.0), 0.05, M_VIDRIO, 2)
        y += largo + 0.08
    # olas azul y roja a lo largo del costado: cintas onduladas
    for col, z0, amp, fase in ((M_AZUL, 1.22, 0.22, 0.0), (M_ROJO, 1.0, 0.18, 1.2), (M_AZUL, 0.82, 0.12, 2.4)):
        bm = bmesh.new()
        n = 60 if not LEJOS else 24
        arriba, abajo = [], []
        for k in range(n + 1):
            y = -L_MEDIO + 0.25 + (L_MEDIO * 2 - 0.5) * k / n
            z = z0 + amp * math.sin(y * 0.55 + fase)
            g = 0.08 + 0.05 * math.sin(y * 0.9 + fase)
            arriba.append(bm.verts.new((sx * (X + 0.003), y, z + g)))
            abajo.append(bm.verts.new((sx * (X + 0.003), y, z - g)))
        for k in range(n):
            f = bm.faces.new((abajo[k], abajo[k + 1], arriba[k + 1], arriba[k]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        for f in bm.faces:
            if (f.normal.x > 0) != (sx > 0):
                f.normal_flip()
        me = bpy.data.meshes.new("ola")
        bm.to_mesh(me)
        bm.free()
        o = objeto("ola", me)
        o.data.materials.append(col)
# puertas (lado derecho, +X): dos hojas de cristal con marco negro
for yc in (2.9, -0.9):
    caja_redonda("puerta", (X + 0.002, yc, 1.75), (0.03, 1.1, 2.3), 0.04, M_OSCURO, 2)
    for d in (-0.27, 0.27):
        caja_redonda("cristal_puerta", (X + 0.02, yc + d, 1.95), (0.02, 0.44, 1.6), 0.03, M_VIDRIO, 2)
# espejos en brazos curvos al frente
for sx in (-1, 1):
    pts = suave_xy([(sx * (A_MEDIO - 0.05), L_MEDIO - 0.1, 2.6), (sx * (A_MEDIO + 0.25), L_MEDIO + 0.15, 2.65), (sx * (A_MEDIO + 0.3), L_MEDIO + 0.4, 2.3)], 6)
    tubo_curva("brazo", pts, 0.025, M_OSCURO)
    caja_redonda("espejo", (sx * (A_MEDIO + 0.3), L_MEDIO + 0.42, 2.05), (0.18, 0.06, 0.42), 0.03, M_OSCURO, 2)
# faros, defensa y pilotos
caja_redonda("defensa", (0, L_MEDIO + 0.03, 0.62), (A_MEDIO * 2, 0.12, 0.32), 0.06, M_GRIS, 2)
caja_redonda("defensa_tras", (0, -L_MEDIO - 0.03, 0.62), (A_MEDIO * 2, 0.12, 0.32), 0.06, M_GRIS, 2)
for sx in (-1, 1):
    caja_redonda("faro", (sx * 0.85, L_MEDIO + 0.02, 0.95), (0.42, 0.04, 0.18), 0.04, M_FARO, 2)
    caja_redonda("piloto", (sx * 1.05, -L_MEDIO - 0.02, 1.0), (0.2, 0.04, 0.5), 0.03, M_PILOTO, 2)
caja_redonda("chapa", (0, L_MEDIO + 0.1, 0.62), (0.4, 0.01, 0.13), 0.01, M_BLANCO, 1)


for nombre, x, y in (("rueda_DI", 1.0, EJES[0]), ("rueda_DD", -1.0, EJES[0]), ("rueda_TI", 1.0, EJES[1]),
                     ("rueda_TD", -1.0, EJES[1])):
    s = 1 if x > 0 else -1
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=SEG_RUEDA, radius1=R_RUEDA, radius2=R_RUEDA, depth=0.3)
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    r = objeto(nombre, me)
    r.data.materials.append(M_GOMA)
    for p in r.data.polygons:
        p.use_smooth = abs(p.normal.z) < 0.5
    r.rotation_euler = (0, math.pi / 2, 0)
    r.location = (x, y, R_RUEDA)
    bpy.context.view_layer.objects.active = r
    r.select_set(True)
    bpy.ops.object.transform_apply(rotation=True)
    r.select_set(False)
    for rad, prof, mat in ((R_RUEDA * 0.62, 0.01, M_ACERO), (R_RUEDA * 0.22, 0.04, M_OSCURO)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=SEG_RUEDA, radius=rad, depth=0.02,
                                            location=(x + s * (0.15 + prof), y, R_RUEDA), rotation=(0, math.pi / 2, 0))
        d = bpy.context.active_object
        d.data.materials.append(mat)
        d.parent = r
        d.matrix_parent_inverse = r.matrix_world.inverted()

# todo lo que no es rueda va en una sola pieza "carroceria"
bpy.ops.object.select_all(action="DESELECT")
cuerpo_final = None
for o in list(escena.objects):
    if o.type == "MESH" and not o.name.startswith("rueda") and (o.parent is None or not o.parent.name.startswith("rueda")):
        o.select_set(True)
        cuerpo_final = o
bpy.context.view_layer.objects.active = cuerpo
bpy.ops.object.join()
cuerpo.name = "carroceria"
# las ruedas también se juntan con sus tapas
for nom in ("rueda_DI", "rueda_DD", "rueda_TI", "rueda_TD"):
    o = escena.objects[nom]
    if True:
        bpy.ops.object.select_all(action="DESELECT")
        for h in o.children:
            h.select_set(True)
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        # el pivote queda en el centro de la rueda
        bpy.ops.object.join()
        c = sum((Vector(v.co) for v in o.data.vertices), Vector()) / len(o.data.vertices)
        o.data.transform(__import__("mathutils").Matrix.Translation(-c))
        o.location = c

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=SALIDA, export_format="GLB", use_selection=False, export_apply=True,
                          export_yup=True)
print("EXPORTADO", SALIDA, "caras:", sum(len(o.data.polygons) for o in escena.objects if o.type == "MESH"))

