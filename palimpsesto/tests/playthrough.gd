extends SceneTree

const Scene = preload("res://game/shore.tscn")
const Island = preload("res://game/island.gd")

var failures: Array[String] = []

func _initialize() -> void:
	_run.call_deferred()

func _run() -> void:
	var game = Scene.instantiate()
	root.add_child(game)
	await _frames(35)
	_check(game.player.is_on_floor(), "terrain collision at spawn")
	_check(game.player.rig.skeleton.get_bone_count() == 19, "humanoid skeleton")
	_check(game.player.rig.get_node("Rig").find_bone("scarf_tip") >= 0, "cloth bone")
	var start: Vector3 = game.player.position
	game._touch(game.hud.stick_center() + Vector2(0, -48), 1, true)
	await _frames(42)
	game._touch(Vector2.ZERO, 1, false)
	_check(start.z - game.player.position.z > 2.5, "touch movement along island")
	_check(game.move_input == Vector2.ZERO, "touch released outside stick")
	var old_yaw: float = game.player.yaw
	var drag := InputEventScreenDrag.new()
	drag.index = 2
	drag.relative = Vector2(58, 0)
	game._touch(Vector2(820, 350), 2, true)
	game._input(drag)
	game._touch(Vector2(878, 350), 2, false)
	_check(game.player.yaw < old_yaw - 0.1, "drag rotates camera")
	var old_height: float = game.player.position.y
	game._touch(game.hud.button_positions().jump, 3, true)
	await _frames(12)
	_check(game.player.position.y > old_height + 0.45, "jump gets off terrain")
	await _frames(50)
	_check(game.player.is_on_floor(), "jump lands")
	game._touch(game.hud.button_positions().dodge, 3, true)
	await _frames(5)
	_check(game.immunity > 0.0 and game.dodge_cd > 0.0, "dodge")
	for i in game.ECHOES.size():
		var point := Island.point(game.ECHOES[i], 0.09)
		game.player.position = point
		game.player.velocity = Vector3.ZERO
		_check(not game.interact(), "guard blocks echo %d" % i)
		var guard = game.sentries[i]
		for hit in 3:
			game.player.position = guard.position + Vector3(0, 0.04, 1.3)
			game.player.velocity = Vector3.ZERO
			game._touch(game.hud.button_positions().attack, 3, true)
			await _frames(31)
			_check(guard.health == 2 - hit, "combat hit %d:%d" % [i, hit])
		game.player.position = point
		game.player.velocity = Vector3.ZERO
		_check(game.interact(), "collect echo %d" % i)
		_check(not game.interact(), "cannot collect twice")
	_check(game.count_echoes() == 3, "all echoes")
	game.player.position = Island.point(Vector2(0, -16))
	_check(game.interact() and game.restored, "restore the lighthouse")
	_check(game.nexus.remembers("veda", "beacon"), "Mythos observed the event")
	_check(not game.nexus.remembers("taro", "beacon"), "Mythos withheld memory from absent witness")
	var replay: Dictionary = JSON.parse_string(JSON.stringify(game.nexus.export_replay()))
	var path := "user://palimpsesto-qa-%d-%d.json" % [OS.get_process_id(), Time.get_ticks_usec()]
	_check(game.write_checkpoint(path), "write a v1-compatible mission checkpoint")
	var restored_game = Scene.instantiate()
	root.add_child(restored_game)
	_check(restored_game.load_checkpoint(path), "round trip replay through the real file")
	_check(restored_game.count_echoes() == 3 and restored_game.restored, "restored gameplay")
	var beacon: Dictionary = replay["events"].back()
	_check(restored_game.nexus.ingest(beacon) == "duplicate", "receipts survive reload")
	var replay_before_rejections: Dictionary = restored_game.nexus.export_replay()
	var wrong := beacon.duplicate(true)
	wrong["version"] = 2
	_check(restored_game.nexus.ingest(wrong) == "rejected", "unsupported version")
	wrong = beacon.duplicate(true)
	wrong["actor"] = "missing"
	_check(restored_game.nexus.ingest(wrong) == "rejected", "unknown actor")
	wrong = beacon.duplicate(true)
	wrong["id"] = "rejected.wrong_world"
	wrong["worldId"] = "another_world"
	_check(restored_game.nexus.ingest(wrong) == "rejected", "event from another world")
	wrong = beacon.duplicate(true)
	wrong["id"] = "rejected.out_of_order"
	wrong["tick"] = int(beacon["tick"]) - 1
	_check(restored_game.nexus.ingest(wrong) == "rejected", "new event predates the last accepted tick")
	_check(restored_game.nexus.export_replay() == replay_before_rejections, "rejected events leave the replay intact")
	_check(not restored_game.nexus.remembers("veda", "rejected.out_of_order"), "rejected event leaves no witness memory")
	_check_optional_cue(restored_game)
	game.player.position = Island.point(game.NPCS["veda"])
	_check(game.interact(), "talk with Veda")
	_check(game.npcs["veda"].anim.current_animation == "nod", "Prism played the gesture")
	await _frames(25)
	_check(game.interact() and game.recipient == "veda", "Veda ending")
	_check(DirAccess.make_dir_absolute(path + ".tmp") == OK, "block the temporary write path")
	_check(not game.write_checkpoint(path), "failed save reports the write failure")
	_check(restored_game.load_checkpoint(path) and restored_game.recipient.is_empty(),
		"failed save leaves the previous primary intact")
	_check(DirAccess.remove_absolute(path + ".tmp") == OK, "clear temporary write blocker")
	_check(game.write_checkpoint(path), "save ending and preserve prior checkpoint")
	_check(restored_game.load_checkpoint(path) and restored_game.recipient == "veda", "load the latest ending")
	var previous_backup := FileAccess.get_file_as_string(path + ".bak")
	var current_primary := FileAccess.get_file_as_string(path)
	_check(not previous_backup.is_empty() and previous_backup != current_primary, "two distinct checkpoint generations")
	_check(DirAccess.make_dir_absolute(path + ".tmp") == OK, "block a later save with two generations")
	_check(not game.write_checkpoint(path), "later staged write fails")
	_check(FileAccess.get_file_as_string(path) == current_primary, "failed write preserves primary bytes")
	_check(FileAccess.get_file_as_string(path + ".bak") == previous_backup, "failed write preserves backup bytes")
	_check(DirAccess.remove_absolute(path + ".tmp") == OK, "clear the later temporary write blocker")
	_check(DirAccess.make_dir_absolute(path + ".bak.tmp") == OK, "block staging the backup")
	_check(not game.write_checkpoint(path), "backup staging failure aborts the save")
	_check(not FileAccess.file_exists(path + ".tmp"), "backup staging failure removes the new temporary file")
	_check(FileAccess.get_file_as_string(path) == current_primary, "backup staging failure preserves primary bytes")
	_check(FileAccess.get_file_as_string(path + ".bak") == previous_backup, "backup staging failure preserves backup bytes")
	_check(DirAccess.remove_absolute(path + ".bak.tmp") == OK, "clear the backup staging blocker")
	var impossible := replay.duplicate(true)
	impossible["events"].remove_at(0)
	_check(not restored_game.restore(impossible), "reject an echo collected before defeating its guard")
	_check(restored_game.recipient == "veda" and restored_game.nexus.remembers("veda", "ending"), "failed restore is transactional")
	var wrong_roster := replay.duplicate(true)
	wrong_roster["actors"].append("stranger")
	_check(not restored_game.restore(wrong_roster), "reject unrelated actors in a game save")
	var broken := FileAccess.open(path, FileAccess.WRITE)
	if broken != null:
		broken.store_string('{"events":[')
		broken.close()
	_check(broken != null and restored_game.load_checkpoint(path), "recover from interrupted or invalid primary")
	_check(restored_game.recipient.is_empty() and restored_game.restored and restored_game.count_echoes() == 3,
		"backup rolls back gameplay and Mythos together")
	_check(not restored_game.nexus.remembers("veda", "ending"), "backup does not retain later witness memory")
	restored_game.player.position = Island.point(restored_game.NPCS["taro"])
	_check(restored_game.interact(), "talk with Taro")
	_check(restored_game.npcs["taro"].anim.current_animation.is_empty(), "no false Prism gesture")
	await _frames(25)
	_check(restored_game.interact() and restored_game.recipient == "taro", "Taro ending")
	_check(restored_game.write_checkpoint(path), "save again after backup recovery")
	_check(game.restore(JSON.parse_string(FileAccess.get_file_as_string(path + ".bak"))) and game.recipient.is_empty(),
		"save after recovery leaves the good backup intact")
	for suffix in ["", ".bak", ".tmp", ".bak.tmp"]:
		if FileAccess.file_exists(path + suffix):
			DirAccess.remove_absolute(path + suffix)
	if failures.is_empty():
		print("PALIMPSESTO_TEST_OK: touch, camera, physics, combat, 3 echoes, replay, checkpoint recovery, gesture, 2 endings")
	else:
		for failure in failures:
			push_error(failure)
	game.queue_free()
	restored_game.queue_free()
	await _frames(2)
	quit(0 if failures.is_empty() else 1)

