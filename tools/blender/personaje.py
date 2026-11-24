"""Personaje estilizado con esqueleto y 7 animaciones (reposo, caminar, correr, apuntar, recargar, conducir, morir).
Cuerpo: grafo de huesos + modificador Skin + subdivisión (modelado propio, sin assets externos).
Uso: python personaje.py [--previa] [--variante civil|policia|bombero|doctor|...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *
from mathutils import Quaternion, Matrix

VARIANTES = {  # camisa, pantalón, zapatos, pelo, piel
    'civil':      ((.25, .45, .7), (.18, .2, .3), (.1, .08, .07), (.12, .07, .04), (.85, .62, .48)),
    'policia':    ((.1, .16, .35), (.08, .1, .2), (.05, .05, .05), (.06, .05, .04), (.62, .44, .32)),
    'bombero':    ((.75, .55, .1), (.7, .5, .1), (.1, .1, .1), (.2, .12, .06), (.9, .7, .56)),
    'doctor':     ((.9, .92, .95), (.3, .55, .55), (.85, .85, .85), (.3, .2, .1), (.55, .38, .26)),
    'cientifico': ((.92, .92, .92), (.2, .2, .25), (.15, .1, .08), (.75, .75, .75), (.88, .7, .58)),
    'rockero':    ((.08, .08, .08), (.15, .15, .2), (.1, .1, .1), (.05, .04, .04), (.8, .6, .45)),
}

# Puntos del esqueleto (metros; Z arriba; el personaje mira hacia -Y)
J = {'pelvis': (0, 0, .95), 'columna': (0, 0, 1.14), 'pecho': (0, 0, 1.36), 'cuello': (0, 0, 1.53), 'cabeza': (0, 0, 1.66), 'coronilla': (0, 0, 1.86)}
for s, sx in (('L', 1), ('R', -1)):
    J.update({'hombro.' + s: (.2 * sx, 0, 1.45), 'codo.' + s: (.34 * sx, .02, 1.18), 'muneca.' + s: (.44 * sx, -.02, .95), 'dedos.' + s: (.47 * sx, -.03, .86),
              'cadera.' + s: (.1 * sx, 0, .92), 'rodilla.' + s: (.11 * sx, -.03, .5), 'tobillo.' + s: (.11 * sx, 0, .09), 'punta.' + s: (.11 * sx, -.15, .03)})
ARISTAS = [('pelvis', 'columna'), ('columna', 'pecho'), ('pecho', 'cuello'), ('cuello', 'cabeza'), ('cabeza', 'coronilla')]
for s in 'LR':
    ARISTAS += [('pecho', 'hombro.' + s), ('hombro.' + s, 'codo.' + s), ('codo.' + s, 'muneca.' + s), ('muneca.' + s, 'dedos.' + s),
                ('pelvis', 'cadera.' + s), ('cadera.' + s, 'rodilla.' + s), ('rodilla.' + s, 'tobillo.' + s), ('tobillo.' + s, 'punta.' + s)]
RADIOS = {'pelvis': (.15, .1), 'columna': (.13, .09), 'pecho': (.17, .11), 'cuello': (.05, .05), 'cabeza': (.12, .13), 'coronilla': (.1, .1)}
for s in 'LR':
    RADIOS.update({'hombro.' + s: (.06, .06), 'codo.' + s: (.045, .045), 'muneca.' + s: (.035, .03), 'dedos.' + s: (.04, .02),
                   'cadera.' + s: (.085, .085), 'rodilla.' + s: (.06, .06), 'tobillo.' + s: (.045, .05), 'punta.' + s: (.045, .035)})

HUESOS = [('raiz', 'pelvis', 'columna', None), ('columna', 'columna', 'pecho', 'raiz'), ('pecho', 'pecho', 'cuello', 'columna'),
          ('cuello', 'cuello', 'cabeza', 'pecho'), ('cabeza', 'cabeza', 'coronilla', 'cuello')]
for s in 'LR':
    HUESOS += [('brazo.' + s, 'hombro.' + s, 'codo.' + s, 'pecho'), ('antebrazo.' + s, 'codo.' + s, 'muneca.' + s, 'brazo.' + s), ('mano.' + s, 'muneca.' + s, 'dedos.' + s, 'antebrazo.' + s),
               ('muslo.' + s, 'cadera.' + s, 'rodilla.' + s, 'raiz'), ('pierna.' + s, 'rodilla.' + s, 'tobillo.' + s, 'muslo.' + s), ('pie.' + s, 'tobillo.' + s, 'punta.' + s, 'pierna.' + s)]


def cuerpo(var):
    camisa, pantalon, zapatos, pelo, piel = VARIANTES[var]
    nombres = list(J)
    me = bpy.data.meshes.new('cuerpo')
    me.from_pydata([J[n] for n in nombres], [(nombres.index(a), nombres.index(b)) for a, b in ARISTAS], [])
    ob = bpy.data.objects.new('cuerpo', me); bpy.context.scene.collection.objects.link(ob)
    sk = ob.modifiers.new('piel', 'SKIN'); sk.use_smooth_shade = True
    for i, n in enumerate(nombres):
        sv = ob.data.skin_vertices[0].data[i]; sv.radius = RADIOS[n]
        if n == 'pelvis': sv.use_root = True
    sub = ob.modifiers.new('sub', 'SUBSURF'); sub.levels = 2
    aplicar_mods(ob)
    mats = [material('piel_' + var, piel, .55), material('camisa_' + var, camisa, .8), material('pantalon_' + var, pantalon, .85),
            material('zapatos_' + var, zapatos, .5), material('pelo_' + var, pelo, .7)]
    for m in mats: ob.data.materials.append(m)
    for p in ob.data.polygons:
        x, y, z = p.center; ax = abs(x)
        if z > 1.76 or (z > 1.62 and y > .02): idx = 4           # pelo (arriba y nuca)
        elif z > 1.5: idx = 0                                     # cara y cuello
        elif ax > .4 and z < 1.02: idx = 0                        # manos
        elif z > .97 and not (ax > .14 and z < 1.0): idx = 1      # camisa y mangas
        elif z < .13: idx = 3                                     # zapatos
        else: idx = 2                                             # pantalón
        p.material_index = idx; p.use_smooth = True
    # ojos (pequeños discos oscuros en la cara)
    ojos = []
    for sx in (1, -1):
        o = torno('ojo', [(0, 0), (.018, 0), (.018, .006), (0, .008)], material('ojo', (.03, .03, .04), .2), 12, 'Y')
        o.location = (.045 * sx, -.118, 1.7); ojos.append(o)
    for o in ojos:
        activo(o); bpy.ops.object.transform_apply(location=True)
    return unir([ob] + ojos, 'personaje_' + var)


def esqueleto():
    arm = bpy.data.armatures.new('esqueleto'); ao = bpy.data.objects.new('esqueleto', arm); bpy.context.scene.collection.objects.link(ao)
    activo(ao); bpy.ops.object.mode_set(mode='EDIT')
    for n, a, b, padre in HUESOS:
        eb = arm.edit_bones.new(n); eb.head = J[a]; eb.tail = J[b]
        if padre: eb.parent = arm.edit_bones[padre]; eb.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    return ao


def rot_mundo(pb, eje, grados):
    """Rotación expresada en ejes del mundo (X: lateral, Y: adelante/atrás, Z: vertical), convertida al espacio del hueso."""
    M = pb.bone.matrix_local.to_3x3().to_quaternion()
    q = Quaternion(eje, math.radians(grados))
    return M.inverted() @ q @ M


def pose(ao, frame, rots, raiz_z=0, raiz_rot=None):
    for pb in ao.pose.bones:
        pb.rotation_mode = 'QUATERNION'
        q = Quaternion()
        for eje, g in rots.get(pb.name, []):
            q = rot_mundo(pb, eje, g) @ q
        if pb.name == 'raiz' and raiz_rot:
            q = rot_mundo(pb, raiz_rot[0], raiz_rot[1]) @ q
        pb.rotation_quaternion = q
        pb.keyframe_insert('rotation_quaternion', frame=frame)
        if pb.name == 'raiz':
            pb.location = (0, raiz_z, 0); pb.keyframe_insert('location', frame=frame)


X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)


def ciclo_paso(amp_pierna, amp_brazo, codo, inclin, n):
    fr = []
    for k, f in enumerate((0, .25, .5, .75, 1)):
        s = math.sin(f * math.tau); c = max(0, math.sin(f * math.tau + 1.6))
        r = {'muslo.L': [(X, -amp_pierna * s)], 'muslo.R': [(X, amp_pierna * s)],
             'pierna.L': [(X, amp_pierna * .9 * max(0, -math.sin(f * math.tau - .6)))], 'pierna.R': [(X, amp_pierna * .9 * max(0, math.sin(f * math.tau - .6)))],
             'brazo.L': [(X, amp_brazo * s)], 'brazo.R': [(X, -amp_brazo * s)],
             'antebrazo.L': [(X, -codo)], 'antebrazo.R': [(X, -codo)], 'columna': [(X, -inclin), (Z, 4 * s)]}
        fr.append((round(f * n), r))
    return fr


def accion(ao, nombre, frames, raiz=None):
    act = bpy.data.actions.new(nombre)
    ao.animation_data_create(); ao.animation_data.action = act
    for i, (f, r) in enumerate(frames):
        rz, rr = (raiz[i] if raiz else (0, None))
        pose(ao, f + 1, r, rz, rr)
    tr = ao.animation_data.nla_tracks.new(); tr.name = nombre
    tr.strips.new(nombre, 1, act); ao.animation_data.action = None
    return act


def animaciones(ao):
    accion(ao, 'reposo', [(0, {'pecho': [(X, 0)]}), (30, {'pecho': [(X, -3)], 'brazo.L': [(Y, 3)], 'brazo.R': [(Y, -3)]}), (60, {'pecho': [(X, 0)]})])
    accion(ao, 'caminar', ciclo_paso(28, 22, 12, 3, 32))
    accion(ao, 'correr', ciclo_paso(50, 45, 75, 12, 20))
    apunta = {'brazo.R': [(X, -75), (Z, -25)], 'antebrazo.R': [(X, -10)], 'brazo.L': [(X, -70), (Z, 30)], 'antebrazo.L': [(X, -35)], 'cabeza': [(X, 5)]}
    accion(ao, 'apuntar', [(0, apunta), (20, apunta)])
    baja = dict(apunta); baja = {**apunta, 'brazo.L': [(X, -20), (Z, 15)], 'antebrazo.L': [(X, -80)]}
    accion(ao, 'recargar', [(0, apunta), (12, baja), (24, baja), (36, apunta)])
    sienta = {'muslo.L': [(X, -85)], 'muslo.R': [(X, -85)], 'pierna.L': [(X, 85)], 'pierna.R': [(X, 85)], 'brazo.L': [(X, -55)], 'brazo.R': [(X, -55)], 'antebrazo.L': [(X, -25)], 'antebrazo.R': [(X, -25)]}
    accion(ao, 'conducir', [(0, sienta), (30, {**sienta, 'brazo.L': [(X, -60)], 'brazo.R': [(X, -50)]}), (60, sienta)], raiz=[(-.38, None)] * 3)
    accion(ao, 'morir', [(0, {}), (12, {'columna': [(X, 20)], 'brazo.L': [(Y, 40)], 'brazo.R': [(Y, -40)], 'pierna.L': [(X, 30)]}),
                         (30, {'columna': [(X, 10)], 'brazo.L': [(Y, 80)], 'brazo.R': [(Y, -80)], 'cabeza': [(X, 20)]})],
           raiz=[(0, None), (-.3, (X, 40)), (-.82, (X, 88))])


def fijar_ojos(cu):
    """Los ojos son piezas sueltas: el pesado automático no los alcanza, se atan al hueso de la cabeza."""
    io = [i for i, m in enumerate(cu.data.materials) if m.name.startswith('ojo')]
    vs = set()
    for p in cu.data.polygons:
        if p.material_index in io: vs.update(p.vertices)
    grupos = {g.index: g for g in cu.vertex_groups}
    for g in cu.vertex_groups: g.remove(list(vs))
    cab = cu.vertex_groups.get('cabeza') or cu.vertex_groups.new(name='cabeza')
    cab.add(list(vs), 1., 'REPLACE')


def main():
    var = sys.argv[sys.argv.index('--variante') + 1] if '--variante' in sys.argv else 'civil'
    vs = list(VARIANTES) if var == 'todas' else [var]
    for v in vs:
        limpiar()
        cu = cuerpo(v); ao = esqueleto()
        activo(cu); ao.select_set(True); bpy.context.view_layer.objects.active = ao
        bpy.ops.object.parent_set(type='ARMATURE_AUTO')
        fijar_ojos(cu)
        uv_auto(cu)
        animaciones(ao)
        exportar('personaje_' + v, [cu, ao], animaciones=True)
        if '--previa' in sys.argv:
            # muestra el personaje en la pose de "correr" (fotograma 6)
            tr = ao.animation_data.nla_tracks
            ao.animation_data.action = bpy.data.actions['correr']
            for t in tr: t.mute = True
            bpy.context.scene.frame_set(6)
            previa('personaje_' + v, objetivo=(0, 0, 1.), dist=3., alto=.5, muestras=20)


if __name__ == '__main__':
    main()
