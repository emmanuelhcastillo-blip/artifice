class_name MtzCarros
extends Node3D
## Tráfico alrededor del Parque de la Libertad: almendrones de los años cincuenta y Ladas que dan
## la vuelta por Milanés, Santa Teresa, Contreras y Ayuntamiento, dos guaguas paradas junto al
## parque en Santa Teresa (como en el video «Cuba en 360» de dic. 2026) y baches y parches en el
## asfalto. El almendrón se modela en Blender desde herramientas/blender/almendron.py (glTF,
## con versión ligera para lejos); el Lada y las guaguas siguen hechos aquí. Sin modelos de terceros.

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
const GLB_ALMENDRON := "res://recursos/modelos/carros/almendron.glb"
const GLB_ALMENDRON_LEJOS := "res://recursos/modelos/carros/almendron_lejos.glb"
const CERCA := 40.0   # a partir de aquí se ve la versión ligera
const R_RUEDA := 0.36
## color de cada material del glTF; "pintura" y "techo" los pone cada carro
const COL_PIEZA := {"vidrio": Color(0.14, 0.19, 0.24), "cromo": Color(0.88, 0.89, 0.92),
		"goma": Color(0.07, 0.07, 0.08), "banda_blanca": Color(0.95, 0.95, 0.92),
		"faro": Color(1.0, 0.97, 0.85), "piloto": Color(0.86, 0.1, 0.08), "oscuro": Color(0.05, 0.05, 0.055)}
static var _piezas_cache := {}
static var _mallas_cache := {}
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
		var largo := 5.5 if almendron else 4.2
		var ruedas: Array = []
		var vis: Node3D = almendron_glb(col, techo, mat, ruedas) if almendron else _malla_capa(_lada(col), mat)
		var cuerpo := _cuerpo(vis, Vector3(1.98 if almendron else 1.62, 1.48, largo))
		add_child(cuerpo)
		carros.append({"cuerpo": cuerpo, "s": _total * k / n + rng.randf() * 3.0, "largo": largo, "ruedas": ruedas})
	# guaguas paradas junto al parque en Santa Teresa, de frente al norte
	for z: float in [24.0, 37.5]:
		var g := _cuerpo(_malla_capa(_guagua(), mat), Vector3(2.5, 3.2, 11.0))
		add_child(g)
		_poner(g, Vector2(-137.2, z), Vector2(0, -1))
	# almendrón parqueado en Milanés, pegado a la acera del parque
	var p := _cuerpo(almendron_glb(ALMENDRON[2], Color(0.97, 0.96, 0.92), mat, []), Vector3(1.98, 1.48, 5.5))
	add_child(p)
	_poner(p, Vector2(-72.0, 72.0), Vector2(1, 0))
	_baches(rng, mat)


static func _malla_capa(cap: MtzCapa, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 220.0
	return mi


## Lee un .glb una vez: por cada pieza (carrocería y cada rueda) guarda su transformación y sus
## superficies con el nombre del material, para pintarlas luego con color de vértice.
static func _piezas(ruta: String) -> Dictionary:
	if _piezas_cache.has(ruta):
		return _piezas_cache[ruta]
	var d := {}
	var ps: PackedScene = load(ruta)
	if ps == null:
		push_error("No se pudo cargar " + ruta)
		return d
	var raiz := ps.instantiate()
	for nodo in raiz.find_children("*", "MeshInstance3D", true, false):
		var mi: MeshInstance3D = nodo
		var t := mi.transform
		var padre := mi.get_parent()
		while padre != null and padre != raiz:
			t = (padre as Node3D).transform * t
			padre = padre.get_parent()
		var sup := []
		for k in mi.mesh.get_surface_count():
			var m := mi.mesh.surface_get_material(k)
			sup.append([mi.mesh.surface_get_arrays(k), m.resource_name if m else ""])
		d[String(mi.name)] = {"t": t, "sup": sup}
	raiz.free()
	_piezas_cache[ruta] = d
	return d


## Junta las superficies de una pieza en una sola, con el color de cada material en los vértices.
static func _malla_pieza(sup: Array, pintura: Color, techo: Color) -> ArrayMesh:
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var c := PackedColorArray()
	var idx := PackedInt32Array()
	for s: Array in sup:
		var a: Array = s[0]
		var nom: String = s[1]
		var col: Color = pintura if nom.begins_with("pintura") else (techo if nom.begins_with("techo") else COL_PIEZA.get(nom.get_slice(".", 0), Color(0.5, 0.5, 0.5)))
		var base := v.size()
		var sv: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		v.append_array(sv)
		n.append_array(a[Mesh.ARRAY_NORMAL])
		for k in sv.size():
			c.append(col)
		var si: PackedInt32Array = a[Mesh.ARRAY_INDEX]
		for k in si.size():
			idx.append(si[k] + base)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_NORMAL] = n
	arr[Mesh.ARRAY_COLOR] = c
	arr[Mesh.ARRAY_INDEX] = idx
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return am


