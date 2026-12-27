"""Cuerpos de la gente de ARTÍFICE desde MakeHuman (malla base y targets CC0, vía MPFB2).

Cada cuerpo (hombre, mujer, viejo, vieja, gordo, gorda, niño, niña) sale con proporciones
propias de MakeHuman, se pone en la pose T del maniquí de la Universal Animation Library
(Quaternius, CC0) y se pesa a un esqueleto con los mismos huesos DEF-* y la misma orientación
de cada hueso, así las animaciones de la UAL le sirven sin retargeting.

Uso: /root/bvenv/bin/python humanos.py <persona.gltf UAL> <carpeta de salida> [nombre ...]
"""
import sys, math
import bpy, bmesh, addon_utils
from mathutils import Vector, Matrix

UAL, SALIDA = sys.argv[1], sys.argv[2]
SOLO = sys.argv[3:]

CUERPOS = {
    "hombre":  dict(gender=1.0, age=0.5, muscle=0.45, weight=0.5, height=0.5, race=(0.25, 0.45, 0.30)),
    "hombre2": dict(gender=1.0, age=0.55, muscle=0.5, weight=0.42, height=0.6, race=(0.1, 0.3, 0.6)),
    "mujer":   dict(gender=0.0, age=0.5, muscle=0.4, weight=0.5, height=0.45, cupsize=0.55, race=(0.25, 0.45, 0.30)),
    "mujer2":  dict(gender=0.0, age=0.45, muscle=0.4, weight=0.6, height=0.5, cupsize=0.6, race=(0.1, 0.3, 0.6)),
    "vieja":   dict(gender=0.0, age=0.9, muscle=0.3, weight=0.62, height=0.38, race=(0.2, 0.5, 0.3)),
    "gordo":   dict(gender=1.0, age=0.65, muscle=0.3, weight=1.0, height=0.45, race=(0.15, 0.6, 0.25), barriga=0.075),
    "gorda":   dict(gender=0.0, age=0.6, muscle=0.3, weight=0.95, height=0.4, cupsize=0.7, race=(0.15, 0.45, 0.4), barriga=0.045),
    "viejo":   dict(gender=1.0, age=0.9, muscle=0.3, weight=0.45, height=0.42, race=(0.2, 0.6, 0.2), barriga=0.02),
    "nino":    dict(gender=1.0, age=0.19, muscle=0.5, weight=0.5, height=0.5, race=(0.2, 0.5, 0.3)),
    "nino2":   dict(gender=1.0, age=0.22, muscle=0.5, weight=0.55, height=0.6, race=(0.05, 0.2, 0.75)),
    "nina2":   dict(gender=0.0, age=0.2, muscle=0.5, weight=0.45, height=0.55, race=(0.05, 0.35, 0.6)),
    "hombre3": dict(gender=1.0, age=0.42, muscle=0.6, weight=0.62, height=0.38, race=(0.05, 0.15, 0.8)),
    "mujer3":  dict(gender=0.0, age=0.4, muscle=0.45, weight=0.55, height=0.55, cupsize=0.5, race=(0.05, 0.15, 0.8)),
    "viejo2":  dict(gender=1.0, age=0.85, muscle=0.35, weight=0.6, height=0.5, race=(0.05, 0.3, 0.65), barriga=0.03),
    "vieja2":  dict(gender=0.0, age=0.86, muscle=0.3, weight=0.48, height=0.42, race=(0.1, 0.65, 0.25)),
    "nina":    dict(gender=0.0, age=0.19, muscle=0.5, weight=0.5, height=0.5, race=(0.2, 0.5, 0.3)),
}

MAPA = {"Root": "root", "pelvis": "DEF-hips", "spine_01": "DEF-spine.001", "spine_02": "DEF-spine.002",
        "spine_03": "DEF-spine.003", "neck_01": "DEF-neck", "head": "DEF-head"}
