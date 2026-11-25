extends Node3D

const Art = preload("res://game/art.gd")
const Quality = preload("res://addons/prism/quality.gd")
const GROUND = preload("res://game/salt_ground.gdshader")
const FORT = preload("res://media/fort/fort.gltf")
const SHRUB = preload("res://media/shrub/lod.glb")
const SKY = preload("res://game/salt_sky.gdshader")
const WATER = preload("res://addons/prism/shaders/water_mobile.gdshader")

var basalt: Material
var brass: Material
var glass: Material
var pale_glass: Material
var sun: DirectionalLight3D
var beacon: Node3D
var lighthouse_ring: MeshInstance3D
var atlas: Array[Node3D]
var rng := RandomNumberGenerator.new()

static func height_at(x: float, z: float) -> float:
	var edge := Vector2(x / 38.5, z / 34.5).length()
	var rise := sin(x * 0.18 + 0.3) * cos(z * 0.16) * 0.6
	rise += sin((x + z) * 0.41) * 0.19 + cos((z - x) * 0.29) * 0.16
	rise += 1.8 * exp(-(Vector2(x + 13, z + 13).length_squared()) / 113.0)
	return 0.30 + rise - smoothstep(0.76, 1.16, edge) * 5.25

static func point(p: Vector2, lift := 0.0) -> Vector3:
	return Vector3(p.x, height_at(p.x, p.y) + lift, p.y)

func _ready() -> void:
	rng.seed = 78452
	basalt = Art.material(Color("#52685f"), "stone")
	brass = Art.material(Color("#d8a969"), "stone", 0.33)
	glass = Art.material(Color("#60d1b5"), "", 0.12, 0.42)
	pale_glass = Art.material(Color("#ccffcd"), "", 0.03, 0.80)
	_atmosphere()
	_terrain()
	_coast()
	_lighthouse(Vector2(0, -16))
	_camp(Vector2(-7, 8), true)
	_camp(Vector2(9, 7), false)
	_architecture()
	_landmarks()
	_outcrops()
	_reeds()
	_shrubs()

func _atmosphere() -> void:
	var environment := Environment.new()
	environment.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_shader := ShaderMaterial.new()
	sky_shader.shader = SKY
	sky.sky_material = sky_shader
	sky.process_mode = Sky.PROCESS_MODE_QUALITY
	sky.radiance_size = Sky.RADIANCE_SIZE_64
	environment.sky = sky
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color("#b7d9d5")
	environment.ambient_light_energy = 0.48
	environment.fog_enabled = true
	environment.fog_light_color = Color("#a7b7ab")
	environment.fog_density = 0.0085
	environment.fog_sky_affect = 0.1
	var world := WorldEnvironment.new()
	world.environment = environment
	add_child(world)
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-25, -32, 0)
	sun.light_color = Color("#ffe0a9")
	sun.light_energy = 1.05
	sun.shadow_bias = 0.12
	add_child(sun)
	var quality := Quality.new()
	quality.sun = sun
	quality.index = 2
	quality.ceiling = 2
	quality.target = 30 if OS.has_feature("mobile") else 60
	add_child(quality)

func _terrain() -> void:
	var vertices := PackedVector3Array()
	var normals := PackedVector3Array()
	var faces := PackedInt32Array()
	var uvs := PackedVector2Array()
	var tangents := PackedFloat32Array()
	const N := 88
	for z in N + 1:
		for x in N + 1:
			var p := Vector2(x - N / 2.0, z - N / 2.0)
			vertices.append(point(p))
			uvs.append(p * 0.63)
			tangents.append_array(PackedFloat32Array([1, 0, 0, 1]))
			normals.append(Vector3(
				height_at(p.x - 0.15, p.y) - height_at(p.x + 0.15, p.y), 0.30,
				height_at(p.x, p.y - 0.15) - height_at(p.x, p.y + 0.15)
			).normalized())
	for z in N:
		for x in N:
			var a := z * (N + 1) + x
			var b := a + N + 1
			faces.append_array(PackedInt32Array([a, a + 1, b, a + 1, b + 1, b]))
	var geometry := ArrayMesh.new()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = vertices
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_TANGENT] = tangents
	arrays[Mesh.ARRAY_INDEX] = faces
	geometry.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	var material := ShaderMaterial.new()
	material.shader = GROUND
	var maps := {
		"meadow": preload("res://media/0-diff.jpg"), "trail": preload("res://media/1-diff.jpg"), "salt": preload("res://media/2-diff.jpg"),
		"meadow_normal": preload("res://media/0-nor_gl.jpg"), "trail_normal": preload("res://media/1-nor_gl.jpg"),
		"salt_normal": preload("res://media/2-nor_gl.jpg"),
	}
	for channel in maps:
		material.set_shader_parameter(channel, maps[channel])
	var ground := Art.part(self, geometry, Vector3.ZERO, material)
	ground.name = "SaltHeightfield"
	ground.create_trimesh_collision()