## Almendrón del glTF: versión detallada de cerca y ligera de lejos. Las ruedas de la versión
## detallada se devuelven en `ruedas` para hacerlas girar.
static func almendron_glb(col: Color, techo: Color, mat: Material, ruedas: Array) -> Node3D:
	var pivote := Node3D.new()
	pivote.name = "Almendron"
	pivote.rotation.y = PI   # el glTF mira a -Z; los carros del juego miran a +Z
	for par: Array in [[GLB_ALMENDRON, 0.0, CERCA], [GLB_ALMENDRON_LEJOS, CERCA, 220.0]]:
		var ruta: String = par[0]
		var piezas := _piezas(ruta)
		for nom: String in piezas:
			var clave := "%s|%s|%s|%s" % [ruta, nom, col.to_html(), techo.to_html()]
			if not _mallas_cache.has(clave):
				_mallas_cache[clave] = _malla_pieza(piezas[nom]["sup"], col, techo)
			var mi := MeshInstance3D.new()
			mi.name = nom
			mi.mesh = _mallas_cache[clave]
			mi.transform = piezas[nom]["t"]
			mi.material_override = mat
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.visibility_range_begin = par[1]
			mi.visibility_range_end = par[2]
			pivote.add_child(mi)
			if ruta == GLB_ALMENDRON and nom.begins_with("rueda"):
				ruedas.append(mi)
	return pivote


func _cuerpo(vis: Node3D, caja: Vector3) -> AnimatableBody3D:
	var b := AnimatableBody3D.new()
	b.sync_to_physics = false
	b.add_child(vis)
	var cs := CollisionShape3D.new()
	var bx := BoxShape3D.new()
	bx.size = caja
	cs.shape = bx
	cs.position = Vector3(0, caja.y * 0.5, 0)
	b.add_child(cs)
	# sombra de contacto debajo: dos óvalos que se mueven con el carro
	var media := caja.z * 0.28
	MtzSombras.lote(b, [[Vector3(0, 0.05, media), caja.x * 0.62, 0.9, 1.0],
			[Vector3(0, 0.05, -media), caja.x * 0.62, 0.9, 1.0],
			[Vector3(0, 0.05, 0), caja.x * 0.6, caja.y * 0.6, 0.8]], 220.0, false)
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
		for r_mi: Node3D in c["ruedas"]:
			r_mi.rotation.x -= v * delta / R_RUEDA
		var e := _en(float(c["s"]))
		var p: Vector2 = e[0]
		var d: Vector2 = e[1]
		var y := MtzDatos.alt(p.x, p.y) + 0.12
		b.position = Vector3(p.x - _ox, y, p.y - _oz)
		b.rotation.y = lerp_angle(b.rotation.y, atan2(d.x, d.y), minf(1.0, delta * 5.0))


# ---------------------------------------------------------------- modelos

static func _caja(c: MtzCapa, x0: float, x1: float, y0: float, y1: float, z0: float, z1: float, col: Color) -> void:
	MtzFachadas._caja(c, Vector3.ZERO, Vector3.RIGHT, Vector3.BACK, x0, x1, y0, y1, z0, z1, col)