func _check_optional_cue(game: Node3D) -> void:
	var replay: Dictionary = game.nexus.export_replay()
	var position_before: Vector3 = game.player.position
	var veda: AnimationPlayer = game.npcs["veda"].anim
	var taro: AnimationPlayer = game.npcs["taro"].anim
	var options := {"fallback": "acknowledge", "intensity": 0.4, "duration": 1.2}
	_check(game.nexus.request_gesture_result("taro", "beacon", "unmapped", options) == &"no_memory",
		"authority result identifies absent narrative memory")
	_check(game.nexus.request_gesture_result("veda", "beacon", "unmapped", options) == &"applied",
		"authority result identifies applied presentation")
	_check(veda.current_animation == &"nod" and taro.current_animation.is_empty(), "fallback affects only the witness")
	veda.advance(0.6)
	_check(is_equal_approx(veda.current_animation_position, 0.475), "fallback uses requested duration")
	_check(game.nexus.request_gesture_result("veda", "beacon", "acknowledge", {"duration": -1}) == &"rejected",
		"authority result identifies rejected presentation")
	var prism = game.nexus._prism
	game.nexus._prism = null
	_check(game.nexus.request_gesture_result("veda", "beacon", "acknowledge") == &"presentation_unavailable",
		"authority result identifies unavailable presentation")
	_check(not game.nexus.request_gesture("veda", "beacon", "acknowledge"), "legacy boolean remains false without Prism")
	game.nexus._prism = prism
	_check(game.nexus.export_replay() == replay, "presentation preserves canon")
	_check(game.player.position == position_before and game.count_echoes() == 3 and game.restored and game.recipient.is_empty(),
		"presentation preserves mission progress and player position")
	if failures.is_empty():
		print("PALIMPSESTO_AUTHORITY_DIVERGENCE_OK: no_memory, applied, rejected, presentation_unavailable")

func _check(condition: bool, description: String) -> void:
	if not condition:
		failures.append(description)

func _frames(total: int) -> void:
	for i in total:
		await physics_frame