func _coast() -> void:
	var surf := PlaneMesh.new()
	surf.size = Vector2(305, 305)
	surf.subdivide_width = 63
	surf.subdivide_depth = 63
	var ocean := ShaderMaterial.new()
	ocean.shader = WATER
	ocean.set_shader_parameter("deep_color", Color("#1d5567"))
	ocean.set_shader_parameter("shallow_color", Color("#569b96"))
	Art.part(self, surf, Vector3(0, -0.85, 0), ocean).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var distant := Art.material(Color("#638686"), "stone")
	for i in 27:
		var a := TAU * i / 27.0 + rng.randf_range(-0.07, 0.07)
		var r := rng.randf_range(57, 110)
		var h := rng.randf_range(4, 33)
		var at := Vector3(cos(a) * r, h * 0.23 - 4, sin(a) * r)
		var rock := Art.cylinder(self, at, rng.randf_range(4.0, 10), rng.randf_range(0.2, 2.8), h, 5, distant)
		rock.rotation.z = rng.randf_range(-0.32, 0.32)

func _architecture() -> void:
	var kit := FORT.instantiate()
	var meshes := {}
	for model: MeshInstance3D in kit.find_children("*", "MeshInstance3D", true, false):
		meshes[str(model.name).replace("modular_fort_01_", "")] = model.mesh
	kit.free()
	_fort_piece(meshes["wall_thin_gate_01"], Vector2(3.8, 6.8), 0.90, PI * 0.5, 0.64)
	_fort_piece(meshes["wall_thin_straight_04"], Vector2(8.25, 7.05), 0.91, PI * 0.5, 0.53)
	_fort_piece(meshes["wall_thin_straight_03"], Vector2(-7.0, 4.0), 0.75, PI * 0.44, 0.60)
	_fort_piece(meshes["tower_round"], Vector2(-23.9, -13.1), 0.58, 0.23)
	_fort_piece(meshes["wall_thick_straight_01"], Vector2(-22.4, -15.8), 0.71, PI * 0.53, 0.57)
	_fort_piece(meshes["wall_thin_gate_01"], Vector2(-12.2, -18.5), 0.85, PI * 0.31, 0.67)
	_fort_piece(meshes["tower_round"], Vector2(24.4, -21.9), 0.55, 0.55)
	_fort_piece(meshes["wall_thin_straight_03"], Vector2(21.1, -20), 0.64, 0.55, 0.68)
	_fort_piece(meshes["wall_thick_end_02"], Vector2(19.2, 20.6), 0.80, 2.6, 0.65)

func _fort_piece(mesh: Mesh, p: Vector2, scale_factor: float, yaw: float, squash := 1.0) -> void:
	var instance := Art.part(self, mesh, point(p, -0.23), null)
	instance.scale = Vector3(scale_factor, scale_factor * squash, scale_factor)
	instance.rotation.y = yaw
	instance.create_trimesh_collision()

