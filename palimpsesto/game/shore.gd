extends Node3D

const Art = preload("res://game/art.gd")
const Island = preload("res://game/island.gd")
const Rig = preload("res://game/scripts/actors/salt_rig.gd")
const Traveler = preload("res://game/scripts/player/traveler.gd")
const NexusHost = preload("res://game/scripts/core/nexus_host.gd")
const Story = preload("res://game/story.gd")
const Expedition = preload("res://game/expedition.gd")
const MythosDialogue = preload("res://addons/mythos/mythos_bridge.gd")
const AnimationBudget = preload("res://addons/prism/motion/animation_budget.gd")
const HUD = preload("res://game/hud.gd")
const WORLD := "vidrio"
const PLAYER := "neria"
const SAVE := "user://palimpsesto-v2.json"
const NPCS := {"veda": Vector2(-5, 7), "taro": Vector2(7, 7)}
const ACTORS: Array[String] = ["neria", "veda", "taro", "warden"]

var island: Node3D
var player: CharacterBody3D
var hud: Control
var nexus := NexusHost.new()
var npcs: Dictionary = {}
var expedition: Node3D
var dialogue := MythosDialogue.new()
var conversation_actor := ""
var conversation_ready := 0
var animation_budget := AnimationBudget.new()
var ticks := 0
var health := 5
var restored := false
var ending := ""
var recipient := ""
var message := ""
var speaker := ""
var message_left := 0.0
var attack_cd := 0.0
var attack_timer := -1.0
var dodge_cd := 0.0
var immunity := 0.0
var pointer := -1
var look_pointer := -1
var move_input := Vector2.ZERO
var mouse_looking := false
var effects: Array[Dictionary] = []
var audio: Dictionary = {}

func _ready() -> void:
	island = Island.new()
	add_child(island)
	player = Traveler.new()
	player.rig_script = Rig
	player.position = Island.point(Vector2(0, 15), 0.10)
	add_child(player)
	player.enabled = true
	player.shoulder.spring_length = 4.80
	player.camera.fov = 59
	player.pitch = -0.205
	animation_budget.observer = player
	animation_budget.profile = 2
	add_child(animation_budget)
	player.damaged.connect(func(_impact: float) -> void: _hurt())
	nexus.configure(WORLD, ACTORS)
	dialogue.load_bundle(FileAccess.get_file_as_string("res://game/quests/vidrio.json"))
	for actor in NPCS:
		var person := Rig.new()
		person.configure({"character": actor})
		person.position = Island.point(NPCS[actor], 0.01)
		person.rotation.y = PI - (0.45 if actor == "veda" else -0.45)
		add_child(person)
		npcs[actor] = person
		nexus.bind_gestures(actor, person.anim, {"acknowledge": "nod"})
		animation_budget.register_visual(person.anim, person)
		person.anim.animation_finished.connect(func(clip: StringName) -> void:
			if clip == &"nod":
				person.anim.play("idle", 0.2)
		)
		_label(person, Vector3(0, 2.25, 0), actor.capitalize(), Color("#ffdaa1"))
	expedition = Expedition.new()
	expedition.game = self
	add_child(expedition)
	_label(self, Island.point(Vector2(0, -16), 7.85), "Faro de Vidrio", Color("#d4fff2"))
	var layer := CanvasLayer.new()
	add_child(layer)
	hud = HUD.new()
	hud.game = self
	hud.touch = OS.has_feature("mobile") or "--touch" in OS.get_cmdline_user_args()
	layer.add_child(hud)
	if not "--qa" in OS.get_cmdline_user_args():
		_load_game()
	_say("NERIA", "El faro lleva tres noches apagado. Veda y Taro me esperan al otro lado del arco.", 6.0)
	_prepare_sounds()
	print("PALIMPSESTO_READY")

func _label(parent: Node3D, at: Vector3, value: String, color: Color) -> Label3D:
	var label := Label3D.new()
	label.text = value
	label.modulate = color
	label.outline_modulate = Color("#192f32")
	label.outline_size = 9
	label.font_size = 30
	label.pixel_size = 0.009
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	label.position = at
	parent.add_child(label)
	return label

