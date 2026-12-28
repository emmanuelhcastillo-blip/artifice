extends Node
## Ajustes del jugador, guardados en el teléfono (user://ajustes.cfg).

signal cambiado

const RUTA := "user://ajustes.cfg"

var sensibilidad: float = 1.0
var campo_vision: float = 75.0
var calidad: String = "auto"      # auto, baja, media, alta
var medidor: bool = false
var invertir_y: bool = false


func _ready() -> void:
	cargar()


func cargar() -> void:
	var cfg := ConfigFile.new()
	if cfg.load(RUTA) != OK:
		return
	sensibilidad = float(cfg.get_value("control", "sensibilidad", sensibilidad))
	campo_vision = float(cfg.get_value("control", "campo_vision", campo_vision))
	invertir_y = bool(cfg.get_value("control", "invertir_y", invertir_y))
	calidad = String(cfg.get_value("grafica", "calidad", calidad))
	# los niveles cambiaron el 27 dic. 2026: quien tenía uno fijo vuelve a automático una vez
	if int(cfg.get_value("grafica", "version", 0)) < 2:
		calidad = "auto"
	medidor = bool(cfg.get_value("grafica", "medidor", medidor))


func guardar() -> void:
	var cfg := ConfigFile.new()
	cfg.set_value("control", "sensibilidad", sensibilidad)
	cfg.set_value("control", "campo_vision", campo_vision)
	cfg.set_value("control", "invertir_y", invertir_y)
	cfg.set_value("grafica", "calidad", calidad)
	cfg.set_value("grafica", "version", 2)
	cfg.set_value("grafica", "medidor", medidor)
	cfg.save(RUTA)
	cambiado.emit()
