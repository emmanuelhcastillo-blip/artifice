extends Control
## Medidor de rendimiento: FPS, peor cuadro y botón para copiar un informe.
## Cada 5 s deja una línea en el registro (la prueba automática la lee).

const MUESTRAS := 600

var _tiempos := PackedFloat32Array()
var _i := 0
var _t_log := 0.0
var _etiqueta: Label
var _boton: Button


func _ready() -> void:
	_tiempos.resize(MUESTRAS)
	set_anchors_preset(Control.PRESET_TOP_LEFT)
	position = Vector2(16, 12)
	var caja := HBoxContainer.new()
	caja.add_theme_constant_override("separation", 10)
	add_child(caja)
	_etiqueta = Label.new()
	_etiqueta.add_theme_font_size_override("font_size", 20)
	_etiqueta.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.8))
	_etiqueta.add_theme_constant_override("outline_size", 6)
	caja.add_child(_etiqueta)
	_boton = Button.new()
	_boton.text = "Copiar informe"
	_boton.add_theme_font_size_override("font_size", 18)
	_boton.focus_mode = Control.FOCUS_NONE
	_boton.pressed.connect(copiar)
	caja.add_child(_boton)
	Ajustes.cambiado.connect(_mostrar)
	_mostrar()


func _mostrar() -> void:
	_etiqueta.visible = Ajustes.medidor
	_boton.visible = Ajustes.medidor


func _process(delta: float) -> void:
	_tiempos[_i % MUESTRAS] = delta * 1000.0
	_i += 1
	_t_log += delta
	if _i % 15 == 0 and _etiqueta.visible:
		var e := estadisticas()
		_etiqueta.text = "%d FPS · peor %d ms · %s" % [e["fps"], e["peor"], Calidad.nombre()]
	if _t_log >= 5.0:
		_t_log = 0.0
		var e := estadisticas()
		print("[ARTIFICE] fps=%d p95=%.1fms peor=%.1fms nivel=%s" % [e["fps"], e["p95"], e["peor"], Calidad.nombre()])


func estadisticas() -> Dictionary:
	var n: int = min(_i, MUESTRAS)
	if n == 0:
		return {"fps": 0, "peor": 0.0, "p95": 0.0, "media": 0.0}
	var lista: Array = []
	var suma := 0.0
	for k in n:
		lista.append(_tiempos[k])
		suma += _tiempos[k]
	lista.sort()
	var media := suma / n
	return {
		"fps": int(round(1000.0 / max(media, 0.001))),
		"media": media,
		"p95": float(lista[int(n * 0.95) - 1 if n > 20 else n - 1]),
		"peor": float(lista[n - 1]),
	}


func informe() -> String:
	var e := estadisticas()
	var vp := get_viewport()
	var lineas := [
		"ARTÍFICE · informe de rendimiento",
		"Teléfono: %s (%s)" % [OS.get_model_name(), OS.get_name()],
		"Gráfica: %s" % RenderingServer.get_video_adapter_name(),
		"Pantalla: %s · dibujo al %d %%" % [str(DisplayServer.window_get_size()), int(vp.scaling_3d_scale * 100)],
		"Calidad: %s (%s)" % [Calidad.nombre(), Ajustes.calidad],
		"FPS medio: %d · cuadro medio %.1f ms · p95 %.1f ms · peor %.1f ms" % [e["fps"], e["media"], e["p95"], e["peor"]],
		"Memoria estática: %d MB" % int(OS.get_static_memory_usage() / 1048576),
		"Objetos dibujados: %d · triángulos: %d" % [
			int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)),
			int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))],
	]
	return "\n".join(lineas)


func copiar() -> void:
	DisplayServer.clipboard_set(informe())
	_boton.text = "Copiado"
	await get_tree().create_timer(1.5).timeout
	_boton.text = "Copiar informe"
