extends SceneTree
# Inyecta toques como los de adb y mira qué hace el control táctil.
func _initialize():
	await process_frame
	var p = root.get_node("Principal")
	p.jugar()
	await process_frame
	var j = p.jugador
	var cab0 = j.cabeza.rotation.x
	var pos0 = j.global_position
	var vp = root
	print("tam tactil=", p.tactil.size, " ventana=", DisplayServer.window_get_size())
	_toque(0, Vector2(216, 540), true)
	for k in 20:
		_arrastre(0, Vector2(216, 540 - k * 9), Vector2(0, -9))
		await process_frame
	print("mover=", p.tactil.mover, " dedo_joy=", p.tactil._dedo_joy, " dedo_mirar=", p.tactil._dedo_mirar)
	for k in 30:
		await physics_frame
	_toque(0, Vector2(216, 360), false)
	print("cabeceo cambio=", rad_to_deg(j.cabeza.rotation.x - cab0), " avance=", (j.global_position - pos0).length())
	quit()

func _toque(i, pos, pressed):
	var e = InputEventScreenTouch.new(); e.index = i; e.position = pos; e.pressed = pressed
	Input.parse_input_event(e)

func _arrastre(i, pos, rel):
	var e = InputEventScreenDrag.new(); e.index = i; e.position = pos; e.relative = rel
	Input.parse_input_event(e)