for lado, L in (("l", "L"), ("r", "R")):
    MAPA.update({f"clavicle_{lado}": f"DEF-shoulder.{L}", f"upperarm_{lado}": f"DEF-upper_arm.{L}",
                 f"lowerarm_{lado}": f"DEF-forearm.{L}", f"hand_{lado}": f"DEF-hand.{L}",
                 f"thigh_{lado}": f"DEF-thigh.{L}", f"calf_{lado}": f"DEF-shin.{L}",
                 f"foot_{lado}": f"DEF-foot.{L}", f"ball_{lado}": f"DEF-toe.{L}"})
    for dedo in ("index", "middle", "ring", "pinky"):
        for k in (1, 2, 3):
            MAPA[f"{dedo}_0{k}_{lado}"] = f"DEF-f_{dedo}.0{k}.{L}"
    for k in (1, 2, 3):
        MAPA[f"thumb_0{k}_{lado}"] = f"DEF-thumb.0{k}.{L}"

# parte de la ropa por hueso dominante (la lee persona.gdshader)
def parte(hueso):
    if hueso in ("DEF-head", "DEF-neck"):
        return 0
    if hueso.startswith("DEF-hand") or "f_" in hueso or "thumb" in hueso:
        return 7
    if hueso.startswith("DEF-forearm"):
        return 6
    if hueso.startswith(("DEF-spine", "DEF-shoulder", "DEF-upper_arm")):
        return 1
    if hueso.startswith(("DEF-hips", "DEF-thigh")) or hueso == "root":
        return 2
    if hueso.startswith("DEF-shin"):
        return 3
    return 4


def gl(v):   # Blender (z arriba, -y delante) -> glTF (y arriba, z delante)
    return Vector((v.x, v.z, -v.y))


def ual():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=UAL)
    arm = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
    malla = [o for o in arm.children if o.type == "MESH"][0]
    huesos = {}
    for b in arm.data.bones:
        huesos[b.name] = (arm.matrix_world @ b.head_local, arm.matrix_world @ b.tail_local)
    # cabeza del maniquí: caja de los vértices que mueve sobre todo DEF-head
    gi = malla.vertex_groups["DEF-head"].index
    pts = [malla.matrix_world @ v.co for v in malla.data.vertices
           if max(v.groups, key=lambda g: g.weight, default=None) is not None
           and max(v.groups, key=lambda g: g.weight).group == gi]
    caja = [Vector((min(p[i] for p in pts) for i in range(3))), Vector((max(p[i] for p in pts) for i in range(3)))]
    return huesos, caja


