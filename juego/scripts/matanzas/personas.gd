class_name MtzPersonas
extends Node3D
## Gente en el Parque de la Libertad: caminan por los senderos, se sientan en los bancos y
## conversan de pie. Maniquí y animaciones CC0 (Universal Animation Library de Quaternius),
## ropa pintada por partes en el sombreador. Solo se animan las cercanas al jugador.

const MODELO := "res://recursos/modelos/personas/persona.gltf"
const PIELES := [Color(0.93, 0.76, 0.62), Color(0.82, 0.62, 0.46), Color(0.66, 0.45, 0.31),
		Color(0.5, 0.33, 0.22), Color(0.36, 0.23, 0.15)]
const ROPA := [Color(0.95, 0.95, 0.93), Color(0.15, 0.3, 0.6), Color(0.85, 0.2, 0.2),
		Color(0.98, 0.8, 0.25), Color(0.3, 0.6, 0.4), Color(0.95, 0.55, 0.65), Color(0.25, 0.25, 0.28),
		Color(0.55, 0.75, 0.95), Color(0.9, 0.5, 0.2), Color(0.6, 0.4, 0.75)]
const PANTALON := [Color(0.18, 0.24, 0.42), Color(0.25, 0.3, 0.5), Color(0.12, 0.12, 0.14),
		Color(0.72, 0.65, 0.5), Color(0.4, 0.42, 0.45), Color(0.85, 0.85, 0.82)]
const PELO := [Color(0.05, 0.04, 0.035), Color(0.18, 0.11, 0.06), Color(0.35, 0.22, 0.1),
		Color(0.75, 0.75, 0.72)]
const DIST := 75.0

var gente: Array = []   # cada una: {nodo, anim, ruta, i, sentido, vel, estado}
var rng := RandomNumberGenerator.new()


static func montar(raiz: Node3D, d: Dictionary, ox: float, oz: float) -> void:
	if not ResourceLoader.exists(MODELO):
		return
	var g := MtzPersonas.new()
	g.name = "Gente"
	raiz.add_child(g)
	g._poblar(d, ox, oz)


