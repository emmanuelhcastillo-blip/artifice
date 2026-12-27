class_name MtzCarros
extends Node3D
## Tráfico alrededor del Parque de la Libertad: almendrones de los años cincuenta y Ladas que dan
## la vuelta por Milanés, Santa Teresa, Contreras y Ayuntamiento, dos guaguas paradas junto al
## parque en Santa Teresa (como en el video «Cuba en 360» de dic. 2026) y baches y parches en el
## asfalto. Todo hecho con cajas y cilindros, sin modelos de terceros.

const CROMO := Color(0.86, 0.87, 0.9)
const GOMA := Color(0.08, 0.08, 0.09)
const VIDRIO := Color(0.16, 0.2, 0.24)
const ALMENDRON := [Color(0.25, 0.72, 0.72), Color(0.82, 0.16, 0.16), Color(0.96, 0.89, 0.7),
		Color(0.95, 0.6, 0.66), Color(0.55, 0.76, 0.96), Color(0.32, 0.6, 0.42), Color(0.98, 0.82, 0.25),
		Color(0.2, 0.25, 0.5)]
const LADA := [Color(0.95, 0.95, 0.93), Color(0.3, 0.45, 0.75), Color(0.82, 0.75, 0.6),
		Color(0.55, 0.12, 0.14), Color(0.6, 0.62, 0.64)]
## Vuelta al parque por el carril de la derecha (x al este, z al sur), en metros del mundo.
const VUELTA := [
	Vector2(-50, 72.7), Vector2(-90, 72.7), Vector2(-118, 72.7), Vector2(-127, 71.6),
	Vector2(-133.5, 68.0), Vector2(-137.6, 62.0), Vector2(-139.1, 52.0), Vector2(-139.1, 20.0),
	Vector2(-139.1, 6.0), Vector2(-136.5, -1.0), Vector2(-131.0, -5.0), Vector2(-122.0, -6.8),
	Vector2(-107.0, -6.8), Vector2(-80.0, -5.2), Vector2(-56.0, -3.6), Vector2(-48.0, -2.0),
	Vector2(-43.6, 2.5), Vector2(-42.0, 10.0), Vector2(-42.4, 40.0), Vector2(-42.6, 64.0),
	Vector2(-44.5, 69.6), Vector2(-48.0, 72.2),
]
const VEL := 5.2
const HUECO := 8.5

var carros: Array = []   # cada uno: {cuerpo, s, largo}
var _pts: Array = []
var _acum: Array = []
var _total := 0.0
var _ox := 0.0
var _oz := 0.0


static func montar(raiz: Node3D, ox: float, oz: float) -> void:
	var c := MtzCarros.new()
	c.name = "Trafico"
	raiz.add_child(c)
	c._ox = ox
	c._oz = oz
	c._armar()


func _armar() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1959
	_pts = VUELTA.duplicate()
	_acum = [0.0]
	for k in _pts.size():
		var a: Vector2 = _pts[k]
		var b: Vector2 = _pts[(k + 1) % _pts.size()]
		_total += a.distance_to(b)
		_acum.append(_total)
	var mat := MtzMat.comic(null, 1.0, Color(1, 1, 1))
	var n := 7
	for k in n:
		var almendron := k % 3 != 2
		var col: Color = ALMENDRON[rng.randi() % ALMENDRON.size()] if almendron else LADA[rng.randi() % LADA.size()]
		var techo := Color(0.97, 0.96, 0.92) if almendron and rng.randf() < 0.45 else col
		var cap := _almendron(col, techo) if almendron else _lada(col)
		var largo := 5.3 if almendron else 4.2
		var cuerpo := _cuerpo(cap, mat, Vector3(1.95 if almendron else 1.62, 1.45, largo))
		add_child(cuerpo)
		carros.append({"cuerpo": cuerpo, "s": _total * k / n + rng.randf() * 3.0, "largo": largo})
	# guaguas paradas junto al parque en Santa Teresa, de frente al norte
	for z: float in [24.0, 37.5]:
		var g := _cuerpo(_guagua(), mat, Vector3(2.5, 3.2, 11.0))
		add_child(g)
		_poner(g, Vector2(-137.2, z), Vector2(0, -1))
	# almendrón parqueado en Milanés, pegado a la acera del parque
	var p := _cuerpo(_almendron(ALMENDRON[2], ALMENDRON[2]), mat, Vector3(1.95, 1.45, 5.3))
	add_child(p)
	_poner(p, Vector2(-72.0, 72.0), Vector2(1, 0))
	_baches(rng, mat)