HUESOS_UAL, CABEZA_UAL = ual()
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable("bl_ext.user_default.mpfb", default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService


CARPETA_T = "/home/claude/looplj/mpfb2/src/mpfb/data/targets"
PARES = [("nose", "nose-scale-horiz"), ("nose", "nose-scale-vert"), ("nose", "nose-hump"), ("nose", "nose-point-width"),
         ("nose", "nose-flaring"), ("chin", "chin-width"), ("chin", "chin-prominent"), ("chin", "chin-height"),
         ("mouth", "mouth-scale-horiz"), ("mouth", "mouth-lowerlip-volume"), ("mouth", "mouth-upperlip-volume"),
         ("head", "head-scale-horiz"), ("head", "head-fat"), ("cheek", "l-cheek-bones"), ("cheek", "r-cheek-bones")]
OJOS = ["eye-scale", "eye-trans", "eye-height2"]
FORMAS = ["head-oval", "head-round", "head-square", "head-rectangular", "head-diamond", "head-triangular"]


def _cara(cuerpo, nombre):
    """Cada cuerpo con su cara: nariz, mentón, boca, pómulos, ojos y forma de la cabeza al azar
    (semilla del nombre), y la comisura un poco hacia arriba para que no salgan todos serios."""
    import random, os
    rnd = random.Random(sum(map(ord, nombre)) * 7919)
    def carga(carpeta, archivo, w):
        ruta = os.path.join(CARPETA_T, carpeta, archivo + ".target.gz")
        if os.path.exists(ruta) and abs(w) > 0.02:
            TargetService.load_target(cuerpo, ruta, weight=w)
    for carpeta, base in PARES:
        v = rnd.uniform(-1.0, 1.0)
        lados = ("decr", "incr") if os.path.exists(os.path.join(CARPETA_T, carpeta, base + "-incr.target.gz")) else ("in", "out")
        carga(carpeta, f"{base}-{lados[1] if v > 0 else lados[0]}", abs(v))
    for o in OJOS:
        v = rnd.uniform(-0.7, 0.7)
        par = {"eye-scale": ("decr", "incr"), "eye-trans": ("down", "up"), "eye-height2": ("decr", "incr")}[o]
        for lado in ("l", "r"):
            carga("eyes", f"{lado}-{o}-{par[1] if v > 0 else par[0]}", abs(v))
    carga("head", rnd.choice(FORMAS), rnd.uniform(0.3, 0.7))
    carga("mouth", "mouth-angles-up", rnd.uniform(0.2, 0.6))
    # cejas y frente: el ceño cambia de una persona a otra, no todos con la misma frente
    a = rnd.uniform(-0.3, 0.9)   # casi todos con la ceja relajada, pocos con el ceño
    carga("eyebrows", "eyebrows-angle-up" if a > 0 else "eyebrows-angle-down", abs(a))
    t = rnd.uniform(-0.7, 0.9)
    carga("eyebrows", "eyebrows-trans-up" if t > 0 else "eyebrows-trans-down", abs(t))
    f = rnd.uniform(-0.8, 0.8)
    carga("forehead", "forehead-scale-vert-incr" if f > 0 else "forehead-scale-vert-decr", abs(f))


def crear(nombre, p):
    global NOMBRE
    NOMBRE = nombre
    bpy.ops.wm.read_factory_settings(use_empty=True)
    m = TargetService.get_default_macro_info_dict()
    for k, v in p.items():
        if k in ("barriga",):
            continue
        if k == "race":
            m["race"] = {"asian": v[0], "caucasian": v[1], "african": v[2]}
        else:
            m[k] = v
    cuerpo = HumanService.create_human(macro_detail_dict=m)
    _cara(cuerpo, nombre)
    rig = HumanService.add_builtin_rig(cuerpo, "game_engine")
    # fijar los targets en la malla
    bpy.context.view_layer.objects.active = cuerpo
    cuerpo.select_set(True)
    if cuerpo.data.shape_keys:
        cuerpo.shape_key_add(name="final", from_mix=True)
        for sk in list(cuerpo.data.shape_keys.key_blocks):
            if sk.name != "final":
                cuerpo.shape_key_remove(sk)
        cuerpo.shape_key_remove(cuerpo.data.shape_keys.key_blocks["final"])
    # quitar ayudantes: solo queda el cuerpo
    for mod in list(cuerpo.modifiers):
        if mod.type == "MASK":
            cuerpo.modifiers.remove(mod)
    # puntos de la cara (ojos y boca) para dibujar los rasgos donde están los del cuerpo
    marcas = {}
    for gn in ("joint-l-eye", "joint-r-eye", "joint-mouth", "helper-l-eye"):
        g = cuerpo.vertex_groups[gn]
        pts = [cuerpo.matrix_world @ v.co for v in cuerpo.data.vertices if any(x.group == g.index for x in v.groups)]
        marcas[gn] = (sum(pts, Vector()) / len(pts), max(-p.y for p in pts))
    global MARCAS
    MARCAS = marcas
    gb = cuerpo.vertex_groups.get("body")
    ojos = [cuerpo.vertex_groups[n].index for n in ("helper-l-eye", "helper-r-eye")]
    bm = bmesh.new()
    bm.from_mesh(cuerpo.data)
    capa = bm.verts.layers.deform.verify()
    fuera = [v for v in bm.verts if gb.index not in v[capa] and not any(o in v[capa] for o in ojos)]
    bmesh.ops.delete(bm, geom=fuera, context="VERTS")
    bm.to_mesh(cuerpo.data)
    bm.free()
    # pose T: cada hueso apunta donde apunta su gemelo en el maniquí
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="POSE")
    orden = [b for b in rig.data.bones]
    orden.sort(key=lambda b: len(b.parent_recursive))
    for b in orden:
        dn = MAPA.get(b.name)
        if dn is None or dn not in HUESOS_UAL or dn == "root":
            continue
        # solo brazos, manos y piernas: el tronco queda como lo hizo MakeHuman
        if not any(k in dn for k in ("shoulder", "upper_arm", "forearm", "hand", "f_", "thumb", "thigh", "shin")):
            continue
        h0, t0 = HUESOS_UAL[dn]
        quiero = (t0 - h0).normalized()
        pb = rig.pose.bones[b.name]
        bpy.context.view_layer.update()
        cab = rig.matrix_world @ pb.head
        tengo = (rig.matrix_world @ pb.tail - cab).normalized()
        q = tengo.rotation_difference(quiero)
        pb.matrix = Matrix.Translation(pb.head) @ q.to_matrix().to_4x4() @ Matrix.Translation(-pb.head) @ pb.matrix
    bpy.context.view_layer.update()
    bpy.ops.object.mode_set(mode="OBJECT")
    # hornear la pose en la malla y tomar las cabezas/colas de los huesos posados
    bpy.context.view_layer.objects.active = cuerpo
    for mod in cuerpo.modifiers:
        if mod.type == "ARMATURE":
            bpy.ops.object.modifier_apply(modifier=mod.name)
    pose = {}
    for pb in rig.pose.bones:
        pose[pb.name] = (rig.matrix_world @ pb.head, rig.matrix_world @ pb.tail)
    # esqueleto del maniquí con las medidas de este cuerpo
    bpy.ops.import_scene.gltf(filepath=UAL)
    arm = [o for o in bpy.data.objects if o.type == "ARMATURE" and o != rig][0]
    for o in list(arm.children):
        bpy.data.objects.remove(o, do_unlink=True)
    for o in [o for o in bpy.data.objects if o.type == "MESH" and o != cuerpo]:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    inv = arm.matrix_world.inverted()
    eb = arm.data.edit_bones
    for mh, dn in MAPA.items():
        if dn == "root" or mh not in pose or dn not in eb:
            continue
        e = eb[dn]
        roll = e.roll
        d = (e.tail - e.head).normalized()
        h, t = pose[mh]
        largo = max((t - h).length, 0.01)
        e.use_connect = False
        e.head = inv @ h
        e.tail = e.head + d * largo
        e.roll = roll
    bpy.ops.object.mode_set(mode="OBJECT")
    # pesos: grupos de MakeHuman con nombres DEF-*; los ojos van enteros con la cabeza
    ojos_i = [cuerpo.vertex_groups[n].index for n in ("helper-l-eye", "helper-r-eye")]
    vo = [v.index for v in cuerpo.data.vertices if any(g.group in ojos_i for g in v.groups)]
    for g in list(cuerpo.vertex_groups):
        if g.name in MAPA and MAPA[g.name] != "root":
            g.name = MAPA[g.name]
            if vo:
                g.remove(vo)
    cuerpo.vertex_groups["DEF-head"].add(vo, 1.0, "REPLACE")
    for g in list(cuerpo.vertex_groups):
        if not g.name.startswith("DEF-"):
            cuerpo.vertex_groups.remove(g)
    bpy.data.objects.remove(rig, do_unlink=True)
    # reducir: un cuerpo para teléfono (unos 7000 triángulos)
    tris = sum(len(pl.vertices) - 2 for pl in cuerpo.data.polygons)
    import os
    gi = cuerpo.vertex_groups["DEF-head"].index
    antes_cab = sum(1 for v in cuerpo.data.vertices if any(g.group == gi and g.weight > 0.5 for g in v.groups))
    # la cabeza se reduce la mitad que el cuerpo: nariz y boca sin planos marcados
    r = min(1.0, 4600.0 / tris)
    bpy.context.view_layer.objects.active = cuerpo
    cuerpo.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for cabeza, ratio in ((False, r * 0.92), (True, min(1.0, r * 1.15))):
        bpy.ops.mesh.select_all(action="DESELECT")
        bpy.ops.object.mode_set(mode="OBJECT")
        for pl in cuerpo.data.polygons:
            en_cab = all(any(g.group == gi and g.weight > 0.5 for g in cuerpo.data.vertices[vi].groups) for vi in pl.vertices)
            pl.select = en_cab == cabeza
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.decimate(ratio=ratio)
    bpy.ops.object.mode_set(mode="OBJECT")
    despues_cab = sum(1 for v in cuerpo.data.vertices if any(g.group == gi and g.weight > 0.5 for g in v.groups))
    print("CABEZA_VERTS", antes_cab, "->", despues_cab, "total", len(cuerpo.data.vertices))
    # colores: parte de ropa y posición de reposo normalizada al maniquí (para la cara)
    if p.get("barriga"):
        _barriga(cuerpo, pose, p["barriga"])
    _piezas(cuerpo, pose, nombre)
    for pl in cuerpo.data.polygons:
        pl.use_smooth = True     # sin facetas: las caras no se parten en planos
    _pintar(cuerpo, pose)
    cuerpo.name = cuerpo.data.name = "Cuerpo"
    cuerpo.parent = arm
    cuerpo.matrix_parent_inverse = arm.matrix_world.inverted()
    am = cuerpo.modifiers.new("Armature", "ARMATURE")
    am.object = arm
    arm.name = "Rig"
    for o in bpy.context.selected_objects:
        o.select_set(False)
    arm.select_set(True)
    cuerpo.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f"{SALIDA}/{nombre}.glb", export_format="GLB", use_selection=True,
                              export_animations=False, export_skins=True, export_attributes=True,
                              export_vertex_color="ACTIVE", export_all_vertex_colors=True, export_yup=True)
    print("CUERPO", nombre, len(cuerpo.data.polygons), "caras", "pelvis", round(pose["pelvis"][0].z, 3))
    import json, os
    ruta = f"{SALIDA}/cuerpos.json"
    tabla = json.load(open(ruta)) if os.path.exists(ruta) else {}
    tabla[nombre] = {"cadera": round(pose["pelvis"][0].z, 3), "cabeza": CABEZA_MEDIDA}
    json.dump(tabla, open(ruta, "w"), indent=1, sort_keys=True)


