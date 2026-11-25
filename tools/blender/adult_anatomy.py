"""Produce a full-body CC0 human rig from original MPFB topology, rig and weight data.
Neutral anatomy research mesh, not a production character. No generated substitute geometry.
"""
import bpy, sys, pathlib, json, gzip, math
from mathutils import Vector
src,out=map(pathlib.Path,sys.argv[sys.argv.index('--')+1:sys.argv.index('--')+3])
sex=sys.argv[sys.argv.index('--')+3]
if sex not in ('male','female'):raise ValueError('Invalid adult anatomy')
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[];uv=[];faces=[];group='';group_counts={}
for line in (src/'base.obj').read_text().splitlines():
 p=line.split()
 if not p:continue
 if p[0]=='v':verts.append(tuple(map(float,p[1:4])))
 elif p[0]=='vt':uv.append(tuple(map(float,p[1:3])))
 elif p[0]=='g':group=' '.join(p[1:])
 elif p[0]=='f':
  corners=[tuple(int(q)-1 if q else -1 for q in a.split('/')[:2]) for a in p[1:]]
  if any(a[0]<0 or a[0]>=len(verts) for a in corners):raise ValueError('Unexpected OBJ topology')
  faces.append((group,corners));group_counts[group]=group_counts.get(group,0)+1
print('MPFB original groups',json.dumps(group_counts))
# Body surface only; no joint-cube or clothes helper geometry.
chosen=[(g,c) for g,c in faces if g.lower()=='body' or g.lower().startswith('body-')]
if not chosen:raise ValueError('Original body group missing; inspect OBJ grouping, never guess topology')
ids=sorted({a[0] for _,c in chosen for a in c});remap={i:j for j,i in enumerate(ids)}
if not 8000<=len(ids)<=19158:raise ValueError('Unexpected original human body size: '+str(len(ids)))
def convert(v):return Vector((v[0]*.1,-v[2]*.1,v[1]*.1))
# MPFB macro target families are additive. Equal ancestry weights avoid selecting one ancestry by default.
neutral=[Vector(v) for v in verts]
shaped=[v.copy() for v in neutral]
macro=[(f'{ancestry}-{sex}-young',1/3) for ancestry in ('african','asian','caucasian')]
macro.append((f'universal-{sex}-young-averagemuscle-averageweight',1.0))
macro_report={}
for name,weight in macro:
 count=0
 with gzip.open(src/'macro'/f'{name}.target.gz','rt') as stream:
  for line in stream:
   p=line.split()
   if not p or p[0].startswith('#'):continue
   i=int(p[0]);d=Vector(tuple(map(float,p[1:4])))
   if not 0<=i<len(shaped) or not all(math.isfinite(x) for x in d):raise ValueError('Invalid macro target')
   shaped[i]+=d*weight;count+=1
 if count<100:raise ValueError('Empty macro '+name)
 macro_report[name]={'weight':weight,'vertices':count}
positions=[convert(shaped[i]) for i in ids]
macro_moved=sum((shaped[i]-neutral[i]).length>.01 for i in ids)
if macro_moved<1000:raise ValueError('Adult anatomical target not applied')
# Use the original joint helpers, including those outside the visible surface.
joint_groups={}
for group,corners in faces:
 for g in group.split():
  if g.startswith('joint-'):joint_groups.setdefault(g,set()).update(a[0] for a in corners)
def fit(spec):
 strategy=spec['strategy']
 if strategy=='CUBE':indices=joint_groups.get(spec['cube_name'])
 elif strategy=='MEAN':indices=spec['vertex_indices']
 else:raise ValueError('Unknown joint strategy '+strategy)
 if not indices:raise ValueError('Missing joint helper '+str(spec))
 delta=sum((convert(shaped[i]-neutral[i]) for i in indices),Vector())/len(indices)
 return Vector(spec['default_position'])+delta+offset
