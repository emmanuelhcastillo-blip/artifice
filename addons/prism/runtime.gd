extends Node
const Quality = preload("res://addons/prism/quality.gd")
const Cache = preload("res://addons/prism/asset_cache.gd")
const Telemetry = preload("res://addons/prism/telemetry.gd")
const LightBudget = preload("res://addons/prism/render_budget.gd")
const MemoryGuard = preload("res://addons/prism/memory_guard.gd")
const CharacterLOD = preload("res://addons/prism/character_lod.gd")
var lights
var memory
var lod
var quality
var assets
var telemetry
var started := false
func start(sun: DirectionalLight3D = null, vp: Viewport = null, target_fps: int = 30) -> void:
    if started:
        return
    started = true
    quality = Quality.new()
    quality.sun = sun
    quality.viewport = vp if vp != null else get_viewport()
    quality.target = target_fps
    add_child(quality)
    assets = Cache.new()
    add_child(assets)
    telemetry = Telemetry.new()
    add_child(telemetry)
    lights = LightBudget.new()
    add_child(lights)
    memory = MemoryGuard.new()
    memory.cache = assets
    memory.quality = quality
    add_child(memory)
    lod = CharacterLOD.new()
    add_child(lod)
    quality.changed.connect(_on_profile_changed)
    _on_profile_changed(quality.index,1.0)
func set_observer(observer: Node3D) -> void:
    if started:
        lights.observer = observer
        lod.observer = observer
func _on_profile_changed(profile: int, _scale: float) -> void:
    lights.set_profile(profile)
    lod.profile = profile
func device_report() -> Dictionary:
    return {"os":OS.get_name(),"renderer":RenderingServer.get_current_rendering_method(),"gpu":RenderingServer.get_video_adapter_name(),"vendor":RenderingServer.get_video_adapter_vendor(),"api":RenderingServer.get_video_adapter_api_version(),"fps":Engine.get_frames_per_second()}