def _barriga(cuerpo, pose, cuanto):
    """Barriga redonda: empuja hacia delante la piel del vientre, más en el ombligo."""
    me = cuerpo.data
    me.calc_normals_split() if hasattr(me, "calc_normals_split") else None
    centro = (pose["spine_01"][0] + pose["spine_02"][0]) * 0.5
    for v in me.vertices:
        d = v.co - centro
        delante = max(0.0, -d.y)            # -y es delante
        if delante <= 0.0:
            continue
        g = math.exp(-((d.z / 0.16) ** 2) - ((d.x / 0.2) ** 2))
        v.co += v.normal * cuanto * g * min(1.0, delante / 0.08)


def _piezas(cuerpo, pose, nombre):
    """Ropa y pelo como cáscaras aparte sobre el cuerpo (camisa, pantalón, zapatos, pelo).
    Cada cáscara es amplia y copia los pesos de la piel que cubre; el sombreador recorta por
    píxel el cuello, las mangas, el bajo, el largo del pantalón y la línea del pelo."""
    me = cuerpo.data
    nombres = {g.index: g.name for g in cuerpo.vertex_groups}
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.normal_update()
    capa = bm.verts.layers.deform.verify()
    pz = bm.verts.layers.int.get("pieza") or bm.verts.layers.int.new("pieza")
    cu = bm.verts.layers.int.get("cuello") or bm.verts.layers.int.new("cuello")   # antes de guardar vértices: crear capas los invalida
    def dom(v):
        d = v[capa]
        if not d:
            return "root"
        return nombres.get(max(d.items(), key=lambda kv: kv[1])[0], "root")
    cintura = pose["pelvis"][0].z
    ojo = MARCAS["joint-l-eye"][0]
    centro_cab = pose["head"][0]
    mujer = nombre in ("mujer", "mujer2", "vieja", "gorda", "nina")
    tipo = {}
    for v in bm.verts:
        h = dom(v)
        z = v.co.z
        t = []
        if h.startswith("DEF-spine") or h == "DEF-neck" or (h == "DEF-hips" and z > cintura - 0.14):
            # la camisa baja de sobra: el sombreador corta el bajo recto (a 0,93 m de reposo) y así
            # el borde de la malla, que es dentado, nunca se ve
            t.append(("camisa", 1, 0.015))
        elif h.startswith(("DEF-shoulder", "DEF-upper_arm")):
            t.append(("camisa", 1, 0.011))
        elif h.startswith("DEF-forearm"):
            t.append(("camisa", 1, 0.008))
        if h == "DEF-hips" or h.startswith("DEF-thigh"):
            t.append(("pantalon", 2, 0.010))
        elif h.startswith("DEF-shin"):
            t.append(("pantalon", 2, 0.008))
        elif h.startswith(("DEF-foot", "DEF-toe")):
            t.append(("zapato", 4, 0.009))
        if h == "DEF-head" and z > ojo.z - 0.06:
            t.append(("pelo", 5, 0.013 + 0.014 * max(0.0, min(1.0, (z - ojo.z) / 0.1))))
        elif h == "DEF-neck" and v.co.y > centro_cab.y:
            t.append(("pelo", 5, 0.012))
        if t:
            tipo[v] = {x[0]: x for x in t}
    for grupo in ("camisa", "pantalon", "zapato", "pelo"):
        caras = [f for f in bm.faces if all(grupo in tipo.get(v, {}) for v in f.verts)]
        if not caras:
            continue
        r = bmesh.ops.duplicate(bm, geom=caras)
        nuevos = []
        for viejo, nuevo in r["vert_map"].items():
            if not isinstance(viejo, bmesh.types.BMVert) or viejo not in tipo or grupo not in tipo[viejo]:
                continue
            t = tipo[viejo][grupo]
            off = t[2]
            if grupo == "pelo":
                # mechones: bultos con ruido, más volumen arriba
                from mathutils import noise
                # mechones gruesos que bajan desde la coronilla: el borde de la silueta se ondula
                # mechón a mechón y arriba hay más volumen, para que no parezca un casco
                d = viejo.co - centro_cab
                ang = math.atan2(d.x, -d.y)
                # pocos volúmenes grandes (cinco o seis alrededor de la cabeza), no rayas: la
                # silueta se ondula en lóbulos anchos y arriba el pelo abulta
                mech = 0.5 + 0.5 * math.sin(ang * 3.0 + 0.7 + noise.noise(viejo.co * 4.0) * 0.8)
                arriba = max(0.0, min(1.0, (viejo.co.z - ojo.z - 0.04) / 0.08))
                off = off * (0.85 + 0.35 * mech) + 0.012 * arriba * (0.75 + 0.5 * mech)
            nuevo.co = viejo.co + viejo.normal * off
            nuevo[pz] = t[1]
            nuevos.append(nuevo)
        if grupo == "camisa":
            # tela, no piel: se alisa el pecho y la barriga de la camisa para que no copie cada
            # bulto del cuerpo (en las mujeres salía el pecho deformado) y luego se separa otra vez
            cuello_z = pose["neck_01"][0].z
            alisar = [v for v in nuevos if cintura - 0.1 < v.co.z < cuello_z - 0.09]
            for _ in range(3):
                bmesh.ops.smooth_vert(bm, verts=alisar, factor=0.45, use_axis_x=True, use_axis_y=True, use_axis_z=False)
            bm.normal_update()
            for v in alisar:
                v.co += v.normal * 0.003
            borde = _escote(bm, nuevos, pose)
            _tira_cuello(bm, borde, pose, pz, cu)
        # la piel de debajo se mete un poco hacia dentro para no asomar en picos por la ropa
        if grupo in ("camisa", "pantalon"):
            linea = _linea_escote(pose)
            for viejo in list(r["vert_map"].keys()):
                if isinstance(viejo, bmesh.types.BMVert) and viejo.is_valid and viejo in tipo and grupo in tipo[viejo]:
                    if grupo == "camisa" and viejo.co.z > linea(viejo.co) + 0.004:
                        continue   # lo que queda al aire por encima del escote no se toca
                    viejo.co -= viejo.normal * 0.009
    bm.to_mesh(me)
    bm.free()


