extends Node3D

const Art = preload("res://game/art.gd")
var skeleton := Skeleton3D.new()
var anim := AnimationPlayer.new()
var joints: Dictionary = {}
var kind := "neria"
var phase := 0.0
var action_age := 0.0
var previous := ""
var npc := false

func configure(blueprint: Dictionary) -> void:
	kind = blueprint.get("character", "neria")

func _ready() -> void:
	add_child(skeleton)
	skeleton.name = "Rig"
	npc = kind != "neria"
	_bone("hips", "", Vector3(0, 0.91, 0))
	_bone("spine", "hips", Vector3(0, 0.19, 0))
	_bone("chest", "spine", Vector3(0, 0.26, 0))
	_bone("neck", "chest", Vector3(0, 0.18, 0))
	_bone("head", "neck", Vector3(0, 0.11, 0))
	_bone("scarf", "chest", Vector3(0.02, 0.11, 0.15))
	_bone("scarf_tip", "scarf", Vector3(0.03, -0.24, 0.13))
	for side in [-1, 1]:
		var s := "L" if side < 0 else "R"
		_bone("shoulder" + s, "chest", Vector3(side * 0.23, 0.08, 0))
		_bone("elbow" + s, "shoulder" + s, Vector3(side * 0.065, -0.27, 0))
		_bone("wrist" + s, "elbow" + s, Vector3(0, -0.24, 0))
		_bone("thigh" + s, "hips", Vector3(side * 0.115, -0.02, 0))
		_bone("knee" + s, "thigh" + s, Vector3(0, -0.41, 0))
		_bone("ankle" + s, "knee" + s, Vector3(0, -0.37, 0))
	_build_costume()
	anim.name = "Gestures"
	add_child(anim)
	var library := AnimationLibrary.new()
	var clip := Animation.new()
	clip.length = 0.95
	var track := clip.add_track(Animation.TYPE_ROTATION_3D)
	clip.track_set_path(track, NodePath("Rig:head"))
	clip.rotation_track_insert_key(track, 0.0, Quaternion.IDENTITY)
	clip.rotation_track_insert_key(track, 0.3, Quaternion(Vector3.RIGHT, -0.27))
	clip.rotation_track_insert_key(track, 0.63, Quaternion(Vector3.UP, 0.14))
	clip.rotation_track_insert_key(track, 0.94, Quaternion.IDENTITY)
	library.add_animation("nod", clip)
	anim.add_animation_library("", library)

func _bone(label: String, parent: String, offset: Vector3) -> void:
	var idx := skeleton.get_bone_count()
	skeleton.add_bone(label)
	if not parent.is_empty():
		skeleton.set_bone_parent(idx, skeleton.find_bone(parent))
	var rest := Transform3D(Basis.IDENTITY, offset)
	skeleton.set_bone_rest(idx, rest)
	skeleton.set_bone_pose_position(idx, offset)
	var joint := BoneAttachment3D.new()
	joint.bone_name = label
	skeleton.add_child(joint)
	joints[label] = joint

