extends Control

const CREAM := Color("#fff1ce")
const GOLD := Color("#e5b879")
const TEAL := Color("#80daca")
const QUIET := Color("#a8b6af")

var game: Node3D
var panels: Dictionary = {}
var stick := Vector2.ZERO
var touch := true

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

func button_positions() -> Dictionary:
	return {
		"attack": size - Vector2(101, 123),
		"jump": size - Vector2(241, 100),
		"dodge": size - Vector2(153, 239),
		"act": size - Vector2(285, 214)
	}

func stick_center() -> Vector2:
	return Vector2(124, size.y - 125)

func _process(_delta: float) -> void:
	queue_redraw()

func _draw() -> void:
	if game == null:
		return
	var w := size.x
	var h := size.y
	var font := ThemeDB.fallback_font
	var top_left := Vector2(34, 31)
	var map := Vector2(w - 107, 109)
	_panel(Rect2(top_left, Vector2(355, 99)), Color("#142b2de8"))
	_text(font, "P A L I M P S E S T O", top_left + Vector2(17, 29), 21, CREAM)
	_text(font, "LA MAREA DE VIDRIO", top_left + Vector2(18, 51), 14, GOLD)
	for i in 5:
		var p := top_left + Vector2(23 + i * 19, 72)
		_diamond(p, 6, TEAL if i < game.health else Color("#48625d"))
	_text(font, "LLAVES DEL FARO  %d / 3" % game.count_echoes(), top_left + Vector2(130, 78), 14, QUIET)

	draw_circle(map, 68, Color("#102629e6"), true, -1, true)
	draw_arc(map, 67, 0, TAU, 56, Color("#688e83"), 1.5, true)
	draw_arc(map, 48, 0, TAU, 56, Color("#3b5d57"), 1, true)
	draw_line(map - Vector2(62, 0), map + Vector2(62, 0), Color("#3b5d57"))
	draw_line(map - Vector2(0, 62), map + Vector2(0, 62), Color("#3b5d57"))
	_text(font, "N", map + Vector2(-5, -49), 12, GOLD)
	for poi in game.map_points():
		var offset: Vector2 = (poi["pos"] - Vector2(game.player.position.x, game.player.position.z)) * 1.68
		offset = offset.limit_length(56)
		_diamond(map + offset, 5.0 if poi["active"] else 3.0, GOLD if poi["active"] else TEAL)
	var heading := Vector2(sin(game.player.yaw), cos(game.player.yaw))
	var arrow := PackedVector2Array([map - heading * 10, map + heading.rotated(0.70) * 8, map, map + heading.rotated(-0.70) * 8])
	draw_colored_polygon(arrow, CREAM)

	if game.ending.is_empty():
		var objective: String = game.objective()
		var span := minf(w - 553, maxf(306, font.get_string_size(objective, HORIZONTAL_ALIGNMENT_LEFT, -1, 17).x + 34))
		if span < 290:
			span = 290
		var rect := Rect2(Vector2((w - span) * 0.5 + 58, 37), Vector2(span, 47))
		_panel(rect, Color("#142b2dcd"))
		_text(font, objective, rect.position + Vector2(15, 29), 17, CREAM, span - 27)
		if touch:
			_touch_controls(font)
		if not game.message.is_empty():
			_dialogue(font)
		elif game.context_caption() != "":
			_center(font, game.context_caption(), Vector2(w * 0.5, h - 82), 18, CREAM)
		if not touch:
			_center(font, "WASD  mover    ·    Arrastrar  cámara    ·    E  actuar    ·    F  golpe    ·    Espacio  salto    ·    Mayús  esquiva", Vector2(w * 0.5, h - 26), 14, QUIET)
	else:
		draw_rect(Rect2(Vector2.ZERO, size), Color("#0b2327dc"))
		var p := Vector2(w * 0.5, h * 0.5)
		_diamond(p - Vector2(0, 128), 19, TEAL)
		_center(font, game.ending, p - Vector2(0, 60), 44, CREAM)
		_center(font, game.ending_detail(), p + Vector2(0, 4), 20, QUIET)
		_center(font, "TOCA PARA VOLVER A LA ORILLA   ·   R", p + Vector2(0, 101), 16, GOLD)
		_center(font, "R C A S T L E   G A M E S", Vector2(w * 0.5, h - 37), 14, QUIET)

