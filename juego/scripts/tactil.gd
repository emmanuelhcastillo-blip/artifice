extends Control
## Controles táctiles en horizontal, con varios dedos a la vez.
## Izquierda: joystick que nace donde pones el dedo. Derecha: deslizar para mirar.
## Botones propios (no los de Godot) para que un toque nunca mueva la cámara por error.

signal saltar
signal pausa

const RADIO_JOY := 90.0
const ZONA_MUERTA := 0.12

var mover := Vector2.ZERO          # x: derecha, y: adelante (-1..1)
var corriendo := false
var _mirar := Vector2.ZERO          # píxeles acumulados desde la última lectura

var _dedo_joy := -1
var _centro_joy := Vector2.ZERO
var _punta_joy := Vector2.ZERO
var _dedo_mirar := -1
var _ultimo_mirar := Vector2.ZERO
var _botones := {}                  # nombre -> {c: Vector2, r: float, texto: String}
var _dedos_boton := {}              # índice de dedo -> nombre de botón
var _fuente: Font


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_fuente = load("res://recursos/fuentes/BarlowCondensed-Bold.ttf")
	resized.connect(_colocar_botones)
	_colocar_botones()


func leer_mirar() -> Vector2:
	var m := _mirar
	_mirar = Vector2.ZERO
	return m


func _margenes() -> Rect2:
	# zona segura (muesca y barras), pasada a coordenadas de la interfaz
	var tam := get_viewport_rect().size
	var ventana := Vector2(DisplayServer.window_get_size())
	var segura := Rect2(DisplayServer.get_display_safe_area())
	if ventana.x <= 0 or segura.size.x <= 0:
		return Rect2(Vector2.ZERO, tam)
	var k := tam / ventana
	return Rect2(segura.position * k, segura.size * k).intersection(Rect2(Vector2.ZERO, tam))


func _colocar_botones() -> void:
	var z := _margenes()
	var abajo_der := z.position + z.size
	_botones = {
		"saltar": {"c": abajo_der - Vector2(120, 120), "r": 62.0, "texto": "SALTAR"},
		"correr": {"c": abajo_der - Vector2(270, 82), "r": 46.0, "texto": "CORRER"},
		"pausa": {"c": Vector2(abajo_der.x - 56, z.position.y + 52), "r": 32.0, "texto": "II"},
	}
	queue_redraw()


func _boton_en(p: Vector2) -> String:
	for n in _botones:
		var b: Dictionary = _botones[n]
		if p.distance_to(b["c"]) <= float(b["r"]) * 1.25:
			return n
	return ""


func _input(e: InputEvent) -> void:
	if not visible:
		return
	if e is InputEventScreenTouch:
		var t := e as InputEventScreenTouch
		if t.pressed:
			var b := _boton_en(t.position)
			if b != "":
				_dedos_boton[t.index] = b
				_pulsar(b)
			elif t.position.x < size.x * 0.45 and _dedo_joy == -1:
				_dedo_joy = t.index
				_centro_joy = t.position
				_punta_joy = t.position
			elif _dedo_mirar == -1:
				_dedo_mirar = t.index
				_ultimo_mirar = t.position
		else:
			if _dedos_boton.has(t.index):
				_dedos_boton.erase(t.index)
			if t.index == _dedo_joy:
				_dedo_joy = -1
				mover = Vector2.ZERO
			if t.index == _dedo_mirar:
				_dedo_mirar = -1
		queue_redraw()
		get_viewport().set_input_as_handled()
	elif e is InputEventScreenDrag:
		var d := e as InputEventScreenDrag
		if d.index == _dedo_joy:
			var v := d.position - _centro_joy
			if v.length() > RADIO_JOY:
				# el joystick sigue al dedo si se sale del círculo
				_centro_joy += v - v.normalized() * RADIO_JOY
				v = v.normalized() * RADIO_JOY
			_punta_joy = _centro_joy + v
			var m := v / RADIO_JOY
			if m.length() < ZONA_MUERTA:
				m = Vector2.ZERO
			mover = Vector2(m.x, -m.y)
			queue_redraw()
		elif d.index == _dedo_mirar:
			_mirar += d.position - _ultimo_mirar
			_ultimo_mirar = d.position
		get_viewport().set_input_as_handled()


func _pulsar(b: String) -> void:
	match b:
		"saltar":
			saltar.emit()
		"correr":
			corriendo = not corriendo
		"pausa":
			pausa.emit()


func soltar_todo() -> void:
	_dedo_joy = -1
	_dedo_mirar = -1
	_dedos_boton.clear()
	mover = Vector2.ZERO
	_mirar = Vector2.ZERO
	queue_redraw()


func _draw() -> void:
	var blanco := Color(1, 1, 1, 0.9)
	var fondo := Color(0.05, 0.07, 0.1, 0.38)
	var acento := Color(0.95, 0.72, 0.32, 0.95)
	# joystick
	if _dedo_joy != -1:
		draw_circle(_centro_joy, RADIO_JOY, fondo)
		draw_arc(_centro_joy, RADIO_JOY, 0, TAU, 48, Color(1, 1, 1, 0.35), 2.0, true)
		draw_circle(_punta_joy, 36, Color(1, 1, 1, 0.55))
	else:
		var z := _margenes()
		var sitio := Vector2(z.position.x + 150, z.position.y + z.size.y - 140)
		draw_arc(sitio, 60, 0, TAU, 40, Color(1, 1, 1, 0.18), 2.0, true)
	# botones
	for n in _botones:
		var b: Dictionary = _botones[n]
		var activo: bool = _dedos_boton.values().has(n) or (n == "correr" and corriendo)
		draw_circle(b["c"], b["r"], Color(acento, 0.55) if activo else fondo)
		draw_arc(b["c"], b["r"], 0, TAU, 48, acento if activo else Color(1, 1, 1, 0.5), 2.0, true)
		var tam_letra := 26 if n == "pausa" else 22
		var ancho := _fuente.get_string_size(b["texto"], HORIZONTAL_ALIGNMENT_CENTER, -1, tam_letra).x
		draw_string(_fuente, b["c"] + Vector2(-ancho / 2.0, tam_letra * 0.35), b["texto"],
				HORIZONTAL_ALIGNMENT_LEFT, -1, tam_letra, blanco)