func _cuerpo(cap: MtzCapa, mat: Material, caja: Vector3) -> AnimatableBody3D:
	var b := AnimatableBody3D.new()
	b.sync_to_physics = false
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 220.0
	b.add_child(mi)
	var cs := CollisionShape3D.new()
	var bx := BoxShape3D.new()
	bx.size = caja
	cs.shape = bx
	cs.position = Vector3(0, caja.y * 0.5, 0)
	b.add_child(cs)
	# sombra de contacto debajo, un poco corrida hacia donde cae la luz
	var s := MeshInstance3D.new()
	s.mesh = MtzSombras.plano()
	s.material_override = MtzSombras.material()
	s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	s.scale = Vector3(caja.x * 1.15, 1.0, caja.z * 1.08)
	s.position = Vector3(0, 0.04, 0)
	b.add_child(s)
	return b


func _poner(b: Node3D, p: Vector2, dir: Vector2) -> void:
	var y := MtzDatos.alt(p.x, p.y) + 0.12
	b.position = Vector3(p.x - _ox, y, p.y - _oz)
	b.rotation = Vector3(0, atan2(dir.x, dir.y), 0)


func _en(s: float) -> Array:
	s = fposmod(s, _total)
	var k := 0
	while k < _pts.size() - 1 and _acum[k + 1] < s:
		k += 1
	var a: Vector2 = _pts[k]
	var b: Vector2 = _pts[(k + 1) % _pts.size()]
	var t := (s - float(_acum[k])) / maxf(0.01, float(_acum[k + 1]) - float(_acum[k]))
	return [a.lerp(b, t), (b - a).normalized()]


func _physics_process(delta: float) -> void:
	var cam := get_viewport().get_camera_3d()
	var yo := cam.global_position if cam else Vector3.ZERO
	var nc := carros.size()
	# orden por posición en la vuelta para saber quién va delante
	var orden := range(nc)
	orden.sort_custom(func(i, j): return fposmod(carros[i]["s"], _total) < fposmod(carros[j]["s"], _total))
	for oi in nc:
		var c: Dictionary = carros[orden[oi]]
		var sig: Dictionary = carros[orden[(oi + 1) % nc]]
		var hueco := fposmod(float(sig["s"]) - float(c["s"]), _total)
		var v := VEL
		if nc > 1 and hueco < HUECO:
			v = 0.0
		var b: AnimatableBody3D = c["cuerpo"]
		var r := _en(float(c["s"]) + c["largo"] * 0.5 + 2.2)
		# se para si hay alguien delante en el carril
		var delante: Vector2 = r[0]
		var yo_l := to_local(yo)
		if Vector2(yo_l.x + _ox, yo_l.z + _oz).distance_to(delante) < 2.6:
			v = 0.0
		c["s"] = float(c["s"]) + v * delta
		var e := _en(float(c["s"]))
		var p: Vector2 = e[0]
		var d: Vector2 = e[1]
		var y := MtzDatos.alt(p.x, p.y) + 0.12
		b.position = Vector3(p.x - _ox, y, p.y - _oz)
		b.rotation.y = lerp_angle(b.rotation.y, atan2(d.x, d.y), minf(1.0, delta * 5.0))


# ---------------------------------------------------------------- modelos

static func _caja(c: MtzCapa, x0: float, x1: float, y0: float, y1: float, z0: float, z1: float, col: Color) -> void:
	MtzFachadas._caja(c, Vector3.ZERO, Vector3.RIGHT, Vector3.BACK, x0, x1, y0, y1, z0, z1, col)


static func _rueda(c: MtzCapa, x: float, z: float, r: float, ancho: float) -> void:
	var s := signf(x)
	MtzModelos._tubo(c, Vector3(x - s * ancho * 0.5, r, z), Vector3(x + s * ancho * 0.5, r, z), r, r, 10, GOMA, GOMA)
	MtzModelos._tubo(c, Vector3(x + s * ancho * 0.5, r, z), Vector3(x + s * (ancho * 0.5 + 0.01), r, z), r * 0.55, r * 0.5, 10, CROMO, CROMO)