func _physics_process(delta: float) -> void:
	if not ending.is_empty():
		return
	ticks += 1
	message_left = maxf(0.0, message_left - delta)
	if message_left == 0.0 and conversation_actor.is_empty():
		message = ""
	var keys := Vector2(
		int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)),
		int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W))
	)
	player.controls = (keys + move_input).limit_length()
	if not conversation_actor.is_empty() and not _near(npcs[conversation_actor].position, 3.65):
		conversation_actor = ""
		message = ""
	attack_cd = maxf(0.0, attack_cd - delta)
	dodge_cd = maxf(0.0, dodge_cd - delta)
	immunity = maxf(0.0, immunity - delta)
	if attack_timer >= 0.0:
		attack_timer -= delta
		if attack_timer <= 0.0:
			_resolve_strike()
	if not player.position.is_finite() or player.position.y < -1.32:
		_return_to_shore("La marea te dejó en tierra firme.")
	if expedition.advance(delta):
		_hurt()

func _process(delta: float) -> void:
	for i in range(effects.size() - 1, -1, -1):
		var effect := effects[i]
		var node: Node3D = effect["node"]
		effect["life"] -= delta
		node.scale *= pow(effect["speed"], delta)
		if effect["life"] <= 0:
			node.queue_free()
			effects.remove_at(i)

func _input(event: InputEvent) -> void:
	if hud == null:
		return
	if event is InputEventKey and event.pressed and not event.echo:
		match event.physical_keycode:
			KEY_F: _command("attack")
			KEY_SPACE: _command("jump")
			KEY_SHIFT: _command("dodge")
			KEY_E: _command("act")
			KEY_R:
				if not ending.is_empty(): _restart()
			KEY_Q: player.aim(Vector2(113, 0))
			KEY_C: player.aim(Vector2(-113, 0))
	if event is InputEventScreenTouch:
		_touch(event.position, event.index, event.pressed)
	elif event is InputEventScreenDrag:
		if event.index == pointer:
			_move_stick(event.position)
		elif event.index == look_pointer:
			player.aim(event.relative)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		mouse_looking = event.pressed
		if event.pressed and not ending.is_empty(): _restart()
	elif event is InputEventMouseMotion and mouse_looking:
		player.aim(event.relative)

func _touch(at: Vector2, id: int, pressed: bool) -> void:
	if not pressed:
		if pointer == id:
			pointer = -1
			hud.stick = Vector2.ZERO
			move_input = Vector2.ZERO
		if look_pointer == id:
			look_pointer = -1
		return
	if not ending.is_empty():
		_restart()
		return
	if at.distance_to(hud.stick_center()) < 95.0 and pointer < 0:
		pointer = id
		_move_stick(at)
		return
	for action in hud.button_positions():
		var radius := 55.0 if action == "attack" else 46.0
		if at.distance_to(hud.button_positions()[action]) < radius:
			_command(action)
			return
	if at.x > hud.size.x * 0.43 and look_pointer < 0:
		look_pointer = id

func _move_stick(at: Vector2) -> void:
	hud.stick = ((at - hud.stick_center()) / 50.0).limit_length()
	move_input = hud.stick
	if move_input.length() < 0.15:
		move_input = Vector2.ZERO

func _command(command: String) -> void:
	if not ending.is_empty():
		return
	if not conversation_actor.is_empty() and command in ["act", "attack"]:
		_choose_dialogue(0 if command == "act" else 1)
		return
	match command:
		"attack":
			if attack_cd == 0.0:
				attack_cd = 0.44
				attack_timer = 0.12
				player.perform("strike", 0.48)
				_sound("slash")
		"jump": player.jump_requested = true
		"dodge":
			if dodge_cd == 0.0 and player.is_on_floor():
				dodge_cd = 0.76
				immunity = maxf(immunity, 0.3)
				player.dodge_requested = true
				player.perform("dodge", 0.42)
				_sound("slash")
		"act": interact()

func _resolve_strike() -> void:
	_pulse(player.position + Vector3.UP * 0.82, Color("#9af7db"), 0.61)
	expedition.strike()

