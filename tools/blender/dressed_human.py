"""Fit official CC0 MakeHuman system assets to the validated human base.
Original topology and MHCLO vertex correspondences; source UVs and material maps.
"""
import bpy,sys,pathlib,json,math,hashlib,gzip,re,shutil
from mathutils import Vector
src,pack,out=map(pathlib.Path,sys.argv[sys.argv.index("--")+1:])
out.mkdir(parents=True,exist_ok=True)
body=bpy.data.objects['Artifice_Anatomy_Base'];rig=bpy.data.objects['Artifice_Rig'];scene=bpy.context.scene;scene.frame_set(1)
def obj_read(path):
 verts=[];uv=[];faces=[];group=''
 for line in path.read_text(encoding='utf8',errors='replace').splitlines():
  p=line.split()
  if not p:continue
  if p[0]=='v':verts.append(Vector(tuple(map(float,p[1:4]))))
  elif p[0]=='vt':uv.append(tuple(map(float,p[1:3])))
  elif p[0]=='g':group=' '.join(p[1:])
  elif p[0]=='f':
   c=[tuple(int(v)-1 if v else -1 for v in x.split('/')[:2]) for x in p[1:]]
   if any(a[0]<0 or a[0]>=len(verts) for a in c):raise ValueError('Unexpected OBJ indices '+str(path))
   faces.append((group,c))
 return verts,uv,faces
base,_,all_faces=obj_read(src/'base.obj')
surface=[c for g,c in all_faces if g.lower()=='body' or g.lower().startswith('body-')]
ids=sorted({a[0] for c in surface for a in c});remap={i:j for j,i in enumerate(ids)}
assert len(ids)==len(body.data.vertices)
def convert(v):return Vector((v.x*.1,-v.z*.1,v.y*.1))
floor=min(convert(base[i]).z for i in ids);origin=Vector((0,0,-floor))
def unique(name,ext):
 found=sorted(pack.rglob(name+ext))
 if len(found)!=1:raise ValueError('Expected one '+name+ext+', found '+str(found))
 return found[0]
def safe_file(root,name):
 p=(root/name).resolve()
 if not p.is_relative_to(pack.resolve()) or not p.is_file():raise ValueError('Unsafe or missing dependency '+name)
 return p
def readmat(path,kind):
 fields={}
 for line in path.read_text(encoding='utf8',errors='replace').splitlines():
  p=line.split(None,1)
  if len(p)==2 and not p[0].startswith('#'):fields[p[0].lower()]=p[1].strip()
 mat=bpy.data.materials.new(path.stem);mat.use_nodes=True;nt=mat.node_tree;bs=nt.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.65 if kind=='skin' else .8
 maps={}
 for names,socket,space in [(('diffusetexture','basecolortexture'),'Base Color','sRGB'),(('normalmaptexture','normalmap'),'Normal','Non-Color'),(('roughnessmaptexture','roughnesstexture'),'Roughness','Non-Color')]:
  name=next((fields[n] for n in names if n in fields),None)
  if not name:continue
  f=safe_file(path.parent,name);im=bpy.data.images.load(str(f),check_existing=True);im.colorspace_settings.name=space;im.pack()
  tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
  if socket=='Normal':
   normal=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tex.outputs['Color'],normal.inputs['Color']);nt.links.new(normal.outputs['Normal'],bs.inputs['Normal'])
  else:nt.links.new(tex.outputs['Color'],bs.inputs[socket])
  if socket=='Base Color' and kind in ('hair','eyes'):
   if kind=='hair' and im.channels!=4:raise ValueError('Hair texture lacks alpha channel')
   if im.channels==4:nt.links.new(tex.outputs['Alpha'],bs.inputs['Alpha'])
   if hasattr(mat,'surface_render_method'):mat.surface_render_method='DITHERED'
   elif hasattr(mat,'blend_method'):mat.blend_method='HASHED'
  maps[socket]={'file':f.name,'size':list(im.size),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()}
 if 'Base Color' not in maps:raise ValueError('Missing diffuse texture '+str(path))
 return mat,maps
