extends Node
## Explicit opt-in budget for local lights; directional lights remain game-owned.
## Updates at 5 Hz rather than sorting on every frame.
const LIGHT_CAPS = [2, 4, 8, 12]
const SHADOW_CAPS = [0, 1, 2, 3]
var observer: Node3D
var profile := 2
var interval := 0.2
var elapsed := 0.0
var entries: Dictionary = {}
var active_lights := 0
var active_shadows := 0
func register_light(light: Light3D, importance: float = 1.0, allow_shadow: bool = true) -> bool:
    if not is_instance_valid(light) or not (light is OmniLight3D or light is SpotLight3D):
        return false
    var id := light.get_instance_id()
    if entries.has(id):
        return false
    entries[id] = {"node":weakref(light),"importance":maxf(0.01,importance),"visible":light.visible,"shadow":light.shadow_enabled,"allow_shadow":allow_shadow,"selected":false}
    return true
func unregister_light(light: Light3D) -> void:
    if not is_instance_valid(light):
        return
    var id := light.get_instance_id()
    if entries.has(id):
        light.visible = entries[id].visible
        light.shadow_enabled = entries[id].shadow
        entries.erase(id)
func set_profile(value: int) -> void:
    profile = clampi(value,0,LIGHT_CAPS.size()-1)
    elapsed = interval
static func rank_score(distance_squared: float, importance: float, selected: bool) -> float:
    return maxf(0.01,importance) * (1.25 if selected else 1.0) / (1.0 + maxf(0.0,distance_squared))
func refresh() -> void:
    if not is_instance_valid(observer):
        return
    var ranked: Array[Dictionary] = []
    for id in entries.keys():
        var e: Dictionary = entries[id]
        var light := e.node.get_ref() as Light3D
        if not is_instance_valid(light):
            entries.erase(id)
            continue
        var d2 := observer.global_position.distance_squared_to(light.global_position)
        ranked.append({"id":id,"score":rank_score(d2,e.importance,e.selected)})
    ranked.sort_custom(func(a,b): return a.score > b.score if a.score != b.score else a.id < b.id)
    active_lights = 0
    active_shadows = 0
    for item in ranked:
        var e: Dictionary = entries[item.id]
        var light := e.node.get_ref() as Light3D
        var enable: bool = e.visible and active_lights < LIGHT_CAPS[profile]
        var shadow: bool = enable and e.shadow and e.allow_shadow and active_shadows < SHADOW_CAPS[profile]
        light.visible = enable
        light.shadow_enabled = shadow
        e.selected = enable
        if enable:
            active_lights += 1
        if shadow:
            active_shadows += 1
func _process(delta: float) -> void:
    elapsed += delta
    if elapsed >= interval:
        elapsed = 0.0
        refresh()
func _exit_tree() -> void:
    for id in entries.keys():
        var light := entries[id].node.get_ref() as Light3D
        if is_instance_valid(light):
            unregister_light(light)