def _linea_escote(pose):
    n = pose["neck_01"][0]
    k = max(0.6, min(1.15, n.z / 1.48))   # los niños tienen el cuello y el pecho más chicos
    def linea(co):
        d = co - n
        delante = max(0.0, min(1.0, -d.y / (0.07 * k)))
        v = max(0.0, 1.0 - abs(d.x) / (0.075 * k))
        hombro = max(0.0, min(1.0, (math.hypot(d.x, d.y) - 0.085 * k) / (0.05 * k)))
        return n.z - 0.006 * k - 0.06 * k * delante * v * v + 0.05 * k * hombro
    return linea


def _escote(bm, verts, pose):
    """Cuello de la camisa cortado en la malla: un borde liso alrededor del cuello, más bajo
    delante en forma de V, en vez de los dientes de los triángulos."""
    n = pose["neck_01"][0]
    linea = _linea_escote(pose)
    zona = set(v for v in verts if math.hypot(v.co.x - n.x, v.co.y - n.y) < 0.2 and v.co.z > n.z - 0.13)
    arriba = set(v for v in zona if v.co.z > linea(v.co))
    quitar = [f for f in bm.faces if f.verts and all(v in arriba for v in f.verts)]
    bmesh.ops.delete(bm, geom=quitar, context="FACES_ONLY")
    for v in arriba:
        if v.is_valid and v.link_faces:
            v.co.z = linea(v.co)
    sueltos = [v for v in arriba if v.is_valid and not v.link_faces]
    bmesh.ops.delete(bm, geom=sueltos, context="VERTS")
    return [v for v in arriba if v.is_valid and v.link_faces]


