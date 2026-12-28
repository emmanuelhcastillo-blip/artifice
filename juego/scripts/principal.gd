extends Node
## Flujo del juego: menú → jugar → pausa/ajustes. Construye la interfaz con un tema propio.
## Argumentos para pruebas automáticas (después de "--"):
##   --jugar            entra directo a jugar
##   --capturas=CARPETA toma capturas fijas y cierra

const ACENTO := Color(0.95, 0.72, 0.32)
const PANEL := Color(0.05, 0.065, 0.09, 0.82)

var mundo: Node3D
var jugador: CharacterBody3D
var cam_menu: Camera3D
var hud: CanvasLayer
var tactil: Control
var medidor: Control
var ui: CanvasLayer
var menu: Control
var pausa: Control
var ajustes: Control
var mapa: Control
var minimapa: Control
var jugando := false
var _ang_menu := 0.0
var _tema: Theme
var _volver_a: Control


func _ready() -> void:
	DisplayServer.screen_set_keep_on(true)
	_tema = _crear_tema()
	if "--patio" in OS.get_cmdline_user_args():
		mundo = preload("res://scripts/mundo_pruebas.gd").new()
	else:
		mundo = preload("res://scripts/mundo_matanzas.gd").new()
	add_child(mundo)

	cam_menu = Camera3D.new()
	cam_menu.fov = 60
	mundo.add_child(cam_menu)
	cam_menu.current = true
	Calidad.registrar(mundo.luz, cam_menu)

	hud = CanvasLayer.new()
	hud.layer = 5
	add_child(hud)
	tactil = preload("res://scripts/tactil.gd").new()
	tactil.visible = false
	hud.add_child(tactil)
	tactil.pausa.connect(abrir_pausa)
	minimapa = preload("res://scripts/minimapa.gd").new()
	minimapa.visible = false
	tactil.add_child(minimapa)
	medidor = preload("res://scripts/medidor.gd").new()
	medidor.theme = _tema
	hud.add_child(medidor)

	ui = CanvasLayer.new()
	ui.layer = 10
	add_child(ui)
	menu = _crear_menu()
	pausa = _crear_pausa()
	ajustes = _crear_ajustes()
	pausa.visible = false
	ajustes.visible = false
	mapa = preload("res://scripts/mapa.gd").new()
	mapa.theme = _tema
	mapa.visible = false
	ui.add_child(mapa)
	mapa.cerrar.connect(cerrar_mapa)

	var args := OS.get_cmdline_user_args()
	for a in args:
		if a == "--jugar":
			call_deferred("jugar")
		elif a.begins_with("--capturas="):
			call_deferred("_capturas_automaticas", a.substr(11))


func _process(delta: float) -> void:
	if _ambiente and jugador:
		var dp := Vector2(jugador.global_position.x + 88.0, jugador.global_position.z - 32.0).length()
		_ambiente.volume_db = lerpf(-8.0, -30.0, clampf((dp - 60.0) / 160.0, 0.0, 1.0))
	if not jugando and cam_menu.current:
		_ang_menu += delta * 0.05
		if mundo.has_method("camara_menu"):
			mundo.camara_menu(cam_menu, _ang_menu)
			return
		var r := 15.0
		cam_menu.position = Vector3(sin(_ang_menu) * r, 3.2, 6.0 + cos(_ang_menu) * r * 0.5)
		cam_menu.look_at(Vector3(0, 2.2, -10))


# ---------- flujo ----------

var _ambiente: AudioStreamPlayer


func jugar() -> void:
	menu.visible = false
	if jugador == null:
		jugador = preload("res://scripts/jugador.gd").new()
		jugador.position = mundo.punto_inicio
		mundo.add_child(jugador)
		if mundo.has_method("giro_inicio"):
			jugador.rotation.y = mundo.giro_inicio()
		if mundo.has_method("seguir"):
			mundo.seguir(jugador)
		jugador.conectar_tactil(tactil)
		# fondo del parque: ciudad lejana, murmullo y pájaros; baja al alejarse del parque
		var amb := MtzSonido.flujo("ambiente_parque")
		if amb:
			_ambiente = AudioStreamPlayer.new()
			_ambiente.stream = amb
			_ambiente.volume_db = -8.0
			add_child(_ambiente)
			_ambiente.play()
		if mundo.has_method("giro_inicio"):
			minimapa.jugador = jugador
			minimapa.visible = true
	jugador.camara.current = true
	Calidad.cambiar_camara(jugador.camara)
	Calidad.empezar_medicion(true)
	tactil.visible = true
	tactil.soltar_todo()
	jugador.activo = true
	jugando = true
	get_tree().paused = false


func abrir_pausa() -> void:
	if not jugando:
		return
	jugando = false
	jugador.activo = false
	tactil.soltar_todo()
	tactil.visible = false
	Calidad.empezar_medicion(false)
	pausa.visible = true


func continuar() -> void:
	pausa.visible = false
	jugar()


func al_menu() -> void:
	pausa.visible = false
	jugando = false
	if jugador:
		jugador.activo = false
	tactil.visible = false
	cam_menu.current = true
	Calidad.cambiar_camara(cam_menu)
	menu.visible = true


func abrir_mapa() -> void:
	mapa.jugador = jugador
	pausa.visible = false
	mapa.visible = true


func cerrar_mapa() -> void:
	mapa.visible = false
	pausa.visible = true


func abrir_ajustes(desde: Control) -> void:
	_volver_a = desde
	desde.visible = false
	ajustes.visible = true


func cerrar_ajustes() -> void:
	Ajustes.guardar()
	ajustes.visible = false
	if _volver_a:
		_volver_a.visible = true


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST:
		if mapa.visible:
			cerrar_mapa()
		elif ajustes.visible:
			cerrar_ajustes()
		elif jugando:
			abrir_pausa()
		elif pausa.visible:
			continuar()
		else:
			get_tree().quit()
	elif what == NOTIFICATION_APPLICATION_PAUSED:
		if jugando:
			abrir_pausa()


# ---------- interfaz ----------