func _poblar(d: Dictionary, ox: float, oz: float) -> void:
	rng.seed = 1693
	var escena: PackedScene = load(MODELO)
	var shader: Shader = load("res://shaders/persona.gdshader")
	var rutas: Array = []
	for s in d.get("senderos", []):
		var pts := PackedVector3Array()
		for q in s:
			pts.append(Vector3(q[0] - ox, MtzDatos.alt(q[0], q[1]) + 0.12, q[1] - oz))
		if pts.size() >= 2 and pts[0].distance_to(pts[pts.size() - 1]) > 6.0:
			rutas.append(pts)
	# caminantes
	for k in mini(20, rutas.size() * 3):
		var ruta: PackedVector3Array = rutas[k % rutas.size()]
		var p := _nueva(escena, shader)
		var i := rng.randi_range(0, ruta.size() - 2)
		p["ruta"] = ruta
		p["i"] = i
		p["t"] = rng.randf()
		p["sentido"] = 1 if rng.randf() < 0.5 else -1
		p["vel"] = rng.randf_range(1.05, 1.4)
		p["estado"] = "camina"
		_anim(p, "Walk" if rng.randf() < 0.8 else "Walk_Formal", p["vel"] / 1.25)
		gente.append(p)
	# sentados en los bancos
	var bancos: Array = d.get("bancos", [])
	var centro := Vector2(-88.3, 32.2)
	for k in mini(7, bancos.size()):
		var b: Array = bancos[(k * 5 + 3) % bancos.size()]
		var bp := Vector2(b[0], b[1])
		var hacia := Vector2(b[2], b[3]) if b.size() >= 4 else (centro - bp).normalized()
		var p := _nueva(escena, shader)
		var n: Node3D = p["nodo"]
		# la pose sentada deja la cadera 0.33 m detrás de los pies y a 0.54 m de altura: con la raíz
		# 0.23 m delante del centro del banco, la cadera cae en el asiento y la espalda en el respaldo
		var lado := Vector3(hacia.y, 0, -hacia.x) * (0.25 if k % 2 == 0 else -0.25)
		n.position = Vector3(bp.x - ox, MtzDatos.alt(bp.x, bp.y) + 0.12, bp.y - oz) + Vector3(hacia.x, 0, hacia.y) * 0.23 + lado
		n.rotation.y = atan2(hacia.x, hacia.y)
		p["estado"] = "sentado"
		# sentados en descanso, con las manos en los muslos (Sitting_Talking deja las manos en el aire)
		_anim(p, "Sitting_Idle", rng.randf_range(0.8, 1.1))
		gente.append(p)
	# dos parejas conversando junto al monumento
	var sitios := [Vector2(-80.5, 26.0), Vector2(-97.0, 40.5)]
	for sp in sitios:
		for lado in [-1.0, 1.0]:
			var p := _nueva(escena, shader)
			var n: Node3D = p["nodo"]
			var q: Vector2 = sp + Vector2(lado * 0.55, 0)
			n.position = Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.12, q.y - oz)
			n.rotation.y = -lado * PI * 0.5
			p["estado"] = "habla"
			_anim(p, "Idle_Talking" if lado > 0 else "Idle", rng.randf_range(0.9, 1.1))
			gente.append(p)
	# corrillo de cuatro en la esquina frente a la sede y dos esperando la guagua en Santa Teresa
	var corros := [[Vector2(-127.5, 63.8), 4, 0.75], [Vector2(-134.6, 31.0), 2, 0.6]]
	for cr: Array in corros:
		var cen2: Vector2 = cr[0]
		var cuantos: int = cr[1]
		for i in cuantos:
			var ang := TAU * i / cuantos + rng.randf_range(-0.25, 0.25)
			var q := cen2 + Vector2(cos(ang), sin(ang)) * float(cr[2])
			var p := _nueva(escena, shader)
			var n: Node3D = p["nodo"]
			n.position = Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.12, q.y - oz)
			var mira := (cen2 - q).normalized()
			n.rotation.y = atan2(mira.x, mira.y)
			p["estado"] = "habla"
			_anim(p, "Idle_Talking" if i % 2 == 0 else "Idle", rng.randf_range(0.85, 1.15))
			gente.append(p)


var _ultima_camisa := -1


func _nueva(escena: PackedScene, shader: Shader) -> Dictionary:
	var n: Node3D = escena.instantiate()
	add_child(n)
	var mat := ShaderMaterial.new()
	mat.shader = shader
	var mujer := rng.randf() < 0.5
	mat.set_shader_parameter("piel", PIELES[rng.randi() % PIELES.size()])
	# camisas distintas seguidas: nunca el mismo color que la persona anterior
	var ic := rng.randi() % ROPA.size()
	if ic == _ultima_camisa:
		ic = (ic + 1 + rng.randi() % (ROPA.size() - 1)) % ROPA.size()
	_ultima_camisa = ic
	mat.set_shader_parameter("camisa", ROPA[ic])
	var est := rng.randi() % 9
	mat.set_shader_parameter("estampado", est if est <= 5 else 0)
	mat.set_shader_parameter("camisa2", ROPA[(ic + 3 + rng.randi() % 3) % ROPA.size()].lerp(Color.WHITE, 0.3))
	mat.set_shader_parameter("pantalon", PANTALON[rng.randi() % PANTALON.size()])
	mat.set_shader_parameter("pelo", PELO[rng.randi() % PELO.size()])
	mat.set_shader_parameter("cejas_alto", rng.randf_range(-1.0, 1.0))
	mat.set_shader_parameter("sonrisa", rng.randf_range(0.1, 0.9))
	mat.set_shader_parameter("zapatos", [Color(0.1, 0.1, 0.1), Color(0.9, 0.9, 0.88), Color(0.35, 0.22, 0.12)][rng.randi() % 3])
	mat.set_shader_parameter("short", rng.randf() < (0.45 if mujer else 0.35))
	mat.set_shader_parameter("manga_larga", rng.randf() < 0.15)
	for m in n.find_children("*", "MeshInstance3D", true, false):
		var mi := m as MeshInstance3D
		mi.material_override = mat
		mi.visibility_range_end = DIST + 10.0
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# cuerpos distintos: gente gruesa, delgada, alta, baja y algún niño
	var nino := rng.randf() < 0.12
	if nino:
		n.scale = Vector3.ONE * rng.randf_range(0.6, 0.72)
	else:
		n.scale = Vector3.ONE * rng.randf_range(0.88, 1.05)
	var ancho := rng.randf_range(0.9, 1.22) if not nino else 1.0
	for sk in n.find_children("*", "Skeleton3D", true, false):
		var prop := MtzProporciones.new()
		prop.ancho = ancho
		sk.add_child(prop)
		_accesorios(sk as Skeleton3D, mujer, nino)
	var ap: AnimationPlayer = null
	var lista := n.find_children("*", "AnimationPlayer", true, false)
	if not lista.is_empty():
		ap = lista[0]
	return {"nodo": n, "anim": ap, "sombra": MtzSombras.persona(n)}


