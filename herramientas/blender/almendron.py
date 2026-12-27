# Almendrón: sedán americano de cuatro puertas de mediados de los cincuenta, sin marca, para
# ARTÍFICE. Se modela entero desde este script (bpy 5.3) y se exporta en glTF a
# juego/recursos/modelos/carros/. Referencia de modelado: foto de Alex Mak Enemy en Flickr,
# Varadero (provincia de Matanzas), febrero de 2025; no se usa ninguna imagen como textura.
#
#   /root/bvenv/bin/python almendron.py <salida.glb> [lejos]
#
# Ejes de Blender: X ancho, Y largo (hacia delante +Y), Z arriba. El exportador glTF pasa a
# Y arriba y -Z delante; en Godot el carro mira a +Z porque el nodo se gira 180° al montarlo.
import math
import sys

import bpy  # noqa: E402  (bpy primero: registra bmesh y mathutils)
import bmesh
from mathutils import Vector

SALIDA = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else (sys.argv[1] if len(sys.argv) > 1 else "/tmp/almendron.glb")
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


# ------------------------------------------------------------------ carrocería
def seccion_cuerpo(p):
    hw, zb, zt, hundido = p
    # de la quilla, por el costado con algo de panza, hasta el guardafangos redondeado; el capó
    # y el maletero quedan algo más bajos que los guardafangos, como en los sedanes de los 50
    return [
        (0.0, zb - 0.02),
        (hw * 0.55, zb),
        (hw * 0.92, zb + 0.04),
        (hw, zb + (zt - zb) * 0.3),
        (hw * 1.005, zb + (zt - zb) * 0.62),
        (hw * 0.985, zt - 0.07),
        (hw * 0.88, zt - 0.005),
        (hw * 0.74, zt - hundido * 0.6),
        (hw * 0.5, zt - hundido),
        (0.0, zt - hundido + 0.01),
    ]


CUERPO = [
    (-2.72, (0.82, 0.46, 0.82, 0.02)),
    (-2.64, (0.93, 0.38, 0.94, 0.03)),
    (-2.30, (0.965, 0.34, 0.98, 0.04)),
    (-1.70, (0.975, 0.32, 0.99, 0.03)),
    (-0.90, (0.98, 0.31, 0.98, 0.0)),
    (0.20, (0.98, 0.31, 0.975, 0.0)),
    (1.05, (0.975, 0.32, 0.975, 0.03)),
    (1.70, (0.97, 0.33, 0.97, 0.06)),
    (2.25, (0.96, 0.35, 0.95, 0.08)),
    (2.55, (0.94, 0.38, 0.92, 0.09)),
    (2.68, (0.92, 0.41, 0.88, 0.09)),
    (2.75, (0.88, 0.44, 0.84, 0.08)),
    (2.78, (0.8, 0.47, 0.8, 0.07)),
]
cuerpo = loft("carroceria", CUERPO, seccion_cuerpo, M_PINTURA)
suavizar(cuerpo)
aplicar(cuerpo)