func _crear_tema() -> Theme:
	var t := Theme.new()
	t.default_font = load("res://recursos/fuentes/BarlowCondensed-Medium.ttf")
	t.default_font_size = 30
	var normal := StyleBoxFlat.new()
	normal.bg_color = Color(0.08, 0.1, 0.13, 0.86)
	normal.border_color = Color(1, 1, 1, 0.18)
	normal.set_border_width_all(2)
	normal.set_corner_radius_all(12)
	normal.content_margin_left = 28
	normal.content_margin_right = 28
	normal.content_margin_top = 14
	normal.content_margin_bottom = 14
	var encima := normal.duplicate()
	encima.border_color = ACENTO
	var pulsado := normal.duplicate()
	pulsado.bg_color = Color(ACENTO, 0.85)
	pulsado.border_color = ACENTO
	for s in ["normal", "focus"]:
		t.set_stylebox(s, "Button", normal)
	t.set_stylebox("hover", "Button", encima)
	t.set_stylebox("pressed", "Button", pulsado)
	t.set_color("font_color", "Button", Color(0.97, 0.95, 0.9))
	t.set_color("font_pressed_color", "Button", Color(0.08, 0.08, 0.1))
	t.set_color("font_color", "Label", Color(0.97, 0.95, 0.9))
	var panel := StyleBoxFlat.new()
	panel.bg_color = PANEL
	panel.set_corner_radius_all(18)
	panel.content_margin_left = 36
	panel.content_margin_right = 36
	panel.content_margin_top = 28
	panel.content_margin_bottom = 28
	t.set_stylebox("panel", "PanelContainer", panel)
	return t


func _raiz_centrada() -> Control:
	var raiz := Control.new()
	raiz.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	raiz.theme = _tema
	ui.add_child(raiz)
	return raiz


func _boton(texto: String, accion: Callable, caja: Container) -> Button:
	var b := Button.new()
	b.text = texto
	b.custom_minimum_size = Vector2(340, 74)
	b.focus_mode = Control.FOCUS_NONE
	b.pressed.connect(accion)
	caja.add_child(b)
	return b


func _crear_menu() -> Control:
	var raiz := _raiz_centrada()
	# degradado oscuro a la izquierda para leer el título sobre el patio
	var sombra := ColorRect.new()
	sombra.color = Color(0.02, 0.03, 0.05, 0.55)
	sombra.set_anchors_and_offsets_preset(Control.PRESET_LEFT_WIDE)
	sombra.custom_minimum_size.x = 660
	raiz.add_child(sombra)
	var col := VBoxContainer.new()
	col.set_anchors_and_offsets_preset(Control.PRESET_CENTER_LEFT)
	col.position = Vector2(80, -230)
	col.add_theme_constant_override("separation", 18)
	raiz.add_child(col)
	var titulo := Label.new()
	titulo.text = "ARTÍFICE"
	titulo.add_theme_font_override("font", load("res://recursos/fuentes/BarlowCondensed-Bold.ttf"))
	titulo.add_theme_font_size_override("font_size", 112)
	titulo.add_theme_color_override("font_color", Color(0.99, 0.96, 0.9))
	col.add_child(titulo)
	var sub := Label.new()
	sub.text = "Matanzas · versión de pruebas 0.2"
	sub.add_theme_color_override("font_color", ACENTO)
	sub.add_theme_font_size_override("font_size", 28)
	col.add_child(sub)
	var hueco := Control.new()
	hueco.custom_minimum_size.y = 22
	col.add_child(hueco)
	_boton("JUGAR", jugar, col)
	_boton("AJUSTES", func(): abrir_ajustes(menu), col)
	var nota := Label.new()
	nota.text = "Matanzas real: calles, manzanas y relieve de los mapas. Empiezas en el Parque de la Libertad."
	nota.add_theme_font_size_override("font_size", 22)
	nota.add_theme_color_override("font_color", Color(1, 1, 1, 0.7))
	nota.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	nota.custom_minimum_size.x = 480
	col.add_child(nota)
	return raiz


func _crear_pausa() -> Control:
	var raiz := _raiz_centrada()
	var fondo := ColorRect.new()
	fondo.color = Color(0, 0, 0, 0.45)
	fondo.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	raiz.add_child(fondo)
	var centro := CenterContainer.new()
	centro.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	raiz.add_child(centro)
	var panel := PanelContainer.new()
	centro.add_child(panel)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 16)
	panel.add_child(col)
	var t := Label.new()
	t.text = "PAUSA"
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.add_theme_font_size_override("font_size", 44)
	col.add_child(t)
	_boton("CONTINUAR", continuar, col)
	_boton("MAPA", abrir_mapa, col)
	_boton("AJUSTES", func(): abrir_ajustes(pausa), col)
	_boton("MENÚ PRINCIPAL", al_menu, col)
	return raiz


func _fila(col: Container, texto: String) -> HBoxContainer:
	var fila := HBoxContainer.new()
	fila.add_theme_constant_override("separation", 20)
	var l := Label.new()
	l.text = texto
	l.custom_minimum_size.x = 260
	fila.add_child(l)
	col.add_child(fila)
	return fila


func _deslizador(fila: HBoxContainer, minimo: float, maximo: float, paso: float, valor: float, al_cambiar: Callable, formato: String) -> void:
	var s := HSlider.new()
	s.min_value = minimo
	s.max_value = maximo
	s.step = paso
	s.value = valor
	s.custom_minimum_size = Vector2(360, 48)
	s.focus_mode = Control.FOCUS_NONE
	var v := Label.new()
	v.custom_minimum_size.x = 90
	v.text = formato % valor
	s.value_changed.connect(func(x: float):
		al_cambiar.call(x)
		v.text = formato % x)
	fila.add_child(s)
	fila.add_child(v)


func _crear_ajustes() -> Control:
	var raiz := _raiz_centrada()
	var fondo := ColorRect.new()
	fondo.color = Color(0, 0, 0, 0.5)
	fondo.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	raiz.add_child(fondo)
	var centro := CenterContainer.new()
	centro.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	raiz.add_child(centro)
	var panel := PanelContainer.new()
	centro.add_child(panel)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 14)
	panel.add_child(col)
	var t := Label.new()
	t.text = "AJUSTES"
	t.add_theme_font_size_override("font_size", 44)
	col.add_child(t)

	_deslizador(_fila(col, "Sensibilidad"), 0.3, 3.0, 0.1, Ajustes.sensibilidad,
			func(x): Ajustes.sensibilidad = x, "%.1f")
	_deslizador(_fila(col, "Campo de visión"), 60, 95, 1, Ajustes.campo_vision,
			func(x): Ajustes.campo_vision = x, "%d°")

	var fila_cal := _fila(col, "Calidad")
	var opciones := OptionButton.new()
	opciones.focus_mode = Control.FOCUS_NONE
	opciones.custom_minimum_size = Vector2(360, 60)
	var claves := ["auto", "baja", "media", "alta"]
	for k in ["Automática", "Baja", "Media", "Alta"]:
		opciones.add_item(k)
	opciones.selected = max(0, claves.find(Ajustes.calidad))
	opciones.item_selected.connect(func(i: int):
		Ajustes.calidad = claves[i]
		Ajustes.guardar())
	fila_cal.add_child(opciones)

	var fila_med := _fila(col, "Medidor de FPS")
	var interruptor := CheckButton.new()
	interruptor.focus_mode = Control.FOCUS_NONE
	interruptor.button_pressed = Ajustes.medidor
	interruptor.toggled.connect(func(si: bool):
		Ajustes.medidor = si
		Ajustes.guardar())
	fila_med.add_child(interruptor)

	var fila_inv := _fila(col, "Invertir vista vertical")
	var inv := CheckButton.new()
	inv.focus_mode = Control.FOCUS_NONE
	inv.button_pressed = Ajustes.invertir_y
	inv.toggled.connect(func(si: bool): Ajustes.invertir_y = si)
	fila_inv.add_child(inv)

	_boton("VOLVER", cerrar_ajustes, col)
	return raiz


