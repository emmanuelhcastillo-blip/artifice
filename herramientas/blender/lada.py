# Lada (VAZ-2107 de los ochenta, sin marca): sedán soviético cuadrado de cuatro puertas, el
# carro más visto en Matanzas después de los almendrones. Modelado desde este script (bpy 5.3),
# exportado en glTF a juego/recursos/modelos/carros/. Referencia de forma: fotos de Ladas en
# Cuba en Flickr (2024-2026); ninguna imagen se usa como textura.
#
#   /root/bvenv/bin/python lada.py <salida.glb> [lejos]
#
# Ejes de Blender: X ancho, Y largo (hacia delante +Y), Z arriba.
import math
import sys

import bpy  # noqa: E402  (bpy primero: registra bmesh y mathutils)
import bmesh
from mathutils import Vector

SALIDA = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else (sys.argv[1] if len(sys.argv) > 1 else "/tmp/lada.glb")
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


def loft(nombre, estaciones, perfil, mat, cerrar=True, mat_cara=None):
    """estaciones: lista de (y, parámetros); perfil(params) da la media sección (x>=0) de abajo
    al eje de arriba. Se refleja en x y se unen las secciones en un tubo con tapas."""
    bm = bmesh.new()
    anillos = []
    for y, prm in estaciones:
        media = perfil(prm)
        pts = [(-x, z) for x, z in reversed(media)] + [(x, z) for x, z in media[1:-1]]
        anillos.append([bm.verts.new((x, y, z)) for x, z in pts])
    n = len(anillos[0])
    for j, (a, b) in enumerate(zip(anillos, anillos[1:])):
        ym = (estaciones[j][0] + estaciones[j + 1][0]) / 2
        for k in range(n):
            f = bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
            if mat_cara:
                f.material_index = mat_cara(k, n, ym)
    if cerrar:
        for f in (bm.faces.new(list(reversed(anillos[0]))), bm.faces.new(anillos[-1])):
            f.material_index = 0
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    o = objeto(nombre, me)
    o.data.materials.append(mat)
    return o



M_AMBAR = material("ambar", (0.95, 0.55, 0.08), 0.0, 0.3, 0.3)
M_ACERO = material("acero", (0.55, 0.56, 0.58), 0.6, 0.4)



# ------------------------------------------------------------------ carrocería cuadrada
def seccion_cuerpo(p):
    hw, zb, zt, r = p
    # costados casi rectos con una arista en la cintura y el borde de arriba apenas redondeado
    return [
        (0.0, zb - 0.01),
        (hw * 0.8, zb),
        (hw * 0.97, zb + 0.03),
        (hw, zb + (zt - zb) * 0.45),
        (hw * 1.004, zt - 0.1),
        (hw * 0.99, zt - r),
        (hw * 0.9, zt),
        (0.0, zt + 0.005),
    ]


CUERPO = [
    (-2.08, (0.74, 0.4, 0.86, 0.04)),
    (-2.04, (0.8, 0.36, 0.9, 0.04)),
    (-1.9, (0.8, 0.34, 0.92, 0.04)),
    (-0.6, (0.81, 0.32, 0.92, 0.04)),
    (0.9, (0.81, 0.32, 0.9, 0.04)),
    (1.85, (0.8, 0.34, 0.88, 0.04)),
    (2.02, (0.79, 0.36, 0.86, 0.04)),
    (2.07, (0.74, 0.4, 0.82, 0.03)),
]
cuerpo = loft("carroceria", CUERPO, seccion_cuerpo, M_PINTURA)
suavizar(cuerpo, 1)
aplicar(cuerpo)

