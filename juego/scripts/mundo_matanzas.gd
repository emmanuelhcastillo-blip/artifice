extends Node3D
## Matanzas real: relieve, calles, manzanas y edificios de OpenStreetMap, cargados por teselas.
## Se empieza en el Parque de la Libertad.

var luz: DirectionalLight3D
var entorno: WorldEnvironment
var ciudad: MtzCiudad
var punto_inicio := Vector3(-74.0, 0.0, 47.0)
var mirar_inicio := Vector3(-88.3, 0.0, 32.2)
var _env: Environment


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
	if cam and _env:
		_env.fog_depth_end = cam.far
		_env.fog_depth_begin = cam.far * 0.45
		if ciudad.objetivo == null:
			ciudad._pos = cam.global_position


func _cielo_y_luz() -> void:
	# cielo de día claro, como en las fotos del parque: azul limpio arriba y blanco cálido en el horizonte
	var cielo_mat := ProceduralSkyMaterial.new()
	cielo_mat.sky_top_color = Color(0.16, 0.46, 0.95)
	cielo_mat.sky_horizon_color = Color(0.74, 0.84, 0.95)
	cielo_mat.sky_curve = 0.12
	cielo_mat.ground_horizon_color = Color(0.74, 0.84, 0.95)
	cielo_mat.ground_bottom_color = Color(0.5, 0.52, 0.5)
	cielo_mat.sun_angle_max = 18.0
	cielo_mat.energy_multiplier = 1.15
	var cielo := Sky.new()
	cielo.sky_material = cielo_mat
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = cielo
	# Luz ambiente de color fijo: en algunos teléfonos la del cielo llega en cero y las paredes en sombra salían negras.
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.6, 0.67, 0.84)
	env.ambient_light_sky_contribution = 0.0
	env.ambient_light_energy = 0.72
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
	env.adjustment_saturation = 1.18
	env.adjustment_contrast = 1.06
	_env = env
	entorno = WorldEnvironment.new()
	entorno.environment = env
	add_child(entorno)
	luz = DirectionalLight3D.new()
	# sol bajo y cálido de la tarde, como en el video del parque: sombras largas
	luz.rotation_degrees = Vector3(-38, -35, 0)
	luz.light_color = Color(1.0, 0.87, 0.7)
	luz.light_energy = 1.8
	luz.shadow_enabled = true
	luz.shadow_blur = 1.2
	luz.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	luz.directional_shadow_max_distance = 60.0
	add_child(luz)
