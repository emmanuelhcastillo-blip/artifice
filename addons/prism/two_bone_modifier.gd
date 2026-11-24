extends SkeletonModifier3D
## Attach to an imported Skeleton3D. Set three consecutive bone names and world-space target/pole.
## Opt-in. Uses native solver, leaves animation untouched if the extension is unavailable.
@export var root_bone: StringName
@export var joint_bone: StringName
@export var tip_bone: StringName
@export var target: Node3D
@export var pole: Node3D
var native: Object
var solved := false
func _ready() -> void:
    if ClassDB.class_exists("PrismNativeMotion"):
        native = ClassDB.instantiate("PrismNativeMotion")
func _process_modification() -> void:
    solved = false
    var skeleton := get_skeleton()
    if not is_instance_valid(skeleton) or not is_instance_valid(native) or not is_instance_valid(target) or not is_instance_valid(pole):
        return
    var a := skeleton.find_bone(root_bone)
    var b := skeleton.find_bone(joint_bone)
    var c := skeleton.find_bone(tip_bone)
    if a < 0 or b < 0 or c < 0 or skeleton.get_bone_parent(b) != a or skeleton.get_bone_parent(c) != b:
        return
    var pa := skeleton.get_bone_global_pose(a)
    var pb := skeleton.get_bone_global_pose(b)
    var pc := skeleton.get_bone_global_pose(c)
    var goal := skeleton.to_local(target.global_position)
    var bend := skeleton.to_local(pole.global_position)
    var result: PackedVector3Array = native.call("solve_ik",pa.origin,pb.origin,pc.origin,goal,bend)
    if result.size() != 2:
        return
    var from_a := (pb.origin-pa.origin).normalized()
    var to_a := (result[0]-pa.origin).normalized()
    var rotate_a := Basis(Quaternion(from_a,to_a))
    skeleton.set_bone_global_pose(a,Transform3D(rotate_a*pa.basis,pa.origin))
    var moved_b := skeleton.get_bone_global_pose(b)
    var moved_c := skeleton.get_bone_global_pose(c)
    var from_b := (moved_c.origin-moved_b.origin).normalized()
    var to_b := (result[1]-moved_b.origin).normalized()
    if from_b.length_squared()<0.5 or to_b.length_squared()<0.5:
        return
    var rotate_b := Basis(Quaternion(from_b,to_b))
    skeleton.set_bone_global_pose(b,Transform3D(rotate_b*moved_b.basis,moved_b.origin))
    solved = true
