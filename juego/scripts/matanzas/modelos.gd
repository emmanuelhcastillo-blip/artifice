class_name MtzModelos
extends RefCounted
## Modelos hechos por código para repetir miles de veces en la ciudad:
## palma real, laurel, flamboyán, poste de luz de madera y tanque de agua de azotea.

static var listo := false
static var mallas := {}


static func preparar() -> void:
	if listo:
		return
	mallas["palma"] = _malla(_palma(), MtzMat.m["vegetacion"])
	mallas["laurel"] = _malla(_copa(Vector3(3.3, 2.5, 3.3), 5.9, 3.4, 46, 0.0, 11), MtzMat.m["vegetacion"])
	# laureles grandes de parque: copas anchas y altas que dan sombra, como en el Parque de la Libertad
	mallas["laurel_parque"] = _malla(_copa(Vector3(5.6, 3.4, 5.6), 9.0, 5.2, 260, 0.0, 17), MtzMat.m["vegetacion"])
	mallas["flamboyan"] = _malla(_copa(Vector3(4.6, 1.5, 4.6), 5.0, 2.8, 50, 0.62, 23), MtzMat.m["vegetacion"])
	mallas["poste"] = _malla(_poste(), MtzMat.m["liso"])
	mallas["tanque"] = _malla(_tanque(), MtzMat.m["liso"])
	mallas["farol"] = _malla(_farol(), MtzMat.m["liso"])
	listo = true


static func _malla(cap: MtzCapa, mat: Material) -> ArrayMesh:
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	am.surface_set_material(0, mat)
	return am


## Tubo entre dos puntos con radios distintos.
static func _tubo(cap: MtzCapa, p0: Vector3, p1: Vector3, r0: float, r1: float, lados: int, col0: Color, col1: Color, v0 := 0.0, v1 := 1.0) -> void:
	var eje := (p1 - p0).normalized()
	var a := eje.cross(Vector3.FORWARD if absf(eje.y) > 0.9 else Vector3.UP).normalized()
	var b := eje.cross(a).normalized()
	var base := cap.v.size()
	for k in lados + 1:
		var ang := TAU * k / lados
		var dir := a * cos(ang) + b * sin(ang)
		cap.punto(p0 + dir * r0, dir, col0, Vector2(float(k) / lados, v0))
		cap.punto(p1 + dir * r1, dir, col1, Vector2(float(k) / lados, v1))
	for k in lados:
		var i := base + k * 2
		cap.quad_n(i, i + 1, i + 3, i + 2, (cap.n[i] + cap.n[i + 2]).normalized())


static func _caja(cap: MtzCapa, c: Vector3, t: Vector3, col: Color) -> void:
	var h := t * 0.5
	var caras := [
		[Vector3.UP, Vector3(-h.x, h.y, -h.z), Vector3(h.x, h.y, -h.z), Vector3(h.x, h.y, h.z), Vector3(-h.x, h.y, h.z)],
		[Vector3.DOWN, Vector3(-h.x, -h.y, -h.z), Vector3(h.x, -h.y, -h.z), Vector3(h.x, -h.y, h.z), Vector3(-h.x, -h.y, h.z)],
		[Vector3.RIGHT, Vector3(h.x, -h.y, -h.z), Vector3(h.x, h.y, -h.z), Vector3(h.x, h.y, h.z), Vector3(h.x, -h.y, h.z)],
		[Vector3.LEFT, Vector3(-h.x, -h.y, -h.z), Vector3(-h.x, h.y, -h.z), Vector3(-h.x, h.y, h.z), Vector3(-h.x, -h.y, h.z)],
		[Vector3.BACK, Vector3(-h.x, -h.y, h.z), Vector3(-h.x, h.y, h.z), Vector3(h.x, h.y, h.z), Vector3(h.x, -h.y, h.z)],
		[Vector3.FORWARD, Vector3(-h.x, -h.y, -h.z), Vector3(-h.x, h.y, -h.z), Vector3(h.x, h.y, -h.z), Vector3(h.x, -h.y, -h.z)],
	]
	for f in caras:
		var nor: Vector3 = f[0]
		var i0 := cap.punto(c + f[1], nor, col, Vector2(0, 0))
		var i1 := cap.punto(c + f[2], nor, col, Vector2(1, 0))
		var i2 := cap.punto(c + f[3], nor, col, Vector2(1, 1))
		var i3 := cap.punto(c + f[4], nor, col, Vector2(0, 1))
		cap.quad_n(i0, i1, i2, i3, nor)


