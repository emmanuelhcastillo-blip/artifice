extends Node
var samples: Array[float] = []
var last_usec: int = 0
var recording: bool = false
var file: FileAccess
var record_time: float = 0.0
func _process(delta: float) -> void:
    var now := Time.get_ticks_usec()
    if last_usec > 0:
        var ms := (now - last_usec) / 1000.0
        if ms <= 500.0:
            samples.append(ms)
            if samples.size() > 300:
                samples.pop_front()
    last_usec = now
    if recording:
        record_time += delta
        if record_time >= 1.0:
            record_time = 0.0
            file.store_line("%d,%.2f,%.2f,%d,%d,%d" % [now, percentile(0.5), percentile(0.95), Engine.get_frames_per_second(), int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)), int(Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))])
            file.flush()
func percentile(p: float) -> float:
    if samples.is_empty():
        return 0.0
    var sorted := samples.duplicate()
    sorted.sort()
    return sorted[clampi(ceili(sorted.size()*p)-1,0,sorted.size()-1)]
func start_recording() -> bool:
    file = FileAccess.open("user://prism_metrics.csv", FileAccess.WRITE)
    recording = file != null
    record_time = 0.0
    if recording:
        file.store_line("ticks_usec,p50_ms,p95_ms,fps,draw_calls,primitives")
    return recording
func stop_recording() -> void:
    recording = false
    if file != null:
        file.close()
        file = null
func _exit_tree() -> void:
    stop_recording()
