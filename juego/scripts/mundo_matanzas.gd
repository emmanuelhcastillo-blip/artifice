extends Node3D
## Matanzas real: relieve, calles, manzanas y edificios de OpenStreetMap, cargados por teselas.
## Se empieza en el Parque de la Libertad.

var luz: DirectionalLight3D
var entorno: WorldEnvironment
var ciudad: MtzCiudad
var punto_inicio := Vector3(-74.0, 0.0, 47.0)
var mirar_inicio := Vector3(-88.3, 0.0, 32.2)
var _env: Environment
var _polvo: CPUParticles3D


func _ready() -> void:
	_cielo_y_luz()
	ciudad = MtzCiudad.new()
	ciudad.name = "Ciudad"
	add_child(ciudad)
	ciudad.precargar(punto_inicio, 1)
	punto_inicio.y = MtzDatos.alt(punto_inicio.x, punto_inicio.z) + 0.4


func giro_inicio() -> float:
	var d := mirar_inicio - punto_inicio
	return atan2(-d.x, -d.z)


func camara_menu(cam: Camera3D, ang: float) -> void:
	var c := Vector3(-88.3, MtzDatos.alt(-88.3, 32.2), 32.2)
	var r := 70.0
	cam.position = c + Vector3(sin(ang) * r, 30.0, cos(ang) * r)
	cam.look_at(c + Vector3(0, 4.0, 0))


func seguir(n: Node3D) -> void:
	ciudad.objetivo = n


func _process(_d: float) -> void:
	var cam := get_viewport().get_camera_3d()
	if cam and _polvo:
		# motas de polvo en el aire alrededor de la cámara, solo en calidad media y alta
		_polvo.visible = Calidad.nivel >= 2
		if _polvo.visible:
			_polvo.global_position = cam.global_position + (-cam.global_basis.z) * 4.0
	if cam and _env:
		_env.fog_depth_end = cam.far
		_env.fog_depth_begin = cam.far * 0.45
		if ciudad.objetivo == null:
			ciudad._pos = cam.global_position


func _cielo_y_luz() -> void:
	# cielo de día claro, como en las fotos del parque: azul limpio arriba y blanco cálido en el horizonte
	var cielo_mat := ShaderMaterial.new()
	cielo_mat.shader = load("res://shaders/cielo.gdshader")
	var cielo := Sky.new()
	cielo.sky_material = cielo_mat
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = cielo
	# Luz ambiente de color fijo: en algunos teléfonos la del cielo llega en cero y las paredes en sombra salían negras.
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.7, 0.71, 0.75)
	env.ambient_light_sky_contribution = 0.0
	env.ambient_light_energy = 0.84
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_AGX
	env.tonemap_exposure = 1.12
	env.fog_enabled = true
	env.fog_mode = Environment.FOG_MODE_DEPTH
	env.fog_light_color = Color(0.78, 0.86, 0.95)
	env.fog_density = 1.0
	env.fog_depth_curve = 1.6
	env.fog_depth_begin = 140.0
	env.fog_depth_end = 300.0
	env.fog_sky_affect = 0.0
	env.glow_enabled = true
	env.glow_intensity = 0.3
	env.glow_bloom = 0.03
	env.adjustment_enabled = true
	env.adjustment_saturation = 1.06
	env.adjustment_contrast = 1.06
	_env = env
	entorno = WorldEnvironment.new()
	entorno.environment = env
	add_child(entorno)
	_polvo = CPUParticles3D.new()
	_polvo.name = "Polvo"
	_polvo.amount = 90
	_polvo.lifetime = 9.0
	_polvo.preprocess = 9.0
	_polvo.local_coords = false
	_polvo.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	_polvo.emission_box_extents = Vector3(7, 2.5, 7)
	_polvo.direction = Vector3(0.3, 0.15, 0.1)
	_polvo.spread = 180.0
	_polvo.gravity = Vector3(0, -0.01, 0)
	_polvo.initial_velocity_min = 0.03
	_polvo.initial_velocity_max = 0.12
	_polvo.scale_amount_min = 0.5
	_polvo.scale_amount_max = 1.0
	var mota := QuadMesh.new()
	mota.size = Vector2(0.025, 0.025)
	var mm := StandardMaterial3D.new()
	mm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mm.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	mm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mm.albedo_color = Color(1.0, 0.95, 0.82, 0.35)
	mm.vertex_color_use_as_albedo = false
	mota.material = mm
	_polvo.mesh = mota
	_polvo.position = Vector3(0, 2, 0)
	add_child(_polvo)
	luz = DirectionalLight3D.new()
	# sol bajo y cálido de la tarde, como en el video del parque: sombras largas
	luz.rotation_degrees = Vector3(-38, -35, 0)
	luz.light_color = Color(1.0, 0.965, 0.92)
	luz.light_energy = 1.8
	luz.shadow_enabled = true
	luz.shadow_blur = 1.2
	luz.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	luz.directional_shadow_max_distance = 60.0
	add_child(luz)
