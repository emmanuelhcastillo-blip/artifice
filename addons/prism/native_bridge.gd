extends RefCounted
## Optional GDExtension. No hard dependency: script-only builds remain usable.
var implementation: Object
func _init() -> void:
    if ClassDB.class_exists("PrismNativeVisibility"):
        implementation = ClassDB.instantiate("PrismNativeVisibility")
func available() -> bool:
    return is_instance_valid(implementation)
func evaluate(rows: PackedFloat32Array, camera: Camera3D) -> PackedInt32Array:
    if not available() or not is_instance_valid(camera) or not camera.is_inside_tree():
        return PackedInt32Array()
    var data := PackedFloat32Array()
    for plane in camera.get_frustum():
        # Godot planes face outward; kernel expects inward normals and dot(n,p)+d.
        var length := plane.normal.length()
        if length <= 0.0:
            return PackedInt32Array()
        var n := -plane.normal / length
        data.append_array(PackedFloat32Array([n.x,n.y,n.z,plane.d/length]))
    if data.size() != 24:
        return PackedInt32Array()
    return implementation.call("evaluate",rows,data,camera.global_position)
