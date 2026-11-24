extends RefCounted
## Deterministic tiled heightfield; matching global sample coordinates avoid seams.
static func height_at(x: float, z: float) -> float:
    return sin(x*0.17)*cos(z*0.13)*1.1 + sin((x+z)*0.35)*0.23
static func normal_at(x: float,z: float) -> Vector3:
    var e := 0.05
    return Vector3(height_at(x-e,z)-height_at(x+e,z),2.0*e,height_at(x,z-e)-height_at(x,z+e)).normalized()
static func build_tile(origin: Vector2, size: float, segments: int) -> ArrayMesh:
    var n := clampi(segments,2,128)
    var step := maxf(size,0.01)/float(n)
    var vertices := PackedVector3Array()
    var normals := PackedVector3Array()
    var uvs := PackedVector2Array()
    var colors := PackedColorArray()
    var indices := PackedInt32Array()
    for z in range(n+1):
        for x in range(n+1):
            var p := origin + Vector2(x,z)*step
            var h := height_at(p.x,p.y)
            var normal := normal_at(p.x,p.y)
            vertices.append(Vector3(x*step,h,z*step))
            normals.append(normal)
            uvs.append(p*0.1)
            colors.append(Color("405c35").lerp(Color("a39772"),clampf((h+0.5)*0.3+(1.0-normal.y)*2.0,0.0,1.0)))
    for z in range(n):
        for x in range(n):
            var a := z*(n+1)+x
            var b := a+1
            var c := a+n+1
            var d := c+1
            indices.append_array(PackedInt32Array([a,b,c,b,d,c]))
    var arrays := []
    arrays.resize(Mesh.ARRAY_MAX)
    arrays[Mesh.ARRAY_VERTEX] = vertices
    arrays[Mesh.ARRAY_NORMAL] = normals
    arrays[Mesh.ARRAY_TEX_UV] = uvs
    arrays[Mesh.ARRAY_COLOR] = colors
    arrays[Mesh.ARRAY_INDEX] = indices
    var mesh := ArrayMesh.new()
    mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
    return mesh
