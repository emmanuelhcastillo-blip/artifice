extends SceneTree

func _initialize() -> void:
	call_deferred("run")

func run() -> void:
	var main_path: String = ProjectSettings.get_setting("application/run/main_scene")
	var packed := load(main_path) as PackedScene
	if packed == null:
		quit(1)
		return
	var scene := packed.instantiate()
	root.add_child(scene)
	var player := scene.get_node("Traveler") as CharacterBody3D
	var pad := scene.get_node("HUD/TouchPad")
	var events: Array[Dictionary] = []
	scene.gameplay_event.connect(func(event: Dictionary) -> void: events.append(event))
	await _frames(16)
	if not player.is_on_floor() or scene.try_interact():
		_fail("Expected a grounded spawn outside interaction range")
		return
	if not _check_look(scene, player):
		_fail("Camera did not isolate the assigned touch finger")
		return
	scene.get_node("HUD/Jump").pressed.emit()
	await _frames(10)
	if player.is_on_floor() or player.position.y < 0.4:
		_fail("Jump button did not launch the player")
		return
	await _frames(48)
	if not player.is_on_floor() or player.position.y < -0.05:
		_fail("Player did not land on the courtyard floor")
		return
	pad.displaced.emit(Vector2.UP)
	await _frames(36)
	pad.displaced.emit(Vector2.ZERO)
	scene.get_node("HUD/Interact").pressed.emit()
	if events.size() != 1 or scene.get_node("Fragment").visible or scene.try_interact():
		_fail("The fragment should be collected once and delivery should be out of reach")
		return
	pad.displaced.emit(Vector2.UP)
	await _frames(48)
	pad.displaced.emit(Vector2.ZERO)
	if not scene.try_interact() or scene.try_interact() or events.size() != 2:
		_fail("Delivery must succeed once and emit one transfer")
		return
	var delivery: Dictionary = events[1]
	if delivery["schema"] != "nexus.event" or delivery["tick"] <= events[0]["tick"] or delivery["witnesses"] != ["keeper"] or delivery["facts"]["to"] != "keeper":
		_fail("Incorrect transfer event")
		return
	if "--require-nexus" in OS.get_cmdline_user_args() and not _check_nexus(scene, delivery):
		_fail("The composed runtime did not play the delivery, remember the witness or restore replay")
		return
	player.global_position = Vector3(18, -13, 0)
	await _frames(20)
	if not player.is_on_floor() or player.global_position.length() > 0.2 or events.size() != 2:
		_fail("Recovery should restore the player at the checkpoint without changing completed transfers")
		return
	print("Halito: boot, movement, touch camera, jump, delivery and fall recovery passed")
	quit()

func _frames(count: int) -> void:
	for i in range(count):
		await physics_frame

func _check_look(scene: Node, player: CharacterBody3D) -> bool:
	var touch := InputEventScreenTouch.new()
	touch.index = 7
	touch.position = root.get_visible_rect().size * Vector2(0.75, 0.3)
	touch.pressed = true
	scene._unhandled_input(touch)
	var drag := InputEventScreenDrag.new()
	drag.relative = Vector2(60, 10)
	drag.index = 6
	var yaw: float = player.yaw
	var pitch: float = player.pitch
	scene._unhandled_input(drag)
	if player.yaw != yaw:
		return false
	drag.index = touch.index
	scene._unhandled_input(drag)
	var turned: float = player.yaw
	touch.pressed = false
	scene._input(touch)
	scene._unhandled_input(drag)
	var stopped: bool = player.yaw == turned
	player.yaw = yaw
	player.pitch = pitch
	return turned != yaw and stopped

func _check_nexus(scene: Node, delivery: Dictionary) -> bool:
	var id: String = delivery["id"]
	var host: RefCounted = scene.nexus
	if not host.remembers("keeper", id) or host.remembers("bystander", id):
		return false
	if not scene.get_node("HUD/Objective").text.begins_with("Guardián:"):
		return false
	var animation := scene.get_node("Keeper/AnimationPlayer") as AnimationPlayer
	if animation.current_animation != &"nod":
		return false
	animation.advance(0.22)
	if scene.get_node("Keeper").rotation.x < 0.14 or scene.get_node("Bystander").rotation.x != 0.0:
		return false
	var saved: Dictionary = JSON.parse_string(JSON.stringify(host.export_replay()))
	var recovered: RefCounted = host.get_script().new()
	var actors: Array[String] = ["traveler", "keeper", "bystander"]
	recovered.configure("halito", actors)
	if not recovered.restore_replay(saved) or not recovered.remembers("keeper", id) or recovered.remembers("bystander", id) or recovered.ingest(delivery) != "duplicate":
		return false
	print("Nexus: Artifice transfer, Mythos witness and replay, Prism gesture passed")
	return true

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