## Almendrón: sedán americano de los cincuenta, largo, con guardafangos, cromados y techo a dos tonos.
static func _almendron(col: Color, techo: Color) -> MtzCapa:
	var c := MtzCapa.new()
	var w := 0.97
	_caja(c, -w, w, 0.38, 0.95, -2.55, 2.55, col)
	# capó y maletero un poco más bajos que la cintura
	_caja(c, -w + 0.04, w - 0.04, 0.95, 1.02, 1.0, 2.5, col * 1.03)
	_caja(c, -w + 0.04, w - 0.04, 0.95, 1.04, -2.5, -1.15, col * 1.03)
	# guardafangos que sobresalen
	for z: float in [1.6, -1.6]:
		for s: float in [-1.0, 1.0]:
			_caja(c, s * w - 0.03, s * w + 0.03, 0.62, 0.98, z - 0.6, z + 0.6, col * 0.96)
	# moldura de cromo lateral
	for s: float in [-1.0, 1.0]:
		_caja(c, s * w - 0.015, s * w + 0.015, 0.78, 0.82, -2.4, 2.4, CROMO)
	# cabina: cristales oscuros y techo redondeado en dos escalones
	_caja(c, -0.82, 0.82, 0.95, 1.36, -1.1, 0.9, VIDRIO)
	_caja(c, -0.8, 0.8, 1.36, 1.46, -1.0, 0.8, techo)
	_caja(c, -0.72, 0.72, 1.46, 1.5, -0.85, 0.65, techo * 1.02)
	# parales
	for z: float in [-1.05, -0.1, 0.85]:
		_caja(c, -0.83, 0.83, 0.95, 1.37, z - 0.05, z + 0.05, techo)
	# parachoques, rejilla y luces
	_caja(c, -w - 0.03, w + 0.03, 0.36, 0.56, 2.55, 2.72, CROMO)
	_caja(c, -w - 0.03, w + 0.03, 0.36, 0.56, -2.72, -2.55, CROMO)
	_caja(c, -0.62, 0.62, 0.58, 0.82, 2.55, 2.6, CROMO * 0.8)
	for s: float in [-1.0, 1.0]:
		MtzFachadas._disco(c, Vector3(0, 0, 2.61), Vector3.RIGHT, Vector3.BACK, s * 0.76, 0.8, 0.11, Color(1.0, 0.96, 0.8), 10)
		_caja(c, s * 0.82 - 0.09, s * 0.82 + 0.09, 0.7, 0.92, -2.6, -2.55, Color(0.85, 0.1, 0.1))
	for z: float in [1.6, -1.6]:
		for s: float in [-1.0, 1.0]:
			_rueda(c, s * 0.86, z, 0.36, 0.24)
	return c


## Lada: caja de los setenta, más corta y estrecha.
static func _lada(col: Color) -> MtzCapa:
	var c := MtzCapa.new()
	var w := 0.81
	_caja(c, -w, w, 0.32, 0.86, -2.05, 2.05, col)
	_caja(c, -0.74, 0.74, 0.86, 1.32, -1.0, 0.72, VIDRIO)
	_caja(c, -0.75, 0.75, 1.32, 1.4, -0.95, 0.68, col)
	for z: float in [-0.98, -0.15, 0.7]:
		_caja(c, -0.755, 0.755, 0.86, 1.33, z - 0.045, z + 0.045, col)
	_caja(c, -w - 0.02, w + 0.02, 0.32, 0.46, 2.05, 2.15, CROMO * 0.9)
	_caja(c, -w - 0.02, w + 0.02, 0.32, 0.46, -2.15, -2.05, CROMO * 0.9)
	_caja(c, -0.5, 0.5, 0.55, 0.78, 2.05, 2.08, Color(0.15, 0.15, 0.16))
	for s: float in [-1.0, 1.0]:
		_caja(c, s * 0.62 - 0.12, s * 0.62 + 0.12, 0.58, 0.76, 2.05, 2.09, Color(1.0, 0.96, 0.8))
		_caja(c, s * 0.64 - 0.12, s * 0.64 + 0.12, 0.6, 0.76, -2.09, -2.05, Color(0.85, 0.1, 0.1))
	for z: float in [1.3, -1.3]:
		for s: float in [-1.0, 1.0]:
			_rueda(c, s * 0.72, z, 0.31, 0.2)
	return c


