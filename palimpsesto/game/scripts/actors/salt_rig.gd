extends Node3D

const Art = preload("res://game/art.gd")
const MODEL = preload("res://media/siltwalker.glb")
const Locomotion = preload("res://addons/prism/motion/locomotion.gd")
const Morph = preload("res://addons/prism/morph_controller.gd")

const COSTUMES := {
	"neria": [Color("#65a39a"), Color("#e1aa8f"), Color("#eb8a5e"), 0.64, 0.86],
	"veda": [Color("#a373ae"), Color("#b99172"), Color("#e3b99a"), 0.0, 0.82],
	"taro": [Color("#bca164"), Color("#d29c77"), Color("#7ac6c1"), 0.29, 0.11],
	"warden": [Color("#517d90"), Color("#9fb0bb"), Color("#ed8a63"), 0.8, 0.25],
}
const CLIPS := {"idle": 2.6, "walk": 0.92, "run": 0.66, "jump": 0.72, "dodge": 0.44, "strike": 0.60, "nod": 1.25, "stagger": 0.42}
const LIMBS := ["Root", "pelvis", "spine_02", "spine_03", "head", "upperarm_l", "upperarm_r",
	"lowerarm_l", "lowerarm_r", "thigh_l", "thigh_r", "calf_l", "calf_r", "foot_l", "foot_r"]

var skeleton: Skeleton3D
var anim := AnimationPlayer.new()
var locomotion := Locomotion.new()
var kind := "neria"
var prior_action := ""
var gear: Node3D
var avatar: Node3D

func configure(blueprint: Dictionary) -> void:
	kind = blueprint.get("character", "neria")

func _ready() -> void:
	avatar = MODEL.instantiate()
	avatar.rotation.y = PI
	add_child(avatar)
	skeleton = avatar.find_children("*", "Skeleton3D", true, false)[0]
	add_child(anim)
	anim.name = "Gestures"
	var library := AnimationLibrary.new()
	for clip_name in CLIPS:
		library.add_animation(clip_name, _clip(clip_name, CLIPS[clip_name]))
	anim.add_animation_library("", library)
	locomotion.walk_threshold = 0.19
	locomotion.run_threshold = 3.45
	locomotion.walk_reference_speed = 1.85
	locomotion.run_reference_speed = 5.4
	locomotion.configure(anim, &"idle", &"walk", &"run")
	if kind == "warden":
		avatar.scale = Vector3.ONE * 1.13
	_costume()

func _costume() -> void:
	var style: Array = COSTUMES[kind]
	for instance: MeshInstance3D in avatar.find_children("*", "MeshInstance3D", true, false):
		if instance.name == &"low-poly":
			continue
		var material := instance.mesh.surface_get_material(0).duplicate() as StandardMaterial3D
		if instance.name == &"male_casualsuit01":
			material.albedo_color = style[0]
			material.roughness = 0.85
		elif instance.name == &"Artifice_Anatomy_Base":
			material.albedo_color = style[1]
		else:
			material.albedo_color = Color("#ded1b2") if kind == "veda" else Color("#61514f")
			material.roughness = 0.9
		instance.set_surface_override_material(0, material)
		Morph.apply(instance, {
			"chin-width-decr": style[3], "torso-scale-horiz-decr": style[4],
			"nose-scale-horiz-incr": 0.2 if kind == "taro" else 0.0,
			"head-fat-incr": 0.45 if kind == "veda" else 0.0
		})
	var metal := Art.material(Color("#765c3b"), "stone", 0.42)
	var wool := Art.material(style[2], "weave")
	var boot := Art.material(Color("#2f302b"), "weave")
	for side in ["l", "r"]:
		_boot(_mount("foot_" + side), metal)
	var neck := _mount("neck_01")
	Art.orb(neck, Vector3(0, -0.021, 0.002), Vector3(0.219, 0.077, 0.20), wool)
	var chest := _mount("spine_03")
	if kind == "neria":
		var strap := Art.box(chest, Vector3(-0.007, 0.091, -0.120), Vector3(0.047, 0.50, 0.019), boot)
		strap.rotation.z = -0.49
		var bag := Art.box(chest, Vector3(0.14, -0.19, -0.139), Vector3(0.212, 0.19, 0.081), wool)
		bag.rotation.z = -0.14
		Art.orb(chest, Vector3(0.137, -0.136, -0.19), Vector3(0.035, 0.046, 0.024), metal)
	elif kind == "veda":
		Art.ring(chest, Vector3(0.0, 0.20, 0.135), 0.053, 0.012, metal).rotation.x = PI * 0.5
	elif kind == "taro":
		var tube := Art.cylinder(chest, Vector3(-0.15, 0.03, -0.15), 0.053, 0.056, 0.48, 12, metal)
		tube.rotation.z = 0.29
	if kind in ["neria", "warden"]:
		gear = _mount("hand_r")
		var base := Art.material(Color("#43474a"), "stone", 0.22)
		var sharp := Art.material(Color("#83cbbf") if kind == "neria" else Color("#e8b27d"), "", 0.55, 0.21)
		var handle := Node3D.new()
		gear.add_child(handle)
		handle.position = Vector3(0, 0.055, 0.015)
		handle.rotation = Vector3(-0.12, 0, PI - 0.34)
		Art.beam(handle, Vector3(0, -0.12, -0.026), Vector3(0, 0.12, -0.026), 0.026, base)
		Art.box(handle, Vector3(0, 0.12, -0.026), Vector3(0.18, 0.028, 0.052), metal)
		Art.crystal(handle, Vector3(0, 0.34, -0.026), 0.048, 0.44, sharp)

