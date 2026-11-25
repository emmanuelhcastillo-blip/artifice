extends Node
signal changed(profile: int, scale: float)
const PROFILES = [
    {"name":"SAFE","scale":0.60,"aa":0,"shadow":0.0,"lod":2.0},
    {"name":"LOW","scale":0.72,"aa":0,"shadow":18.0,"lod":1.6},
    {"name":"BALANCED","scale":0.85,"aa":1,"shadow":35.0,"lod":1.0},
    {"name":"HIGH","scale":1.0,"aa":2,"shadow":55.0,"lod":0.7}]
var index := 2
var target := 30
var adaptive := true
var ceiling := 3
var sun: DirectionalLight3D
var viewport: Viewport
var samples: Array[float] = []
var elapsed := 0.0
var slow_windows := 0
var fast_windows := 0
var cooldown := 0.0
var last_p95 := 0.0
var last_usec := 0
func _ready() -> void:
    if viewport == null:
        viewport = get_viewport()
    set_target(target)
    apply_profile(index)
func set_target(fps: int) -> void:
    target = 60 if fps >= 60 else 30
    Engine.max_fps = target
    reset_window()
func reset_window() -> void:
    samples.clear()
    elapsed = 0.0
    slow_windows = 0
    fast_windows = 0
    last_usec = 0
func set_ceiling(value: int) -> void:
    ceiling = clampi(value, 0, 3)
    if index > ceiling:
        apply_profile(ceiling)
func apply_profile(value: int) -> void:
    index = clampi(value, 0, ceiling)
    var p: Dictionary = PROFILES[index]
    if is_instance_valid(viewport):
        if RenderingServer.get_current_rendering_method() != "gl_compatibility":
            viewport.scaling_3d_scale = p.scale
        viewport.msaa_3d = p.aa
        viewport.mesh_lod_threshold = p.lod
    if is_instance_valid(sun):
        sun.shadow_enabled = p.shadow > 0.0
        sun.directional_shadow_max_distance = maxf(1.0,p.shadow)
    reset_window()
    cooldown = 6.0
    changed.emit(index, viewport.scaling_3d_scale if is_instance_valid(viewport) else 1.0)
static func percentile(values: Array[float], p: float) -> float:
    if values.is_empty():
        return 0.0
    var ordered := values.duplicate()
    ordered.sort()
    return ordered[clampi(ceili(ordered.size() * p)-1,0,ordered.size()-1)]
func feed_frame(ms: float) -> void:
    if ms <= 0.0 or ms > 500.0:
        reset_window()
        return
    cooldown = maxf(0.0, cooldown-ms/1000.0)
    if cooldown > 0.0:
        return
    samples.append(ms)
    elapsed += ms / 1000.0
    if elapsed < 2.0:
        return
    last_p95 = percentile(samples,0.95)
    var mean := elapsed * 1000.0 / samples.size()
    samples.clear()
    elapsed = 0.0
    if not adaptive:
        return
    var budget := 1000.0/target
    if mean > budget*1.12 or last_p95 > budget*1.45:
        slow_windows += 1
        fast_windows = 0
    elif mean <= budget*1.04 and last_p95 <= budget*1.15:
        fast_windows += 1
        slow_windows = 0
    else:
        fast_windows = 0
        slow_windows = 0
    if slow_windows >= 2 and index > 0:
        apply_profile(index-1)
    elif fast_windows >= 15 and index < ceiling:
        apply_profile(index+1)
func _process(_delta: float) -> void:
    var now := Time.get_ticks_usec()
    if last_usec > 0:
        feed_frame(float(now-last_usec)/1000.0)
    last_usec = now
