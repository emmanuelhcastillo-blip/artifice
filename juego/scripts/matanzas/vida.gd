class_name MtzVida
extends Node3D
## Animales del parque: bandadas de palomas que picotean en las losas y levantan vuelo cuando
## alguien se acerca, y perros callejeros que deambulan, siguen un rato al jugador y se echan
## a la sombra. Todo hecho por código, sin modelos de terceros. Las palomas van en dos
## MultiMesh (cuerpos y alas) para que una bandada cueste casi lo mismo que una sola paloma.

const BANDADAS := [Vector2(-88.5, 50.0), Vector2(-108.0, 62.0), Vector2(-70.0, 4.5), Vector2(-125.5, 33.0)]
const POR_BANDADA := 14
const SUSTO := 4.5          # metros: más cerca que esto, levantan vuelo
const PERROS := [Vector2(-120.0, 62.5), Vector2(-96.0, 2.0), Vector2(-60.0, 64.0)]

var _ox := 0.0
var _oz := 0.0
var rng := RandomNumberGenerator.new()
var _cuerpos: MultiMesh
var _alas: MultiMesh
var _aves: Array = []      # {p, base, dir, estado, t, vel, alto, aleteo}
var _perros: Array = []    # {nodo, patas[], cola, p, meta, estado, t}
var _gato_cola: Node3D
var _rata: Node3D
var _rata_t := 0.0


static func montar(raiz: Node3D, ox: float, oz: float) -> void:
	var v := MtzVida.new()
	v.name = "Vida"
	v._ox = ox
	v._oz = oz
	raiz.add_child(v)
	v._armar()


func _suelo(q: Vector2) -> float:
	return MtzDatos.alt(q.x, q.y) + 0.12


var _arrullos: Array = []


func _armar() -> void:
	rng.seed = 79083
	var mat := MtzMat.comic(null, 1.0, Color(1, 1, 1))
	# --- palomas
	var gris := [Color(0.55, 0.57, 0.62), Color(0.42, 0.43, 0.48), Color(0.68, 0.68, 0.7), Color(0.35, 0.3, 0.28), Color(0.85, 0.84, 0.82)]
	_cuerpos = MultiMesh.new()
	_cuerpos.transform_format = MultiMesh.TRANSFORM_3D
	_cuerpos.use_colors = true
	_cuerpos.mesh = _malla_paloma()
	_alas = MultiMesh.new()
	_alas.transform_format = MultiMesh.TRANSFORM_3D
	_alas.use_colors = true
	_alas.mesh = _malla_alas()
	var n := BANDADAS.size() * POR_BANDADA
	_cuerpos.instance_count = n
	_alas.instance_count = n
	for b in BANDADAS.size():
		for k in POR_BANDADA:
			var c: Vector2 = BANDADAS[b]
			var p := c + Vector2(rng.randf_range(-3.5, 3.5), rng.randf_range(-3.5, 3.5))
			var col: Color = gris[rng.randi() % gris.size()]
			var i := _aves.size()
			_cuerpos.set_instance_color(i, col)
			_alas.set_instance_color(i, col.darkened(0.15))
			_aves.append({"p": Vector3(p.x, _suelo(p), p.y), "base": c, "dir": rng.randf() * TAU, "estado": 0,
					"t": rng.randf_range(0.5, 3.0), "vel": Vector3.ZERO, "aleteo": rng.randf() * TAU, "fase": rng.randf() * TAU})
	# arrullo de cada bandada (se oye solo de cerca)
	for c: Vector2 in BANDADAS:
		var a := MtzSonido.fuente(self, "palomas", -9.0, 11.0, Vector3.ZERO)
		if a:
			a.set_meta("donde", Vector3(c.x, _suelo(c) + 0.2, c.y))
			_arrullos.append(a)
	for mm: MultiMesh in [_cuerpos, _alas]:
		var mi := MultiMeshInstance3D.new()
		mi.multimesh = mm
		mi.material_override = mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.custom_aabb = AABB(Vector3(-5000, -200, -5000), Vector3(10000, 600, 10000))
		add_child(mi)
	# --- perros
	var pelajes := [Color(0.55, 0.38, 0.22), Color(0.82, 0.72, 0.52), Color(0.15, 0.13, 0.12), Color(0.9, 0.88, 0.82), Color(0.6, 0.5, 0.42)]
	for q: Vector2 in PERROS:
		_perros.append(_perro(pelajes[rng.randi() % pelajes.size()], q, mat))
	_gato(Vector2(-122.0, 77.45), mat)
	_basurero(Vector2(-42.2, 79.2), mat)
	_tarja_danzon()