# pasos de rueda: se recortan con cilindros
EJES = (1.62, -1.58)
R_RUEDA = 0.36
for y in EJES:
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=R_RUEDA + 0.045, depth=2.4,
                                        location=(0, y, R_RUEDA + 0.04), rotation=(0, math.pi / 2, 0))
    cil = bpy.context.active_object
    b = cuerpo.modifiers.new("paso", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = cil
    b.solver = "EXACT"
    aplicar(cuerpo)
    bpy.data.objects.remove(cil, do_unlink=True)

# hueco oscuro detrás de cada rueda (el interior del guardafangos)
for y in EJES:
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=R_RUEDA + 0.035, depth=1.62,
                                        location=(0, y, R_RUEDA + 0.04), rotation=(0, math.pi / 2, 0))
    h = bpy.context.active_object
    h.name = "paso_oscuro"
    h.data.materials.append(M_OSCURO)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y, 0.0))
    corte = bpy.context.active_object
    corte.scale = (2.0, 1.2, 0.76)
    b = h.modifiers.new("bajo", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = corte
    b.solver = "EXACT"
    aplicar(h)
    bpy.data.objects.remove(corte, do_unlink=True)


# ------------------------------------------------------------------ cabina
def seccion_cabina(p):
    hb, ht, zb, zt = p
    return [
        (0.0, zb),
        (hb, zb),
        (hb * 0.975, zb + (zt - zb) * 0.14),
        (ht * 1.02, zt - 0.08),
        (ht * 0.9, zt - 0.02),
        (ht * 0.5, zt + 0.01),
        (0.0, zt + 0.015),
    ]


CABINA = [
    (-1.32, (0.9, 0.86, 0.95, 1.0)),
    (-1.12, (0.9, 0.8, 0.95, 1.3)),
    (-0.88, (0.9, 0.78, 0.95, 1.45)),
    (-0.24, (0.9, 0.79, 0.95, 1.48)),
    (-0.08, (0.9, 0.79, 0.95, 1.48)),
    (0.35, (0.9, 0.79, 0.95, 1.47)),
    (0.62, (0.9, 0.79, 0.95, 1.43)),
    (0.92, (0.91, 0.84, 0.95, 1.2)),
    (1.1, (0.91, 0.88, 0.95, 0.99)),
]


def mat_cabina(k, n, ym):
    # anillo de 12 puntos: 0-2 y 9-11 techo, 3 y 8 ventanillas, 4 y 7 franja bajo los cristales
    techo = k in (0, 1, 2, 9, 10, 11)
    lado = k in (3, 8)
    if techo:
        return 1 if -0.88 <= ym <= 0.62 else 0          # fuera de ese tramo: parabrisas y luneta
    if lado:
        paral = ym < -0.88 or -0.24 <= ym <= -0.08 or ym > 0.62
        return 1 if paral else 0
    return 1


cabina = loft("cabina", CABINA, seccion_cabina, M_VIDRIO, mat_cara=mat_cabina)
cabina.data.materials.append(M_TECHO)
suavizar(cabina)
aplicar(cabina)
# techo del color del techo: caras que miran arriba; cristales: el resto


# ------------------------------------------------------------------ cromados y detalles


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


# parachoques delantero y trasero que abrazan las esquinas
for sgn, y in ((1, 2.8), (-1, -2.8)):
    pts = suave_xy([(-0.98, y - sgn * 0.35, 0.5), (-0.9, y - sgn * 0.04, 0.5), (0.0, y + sgn * 0.02, 0.5),
                    (0.9, y - sgn * 0.04, 0.5), (0.98, y - sgn * 0.35, 0.5)], 10)
    tubo_curva("parachoques", pts, 0.085, M_CROMO)
    # defensas verticales (las «balas» de los cincuenta)
    for x in (-0.42, 0.42):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=SEG_ESF, ring_count=SEG_ESF // 2, radius=0.075, location=(x, y + sgn * 0.06, 0.62))
        bala = bpy.context.active_object
        bala.scale = (1, 1.5, 1.6)
        bala.data.materials.append(M_CROMO)

# boca de la parrilla y cuencas de los faros: se recortan en la carrocería
def recortar(cortador):
    b = cuerpo.modifiers.new("corte", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = cortador
    b.solver = "EXACT"
    aplicar(cuerpo)
    bpy.data.objects.remove(cortador, do_unlink=True)


bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2.85, 0.625))
boca = bpy.context.active_object
boca.scale = (1.16, 0.36, 0.22)
bev = boca.modifiers.new("bisel", "BEVEL")
bev.width = 0.08
bev.segments = 4
aplicar(boca)
recortar(boca)
FARO_X, FARO_Z = 0.69, 0.77
for x in (-FARO_X, FARO_X):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.115, depth=0.24, location=(x, 2.86, FARO_Z), rotation=(math.pi / 2, 0, 0))
    recortar(bpy.context.active_object)

