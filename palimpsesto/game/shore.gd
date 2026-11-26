extends Node3D

const Art = preload("res://game/art.gd")
const Island = preload("res://game/island.gd")
const Rig = preload("res://game/scripts/actors/salt_rig.gd")
const Traveler = preload("res://game/scripts/player/traveler.gd")
const NexusHost = preload("res://game/scripts/core/nexus_host.gd")
const Story = preload("res://game/story.gd")
const Skimmer = preload("res://game/skimmer.gd")
const HUD = preload("res://game/hud.gd")
const WORLD := "vidrio"
const PLAYER := "neria"
const SAVE := "user://palimpsesto.json"
const ECHOES := [Vector2(-15, -11), Vector2(17, -13), Vector2(18, 15)]
const ECHO_NAMES := ["El archivo hundido", "Jardín de las agujas", "La orilla muda"]
const NPCS := {"veda": Vector2(-5, 7), "taro": Vector2(7, 7)}
const ACTORS: Array[String] = ["neria", "veda", "taro", "drone0", "drone1", "drone2"]

var island: Node3D
var player: CharacterBody3D
var hud: Control
var nexus := NexusHost.new()
var npcs: Dictionary = {}
var sentries: Array[Node3D] = []
var crystals: Array[Node3D] = []
var signs: Array[Label3D] = []
var collected := [false, false, false]
var ticks := 0
var health := 5
var restored := false
var ending := ""
var recipient := ""
var choice_focus := ""
var confirm_after := 0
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
var _valid_primary_path := ""
var _beacon_light: OmniLight3D
var profiling := false

func _ready() -> void:
	island = Island.new()
	add_child(island)
	player = Traveler.new()
	player.rig_script = Rig
	player.position = Island.point(Vector2(0, 15), 0.10)
	add_child(player)
	player.enabled = true
	player.damaged.connect(func(_impact: float) -> void: _hurt())
	nexus.configure(WORLD, ACTORS)
	for actor in NPCS:
		var person := Rig.new()
		person.configure({"character": actor})
		person.position = Island.point(NPCS[actor], 0.01)
		person.rotation.y = PI - (0.45 if actor == "veda" else -0.45)
		add_child(person)
		npcs[actor] = person
		nexus.bind_gestures(actor, person.anim, {"acknowledge": "nod"})
		_label(person, Vector3(0, 2.25, 0), actor.capitalize(), Color("#ffdaa1"))
	for i in ECHOES.size():
		var point := Island.point(ECHOES[i], 0.02)
		var mat := Art.material(Color("#b1ffe3"), "", 0.12, 0.94)
		var obsidian := Art.material(Color("#526962"), "stone")
		Art.cylinder(self, point, 1.34, 1.24, 0.17, 8, obsidian)
		Art.cylinder(self, point + Vector3.UP * 0.29, 0.47, 0.32, 0.56, 7, obsidian)
		for j in 3:
			var a := TAU * j / 3.0
			var p := point + Vector3(sin(a) * 1.1, 0.34, cos(a) * 1.1)
			Art.crystal(self, p, 0.12, 0.59, mat)
		var crystal := Art.crystal(self, point + Vector3.UP * 1.13, 0.25, 0.87, mat)
		crystals.append(crystal)
		signs.append(_label(self, point + Vector3.UP * 2.2, ECHO_NAMES[i], Color("#f6e9ba")))
		var guard := Skimmer.new()
		guard.phase = 1.83 * i
		guard.position = Island.point(ECHOES[i] + Vector2(1.6, 1.08))
		add_child(guard)
		sentries.append(guard)
	_label(self, Island.point(Vector2(0, -16), 7.85), "Faro de Vidrio", Color("#d4fff2"))
	var layer := CanvasLayer.new()
	add_child(layer)
	hud = HUD.new()
	hud.game = self
	hud.touch = OS.has_feature("mobile") or "--touch" in OS.get_cmdline_user_args()
	layer.add_child(hud)
	if not profiling and not "--qa" in OS.get_cmdline_user_args():
		_load_game()
	_say("NERIA", "El faro lleva tres días llamando con la voz de los ahogados.", 6.0)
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
	if message_left == 0.0:
		message = ""
	var keys := Vector2(
		int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)),
		int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W))
	)
	player.controls = (keys + move_input).limit_length()
	if not choice_focus.is_empty() and not _near(npcs[choice_focus].position, 3.8):
		choice_focus = ""
	attack_cd = maxf(0.0, attack_cd - delta)
	dodge_cd = maxf(0.0, dodge_cd - delta)
	immunity = maxf(0.0, immunity - delta)
	if attack_timer >= 0.0:
		attack_timer -= delta
		if attack_timer <= 0.0:
			_resolve_strike()
	if not player.position.is_finite() or player.position.y < -1.32:
		_return_to_shore("La marea te dejó en tierra firme.")
	for i in sentries.size():
		var guard = sentries[i]
		if guard.advance(delta, player.position, Island.height_at):
			_hurt()
		if is_instance_valid(crystals[i]):
			crystals[i].rotate_y(delta * 0.9)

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
	match command:
		"attack":
			if attack_cd == 0.0:
				attack_cd = 0.44
				attack_timer = 0.12
				player.perform("strike", 0.36)
				_sound("slash")
		"jump": player.jump_requested = true
		"dodge":
			if dodge_cd == 0.0 and player.is_on_floor():
				dodge_cd = 0.76
				immunity = maxf(immunity, 0.3)
				player.dodge_requested = true
				_sound("slash")
		"act": interact()

