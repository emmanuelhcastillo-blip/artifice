"""Pure-Python MHCLO projection in source OBJ coordinates (decimetres).
Convert units and axes exactly once at the Blender boundary. Source shape
includes all helper vertices, not merely the visible body mesh.
"""
import math
def fit_positions(vertices,rows,meta,delta=None):
    delta=delta or {}
    def point(i):
        if not isinstance(i,int) or not 0<=i<len(vertices):raise ValueError('Invalid reference index')
        p=vertices[i];d=delta.get(i,(0,0,0))
        q=tuple(p[k]+d[k] for k in range(3))
        if not all(math.isfinite(x) for x in q):raise ValueError('Nonfinite source')
        return q
    scale=[]
    for k,axis in enumerate('xyz'):
        key=axis+'_scale'
        if key not in meta:scale.append(1.);continue
        a,b,d=meta[key]
        if not math.isfinite(d) or d<=1e-7:raise ValueError('Invalid scale reference')
        ratio=abs(point(a)[k]-point(b)[k])/d
        if not math.isfinite(ratio) or not .05<=ratio<=10:raise ValueError('Degenerate scale '+key)
        scale.append(ratio)
    out=[]
    for refs,weights,offset in rows:
        if len(refs)!=len(weights) or not refs or len(offset)!=3 or not all(math.isfinite(w) for w in weights) or abs(sum(weights)-1)>.03:raise ValueError('Invalid barycentric mapping')
        points=[point(i) for i in refs]
        p=tuple(sum(w*v[k] for w,v in zip(weights,points))+offset[k]*scale[k] for k in range(3))
        if not all(math.isfinite(x) for x in p):raise ValueError('Nonfinite attachment')
        out.append(p)
    return out
def source_to_blender(v):
    return (v[0]*.1,-v[2]*.1,v[1]*.1)
def assert_body_fit(source,ids,body_positions,origin,tolerance=2e-5):
    if len(ids)!=len(body_positions):raise ValueError('Body/source count mismatch')
    peak=max((math.dist(tuple(a+b for a,b in zip(source_to_blender(source[i]),origin)),p) for i,p in zip(ids,body_positions)),default=0.)
    if not math.isfinite(peak) or peak>tolerance:raise ValueError('Body/source mismatch '+str(peak))
    return peak
