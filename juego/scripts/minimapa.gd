extends Control
## Minimapa en pantalla: el plano de Matanzas sin nombres, girando contigo (arriba es hacia donde miras),
## con la flecha en el centro, la N del norte y el nombre de la calle más cercana debajo.

const X0 := -2560.0
const Z0 := -1792.0
const MPP := 2.0
const LADO := 200.0
const ESCALA := 1.3  # píxeles de pantalla por píxel del plano (unos 300 m de lado)

var jugador: Node3D
var _img: Texture2D
var _calle := ""
var _etiqueta: Label
var _reloj := 0.0
var _cache := {}
var _lienzo: Control


func _ready() -> void:
	_img = load("res://recursos/mapa/mini.jpg")
	set_anchors_preset(Control.PRESET_TOP_LEFT)
	position = Vector2(16, 64)
	size = Vector2(LADO, LADO + 40)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_lienzo = Control.new()
	_lienzo.size = Vector2(LADO, LADO)
	_lienzo.clip_contents = true
	_lienzo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_lienzo.draw.connect(_dibujar)
	add_child(_lienzo)
	_etiqueta = Label.new()
	_etiqueta.position = Vector2(0, LADO + 6)
	_etiqueta.size = Vector2(LADO + 120, 30)
	_etiqueta.add_theme_font_size_override("font_size", 19)
	_etiqueta.add_theme_color_override("font_color", Color(1, 1, 1))
	_etiqueta.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.85))
	_etiqueta.add_theme_constant_override("outline_size", 6)
	add_child(_etiqueta)


func _process(delta: float) -> void:
	if not is_visible_in_tree() or not is_instance_valid(jugador):
		return
	_lienzo.queue_redraw()
	_reloj -= delta
	if _reloj <= 0.0:
		_reloj = 0.5
		_calle = _calle_cerca(jugador.global_position)
		_etiqueta.text = _calle


func _dibujar() -> void:
	var L := _lienzo
	if not is_instance_valid(jugador):
		return
	var r := Rect2(Vector2.ZERO, Vector2(LADO, LADO))
	L.draw_rect(r, Color(0.08, 0.09, 0.1, 0.75))
	var c := r.get_center()
	var p := jugador.global_position
	var mp := Vector2((p.x - X0) / MPP, (p.z - Z0) / MPP)
	var giro := jugador.global_rotation.y
	# el plano, girado para que lo que tienes delante quede arriba
	L.draw_set_transform(c, giro, Vector2.ONE * ESCALA)
	var media := LADO / ESCALA * 0.75
	var fuente := Rect2(mp - Vector2(media, media), Vector2(media, media) * 2.0)
	var sz := _img.get_size()
	var rec := fuente.intersection(Rect2(Vector2.ZERO, sz))
	if rec.size.x > 1.0 and rec.size.y > 1.0:
		L.draw_texture_rect_region(_img, Rect2(rec.position - mp, rec.size), rec)
	# norte
	var n := Vector2(0, -LADO * 0.43 / ESCALA)
	L.draw_set_transform(c, 0.0, Vector2.ONE)
	var ng := n.rotated(giro) * ESCALA
	ng = ng.limit_length(LADO * 0.43)
	L.draw_circle(c + ng, 12.0, Color(0.75, 0.12, 0.1))
	L.draw_string(ThemeDB.fallback_font, c + ng + Vector2(-6, 6), "N", HORIZONTAL_ALIGNMENT_LEFT, -1, 17, Color.WHITE)
	# flecha del jugador
	var f := PackedVector2Array([c + Vector2(0, -13), c + Vector2(9, 10), c + Vector2(0, 5), c + Vector2(-9, 10)])
	L.draw_colored_polygon(f, Color(1, 0.84, 0.2))
	L.draw_polyline(PackedVector2Array([f[0], f[1], f[2], f[3], f[0]]), Color(0, 0, 0, 0.8), 2.0)
	L.draw_rect(r, Color(1, 1, 1, 0.6), false, 2.0)


func _calle_cerca(p: Vector3) -> String:
	var tes := MtzDatos.TES
	var tx := floori(p.x / tes)
	var tz := floori(p.z / tes)
	var mejor := 22.0
	var nombre := ""
	var punto := Vector2(p.x, p.z)
	for dx in [-1, 0, 1]:
		for dz in [-1, 0, 1]:
			var k := Vector2i(tx + dx, tz + dz)
			if not _cache.has(k):
				if _cache.size() > 12:
					_cache.clear()
				_cache[k] = MtzDatos.tesela(k.x, k.y).get("c", [])
			for cl in _cache[k]:
				var nom := str(cl[6]) if cl.size() > 7 else ""
				if nom == "":
					continue
				var pts: Array = cl[7]
				for i in range(0, pts.size() - 2, 2):
					var a := Vector2(pts[i], pts[i + 1]) * 0.1
					var b := Vector2(pts[i + 2], pts[i + 3]) * 0.1
					var d := punto.distance_to(Geometry2D.get_closest_point_to_segment(punto, a, b))
					if d < mejor:
						mejor = d
						nombre = nom
	return ("Calle " + nombre) if nombre != "" else ""
