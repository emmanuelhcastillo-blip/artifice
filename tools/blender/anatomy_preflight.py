"""Dependency-free source geometry and adult macro validation, before Blender."""
import gzip, json, math, pathlib, sys
from collections import defaultdict

def read_obj(path):
    vertices=[];groups=defaultdict(set);group_names=[]
    for line in pathlib.Path(path).read_text().splitlines():
        p=line.split()
        if not p:continue
        if p[0]=='v':
            v=tuple(map(float,p[1:4]))
            if len(v)!=3 or not all(map(math.isfinite,v)):raise ValueError('Invalid vertex')
            vertices.append(v)
        elif p[0]=='g':group_names=p[1:]
        elif p[0]=='f':
            ids=[int(c.split('/')[0])-1 for c in p[1:]]
            if any(i<0 or i>=len(vertices) for i in ids):raise ValueError('Invalid face reference')
            for name in group_names:groups[name].update(ids)
    if not vertices:raise ValueError('Empty body OBJ')
    return vertices,groups

def macro_targets(sex):
    if sex not in ('male','female'):raise ValueError('Invalid adult anatomy')
    return [(f'{a}-{sex}-young',1/3,False) for a in ('african','asian','caucasian')]+[(f'universal-{sex}-young-averagemuscle-averageweight',1.,True)]

def shape(vertices,root,sex):
    shaped=[list(v) for v in vertices];report={}
    for name,w,allow_empty in macro_targets(sex):
        seen=set()
        with gzip.open(pathlib.Path(root)/f'{name}.target.gz','rt') as stream:
            for line in stream:
                p=line.split()
                if not p or p[0].startswith('#'):continue
                if len(p)!=4:raise ValueError('Malformed target '+name)
                i=int(p[0]);d=tuple(map(float,p[1:]))
                if i in seen or not 0<=i<len(vertices) or not all(map(math.isfinite,d)):raise ValueError('Invalid target '+name)
                seen.add(i)
                for k in range(3):shaped[i][k]+=w*d[k]
        if not allow_empty and len(seen)<100:raise ValueError('Missing adult shape '+name)
        report[name]={'weight':w,'vertices':len(seen),'neutral_allowed':allow_empty}
    return [tuple(v) for v in shaped],report

def joint_indices(spec,groups,n):
    if spec['strategy']=='CUBE':ids=groups.get(spec['cube_name'])
    elif spec['strategy']=='MEAN':ids=spec['vertex_indices']
    else:raise ValueError('Unknown joint strategy')
    if not ids or any(not 0<=i<n for i in ids):raise ValueError('Missing joint references '+str(spec))
    return sorted(ids)

def offset_obj(source,dest,shaped):
    lines=pathlib.Path(source).read_text().splitlines();n=0
    for i,line in enumerate(lines):
        if line.startswith('v '):
            lines[i]='v '+' '.join(format(x,'.9f') for x in shaped[n]);n+=1
    if n!=len(shaped):raise ValueError('Vertex count mismatch while exporting fit source')
    pathlib.Path(dest).write_text('\n'.join(lines)+'\n')

def preflight(src):
    src=pathlib.Path(src)
    v,g=read_obj(src/'base.obj')
    rig=json.loads((src/'rig.game_engine.json').read_text());rig=rig.get('bones',rig)
    body=set().union(*(ids for name,ids in g.items() if name=='body' or name.startswith('body-')))
    assert len(v)==19158 and len(body)>=8000
    for b in rig.values():
        for key in ('head','tail'):joint_indices(b[key],g,len(v))
    results={};shapes={}
    for sex in ('male','female'):
        s,r=shape(v,src/'macro',sex);shapes[sex]=s
        moved=sum(math.dist(v[i],s[i])>.01 for i in body)
        height=(max(s[i][1] for i in body)-min(s[i][1] for i in body))*.1
        if moved<1000 or not 1.3<height<2.2:raise ValueError('Unexpected adult shape '+sex)
        results[sex]={'moved_vertices':moved,'height_m':height,'targets':r}
    delta=sum(math.dist(shapes['male'][i],shapes['female'][i])>.01 for i in body)
    if delta<1000:raise ValueError('Adult variants insufficiently distinct')
    return {'variants':results,'distinct_vertices':delta,'bones':len(rig)}

if __name__=='__main__':
    print(json.dumps(preflight(sys.argv[1]),indent=2))