func _dialogue(font: Font) -> void:
	var width := minf(533, size.x - 490) if touch else minf(660, size.x - 70)
	width = maxf(width, 340)
	var options: Array = game.dialogue_options()
	var p := Vector2((size.x - width) * 0.5, size.y - (221 if options.size() else 193))
	_panel(Rect2(p, Vector2(width, 161 if options.size() else 132)), Color("#142b2df5"))
	_text(font, game.speaker, p + Vector2(18, 32), 16, GOLD)
	var rows := _wrap(font, game.message, width - 35, 19)
	for i in rows.size():
		_text(font, rows[i], p + Vector2(18, 61 + i * 24), 19, CREAM)
	if not options.is_empty():
		for i in options.size():
			var prefix := ("ACCIÓN" if touch else "E") if i == 0 else ("GOLPE" if touch else "F")
			_text(font, prefix + "   " + options[i]["text"], p + Vector2(18, 118 + i * 24), 15, TEAL)
	elif game.context_caption() != "":
		_text(font, game.context_caption(), p + Vector2(18, 116), 14, TEAL)

func _touch_controls(font: Font) -> void:
	var center := stick_center()
	draw_circle(center, 64, Color("#162d30b8"), true, -1, true)
	draw_arc(center, 63, 0, TAU, 48, Color("#87a9a080"), 1.5, true)
	draw_circle(center + stick * 43.0, 25, Color("#87b8aab0"), true, -1, true)
	var labels := {"attack": "GOLPE", "jump": "SALTO", "dodge": "ESQUIVA", "act": "ACCIÓN"}
	for action in button_positions():
		var p: Vector2 = button_positions()[action]
		var ready: bool = action == "act" and game.context_caption() != ""
		var radius := 51.0 if action == "attack" else 43.0
		draw_circle(p, radius, Color("#297a70db") if ready else Color("#162d30d4"), true, -1, true)
		draw_arc(p, radius, 0, TAU, 42, GOLD if ready else Color("#84a69c"), 1.4, true)
		_center(font, labels[action], p + Vector2(0, 5), 13, CREAM)

func _panel(rect: Rect2, bg: Color) -> void:
	if not panels.has(bg):
		var style := StyleBoxFlat.new()
		style.bg_color = bg
		style.set_corner_radius_all(9)
		style.set_border_width_all(1)
		style.border_color = Color("#64837d80")
		panels[bg] = style
	draw_style_box(panels[bg], rect)

func _text(font: Font, value: String, p: Vector2, pt: int, color: Color, limit := -1.0) -> void:
	draw_string(font, p, value, HORIZONTAL_ALIGNMENT_LEFT, limit, pt, color)

func _center(font: Font, value: String, p: Vector2, pt: int, color: Color) -> void:
	var width := font.get_string_size(value, HORIZONTAL_ALIGNMENT_LEFT, -1, pt).x
	_text(font, value, p - Vector2(width * 0.5, 0), pt, color)

func _diamond(p: Vector2, r: float, color: Color) -> void:
	draw_colored_polygon(PackedVector2Array([p - Vector2(0, r), p + Vector2(r, 0), p + Vector2(0, r), p - Vector2(r, 0)]), color)

func _wrap(font: Font, value: String, width: float, pt: int) -> PackedStringArray:
	var rows := PackedStringArray()
	var line := ""
	for word in value.split(" ", false):
		var candidate := word if line.is_empty() else line + " " + word
		if not line.is_empty() and font.get_string_size(candidate, HORIZONTAL_ALIGNMENT_LEFT, -1, pt).x > width:
			rows.append(line)
			line = word
		else:
			line = candidate
	if not line.is_empty():
		rows.append(line)
	return rows