floor=min(v.z for v in positions);height=max(v.z for v in positions)-floor
if not 1.3<height<2.2:raise ValueError('Body units incorrect '+str(height))
offset=Vector((0,0,-floor))
mesh=bpy.data.meshes.new('MPFB_original_body');mesh.from_pydata([v+offset for v in positions],[],[[remap[a[0]] for a in c] for _,c in chosen]);mesh.update()
body=bpy.data.objects.new('Artifice_Anatomy_Base',mesh);bpy.context.collection.objects.link(body)
layer=mesh.uv_layers.new(name='OriginalUV')
for poly,(_,corners) in zip(mesh.polygons,chosen):
 poly.use_smooth=True
 for li,c in zip(poly.loop_indices,corners):
  if len(c)<2 or c[1]<0:raise ValueError('Original UV missing')
  layer.data[li].uv=uv[c[1]]
mat=bpy.data.materials.new('Neutral technical sculpt');mat.use_nodes=True
bsdf=mat.node_tree.nodes.get('Principled BSDF');bsdf.inputs['Base Color'].default_value=(.28,.33,.36,1);bsdf.inputs['Roughness'].default_value=.68;mesh.materials.append(mat)
bpy.context.view_layer.objects.active=body;body.select_set(True)
basis=body.shape_key_add(name='Basis')
targets={}
for f in sorted(src.glob('*.target.gz')):
 name=f.name.removesuffix('.target.gz')
 key=body.shape_key_add(name=name);changed=0;peak=0
 with gzip.open(f,'rt') as stream:
  for line in stream:
   p=line.split()
   if not p or p[0].startswith('#'):continue
   i=int(p[0])
   if i not in remap:continue
   j=remap[i];d=convert(tuple(map(float,p[1:4])));key.data[j].co=basis.data[j].co+d
   changed+=1;peak=max(peak,d.length)
 if changed<5 or peak<=0:raise ValueError('Missing authored target '+name)
 key.slider_min=0;key.slider_max=1;key.value=0;targets[name]={'vertices':changed,'max_displacement_m':peak}
if len(targets)!=38:raise ValueError('Expected 38 original morph targets')
rig_json=json.loads((src/'rig.game_engine.json').read_text());rig=rig_json.get('bones',rig_json)
arm=bpy.data.armatures.new('MPFB_GameEngine_Original');actor=bpy.data.objects.new('Artifice_Rig',arm);bpy.context.collection.objects.link(actor)
bpy.ops.object.select_all(action='DESELECT');actor.select_set(True);bpy.context.view_layer.objects.active=actor;bpy.ops.object.mode_set(mode='EDIT')
for name,b in rig.items():
 bone=arm.edit_bones.new(name)
 # Default positions are authored Blender coordinates in metres for the same neutral basemesh.
 bone.head=fit(b['head']);bone.tail=fit(b['tail'])
 if (bone.tail-bone.head).length<1e-5:raise ValueError('Degenerate original bone '+name)
 bone.roll=float(b['roll']);bone.use_deform=True
for name,b in rig.items():
 if b['parent']:
  bone=arm.edit_bones[name];bone.parent=arm.edit_bones[b['parent']]
  if b.get('use_connect') and (bone.head-bone.parent.tail).length<1e-4:bone.use_connect=True
bpy.ops.object.mode_set(mode='OBJECT')
if len(arm.bones)<45:raise ValueError('Original rig incomplete')
head=arm.bones['head'].head_local
if not height*.75<head.z<height*1.1:raise ValueError('Rig and mesh coordinates disagree '+str(head))
data=json.loads((src/'weights.game_engine.json').read_text());source_weights=data['weights'];per=[[] for _ in ids]
for name,assignments in source_weights.items():
 if name not in arm.bones:continue
 for old,w in assignments:
  if old in remap and w>1e-7:
   if not math.isfinite(w) or w>1.0001:raise ValueError('Invalid source weight')
   per[remap[old]].append((name,float(w)))
unweighted=[ids[i] for i,a in enumerate(per) if not a]
if unweighted:raise ValueError('Missing authored weights for '+str(len(unweighted))+' body vertices: '+str(unweighted[:12]))
vg={name:body.vertex_groups.new(name=name) for name in rig}
discarded=0;max_lost=0
for i,a in enumerate(per):
 a.sort(key=lambda x:x[1],reverse=True);selected=a[:4];total=sum(w for _,w in selected)
 lost=sum(w for _,w in a[4:]);discarded+=bool(lost);max_lost=max(max_lost,lost)
 for name,w in selected:vg[name].add([i],w/total,'REPLACE')
