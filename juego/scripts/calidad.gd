extends Node
## Calidad gráfica automática.
## Regla del plan: si el juego va lento se recortan primero sombras, distancia y suavizado;
## la resolución de dibujo nunca baja del 85 % de la pantalla.

signal nivel_cambiado(nivel: int)

const NOMBRES := ["mínima", "baja", "media", "alta"]
const ESCALA_MINIMA := 0.6

# nivel -> ajustes
const NIVELES := [
	{"escala": 0.62, "msaa": Viewport.MSAA_2X, "sombras": false, "dist_sombra": 0.0, "lejos": 120.0},
	# en el teléfono de Emmanuel las sombras reales bajaban de 21 a 12 FPS: en baja van las de contacto
	{"escala": 0.75, "msaa": Viewport.MSAA_2X, "sombras": false, "dist_sombra": 0.0, "lejos": 170.0},
	{"escala": 0.9, "msaa": Viewport.MSAA_2X, "sombras": true, "dist_sombra": 45.0, "lejos": 240.0},
	{"escala": 1.0, "msaa": Viewport.MSAA_4X, "sombras": true, "dist_sombra": 70.0, "lejos": 320.0},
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
	Ajustes.cambiado.connect(_al_cambiar_ajustes)
	_al_cambiar_ajustes()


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
	if is_instance_valid(_camara):
		_camara.far = n["lejos"]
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