skin,skin_maps=readmat(unique('young_caucasian_male','.mhmat'),'skin')
body.data.materials.clear();body.data.materials.append(skin)
# Build original vertex weights, including helpers referenced by clothing maps.
original=json.loads((src/'weights.game_engine.json').read_text())['weights']
by=[{} for _ in base]
for bone,items in original.items():
 if bone not in rig.data.bones:continue
 for i,w in items:
  if w>0:by[i][bone]=by[i].get(bone,0)+w
# The same authored target deltas are transferred to every attached asset.
deltas={}
for f in src.glob('*.target.gz'):
 name=f.name.removesuffix('.target.gz');d={}
 with gzip.open(f,'rt') as stream:
  for line in stream:
   p=line.split()
   if p and not p[0].startswith('#'):d[int(p[0])]=convert(Vector(tuple(map(float,p[1:4]))))
 deltas[name]=d
def readclo(path):
 meta={};maps=[];deleted=set();section=''
 for line in path.read_text(encoding='utf8',errors='replace').splitlines():
  p=line.split()
  if not p or p[0].startswith('#'):continue
  if p[0] in ('obj_file','material','name'):meta[p[0]]=' '.join(p[1:]);continue
  if p[0] in ('x_scale','y_scale','z_scale'):meta[p[0]]=(int(p[1]),int(p[2]),float(p[3]));continue
  if p[0]=='verts':section='verts';continue
  if p[0]=='delete_verts':section='delete';continue
  if p[0].startswith('vertexboneweights'):continue
  if section=='verts' and p[0].lstrip('-').isdigit():
   if len(p)==1:maps.append(([int(p[0])],[1.],Vector((0,0,0))))
   elif len(p)>=9:maps.append((list(map(int,p[:3])),list(map(float,p[3:6])),Vector(tuple(map(float,p[6:9])))))
   else:raise ValueError('Invalid MHCLO row')
  elif section=='delete' and p[0].isdigit():
   i=0
   while i<len(p):
    start=int(p[i])
    if i+2<len(p) and p[i+1]=='-':deleted.update(range(start,int(p[i+2])+1));i+=3
    else:deleted.add(start);i+=1
  elif section:section=''
 return meta,maps,deleted