func _boot(parent: Node3D, bridle: Material) -> void:
	var shoe := SurfaceTool.new()
	shoe.begin(Mesh.PRIMITIVE_TRIANGLES)
	# Rear-to-toe sections in the ankle's rest frame.
	var sections := [
		Vector4(-0.081, 0.022, 0.077, 0.043), Vector4(-0.045, 0.057, 0.115, 0.067),
		Vector4(0.005, 0.065, 0.125, 0.067), Vector4(0.074, 0.026, 0.087, 0.073),
		Vector4(0.146, -0.006, 0.057, 0.078), Vector4(0.202, -0.016, 0.042, 0.063),
		Vector4(0.221, -0.025, 0.025, 0.041)
	]
	for band in sections.size() - 1:
		for j in 14:
			for d in [Vector2i(0, 0), Vector2i(0, 1), Vector2i(1, 0), Vector2i(0, 1), Vector2i(1, 1), Vector2i(1, 0)]:
				var i: int = band + d.x
				var circle: int = j + d.y
				var angle := float(circle) / 14.0 * TAU
				var row: Vector4 = sections[i]
				shoe.set_uv(Vector2(float(i) / 6.0, float(circle) / 14.0))
				shoe.add_vertex(Vector3(cos(angle) * row.w, maxf(-0.067, row.y + sin(angle) * row.z), row.x))
	for cap in [0, sections.size() - 1]:
		var row: Vector4 = sections[cap]
		for j in 14:
			shoe.set_uv(Vector2(0.5, 0.5))
			shoe.add_vertex(Vector3(0, row.y, row.x))
			for index in ([j, j + 1] if cap == 0 else [j + 1, j]):
				var angle := float(index) / 14.0 * TAU
				shoe.set_uv(Vector2(cos(angle), sin(angle)) * 0.48 + Vector2.ONE * 0.5)
				shoe.add_vertex(Vector3(cos(angle) * row.w, maxf(-0.067, row.y + sin(angle) * row.z), row.x))
	shoe.generate_normals()
	var mat := StandardMaterial3D.new()
	mat.albedo_texture = Art.texture("weave")
	mat.albedo_color = Color("#4b382d")
	mat.roughness = 0.87
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	Art.part(parent, shoe.commit(), Vector3.ZERO, mat)
	for i in 3:
		var z := 0.049 + 0.032 * i
		var y := 0.116 - 0.023 * i
		Art.beam(parent, Vector3(-0.040, y, z), Vector3(0.042, y - 0.008, z + 0.012), 0.006, bridle)

func _mount(bone_name: String) -> Node3D:
	var attachment := BoneAttachment3D.new()
	attachment.bone_name = bone_name
	skeleton.add_child(attachment)
	var centered := Node3D.new()
	centered.basis = skeleton.get_bone_global_rest(skeleton.find_bone(bone_name)).basis.inverse().orthonormalized()
	attachment.add_child(centered)
	return centered