# --------------------------------------------------------------- detalles escondidos

## Gato atigrado que vive en la puerta de la Botica Triolet, sentado y moviendo la cola.
func _gato(q: Vector2, mat: Material) -> void:
	var raiz := Node3D.new()
	add_child(raiz)
	raiz.position = Vector3(q.x - _ox, MtzDatos.alt(q.x, q.y) + 0.12, q.y - _oz)
	raiz.rotation.y = 0.0   # mira a la calle
	var cap := MtzCapa.new()
	var col := Color(0.85, 0.55, 0.25)
	bola(cap, Vector3(0, 0.13, -0.02), Vector3(0.08, 0.12, 0.09), col)
	bola(cap, Vector3(0, 0.27, 0.03), Vector3(0.065, 0.06, 0.06), col)
	for sx: float in [-0.035, 0.035]:
		MtzModelos._tubo(cap, Vector3(sx, 0.31, 0.03), Vector3(sx * 1.3, 0.36, 0.02), 0.022, 0.003, 4, col, col)
		bola(cap, Vector3(sx * 0.75, 0.285, 0.085), Vector3(0.012, 0.01, 0.006), Color(0.3, 0.7, 0.2), 3, 5)
		MtzModelos._tubo(cap, Vector3(sx, 0.0, 0.06), Vector3(sx, 0.12, 0.04), 0.017, 0.017, 4, col, col)
	bola(cap, Vector3(0, 0.255, 0.088), Vector3(0.01, 0.008, 0.006), Color(0.9, 0.5, 0.55), 3, 5)
	for k in 4:
		bola(cap, Vector3(0, 0.15 + k * 0.035, -0.105), Vector3(0.07, 0.008, 0.01), col.darkened(0.35), 3, 6)
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	raiz.add_child(mi)
	_gato_cola = Node3D.new()
	_gato_cola.position = Vector3(0, 0.03, -0.1)
	raiz.add_child(_gato_cola)
	var cc := MtzCapa.new()
	MtzModelos._tubo(cc, Vector3.ZERO, Vector3(0.12, 0.01, -0.1), 0.015, 0.012, 5, col, col)
	MtzModelos._tubo(cc, Vector3(0.12, 0.01, -0.1), Vector3(0.2, 0.08, -0.05), 0.012, 0.008, 5, col, col.darkened(0.3))
	var cm := MeshInstance3D.new()
	var ca := ArrayMesh.new()
	ca.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cc.arrays())
	cm.mesh = ca
	cm.material_override = mat
	_gato_cola.add_child(cm)


