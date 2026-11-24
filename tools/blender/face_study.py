"""Build an editable head study from CC0 MPFB topology and authored shape targets.
No remeshing or primitive substitutions; retain OBJ vertex indices and per-loop UVs.
"""
import bpy, sys, pathlib, gzip, json, math
from mathutils import Vector
src,out=map(pathlib.Path,sys.argv[sys.argv.index("--")+1:])
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[];uv=[];faces=[];group='';groups={}
for line in (src/'base.obj').read_text().splitlines():
 p=line.split()
 if not p:continue
 if p[0]=='v':verts.append(tuple(map(float,p[1:4])))
 elif p[0]=='vt':uv.append(tuple(map(float,p[1:3])))
 elif p[0]=='g':group=' '.join(p[1:])
 elif p[0]=='f':
  corners=[tuple(int(q)-1 if q else -1 for q in a.split('/')[:2]) for a in p[1:]]
  if any(a[0]<0 or a[0]>=len(verts) for a in corners):raise RuntimeError('Unexpected OBJ indices')
  faces.append((group,corners));groups[group]=groups.get(group,0)+1
# MakeHuman OBJ is Y-up, decimetres; exclude helper meshes and crop above the shoulders.
body=[(g,c) for g,c in faces if not any(w in g.lower() for w in ('joint','helper','ground','tongue','teeth','eyelash'))]
if not body:raise RuntimeError('No body surfaces: '+str(groups))
body_ids={i for _,c in body for i,*_ in c}
top=max(verts[i][1] for i in body_ids);bottom=min(verts[i][1] for i in body_ids)
cut=top-(top-bottom)*.19
chosen=[(g,c) for g,c in body if all(verts[a[0]][1]>=cut for a in c)]
ids=sorted({a[0] for _,c in chosen for a in c});mapping={v:i for i,v in enumerate(ids)}
if len(ids)<500:raise RuntimeError('Head crop too small: '+str(groups))
def coord(v):return (v[0]*.1,-v[2]*.1,v[1]*.1)
mesh=bpy.data.meshes.new('MPFB_CC0_head');mesh.from_pydata([coord(verts[i]) for i in ids],[],[[mapping[a[0]] for a in c] for _,c in chosen]);mesh.update()
obj=bpy.data.objects.new('ARTIFICE_FaceStudy',mesh);bpy.context.collection.objects.link(obj);bpy.context.view_layer.objects.active=obj;obj.select_set(True)
layer=mesh.uv_layers.new(name='Original UV')
for poly,(_,corners) in zip(mesh.polygons,chosen):
 poly.use_smooth=True
 for li,c in zip(poly.loop_indices,corners):
  if len(c)>1 and c[1]>=0:layer.data[li].uv=uv[c[1]]
mat=bpy.data.materials.new('Sculpture neutral');mat.use_nodes=True
node=mat.node_tree.nodes.get('Principled BSDF');node.inputs['Base Color'].default_value=(.43,.33,.27,1);node.inputs['Roughness'].default_value=.65;mesh.materials.append(mat)
basis=obj.shape_key_add(name='Basis');report={'source_vertices':len(verts),'head_vertices':len(ids),'faces':len(chosen),'uv_loops':len(layer.data),'targets':{},'source':'MPFB2 CC0 650c5c53bd6989a8ac264f31fa1d11d4a0c7bd8a'}
for f in sorted(src.glob('*.target.gz')):
 key=obj.shape_key_add(name=f.name.removesuffix('.target.gz'));changed=0;peak=0
 with gzip.open(f,'rt') as inp:
  for line in inp:
   p=line.split()
   if not p or p[0].startswith('#'):continue
   idx=int(p[0])
   if idx not in mapping:continue
   j=mapping[idx];d=Vector(coord(tuple(map(float,p[1:4]))));key.data[j].co=basis.data[j].co+d
   changed+=1;peak=max(peak,d.length)
 if changed<5 or peak<=0:raise RuntimeError('No head displacement for '+f.name)
 key.slider_min=0;key.slider_max=1;key.value=0;report['targets'][key.name]={'vertices':changed,'max_displacement_m':peak}
if len(report['targets'])!=8:raise RuntimeError('Expected eight authored morphs')
# Origin centered in the head study, without altering the shape-key offsets.
center=sum((v.co for v in mesh.vertices),Vector())/len(mesh.vertices)
obj.location=-center
bpy.ops.wm.save_as_mainfile(filepath=str((out/'face-study.blend').resolve()))
bpy.ops.export_scene.gltf(filepath=str((out/'face-study.glb').resolve()),export_format='GLB',export_morph=True,export_morph_normal=True)
(out/'report.json').write_text(json.dumps(report,indent=2))
print('FACE MORPH VERIFIED',json.dumps(report))
# Two true Cycles renders with same camera and light, differing only in authored morph values.
scene=bpy.context.scene
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(.22,-.72,.045));cam=bpy.context.object;aim(cam,(0,0,0));cam.data.type='ORTHO';cam.data.ortho_scale=.45;scene.camera=cam
for pos,power in [((-.5,-.5,.7),35),((.5,-.4,.25),18),((.2,.4,.5),25)]:
 bpy.ops.object.light_add(type='AREA',location=pos);light=bpy.context.object;light.data.energy=power;light.data.size=.45;aim(light,(0,0,0))
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.15,.17,.2,1)
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False;scene.render.resolution_x=720;scene.render.resolution_y=720;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG'
for name in ['neutral','morphed']:
 if name=='morphed':
  for key in obj.data.shape_keys.key_blocks:
   if key.name!='Basis':key.value=.8 if '-incr' in key.name else 0
 scene.render.filepath=str((out/(name+'.jpg')).resolve());bpy.ops.render.render(write_still=True)
