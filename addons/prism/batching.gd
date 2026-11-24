extends RefCounted
static func build(parent: Node3D, mesh: Mesh, transforms: Array[Transform3D], cell_size: float = 24.0) -> Array[MultiMeshInstance3D]:
    var result: Array[MultiMeshInstance3D] = []
    if mesh == null or cell_size <= 0.0:
        return result
    var groups: Dictionary = {}
    for t in transforms:
        var cell := Vector2i(floori(t.origin.x/cell_size),floori(t.origin.z/cell_size))
        if not groups.has(cell):
            groups[cell] = []
        groups[cell].append(t)
    for cell in groups:
        var mm := MultiMesh.new()
        mm.transform_format = MultiMesh.TRANSFORM_3D
        mm.mesh = mesh
        mm.instance_count = groups[cell].size()
        var bounds := AABB()
        for i in range(mm.instance_count):
            var t: Transform3D = groups[cell][i]
            mm.set_instance_transform(i,t)
            var transformed: AABB = t * mesh.get_aabb()
            bounds = transformed if i == 0 else bounds.merge(transformed)
        mm.custom_aabb = bounds.grow(0.05)
        var node := MultiMeshInstance3D.new()
        node.multimesh = mm
        parent.add_child(node)
        result.append(node)
    return result