## Montón de basura en la esquina, quemándose: lo que la prensa de Matanzas mostró en 2026
## (Girón y CiberCuba, mayo de 2026). Con una rata que se asoma y vuelve a esconderse.
func _basurero(q: Vector2, mat: Material) -> void:
	var o := Vector3(q.x - _ox, MtzDatos.alt(q.x, q.y) + 0.12, q.y - _oz)
	var cap := MtzCapa.new()
	var cols := [Color(0.15, 0.15, 0.17), Color(0.25, 0.4, 0.2), Color(0.6, 0.5, 0.35), Color(0.85, 0.85, 0.82), Color(0.3, 0.3, 0.5), Color(0.5, 0.25, 0.2)]
	for k in 26:
		var a := rng.randf() * TAU
		var r := sqrt(rng.randf()) * 1.3
		var p := o + Vector3(cos(a) * r, 0, sin(a) * r * 0.8)
		var alto := (1.3 - r) * 0.35 + 0.08
		bola(cap, p + Vector3(0, alto * 0.5, 0), Vector3(rng.randf_range(0.15, 0.3), alto, rng.randf_range(0.15, 0.28)), cols[rng.randi() % cols.size()], 4, 6)
	for k in 6:
		var a := rng.randf() * TAU
		MtzModelos._caja(cap, o + Vector3(cos(a) * 1.5, 0.03, sin(a) * 1.2), Vector3(0.3, 0.02, 0.22), Color(0.6, 0.5, 0.35))
	# parte quemada en el centro
	bola(cap, o + Vector3(0.1, 0.05, 0), Vector3(0.45, 0.05, 0.35), Color(0.1, 0.09, 0.08), 3, 8)
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	# humo de la quema
	var h := CPUParticles3D.new()
	h.position = o + Vector3(0.1, 0.25, 0)
	h.amount = 26
	h.lifetime = 4.0
	h.direction = Vector3(0.2, 1, 0)
	h.spread = 12.0
	h.initial_velocity_min = 0.5
	h.initial_velocity_max = 0.9
	h.gravity = Vector3(0.15, 0.25, 0)
	h.scale_amount_min = 0.5
	h.scale_amount_max = 0.8
	var crece := Curve.new()
	crece.add_point(Vector2(0, 0.4))
	crece.add_point(Vector2(1, 2.4))
	h.scale_amount_curve = crece
	var g := Gradient.new()
	g.set_color(0, Color(0.35, 0.33, 0.32, 0.75))
	g.set_color(1, Color(0.7, 0.7, 0.72, 0.0))
	h.color_ramp = g
	var qm := QuadMesh.new()
	qm.size = Vector2(1.0, 1.0)
	var mh := StandardMaterial3D.new()
	mh.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mh.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mh.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	mh.vertex_color_use_as_albedo = true
	var gt := GradientTexture2D.new()
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.5)
	gt.fill_to = Vector2(1.0, 0.5)
	var gg := Gradient.new()
	gg.set_color(0, Color(1, 1, 1, 1))
	gg.set_color(1, Color(1, 1, 1, 0))
	gt.gradient = gg
	mh.albedo_texture = gt
	qm.material = mh
	h.mesh = qm
	h.visibility_aabb = AABB(Vector3(-4, -1, -4), Vector3(8, 12, 8))
	add_child(h)
	# brasas
	var fuego := MtzCapa.new()
	for k in 5:
		bola(fuego, o + Vector3(rng.randf_range(-0.25, 0.35), 0.1, rng.randf_range(-0.2, 0.2)), Vector3(0.05, 0.12, 0.05), [Color(1, 0.55, 0.1), Color(1, 0.85, 0.3)][k % 2], 3, 5)
	var fm := MeshInstance3D.new()
	var fa := ArrayMesh.new()
	fa.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, fuego.arrays())
	fm.mesh = fa
	var mf := StandardMaterial3D.new()
	mf.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mf.vertex_color_use_as_albedo = true
	fm.material_override = mf
	add_child(fm)
	# la rata
	_rata = Node3D.new()
	add_child(_rata)
	_rata.position = o + Vector3(-0.9, 0, 0.6)
	var rc := MtzCapa.new()
	var gris := Color(0.35, 0.32, 0.3)
	bola(rc, Vector3(0, 0.05, 0), Vector3(0.05, 0.045, 0.1), gris)
	bola(rc, Vector3(0, 0.06, 0.1), Vector3(0.03, 0.03, 0.045), gris)
	MtzModelos._tubo(rc, Vector3(0, 0.03, -0.09), Vector3(0.02, 0.01, -0.28), 0.008, 0.003, 4, Color(0.7, 0.5, 0.5), Color(0.7, 0.5, 0.5))
	for sx: float in [-0.02, 0.02]:
		bola(rc, Vector3(sx, 0.09, 0.08), Vector3(0.012, 0.015, 0.006), Color(0.75, 0.55, 0.55), 3, 5)
	var rm := MeshInstance3D.new()
	var ra := ArrayMesh.new()
	ra.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, rc.arrays())
	rm.mesh = ra
	rm.material_override = mat
	_rata.add_child(rm)
	_rata.set_meta("casa", _rata.position)