## Sombra de la persona en el suelo, corrida hacia donde cae la luz.
func _sombra(p: Dictionary, sube := 0.0) -> void:
	var s: MeshInstance3D = p["sombra"]
	var n: Node3D = p["nodo"]
	var c := MtzSombras.corrimiento()
	var giro := atan2(c.x, c.z)
	var bas := Basis(Vector3.UP, giro) * Basis.from_scale(Vector3(0.62, 1.0, 1.1))
	s.global_transform = Transform3D(bas, n.global_position + c * 0.42 + Vector3(0, 0.03 + sube, 0))


func _anim(p: Dictionary, nombre: String, velocidad: float) -> void:
	var ap: AnimationPlayer = p["anim"]
	if ap == null or not ap.has_animation(nombre):
		return
	var a := ap.get_animation(nombre)
	a.loop_mode = Animation.LOOP_LINEAR
	ap.play(nombre, -1, velocidad)
	ap.seek(rng.randf() * a.length, true)


var _sombras_listas := false


func _process(delta: float) -> void:
	if not _sombras_listas:
		_sombras_listas = true
		for p in gente:
			_sombra(p)
	var cam := get_viewport().get_camera_3d()
	if cam == null:
		return
	var yo := cam.global_position
	for p in gente:
		var n: Node3D = p["nodo"]
		var cerca := n.global_position.distance_to(yo) < DIST
		var ap: AnimationPlayer = p["anim"]
		if ap:
			ap.active = cerca
		if not cerca or p["estado"] != "camina":
			continue
		var ruta: PackedVector3Array = p["ruta"]
		var i: int = p["i"]
		var a := ruta[i]
		var b := ruta[i + 1]
		var tramo := maxf(a.distance_to(b), 0.01)
		var t: float = p["t"] + float(p["sentido"]) * p["vel"] * delta / tramo
		while t > 1.0 or t < 0.0:
			if t > 1.0:
				if i + 1 >= ruta.size() - 1:
					p["sentido"] = -1
					t = 2.0 - t
				else:
					i += 1
					t -= 1.0
			else:
				if i <= 0:
					p["sentido"] = 1
					t = -t
				else:
					i -= 1
					t += 1.0
			a = ruta[i]
			b = ruta[i + 1]
		p["i"] = i
		p["t"] = t
		var pos := a.lerp(b, t)
		var dir := (b - a) * float(p["sentido"])
		n.position = pos
		if dir.length() > 0.01:
			n.rotation.y = lerp_angle(n.rotation.y, atan2(dir.x, dir.z), minf(1.0, delta * 6.0))
		_sombra(p)


