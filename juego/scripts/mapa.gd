extends Control
## Mapa de Matanzas dentro del juego: el bosquejo dibujado desde OSM, con tu posición.
## Se arrastra con un dedo y se acerca con dos (o con la rueda del ratón).

signal cerrar

const X0 := -2560.0
const Z0 := -1792.0
const MPP := 3.0  # metros por píxel de la imagen del juego

var jugador: Node3D
var _img: Texture2D
var _centro := Vector2.ZERO
var _zoom := 0.6
var _dedos := {}
var _dist0 := 0.0
var _zoom0 := 0.6


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	_img = load("res://recursos/mapa/centro.png")
	var b := Button.new()
	b.text = "VOLVER"
	b.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	b.position = Vector2(-220, 24)
	b.custom_minimum_size = Vector2(190, 70)
	b.pressed.connect(func(): cerrar.emit())
	add_child(b)
	visibility_changed.connect(_al_abrir)


func _al_abrir() -> void:
	if visible and is_instance_valid(jugador):
		_centro = _a_mapa(jugador.global_position)
		_zoom = 0.9
	queue_redraw()


func _a_mapa(p: Vector3) -> Vector2:
	return Vector2((p.x - X0) / MPP, (p.z - Z0) / MPP)


func _process(_d: float) -> void:
	if visible:
		queue_redraw()


func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.5, 0.7, 0.77))
	if _img == null:
		return
	var esc := _zoom * size.y / 720.0
	var orig := size * 0.5 - _centro * esc
	draw_texture_rect(_img, Rect2(orig, _img.get_size() * esc), false)
	if is_instance_valid(jugador):
		var p := orig + _a_mapa(jugador.global_position) * esc
		var ang := -jugador.global_rotation.y
		var f := Vector2(0, -1).rotated(ang)
		var l := Vector2(1, 0).rotated(ang)
		var s := 18.0 * size.y / 720.0
		draw_circle(p, s * 1.4, Color(1, 1, 1, 0.85))
		draw_colored_polygon(PackedVector2Array([p + f * s * 1.2, p - f * s * 0.7 + l * s * 0.8, p - f * s * 0.3, p - f * s * 0.7 - l * s * 0.8]), Color(0.85, 0.2, 0.12))


func _gui_input(e: InputEvent) -> void:
	var esc := _zoom * size.y / 720.0
	if e is InputEventScreenTouch:
		if e.pressed:
			_dedos[e.index] = e.position
		else:
			_dedos.erase(e.index)
		if _dedos.size() == 2:
			var v: Array = _dedos.values()
			_dist0 = (v[0] as Vector2).distance_to(v[1])
			_zoom0 = _zoom
	elif e is InputEventScreenDrag:
		_dedos[e.index] = e.position
		if _dedos.size() >= 2:
			var v: Array = _dedos.values()
			var d := (v[0] as Vector2).distance_to(v[1])
			if _dist0 > 10.0:
				_zoom = clampf(_zoom0 * d / _dist0, 0.25, 3.0)
		else:
			_centro -= e.relative / esc
	elif e is InputEventMouseButton and e.pressed:
		if e.button_index == MOUSE_BUTTON_WHEEL_UP:
			_zoom = clampf(_zoom * 1.15, 0.25, 3.0)
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			_zoom = clampf(_zoom / 1.15, 0.25, 3.0)
	elif e is InputEventMouseMotion and (e.button_mask & MOUSE_BUTTON_MASK_LEFT) and not DisplayServer.is_touchscreen_available():
		_centro -= e.relative / esc