func _build_costume() -> void:
	var coat_color := Color("#497e77")
	var scarf_color := Color("#f1855d")
	var hair_color := Color("#211b28")
	var skin_color := Color("#b67554")
	match kind:
		"veda":
			coat_color = Color("#884d66")
			scarf_color = Color("#e4b968")
			hair_color = Color("#dedbc5")
			skin_color = Color("#94654f")
		"taro":
			coat_color = Color("#b38c48")
			scarf_color = Color("#55aaac")
			hair_color = Color("#4b242d")
			skin_color = Color("#c79068")
	var cloth := Art.material(coat_color, "weave")
	var leather := Art.material(Color("#37434a"), "weave")
	var boots := Art.material(Color("#332e34"), "weave")
	var trim := Art.material(Color("#d7ac6f"), "stone", 0.45)
	var wrap := Art.material(scarf_color, "weave")
	var skin := Art.material(skin_color)
	var dark := Art.material(hair_color)
	var dome: Node3D = joints.head
	Art.orb(joints.hips, Vector3(0, 0.03, 0.0), Vector3(0.37, 0.34, 0.29), leather)
	Art.orb(joints.spine, Vector3(0, 0.07, 0.0), Vector3(0.39, 0.39, 0.30), cloth)
	Art.orb(joints.chest, Vector3(0, -0.017, 0.0), Vector3(0.48, 0.38, 0.33), cloth)
	Art.orb(joints.hips, Vector3(0, 0.13, 0), Vector3(0.43, 0.105, 0.34), boots)
	Art.box(joints.hips, Vector3(0, 0.13, -0.167), Vector3(0.12, 0.079, 0.03), trim)
	Art.orb(joints.hips, Vector3(0.20, 0.025, 0.08), Vector3(0.17, 0.22, 0.18), boots)
	Art.orb(joints.chest, Vector3(0, 0.132, 0), Vector3(0.34, 0.13, 0.30), wrap)
	Art.orb(joints.neck, Vector3(0, 0.02, 0), Vector3(0.15, 0.22, 0.16), skin)
	Art.orb(dome, Vector3(0, 0.073, -0.015), Vector3(0.30, 0.34, 0.31), skin)
	Art.orb(dome, Vector3(0, 0.008, -0.072), Vector3(0.22, 0.205, 0.24), skin)
	Art.orb(dome, Vector3(0, 0.029, -0.169), Vector3(0.057, 0.084, 0.052), skin)
	Art.orb(dome, Vector3(0, -0.027, -0.164), Vector3(0.073, 0.014, 0.016), Art.material(Color("#69444c")))
	Art.orb(dome, Vector3(0, 0.123, 0.051), Vector3(0.327, 0.294, 0.31), dark)
	Art.orb(dome, Vector3(0.028, 0.184, -0.050), Vector3(0.282, 0.172, 0.30), dark).rotation.z = 0.32
	for side in [-1, 1]:
		var s := "L" if side < 0 else "R"
		Art.orb(dome, Vector3(side * 0.148, 0.065, 0), Vector3(0.061, 0.093, 0.06), skin)
		Art.orb(dome, Vector3(side * 0.154, 0.027, -0.027), Vector3.ONE * 0.035, trim)
		Art.orb(dome, Vector3(side * 0.064, 0.074, -0.158), Vector3(0.055, 0.031, 0.021), Art.material(Color("#f1d7b4")))
		Art.orb(dome, Vector3(side * 0.058, 0.073, -0.169), Vector3(0.026, 0.028, 0.013), Art.material(Color("#234246")))
		Art.orb(dome, Vector3(side * 0.064, 0.104, -0.153), Vector3(0.064, 0.016, 0.022), dark)
		Art.orb(joints["shoulder" + s], Vector3(side * 0.018, -0.102, 0), Vector3(0.198, 0.31, 0.20), cloth)
		Art.orb(joints["shoulder" + s], Vector3(side * 0.014, -0.024, 0), Vector3(0.208, 0.142, 0.22), trim)
		Art.orb(joints["elbow" + s], Vector3(0, -0.09, 0), Vector3(0.135, 0.259, 0.143), leather)
		Art.orb(joints["elbow" + s], Vector3(0, -0.17, -0.004), Vector3(0.147, 0.085, 0.149), trim)
		Art.orb(joints["wrist" + s], Vector3(0, -0.035, 0), Vector3(0.109, 0.128, 0.11), skin)
		Art.orb(joints["thigh" + s], Vector3(0, -0.166, 0), Vector3(0.213, 0.452, 0.233), leather)
		Art.orb(joints["knee" + s], Vector3(0, -0.134, 0), Vector3(0.161, 0.407, 0.176), boots)
		Art.orb(joints["knee" + s], Vector3(0, -0.034, -0.068), Vector3(0.155, 0.138, 0.096), trim)
		Art.orb(joints["ankle" + s], Vector3(0, -0.024, -0.055), Vector3(0.177, 0.135, 0.304), boots)
	_hair(dome, hair_color)
	_weighted_scarf(wrap)
	var buckle := Art.ring(joints.chest, Vector3(-0.127, 0.07, -0.157), 0.06, 0.015, trim)
	buckle.rotation.x = PI * 0.5
	if kind == "neria":
		var weapon: Node3D = joints.wristR
		Art.beam(weapon, Vector3(0, -0.06, 0.07), Vector3(0, -0.06, -0.21), 0.027, boots)
		var edge := Art.crystal(weapon, Vector3(0, -0.06, -0.45), 0.071, 0.50, Art.material(Color("#87ffe5"), "", 0.18, 0.75))
		edge.rotation.x = -PI * 0.5
		Art.box(weapon, Vector3(0, -0.06, -0.216), Vector3(0.18, 0.037, 0.04), trim)