# ---------- pruebas automáticas ----------

func _capturas_automaticas(carpeta: String) -> void:
	if mundo.has_method("seguir"):
		await _capturas_matanzas(carpeta)
		return
	DirAccess.make_dir_recursive_absolute(carpeta)
	await _esperar(1.5)
	await _foto(carpeta + "/01-menu.png")
	Ajustes.medidor = true
	Ajustes.cambiado.emit()
	jugar()
	await _esperar(1.0)
	await _foto(carpeta + "/02-inicio.png")
	# camina hacia el portal
	tactil.mover = Vector2(0, 1)
	await _esperar(2.2)
	tactil.mover = Vector2.ZERO
	await _esperar(0.4)
	await _foto(carpeta + "/03-portal.png")
	# mira a la derecha y camina hacia la escalera
	jugador.rotation_degrees.y = -90
	jugador.global_position = Vector3(2, 0.05, 6)
	await _esperar(0.3)
	tactil.mover = Vector2(0, 1)
	await _esperar(3.0)
	tactil.mover = Vector2.ZERO
	await _esperar(0.4)
	print("[ARTIFICE] altura tras escalera=%.2f" % jugador.global_position.y)
	await _foto(carpeta + "/04-escalera.png")
	abrir_pausa()
	await _esperar(0.4)
	await _foto(carpeta + "/05-pausa.png")
	print("[ARTIFICE] informe\n" + medidor.informe())
	get_tree().quit()


func _esperar_ciudad() -> void:
	var t := 0.0
	await _esperar(0.3)
	while mundo.ciudad.pendientes() > 0 and t < 40.0:
		await _esperar(0.25)
		t += 0.25
	await _esperar(0.6)