# fondo oscuro de la boca, barras horizontales, dientes y emblema
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2.68, 0.625))
fondo = bpy.context.active_object
fondo.scale = (1.2, 0.03, 0.24)
fondo.data.materials.append(M_OSCURO)
for z, r in ((0.69, 0.02), (0.6, 0.026)):
    tubo_curva("barra_parrilla", suave_xy([(-0.56, 2.71, z), (0.0, 2.73, z), (0.56, 2.71, z)], 8), r, M_CROMO)
for k in range(11):
    x = -0.45 + k * 0.09
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 2.705, 0.555))
    d = bpy.context.active_object
    d.scale = (0.03, 0.04, 0.07)
    d.data.materials.append(M_CROMO)
for x in (-0.3, 0.3):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=SEG_ESF, ring_count=SEG_ESF // 2, radius=0.055, location=(x, 2.73, 0.6))
    bo = bpy.context.active_object
    bo.scale = (1.3, 0.8, 1)
    bo.data.materials.append(M_CROMO)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2.74, 0.645))
em = bpy.context.active_object
em.scale = (0.2, 0.03, 0.08)
em.data.materials.append(M_CROMO)
# marco cromado de la boca (rectángulo redondeado)
mx, mz0, mz1 = 0.6, 0.51, 0.74
marco = [(-mx + 0.06, 2.74, mz1), (mx - 0.06, 2.74, mz1), (mx, 2.73, mz1 - 0.06), (mx, 2.73, mz0 + 0.05),
         (mx - 0.06, 2.74, mz0), (-mx + 0.06, 2.74, mz0), (-mx, 2.73, mz0 + 0.05), (-mx, 2.73, mz1 - 0.06), (-mx + 0.06, 2.74, mz1)]
tubo_curva("marco_parrilla", marco, 0.017, M_CROMO)

# faros hundidos en el guardafangos con su aro de cromo
for x in (-FARO_X, FARO_X):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=SEG_ESF, ring_count=SEG_ESF // 2, radius=0.1, location=(x, 2.725, FARO_Z))
    f = bpy.context.active_object
    f.scale = (1, 0.35, 1)
    f.data.materials.append(M_FARO)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.112, minor_radius=0.018, major_segments=SEG_RUEDA, minor_segments=8,
                                     location=(x, 2.755, FARO_Z), rotation=(math.pi / 2, 0, 0))
    bpy.context.active_object.data.materials.append(M_CROMO)
    # luz de posición bajo el faro
    bpy.ops.mesh.primitive_uv_sphere_add(segments=SEG_ESF, ring_count=SEG_ESF // 2, radius=0.04, location=(x * 0.93, 2.74, 0.55))
    lp = bpy.context.active_object
    lp.scale = (1.4, 0.5, 0.8)
    lp.data.materials.append(M_FARO)

# placa delantera bajo el parachoques
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 2.84, 0.37))
pd = bpy.context.active_object
pd.scale = (0.32, 0.012, 0.11)
pd.data.materials.append(M_BLANCO)

# limpiaparabrisas
for x in (-0.38, 0.32):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 1.02, 1.03))
    lm = bpy.context.active_object
    lm.scale = (0.42, 0.015, 0.012)
    lm.rotation_euler = (0.55, 0, 0.12)
    lm.data.materials.append(M_OSCURO)

# pilotos traseros: cápsulas rojas con aro de cromo al final de los guardafangos (sin aletas)
for sx in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=SEG_ESF, ring_count=SEG_ESF // 2, radius=0.09, location=(sx * 0.8, -2.66, 0.83))
    pl = bpy.context.active_object
    pl.scale = (0.9, 0.5, 1.4)
    pl.data.materials.append(M_PILOTO)
    tubo_curva("aro_piloto", [(sx * 0.8, -2.68, 0.7), (sx * 0.8, -2.68, 0.96)], 0.012, M_CROMO)


def ancho_en(y):
    """media anchura de la carrocería a la altura y, interpolada de las estaciones"""
    for (y0, a), (y1, b) in zip(CUERPO, CUERPO[1:]):
        if y0 <= y <= y1:
            t = (y - y0) / (y1 - y0)
            return a[0] + (b[0] - a[0]) * t
    return CUERPO[-1][1][0]


