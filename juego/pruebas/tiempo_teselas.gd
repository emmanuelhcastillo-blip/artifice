extends SceneTree
## Mide cuánto tarda en construirse cada tesela (correr con --headless --script).
func _init() -> void:
	MtzDatos.cargar()
	var tot := 0.0
	var n := 0
	for k in [Vector2i(-1, 0), Vector2i(0, 0), Vector2i(1, 0), Vector2i(0, 1), Vector2i(1, 1), Vector2i(-2, 0), Vector2i(0, -1), Vector2i(3, 2)]:
		var t0 := Time.get_ticks_usec()
		var r := MtzTesela.construir(k.x, k.y)
		var ms := (Time.get_ticks_usec() - t0) / 1000.0
		tot += ms
		n += 1
		print(k, " ", ms, " ms  muros=", (r["muros"] as MtzCapa).i.size() / 3, " terreno=", (r["terreno"] as MtzCapa).i.size() / 3)
	print("media ", tot / n)
	quit()