func _hurt() -> void:
	if immunity > 0.0:
		return
	immunity = 0.86
	health -= 1
	_sound("damage")
	_pulse(player.position + Vector3.UP * 0.68, Color("#f77e5d"), 0.44)
	if health < 1:
		_return_to_shore("Has vuelto a la orilla. Conservas los ecos recuperados.")

func _return_to_shore(note: String) -> void:
	health = 5
	immunity = 1.0
	player.position = Island.point(Vector2(0, 15), 0.1)
	player.velocity = Vector3.ZERO
	player.reset_physics_interpolation()
	player.yaw = 0.0
	player.pitch = -0.24
	_say("NERIA", note, 4.0)

func _near(at: Vector3, radius: float = 2.56) -> bool:
	return player.position.distance_squared_to(at) < radius * radius

func interact() -> bool:
	if expedition.interact():
		return true
	if _near(Island.point(Vector2(0, -16)), 3.15) and not restored:
		if count_echoes() < 3:
			_say("FARO", "La cerradura pide un sello, una señal y el permiso del custodio.", 4.5)
			return true
		if not _event("beacon", "world.changed", ["veda"], {"state": "relit"}):
			return false
		_relight()
		_sound("echo")
		_say("FARO DE VIDRIO", "Solo queda una voz. Veda y Taro la esperan en la orilla.", 6.0)
		_save_game()
		return true
	for actor in NPCS:
		if _near(npcs[actor].position):
			_open_dialogue(actor)
			return true
	return false

func _open_dialogue(actor: String) -> void:
	conversation_actor = actor
	conversation_ready = ticks + 24
	dialogue.current = actor + ("_final" if restored else "_intro")
	dialogue.flags["can_offer"] = restored
	var toward: Vector3 = player.position - npcs[actor].position
	npcs[actor].rotation.y = atan2(-toward.x, -toward.z)
	if nexus.remembers(actor, "beacon"):
		nexus.request_gesture(actor, "beacon", "acknowledge")
	_show_dialogue(actor)

func _show_dialogue(actor: String) -> void:
	var lines := dialogue.lines()
	if not lines.is_empty():
		var line: Dictionary = lines[0]
		_say(line["speaker"].to_upper(), line["text"], 26.0 if not conversation_actor.is_empty() else 8.0)
	elif not actor.is_empty():
		message = ""

func dialogue_options() -> Array:
	return [] if conversation_actor.is_empty() else dialogue.choices()

func _choose_dialogue(index: int) -> void:
	if ticks < conversation_ready:
		return
	var options := dialogue_options()
	if index >= options.size():
		return
	var actor := conversation_actor
	var choice: Dictionary = options[index]
	if not dialogue.choose(choice["id"]):
		return
	conversation_actor = ""
	if choice["id"] == "give":
		var selected: String = dialogue.flags["recipient"]
		if _event("ending", "quest.action", [actor], {"recipient": selected}):
			_finish(selected)
			_save_game()
			_sound("echo")
	elif choice["id"] == "ask":
		_event("advice." + actor, "interaction", [actor], {"option": choice["id"]})
	_show_dialogue(actor)

func _event(id: String, type: String, witnesses: Array, facts: Dictionary) -> bool:
	return nexus.ingest({"schema": "nexus.event", "version": 1, "source": "artifice",
		"worldId": WORLD, "id": id, "type": type, "tick": ticks, "actor": PLAYER,
		"witnesses": witnesses, "facts": facts}) == "accepted"

func _relight() -> void:
	restored = true
	island.beacon.scale = Vector3.ONE * 1.65
	var light := OmniLight3D.new()
	light.light_color = Color("#caffbf")
	light.omni_range = 21.0
	light.light_energy = 2.25
	island.beacon.add_child(light)
	_pulse(island.beacon.global_position, Color("#baffd1"), 3.8)

func _finish(actor: String) -> void:
	recipient = actor
	ending = Story.ENDINGS[actor][0]
	player.enabled = false

func ending_detail() -> String:
	return Story.ENDINGS[recipient][1] if Story.ENDINGS.has(recipient) else ""

func count_echoes() -> int:
	return int(expedition.seals[0]) + int(expedition.seals[1]) + int(expedition.seals[2])

