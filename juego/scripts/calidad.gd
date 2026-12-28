extends Node
## Calidad gráfica automática.
## Si el juego va lento se recortan primero sombras, distancia y resolución de dibujo.
## En automático el nivel de arranque sale de la gráfica del teléfono: un Adreno 610 (Redmi 15
## 4G) o 619 (Redmi 15 5G) arranca en baja, sin sombras en vivo, que en su pantalla de
## 2340 × 1080 cuestan casi la mitad del cuadro.

signal nivel_cambiado(nivel: int)

const NOMBRES := ["mínima", "baja", "media", "alta"]
const ESCALA_MINIMA := 0.5

# nivel -> ajustes
const NIVELES := [
	{"escala": 0.5, "msaa": Viewport.MSAA_2X, "sombras": false, "dist_sombra": 0.0, "atlas": 1024, "lejos": 110.0},
	# en el teléfono de Emmanuel las sombras reales bajaban de 21 a 12 FPS: en baja van las de contacto
	{"escala": 0.62, "msaa": Viewport.MSAA_2X, "sombras": false, "dist_sombra": 0.0, "atlas": 1024, "lejos": 150.0},
	{"escala": 0.75, "msaa": Viewport.MSAA_2X, "sombras": true, "dist_sombra": 30.0, "atlas": 1024, "lejos": 210.0},
	{"escala": 0.9, "msaa": Viewport.MSAA_2X, "sombras": true, "dist_sombra": 55.0, "atlas": 2048, "lejos": 300.0},
]

var nivel: int = 2
var _luz: DirectionalLight3D
var _camara: Camera3D
var _acumulado := 0.0
var _cuadros := 0
var _lentos_seguidos := 0
var _rapidos_seguidos := 0
var _ultimo_bajon := -100.0
var _activo := false


func _ready() -> void:
	nivel = nivel_de_la_grafica()
	Ajustes.cambiado.connect(_al_cambiar_ajustes)
	_al_cambiar_ajustes()


## Nivel de arranque según la gráfica: los Adreno de gama media y los Mali/PowerVR viejos en baja.
static func nivel_de_la_grafica() -> int:
	var g := RenderingServer.get_video_adapter_name().to_lower()
	if g.contains("adreno"):
		var num := 0
		for parte in g.replace("(tm)", " ").split(" ", false):
			if parte.is_valid_int():
				num = int(parte)
		if num == 0 or num <= 620:
			return 1
		return 2 if num <= 660 else 3
	if g.contains("mali") or g.contains("powervr") or g.contains("img"):
		return 1
	if g.contains("llvmpipe") or g.contains("swiftshader") or g.contains("software"):
		return 2
	return 3


func registrar(luz: DirectionalLight3D, camara: Camera3D) -> void:
	_luz = luz
	_camara = camara
	aplicar()


func cambiar_camara(camara: Camera3D) -> void:
	_camara = camara
	aplicar()


func empezar_medicion(si: bool) -> void:
	_activo = si
	_lentos_seguidos = 0
	_rapidos_seguidos = 0


func _al_cambiar_ajustes() -> void:
	match Ajustes.calidad:
		"baja":
			nivel = 1
		"media":
			nivel = 2
		"alta":
			nivel = 3
		_:
			pass # automático: se queda donde esté
	aplicar()


func aplicar() -> void:
	var n: Dictionary = NIVELES[nivel]
	var vp := get_viewport()
	vp.scaling_3d_scale = max(ESCALA_MINIMA, float(n["escala"]))
	vp.msaa_3d = n["msaa"]
	if is_instance_valid(_luz):
		_luz.shadow_enabled = n["sombras"]
		_luz.directional_shadow_max_distance = n["dist_sombra"]
		_luz.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL if nivel <= 2 else DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
		RenderingServer.directional_shadow_atlas_set_size(int(n["atlas"]), true)
	if is_instance_valid(_camara):
		_camara.far = n["lejos"]
	RenderingServer.global_shader_parameter_set("calidad_sh", 1.0 if nivel >= 2 else 0.0)
	# el brillo (glow) son varias pasadas a pantalla completa: solo en media y alta. La neblina
	# termina justo antes del corte de distancia, así lo lejano se funde en vez de aparecer de golpe.
	for we in get_tree().root.find_children("*", "WorldEnvironment", true, false):
		var env: Environment = (we as WorldEnvironment).environment
		if env == null:
			continue
		env.glow_enabled = nivel >= 2
		env.fog_depth_begin = float(n["lejos"]) * 0.42
		env.fog_depth_end = float(n["lejos"]) * 0.97
	nivel_cambiado.emit(nivel)


func _process(delta: float) -> void:
	if not _activo or Ajustes.calidad != "auto":
		return
	_acumulado += delta
	_cuadros += 1
	if _acumulado < 2.0:
		return
	var fps := _cuadros / _acumulado
	_acumulado = 0.0
	_cuadros = 0
	var ahora := Time.get_ticks_msec() / 1000.0
	if fps < 27.0:
		_lentos_seguidos += 1
		_rapidos_seguidos = 0
		if _lentos_seguidos >= 2 and nivel > 0:
			nivel -= 1
			_ultimo_bajon = ahora
			_lentos_seguidos = 0
			aplicar()
	elif fps > 55.0:
		_rapidos_seguidos += 1
		_lentos_seguidos = 0
		# sube con calma y nunca justo después de haber bajado
		if _rapidos_seguidos >= 4 and nivel < 3 and ahora - _ultimo_bajon > 30.0:
			nivel += 1
			_rapidos_seguidos = 0
			aplicar()
	else:
		_lentos_seguidos = 0
		_rapidos_seguidos = 0


func nombre() -> String:
	return NOMBRES[nivel]
