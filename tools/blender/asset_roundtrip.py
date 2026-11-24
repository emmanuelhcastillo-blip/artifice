"""Blender headless: inspect real GLB, save editable .blend and preserve rig/materials on re-export.
Usage: blender -b -P tools/blender/asset_roundtrip.py -- input.glb output_dir
No primitive replacement or mesh simplification is performed.
"""
import bpy, sys, os, json
from mathutils import Vector
src,out=sys.argv[sys.argv.index("--")+1:];os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(src))
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
rigs=[o for o in bpy.context.scene.objects if o.type=='ARMATURE']
report={'input':os.path.basename(src),'blender':bpy.app.version_string,'vertices':sum(len(o.data.vertices) for o in meshes),'bones':sum(len(o.data.bones) for o in rigs),'armatures':len(rigs),'materials':len(bpy.data.materials),'images':len(bpy.data.images),'actions':[a.name for a in bpy.data.actions]}
if not meshes or not rigs or not report['images'] or not report['actions']:raise RuntimeError('Missing required production attributes: '+str(report))
for o in meshes:
 if not o.data.uv_layers:raise RuntimeError('Missing UV on '+o.name)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(out,'character-source.blend')))
bpy.ops.export_scene.gltf(filepath=os.path.abspath(os.path.join(out,'character-roundtrip.glb')),export_format='GLB',export_animations=True,export_skins=True)
with open(os.path.join(out,'blender-report.json'),'w') as f:json.dump(report,f,indent=2)
print('BLENDER ROUNDTRIP',json.dumps(report))