EJES = (1.26, -1.17)
R_RUEDA = 0.3
for y in EJES:
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=R_RUEDA + 0.05, depth=2.0,
                                        location=(0, y, R_RUEDA + 0.03), rotation=(0, math.pi / 2, 0))
    cil = bpy.context.active_object
    b = cuerpo.modifiers.new("paso", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = cil
    b.solver = "EXACT"
    aplicar(cuerpo)
    bpy.data.objects.remove(cil, do_unlink=True)
for y in EJES:
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=R_RUEDA + 0.04, depth=1.5,
                                        location=(0, y, R_RUEDA + 0.03), rotation=(0, math.pi / 2, 0))
    h = bpy.context.active_object
    h.data.materials.append(M_OSCURO)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y, 0.0))
    corte = bpy.context.active_object
    corte.scale = (2.0, 1.0, 0.66)
    b = h.modifiers.new("bajo", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = corte
    b.solver = "EXACT"
    aplicar(h)
    bpy.data.objects.remove(corte, do_unlink=True)


# ------------------------------------------------------------------ cabina alta de cristales grandes
def seccion_cabina(p):
    hb, ht, zb, zt = p
    return [
        (0.0, zb),
        (hb, zb),
        (hb * 0.985, zb + (zt - zb) * 0.08),
        (ht, zt - 0.05),
        (ht * 0.93, zt - 0.005),
        (ht * 0.5, zt + 0.005),
        (0.0, zt + 0.008),
    ]


CABINA = [
    (-1.12, (0.77, 0.72, 0.9, 0.92)),
    (-0.98, (0.77, 0.69, 0.9, 1.36)),
    (-0.78, (0.77, 0.68, 0.9, 1.43)),
    (-0.16, (0.77, 0.69, 0.9, 1.44)),
    (-0.06, (0.77, 0.69, 0.9, 1.44)),
    (0.4, (0.77, 0.69, 0.9, 1.43)),
    (0.52, (0.77, 0.69, 0.9, 1.42)),
    (0.86, (0.78, 0.74, 0.9, 1.1)),
    (1.02, (0.78, 0.76, 0.9, 0.9)),
]


def mat_cabina(k, n, ym):
    techo = k in (0, 1, 2, 9, 10, 11)
    lado = k in (3, 8)
    if techo:
        return 1 if -0.78 <= ym <= 0.52 else 0
    if lado:
        paral = ym < -0.98 or -0.16 <= ym <= -0.06 or ym > 0.52
        return 1 if paral else 0
    return 1


cabina = loft("cabina", CABINA, seccion_cabina, M_VIDRIO, mat_cara=mat_cabina)
cabina.data.materials.append(M_PINTURA)
suavizar(cabina, 1)
aplicar(cabina)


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


def recortar(cortador):
    b = cuerpo.modifiers.new("corte", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = cortador
    b.solver = "EXACT"
    aplicar(cuerpo)
    bpy.data.objects.remove(cortador, do_unlink=True)


# parachoques de cromo rectos con tacos de goma, y faldón
for sgn, y in ((1, 2.1), (-1, -2.11)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y, 0.43))
    pc = bpy.context.active_object
    pc.scale = (1.66, 0.08, 0.1)
    bv = pc.modifiers.new("bisel", "BEVEL")
    bv.width = 0.03
    bv.segments = 2
    aplicar(pc)
    pc.data.materials.append(M_CROMO)
    for x in (-0.45, 0.45):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y + sgn * 0.045, 0.43))
        tc = bpy.context.active_object
        tc.scale = (0.08, 0.04, 0.12)
        tc.data.materials.append(M_GOMA)

# frente: parrilla de cromo con barras horizontales y dos faros cuadrados a cada lado
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2.075, 0.64))
pr = bpy.context.active_object
pr.scale = (0.62, 0.02, 0.18)
pr.data.materials.append(M_OSCURO)
for k in range(5):
    z = 0.57 + k * 0.035
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2.09, z))
    b = bpy.context.active_object
    b.scale = (0.6, 0.012, 0.012)
    b.data.materials.append(M_CROMO)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2.085, 0.64))