## Silueta lateral (puntos z, y en orden) extruida de x0 a x1: tapas laterales y franjas que la
## recorren. Así salen capós, techos y guardafangos curvos sin modelos externos.
static func _perfil(c: MtzCapa, pts: Array, x0: float, x1: float, col: Color, lados := true) -> void:
	var poli := PackedVector2Array()
	for q: Vector2 in pts:
		poli.append(q)
	var n := poli.size()
	if lados:
		var idx := Geometry2D.triangulate_polygon(poli)
		for xs: float in [x0, x1]:
			var nn := Vector3.RIGHT if xs > (x0 + x1) * 0.5 else Vector3.LEFT
			for i in range(0, idx.size(), 3):
				var a := c.punto(Vector3(xs, poli[idx[i]].y, poli[idx[i]].x), nn, col * 0.97, Vector2.ZERO)
				var b := c.punto(Vector3(xs, poli[idx[i + 1]].y, poli[idx[i + 1]].x), nn, col * 0.97, Vector2.ZERO)
				var d := c.punto(Vector3(xs, poli[idx[i + 2]].y, poli[idx[i + 2]].x), nn, col * 0.97, Vector2.ZERO)
				c.tri_n(a, b, d, nn)
	var cen := Vector2.ZERO
	for q in poli:
		cen += q
	cen /= n
	for k in n:
		var p := poli[k]
		var q := poli[(k + 1) % n]
		var e := q - p
		var nor2 := Vector2(e.y, -e.x).normalized()
		if nor2.dot((p + q) * 0.5 - cen) < 0.0:
			nor2 = -nor2
		var nor := Vector3(0, nor2.y, nor2.x)
		var luz := 0.9 + 0.12 * maxf(0.0, nor.y)
		var a := c.punto(Vector3(x0, p.y, p.x), nor, col * luz, Vector2.ZERO)
		var b := c.punto(Vector3(x1, p.y, p.x), nor, col * luz, Vector2.ZERO)
		var cc := c.punto(Vector3(x1, q.y, q.x), nor, col * luz, Vector2.ZERO)
		var d := c.punto(Vector3(x0, q.y, q.x), nor, col * luz, Vector2.ZERO)
		c.quad_n(a, b, cc, d, nor)


## Rueda redonda con tapas: goma, banda blanca opcional y tapacubos de cromo.
static func _rueda(c: MtzCapa, x: float, z: float, r: float, ancho: float, banda_blanca := false) -> void:
	var s := signf(x)
	var xi := x - s * ancho * 0.5
	var xo := x + s * ancho * 0.5
	MtzModelos._tubo(c, Vector3(xi, r, z), Vector3(xo, r, z), r, r, 16, GOMA, GOMA)
	var fuera := Vector3.RIGHT * s
	MtzFachadas._disco(c, Vector3(xo, 0, 0), Vector3.BACK, fuera, z, r, r, GOMA, 16)
	MtzFachadas._disco(c, Vector3(xi, 0, 0), Vector3.BACK, -fuera, z, r, r, GOMA, 16)
	if banda_blanca:
		MtzFachadas._disco(c, Vector3(xo + s * 0.004, 0, 0), Vector3.BACK, fuera, z, r, r * 0.8, Color(0.95, 0.95, 0.93), 16)
		MtzFachadas._disco(c, Vector3(xo + s * 0.008, 0, 0), Vector3.BACK, fuera, z, r, r * 0.62, GOMA, 16)
	MtzFachadas._disco(c, Vector3(xo + s * 0.012, 0, 0), Vector3.BACK, fuera, z, r, r * 0.45, CROMO, 12)
	MtzFachadas._disco(c, Vector3(xo + s * 0.016, 0, 0), Vector3.BACK, fuera, z, r, r * 0.14, CROMO * 0.7, 8)


## Hueco oscuro del guardafango, en el costado, detrás de la rueda.
static func _paso_rueda(c: MtzCapa, x: float, z: float, r: float) -> void:
	var s := signf(x)
	MtzFachadas._disco(c, Vector3(x + s * 0.003, 0, 0), Vector3.BACK, Vector3.RIGHT * s, z, r, r * 1.18, Color(0.05, 0.05, 0.05), 16)