## Guagua de turismo blanca con franjas azules, como las paradas en Santa Teresa en el video.
static func _guagua() -> MtzCapa:
	var c := MtzCapa.new()
	var blanco := Color(0.96, 0.96, 0.95)
	var azul := Color(0.15, 0.35, 0.72)
	var w := 1.25
	_caja(c, -w, w, 0.4, 3.2, -5.5, 5.5, blanco)
	_caja(c, -w - 0.01, w + 0.01, 1.55, 2.75, -5.2, 4.6, VIDRIO)
	_caja(c, -w - 0.01, w + 0.01, 1.3, 2.95, 4.8, 5.51, VIDRIO)
	_caja(c, -w - 0.02, w + 0.02, 0.6, 1.2, -5.5, 5.5, azul)
	_caja(c, -w - 0.025, w + 0.025, 0.95, 1.05, -5.5, 5.5, Color(0.85, 0.2, 0.25))
	for z: float in [-4.0, -1.5, 1.0, 3.4]:
		_caja(c, -w - 0.02, w + 0.02, 1.5, 2.8, z - 0.06, z + 0.06, blanco)
	_caja(c, -w + 0.1, w - 0.1, 3.2, 3.35, -4.0, 2.0, blanco * 0.92)
	for z: float in [3.6, -3.4]:
		for s: float in [-1.0, 1.0]:
			_rueda(c, s * 1.1, z, 0.5, 0.32)
	return c


# ---------------------------------------------------------------- baches y parches

## Baches irregulares y parches de asfalto más nuevo en las calles del parque. Encima de la calle,
## sin cambiar la colisión.
func _baches(rng: RandomNumberGenerator, mat: Material) -> void:
	var cap := MtzCapa.new()
	var hueco := Color(0.2, 0.2, 0.21)
	var borde := Color(0.4, 0.39, 0.37)
	var parche := Color(0.3, 0.3, 0.31)
	var s := 3.0
	while s < _total:
		var e := _en(s)
		var p: Vector2 = e[0]
		var d: Vector2 = e[1]
		var lado := Vector2(-d.y, d.x)
		var tipo := rng.randf()
		var q := p + lado * rng.randf_range(-1.6, 1.6)
		var y := MtzDatos.alt(q.x, q.y) + 0.135
		if tipo < 0.5:
			# bache: borde gastado y fondo oscuro
			var r := rng.randf_range(0.28, 0.7)
			_mancha(cap, q, y, r * 1.25, d, rng, borde)
			_mancha(cap, q, y + 0.004, r, d, rng, hueco)
		elif tipo < 0.8:
			var lx := rng.randf_range(0.8, 1.8)
			var lz := rng.randf_range(1.2, 3.0)
			var o := Vector3(q.x - _ox, y - 0.002, q.y - _oz)
			var t3 := Vector3(lado.x, 0, lado.y)
			var n3 := Vector3(d.x, 0, d.y)
			var a := cap.punto(o - t3 * lx * 0.5 - n3 * lz * 0.5, Vector3.UP, parche, Vector2.ZERO)
			var b := cap.punto(o + t3 * lx * 0.5 - n3 * lz * 0.5, Vector3.UP, parche, Vector2.ZERO)
			var cc := cap.punto(o + t3 * lx * 0.5 + n3 * lz * 0.5, Vector3.UP, parche, Vector2.ZERO)
			var dd := cap.punto(o - t3 * lx * 0.5 + n3 * lz * 0.5, Vector3.UP, parche, Vector2.ZERO)
			cap.quad_n(a, b, cc, dd, Vector3.UP)
		s += rng.randf_range(5.0, 12.0)
	if cap.vacia():
		return
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)


func _mancha(cap: MtzCapa, q: Vector2, y: float, r: float, d: Vector2, rng: RandomNumberGenerator, col: Color) -> void:
	var nv := 9
	var centro := cap.punto(Vector3(q.x - _ox, y, q.y - _oz), Vector3.UP, col, Vector2.ZERO)
	var giro := atan2(d.y, d.x)
	var anillo: Array = []
	for k in nv:
		var a := TAU * k / nv + giro
		var rr := r * rng.randf_range(0.65, 1.15) * (1.3 if k % 3 == 0 else 1.0)
		var v := q + Vector2(cos(a), sin(a) * 0.75) * rr
		anillo.append(cap.punto(Vector3(v.x - _ox, y, v.y - _oz), Vector3.UP, col, Vector2.ZERO))
	for k in nv:
		cap.tri_n(centro, anillo[k], anillo[(k + 1) % nv], Vector3.UP)
