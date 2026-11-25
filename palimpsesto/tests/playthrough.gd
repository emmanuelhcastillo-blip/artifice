extends SceneTree

const Scene = preload("res://game/shore.tscn")
const Island = preload("res://game/island.gd")
const Expedition = preload("res://game/expedition.gd")
var failures: Array[String] = []

func _initialize() -> void:
	_run.call_deferred()
	create_timer(90).timeout.connect(func() -> void: quit(1))

func _run() -> void:
	var game = Scene.instantiate()
	root.add_child(game)
	await _frames(36)
	_check(game.player.is_on_floor(), "terrain collision")
	_check_skin(game)
	var start: Vector3 = game.player.position
	game._touch(game.hud.stick_center() + Vector2(0, -48), 1, true)
	await _frames(35)
	game._touch(Vector2.ZERO, 1, false)
	_check(start.z - game.player.position.z > 2.3, "touch movement")
	_check(game.player.rig.locomotion.state == 2, "Prism run state")
	_check(game.move_input == Vector2.ZERO, "release outside stick")
	await _frames(16)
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
	await _frames(13)
	_check(game.player.position.y > old_height + 0.45, "jump gets off terrain")
	await _frames(51)
	_check(game.player.is_on_floor(), "jump lands")
	game._touch(game.hud.button_positions().dodge, 3, true)
	await _frames(5)
	_check(game.immunity > 0.0 and game.dodge_cd > 0.0, "dodge enables evasion")
	_place(game, Island.point(game.NPCS["taro"]))
	_check(game.interact() and game.dialogue_options().size() == 2, "Mythos authored options")
	await _frames(25)
	game._command("act")
	_check(game.dialogue.current == "taro_truce" and game.nexus.remembers("taro", "advice.taro"), "advice branch")

	_place(game, Island.point(Expedition.ARCHIVE))
	_check(game.interact() and not game.expedition.seals[0], "archive initially locked")
	_place(game, Island.point(Expedition.WORKBENCH))
	_check(game.interact() and not game.expedition.available.has("resonator"), "requires both materials")
	for position in Expedition.PARTS:
		_place(game, Island.point(position))
		_check(game.interact(), "collect ingredient")
	_place(game, Island.point(Expedition.WORKBENCH))
	_check(game.interact() and game.expedition.available.has("resonator"), "Artifice fusion unlock")
	var forge_event: Dictionary = game.nexus.export_replay()["events"].back()
	_check(forge_event["id"] == "forge" and forge_event["facts"]["strength"] > 15.0, "fusion stats recorded")
	_place(game, Island.point(Expedition.ARCHIVE))
	_check(game.interact() and game.expedition.seals[0], "archive seal")

	await _test_garden(game)
	var before_warden: Dictionary = JSON.parse_string(JSON.stringify(game.nexus.export_replay()))
	var combat = Scene.instantiate()
	root.add_child(combat)
	_check(combat.restore(before_warden), "puzzle progress restores into alternate path")
	await _test_duel(combat)
	_check(combat.expedition.seals[2], "duel grants permission")
	_place(game, game.expedition.warden.position + Vector3(0, 0.0, 1.1))
	_check(game.interact() and game.expedition.seals[2], "non-combat route grants permission")
	_check(game.count_echoes() == 3 and combat.count_echoes() == 3, "same quest completion by both routes")
	_place(game, Island.point(Vector2(0, -16)))
	_check(game.interact() and game.restored, "lighthouse activated")
	_check(game.nexus.remembers("veda", "beacon"), "Mythos witness")
	_check(not game.nexus.remembers("taro", "beacon"), "absent actor lacks beacon memory")
	var replay: Dictionary = JSON.parse_string(JSON.stringify(game.nexus.export_replay()))
	var other = Scene.instantiate()
	root.add_child(other)
	_check(other.restore(replay) and other.restored and other.count_echoes() == 3, "round trip replay")
	var beacon: Dictionary = replay["events"].back()
	_check(other.nexus.ingest(beacon) == "duplicate", "receipts survive reload")
	var wrong := beacon.duplicate(true)
	wrong["version"] = 2
	_check(other.nexus.ingest(wrong) == "rejected", "unsupported schema rejected")
	wrong = beacon.duplicate(true)
	wrong["actor"] = "missing"
	_check(other.nexus.ingest(wrong) == "rejected", "unknown actor rejected")
	_place(game, Island.point(game.NPCS["veda"]))
	_check(game.interact() and game.npcs["veda"].anim.current_animation == "nod", "Prism plays witness gesture")
	await _frames(25)
	game._command("act")
	_check(game.recipient == "veda", "Veda ending")
	_place(other, Island.point(other.NPCS["taro"]))
	_check(other.interact() and other.npcs["taro"].anim.current_animation == "idle", "absent witness has no gesture")
	await _frames(25)
	other._command("act")
	_check(other.recipient == "taro", "Taro ending")
	if failures.is_empty():
		print("PALIMPSESTO_TEST_OK: weighted 53-bone rig, morphs, touch, Artifice fusion, platform puzzle, duel, truce, Mythos replay, Prism gesture, 2 endings")
	else:
		for failure in failures:
			push_error(failure)
	game.queue_free()
	combat.queue_free()
	other.queue_free()
	await _frames(3)
	quit(0 if failures.is_empty() else 1)