## Almendrón: sedán americano de los cincuenta sin marca: capó largo, guardafangos redondos,
## parabrisas inclinado, aletas atrás, cromados, ruedas de banda blanca y techo de otro color.
static func _almendron(col: Color, techo: Color) -> MtzCapa:
	var c := MtzCapa.new()
	var w := 0.97
	var cuerpo := [Vector2(-2.66, 0.42), Vector2(2.7, 0.42), Vector2(2.72, 0.66), Vector2(2.6, 0.86),
			Vector2(2.2, 0.97), Vector2(1.2, 1.02), Vector2(-1.25, 1.02), Vector2(-2.3, 0.98),
			Vector2(-2.62, 0.9), Vector2(-2.7, 0.68)]
	_perfil(c, cuerpo, -w, w, col)
	# cabina: parabrisas y luneta inclinados, cristales oscuros
	var cabina := [Vector2(-1.3, 1.02), Vector2(1.05, 1.02), Vector2(0.62, 1.4), Vector2(-0.82, 1.42)]
	_perfil(c, cabina, -0.84, 0.84, VIDRIO)
	var techo_p := [Vector2(-0.86, 1.4), Vector2(0.66, 1.38), Vector2(0.6, 1.47), Vector2(-0.78, 1.49)]
	_perfil(c, techo_p, -0.82, 0.82, techo)
	# parales del techo, del color del techo
	for z: float in [-0.12]:
		_caja(c, -0.845, 0.845, 1.02, 1.42, z - 0.05, z + 0.05, techo)
	# aletas traseras
	for s: float in [-1.0, 1.0]:
		_perfil(c, [Vector2(-2.66, 0.92), Vector2(-1.7, 1.02), Vector2(-2.55, 1.16)], s * w - 0.06, s * w + 0.02 if s > 0 else s * w + 0.06, col)
	# moldura cromada lateral y marcos de ventanas
	for s: float in [-1.0, 1.0]:
		_caja(c, s * w - 0.012 if s > 0 else s * w - 0.018, s * w + 0.018 if s > 0 else s * w + 0.012, 0.74, 0.79, -2.5, 2.5, CROMO)
	# parachoques redondos de cromo y parrilla
	MtzModelos._tubo(c, Vector3(-w - 0.04, 0.5, 2.74), Vector3(w + 0.04, 0.5, 2.74), 0.1, 0.1, 8, CROMO, CROMO)
	MtzModelos._tubo(c, Vector3(-w - 0.04, 0.5, -2.74), Vector3(w + 0.04, 0.5, -2.74), 0.1, 0.1, 8, CROMO, CROMO)
	_caja(c, -0.66, 0.66, 0.6, 0.84, 2.66, 2.71, Color(0.12, 0.12, 0.13))
	for k in 6:
		var xg := -0.6 + k * 0.24
		_caja(c, xg - 0.02, xg + 0.02, 0.6, 0.84, 2.7, 2.73, CROMO)
	_caja(c, -0.66, 0.66, 0.78, 0.82, 2.7, 2.74, CROMO)
	for s: float in [-1.0, 1.0]:
		# faros redondos con aro de cromo
		MtzFachadas._disco(c, Vector3(0, 0, 2.735), Vector3.RIGHT, Vector3.BACK, s * 0.78, 0.8, 0.13, CROMO, 12)
		MtzFachadas._disco(c, Vector3(0, 0, 2.74), Vector3.RIGHT, Vector3.BACK, s * 0.78, 0.8, 0.1, Color(1.0, 0.96, 0.8), 12)
		# pilotos rojos en las aletas
		_caja(c, s * 0.86 - 0.07, s * 0.86 + 0.07, 0.85, 1.05, -2.72, -2.64, Color(0.85, 0.1, 0.1))
	for z: float in [1.62, -1.6]:
		for s: float in [-1.0, 1.0]:
			_paso_rueda(c, s * w, z, 0.36)
			_rueda(c, s * 0.86, z, 0.36, 0.24, true)
	return c


## Lada: berlina cuadrada de los setenta, más corta, estrecha y de líneas rectas.
static func _lada(col: Color) -> MtzCapa:
	var c := MtzCapa.new()
	var w := 0.81
	var cuerpo := [Vector2(-2.06, 0.34), Vector2(2.06, 0.34), Vector2(2.08, 0.82), Vector2(0.85, 0.88),
			Vector2(-1.05, 0.9), Vector2(-2.08, 0.86)]
	_perfil(c, cuerpo, -w, w, col)
	_perfil(c, [Vector2(-1.02, 0.9), Vector2(0.86, 0.88), Vector2(0.5, 1.33), Vector2(-0.86, 1.35)], -0.74, 0.74, VIDRIO)
	_perfil(c, [Vector2(-0.88, 1.33), Vector2(0.52, 1.31), Vector2(0.5, 1.39), Vector2(-0.86, 1.41)], -0.75, 0.75, col)
	for z: float in [-0.2]:
		_caja(c, -0.755, 0.755, 0.9, 1.34, z - 0.045, z + 0.045, col)
	_caja(c, -w - 0.02, w + 0.02, 0.32, 0.46, 2.06, 2.16, Color(0.7, 0.7, 0.72))
	_caja(c, -w - 0.02, w + 0.02, 0.32, 0.46, -2.16, -2.06, Color(0.7, 0.7, 0.72))
	_caja(c, -0.42, 0.42, 0.55, 0.76, 2.07, 2.1, Color(0.12, 0.12, 0.13))
	for s: float in [-1.0, 1.0]:
		MtzFachadas._disco(c, Vector3(0, 0, 2.1), Vector3.RIGHT, Vector3.BACK, s * 0.6, 0.66, 0.1, Color(1.0, 0.96, 0.8), 10)
		_caja(c, s * 0.64 - 0.13, s * 0.64 + 0.13, 0.58, 0.76, -2.1, -2.06, Color(0.85, 0.1, 0.1))
	for z: float in [1.3, -1.3]:
		for s: float in [-1.0, 1.0]:
			_paso_rueda(c, s * w, z, 0.31)
			_rueda(c, s * 0.72, z, 0.31, 0.2)
	return c