func _resolve_strike() -> void:
	var target = null
	var nearest := 2.75
	for guard in sentries:
		if guard.health <= 0:
			continue
		var d: float = guard.position.distance_to(player.position)
		if d < nearest:
			nearest = d
			target = guard
	var tint := Color("#9af7db") if target == null else Color("#ffcb78")
	_pulse(player.position + Vector3.UP * 0.68, tint, 0.89)
	if target == null:
		return
	var flat: Vector3 = target.position - player.position
	player.rig.rotation.y = atan2(-flat.x, -flat.z)
	_pulse(target.position + Vector3.UP * 0.96, tint, 0.72)
	_sound("hit")
	if target.hit():
		var index := sentries.find(target)
		_event("guard.%d" % index, "combat.resolved", [], {"target": "drone%d" % index})
		_save_game()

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
	for i in ECHOES.size():
		if collected[i] or not _near(Island.point(ECHOES[i])):
			continue
		if sentries[i].health > 0:
			_say("NERIA", "Ese vigía sigue despierto. Tengo que derribarlo.", 3.5)
			return false
		if not _event("echo.%d" % i, "item.transferred", [], {"from": "altar", "to": PLAYER, "itemId": "echo.%d" % i}):
			return false
		_take(i)
		_sound("echo")
		_say("ECO RECUPERADO", ECHO_NAMES[i], 3.8)
		_save_game()
		return true
	if _near(Island.point(Vector2(0, -16)), 3.3) and not restored:
		if count_echoes() < 3:
			_say("FARO", "Tres cavidades vacías. El vidrio vibra al acercarte.", 3.5)
			return false
		var witnesses: Array = []
		for actor in NPCS:
			if _near(npcs[actor].position, 28.0) and actor == "veda":
				witnesses.append(actor)
		if not _event("beacon", "world.changed", witnesses, {"state": "relit"}):
			return false
		_relight()
		_sound("echo")
		_say("FARO DE VIDRIO", "Solo queda una voz. Dos personas la esperan en la orilla.", 6.0)
		_save_game()
		return true
	for actor in NPCS:
		if not _near(npcs[actor].position):
			continue
		var witness := nexus.remembers(actor, "beacon")
		if restored and choice_focus == actor and ticks >= confirm_after:
			if not _event("ending", "quest.action", [actor], {"recipient": actor}):
				return false
			_finish(actor)
			_save_game()
			_sound("echo")
			return true
		_say(actor.to_upper(), Story.line(actor, count_echoes(), restored, witness), 10.0)
		if witness:
			nexus.request_gesture(actor, "beacon", "acknowledge")
		if restored and choice_focus != actor:
			choice_focus = actor
			confirm_after = ticks + 24
		elif not restored:
			_event("talk.%s.%d" % [actor, ticks], "interaction", [actor], {"scene": "camp"})
		return true
	return false