## Tarja en la Sala José White: aquí, en el antiguo Liceo, sonó el primer danzón.
func _tarja_danzon() -> void:
	# estela de piedra en la acera, delante de la Sala, con la tarja de bronce inclinada
	var q := Vector2(-84.5, -10.3)
	var y := MtzDatos.alt(q.x, q.y)
	var o := Vector3(q.x - _ox, y, q.y - _oz)
	var cap := MtzCapa.new()
	MtzModelos._caja(cap, o + Vector3(0, 0.5, 0), Vector3(1.5, 1.0, 0.3), Color(0.72, 0.7, 0.66))
	MtzModelos._caja(cap, o + Vector3(0, 1.03, 0), Vector3(1.6, 0.06, 0.36), Color(0.62, 0.6, 0.56))
	MtzModelos._caja(cap, o + Vector3(0, 0.55, 0.155), Vector3(1.35, 0.7, 0.02), Color(0.55, 0.42, 0.2))
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = MtzMat.comic(null, 1.0, Color(1, 1, 1))
	add_child(mi)
	var l := Label3D.new()
	l.text = "Aquí, en el Liceo de Matanzas,\nsonó el primer danzón:\n«Las alturas de Simpson»\nMiguel Faílde · 1 de enero de 1879"
	l.font_size = 30
	l.pixel_size = 0.0021
	l.modulate = Color(0.98, 0.9, 0.65)
	l.outline_size = 0
	l.position = o + Vector3(0, 0.55, 0.17)
	l.visibility_range_end = 25.0
	add_child(l)


# --------------------------------------------------------------- modelos

static func bola(cap: MtzCapa, c: Vector3, r: Vector3, col: Color, nl := 6, nk := 9) -> void:
	var filas: Array = []
	for j in nl + 1:
		var phi := PI * j / nl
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


func _malla_paloma() -> ArrayMesh:
	# mirando a +z: cuerpo, pecho, cabeza con pico y cola; el color de la instancia lo tiñe
	var cap := MtzCapa.new()
	var w := Color(1, 1, 1)
	bola(cap, Vector3(0, 0.11, 0), Vector3(0.075, 0.07, 0.13), w)
	bola(cap, Vector3(0, 0.13, 0.08), Vector3(0.06, 0.06, 0.06), Color(0.85, 0.88, 0.9))
	bola(cap, Vector3(0, 0.2, 0.13), Vector3(0.038, 0.04, 0.042), Color(0.75, 0.78, 0.85))
	bola(cap, Vector3(0, 0.155, 0.11), Vector3(0.045, 0.03, 0.04), Color(0.55, 0.75, 0.62))   # brillo verde del cuello
	MtzModelos._tubo(cap, Vector3(0, 0.198, 0.165), Vector3(0, 0.192, 0.195), 0.009, 0.002, 5, Color(0.25, 0.22, 0.22), Color(0.25, 0.22, 0.22))
	bola(cap, Vector3(0, 0.12, -0.15), Vector3(0.05, 0.015, 0.07), Color(0.7, 0.7, 0.72))
	for sx: float in [-0.025, 0.025]:
		MtzModelos._tubo(cap, Vector3(sx, 0.055, 0.0), Vector3(sx, 0.0, 0.01), 0.007, 0.006, 4, Color(0.75, 0.3, 0.3), Color(0.75, 0.3, 0.3))
		bola(cap, Vector3(sx * 1.4, 0.21, 0.155), Vector3(0.006, 0.006, 0.006), Color(0.9, 0.45, 0.2), 3, 5)
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	return am


func _malla_alas() -> ArrayMesh:
	# dos alas planas que salen del lomo; el aleteo se hace girando la instancia en su eje z
	var cap := MtzCapa.new()
	for s: float in [-1.0, 1.0]:
		var a := cap.punto(Vector3(0.0, 0.0, 0.07), Vector3.UP, Color(1, 1, 1), Vector2.ZERO)
		var b := cap.punto(Vector3(0.3 * s, 0.12, 0.02), Vector3.UP, Color(0.8, 0.8, 0.82), Vector2.ZERO)
		var c := cap.punto(Vector3(0.26 * s, 0.1, -0.08), Vector3.UP, Color(0.35, 0.35, 0.38), Vector2.ZERO)
		var d := cap.punto(Vector3(0.0, 0.0, -0.09), Vector3.UP, Color(1, 1, 1), Vector2.ZERO)
		# dos caras para que se vean por arriba y por abajo
		cap.tri(a, b, c)
		cap.tri(a, c, d)
		cap.tri(a, c, b)
		cap.tri(a, d, c)
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	return am