func _check_skin(game: Node3D) -> void:
	var rig = game.player.rig
	_check(rig.skeleton.get_bone_count() == 53, "53-bone armature")
	var actor_meshes: Array[Node] = rig.avatar.find_children("*", "MeshInstance3D")
	_check(actor_meshes.size() == 4, "body, eyes, outfit and hair")
	for instance: MeshInstance3D in actor_meshes:
		_check(instance.skin != null and instance.skin.get_bind_count() == 53, "skin on " + str(instance.name))
		_check(instance.mesh.get_blend_shape_count() == 12, "morphs on " + str(instance.name))
		if instance.name == &"Artifice_Anatomy_Base" or instance.name == &"male_casualsuit01":
			var arrays := instance.mesh.surface_get_arrays(0)
			var weights: PackedFloat32Array = arrays[Mesh.ARRAY_WEIGHTS]
			var multi := 0
			for i in range(1, weights.size(), 4):
				if weights[i] > 0.03:
					multi += 1
			_check(multi > 500, "weighted joints on " + str(instance.name))
			var morph := instance.find_blend_shape_by_name(&"chin-width-decr")
			_check(morph >= 0 and instance.get_blend_shape_value(morph) > 0.4, "Prism authored morph active")
	var arm: int = rig.skeleton.find_bone("upperarm_r")
	var original: Quaternion = rig.skeleton.get_bone_pose_rotation(arm)
	rig.anim.play("strike")
	rig.anim.advance(0.235)
	var posed: Quaternion = rig.skeleton.get_bone_pose_rotation(arm)
	_check(absf(original.dot(posed)) < 0.97, "attack bends the mesh armature")
	rig.anim.play("idle")

func _test_garden(game: Node3D) -> void:
	var levels: Array[Vector3] = game.expedition.plate_positions
	_place(game, levels[2])
	_check(game.interact() and game.expedition.tuning == 0, "out-of-order plate rejected")
	_place(game, Island.point(Expedition.PLATES[0]))
	_check(not game.interact(), "cannot tune from below")
	var landing := levels[0] + Vector3(0, 0, 1.57)
	_place(game, Island.point(Vector2(landing.x, landing.z)))
	game.player.yaw = 0.0
	await _frames(12)
	game._touch(game.hud.stick_center() + Vector2(0, -36), 1, true)
	game._command("jump")
	await _frames(23)
	game._touch(Vector2.ZERO, 1, false)
	await _frames(30)
	_check(game.player.is_on_floor() and absf(game.player.position.y - levels[0].y) < 0.2, "player jumps onto plate collision")
	for i in levels.size():
		_place(game, levels[i] + Vector3.UP * 0.02)
		_check(game.interact() and game.expedition.tuning == i + 1, "tune plate %d" % i)
	_check(game.expedition.seals[1], "garden signal earned")

func _test_duel(game: Node3D) -> void:
	var warden = game.expedition.warden
	_place(game, warden.position + Vector3(0, 0.05, 1.65))
	game.expedition.strike()
	_check(warden.active and warden.health == 5, "first blow starts duel")
	game.expedition.strike()
	_check(warden.health == 5, "warden guards when ready")
	for strike in 5:
		_place(game, warden.position + Vector3(0, 0.03, 1.64))
		game.immunity = 4.0
		for i in 160:
			if warden.recovering > 0.4 and warden.stagger <= 0.0:
				break
			await physics_frame
		_check(warden.recovering > 0.4, "warden exposes opening")
		game.expedition.strike()
		_check(warden.health == 4 - strike, "counter damages warden")

func _place(game: Node3D, position: Vector3) -> void:
	game.player.position = position
	game.player.velocity = Vector3.ZERO

func _check(condition: bool, description: String) -> void:
	if not condition:
		failures.append(description)

func _frames(total: int) -> void:
	for i in total:
		await physics_frame