## Guagua de turismo blanca con ondas azules y rojas en el costado, frente curvo y espejos,
## como las paradas en Santa Teresa en el video.
static func _guagua() -> MtzCapa:
	var c := MtzCapa.new()
	var blanco := Color(0.96, 0.96, 0.95)
	var azul := Color(0.15, 0.35, 0.72)
	var rojo := Color(0.85, 0.18, 0.22)
	var w := 1.25
	var cuerpo := [Vector2(-5.5, 0.42), Vector2(5.4, 0.42), Vector2(5.55, 0.9), Vector2(5.55, 1.9),
			Vector2(5.35, 2.9), Vector2(4.9, 3.18), Vector2(-5.45, 3.2), Vector2(-5.55, 2.9)]
	_perfil(c, cuerpo, -w, w, blanco)
	# ventanas corridas y parabrisas grande
	for s: float in [-1.0, 1.0]:
		var xs := s * (w + 0.006)
		_caja(c, xs - 0.004, xs + 0.004, 1.6, 2.8, -5.1, 4.6, VIDRIO)
		for z: float in [-3.8, -2.2, -0.6, 1.0, 2.6]:
			_caja(c, xs - 0.006, xs + 0.006, 1.6, 2.8, z - 0.06, z + 0.06, blanco)
	_perfil(c, [Vector2(5.36, 1.2), Vector2(5.57, 1.25), Vector2(5.57, 1.9), Vector2(5.37, 2.85), Vector2(5.2, 2.85)], -w + 0.1, w - 0.1, VIDRIO, false)
	# ondas azules y rojas en los costados
	for s: float in [-1.0, 1.0]:
		var xs := s * (w + 0.012)
		var z := -5.4
		var paso := 0.35
		while z < 5.3:
			var y0 := 0.95 + 0.28 * sin(z * 0.55)
			var y1 := 0.95 + 0.28 * sin((z + paso) * 0.55)
			for capa: Array in [[0.0, 0.32, azul], [0.38, 0.5, rojo], [0.56, 0.62, azul]]:
				var a0: float = capa[0]
				var a1: float = capa[1]
				var col: Color = capa[2]
				var nn := Vector3.RIGHT * s
				var pa := c.punto(Vector3(xs, y0 + a0, z), nn, col, Vector2.ZERO)
				var pb := c.punto(Vector3(xs, y1 + a0, z + paso), nn, col, Vector2.ZERO)
				var pc := c.punto(Vector3(xs, y1 + a1, z + paso), nn, col, Vector2.ZERO)
				var pd := c.punto(Vector3(xs, y0 + a1, z), nn, col, Vector2.ZERO)
				c.quad_n(pa, pb, pc, pd, nn)
			z += paso
	# espejos en brazos delante
	for s: float in [-1.0, 1.0]:
		_caja(c, s * w - 0.03 if s > 0 else s * w - 0.45, s * w + 0.45 if s > 0 else s * w + 0.03, 2.55, 2.6, 5.2, 5.25, Color(0.15, 0.15, 0.16))
		_caja(c, s * (w + 0.42) - 0.06, s * (w + 0.42) + 0.06, 2.1, 2.62, 5.18, 5.3, Color(0.15, 0.15, 0.16))
	for s: float in [-1.0, 1.0]:
		MtzFachadas._disco(c, Vector3(0, 0, 5.56), Vector3.RIGHT, Vector3.BACK, s * 0.9, 0.75, 0.13, Color(1.0, 0.96, 0.8), 10)
	_caja(c, -w - 0.03, w + 0.03, 0.42, 0.65, 5.45, 5.6, Color(0.2, 0.2, 0.22))
	for z: float in [3.6, -3.4]:
		for s: float in [-1.0, 1.0]:
			_paso_rueda(c, s * w, z, 0.52)
			_rueda(c, s * 1.08, z, 0.52, 0.34)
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