## Recorrido fijo por Matanzas para revisar el mundo sin teléfono.
func _capturas_matanzas(carpeta: String) -> void:
	DirAccess.make_dir_recursive_absolute(carpeta)
	await _esperar_ciudad()
	await _foto(carpeta + "/01-menu.png")
	Ajustes.medidor = true
	Ajustes.cambiado.emit()
	jugar()
	await _esperar_ciudad()
	if OS.get_environment("VIDEO") != "":
		await _video()
		get_tree().quit()
		return
	await _foto(carpeta + "/02-parque.png")
	tactil.mover = Vector2(0, 1)
	await _esperar(3.0)
	tactil.mover = Vector2.ZERO
	await _esperar(0.4)
	print("[ARTIFICE] caminó hasta ", jugador.global_position)
	await _foto(carpeta + "/03-caminando.png")
	var paradas := [
		["11-como-foto-01-desde-SE", Vector3(-80.3, 0, 45.9), Vector3(-90.5, 5.5, 26.0), 52.0],
		["12-como-foto-02-desde-sur", Vector3(-88.4, 0, 47.5), Vector3(-88.3, 4.5, 30.0), 50.0],
		["13-como-foto-04-casino", Vector3(-110, 0, -4), Vector3(-127, 7, -28)],
		["14-lado-norte", Vector3(-95, 0, 8), Vector3(-75, 6, -26)],
		["15-palacio-gobierno", Vector3(-55, 0, 36), Vector3(-15, 5, 36)],
		["16-reja-monumento", Vector3(-91.0, 0, 42.5), Vector3(-88.3, 1.6, 33.0), 55.0],
		["17-como-foto-palacio-frente", Vector3(-90, 0, 18), Vector3(-32, 5.5, 44), 52.0],
		["19-gente", Vector3(-86.5, 0, 31.0), Vector3(-80.5, 1.2, 26.0), 55.0],
		["20-sentados", Vector3(-97.6, 0, 14.6), Vector3(-101.2, 0.9, 9.6), 32.0],
		["21-caras", Vector3(-84.0, 0, 30.0), Vector3(-80.5, 1.5, 26.0), 24.0],
		["22-lado-sur-milanes", Vector3(-112, 0, 52), Vector3(-112, 4, 100), 60.0],
		["23-gener", Vector3(-126.5, 0, 17.0), Vector3(-127, 8.5, -13), 58.0],
		["24-electrica", Vector3(-106, 0, 7.0), Vector3(-107.6, 6, -12), 60.0],
		["25-sala-white", Vector3(-86.5, 0, 5.0), Vector3(-87, 4, -11.6), 58.0],
		["26-velasco", Vector3(-80.5, 0, -2.5), Vector3(-66, 2.6, -11.5), 62.0],
		["27-louvre", Vector3(-101, 0, 59), Vector3(-104, 5, 79.5), 58.0],
		["28-botica", Vector3(-111, 0, 66.5), Vector3(-121.5, 6.5, 79.0), 62.0],
		["29-esquina", Vector3(-116, 0, 50), Vector3(-148, 6.5, 80), 62.0],
		["30-noroeste", Vector3(-124, 0, 54), Vector3(-148, 6.0, 63), 62.0],
		["31-cantero", Vector3(-104, 0, 33), Vector3(-114, 1.0, 46), 58.0],
		["32-milanes", Vector3(-100, 0, 66.5), Vector3(-128, 1.5, 76), 60.0],
		["34-calle", Vector3(-104, 0, 68.6), Vector3(-118, 1.2, 79.5), 66.0],
		["35-trafico", Vector3(-64, 0, 69.6), Vector3(-130, 1.2, 73.5), 58.0],
		["36-santa-teresa", Vector3(-133, 0, 8), Vector3(-139, 1.5, 45), 60.0],
		["37-almendron", Vector3(-66.5, 0, 68.6), Vector3(-72, 0.6, 72.2), 50.0],
		["38-tramo", Vector3(-112, 0, 66.5), Vector3(-134, 1.0, 71), 58.0],
		["39-cantero-cerca", Vector3(-122.5, 0, 60.5), Vector3(-114, 0.2, 54), 55.0],
		["41-bache", Vector3(-114.5, 0, 70.4), Vector3(-118, 0, 73.6), 55.0],
		["42-pare", Vector3(-136, 0, 76), Vector3(-136.2, 2.0, 70.3), 55.0],
		["40-esquina-sede", Vector3(-128, 0, 69), Vector3(-138, 1.8, 72), 60.0],
		["44-guagua", Vector3(-133.5, 0, 46), Vector3(-137.2, 1.4, 34), 60.0],
		["45-lada", Vector3(-133.6, 0, 55.5), Vector3(-137.4, 0.6, 50.0), 55.0],
		["46-gente-cerca", Vector3(-123.2, 0, 61.6), Vector3(-127.5, 1.1, 63.8), 48.0],
		["47-caras-cerca", Vector3(-126.0, 0, 62.4), Vector3(-127.5, 1.5, 63.8), 40.0],
		["48-palomas", Vector3(-97.0, 0, 59.5), Vector3(-88.5, 0.1, 50.0), 22.0],
		["49-perro", Vector3(-117.0, 0, 64.5), Vector3(-120.0, 0.4, 62.5), 50.0],
		["50-humo", Vector3(-52.0, 0, 74.6), Vector3(-80.0, 0.4, 72.7), 45.0],
		["51-domino", Vector3(-100.0, 0, 64.2), Vector3(-104.0, 0.6, 62.0), 48.0],
		["52-dirigente", Vector3(-120.2, 0, 62.0), Vector3(-124.3, 1.3, 60.2), 48.0],
		["53-reparto", Vector3(-63.2, 0, 61.8), Vector3(-68.0, 0.9, 63.6), 50.0],
		["54-bronca", Vector3(-109.0, 0, 36.6), Vector3(-114.0, 1.0, 34.2), 50.0],
		["55-ninos", Vector3(-84.5, 0, 6.8), Vector3(-78.0, 0.6, 4.8), 50.0],
		["56-triciclo", Vector3(-85.5, 0, 74.0), Vector3(-80.5, 1.0, 75.9), 50.0],
		["57-moto", Vector3(-61.5, 0, 74.4), Vector3(-64.5, 0.6, 76.2), 50.0],
		["58-velasco-cafe", Vector3(-61.0, 0, 1.0), Vector3(-66.0, 1.2, -16.0), 55.0],
		["59-biscuit", Vector3(-22.0, 0, 1.5), Vector3(-28.2, 1.3, -12.0), 55.0],
		["60-biscuit-dentro", Vector3(-28.0, 0, -9.2), Vector3(-28.0, 1.2, -16.0), 70.0],
		["61-cola", Vector3(-131.0, 0, 46.5), Vector3(-135.0, 1.3, 41.5), 50.0],
		["62-gato", Vector3(-120.4, 0, 73.4), Vector3(-122.0, 0.2, 77.45), 40.0],
		["63-basura", Vector3(-37.5, 0, 75.5), Vector3(-42.2, 0.5, 79.2), 50.0],
		["64-tarja", Vector3(-84.0, 0, -6.8), Vector3(-84.5, 0.4, -10.3), 45.0],
		["R6-guaguas", Vector3(-134.0, 0, 46.0), Vector3(-138.6, 1.6, 31.0), 55.0],
		["R7-piedra", Vector3(-70.0, 0, 64.0), Vector3(-63.0, 1.5, 74.5), 50.0],
		["R8-velasco-persianas", Vector3(-57.0, 0, 7.0), Vector3(-62.0, 8.5, -14.0), 60.0],
		["R10-paseo", Vector3(-62.0, 0, 31.6), Vector3(-72.0, 1.0, 31.6), 55.0],
		["R11-paseo-b", Vector3(-62.0, 0, 35.4), Vector3(-72.0, 1.0, 35.4), 55.0],
		["R9-humo", Vector3(-120.0, 0, 30.0), Vector3(-118.0, 0.8, 34.0), 55.0],
		["A1-etecsa", Vector3(38.0, 0, 76.0), Vector3(38.0, 5.0, 55.0), 62.0],
		["A2-catedral-fachada", Vector3(82.0, 0, 152.0), Vector3(74.0, 6.0, 110.0), 62.0],
		["A3-parque-catedral", Vector3(10.0, 0, 76.0), Vector3(50.0, 1.5, 92.0), 62.0],
		["A4-sacristia", Vector3(15.6, 0, 139.8), Vector3(19.2, 1.1, 95.0), 74.0],
		["P1-palacio-esquina", Vector3(-49.0, 0, 79.5), Vector3(-27.0, 8.0, 56.0), 72.0],
		["P4-palacio-ciclista", Vector3(-47.5, 0, 79.0), Vector3(-27.0, 7.5, 55.0), 68.0],
		["P5-palacio-parque", Vector3(-78.0, 0, 36.0), Vector3(-32.0, 8.0, 60.0), 66.0],
		["P6-palacio-autos", Vector3(-50.0, 0, -12.0), Vector3(-36.0, 6.0, 40.0), 68.0],
		["E1-etecsa-callejon", Vector3(17.0, 0, 104.0), Vector3(19.5, 3.0, 69.0), 42.0],
		["A5-patio-colonial", Vector3(18.0, 0, 104.0), Vector3(0.0, 2.0, 101.0), 62.0],
		["A6-epoca", Vector3(-38.0, 0, 110.0), Vector3(-17.0, 5.0, 101.0), 62.0],
		["A7-milanes-este", Vector3(-46.0, 0, 72.0), Vector3(40.0, 4.0, 74.0), 60.0],
		["A8-rueda", Vector3(70.0, 0, 158.0), Vector3(66.0, 2.0, 144.0), 62.0],
		["C1-catedral-como-foto-01", Vector3(86.3, 0, 115.5), Vector3(66.0, 14.0, 124.0), 114.0],
		["C2-catedral-como-foto-09", Vector3(86.5, 0, 142.0), Vector3(66.0, 9.0, 141.0), 84.0],
		["C3-catedral-como-foto-10", Vector3(80.0, 0, 164.0), Vector3(62.0, 7.0, 136.0), 85.0],
		["C5-catedral-frente", Vector3(85.5, 0, 122.0), Vector3(75.0, 7.0, 122.0), 80.0],
		["C6-parque-catedral", Vector3(45.0, 0, 80.5), Vector3(52.0, 1.5, 96.0), 70.0],
		["C7-rueda-cerca", Vector3(71.6, 0, 156.6), Vector3(67.8, 0.2, 150.8), 80.0],
		["C8-medio-sur", Vector3(83.0, 0, 161.0), Vector3(62.0, 6.0, 141.0), 78.0],
		["C9-torre-sur-cupula", Vector3(81.0, 0, 150.5), Vector3(72.0, 15.5, 136.0), 92.0],
		["C4-catedral-alto", Vector3(100.0, 0, 92.0), Vector3(50.0, 6.0, 125.0), 60.0, 14.0],
		["R1-banco", Vector3(-73.8, 0, 64.3), Vector3(-76.5, 0.7, 59.9), 45.0],
		["R2-carro-arbol", Vector3(-77.5, 0, 62.4), Vector3(-72.5, 1.0, 72.0), 55.0],
		["R3-sentados-cerca", Vector3(-76.0, 0, 62.3), Vector3(-76.5, 0.7, 59.9), 38.0],
		["R4-rincon-entero", Vector3(-75.8, 0, 55.8), Vector3(-74.0, 0.9, 70.0), 55.0],
		["R5-nino", Vector3(-73.0, 0, 64.4), Vector3(-74.6, 1.0, 62.4), 40.0],
		["43-cruce-arriba", Vector3(-136, 0, 80), Vector3(-139.5, 0, 72), 70.0, 9.0],
		["33-cenital", Vector3(-118, 0, 52), Vector3(-142, 0, 72), 60.0, 28.0],
		["18-como-foto-palacio-esquina", Vector3(-53, 0, 83), Vector3(-34, 7, 60), 56.0],
		["04-teatro-sauto", Vector3(318, 0, 178), Vector3(372, 6, 133)],
		["05-puente-san-juan", Vector3(349, 0, 236), Vector3(356, 2, 280)],
		["S1-iran-rio", Vector3(328.0, 0, 284.5), Vector3(331.0, 1.0, 279.5), 60.0],
		["S2-valla-rio", Vector3(319.0, 0, 284.0), Vector3(319.0, 2.5, 274.5), 62.0],
		["S3-charly", Vector3(-55.0, 0, 73.5), Vector3(-52.6, 1.5, 70.9), 58.0],
		["S4-pizarra", Vector3(17.8, 0, 111.2), Vector3(17.7, 0.7, 108.6), 60.0],
		["S5-viejo", Vector3(81.0, 0, 106.0), Vector3(85.4, 0.8, 103.6), 60.0],
		["S6-etecsa", Vector3(23.2, 0, 78.4), Vector3(23.4, 1.5, 76.2), 55.0],
		["06-calle", Vector3(102, 0, 2.6), Vector3(0, 3, -1.5)],
		["07-calle-2", Vector3(-152, 0, 155), Vector3(-255, 3, 150)],
	]
	if OS.get_environment("HORNEAR") != "":
		jugador.global_position = Vector3(-90, MtzDatos.alt(-90, 40) + 0.5, 40)
		await _esperar_ciudad()
		await _hornear_alturas(OS.get_environment("HORNEAR"))
		get_tree().quit()
		return
	# CAPT_SOLO=28,29 limita el recorrido a esas paradas (para comparar un edificio rápido)
	var solo: Array = Array(OS.get_environment("CAPT_SOLO").split(",", false))
	for p in paradas:
		if not solo.is_empty() and not solo.any(func(pre): return String(p[0]).begins_with(pre)):
			continue
		var pos: Vector3 = p[1]
		var mira: Vector3 = p[2]
		pos.y = MtzDatos.alt(pos.x, pos.z) + 0.5
		# quinta casilla: altura extra de la cámara (vista desde un balcón); sin física para que no caiga
		var elevado: bool = p.size() > 4
		if elevado:
			pos.y += float(p[4])
		jugador.set_physics_process(not elevado)
		jugador.global_position = pos
		jugador.velocity = Vector3.ZERO
		var d := mira - pos
		jugador.rotation.y = atan2(-d.x, -d.z)
		await _esperar_ciudad()
		for nombre in OS.get_environment("COSTO_SIN").split(",", false):
			for nd in get_tree().root.find_children(nombre, "", true, false):
				if nd is Node3D:
					(nd as Node3D).visible = false
					nd.process_mode = Node.PROCESS_MODE_DISABLED
		if OS.get_environment("DEPURA") != "" and String(p[0]).begins_with("R10"):
			for dz: float in [33.0, 33.4, 33.8]:
				var o := Vector3(-62.0, MtzDatos.alt(-62.0, dz) + 0.8, dz)
				var q := PhysicsRayQueryParameters3D.create(o, o + Vector3(-6, 0, 0))
				q.exclude = [jugador.get_rid()]
				var hit := jugador.get_world_3d().direct_space_state.intersect_ray(q)
				print("[RAYO] ", dz, " ", hit.get("position", "nada"), " ", (hit["collider"] as Node).get_path() if hit.has("collider") else "")
			for mi in get_tree().root.find_children("*", "MeshInstance3D", true, false):
				var m3 := mi as MeshInstance3D
				var ab := m3.global_transform * m3.get_aabb()
				if ab.has_point(Vector3(-64.9, MtzDatos.alt(-64.9, 33.4) + 1.0, 33.4)) and ab.size.length() < 30.0:
					print("[MALLA] ", m3.get_path(), " ", ab, " meta=", m3.get_meta_list(), " vtx=", m3.mesh.surface_get_array_len(0) if m3.mesh else -1, " mat=", m3.material_override, " scr=", m3.get_script(), " padre_hijos=", m3.get_parent().get_child_count(), " idx=", m3.get_index())
					var ar := m3.mesh.surface_get_arrays(0)
					var cs: PackedColorArray = ar[Mesh.ARRAY_COLOR] if ar[Mesh.ARRAY_COLOR] != null else PackedColorArray()
					print("[MALLA] color0=", cs[0] if cs.size() > 0 else "-")
		if String(p[0]).begins_with("R9-humo"):
			# detrás y al lado del carro con humo más cercano, mirando su escape
			var mejor: Node3D = null
			var md := 1e9
			for h in get_tree().root.find_children("Humo", "CPUParticles3D", true, false):
				var dd0: float = (h as Node3D).global_position.distance_to(pos)
				if dd0 < md and (h as CPUParticles3D).emitting:
					md = dd0
					mejor = h
			if mejor:
				await _esperar(0.2)
				var car := mejor.get_parent() as Node3D
				var fw := car.global_transform.basis.z.normalized()
				var lado := fw.cross(Vector3.UP).normalized()
				pos = mejor.global_position - fw * 4.5 + lado * 0.9
				pos.y = MtzDatos.alt(pos.x, pos.z) + 0.5
				jugador.set_physics_process(false)
				jugador.global_position = pos
				mira = mejor.global_position - fw * 0.8
				mira.y = 0.6
				var d2 := mira - pos
				jugador.rotation.y = atan2(-d2.x, -d2.z)
				await _esperar(0.25)
		var mira_y := mira
		mira_y.y = MtzDatos.alt(mira.x, mira.z) + mira.y
		var dd := mira_y - (pos + Vector3(0, 1.6, 0))
		jugador.set("_cabeceo", atan2(dd.y, Vector2(dd.x, dd.z).length()))
		jugador.cabeza.rotation.x = jugador.get("_cabeceo")
		var fov_antes: float = Ajustes.campo_vision
		if p.size() > 3:
			Ajustes.campo_vision = p[3]
			jugador.camara.fov = p[3]
		await _esperar(0.3)
		if OS.get_environment("LOD_UMBRAL") != "":
			get_viewport().mesh_lod_threshold = float(OS.get_environment("LOD_UMBRAL"))
		if OS.get_environment("COSTO_LISTA") != "":
			_lista_costo(pos)
		if OS.get_environment("COSTO_ANIM") != "":
			var por := {}
			for ap in get_tree().root.find_children("*", "AnimationPlayer", true, false):
				var a := ap as AnimationPlayer
				if a.active and a.is_playing() and a.callback_mode_process != AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL:
					var n: Node = a
					var nom := ""
					while n:
						if n.name in ["Gente", "GenteSecreta", "Vida", "Trafico", "AlrededoresCatedral"] or String(n.name).begins_with("T_"):
							nom += String(n.name) + "<"
						n = n.get_parent()
					por[nom] = por.get(nom, 0) + 1
			print("[ANIM] ", por)
		if OS.get_environment("MEDIR_CPU") != "":
			await _esperar(4.0)
			var suma := 0.0
			var peor := 0.0
			for _k in 30:
				await get_tree().process_frame
				var t := Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0
				suma += t
				peor = maxf(peor, t)
			print("[CPU] ", p[0], " proceso medio=", snappedf(suma / 30.0, 0.1), " ms peor=", snappedf(peor, 0.1), " ms")
		await _foto(carpeta + "/" + p[0] + ".png")
		Ajustes.campo_vision = fov_antes
	jugador.set_physics_process(true)
	if not solo.is_empty():
		get_tree().quit()
		return
	abrir_pausa()
	abrir_mapa()
	await _esperar(0.5)
	await _foto(carpeta + "/10-mapa.png")
	cerrar_mapa()
	continuar()
	# vistas altas con la cámara libre
	jugador.activo = false
	var altas := [
		["08-centro-desde-arriba", Vector3(260, 110, 520), Vector3(80, 0, 40)],
		["09-bahia", Vector3(-150, 160, -420), Vector3(500, 0, 200)],
	]
	mundo.ciudad.objetivo = cam_menu
	cam_menu.current = true
	Calidad.cambiar_camara(cam_menu)
	cam_menu.far = 900.0
	for a in altas:
		var pos: Vector3 = a[1]
		pos.y += MtzDatos.alt(pos.x, pos.z)
		cam_menu.global_position = pos
		cam_menu.look_at(a[2])
		await _esperar_ciudad()
		await _foto(carpeta + "/" + a[0] + ".png")
	print("[ARTIFICE] informe\n" + medidor.informe())
	get_tree().quit()


