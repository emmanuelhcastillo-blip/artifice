extends Node
## Registers mutually exclusive visual meshes; does not disable game logic or skeletons.
const Bridge = preload("res://addons/prism/native_bridge.gd")
var bridge = Bridge.new()
var last_backend := "script"
var last_in_frustum := 0
var observer: Node3D
var profile := 2
var interval := 0.15
var elapsed := 0.0
var entries: Dictionary = {}
const DISTANCE_SCALE = [0.60,0.8,1.0,1.3]
static func choose_level(distance: float, thresholds: Array[float], current: int, hysteresis: float = 0.12) -> int:
    var level := clampi(current,0,thresholds.size())
    while level < thresholds.size() and distance > thresholds[level]*(1.0+hysteresis):
        level += 1
    while level > 0 and distance < thresholds[level-1]*(1.0-hysteresis):
        level -= 1
    return level
func register_visual(anchor: Node3D, meshes: Array[Node3D], distances: Array[float], world_radius: float = 0.0) -> bool:
    if not is_instance_valid(anchor) or meshes.size() != distances.size()+1 or meshes.is_empty():
        return false
    var id := anchor.get_instance_id()
    if entries.has(id):
        return false
    var previous := 0.0
    for d in distances:
        if not is_finite(d) or d <= previous:
            return false
        previous = d
    var refs: Array[WeakRef] = []
    var visibility: Array[bool] = []
    var seen: Dictionary = {}
    for mesh in meshes:
        if not is_instance_valid(mesh) or mesh == anchor or seen.has(mesh.get_instance_id()):
            return false
        seen[mesh.get_instance_id()] = true
        refs.append(weakref(mesh))
        visibility.append(mesh.visible)
    entries[id] = {"anchor":weakref(anchor),"meshes":refs,"distances":distances.duplicate(),"visibility":visibility,"level":0,"radius":maxf(0.0,world_radius)}
    for i in range(meshes.size()):
        meshes[i].visible = i == 0
    return true
func unregister_visual(anchor: Node3D) -> void:
    if is_instance_valid(anchor):
        restore(anchor.get_instance_id())
func restore(id: int) -> void:
    if not entries.has(id):
        return
    var e: Dictionary = entries[id]
    for i in range(e.meshes.size()):
        var mesh := e.meshes[i].get_ref() as Node3D
        if is_instance_valid(mesh):
            mesh.visible = e.visibility[i]
    entries.erase(id)
func apply_level(e: Dictionary, next: int) -> void:
    if next == e.level:
        return
    for i in range(e.meshes.size()):
        var mesh := e.meshes[i].get_ref() as Node3D
        if is_instance_valid(mesh):
            mesh.visible = i == next
    e.level = next
func refresh() -> void:
    if not is_instance_valid(observer):
        return
    last_backend = "script"
    last_in_frustum = 0
    var rows := PackedFloat32Array()
    var native_ids: Array[int] = []
    var scale: float = DISTANCE_SCALE[clampi(profile,0,3)]
    for id in entries.keys():
        var e: Dictionary = entries[id]
        var anchor := e.anchor.get_ref() as Node3D
        if not is_instance_valid(anchor):
            restore(id)
            continue
        var position := anchor.global_position
        if bridge.available() and observer is Camera3D and e.distances.size() == 3:
            rows.append_array(PackedFloat32Array([position.x,position.y,position.z,e.radius,e.distances[0]*scale,e.distances[1]*scale,e.distances[2]*scale,e.level]))
            native_ids.append(id)
        else:
            var thresholds: Array[float] = []
            for d in e.distances:
                thresholds.append(d*scale)
            apply_level(e,choose_level(observer.global_position.distance_to(position),thresholds,e.level))
    if native_ids.is_empty():
        return
    var result: PackedInt32Array = bridge.evaluate(rows,observer as Camera3D)
    if result.size() == native_ids.size()*2:
        last_backend = "native C++"
        for i in range(native_ids.size()):
            apply_level(entries[native_ids[i]],result[i*2])
            last_in_frustum += result[i*2+1]
    else:
        for id in native_ids:
            var e: Dictionary = entries[id]
            var anchor := e.anchor.get_ref() as Node3D
            if not is_instance_valid(anchor):
                continue
            var thresholds: Array[float] = []
            for d in e.distances:
                thresholds.append(d*scale)
            apply_level(e,choose_level(observer.global_position.distance_to(anchor.global_position),thresholds,e.level))
func _process(delta: float) -> void:
    elapsed += delta
    if elapsed >= interval:
        elapsed = 0.0
        refresh()
func _exit_tree() -> void:
    for id in entries.keys():
        restore(id)