report={'skin':skin_maps,'attachments':{},'body_vertices':len(ids),'source':'Official MakeHuman System Assets CC0'}
hidden=set()
def attach(name,kind):
 f=unique(name,'.mhclo');meta,rows,deleted=readclo(f);v,uv,faces=obj_read(safe_file(f.parent,meta['obj_file']))
 if len(v)!=len(rows):raise ValueError('MHCLO mapping count mismatch '+name)
 # Original asset rest positions, with mapped displacement relative to its original rest shape.
 # This preserves hand-authored offsets and topology; neutral alignment is checked against base bounds.
 # MHCLO source correspondence is authoritative, not the asset's authored OBJ rest shape.
 # Match MPFB ClothService: scaled offsets in source axes with Blender conversion.
 neutral_coords=[convert(x) for x in base]
 def scales(delta):
  result=[]
  for key,axis in [('x_scale',0),('y_scale',2),('z_scale',1)]:
   if key not in meta:result.append(.1);continue
   a,b,d=meta[key]
   if not 0<=a<len(base) or not 0<=b<len(base) or not math.isfinite(d) or d<=1e-7:raise ValueError('Invalid MHCLO scale '+name)
   va=neutral_coords[a]+delta.get(a,Vector());vb=neutral_coords[b]+delta.get(b,Vector())
   result.append(abs(va[axis]-vb[axis])/d)
  return result
 def mapped(row,delta,scale):
  refs,ws,off=row
  if any(x<0 or x>=len(base) for x in refs) or abs(sum(ws)-1)>.03:raise ValueError('Invalid correspondence '+name)
  center=sum(((neutral_coords[j]+delta.get(j,Vector()))*w for j,w in zip(refs,ws)),Vector())+origin
  x,y,z=scale
  return center+Vector((off.x*x,-off.z*z,off.y*y))
 baseline=scales({})
 coords=[mapped(row,{},baseline) for row in rows]
 old_coords=[convert(x)+origin for x in v]
 fit_change=max((a-b).length for a,b in zip(coords,old_coords))
 if not all(math.isfinite(c) for x in coords for c in x):raise ValueError('Invalid asset positions')
 mesh=bpy.data.meshes.new(name+'_original');mesh.from_pydata(coords,[],[[a[0] for a in c] for _,c in faces]);mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);ob.parent=rig
 layer=mesh.uv_layers.new(name='Original UV')
 for poly,(_,corners) in zip(mesh.polygons,faces):
  poly.use_smooth=True
  for li,c in zip(poly.loop_indices,corners):
   if len(c)<2 or c[1]<0:raise ValueError('Missing asset UV '+name)
   layer.data[li].uv=uv[c[1]]
 mat,maps=readmat(safe_file(f.parent,meta['material']),kind);mesh.materials.append(mat)
 vg={n:ob.vertex_groups.new(name=n) for n in rig.data.bones.keys()}
 fallback=0;maxdist=0;weighted=0
 for i,(refs,ws,off) in enumerate(rows):
  if any(x<0 or x>=len(base) for x in refs) or abs(sum(ws)-1)>.03:raise ValueError('Invalid correspondence '+name)
  center=sum((convert(base[x])*w for x,w in zip(refs,ws)),Vector())+origin
  maxdist=max(maxdist,(coords[i]-center).length)
  weights={}
  for j,w in zip(refs,ws):
   for bone,value in by[j].items():weights[bone]=weights.get(bone,0)+w*value
  best=sorted(((n,w) for n,w in weights.items() if w>1e-7),key=lambda a:a[1],reverse=True)[:4]
  if not best:
   if kind in ('hair','eyes'):best=[('head',1.)];fallback+=1
   else:raise ValueError('Unweighted fitted asset '+name+' vertex '+str(i))
  total=sum(w for n,w in best)
  for n,w in best:vg[n].add([i],w/total,'REPLACE')
  weighted+=1
 if maxdist>.35:raise ValueError('Original asset not aligned with neutral base '+name+' max '+str(maxdist))
 basis=ob.shape_key_add(name='Basis')
 for key,d in deltas.items():
  k=ob.shape_key_add(name=key)
  target_scale=scales(d)
  for i,row in enumerate(rows):
   k.data[i].co=mapped(row,d,target_scale)
  k.value=0
 mod=ob.modifiers.new('Transferred authored skeleton weights','ARMATURE');mod.object=rig
 hidden.update(deleted)
 report['attachments'][name]={'kind':kind,'vertices':len(v),'faces':len(faces),'mapped':len(rows),'weighted':weighted,'fallback_head_weights':fallback,'max_rest_mapping_distance_m':maxdist,'max_refit_from_obj_m':fit_change,'fit_method':'MHCLO weighted reference plus axis-scaled offset','hidden_body_vertices':len(deleted),'maps':maps}
 return ob