## Qué mallas cargan más triángulos cerca de la cámara (solo para medir).
func _lista_costo(pos: Vector3) -> void:
	var cam := get_viewport().get_camera_3d()
	var grupos := {}
	for n in get_tree().root.find_children("*", "GeometryInstance3D", true, false):
		var g := n as GeometryInstance3D
		if not g.is_visible_in_tree():
			continue
		var filtro := OS.get_environment("COSTO_FILTRO")
		if filtro != "" and not String(g.get_path()).contains(filtro):
			continue
		var tris := 0
		var ab := AABB()
		if g is MeshInstance3D and (g as MeshInstance3D).mesh:
			var m := (g as MeshInstance3D).mesh
			for si in m.get_surface_count():
				var arr := m.surface_get_arrays(si)
				var idx = arr[Mesh.ARRAY_INDEX]
				tris += (idx.size() if idx != null else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()) / 3
			ab = g.global_transform * g.get_aabb()
		elif g is MultiMeshInstance3D and (g as MultiMeshInstance3D).multimesh:
			var mm := (g as MultiMeshInstance3D).multimesh
			if mm.mesh == null:
				continue
			var t1 := 0
			for si in mm.mesh.get_surface_count():
				var arr := mm.mesh.surface_get_arrays(si)
				var idx = arr[Mesh.ARRAY_INDEX]
				t1 += (idx.size() if idx != null else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()) / 3
			tris = t1 * (mm.visible_instance_count if mm.visible_instance_count >= 0 else mm.instance_count)
			ab = g.global_transform * g.get_aabb()
		else:
			continue
		var c := ab.get_center()
		if c.distance_to(pos) - ab.size.length() * 0.5 > cam.far:
			continue
		if g.visibility_range_end > 0.0 and c.distance_to(pos) > g.visibility_range_end + ab.size.length() * 0.5:
			continue
		if g.visibility_range_begin > 0.0 and c.distance_to(pos) < g.visibility_range_begin - ab.size.length() * 0.5:
			continue
		if not cam.is_position_in_frustum(c) and ab.size.length() < 40.0:
			continue
		var nom := String(g.name).rstrip("0123456789@").left(28)
		if filtro != "":
			var rn := ""
			if g is MeshInstance3D and (g as MeshInstance3D).mesh:
				rn = (g as MeshInstance3D).mesh.resource_name
			elif g is MultiMeshInstance3D:
				rn = "multi:" + (g as MultiMeshInstance3D).multimesh.mesh.resource_name
			nom = String(g.get_parent().name).left(18) + ":" + nom + ":" + rn + ":" + str(int(ab.get_center().x)) + "," + str(int(ab.get_center().z))
		if nom.contains("MeshInstance"):
			var pa := g.get_parent()
			nom = String(pa.name).left(20) + "/" + String(pa.get_parent().name if pa.get_parent() else "").left(16) + "/" + nom
		if g is MeshInstance3D and g.get_parent() is Skeleton3D:
			nom = "persona:" + nom
		var e: Array = grupos.get(nom, [0, 0])
		e[0] += tris
		e[1] += 1
		grupos[nom] = e
	var lista := []
	for k in grupos:
		lista.append([grupos[k][0], k, grupos[k][1]])
	lista.sort_custom(func(a, b): return a[0] > b[0])
	var total := 0
	for e in lista:
		total += e[0]
	print("[LISTA] total dentro del alcance=", total)
	for e in lista.slice(0, 30):
		print("[LISTA] ", e[1], " tris=", e[0], " n=", e[2])