func _perro(col: Color, q: Vector2, mat: Material) -> Dictionary:
	var raiz := Node3D.new()
	add_child(raiz)
	var cuerpo := Node3D.new()
	raiz.add_child(cuerpo)
	var cap := MtzCapa.new()
	var flaco := rng.randf_range(0.85, 1.0)
	bola(cap, Vector3(0, 0.37, -0.02), Vector3(0.105 * flaco, 0.105, 0.3), col)
	bola(cap, Vector3(0, 0.42, 0.24), Vector3(0.095, 0.11, 0.12), col)                      # pecho
	bola(cap, Vector3(0, 0.56, 0.38), Vector3(0.08, 0.08, 0.09), col)                    # cabeza
	bola(cap, Vector3(0, 0.53, 0.48), Vector3(0.045, 0.04, 0.07), col.lightened(0.15))  # hocico
	bola(cap, Vector3(0, 0.55, 0.55), Vector3(0.02, 0.018, 0.015), Color(0.08, 0.07, 0.07), 3, 5)
	for sx: float in [-0.042, 0.042]:
		bola(cap, Vector3(sx, 0.59, 0.45), Vector3(0.012, 0.012, 0.01), Color(0.06, 0.05, 0.05), 3, 5)
		bola(cap, Vector3(sx * 1.7, 0.6, 0.35), Vector3(0.022, 0.055, 0.035), col.darkened(0.2))   # orejas caídas
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 70.0
	cuerpo.add_child(mi)
	var patas: Array = []
	for pz: float in [0.2, -0.24]:
		for px: float in [-0.06, 0.06]:
			var pivote := Node3D.new()
			pivote.position = Vector3(px, 0.33, pz)
			cuerpo.add_child(pivote)
			var cp := MtzCapa.new()
			MtzModelos._tubo(cp, Vector3.ZERO, Vector3(0, -0.31, 0.01), 0.026, 0.019, 6, col, col.darkened(0.1))
			bola(cp, Vector3(0, -0.315, 0.025), Vector3(0.025, 0.017, 0.035), col.darkened(0.15), 3, 6)
			var pm := MeshInstance3D.new()
			var pa := ArrayMesh.new()
			pa.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cp.arrays())
			pm.mesh = pa
			pm.material_override = mat
			pm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			pm.visibility_range_end = 50.0
			pivote.add_child(pm)
			patas.append(pivote)
	var cola := Node3D.new()
	cola.position = Vector3(0, 0.42, -0.3)
	cuerpo.add_child(cola)
	var cc := MtzCapa.new()
	MtzModelos._tubo(cc, Vector3.ZERO, Vector3(0, 0.14, -0.12), 0.02, 0.008, 5, col, col)
	var cm := MeshInstance3D.new()
	var ca := ArrayMesh.new()
	ca.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cc.arrays())
	cm.mesh = ca
	cm.material_override = mat
	cola.add_child(cm)
	var sombra := MtzSombras.persona(raiz)
	raiz.position = Vector3(q.x - _ox, _suelo(q), q.y - _oz)
	return {"nodo": raiz, "cuerpo": cuerpo, "patas": patas, "cola": cola, "p": q, "casa": q, "meta": q,
			"estado": 0, "t": rng.randf_range(1.0, 4.0), "paso": 0.0, "sombra": sombra}


# --------------------------------------------------------------- comportamiento

func _yo() -> Vector2:
	var j := get_tree().get_first_node_in_group("jugador") as Node3D
	var p: Vector3
	if j:
		p = j.global_position
	else:
		var cam := get_viewport().get_camera_3d()
		p = cam.global_position if cam else Vector3(1e6, 0, 1e6)
	var l := to_local(p)
	return Vector2(l.x + _ox, l.z + _oz)