# moldura cromada lateral con su caída hacia atrás
for sx in (-1, 1):
    ctrl = [(2.45, 0.84), (1.0, 0.82), (-0.4, 0.78), (-1.2, 0.7), (-2.5, 0.7)]
    pts = suave_xy([(sx * (ancho_en(y) + 0.012), y, z) for y, z in ctrl], 8)
    tubo_curva("moldura", pts, 0.014, M_CROMO)
    # manijas de las puertas
    for y in (0.55, -0.55):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.995, y, 0.9))
        mj = bpy.context.active_object
        mj.scale = (0.03, 0.14, 0.025)
        mj.data.materials.append(M_CROMO)
    # espejo retrovisor
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.06, depth=0.04, location=(sx * 1.02, 0.95, 1.1), rotation=(0, math.pi / 2, 0))
    es = bpy.context.active_object
    es.data.materials.append(M_CROMO)

# juntas de las puertas: rayas oscuras finas sobre el costado
for sx in (-1, 1):
    for y in (1.02, -0.12, -1.05):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * (ancho_en(y) * 1.006 + 0.004), y, 0.68))
        j = bpy.context.active_object
        j.scale = (0.01, 0.012, 0.56)
        j.data.materials.append(M_OSCURO)
    # embellecedor cromado bajo las puertas
    tubo_curva("estribo", [(sx * (ancho_en(1.1) * 0.93), 1.1, 0.42), (sx * (ancho_en(-1.0) * 0.93), -1.0, 0.41)], 0.012, M_CROMO)

# adorno del capó
bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.04, depth=0.22, location=(0, 2.45, 0.92), rotation=(-math.pi / 2 + 0.25, 0, 0))
ad = bpy.context.active_object
ad.data.materials.append(M_CROMO)

# chapa sin números
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -2.83, 0.66))
ch = bpy.context.active_object
ch.scale = (0.32, 0.015, 0.15)
ch.data.materials.append(M_BLANCO)

# ------------------------------------------------------------------ ruedas (objetos aparte que giran)
for nombre, x, y in (("rueda_DI", 0.84, EJES[0]), ("rueda_DD", -0.84, EJES[0]), ("rueda_TI", 0.84, EJES[1]),
                     ("rueda_TD", -0.84, EJES[1])):
    s = 1 if x > 0 else -1
    bm = bmesh.new()
    # goma: toro aplanado
    bmesh.ops.create_cone(bm, cap_ends=True, segments=SEG_RUEDA, radius1=R_RUEDA, radius2=R_RUEDA, depth=0.24)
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
    # banda blanca, tapacubos y centro, como piezas hijas para que giren con la rueda
    for rad, prof, mat in ((R_RUEDA * 0.82, 0.005, M_BLANCO), (R_RUEDA * 0.7, 0.02, M_GOMA), (R_RUEDA * 0.56, 0.035, M_CROMO),
                           ):
        bpy.ops.mesh.primitive_cylinder_add(vertices=SEG_RUEDA, radius=rad, depth=0.02,
                                            location=(x + s * (0.12 + prof), y, R_RUEDA), rotation=(0, math.pi / 2, 0))
        d = bpy.context.active_object
        d.data.materials.append(mat)
        d.parent = r
        d.matrix_parent_inverse = r.matrix_world.inverted()
    # tapacubos abombado con su centro oscuro y su botón
    for rad, off, esc_x, mat in ((R_RUEDA * 0.5, 0.045, 0.22, M_CROMO), (R_RUEDA * 0.17, 0.09, 0.4, M_OSCURO),
                                 (R_RUEDA * 0.09, 0.105, 0.6, M_CROMO)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=SEG_RUEDA, ring_count=8, radius=rad, location=(x + s * (0.12 + off), y, R_RUEDA))
        d = bpy.context.active_object
        d.scale = (esc_x, 1, 1)
        d.data.materials.append(mat)
        for p in d.data.polygons:
            p.use_smooth = True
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