func _esperar(s: float) -> void:
	await get_tree().create_timer(s).timeout


func _foto(ruta: String) -> void:
	if OS.get_environment("CAPT_SIN_HUD") != "":
		for cl in get_tree().root.find_children("*", "CanvasLayer", true, false):
			if cl.name != "Globos":   # los globos de diálogo sí salen: son parte del mundo
				(cl as CanvasLayer).visible = false
		await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	if img:
		img.save_png(ruta)
		print("[ARTIFICE] captura ", ruta)
		var anims := 0
		for ap in get_tree().root.find_children("*", "AnimationPlayer", true, false):
			if (ap as AnimationPlayer).active and (ap as AnimationPlayer).is_playing() \
					and (ap as AnimationPlayer).callback_mode_process != AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL:
				anims += 1
		print("[COSTO] dibujos=", Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
				" triangulos=", Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME),
				" objetos=", Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME),
				" animados=", anims, " proceso_ms=", snappedf(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0, 0.1),
				" fisica_ms=", snappedf(Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS) * 1000.0, 0.1))

## Hornear la luz del parque: saca dos mapas de alturas de todo lo que hay (vistos desde arriba y
## desde abajo, sin gente ni tráfico) y el suelo; herramientas/hornear_luz.py hace con ellos las
## sombras largas del sol, las de las copas de los árboles y la oclusión ambiental.
func _hornear_alturas(carpeta: String) -> void:
	DirAccess.make_dir_recursive_absolute(carpeta)
	var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://recursos/mundo/sombras_parque.json"))
	var x0: float = j["x0"]
	var z0: float = j["z0"]
	var x1: float = j["x1"]
	var z1: float = j["z1"]
	var ancho := int((x1 - x0) * 4.0)
	var alto := int((z1 - z0) * 4.0)
	# suelo a 1 m por píxel
	var suelo := Image.create(int(x1 - x0) + 1, int(z1 - z0) + 1, false, Image.FORMAT_RF)
	var f := FileAccess.open(carpeta + "/suelo.f32", FileAccess.WRITE)
	for zi in suelo.get_height():
		for xi in suelo.get_width():
			var a := MtzDatos.alt(x0 + xi, z0 + zi)
			suelo.set_pixel(xi, zi, Color(a, 0, 0))
			f.store_float(a)
	f.close()
	var tex := ImageTexture.create_from_image(suelo)
	var mat := ShaderMaterial.new()
	mat.shader = load("res://shaders/altura_hornear.gdshader")
	mat.set_shader_parameter("suelo", tex)
	# el píxel 0 del suelo está en x0; el último en x0 + ancho de la imagen - 1
	mat.set_shader_parameter("rect", Vector4(x0 - 0.5, z0 - 0.5, x0 + suelo.get_width() - 0.5, z0 + suelo.get_height() - 0.5))
	for nombre in ["Gente", "Vida"]:
		for nd in get_tree().root.find_children(nombre, "", true, false):
			if nd is Node3D:
				(nd as Node3D).visible = false
	# carros y bancos llevan su propia sombra dura del sol (MtzSombras.SOL_SUELO): fuera del horneado
	for nd in get_tree().root.find_children("Trafico", "", true, false):
		for h in nd.get_children():
			if h is Node3D:
				(h as Node3D).visible = false
	for nd in get_tree().get_nodes_in_group("sin_hornear"):
		if nd is Node3D:
			(nd as Node3D).visible = false
	for gi in get_tree().root.find_children("*", "GeometryInstance3D", true, false):
		if gi is Label3D or gi is SpriteBase3D or gi is CPUParticles3D or gi is GPUParticles3D:
			(gi as Node3D).visible = false
			continue
		var g := gi as GeometryInstance3D
		g.material_override = mat
		g.visibility_range_end = 0.0
		g.visibility_range_begin = 0.0
		g.lod_bias = 100.0
	var vp := SubViewport.new()
	vp.size = Vector2i(ancho, alto)
	vp.world_3d = get_viewport().world_3d
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.msaa_3d = Viewport.MSAA_DISABLED
	add_child(vp)
	var cam := Camera3D.new()
	cam.projection = Camera3D.PROJECTION_ORTHOGONAL
	cam.keep_aspect = Camera3D.KEEP_WIDTH
	cam.size = x1 - x0
	cam.near = 0.5
	cam.far = 600.0
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color.BLACK
	env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	cam.environment = env
	vp.add_child(cam)
	var cx := (x0 + x1) * 0.5
	var cz := (z0 + z1) * 0.5
	for vista in [["arriba", 250.0, -90.0], ["abajo", -250.0, 90.0]]:
		cam.global_position = Vector3(cx, vista[1], cz)
		cam.rotation_degrees = Vector3(vista[2], 0, 0)
		cam.current = true
		for i in 6:
			await RenderingServer.frame_post_draw
		vp.get_texture().get_image().save_png(carpeta + "/" + vista[0] + ".png")
		print("[HORNEAR] ", vista[0])
	print("[HORNEAR] sol ", luz_sol_dir())