var _tiempo := 0.0
func _process(delta: float) -> void:
	for a: AudioStreamPlayer3D in _arrullos:
		if a.has_meta("donde"):
			a.global_position = a.get_meta("donde")
			a.remove_meta("donde")
	var yo := _yo()
	_tiempo += delta
	var tiempo := _tiempo   # tiempo de juego, igual en el video a fotogramas fijos
	_palomas(delta, yo, tiempo)
	_mover_perros(delta, yo, tiempo)
	if _gato_cola:
		_gato_cola.rotation.y = sin(tiempo * 1.7) * 0.6
	if _rata:
		# se asoma, corre un poco por la acera y vuelve al montón
		_rata_t += delta
		var casa: Vector3 = _rata.get_meta("casa")
		var f := fmod(_rata_t, 9.0)
		var fuera := 0.0
		if f > 5.0 and f < 7.0:
			fuera = (f - 5.0) / 2.0
		elif f >= 7.0:
			fuera = 1.0 - (f - 7.0) / 2.0
		_rata.position = casa + Vector3(-1.4, 0, 0.5) * fuera
		_rata.rotation.y = -2.0 if f < 7.0 else 1.1
		_rata.visible = fuera > 0.02


func _palomas(delta: float, yo: Vector2, tiempo: float) -> void:
	for i in _aves.size():
		var a: Dictionary = _aves[i]
		var p: Vector3 = a["p"]
		var plano := Vector2(p.x, p.z)
		var est: int = a["estado"]
		a["t"] = float(a["t"]) - delta
		var cabeceo := 0.0
		var abiertas := 0.0
		if est == 0:
			# en el suelo: caminan a pasitos y picotean
			if plano.distance_to(yo) < SUSTO:
				est = 1
				var huida := (plano - yo).normalized()
				a["vel"] = Vector3(huida.x * 3.0 + rng.randf_range(-1, 1), rng.randf_range(3.0, 4.5), huida.y * 3.0 + rng.randf_range(-1, 1))
				a["t"] = rng.randf_range(4.0, 7.0)
			elif float(a["t"]) < 0.0:
				a["dir"] = float(a["dir"]) + rng.randf_range(-1.2, 1.2)
				var base: Vector2 = a["base"]
				if plano.distance_to(base) > 4.0:
					a["dir"] = atan2(base.x - plano.x, base.y - plano.y)
				a["t"] = rng.randf_range(0.6, 2.5)
			var paso := 0.35 * delta * (1.0 if fmod(tiempo + float(a["fase"]), 2.0) < 1.2 else 0.0)
			plano += Vector2(sin(a["dir"]), cos(a["dir"])) * paso
			p = Vector3(plano.x, _suelo(plano), plano.y)
			cabeceo = maxf(0.0, sin((tiempo + float(a["fase"])) * 7.0)) * 0.5
		else:
			# en el aire: suben, dan una vuelta y vuelven a bajar cerca de su sitio
			var v: Vector3 = a["vel"]
			var base: Vector2 = a["base"]
			if float(a["t"]) > 0.0:
				var alrededor := Vector2(base.x - plano.x, base.y - plano.y).orthogonal().normalized() * 4.0
				v = v.lerp(Vector3(alrededor.x, (7.0 - p.y + _suelo(base)) * 0.6, alrededor.y), delta * 0.8)
			else:
				var meta := base + Vector2(rng.randf_range(-3, 3), rng.randf_range(-3, 3))
				var hacia := Vector3(meta.x - p.x, _suelo(meta) - p.y, meta.y - p.z)
				v = v.lerp(hacia.normalized() * 3.5, delta * 1.5)
				if hacia.length() < 0.4 or p.y < _suelo(plano) + 0.02:
					est = 0
					v = Vector3.ZERO
					a["t"] = rng.randf_range(1.0, 3.0)
			a["vel"] = v
			p += v * delta
			p.y = maxf(p.y, _suelo(Vector2(p.x, p.z)))
			if v.length() > 0.2:
				a["dir"] = atan2(v.x, v.z)
			a["aleteo"] = float(a["aleteo"]) + delta * 22.0
			abiertas = 1.0
		a["estado"] = est
		a["p"] = p
		var basis := Basis(Vector3.UP, a["dir"]) * Basis(Vector3.RIGHT, cabeceo)
		var org := Vector3(p.x - _ox, p.y, p.z - _oz)
		_cuerpos.set_instance_transform(i, Transform3D(basis, org))
		var ala := Transform3D(basis, org + basis * Vector3(0, 0.15, 0.0))
		if abiertas > 0.0:
			# las puntas de las alas están altas en la malla: escalar en y las sube y las baja
			var sy := sin(float(a["aleteo"])) * 1.3
			ala.basis = ala.basis * Basis.from_scale(Vector3(1.0, sy if absf(sy) > 0.06 else 0.06, 1.0))
		else:
			ala.basis = ala.basis * Basis.from_scale(Vector3(0.22, 0.25, 0.9))   # plegadas sobre el lomo
		_alas.set_instance_transform(i, ala)