func _hair(dome: Node3D, color: Color) -> void:
	var mat := ShaderMaterial.new()
	mat.shader = Art.HAIR
	mat.set_shader_parameter("strand_map", Art.texture("hair"))
	mat.set_shader_parameter("root_tint", color.lightened(0.06))
	mat.set_shader_parameter("tip_tint", color.lightened(0.29))
	for i in 12:
		var ang := -1.43 + i * 0.259
		var card := PlaneMesh.new()
		card.orientation = PlaneMesh.FACE_Z
		card.size = Vector2(0.105, 0.21 + 0.08 * sin(i))
		var lock := Art.part(dome, card, Vector3(sin(ang) * 0.143, 0.059, cos(ang) * 0.157 + 0.017), mat)
		lock.rotation = Vector3(0.25, ang, -0.28 + 0.055 * i)
		if i % 3 == 0:
			Art.orb(dome, Vector3(sin(ang) * 0.154, 0.015, cos(ang) * 0.146 + 0.024), Vector3(0.084, 0.242, 0.082), Art.material(color.lightened(0.04)))

func _weighted_scarf(mat: Material) -> void:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uv := PackedVector2Array()
	var indices := PackedInt32Array()
	var bones := PackedInt32Array()
	var weights := PackedFloat32Array()
	var root := skeleton.find_bone("scarf")
	var tip := skeleton.find_bone("scarf_tip")
	var base := skeleton.get_bone_global_rest(root).origin
	for i in 11:
		var t := float(i) / 10.0
		var weight := smoothstep(0.25, 0.85, t)
		for k in 2:
			verts.append(base + Vector3((k - 0.5) * (0.16 - t * 0.045) + 0.07 * t, -0.49 * t, 0.28 * t))
			normals.append(Vector3(0, 0.48, 0.87))
			uv.append(Vector2(k, t))
			bones.append_array(PackedInt32Array([root, tip, 0, 0]))
			weights.append_array(PackedFloat32Array([1.0 - weight, weight, 0, 0]))
		if i > 0:
			var a := 2 * (i - 1)
			indices.append_array(PackedInt32Array([a, a + 2, a + 1, a + 1, a + 2, a + 3, a, a + 1, a + 2, a + 1, a + 3, a + 2]))
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uv
	arrays[Mesh.ARRAY_BONES] = bones
	arrays[Mesh.ARRAY_WEIGHTS] = weights
	arrays[Mesh.ARRAY_INDEX] = indices
	var geometry := ArrayMesh.new()
	geometry.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	var scarf := Art.part(self, geometry, Vector3.ZERO, mat)
	scarf.skeleton = scarf.get_path_to(skeleton)
	scarf.skin = skeleton.create_skin_from_rest_transforms()

func _turn(bone: String, rotation_euler: Vector3) -> void:
	skeleton.set_bone_pose_rotation(skeleton.find_bone(bone), Quaternion.from_euler(rotation_euler))

func animate(delta: float, speed: float, action: String, grounded: bool) -> void:
	phase += delta * (2.6 + speed * 1.65)
	var stride := clampf(speed * 0.15, 0.0, 0.87) if grounded else 0.0
	if previous != action:
		previous = action
		action_age = 0.0
	action_age += delta
	var lunge := sin(clampf(action_age / 0.36, 0.0, 1.0) * PI) if action == "strike" else 0.0
	var hips := skeleton.find_bone("hips")
	skeleton.set_bone_pose_position(hips, Vector3(0, 0.906 + absf(sin(phase)) * stride * 0.045, 0))
	_turn("spine", Vector3(0.04 * speed - lunge * 0.21, lunge * -0.64, sin(phase) * stride * 0.054))
	_turn("scarf", Vector3(-0.27 - stride * 0.81 + sin(phase * 0.71) * 0.18, 0.02, -0.12))
	_turn("scarf_tip", Vector3(sin(phase * 1.87) * 0.25, cos(phase * 0.97) * 0.22, 0.08))
	for side in [-1, 1]:
		var s := "L" if side < 0 else "R"
		var gait: float = sin(phase) * side * stride
		_turn("thigh" + s, Vector3(gait if grounded else -0.34 - side * 0.16, 0, side * 0.075))
		_turn("knee" + s, Vector3(maxf(-gait, 0.0) * 0.84 + (0.05 if grounded else 0.48), 0, 0))
		_turn("ankle" + s, Vector3(-gait * 0.3, 0, 0))
		var swing := -gait * 0.75
		var yaw := 0.0
		var elbow := -0.2
		var arm_out: float = side * 0.15
		if lunge > 0.0 and side > 0:
			swing = -lunge * 1.45
			yaw = (action_age - 0.11) * 6.0
			elbow -= 0.45 * lunge
			arm_out += 0.83 * lunge
		_turn("shoulder" + s, Vector3(swing, yaw, arm_out))
		_turn("elbow" + s, Vector3(elbow, 0, 0))

func _process(delta: float) -> void:
	if npc:
		animate(delta, 0, "idle", true)