func luz_sol_dir() -> Vector3:
	for l in get_tree().root.find_children("*", "DirectionalLight3D", true, false):
		return (l as DirectionalLight3D).global_transform.basis.z   # hacia el sol
	return Vector3.UP


## Video de prueba de la conducta de la gente (con --write-movie y --fixed-fps), montado en tres
## tomas en la plaza abierta del rincón, con caminantes a los que se les da un tramo recto:
## 1) el jugador camina hacia dos que vienen de frente: se apartan y protestan;
## 2) dos se cruzan delante de la cámara y se saludan; 3) uno va a sentarse a un banco libre y,
## cuando el jugador se acerca, le habla.
func _video() -> void:
	MtzPersonas.demo = true
	Ajustes.calidad = OS.get_environment("CAPT_CALIDAD") if OS.get_environment("CAPT_CALIDAD") != "" else "alta"   # fija: a fotogramas lentos el ajuste automático bajaría la calidad
	Ajustes.cambiado.emit()
	var g: MtzPersonas = get_tree().root.find_child("Gente", true, false)
	if g == null:
		return
	# paseo ancho entre los dos canteros del este (12 m de losas): nadie pisa el césped
	var c0 := Vector3(-67.5, 0, 33.5)   # al oeste de la fuente de Leda, que quedaba delante de la cámara
	c0.y = MtzDatos.alt(c0.x, c0.z)
	var fr := Vector3(-1.0, 0, 0.0)   # a lo largo del paseo, hacia la estatua
	var la := fr.cross(Vector3.UP)
	var usados: Array = []
	var tramo := func(p: Dictionary, a: Vector3, b: Vector3) -> void:
		var r := PackedVector3Array()
		for q: Vector3 in [a, b]:
			var w := q
			w.y = MtzDatos.alt(q.x, q.z) + 0.12
			r.append(g.to_local(w))
		p["ruta"] = r
		p["i"] = 0
		p["t"] = 0.0
		p["sentido"] = 1
		p["calma"] = 0.0
		p["lat"] = 0.0
		p["decide"] = 99.0
		p["estado"] = "camina"
		(p["nodo"] as Node3D).global_position = g.to_global(r[0])
	var camara := func(pos: Vector3, mira: Vector3, cab: float) -> void:
		jugador.global_position = Vector3(pos.x, MtzDatos.alt(pos.x, pos.z) + 0.5, pos.z)
		var d := mira - pos
		jugador.rotation.y = atan2(-d.x, -d.z)
		jugador.set("_cabeceo", cab)
	jugador.set_physics_process(false)
	await _esperar(0.5)
	print("[VIDEO] desde ", Engine.get_frames_drawn())
	# --- toma 1 (9 s): dos caminantes de frente; el jugador avanza despacio hacia ellos
	var w1 := g.video_caminante(c0, usados)
	usados.append(w1)
	var w2 := g.video_caminante(c0, usados)
	usados.append(w2)
	tramo.call(w1, c0 + fr * 6.0 + la * 0.6, c0 - fr * 6.0 + la * 0.6)
	tramo.call(w2, c0 + fr * 9.5 - la * 0.7, c0 - fr * 6.0 - la * 0.7)
	for w: Dictionary in [w1, w2]:
		w["vel"] = 1.05
		g._anim(w, "Walk", 1.05 / 1.25)
	var cam := c0
	var t := 0.0
	while t < 10.0:
		var dt := get_process_delta_time()
		t += dt
		cam += fr * dt * 0.3
		camara.call(cam, cam + fr * 5.0, -0.1)
		await get_tree().process_frame
	# --- toma 2 (9 s): dos se cruzan delante y se saludan
	var w3 := g.video_caminante(c0 + fr * 8.0, usados)
	usados.append(w3)
	var w4 := g.video_caminante(c0 + fr * 8.0, usados)
	usados.append(w4)
	var cruce := c0 + fr * 5.0
	tramo.call(w3, cruce - la * 4.0, cruce + la * 4.0)
	tramo.call(w4, cruce + la * 4.0, cruce - la * 4.0)
	t = 0.0
	while t < 9.0:
		t += get_process_delta_time()
		camara.call(c0, cruce, -0.08)
		await get_tree().process_frame
	# --- toma 3 (14 s): uno va a sentarse; luego el jugador se acerca y le habla
	var w5 := g.video_caminante(c0, usados)
	if not w5.is_empty():
		# lo trae caminando por la plaza hasta el banco libre más cercano al rincón
		tramo.call(w5, c0 + fr * 7.0 + la * 1.5, c0 + fr * 7.0 + la * 0.5)
		var asiento: Vector3 = g.video_banco(w5, c0 + fr * 3.0)
		# la cámara delante del banco y un poco de lado: se le ve la cara al sentarse
		var desde := asiento
		if w5.has("asiento"):
			var fb: Vector3 = g.video_banco_frente(w5)
			desde = asiento + fb * 3.4 - fb.cross(Vector3.UP) * 1.2
		var mira := asiento
		t = 0.0
		var pos := desde
		while t < 14.0:
			var dt := get_process_delta_time()
			t += dt
			var n5: Node3D = w5["nodo"]
			if OS.get_environment("DEPURA") != "" and int(t * 2.0) != int((t - dt) * 2.0):
				var sk5: Skeleton3D = n5.find_children("*", "Skeleton3D", true, false)[0]
				var hb := sk5.find_bone("DEF-hips")
				if hb < 0:
					hb = sk5.find_bone("pelvis")
				var hy: float = (sk5.global_transform * sk5.get_bone_global_pose(hb)).origin.y - n5.global_position.y if hb >= 0 else -1.0
				print("[W5] t=%.1f estado=%s anim=%s cadera_sobre_suelo=%.2f nombre=%s tipo=%s sk=%s ap_actual=%s" % [t, w5["estado"], (w5["anim"] as AnimationPlayer).current_animation, hy, n5.name, w5.get("tipo", ""), sk5.get_path(), (w5["anim"] as AnimationPlayer).get_path()])
			if w5["estado"] == "descansa" and pos.distance_to(asiento) > 2.4:
				pos = pos.move_toward(asiento, dt * 0.4)
			mira = mira.lerp(n5.global_position, minf(1.0, dt * 2.0))
			camara.call(pos, mira, -0.15)
			await get_tree().process_frame
	# --- toma 4 (6 s): dentro del Biscuit, la cámara avanza despacio hacia el escenario
	var fov0: float = jugador.camara.fov
	jugador.camara.fov = 68.0
	t = 0.0
	while t < 6.0:
		var dt := get_process_delta_time()
		t += dt
		var pb := Vector3(-28.6 + t * 0.1, 0, -8.9 - t * 0.18)
		camara.call(pb, Vector3(-28.0, 0, -16.0), 0.02)
		await get_tree().process_frame
	jugador.camara.fov = fov0
	# --- toma 5 (6 s): detrás de un carro en la calle, con el humo del escape
	var punto := Vector3(-120.0, 0, 30.0)
	camara.call(punto, punto + Vector3(0, 0, 1), 0.0)
	await _esperar(0.3)
	var humo: Node3D = null
	var md := 1e9
	for h in get_tree().root.find_children("Humo", "CPUParticles3D", true, false):
		var car0 := h.get_parent() as Node3D
		if car0 and car0.name.contains("uagua"):
			continue
		var dd: float = (h as Node3D).global_position.distance_to(punto)
		if dd < md:
			md = dd
			humo = h
	if humo:
		t = 0.0
		while t < 6.0:
			var dt := get_process_delta_time()
			t += dt
			var car := humo.get_parent() as Node3D
			var fw := car.global_transform.basis.z.normalized()
			var lado := fw.cross(Vector3.UP).normalized()
			var pc := humo.global_position - fw * (4.0 + t * 0.6) + lado * 0.9
			camara.call(pc, humo.global_position + fw * 2.0, -0.12)
			await get_tree().process_frame
	jugador.set_physics_process(true)
	print("[VIDEO] hasta ", Engine.get_frames_drawn())
	# cifras para el teléfono, con la cámara de vuelta en la plaza
	camara.call(c0, c0 + fr * 5.0, -0.05)
	await _esperar(0.5)
	print("[CIFRAS] dibujados=%d objetos=%d triangulos=%d nodos=%d mem_video_MB=%.0f mem_MB=%.0f sonidos=%d" % [
		Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
		Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME),
		Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME),
		Performance.get_monitor(Performance.OBJECT_NODE_COUNT),
		Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED) / 1048576.0,
		Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0,
		get_tree().root.find_children("Sonido_*", "AudioStreamPlayer3D", true, false).filter(func(a): return a.playing).size()])