func _mover_perros(delta: float, yo: Vector2, tiempo: float) -> void:
	for d: Dictionary in _perros:
		var p: Vector2 = d["p"]
		var est: int = d["estado"]
		d["t"] = float(d["t"]) - delta
		var vel := 0.0
		if est == 3:
			# echado a la sombra
			if float(d["t"]) < 0.0 or p.distance_to(yo) < 1.5:
				est = 0
				d["t"] = 1.0
		elif p.distance_to(yo) < 6.0 and p.distance_to(yo) > 1.6 and rng.randf() < 0.004:
			est = 2   # sigue al jugador un rato
			d["t"] = rng.randf_range(6.0, 12.0)
		if est == 2:
			d["meta"] = yo
			if float(d["t"]) < 0.0 or p.distance_to(d["casa"]) > 30.0:
				est = 1
				d["meta"] = d["casa"]
		elif est == 0 and float(d["t"]) < 0.0:
			if rng.randf() < 0.3:
				est = 3
				d["t"] = rng.randf_range(8.0, 16.0)
			else:
				est = 1
				var c: Vector2 = d["casa"]
				d["meta"] = c + Vector2(rng.randf_range(-8, 8), rng.randf_range(-6, 6))
		var meta: Vector2 = d["meta"]
		if est == 1 or est == 2:
			var falta := p.distance_to(meta)
			var cerca := 1.3 if est == 2 else 0.3
			if falta > cerca:
				vel = 2.4 if est == 2 and falta > 3.0 else 1.1
				var dir := (meta - p).normalized()
				p += dir * minf(vel * delta, falta)
				var n: Node3D = d["nodo"]
				n.rotation.y = lerp_angle(n.rotation.y, atan2(dir.x, dir.y), minf(1.0, delta * 6.0))
			elif est == 1:
				est = 0
				d["t"] = rng.randf_range(2.0, 6.0)
		d["estado"] = est
		d["p"] = p
		var nodo: Node3D = d["nodo"]
		nodo.position = Vector3(p.x - _ox, _suelo(p), p.y - _oz)
		# patas: paso alterno en diagonal; echado, el cuerpo baja y las patas se doblan
		d["paso"] = float(d["paso"]) + delta * vel * 7.0
		var cuerpo: Node3D = d["cuerpo"]
		var patas: Array = d["patas"]
		if est == 3:
			cuerpo.position.y = lerpf(cuerpo.position.y, -0.2, delta * 3.0)
			for k in 4:
				(patas[k] as Node3D).rotation.x = lerpf((patas[k] as Node3D).rotation.x, 1.45 if k < 2 else -1.45, delta * 3.0)
		else:
			cuerpo.position.y = lerpf(cuerpo.position.y, absf(sin(float(d["paso"]))) * 0.02, delta * 8.0)
			for k in 4:
				var lado := 1.0 if k == 0 or k == 3 else -1.0
				(patas[k] as Node3D).rotation.x = sin(float(d["paso"])) * 0.5 * lado * minf(1.0, vel)
		var cola: Node3D = d["cola"]
		cola.rotation.y = sin(tiempo * (9.0 if est == 2 else 3.0)) * 0.5
