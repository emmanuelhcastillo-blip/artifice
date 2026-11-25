extends RefCounted

const SURFACE = preload("res://addons/prism/shaders/surface.gdshader")
const HAIR = preload("res://addons/prism/shaders/hair_cards.gdshader")
static var textures: Dictionary = {}
static var materials: Dictionary = {}
static var sphere: SphereMesh

static func material(color: Color, grain: String = "", metal := 0.0, glow := 0.0) -> Material:
	var key := "%s/%s/%s/%s" % [color, grain, metal, glow]
	if materials.has(key):
		return materials[key]
	var result: Material
	if not grain.is_empty():
		var p := ShaderMaterial.new()
		p.shader = SURFACE
		p.set_shader_parameter("base_color", color)
		p.set_shader_parameter("albedo_map", texture(grain))
		p.set_shader_parameter("roughness", 0.88 if metal == 0 else 0.48)
		p.set_shader_parameter("metallic", metal)
		result = p
	else:
		var p := StandardMaterial3D.new()
		p.albedo_color = color
		p.roughness = 0.76
		p.metallic = metal
		if glow > 0:
			p.emission_enabled = true
			p.emission = color
			p.emission_energy_multiplier = glow
		result = p
	materials[key] = result
	return result

static func texture(kind: String) -> ImageTexture:
	if textures.has(kind):
		return textures[kind]
	var image := Image.create(128, 128, false, Image.FORMAT_RGBA8)
	var noise := FastNoiseLite.new()
	noise.seed = 771
	noise.frequency = 0.06
	for y in 128:
		for x in 128:
			var u := float(x) / 128.0
			var v := float(y) / 128.0
			var n := noise.get_noise_2d(x, y)
			var grain := sin(float(x + y * 167) * 89.17) * 0.04
			var tone := 0.78 + n * 0.28 + grain
			var alpha := 1.0
			match kind:
				"weave":
					tone += 0.1 * sin(x * PI / 2.0) * cos(y * PI / 2.0)
				"stone":
					tone -= 0.22 * smoothstep(0.85, 1.0, cos(v * 19.0 + n * 2.4))
				"hair":
					tone = 0.63 + 0.2 * sin(x * 2.7) + n * 0.25
					var edge := sin(v * PI) * 0.34
					alpha = smoothstep(0.0, 0.035, edge - absf(u - 0.5) + n * 0.03)
			image.set_pixel(x, y, Color(tone, tone, tone, alpha))
	image.generate_mipmaps()
	var t := ImageTexture.create_from_image(image)
	textures[kind] = t
	return t

static func part(parent: Node3D, mesh: Mesh, at: Vector3, mat: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = mesh
	node.position = at
	node.material_override = mat
	parent.add_child(node)
	return node

static func orb(parent: Node3D, at: Vector3, size: Vector3, mat: Material) -> MeshInstance3D:
	if sphere == null:
		sphere = SphereMesh.new()
		sphere.radius = 0.5
		sphere.height = 1.0
		sphere.radial_segments = 16
		sphere.rings = 8
	var instance := part(parent, sphere, at, mat)
	instance.scale = size
	return instance

static func box(parent: Node3D, at: Vector3, size: Vector3, mat: Material) -> MeshInstance3D:
	var mesh := BoxMesh.new()
	mesh.size = size
	return part(parent, mesh, at, mat)

static func cylinder(parent: Node3D, at: Vector3, bottom: float, top: float, height: float, sides: int, mat: Material) -> MeshInstance3D:
	var mesh := CylinderMesh.new()
	mesh.bottom_radius = bottom
	mesh.top_radius = top
	mesh.height = height
	mesh.radial_segments = sides
	mesh.rings = 0
	return part(parent, mesh, at, mat)

static func beam(parent: Node3D, a: Vector3, b: Vector3, radius: float, mat: Material) -> MeshInstance3D:
	var node := cylinder(parent, (a + b) * 0.5, radius, radius * 0.77, a.distance_to(b), 7, mat)
	node.quaternion = Quaternion(Vector3.UP, (b - a).normalized())
	return node

static func crystal(parent: Node3D, at: Vector3, radius: float, height: float, mat: Material) -> Node3D:
	var holder := Node3D.new()
	parent.add_child(holder)
	holder.position = at
	cylinder(holder, Vector3(0, height * 0.09, 0), radius * 0.66, radius, height * 0.65, 5, mat)
	cylinder(holder, Vector3(0, height * 0.56, 0), radius, 0, height * 0.31, 5, mat)
	cylinder(holder, Vector3(0, -height * 0.37, 0), 0, radius * 0.66, height * 0.29, 5, mat)
	return holder

static func ring(parent: Node3D, at: Vector3, radius: float, width: float, mat: Material) -> MeshInstance3D:
	var mesh := TorusMesh.new()
	mesh.inner_radius = radius - width
	mesh.outer_radius = radius
	mesh.rings = 32
	mesh.ring_segments = 8
	return part(parent, mesh, at, mat)