func _camp(p: Vector2, veda: bool) -> void:
	var at := point(p)
	var cabin := Node3D.new()
	add_child(cabin)
	cabin.position = at
	cabin.rotation.y = -0.22 if veda else 0.31
	var plank := Art.material(Color("#5b4334"), "weave")
	var fabric := Art.material(Color("#b7755e") if veda else Color("#547d85"), "weave")
	Art.box(cabin, Vector3(0, 0.12, 0), Vector3(4.0, 0.24, 3.0), plank)
	for x in [-1.72, 1.72]:
		for z in [-1.27, 1.2]:
			Art.beam(cabin, Vector3(x, 0, z), Vector3(x, 2.4, z), 0.08, plank)
	for s in [-1, 1]:
		var roof := Art.box(cabin, Vector3(s * 0.94, 2.62, -0.13), Vector3(2.05, 0.055, 3.2), fabric)
		roof.rotation.z = -s * 0.28
		Art.box(cabin, Vector3(s * 1.03, 0.42, -1.09), Vector3(0.76, 0.59, 0.67), basalt)
		Art.crystal(cabin, Vector3(s * 1.55, 1.91, 1.20), 0.093, 0.29, pale_glass)
	for i in 7:
		var vane := Art.box(cabin, Vector3(-1.55 + i * 0.48, 2.22 + 0.12 * sin(i), 1.47), Vector3(0.235, 0.28, 0.035), brass if i % 2 == 0 else fabric)
		vane.rotation.z = 0.17 * sin(i * 2.1)
	for i in 14:
		var angle := TAU * i / 14.0
		Art.cylinder(cabin, Vector3(cos(angle) * 2.75, 0.03, sin(angle) * 2.05), 0.20, 0.23, 0.20, 6, basalt)

func _lighthouse(p: Vector2) -> void:
	var tower := Node3D.new()
	add_child(tower)
	tower.position = point(p)
	for i in 4:
		Art.cylinder(tower, Vector3(0, i * 0.12 - 0.03, 0), 4.3 - i * 0.55, 4.1 - i * 0.55, 0.18, 10, basalt)
	for i in 8:
		var a := TAU * i / 8.0
		var x := cos(a) * 2.56
		var z := sin(a) * 2.56
		var h := 5.8 if i % 2 == 0 else 3.8
		var spire := Art.cylinder(tower, Vector3(x, h * 0.5, z), 0.42, 0.18, h, 5, basalt)
		spire.rotation.z = cos(a) * 0.09
		spire.rotation.x = -sin(a) * 0.09
		Art.crystal(tower, Vector3(x * 0.9, h + 0.36, z * 0.93), 0.16, 0.78, glass)
	for i in 3:
		Art.ring(tower, Vector3(0, 4.0 + i * 0.80, 0), 3.0 - i * 0.41, 0.11, brass)
	lighthouse_ring = Art.ring(tower, Vector3(0, 6.0, 0), 2.32, 0.08, glass)
	lighthouse_ring.rotation = Vector3(0.45, 0, 0.23)
	beacon = Art.crystal(tower, Vector3(0, 5.94, 0), 0.51, 2.25, glass)
	Art.box(tower, Vector3(0, 0.84, 0.15), Vector3(0.56, 0.85, 0.65), basalt)
	Art.crystal(tower, Vector3(0, 1.40, 0.15), 0.16, 0.51, pale_glass)

func _landmarks() -> void:
	var masonry := Art.material(Color("#657873"), "stone")
	var fabric := Art.material(Color("#a86b50"), "weave")
	var wood := Art.material(Color("#574641"), "weave")
	for i in 11:
		var p := Vector2(-20 + i * 0.65, -17.3 + sin(i * 0.2) * 1.7)
		var height := 0.8 + 2.1 * absf(sin(i * 0.64))
		var slab := Art.box(self, point(p, height * 0.45), Vector3(0.61, height, 0.46), masonry)
		slab.rotation.z = cos(i * 0.8) * 0.24
		Art.box(self, point(p, height * 0.83), Vector3(0.68, 0.09, 0.50), brass)
	for i in 22:
		var a := i * 2.399
		var radius := 4.1 + fmod(i * 0.89, 3.0)
		var p := Vector2(17, -13) + Vector2(cos(a), sin(a)) * radius
		var h := rng.randf_range(0.58, 3.3)
		var stone := Art.crystal(self, point(p, h * 0.37), h * 0.14, h, glass if i % 3 else masonry)
		stone.rotation = Vector3(rng.randf_range(-0.31, 0.31), a, rng.randf_range(-0.36, 0.36))
	for i in 9:
		var p := Vector2(22.0 + i * 0.68, 18.4 + sin(i * 0.4))
		var base := point(p)
		var h := 1.0 + sin(i * 0.36) * 1.41
		for side in [-1, 1]:
			var joint := base + Vector3(0, h * 0.44, side * 0.82)
			Art.beam(self, base, joint, 0.095, wood)
			Art.beam(self, joint, base + Vector3(0, h, side * 1.45), 0.10, wood)
	Art.beam(self, point(Vector2(25, 18.6)), point(Vector2(24, 19.5), 5.4), 0.16, wood)
	var torn_sail := Art.box(self, point(Vector2(24.3, 19.4), 3.78), Vector3(2.9, 1.77, 0.048), fabric)
	torn_sail.rotation = Vector3(-0.24, 0.19, -0.27)

