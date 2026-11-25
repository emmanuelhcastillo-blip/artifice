extends RefCounted
## Drives real imported blend shapes through Godot's existing GPU-backed mesh path.
## Does not synthesize anatomy or rebuild the mesh each frame.
static func apply(mesh: MeshInstance3D, weights: Dictionary) -> bool:
    if not is_instance_valid(mesh) or not mesh.mesh is ArrayMesh:
        return false
    var indices: Dictionary = {}
    for key in weights:
        var value = weights[key]
        if not (value is float or value is int) or not is_finite(float(value)) or absf(float(value))>1.0:
            return false
        var index := mesh.find_blend_shape_by_name(StringName(str(key)))
        if index < 0:
            return false
        indices[index] = float(value)
    for index in indices:
        mesh.set_blend_shape_value(index,indices[index])
    return true