body.parent=actor
mod=body.modifiers.new('Original skeletal deformation','ARMATURE');mod.object=actor;mod.use_vertex_groups=True
bpy.context.view_layer.update()
def evaluated():
 dg=bpy.context.evaluated_depsgraph_get();ob=body.evaluated_get(dg);m=ob.to_mesh()
 try:return [v.co.copy() for v in m.vertices]
 finally:ob.to_mesh_clear()
rest=evaluated()
# Calibration only, not a production locomotion or combat animation.
pose={'upperarm_l':(.15,0,.45),'lowerarm_l':(.6,0,0),'upperarm_r':(-.10,0,-.30),'lowerarm_r':(.35,0,0),'spine_02':(0,.10,.05),'thigh_l':(.18,0,0),'calf_l':(.20,0,0)}
scene=bpy.context.scene;scene.frame_start=1;scene.frame_end=31;scene.render.fps=30
for frame,mult in [(1,0),(16,1),(31,0)]:
 for name,rot in pose.items():
  p=actor.pose.bones[name];p.rotation_mode='XYZ';p.rotation_euler=tuple(v*mult for v in rot);p.keyframe_insert(data_path='rotation_euler',frame=frame,group=name)
if actor.animation_data and actor.animation_data.action:actor.animation_data.action.name='RigCalibration'
scene.frame_set(16);bpy.context.view_layer.update();posed=evaluated()
delta=[(a-b).length for a,b in zip(rest,posed)]
if sum(d>1e-4 for d in delta)<1000 or max(delta)<.05:raise ValueError('Skeletal mesh deformation not demonstrated')
scene.frame_set(1);bpy.context.view_layer.update()
report={'adult_anatomy':sex,'macro_targets':macro_report,'macro_moved_vertices':macro_moved,'source':'MPFB2 CC0 pinned 650c5c53bd6989a8ac264f31fa1d11d4a0c7bd8a','source_vertices':len(verts),'body_vertices':len(ids),'faces':len(chosen),'uv_loops':len(layer.data),'height_m':height,'bones':len(arm.bones),'weighted_vertices':len(per),'max_weights':4,'vertices_truncated_to_four':discarded,'max_discarded_source_weight':max_lost,'targets':targets,'pose_changed_vertices':sum(d>1e-4 for d in delta),'pose_max_displacement_m':max(delta),'limitations':['adult source body without production clothing/hair/skin texture','rig refitted to adult macro targets; individual extreme slider combinations still need refit','test animation not production motion']}
bpy.ops.wm.save_as_mainfile(filepath=str((out/'human-base.blend').resolve()))
bpy.ops.export_scene.gltf(filepath=str((out/'human-base.glb').resolve()),export_format='GLB',export_morph=True,export_morph_normal=True,export_animations=True,export_skins=True)
(out/'report.json').write_text(json.dumps(report,indent=2))
print('BODY RIG VERIFIED',json.dumps(report))
# Technical upper-body preview. No finished art is implied.
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,-3.8,height*.52));cam=bpy.context.object;aim(cam,(0,0,height*.50));cam.data.type='ORTHO';cam.data.ortho_scale=height*1.2;scene.camera=cam
for pos,power in [((-2,-3,3),280),((2,-2,2),170),((0,2,3),240)]:
 bpy.ops.object.light_add(type='AREA',location=pos);light=bpy.context.object;light.data.energy=power;light.data.size=2;aim(light,(0,0,1.3))
scene.world=bpy.data.worlds.new('Technical Studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.14,.16,.18,1)
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False;scene.render.resolution_x=720;scene.render.resolution_y=720;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG'
for frame,name,location in [(1,'front',(0,-3.8,height*.52)),(1,'side',(3.8,0,height*.52)),(1,'back',(0,3.8,height*.52)),(16,'posed',(1.8,-3.8,height*.65))]:
 scene.frame_set(frame);cam.location=location;aim(cam,(0,0,height*.5));scene.render.filepath=str((out/(name+'.jpg')).resolve());bpy.ops.render.render(write_still=True)
