extends SceneTree
## Vitrina de la gente: cada cuerpo de frente, de lado y de espaldas, de cerca, con la luz del
## juego. Uso: godot --path . --script res://pruebas/vitrina.gd -- --salida=/tmp/vit [--anim=Idle]
var salida := "/tmp/vitrina"
var anim := "Idle"
var cuerpos := ["hombre", "hombre2", "hombre3", "mujer", "mujer2", "mujer3", "viejo", "viejo2", "vieja", "vieja2", "gordo", "gorda", "nino", "nino2", "nina", "nina2"]
var tipos := {"viejo": "viejo", "viejo2": "viejo", "gordo": "dirigente", "nino": "nino", "nina": "nino", "nino2": "nino", "nina2": "nino"}

func _init():
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--salida="): salida = a.substr(9)
		if a.begins_with("--anim="): anim = a.substr(7)
		if a.begins_with("--cuerpos="): cuerpos = Array(a.substr(10).split(","))
	DirAccess.make_dir_recursive_absolute(salida)
	var raiz := Node3D.new()
	get_root().add_child(raiz)
	var env := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.55, 0.7, 0.9)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.6, 0.67, 0.84)
	e.ambient_light_energy = 0.72
	e.tonemap_mode = Environment.TONE_MAPPER_AGX
	env.environment = e
	raiz.add_child(env)
	var sol := DirectionalLight3D.new()
	sol.rotation_degrees = Vector3(-38, -35, 0)
	sol.light_energy = 1.6
	sol.light_color = Color(1.0, 0.93, 0.82)
	raiz.add_child(sol)
	var suelo := MeshInstance3D.new()
	var pm := PlaneMesh.new(); pm.size = Vector2(40, 10)
	suelo.mesh = pm
	var sm := StandardMaterial3D.new(); sm.albedo_color = Color(0.75, 0.72, 0.66)
	suelo.material_override = sm
	raiz.add_child(suelo)
	var x := 0.0
	for c in cuerpos:
		MtzPersonas.forzar_cuerpo = c
		var n := MtzPersonas.figura(tipos.get(c, ""), 7 + x as int, anim)
		n.position = Vector3(x, 0, 0)
		raiz.add_child(n)
		x += 1.2
	MtzPersonas.forzar_cuerpo = ""
	var cam := Camera3D.new()
	cam.fov = 30
	raiz.add_child(cam)
	await process_frame
	await process_frame
	x = 0.0
	for c in cuerpos:
		for vista in [["frente", Vector3(0, 0, 3.6)], ["lado", Vector3(3.6, 0, 0)], ["espalda", Vector3(0, 0, -3.6)], ["cara", Vector3(0.25, 0, 1.0)]]:
			var alto := 1.0 if vista[0] != "cara" else 1.45
			var obj := Vector3(x, alto * (0.75 if c.begins_with("ni") else 1.0), 0)
			cam.position = obj + vista[1]
			cam.fov = 30 if vista[0] != "cara" else 28
			cam.look_at(obj)
			for i in 3:
				await process_frame
			get_root().get_texture().get_image().save_png("%s/%s-%s.png" % [salida, c, vista[0]])
		x += 1.2
	quit()