def _tira_cuello(bm, borde, pose, pz_capa, cu):
    """Cuello de la camisa como pieza con borde propio: una tira que sube 1,3 cm desde el corte
    y se abre un poco hacia fuera, con su propio color (atributo «cuello»). Tapa la escalera de
    triángulos donde se juntan piel y tela."""
    n = pose["neck_01"][0]
    k = max(0.6, min(1.15, n.z / 1.48))
    bset = set(borde)
    aristas = [e for e in bm.edges if e.is_boundary and e.verts[0] in bset and e.verts[1] in bset]
    if not aristas:
        return
    # el corte deja el borde en zigzag: se alisa a lo largo del borde y se vuelve a poner en la línea
    linea = _linea_escote(pose)
    vecinos = {v: [] for v in bset}
    for e in aristas:
        a, b = e.verts
        vecinos[a].append(b)
        vecinos[b].append(a)
    for _ in range(4):
        nuevo = {}
        for v, ns in vecinos.items():
            if len(ns) == 2:
                m = (ns[0].co + ns[1].co) * 0.5
                nuevo[v] = v.co.lerp(m, 0.6)
        for v, c in nuevo.items():
            v.co.x, v.co.y = c.x, c.y
            v.co.z = linea(v.co)
    r = bmesh.ops.extrude_edge_only(bm, edges=aristas)
    nuevos = [g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)]
    for v in nuevos:
        d = v.co - n
        fuera = Vector((d.x, d.y, 0.0))
        if fuera.length > 1e-4:
            fuera.normalize()
        v.co += Vector((0, 0, 0.013 * k)) + fuera * 0.004 * k
        v[cu] = 1
        v[pz_capa] = 1
    for v in borde:
        v[cu] = 1
        d = v.co - n
        fuera = Vector((d.x, d.y, 0.0))
        if fuera.length > 1e-4:
            fuera.normalize()
        v.co += fuera * 0.003 * k   # el borde de abajo también sale un poco: la tira tiene grosor