func _outcrops() -> void:
	for i in 98:
		var p := Vector2(rng.randf_range(-37, 37), rng.randf_range(-32, 30))
		if absf(p.x) < 5.1 or p.distance_to(Vector2(-7, 8)) < 4.5 or p.distance_to(Vector2(9, 7)) < 4.5:
			continue
		var at := point(p)
		if at.y < -0.77:
			continue
		var height := rng.randf_range(0.3, 1.45)
		var rock := Art.cylinder(self, at + Vector3.UP * height * 0.24, height * 0.54, height * 0.31, height, 5, basalt)
		rock.rotation = Vector3(rng.randf_range(-0.33, 0.33), rng.randf() * TAU, rng.randf_range(-0.34, 0.34))
		if height > 1.13:
			rock.create_trimesh_collision()
		if i % 3 == 0:
			var chip := Art.crystal(self, at + Vector3(0.36, height * 0.42, 0.14), height * 0.11, height * 0.74, glass)
			chip.rotation.z = -0.39

func _reeds() -> void:
	var mesh := PrismGrass.new()
	add_child(mesh)
	mesh.build(rng, height_at)

func _shrubs() -> void:
	var source := SHRUB.instantiate()
	var models := source.find_children("*", "MeshInstance3D", true, false)
	for i in range(39):
		var p := Vector2(rng.randf_range(-35, 35), rng.randf_range(-29, 27))
		if absf(p.x) < 3.7 or height_at(p.x, p.y) < -0.17 or p.distance_to(Vector2(15.6, -11.5)) < 5:
			continue
		for model: MeshInstance3D in models:
			var bush := Art.part(self, model.mesh, point(p, -0.07), null)
			bush.scale = Vector3.ONE * rng.randf_range(0.48, 1.15)
			bush.rotate_y(rng.randf() * TAU)
	source.free()

func _process(delta: float) -> void:
	if beacon == null:
		return
	beacon.rotate_y(delta * 0.42)
	lighthouse_ring.rotation.y += delta * 0.23
	lighthouse_ring.rotation.z = sin(Time.get_ticks_msec() / 980.0) * 0.31

class PrismGrass extends MultiMeshInstance3D:
	func build(seed_random: RandomNumberGenerator, elevation: Callable) -> void:
		var points: Array[Transform3D] = []
		var colors: Array[Color] = []
		for i in 3000:
			var x := seed_random.randf_range(-37, 37)
			var z := seed_random.randf_range(-33, 29)
			var y: float = elevation.call(x, z)
			if y < -0.38 or absf(x - sin(z * 0.27) * 1.5) < 2.35:
				continue
			if sin(x * 0.43) + cos(z * 0.48) < -0.29:
				continue
			var a := seed_random.randf() * TAU
			var scale_factor := seed_random.randf_range(0.42, 1.23)
			var basis := Basis(Vector3.UP, a).scaled(Vector3.ONE * scale_factor)
			points.append(Transform3D(basis, Vector3(x, y - 0.025, z)))
			colors.append(Color("#536948").lerp(Color("#96825b"), seed_random.randf()))
		var mesh_data := ArrayMesh.new()
		var parts := []
		parts.resize(Mesh.ARRAY_MAX)
		parts[Mesh.ARRAY_VERTEX] = PackedVector3Array([
			Vector3(-0.04, 0, 0), Vector3(0.082, 0.40, 0.018), Vector3(0.035, 0, 0),
			Vector3(0, 0, -0.04), Vector3(-0.05, 0.31, -0.072), Vector3(0, 0, 0.045)])
		parts[Mesh.ARRAY_NORMAL] = PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP])
		mesh_data.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, parts)
		var material := StandardMaterial3D.new()
		material.vertex_color_use_as_albedo = true
		material.cull_mode = BaseMaterial3D.CULL_DISABLED
		material_override = material
		multimesh = MultiMesh.new()
		multimesh.transform_format = MultiMesh.TRANSFORM_3D
		multimesh.use_colors = true
		multimesh.mesh = mesh_data
		multimesh.instance_count = points.size()
		for i in points.size():
			multimesh.set_instance_transform(i, points[i])
			multimesh.set_instance_color(i, colors[i])
		cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