clothes=attach('male_casualsuit01','clothes')
selection=json.loads((pack/'appearance-selection.json').read_text())
hair_objects=[attach(name,'hair') for name in selection['hair']]
hair=hair_objects[0]
# Alternate hair meshes must not hide unrelated body polygons.
if any(report['attachments'][name]['hidden_body_vertices'] for name in selection['hair']):raise ValueError('Hair-specific body masking is not supported')
appearance_dir=out/'appearance';appearance_dir.mkdir(exist_ok=True)
skin_variants=[]
for item in selection['skins']:
 source=safe_file(pack,item['diffuse']);dest=appearance_dir/(item['id']+source.suffix.lower());shutil.copyfile(source,dest)
 im=bpy.data.images.load(str(source),check_existing=True)
 if min(im.size)<1024:raise ValueError('Skin texture below 1K '+item['id'])
 skin_variants.append({'id':item['id'],'file':dest.name,'size':list(im.size),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
appearance={'hair':selection['hair'],'skins':skin_variants}
(appearance_dir/'manifest.json').write_text(json.dumps(appearance,indent=2))
report['appearance']=appearance
eyes=attach('low-poly','eyes')
eyes.data.materials[0].node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.22
# Hide covered body faces with an explicit mask, keeping source vertex IDs and shapes intact.
# GLTF export does not apply arbitrary modifiers with shape keys, so remove polygons in BMesh
# would break shape keys. Instead rebuild body material visibility through a transparent material
# on faces fully covered by authored delete-vertex set.
if not hidden:raise ValueError('Clothing did not supply a body visibility mask')
mask=bpy.data.materials.new('Covered body polygons');mask.use_nodes=True
bs=mask.node_tree.nodes.get('Principled BSDF');bs.inputs['Alpha'].default_value=0
if hasattr(mask,'surface_render_method'):mask.surface_render_method='DITHERED'
elif hasattr(mask,'blend_method'):mask.blend_method='BLEND'
body.data.materials.append(mask);hidden_faces=0
for poly in body.data.polygons:
 if all(ids[j] in hidden for j in poly.vertices):poly.material_index=1;hidden_faces+=1
if hidden_faces<100:raise ValueError('Clothing coverage mask too small')
report['hidden_body_faces']=hidden_faces
# Verify real skeletal deformation of the fitted clothes, not just the parent bone.
def evaluated(ob):
 dg=bpy.context.evaluated_depsgraph_get();o=ob.evaluated_get(dg);m=o.to_mesh()
 try:return [v.co.copy() for v in m.vertices]
 finally:o.to_mesh_clear()
scene.frame_set(1);bpy.context.view_layer.update();rest=evaluated(clothes)
scene.frame_set(16);bpy.context.view_layer.update();posed=evaluated(clothes)
changed=sum((a-b).length>1e-4 for a,b in zip(rest,posed))
if changed<100:raise ValueError('Clothing did not follow skeleton')
report['clothing_pose_changed_vertices']=changed
scene.frame_set(1);bpy.context.view_layer.update()
# Pack all image data and export original textures and skeletal weights.
bpy.ops.wm.save_as_mainfile(filepath=str((out/'dressed-human.blend').resolve()))
bpy.ops.export_scene.gltf(filepath=str((out/'dressed-human.glb').resolve()),export_format='GLB',export_morph=True,export_morph_normal=True,export_skins=True,export_animations=True)
(out/'report.json').write_text(json.dumps(report,indent=2));print('DRESSED HUMAN VERIFIED',json.dumps(report))
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(1.25,-3.3,1.5));cam=bpy.context.object;aim(cam,(0,0,.86));cam.data.type='ORTHO';cam.data.ortho_scale=2.0;scene.camera=cam
for pos,power in [((-2,-3,3),300),((2,-2,2),160),((0,2,3),240)]:
 bpy.ops.object.light_add(type='AREA',location=pos);l=bpy.context.object;l.data.energy=power;l.data.size=2;aim(l,(0,0,1.0))
scene.world=bpy.data.worlds.new('Dressed studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.16,.18,.21,1)
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False;scene.render.resolution_x=800;scene.render.resolution_y=1000;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG'
for ob in hair_objects[1:]:ob.hide_render=True
for frame,name in [(1,'dressed-neutral'),(16,'dressed-posed')]:
 scene.frame_set(frame);scene.render.filepath=str((out/(name+'.jpg')).resolve());bpy.ops.render.render(write_still=True)