def _pintar(cuerpo, pose):
    me = cuerpo.data
    nombres = {g.index: g.name for g in cuerpo.vertex_groups}
    # landmarks en glTF (y arriba)
    def y(mh, i=0):
        return gl(pose[mh][i]).y
    ual_y = lambda dn: gl(HUESOS_UAL[dn][0]).y
    marcas_mh = [0.0, y("calf_l"), y("pelvis"), y("upperarm_l"), y("neck_01")]
    marcas_ual = [0.0, ual_y("DEF-shin.L"), ual_y("DEF-hips"), ual_y("DEF-upper_arm.L"), ual_y("DEF-neck")]
    def tramo(v):
        for k in range(len(marcas_mh) - 1):
            if v <= marcas_mh[k + 1] or k == len(marcas_mh) - 2:
                a, b = marcas_mh[k], marcas_mh[k + 1]
                f = (v - a) / max(b - a, 1e-4)
                return marcas_ual[k] + f * (marcas_ual[k + 1] - marcas_ual[k])
    bx = [0.0, abs(gl(pose["upperarm_l"][0]).x), abs(gl(pose["lowerarm_l"][0]).x), abs(gl(pose["hand_l"][0]).x), 2.0]
    ux = [0.0, abs(gl(HUESOS_UAL["DEF-upper_arm.L"][0]).x), abs(gl(HUESOS_UAL["DEF-forearm.L"][0]).x), abs(gl(HUESOS_UAL["DEF-hand.L"][0]).x)]
    ux.append(ux[3] + (2.0 - bx[3]) * (ux[3] - ux[2]) / max(bx[3] - bx[2], 1e-3))
    def tramo_x(v):
        a = abs(v)
        for k in range(4):
            if a <= bx[k + 1] or k == 3:
                f = (a - bx[k]) / max(bx[k + 1] - bx[k], 1e-4)
                return math.copysign(ux[k] + f * (ux[k + 1] - ux[k]), v)
    ancho = abs(gl(HUESOS_UAL["DEF-upper_arm.L"][0]).x) / max(abs(gl(pose["upperarm_l"][0]).x), 1e-3)
    # caja de la cabeza de este cuerpo
    dom = {}
    for v in me.vertices:
        g = max(v.groups, key=lambda g: g.weight, default=None)
        dom[v.index] = nombres.get(g.group, "root") if g else "root"
    cab = [gl(v.co) for v in me.vertices if dom[v.index] == "DEF-head"]
    c0 = Vector((min(p[i] for p in cab) for i in range(3)))
    c1 = Vector((max(p[i] for p in cab) for i in range(3)))
    u0 = gl(CABEZA_UAL[0]); u1 = gl(CABEZA_UAL[1])
    u_lo = Vector((min(u0[i], u1[i]) for i in range(3))); u_hi = Vector((max(u0[i], u1[i]) for i in range(3)))
    hb = gl(pose["head"][0])
    ub = gl(HUESOS_UAL["DEF-head"][0])
    global CABEZA_MEDIDA
    CABEZA_MEDIDA = [round((c1.y - hb.y) - (u_hi.y - ub.y), 3), round((c1.x - c0.x) / (u_hi.x - u_lo.x), 3),
                     round((c1.z - c0.z) / (u_hi.z - u_lo.z), 3), round(((c0.z + c1.z) - (u_lo.z + u_hi.z)) / 2 - (hb.z - ub.z), 3)]
    print("CABEZA", NOMBRE, "tope", round((c1.y - hb.y) - (u_hi.y - ub.y), 3), "ancho", round((c1.x - c0.x) / (u_hi.x - u_lo.x), 3),
          "fondo", round((c1.z - c0.z) / (u_hi.z - u_lo.z), 3), "centro_z", round(((c0.z + c1.z) - (u_lo.z + u_hi.z)) / 2 - (hb.z - ub.z), 3))
    # la cara: ojo a (0.031, 1.656) y boca a 1.586 como en el dibujo del shader
    ojo = gl(MARCAS["joint-l-eye"][0])
    boca = gl(MARCAS["joint-mouth"][0])
    frente = MARCAS["helper-l-eye"][1]
    sx = 0.031 / max(abs(ojo.x), 1e-3)
    sy = (1.656 - 1.586) / max(ojo.y - boca.y, 1e-3)
    ojo_z = u_hi.z - 0.012
    for ca in list(me.color_attributes):
        me.color_attributes.remove(ca)
    if True:
        me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    col = me.color_attributes[0]
    at = me.attributes.get("pieza")
    piezas = [d.value for d in at.data] if at else None
    atc = me.attributes.get("cuello")
    cuellos = [d.value for d in atc.data] if atc else None
    linea = _linea_escote(pose)
    nk = pose["neck_01"][0]
    if len(me.uv_layers) == 0:
        me.uv_layers.new(name="UV0")
    uv2 = me.uv_layers.new(name="UV2")
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            p = gl(me.vertices[vi].co)
            h = dom[vi]
            if h == "DEF-head":
                q = Vector((p.x * sx, 1.656 + (p.y - ojo.y) * sy, ojo_z + (p.z - frente) * sy))
            else:
                q = Vector((p.x * ancho if abs(p.x) < bx[1] else tramo_x(p.x), tramo(p.y), p.z * ancho))
            pz = piezas[vi] if piezas is not None else 0
            pa = parte(h)
            co = me.vertices[vi].co
            if pz == 0 and pa in (0, 1) and math.hypot(co.x - nk.x, co.y - nk.y) < 0.2 and co.z > nk.z - 0.13 and h != "DEF-head":
                pa = 1 if co.z < linea(co) - 0.05 else 0   # la parte va plana por triángulo: piel hasta bien debajo del escote, que tapa la camisa
            r = (pa + 0.5) / 8.0
            cb = 1.0 if (cuellos is not None and cuellos[vi]) else 0.0
            # g: x de reposo de -0,8 a 0,8 m; a: la pieza (0 piel, 1 camisa, 2 pantalón, 4 zapato, 5 pelo)
            col.data[li].color = (r, min(1, max(0, (q.x + 0.8) / 1.6)), cb, (pz + 0.5) / 8.0)
            uv2.data[li].uv = (q.y, 1.0 - q.z)   # el exportador da la vuelta a la v


for nombre, p in CUERPOS.items():
    if SOLO and nombre not in SOLO:
        continue
    crear(nombre, p)
