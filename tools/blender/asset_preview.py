"""Render actual imported model in Blender; no procedural stand-in for the asset."""
import bpy, sys, os, math
from mathutils import Vector
out=os.path.abspath(sys.argv[sys.argv.index("--")+1])
scene=bpy.context.scene
meshes=[o for o in scene.objects if o.type=='MESH']
if not meshes:raise RuntimeError('No imported meshes')
pts=[o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
lo=Vector(tuple(min(v[i] for v in pts) for i in range(3)))
hi=Vector(tuple(max(v[i] for v in pts) for i in range(3)))
center=(lo+hi)*.5
d=max((hi-lo).length,.01)
def aim(obj,p):obj.rotation_euler=(p-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=center+Vector((.6,-2.2,.4))*d)
camera=bpy.context.object;aim(camera,center);camera.data.type='ORTHO';camera.data.ortho_scale=d*1.18;scene.camera=camera
for name,loc,power,size in [('Key',(-1,-2,2),1400,1.5),('Fill',(2,-1,.5),750,2),('Rim',(0,2,1.5),1200,1)]:
 bpy.ops.object.light_add(type='AREA',location=center+Vector(loc)*d)
 light=bpy.context.object;light.name=name;light.data.energy=power*d*d;light.data.shape='DISK';light.data.size=d*size;aim(light,center)
scene.world=bpy.data.worlds.new('Preview environment');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.13,.15,.18,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.5
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.render.resolution_x=720;scene.render.resolution_y=720;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=95
scene.render.filepath=out
bpy.ops.render.render(write_still=True)
if not os.path.isfile(out):raise RuntimeError('Preview render missing')
print('BLENDER PREVIEW',out)