func _event(id: String, type: String, witnesses: Array, facts: Dictionary) -> bool:
	return nexus.ingest({"schema": "nexus.event", "version": 1, "source": "artifice",
		"worldId": WORLD, "id": id, "type": type, "tick": ticks, "actor": PLAYER,
		"witnesses": witnesses, "facts": facts}) == "accepted"

func _take(index: int) -> void:
	collected[index] = true
	crystals[index].hide()
	signs[index].hide()
	_pulse(crystals[index].position, Color("#acffe3"), 1.13)

func _relight() -> void:
	_set_beacon(true)
	_pulse(island.beacon.global_position, Color("#baffd1"), 3.8)

func _set_beacon(active: bool) -> void:
	if active == restored:
		return
	restored = active
	island.beacon.scale = Vector3.ONE * (1.65 if active else 1.0)
	if not active:
		_beacon_light.queue_free()
		_beacon_light = null
		return
	_beacon_light = OmniLight3D.new()
	_beacon_light.light_color = Color("#caffbf")
	_beacon_light.omni_range = 21.0
	_beacon_light.light_energy = 2.25
	island.beacon.add_child(_beacon_light)

func _finish(actor: String) -> void:
	recipient = actor
	ending = Story.ENDINGS[actor][0]
	player.enabled = false

func ending_detail() -> String:
	return Story.ENDINGS[recipient][1] if Story.ENDINGS.has(recipient) else ""

func count_echoes() -> int:
	return int(collected[0]) + int(collected[1]) + int(collected[2])

func objective() -> String:
	if restored:
		return "Entrega la memoria a Veda o Taro"
	if count_echoes() == 3:
		return "Enciende el Faro de Vidrio"
	return "Derrota a los vigías y recoge sus ecos"

func context_caption() -> String:
	for i in ECHOES.size():
		if not collected[i] and _near(Island.point(ECHOES[i])):
			return "Recoger eco" if sentries[i].health == 0 else "El vigía protege el eco"
	if not restored and _near(Island.point(Vector2(0, -16)), 3.3):
		return "Encender el faro" if count_echoes() == 3 else "Examinar el faro"
	for actor in NPCS:
		if _near(npcs[actor].position):
			return "Entregar memoria a %s" % actor.capitalize() if choice_focus == actor else "Hablar con %s" % actor.capitalize()
	return ""

func map_points() -> Array[Dictionary]:
	var points: Array[Dictionary] = [{"pos": Vector2(0, -16), "active": count_echoes() == 3 and not restored}]
	for i in ECHOES.size():
		if not collected[i]:
			points.append({"pos": ECHOES[i], "active": true})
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
	if profiling or "--qa" in OS.get_cmdline_user_args():
		return
	if not write_checkpoint(SAVE):
		push_warning("No se pudo guardar la partida de Palimpsesto.")

func _load_game() -> void:
	load_checkpoint(SAVE)

func write_checkpoint(path: String) -> bool:
	var staged := path + ".tmp"
	var file := FileAccess.open(staged, FileAccess.WRITE)
	if file == null:
		return false
	file.store_string(JSON.stringify(nexus.export_replay()))
	file.flush()
	var write_error := file.get_error()
	file.close()
	if write_error != OK:
		DirAccess.remove_absolute(staged)
		return false
	# Rotate the previous primary only after the new data has been staged.
	if _valid_primary_path == path and FileAccess.file_exists(path) and not _replace_checkpoint_backup(path):
		DirAccess.remove_absolute(staged)
		return false
	if DirAccess.rename_absolute(staged, path) != OK:
		DirAccess.remove_absolute(staged)
		return false
	_valid_primary_path = path
	return true

func _replace_checkpoint_backup(path: String) -> bool:
	var staged := path + ".bak.tmp"
	if DirAccess.dir_exists_absolute(staged):
		return false
	if DirAccess.copy_absolute(path, staged) == OK and DirAccess.rename_absolute(staged, path + ".bak") == OK:
		return true
	if FileAccess.file_exists(staged):
		DirAccess.remove_absolute(staged)
	return false