static func _palma() -> MtzCapa:
	var cap := MtzCapa.new()
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	var gris := Color(0.74, 0.72, 0.68, 1.0)
	var verde := Color(0.34, 0.5, 0.26, 1.0)
	var curva := Vector3(0.35, 0, 0.1)
	# tronco de palma real: anillos finos marcados (las cicatrices de las pencas caídas), más
	# oscuro y manchado abajo; de cerca ya no es un cilindro gris liso como una pared
	var tramos := 40
	for k in tramos:
		var t0 := float(k) / tramos
		var t1 := float(k + 1) / tramos
		var y0 := t0 * 9.6
		var y1 := t1 * 9.6
		var r0 := 0.33 + sin(t0 * PI * 0.8) * 0.05 - t0 * 0.09
		var r1 := 0.33 + sin(t1 * PI * 0.8) * 0.05 - t1 * 0.09
		var base_c := gris.lerp(Color(0.5, 0.47, 0.42, 1.0), clampf(1.0 - y0 / 1.8, 0.0, 1.0) * 0.7)
		var c0 := base_c * (0.8 if k % 2 == 0 else 1.0)
		var c1 := base_c * (1.0 if k % 2 == 0 else 0.92)
		c0.a = 1.0
		c1.a = 1.0
		_tubo(cap, Vector3(0, y0, 0) + curva * t0 * t0, Vector3(0, y1, 0) + curva * t1 * t1, r0, r1, 16, c0, c1, y0 / 3.0, y1 / 3.0)
	var top := Vector3(0, 9.6, 0) + curva
	_tubo(cap, top, top + Vector3(0, 1.9, 0), 0.26, 0.21, 8, verde, verde * 0.9, 0.0, 0.6)
	var copa := top + Vector3(0, 1.9, 0)
	var pencas := 16
	for f in pencas:
		var ang := TAU * f / pencas + rng.randf() * 0.3
		var elev := deg_to_rad(rng.randf_range(-35.0, 62.0))
		var largo := rng.randf_range(3.6, 4.6)
		var d := Vector3(cos(ang), 0, sin(ang))
		var lado := d.cross(Vector3.UP).normalized()
		var col := Color(0.24, 0.4, 0.14, 0.0) * rng.randf_range(0.85, 1.15)
		col.a = 0.0
		var seg := 10
		var base := cap.v.size()
		for s in seg + 1:
			var t := float(s) / seg
			var p := copa + d * cos(elev) * largo * t + Vector3.UP * (sin(elev) * largo * t - 1.9 * t * t)
			var ancho := 0.75
			var nor := (Vector3.UP + d * 0.2).normalized()
			cap.punto(p - lado * ancho, nor, col, Vector2(0, t))
			cap.punto(p + lado * ancho, nor, col, Vector2(1, t))
		for s in seg:
			var i := base + s * 2
			cap.quad_n(i, i + 2, i + 3, i + 1, Vector3.UP)
	return cap


## Copa de hojas: tarjetas cruzadas dentro de un elipsoide, con normales hacia fuera para una luz suave.
static func _copa(radios: Vector3, centro_y: float, tronco: float, tarjetas: int, flor: float, semilla: int) -> MtzCapa:
	var cap := MtzCapa.new()
	var rng := RandomNumberGenerator.new()
	rng.seed = semilla
	var corteza := Color(0.38, 0.33, 0.28, 1.0)
	_tubo(cap, Vector3.ZERO, Vector3(0, tronco, 0), 0.3, 0.2, 7, corteza, corteza * 0.9, 0.0, 1.0)
	for b in 4:
		var ang := TAU * b / 4.0 + 0.4
		var fin := Vector3(cos(ang) * radios.x * 0.55, centro_y + rng.randf_range(-0.3, 0.6), sin(ang) * radios.z * 0.55)
		_tubo(cap, Vector3(0, tronco - 0.3, 0), fin, 0.17, 0.07, 5, corteza, corteza, 0.0, 1.0)
	var centro := Vector3(0, centro_y, 0)
	for k in tarjetas:
		var dir := Vector3(rng.randf_range(-1, 1), rng.randf_range(-0.6, 1), rng.randf_range(-1, 1)).normalized()
		var hondo := rng.randf_range(0.45, 0.98)
		var p := centro + dir * radios * hondo
		var nor := ((p - centro) / radios).normalized()
		# con más tarjetas, más pequeñas: la copa gana hojas y volumen sin crecer
		var tam := rng.randf_range(2.0, 2.9) * clampf(sqrt(110.0 / tarjetas), 0.55, 1.0)
		var a := nor.cross(Vector3(rng.randf_range(-1, 1), rng.randf_range(-1, 1), rng.randf_range(-1, 1)).normalized()).normalized()
		if a.length() < 0.1:
			a = Vector3.RIGHT
		var b := nor.cross(a).normalized()
		var col := Color(rng.randf_range(0.2, 0.3), rng.randf_range(0.37, 0.47), rng.randf_range(0.11, 0.17), 0.5)
		# las hojas de dentro y de abajo quedan más oscuras: la copa se ve hueca y con volumen
		var luz := lerpf(0.62, 1.08, smoothstep(0.45, 0.98, hondo)) * lerpf(0.8, 1.05, (dir.y + 0.6) / 1.6)
		col = Color(col.r * luz, col.g * luz, col.b * luz, 0.5)
		if rng.randf() < flor:
			col = Color(rng.randf_range(0.72, 0.85), rng.randf_range(0.16, 0.28), rng.randf_range(0.05, 0.1), 0.5)
		var h := tam * 0.5
		var i0 := cap.punto(p - a * h - b * h, nor, col, Vector2(0, 0))
		var i1 := cap.punto(p + a * h - b * h, nor, col, Vector2(1, 0))
		var i2 := cap.punto(p + a * h + b * h, nor, col, Vector2(1, 1))
		var i3 := cap.punto(p - a * h + b * h, nor, col, Vector2(0, 1))
		cap.quad_n(i0, i1, i2, i3, nor)
	return cap