## Gorra, sombrero de yarey, pelo largo, mochila o bolso, para que no todos parezcan iguales.
func _accesorios(sk: Skeleton3D, mujer: bool, nino: bool) -> void:
	if sk == null:
		return
	var cap := MtzCapa.new()
	var cap_espalda := MtzCapa.new()
	var r := rng.randf()
	var oscuro: Color = PELO[rng.randi() % 3]
	if mujer and rng.randf() < 0.6:
		# melena o cola de caballo por detrás de la cabeza
		var largo := rng.randf_range(0.12, 0.26)
		# volumen redondo de pelo detrás de la cabeza, más largo o más corto
		_bola(cap, Vector3(0, 0.15 - largo * 0.45, -0.075), Vector3(0.1, 0.07 + largo * 0.5, 0.068), oscuro)
		if rng.randf() < 0.4:
			# moño o cola recogida
			_bola(cap, Vector3(0, 0.2, -0.13), Vector3(0.05, 0.05, 0.045), oscuro)
	if r < 0.22:
		# gorra con visera
		var c: Color = ROPA[rng.randi() % ROPA.size()]
		# copa redonda y visera curva, no cajas
		_bola(cap, Vector3(0, 0.17, -0.005), Vector3(0.107, 0.08, 0.112), c, 0.5)
		_bola(cap, Vector3(0, 0.172, 0.12), Vector3(0.088, 0.009, 0.075), c * 0.85)
	elif r < 0.32 and not nino:
		# sombrero de yarey
		var yarey := Color(0.88, 0.8, 0.55)
		MtzModelos._tubo(cap, Vector3(0, 0.18, 0), Vector3(0, 0.2, 0), 0.17, 0.17, 12, yarey, yarey)
		MtzModelos._tubo(cap, Vector3(0, 0.2, 0), Vector3(0, 0.31, 0), 0.115, 0.1, 10, yarey, yarey)
		MtzModelos._tubo(cap, Vector3(0, 0.2, 0), Vector3(0, 0.23, 0), 0.118, 0.118, 10, Color(0.25, 0.18, 0.12), Color(0.25, 0.18, 0.12))
	var b := rng.randf()
	if b < 0.25:
		# mochila
		var c: Color = [Color(0.15, 0.2, 0.35), Color(0.12, 0.12, 0.13), Color(0.6, 0.15, 0.15), Color(0.3, 0.45, 0.3)][rng.randi() % 4]
		# mochila redondeada, pegada a la espalda, con dos tirantes sobre los hombros
		_bola(cap_espalda, Vector3(0, 0.1, -0.17), Vector3(0.13, 0.16, 0.065), c)
		_bola(cap_espalda, Vector3(0, 0.05, -0.225), Vector3(0.09, 0.07, 0.03), c * 0.8)
		for sx: float in [-0.08, 0.08]:
			MtzModelos._tubo(cap_espalda, Vector3(sx, 0.24, -0.13), Vector3(sx, 0.3, 0.02), 0.015, 0.015, 5, c * 0.7, c * 0.7)
	_pegar(sk, "DEF-head", cap)
	_pegar(sk, "DEF-spine.003", cap_espalda)


## Elipsoide con normales suaves (corte: 1 entera, 0.5 solo la mitad de arriba).
func _bola(cap: MtzCapa, c: Vector3, r: Vector3, col: Color, corte := 1.0) -> void:
	var nl := 8
	var nk := 12
	var filas: Array = []
	for j in nl + 1:
		var phi := PI * corte * j / nl
		var fila: Array = []
		for k in nk:
			var th := TAU * k / nk
			var u := Vector3(sin(phi) * cos(th), cos(phi), sin(phi) * sin(th))
			fila.append(cap.punto(c + u * r, (u / r).normalized(), col, Vector2.ZERO))
		filas.append(fila)
	for j in nl:
		for k in nk:
			var a: int = filas[j][k]
			var b: int = filas[j][(k + 1) % nk]
			var d: int = filas[j + 1][(k + 1) % nk]
			var e: int = filas[j + 1][k]
			cap.tri(a, d, b)
			cap.tri(a, e, d)
	if corte < 1.0:
		var cen := cap.punto(c + Vector3(0, cos(PI * corte) * r.y, 0), Vector3.DOWN, col * 0.6, Vector2.ZERO)
		for k in nk:
			cap.tri(cen, filas[nl][(k + 1) % nk], filas[nl][k])


func _pegar(sk: Skeleton3D, hueso: String, cap: MtzCapa) -> void:
	if cap.vacia() or sk.find_bone(hueso) < 0:
		return
	var at := BoneAttachment3D.new()
	at.bone_name = hueso
	sk.add_child(at)
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = MtzMat.comic(null, 1.0, Color(1, 1, 1))
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = DIST + 10.0
	at.add_child(mi)
