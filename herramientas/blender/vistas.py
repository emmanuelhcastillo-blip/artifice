# Renderiza un .glb de frente, de lado y a tres cuartos para compararlo con su foto.
#   /root/bvenv/bin/python vistas.py <modelo.glb> <carpeta_salida>
import math
import sys

import bpy
from mathutils import Vector

glb, out = sys.argv[1], sys.argv[2]
K = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0   # lejanía de la cámara (2 para la guagua)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
esc = bpy.context.scene
esc.render.engine = "CYCLES"
esc.cycles.samples = 24
esc.cycles.device = "CPU"
esc.render.resolution_x, esc.render.resolution_y = 960, 640
esc.view_settings.view_transform = "Standard"
mundo = bpy.data.worlds.new("w")
esc.world = mundo
mundo.use_nodes = True
mundo.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.82, 0.9, 1)
mundo.node_tree.nodes["Background"].inputs[1].default_value = 0.8
bpy.ops.mesh.primitive_plane_add(size=40)
suelo = bpy.context.active_object
m = bpy.data.materials.new("suelo")
m.use_nodes = True
m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.35, 0.35, 0.36, 1)
suelo.data.materials.append(m)
sol = bpy.data.lights.new("sol", "SUN")
sol.energy = 4
so = bpy.data.objects.new("sol", sol)
esc.collection.objects.link(so)
so.rotation_euler = (math.radians(45), math.radians(10), math.radians(-35))
cam = bpy.data.cameras.new("cam")
cam.lens = 50
co = bpy.data.objects.new("cam", cam)
esc.collection.objects.link(co)
esc.camera = co
# glTF importado: Y arriba pasa otra vez a Z; el frente del carro mira a +Y
for nombre, pos in (("frente", (0, 9, 1.0)), ("lado", (9.5, 0, 1.0)), ("tres_cuartos", (6.5, 7.0, 2.0))):
    pos = (pos[0] * K, pos[1] * K, pos[2] * (1 + (K - 1) * 0.6))
    co.location = pos
    d = Vector((0, 0, 0.75 * (1 + (K - 1) * 0.9))) - Vector(pos)
    co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    esc.render.filepath = f"{out}/{nombre}.png"
    bpy.ops.render.render(write_still=True)
print("LISTO")
# primer plano de la rueda delantera
co.location = (4.2, 1.62, 0.4)
d = Vector((0.9, 1.62, 0.36)) - Vector(co.location)
co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
esc.render.filepath = f"{out}/rueda.png"
bpy.ops.render.render(write_still=True)