func load_checkpoint(path: String) -> bool:
	if _try_checkpoint(path):
		_valid_primary_path = path
		return true
	_valid_primary_path = ""
	return _try_checkpoint(path + ".bak")

func _try_checkpoint(path: String) -> bool:
	if not FileAccess.file_exists(path):
		return false
	var json := JSON.new()
	return json.parse(FileAccess.get_file_as_string(path)) == OK and restore(json.data)

func restore(replay: Variant) -> bool:
	var state := _mission_state(replay)
	if state.is_empty():
		return false
	if not nexus.restore_replay(replay):
		return false
	if not replay["events"].is_empty():
		ticks = maxi(ticks, int(replay["events"].back()["tick"]))
	for i in ECHOES.size():
		var defeated: bool = state["guards"].has(i)
		sentries[i].health = 0 if defeated else 3
		sentries[i].windup = -1.0
		sentries[i].warning_ring.hide()
		sentries[i].visible = not defeated
		collected[i] = state["echoes"].has(i)
		crystals[i].visible = not collected[i]
		signs[i].visible = not collected[i]
	_set_beacon(state["beacon"])
	choice_focus = ""
	if not state["recipient"].is_empty():
		_finish(state["recipient"])
	else:
		recipient = ""
		ending = ""
		player.enabled = true
	return true

func _mission_state(replay: Variant) -> Dictionary:
	if not replay is Dictionary or not replay.get("events") is Array or not replay.get("actors") is Array:
		return {}
	var roster: Array = replay["actors"].duplicate()
	var expected_roster := ACTORS.duplicate()
	if not roster.all(func(actor: Variant) -> bool: return actor is String):
		return {}
	roster.sort()
	expected_roster.sort()
	if roster != expected_roster:
		return {}
	var guards := []
	var echoes := []
	var beacon := false
	var final_actor := ""
	for event in replay["events"]:
		if not event is Dictionary or event.get("actor") != PLAYER or not final_actor.is_empty():
			return {}
		var id: Variant = event.get("id")
		var facts: Variant = event.get("facts")
		var witnesses: Variant = event.get("witnesses")
		if not id is String or not facts is Dictionary or not witnesses is Array:
			return {}
		match event.get("type"):
			"combat.resolved":
				var i := _checkpoint_index(id, "guard")
				if i < 0 or guards.has(i) or not witnesses.is_empty() or facts.get("target") != "drone%d" % i:
					return {}
				guards.append(i)
			"item.transferred":
				var i := _checkpoint_index(id, "echo")
				if not guards.has(i) or echoes.has(i) or not witnesses.is_empty():
					return {}
				if facts.get("from") != "altar" or facts.get("to") != PLAYER or facts.get("itemId") != id:
					return {}
				echoes.append(i)
			"world.changed":
				if id != "beacon" or beacon or echoes.size() != ECHOES.size() or facts.get("state") != "relit":
					return {}
				if witnesses != [] and witnesses != ["veda"]:
					return {}
				beacon = true
			"quest.action":
				var actor: Variant = facts.get("recipient")
				if id != "ending" or not beacon or not NPCS.has(actor) or witnesses != [actor]:
					return {}
				final_actor = actor
			"interaction":
				if beacon or witnesses.size() != 1 or not NPCS.has(witnesses[0]) or facts.get("scene") != "camp":
					return {}
				if not id.begins_with("talk.%s." % witnesses[0]):
					return {}
			_:
				return {}
	return {"guards": guards, "echoes": echoes, "beacon": beacon, "recipient": final_actor}

func _checkpoint_index(id: String, prefix: String) -> int:
	var index := int(id.get_slice(".", 1))
	return index if index in range(ECHOES.size()) and id == "%s.%d" % [prefix, index] else -1

func _restart() -> void:
	if not "--qa" in OS.get_cmdline_user_args():
		for path in [SAVE + ".bak", SAVE]:
			if FileAccess.file_exists(path) and DirAccess.remove_absolute(path) != OK:
				push_warning("No se pudo reiniciar la partida guardada de Palimpsesto.")
				return
	get_tree().reload_current_scene()

func _prepare_sounds() -> void:
	if DisplayServer.get_name() == "headless":
		return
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
	if not audio.has(id):
		return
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
