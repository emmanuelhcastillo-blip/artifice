extends Node
## RenderingServer counters are estimates, not total Android process memory.
signal pressure_changed(level: int)
var cache
var quality
var soft_bytes: int = 192 * 1024 * 1024
var hard_bytes: int = 320 * 1024 * 1024
var interval := 2.0
var elapsed := 0.0
var level := 0
var recovery_samples := 0
var user_ceiling := 3
var last_report: Dictionary = {}
static func classify(bytes: int, soft: int, hard: int) -> int:
    if bytes <= 0:
        return -1
    if bytes >= hard:
        return 2
    return 1 if bytes >= soft else 0
func set_user_ceiling(value: int) -> void:
    user_ceiling = clampi(value,0,3)
    apply_limits()
func sample() -> void:
    var video := RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED)
    var textures := RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED)
    var buffers := RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_BUFFER_MEM_USED)
    var bytes := maxi(video,textures+buffers)
    last_report = {"video_bytes":video,"texture_bytes":textures,"buffer_bytes":buffers,"estimated_bytes":bytes,"available":bytes>0,"pressure":level}
    if soft_bytes <= 0 or hard_bytes <= soft_bytes:
        return
    var measured := classify(bytes,soft_bytes,hard_bytes)
    if measured < 0:
        return
    var prior := level
    if measured > level:
        level = measured
        recovery_samples = 0
    elif measured < level and bytes < (hard_bytes if level == 2 else soft_bytes)*0.8:
        recovery_samples += 1
        if recovery_samples >= 5:
            level = measured
            recovery_samples = 0
    else:
        recovery_samples = 0
    if prior != level:
        apply_limits()
        pressure_changed.emit(level)
    last_report.pressure = level
func apply_limits() -> void:
    if is_instance_valid(cache):
        cache.max_cached_unused = [12,4,0][level]
        cache.trim()
    if is_instance_valid(quality):
        quality.set_ceiling(mini(user_ceiling,[3,2,1][level]))
func _process(delta: float) -> void:
    elapsed += delta
    if elapsed >= interval:
        elapsed = 0.0
        sample()