mc = bpy.context.active_object
mc.scale = (0.64, 0.01, 0.2)
mc.data.materials.append(M_CROMO)
mc.modifiers.new("hueco", "WIREFRAME").thickness = 0.02
aplicar(mc)
for sx in (-1, 1):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.56, 2.075, 0.64))
    fr = bpy.context.active_object
    fr.scale = (0.4, 0.03, 0.18)
    fr.data.materials.append(M_CROMO)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.56, 2.09, 0.64))
    fl = bpy.context.active_object
    fl.scale = (0.36, 0.02, 0.15)
    fl.data.materials.append(M_FARO)
    # intermitente ámbar en la esquina
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.79, 2.03, 0.62))
    it = bpy.context.active_object
    it.scale = (0.03, 0.08, 0.1)
    it.data.materials.append(M_AMBAR)

# atrás: pilotos grandes rojos y ámbar, chapa
for sx in (-1, 1):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.56, -2.09, 0.7))
    pt = bpy.context.active_object
    pt.scale = (0.42, 0.03, 0.16)
    pt.data.materials.append(M_PILOTO)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.42, -2.095, 0.7))
    pa = bpy.context.active_object
    pa.scale = (0.12, 0.03, 0.14)
    pa.data.materials.append(M_AMBAR)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -2.1, 0.66))
ch = bpy.context.active_object
ch.scale = (0.4, 0.015, 0.12)
ch.data.materials.append(M_BLANCO)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2.16, 0.33))
pd = bpy.context.active_object
pd.scale = (0.36, 0.012, 0.1)
pd.data.materials.append(M_BLANCO)


def ancho_en(y):
    for (y0, a), (y1, b) in zip(CUERPO, CUERPO[1:]):
        if y0 <= y <= y1:
            t = (y - y0) / (y1 - y0)
            return a[0] + (b[0] - a[0]) * t
    return CUERPO[-1][1][0]


# moldura lateral negra con filo de cromo, juntas de puertas, manijas y espejos
for sx in (-1, 1):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.818, 0.0, 0.6))
    ml = bpy.context.active_object
    ml.scale = (0.012, 3.7, 0.035)
    ml.data.materials.append(M_GOMA)
    for y in (0.86, -0.12, -0.98):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.815, y, 0.62))
        j = bpy.context.active_object
        j.scale = (0.008, 0.01, 0.55)
        j.data.materials.append(M_OSCURO)
    for y in (0.3, -0.62):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.82, y, 0.82))
        mj = bpy.context.active_object
        mj.scale = (0.025, 0.12, 0.025)
        mj.data.materials.append(M_CROMO)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.86, 0.8, 1.0))
    es = bpy.context.active_object
    es.scale = (0.05, 0.03, 0.08)
    es.data.materials.append(M_OSCURO)

# limpiaparabrisas
for x in (-0.3, 0.26):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0.98, 0.93))
    lm = bpy.context.active_object
    lm.scale = (0.38, 0.012, 0.01)
    lm.rotation_euler = (0.6, 0, 0.1)
    lm.data.materials.append(M_OSCURO)



# ------------------------------------------------------------------ ruedas de acero con tapacubos pequeño
for nombre, x, y in (("rueda_DI", 0.66, EJES[0]), ("rueda_DD", -0.66, EJES[0]), ("rueda_TI", 0.66, EJES[1]),
                     ("rueda_TD", -0.66, EJES[1])):
    s = 1 if x > 0 else -1
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=SEG_RUEDA, radius1=R_RUEDA, radius2=R_RUEDA, depth=0.18)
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
    for rad, prof, mat in ((R_RUEDA * 0.66, 0.01, M_ACERO), (R_RUEDA * 0.36, 0.03, M_CROMO)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=SEG_RUEDA, radius=rad, depth=0.02,
                                            location=(x + s * (0.09 + prof), y, R_RUEDA), rotation=(0, math.pi / 2, 0))
        d = bpy.context.active_object
        d.data.materials.append(mat)
        d.parent = r
        d.matrix_parent_inverse = r.matrix_world.inverted()
    # tuercas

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

