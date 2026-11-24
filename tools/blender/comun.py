"""Utilidades comunes de la fábrica de arte de ARTÍFICE (Blender headless).
Todo el modelado es propio y procedural: no se descarga nada con derechos."""
import bpy, bmesh, math, os, subprocess, shutil, sys
from mathutils import Vector

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SALIDA = os.environ.get('ART_SALIDA', os.path.join(RAIZ, 'arte', 'modelos'))
PREVIAS = os.environ.get('ART_PREVIAS', os.path.join(RAIZ, 'docs', 'capturas', 'blender'))


def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(nombre, color, rugosidad=.6, metal=0., emision=None):
    m = bpy.data.materials.get(nombre)
    if m:
        return m
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rugosidad
    b.inputs['Metallic'].default_value = metal
    if emision:
        b.inputs['Emission Color'].default_value = (*emision, 1)
        b.inputs['Emission Strength'].default_value = 2.
    return m


def malla_desde(bm, nombre, mats=()):
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(ob)
    for m in mats:
        ob.data.materials.append(m)
    return ob


def activo(ob):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)


def aplicar_mods(ob):
    activo(ob)
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


def perfil_extruido(nombre, puntos, grosor, mat, bisel=.01, eje='Y', segmentos=2):
    """Extruye un contorno 2D (x,z) a lo largo de Y y lo bisela: así se modelan armas y carrocerías."""
    bm = bmesh.new()
    vs = [bm.verts.new((x, -grosor / 2, z)) for x, z in puntos]
    cara = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[cara])
    nv = [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=nv, vec=(0, grosor, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = malla_desde(bm, nombre, [mat])
    if bisel > 0:
        md = ob.modifiers.new('bisel', 'BEVEL')
        md.width = bisel
        md.segments = segmentos
        md.limit_method = 'ANGLE'
        md.angle_limit = math.radians(35)
        aplicar_mods(ob)
    return ob


def torno(nombre, perfil, mat, pasos=24, eje='Z'):
    """Superficie de revolución desde un perfil (r, h): ruedas, cañones, farolas, papeleras."""
    bm = bmesh.new()
    anillos = []
    for i in range(pasos):
        a = i / pasos * math.tau
        fila = []
        for r, h in perfil:
            if eje == 'Z':
                p = (math.cos(a) * r, math.sin(a) * r, h)
            elif eje == 'Y':
                p = (math.cos(a) * r, h, math.sin(a) * r)
            else:
                p = (h, math.cos(a) * r, math.sin(a) * r)
            fila.append(bm.verts.new(p))
        anillos.append(fila)
    for i in range(pasos):
        A, B = anillos[i], anillos[(i + 1) % pasos]
        for k in range(len(perfil) - 1):
            try:
                bm.faces.new((A[k], B[k], B[k + 1], A[k + 1]))
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = malla_desde(bm, nombre, [mat])
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def caja_redondeada(nombre, tam, pos, mat, bisel=.02):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * tam[0], v.co.y * tam[1], v.co.z * tam[2])) + Vector(pos)
    ob = malla_desde(bm, nombre, [mat])
    if bisel:
        md = ob.modifiers.new('bisel', 'BEVEL'); md.width = bisel; md.segments = 2
        aplicar_mods(ob)
    return ob


def unir(objs, nombre):
    activo(objs[0])
    for o in objs[1:]:
        o.select_set(True)
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = nombre
    return ob


def uv_auto(ob):
    activo(ob)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.02)
    bpy.ops.object.mode_set(mode='OBJECT')


def lods(ob, ratios=(1, .45, .15)):
    """Crea copias decimadas para distancia media y lejana."""
    out = []
    for i, r in enumerate(ratios):
        if i == 0:
            out.append(ob); continue
        c = ob.copy(); c.data = ob.data.copy(); c.name = ob.name + '_lod%d' % i
        bpy.context.scene.collection.objects.link(c)
        md = c.modifiers.new('dec', 'DECIMATE'); md.ratio = r
        out.append(c)
    return out


def exportar(nombre, objetos, animaciones=False):
    """Exporta GLB (texturas WebP) y lo comprime con gltfpack (EXT_meshopt_compression) si está disponible."""
    os.makedirs(SALIDA, exist_ok=True)
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in objetos:
        o.select_set(True)
    crudo = os.path.join(SALIDA, nombre + '.crudo.glb')
    final = os.path.join(SALIDA, nombre + '.glb')
    bpy.ops.export_scene.gltf(filepath=crudo, use_selection=True, export_apply=True, export_image_format='WEBP',
                              export_animations=animaciones, export_yup=True)
    gp = shutil.which('gltfpack') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'node_modules', '.bin', 'gltfpack')
    if os.path.exists(gp):
        args = [gp, '-i', crudo, '-o', final, '-cc', '-noq']
        if animaciones:
            args += ['-af', '30']
        r = subprocess.run(args, capture_output=True, text=True)
        if r.returncode == 0:
            os.remove(crudo)
        else:
            print('gltfpack falló, se deja sin comprimir:', r.stderr[:300]); os.replace(crudo, final)
    else:
        os.replace(crudo, final)
    print('EXPORTADO', final, os.path.getsize(final), 'bytes')
    return final


def previa(nombre, objetivo=(0, 0, .8), dist=4., alto=1.6, res=(640, 400), muestras=24):
    """Render de comprobación con Cycles en CPU (evidencia visual del modelo)."""
    os.makedirs(PREVIAS, exist_ok=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = muestras; sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = res
    w = bpy.data.worlds.new('cielo'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .65, .8, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), math.radians(10), math.radians(35)))
    bpy.context.object.data.energy = 3.5
    suelo = bpy.data.meshes.new('suelo'); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=40); bm.to_mesh(suelo); bm.free()
    so = bpy.data.objects.new('suelo', suelo); sc.collection.objects.link(so); so.data.materials.append(material('suelo', (.35, .36, .34), .9))
    t = Vector(objetivo)
    cam_pos = t + Vector((dist * .8, -dist, alto))
    bpy.ops.object.camera_add(location=cam_pos)
    c = bpy.context.object
    c.rotation_euler = (t - cam_pos).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = c
    sc.render.filepath = os.path.join(PREVIAS, nombre + '.png')
    bpy.ops.render.render(write_still=True)
    print('PREVIA', sc.render.filepath)