static func _poste() -> MtzCapa:
	var cap := MtzCapa.new()
	var madera := Color(0.36, 0.3, 0.24)
	var metal := Color(0.32, 0.33, 0.34)
	_tubo(cap, Vector3.ZERO, Vector3(0, 8.6, 0), 0.13, 0.095, 6, madera, madera * 0.85)
	_caja(cap, Vector3(0, 8.0, 0), Vector3(0.1, 0.12, 1.9), madera * 0.8)
	for z in [-0.8, 0.0, 0.8]:
		_caja(cap, Vector3(0, 8.12, z), Vector3(0.07, 0.14, 0.07), Color(0.85, 0.85, 0.8))
	_tubo(cap, Vector3(0, 6.9, 0), Vector3(1.55, 7.35, 0), 0.04, 0.035, 5, metal, metal)
	_caja(cap, Vector3(1.75, 7.3, 0), Vector3(0.6, 0.16, 0.26), metal * 0.8)
	_caja(cap, Vector3(1.75, 7.21, 0), Vector3(0.48, 0.03, 0.2), Color(1.0, 0.92, 0.7))
	return cap


static func _tanque() -> MtzCapa:
	var cap := MtzCapa.new()
	var blanco := Color(1, 1, 1)
	_tubo(cap, Vector3(0, 0, 0), Vector3(0, 1.3, 0), 0.62, 0.64, 12, blanco * 0.85, blanco)
	_tubo(cap, Vector3(0, 1.3, 0), Vector3(0, 1.48, 0), 0.64, 0.2, 12, blanco, blanco)
	return cap


## Farol colonial de hierro del Parque de la Libertad: base torneada, fuste fino, farol que se
## abre hacia arriba y remate de corona con puntas (video del parque, 27 dic. 2026).
static func _farol() -> MtzCapa:
	var cap := MtzCapa.new()
	var hierro := Color(0.08, 0.1, 0.09)
	var vidrio := Color(1.0, 0.93, 0.72)
	# base torneada
	_tubo(cap, Vector3.ZERO, Vector3(0, 0.18, 0), 0.22, 0.2, 10, hierro, hierro)
	_tubo(cap, Vector3(0, 0.18, 0), Vector3(0, 0.3, 0), 0.14, 0.13, 10, hierro, hierro)
	_tubo(cap, Vector3(0, 0.3, 0), Vector3(0, 0.55, 0), 0.13, 0.16, 10, hierro, hierro)
	_tubo(cap, Vector3(0, 0.55, 0), Vector3(0, 0.85, 0), 0.16, 0.08, 10, hierro, hierro)
	_tubo(cap, Vector3(0, 0.85, 0), Vector3(0, 0.95, 0), 0.1, 0.1, 8, hierro, hierro)
	# fuste
	_tubo(cap, Vector3(0, 0.95, 0), Vector3(0, 3.35, 0), 0.065, 0.045, 8, hierro, hierro)
	_tubo(cap, Vector3(0, 3.35, 0), Vector3(0, 3.48, 0), 0.1, 0.13, 8, hierro, hierro)
	# farol
	_tubo(cap, Vector3(0, 3.48, 0), Vector3(0, 3.56, 0), 0.13, 0.15, 6, hierro, hierro)
	_tubo(cap, Vector3(0, 3.56, 0), Vector3(0, 4.12, 0), 0.15, 0.22, 6, vidrio, vidrio)
	_tubo(cap, Vector3(0, 4.12, 0), Vector3(0, 4.2, 0), 0.25, 0.25, 6, hierro, hierro)
	_tubo(cap, Vector3(0, 4.2, 0), Vector3(0, 4.42, 0), 0.25, 0.07, 6, hierro, hierro)
	# corona: seis puntas alrededor y una en el centro
	for k in 6:
		var a := TAU * k / 6.0
		var b := Vector3(sin(a) * 0.2, 4.2, cos(a) * 0.2)
		_tubo(cap, b, b + Vector3(0, 0.16, 0), 0.018, 0.004, 4, hierro, hierro)
	_tubo(cap, Vector3(0, 4.42, 0), Vector3(0, 4.5, 0), 0.05, 0.05, 6, hierro, hierro)
	_tubo(cap, Vector3(0, 4.5, 0), Vector3(0, 4.68, 0), 0.04, 0.003, 6, hierro, hierro)
	return cap