func _clip(clip_name: String, seconds: float) -> Animation:
	var clip := Animation.new()
	clip.length = seconds
	if clip_name in ["idle", "walk", "run"]:
		clip.loop_mode = Animation.LOOP_LINEAR
	var path := str(get_path_to(skeleton))
	var samples := 17 if clip.loop_mode else 13
	for bone in LIMBS:
		var index := skeleton.find_bone(bone)
		var local_rest := skeleton.get_bone_rest(index)
		var global_rest := skeleton.get_bone_global_rest(index)
		var to_local := global_rest.basis.inverse().orthonormalized()
		var track := clip.add_track(Animation.TYPE_ROTATION_3D)
		clip.track_set_path(track, NodePath(path + ":" + bone))
		var position_track := -1
		if bone == "Root":
			position_track = clip.add_track(Animation.TYPE_POSITION_3D)
			clip.track_set_path(position_track, NodePath(path + ":Root"))
		for i in samples:
			var t := float(i) / float(samples - 1)
			var delta := _pose(clip_name, bone, t)
			var q := Quaternion.from_euler(Vector3(delta.x, delta.y, delta.z))
			var posed := local_rest.basis.orthonormalized() * to_local * Basis(q) * to_local.inverse()
			clip.rotation_track_insert_key(track, t * seconds, posed.get_rotation_quaternion())
			if position_track >= 0:
				clip.position_track_insert_key(position_track, t * seconds, local_rest.origin + Vector3.UP * delta.w)
	return clip

func _pose(clip: String, bone: String, t: float) -> Vector4:
	var side := -1.0 if bone.ends_with("_r") else 1.0
	var stride := 0.54 if clip == "run" else (0.30 if clip == "walk" else 0.0)
	var beat := t * TAU
	var forward := sin(beat) * side * stride
	var bend := smoothstep(0.0, 1.0, sin(t * PI))
	var lift := 0.027 * absf(sin(beat)) if stride > 0.0 else (cos(beat) * 0.008 if clip == "idle" else 0.0)
	var x := 0.0
	var y := 0.0
	var z := 0.0
	match bone:
		"Root":
			if clip in ["strike", "dodge", "jump"]:
				lift = -0.085 * bend
		"pelvis":
			y = sin(beat) * stride * 0.14
		"spine_02", "spine_03":
			x = stride * 0.16
			y = sin(beat) * stride * -0.14
			if clip == "strike":
				y = bend * (0.44 - t * 1.12)
				x = 0.19 * bend
			elif clip == "dodge":
				x = 0.45 * bend
		"head":
			x = 0.33 * bend if clip == "nod" else (0.022 * sin(beat) if clip == "idle" else -0.06)
			if clip == "stagger":
				x = -0.27 * bend
		"upperarm_l", "upperarm_r":
			z = -side * (0.61 + stride * 0.11)
			x = forward * 1.16 + 0.12
			if clip == "strike" and side < 0.0:
				y = bend * (1.65 - t * 3.6)
				x = -bend * 1.06
				z = 0.61 - 0.77 * bend
			elif clip == "nod":
				x -= bend * 0.28
			elif clip == "jump":
				z += side * bend * 0.22
		"lowerarm_l", "lowerarm_r":
			x = -0.44 - stride * (0.38 + 0.55 * absf(forward))
			if clip == "strike" and side < 0.0:
				x -= 0.64 * bend
		"thigh_l", "thigh_r":
			x = -forward
			z = side * 0.038
			if clip in ["dodge", "jump", "strike"]:
				x -= bend * (0.34 if side < 0 else 0.17)
		"calf_l", "calf_r":
			x = maxf(0.0, forward * 1.25) + absf(stride) * 0.19
			if clip in ["jump", "dodge"]:
				x += 0.43 * bend
		"foot_l", "foot_r":
			x = -maxf(0.0, forward * 0.51)
	return Vector4(x, y, z, lift)

func animate(_delta: float, speed: float, action: String, grounded: bool) -> void:
	var request := action if action in ["strike", "dodge", "stagger"] else ("idle" if grounded else "jump")
	if request != "idle":
		if request != prior_action:
			anim.speed_scale = 1.0
			anim.play(request, 0.09)
		prior_action = request
		return
	if prior_action != "idle":
		locomotion.state = -1
		prior_action = "idle"
	locomotion.update_speed(speed)