func objective() -> String:
	if restored:
		return "Elige quién conserva la memoria"
	if count_echoes() == 3:
		return "Enciende el Faro de Vidrio"
	return "Consigue el sello, la señal y el permiso"

func context_caption() -> String:
	if not conversation_actor.is_empty():
		return ""
	var caption: String = expedition.caption()
	if not caption.is_empty():
		return caption
	if not restored and _near(Island.point(Vector2(0, -16)), 3.15):
		return "Encender el faro" if count_echoes() == 3 else "Examinar el faro"
	for actor in NPCS:
		if _near(npcs[actor].position):
			return "Hablar con %s" % actor.capitalize()
	return ""

func map_points() -> Array[Dictionary]:
	var points: Array[Dictionary] = expedition.map_points()
	points.append({"pos": Vector2(0, -16), "active": count_echoes() == 3 and not restored})
	for actor in NPCS:
		points.append({"pos": NPCS[actor], "active": restored})
	return points

func _say(actor: String, line: String, duration: float) -> void:
	speaker = actor
	message = line
	message_left = duration

func _pulse(at: Vector3, color: Color, radius: float) -> void:
	var ring := Art.ring(self, at, radius, minf(radius * 0.16, 0.09), Art.material(color, "", 0, 0.92))
	ring.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	effects.append({"node": ring, "life": 0.35, "speed": 12.5})

func _save_game() -> void:
	if "--qa" in OS.get_cmdline_user_args():
		return
	var file := FileAccess.open(SAVE + ".tmp", FileAccess.WRITE)
	if file == null:
		return
	file.store_string(JSON.stringify(nexus.export_replay()))
	file.close()
	DirAccess.rename_absolute(SAVE + ".tmp", SAVE)

func _load_game() -> void:
	if FileAccess.file_exists(SAVE):
		var replay: Variant = JSON.parse_string(FileAccess.get_file_as_string(SAVE))
		restore(replay)

func restore(replay: Variant) -> bool:
	if not replay is Dictionary or not replay.get("events") is Array:
		return false
	if not nexus.restore_replay(replay):
		return false
	for event in replay["events"]:
		ticks = maxi(ticks, int(event["tick"]))
		var identifier: String = event["id"]
		if identifier == "beacon" and not restored:
			_relight()
		elif identifier == "ending" and NPCS.has(event["facts"].get("recipient")):
			_finish(event["facts"]["recipient"])
		else:
			expedition.replay_event(identifier, event["facts"])
	return true

func _restart() -> void:
	if not "--qa" in OS.get_cmdline_user_args() and FileAccess.file_exists(SAVE):
		DirAccess.remove_absolute(SAVE)
	get_tree().reload_current_scene()

func _prepare_sounds() -> void:
	var tones := {"echo": [262.0, 392.0, 523.0, 660.0], "hit": [76.0, 195.0], "slash": [106.0, 226.0], "damage": [69.0, 88.0]}
	for id in tones:
		var seconds := 0.84 if id == "echo" else 0.21
		var stream := AudioStreamWAV.new()
		stream.mix_rate = 22050
		stream.format = AudioStreamWAV.FORMAT_16_BITS
		var bytes := PackedByteArray()
		var samples := int(seconds * stream.mix_rate)
		bytes.resize(samples * 2)
		for i in samples:
			var t := float(i) / stream.mix_rate
			var sample := 0.0
			for j in tones[id].size():
				var f: float = tones[id][j]
				var age: float = t - (0.065 * j if id == "echo" else 0)
				if age >= 0:
					var envelope := minf(1.0, age * 320.0) * exp(-age * (5.0 if id == "echo" else 24.0))
					sample += sin(TAU * f * age * (1.0 - 0.5 * age)) * envelope * 2400.0
			bytes.encode_s16(i * 2, int(sample))
		stream.data = bytes
		audio[id] = stream

func _sound(id: String) -> void:
	var out := AudioStreamPlayer.new()
	out.stream = audio[id]
	out.volume_db = -4.0
	add_child(out)
	out.finished.connect(out.queue_free)
	out.play()

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		move_input = Vector2.ZERO
		pointer = -1
		look_pointer = -1
		mouse_looking = false
		if is_instance_valid(hud):
			hud.stick = Vector2.ZERO
