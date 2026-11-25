extends Node
## Runs a repeatable render workload using the actual Palimpsesto scene.

const Game = preload("res://game/shore.tscn")
const Island = preload("res://game/island.gd")
const ProfileCatalog = preload("res://profiling/profile_catalog.gd")
const STAGES := ["coast", "combat", "lighthouse", "camp"]
const LOCATIONS := [Vector2(-24, 17), Vector2(-15, -11), Vector2(0, -20), Vector2(0, 12)]
const TICKS_PER_STAGE := 180
const ROUTE_VERSION := 1
const CYCLES_PER_PROFILE := 2
const REPORT_PATH := "user://palimpsesto-profile.jsonl"

var game: Node3D
var stage := 0
var tick := 0
var cycles := 0
var profile_cycle := 0
var profile_index := 0
var profile := {}
var profile_metadata := {}
var report: FileAccess
var _start_time := 0
var _last_frame := 0
var _window_sizes := PackedInt64Array()
var _headless := false

func _ready() -> void:
	_headless = DisplayServer.get_name() == "headless"
	if not _headless:
		report = FileAccess.open(REPORT_PATH, FileAccess.WRITE)
		if report == null:
			push_error("Unable to write profile report")
			get_tree().quit(1)
			return
		print("PALIMPSESTO_PROFILE_FILE: " + ProjectSettings.globalize_path(REPORT_PATH))
	_start_time = Time.get_ticks_usec()
	ProfileCatalog.validate()
	_record({"kind": "environment", "route_version": ROUTE_VERSION, "engine": Engine.get_version_info()["string"],
		"renderer": RenderingServer.get_current_rendering_method(), "os": OS.get_name(),
		"gpu": RenderingServer.get_video_adapter_name(), "release": ProjectSettings.get_setting("application/config/version"),
		"headless": _headless, "physics_hz": Engine.physics_ticks_per_second})
	_start_profile()

func _start_profile() -> void:
	profile = ProfileCatalog.PROFILES[profile_index]
	profile_metadata = ProfileCatalog.apply(get_viewport(), profile)
	_last_frame = 0
	_window_sizes.clear()
	var entry := profile_metadata.duplicate()
	entry["kind"] = "profile_start"
	entry["profile_index"] = profile_index
	entry["cycles_per_profile"] = CYCLES_PER_PROFILE
	_record(entry)
	_start_cycle()

func _start_cycle() -> void:
	if is_instance_valid(game):
		remove_child(game)
		game.queue_free()
	game = Game.instantiate()
	game.profiling = true
	game.set_process_input(false)
	add_child(game)
	stage = 0
	_start_stage()

func _start_stage() -> void:
	tick = 0
	var position := Island.point(LOCATIONS[stage], 0.08)
	if stage == 1:
		position = game.sentries[0].position + Vector3(0, 0.08, 1.3)
	game.player.position = position
	game.player.velocity = Vector3.ZERO
	game.player.reset_physics_interpolation()
	game.player.pitch = -0.22
	_record({"kind": "stage", "cycle": cycles, "profile_cycle": profile_cycle,
		"profile": profile["id"], "name": STAGES[stage], "tick": game.ticks,
		"from": [position.x, position.y, position.z], "echoes": game.count_echoes()})

func _physics_process(_delta: float) -> void:
	if not is_instance_valid(game):
		return
	# Timed pans have the same angles on every device even when some frames are dropped.
	var progress := float(tick) / TICKS_PER_STAGE
	game.player.yaw = lerp(-0.55, 0.62, progress) if stage != 2 else PI + progress * 0.35
	if stage == 1 and tick in [24, 62, 100]:
		game._command("attack")
	tick += 1
	if tick < TICKS_PER_STAGE:
		return
	if stage == 1:
		_record({"kind": "combat", "cycle": cycles, "profile_cycle": profile_cycle,
			"profile": profile["id"], "guard_health": game.sentries[0].health})
	stage += 1
	if stage < STAGES.size():
		_start_stage()
		return
	cycles += 1
	profile_cycle += 1
	if profile_cycle < CYCLES_PER_PROFILE:
		_start_cycle()
		return
	profile_cycle = 0
	profile_index += 1
	if profile_index >= ProfileCatalog.PROFILES.size():
		if _headless and "--verify-profile" in OS.get_cmdline_user_args():
			get_tree().quit()
			return
		profile_index = 0
	_start_profile()

func _process(_delta: float) -> void:
	if _headless or report == null:
		return
	var now := Time.get_ticks_usec()
	if _last_frame != 0:
		_window_sizes.append(now - _last_frame)
	_last_frame = now
	if _window_sizes.size() < 120:
		return
	var values := _window_sizes.duplicate()
	values.sort()
	var size := get_viewport().get_visible_rect().size
	_record({"kind": "process_frame_time", "sample_count": values.size(),
		"p50_us": _percentile(values, 0.50), "p95_us": _percentile(values, 0.95),
		"p99_us": _percentile(values, 0.99), "width": size.x, "height": size.y,
		"cycle": cycles, "profile_cycle": profile_cycle, "profile": profile["id"],
		"target_fps": profile["target_fps"], "render_scale": profile["render_scale"],
		"internal_3d_width": profile_metadata["internal_3d_width"],
		"internal_3d_height": profile_metadata["internal_3d_height"], "stage": stage})
	_window_sizes.clear()

func _percentile(values: PackedInt64Array, percentile: float) -> int:
	return values[ceili(values.size() * percentile) - 1]

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_APPLICATION_RESUMED:
		_last_frame = 0
		_window_sizes.clear()

func _record(entry: Dictionary) -> void:
	entry["elapsed_us"] = Time.get_ticks_usec() - _start_time
	if _headless:
		print(JSON.stringify(entry))
	elif report != null:
		report.store_line(JSON.stringify(entry))
		report.flush()

