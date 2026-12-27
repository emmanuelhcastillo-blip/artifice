class_name MtzTesela
extends RefCounted
## Construye una tesela de 256 m de Matanzas a partir de los datos reales.
## Todo se calcula en un hilo aparte: aquí no se tocan nodos, solo arreglos.
## Los vértices van en coordenadas locales de la tesela (origen en su esquina noroeste).

const PASO := 4.0
const N := 64

const CALLE_COCHE := ["motorway", "trunk", "primary", "secondary", "tertiary", "unclassified", "residential",
	"living_street", "service", "motorway_link", "trunk_link", "primary_link", "secondary_link", "tertiary_link", "road"]
const CALLE_ACERA := ["primary", "secondary", "tertiary", "unclassified", "residential", "living_street",
	"primary_link", "secondary_link", "tertiary_link", "road"]
const IND := ["industrial", "warehouse", "storage_tank", "roof", "boathouse", "hangar", "shed", "garage"]

## Colores de pared de Matanzas: pasteles gastados (blanco hueso, verde agua, azul, rosa, ocre, salmón).
## Más los colores fuertes que salen en las fotos de 2016 a 2024: azul añil, amarillo, verde, salmón, turquesa.
const PARED := ["eee8d8", "f3f0e8", "c9dccd", "bfd3df", "e9cbb6", "e7d391", "dcaaa3", "aac5d6", "f0ddb0",
	"d8e0c6", "e2c4c4", "cfd8d0", "f2e6c2", "b9d4cf", "6f9fd8", "eac04f", "8cc49d", "e89a7f", "86cfc8",
	"f4b77a", "c4a9d6", "f0e06a", "9fc0e8", "e8b3c4"]
const TECHO := ["9c978d", "86827a", "b0aa9e", "777570", "938676", "a8a294"]

## Mezcla del suelo por tipo de área: (hierba, tierra, pavimento, arena).
const AREA := {
	"parque": Color(0.85, 0.15, 0, 0), "hierba": Color(0.9, 0.1, 0, 0), "bosque": Color(1, 0, 0, 0),
	"monte": Color(0.72, 0.28, 0, 0), "cultivo": Color(0.25, 0.75, 0, 0), "residencial": Color(0.12, 0.13, 0.75, 0),
	"industrial": Color(0.05, 0.35, 0.6, 0), "comercial": Color(0, 0.3, 0.7, 0), "cementerio": Color(0.15, 0.2, 0.65, 0),
	"playa": Color(0, 0, 0, 1), "humedal": Color(0.7, 0.3, 0, 0), "escuela": Color(0.3, 0.3, 0.4, 0),
	"hospital": Color(0.2, 0.3, 0.5, 0), "parqueo": Color(0, 0.2, 0.8, 0), "plaza": Color(0, 0.05, 0.95, 0),
	"roca": Color(0, 0.6, 0.4, 0), "cancha": Color(0.9, 0.1, 0, 0),
}


static func hash2(x: float, z: float, s: int) -> float:
	var h := sin(x * 12.9898 + z * 78.233 + float(s) * 37.719) * 43758.5453
	return h - floorf(h)


static func construir(tx: int, tz: int) -> Dictionary:
	var ox := tx * MtzDatos.TES
	var oz := tz * MtzDatos.TES
	var d := MtzDatos.tesela(tx, tz)
	var r := {"tx": tx, "tz": tz, "ox": ox, "oz": oz}
	var edif: Array = d.get("e", [])
	var urb := edif.size() >= 12
	_terreno(r, d, ox, oz, urb)
	_agua(r, d, ox, oz)
	_calles(r, d, ox, oz, urb)
	_edificios(r, edif, ox, oz)
	_vegetacion(r, d, ox, oz, tx, tz)
	return r


## Anillo en decímetros del mundo -> metros del mundo (sin el punto repetido del cierre).
static func _anillo(p: Array) -> PackedVector2Array:
	var a := PackedVector2Array()
	var nn := p.size() / 2
	for k in nn:
		a.append(Vector2(float(p[2 * k]) * 0.1, float(p[2 * k + 1]) * 0.1))
	if a.size() > 2 and a[0].distance_to(a[a.size() - 1]) < 0.05:
		a.remove_at(a.size() - 1)
	return a


static func _densificar(p: Array, paso: float) -> PackedVector2Array:
	var a := _anillo_abierto(p)
	var o := PackedVector2Array()
	if a.size() < 2:
		return o
	o.append(a[0])
	for k in range(1, a.size()):
		var u := a[k - 1]
		var w := a[k]
		var l := u.distance_to(w)
		var nn := maxi(1, ceili(l / paso))
		for s in range(1, nn + 1):
			o.append(u.lerp(w, float(s) / nn))
	return o


static func _anillo_abierto(p: Array) -> PackedVector2Array:
	var a := PackedVector2Array()
	for k in p.size() / 2:
		a.append(Vector2(float(p[2 * k]) * 0.1, float(p[2 * k + 1]) * 0.1))
	return a


# ---------------------------------------------------------------- terreno

static func _terreno(r: Dictionary, d: Dictionary, ox: float, oz: float, urb: bool) -> void:
	var cap := MtzCapa.new()
	var m := N + 1
	var pesos := PackedColorArray()
	pesos.resize(m * m)
	pesos.fill(Color(0.05, 0.07, 0.88, 0) if urb else Color(0.8, 0.2, 0, 0))
	for a in d.get("a", []):
		var tipo: String = a[0]
		if not AREA.has(tipo):
			continue
		var w: Color = AREA[tipo]
		var anillo := _anillo(a[1])
		if anillo.size() < 3:
			continue
		var mn := anillo[0]
		var mx := anillo[0]
		for q in anillo:
			mn = mn.min(q)
			mx = mx.max(q)
		var i0 := clampi(floori((mn.x - ox) / PASO), 0, N)
		var i1 := clampi(ceili((mx.x - ox) / PASO), 0, N)
		var j0 := clampi(floori((mn.y - oz) / PASO), 0, N)
		var j1 := clampi(ceili((mx.y - oz) / PASO), 0, N)
		for j in range(j0, j1 + 1):
			for i in range(i0, i1 + 1):
				if Geometry2D.is_point_in_polygon(Vector2(ox + i * PASO, oz + j * PASO), anillo):
					pesos[j * m + i] = w
	# el mar sale de la línea de costa de OSM: el relieve SRTM sobre el agua tiene ruido de varios metros
	var todo_mar := MtzDatos.mar.has("%d_%d" % [int(r["tx"]), int(r["tz"])])
	var es_mar := PackedByteArray()
	es_mar.resize(m * m)
	es_mar.fill(1 if todo_mar else 0)
	for a in d.get("a", []):
		if a[0] != "mar":
			continue
		var anillo := _anillo(a[1])
		if anillo.size() < 3:
			continue
		var mn := anillo[0]
		var mx := anillo[0]
		for q in anillo:
			mn = mn.min(q)
			mx = mx.max(q)
		for j in range(clampi(floori((mn.y - oz) / PASO), 0, N), clampi(ceili((mx.y - oz) / PASO), 0, N) + 1):
			for i in range(clampi(floori((mn.x - ox) / PASO), 0, N), clampi(ceili((mx.x - ox) / PASO), 0, N) + 1):
				if es_mar[j * m + i] == 0 and Geometry2D.is_point_in_polygon(Vector2(ox + i * PASO, oz + j * PASO), anillo):
					es_mar[j * m + i] = 1
	var hay_mar := false
	for j in m:
		for i in m:
			var x := ox + i * PASO
			var z := oz + j * PASO
			var y := MtzDatos.alt(x, z)
			if es_mar[j * m + i] == 1:
				y = minf(y, -2.6)
			if y < 0.3:
				hay_mar = true
			var w := pesos[j * m + i]
			if y < 1.4:
				w = Color(0, 0.1, 0, 1)
			cap.punto(Vector3(i * PASO, y, j * PASO), MtzDatos.normal(x, z), w, Vector2(i * PASO, j * PASO))
	for j in N:
		for i in N:
			var a := j * m + i
			cap.quad_n(a, a + 1, a + m + 1, a + m, Vector3.UP)
	r["terreno"] = cap
	r["hay_mar"] = hay_mar


# ---------------------------------------------------------------- agua (mar, ríos, lagunas)

static func _agua(r: Dictionary, d: Dictionary, ox: float, oz: float) -> void:
	var cap := MtzCapa.new()
	if r["hay_mar"]:
		var s := MtzDatos.TES
		var a := cap.punto(Vector3(0, 0.0, 0), Vector3.UP, Color.WHITE, Vector2(0, 0))
		var b := cap.punto(Vector3(s, 0.0, 0), Vector3.UP, Color.WHITE, Vector2(s, 0))
		var c := cap.punto(Vector3(s, 0.0, s), Vector3.UP, Color.WHITE, Vector2(s, s))
		var e := cap.punto(Vector3(0, 0.0, s), Vector3.UP, Color.WHITE, Vector2(0, s))
		cap.quad_n(a, b, c, e, Vector3.UP)
	for rio in d.get("r", []):
		var w := maxf(3.0, float(rio[0]) * 0.1)
		var pts := _densificar(rio[2], 4.0)
		_cinta(cap, pts, w, ox, oz, 0.12, Color.WHITE, false, 0.0)
	for a in d.get("a", []):
		if a[0] != "agua":
			continue
		var anillo := _anillo(a[1])
		if anillo.size() < 3:
			continue
		var idx := Geometry2D.triangulate_polygon(anillo)
		if idx.is_empty():
			continue
		var ymin := 1e9
		for q in anillo:
			ymin = minf(ymin, MtzDatos.alt(q.x, q.y))
		var base := cap.v.size()
		for q in anillo:
			cap.punto(Vector3(q.x - ox, maxf(ymin, 0.0) + 0.1, q.y - oz), Vector3.UP, Color.WHITE, Vector2(q.x - ox, q.y - oz))
		for k in range(0, idx.size(), 3):
			cap.tri_n(base + idx[k], base + idx[k + 1], base + idx[k + 2], Vector3.UP)
	r["agua"] = cap


## Cinta sobre el relieve: tres filas de vértices (borde, centro, borde) para oscurecer las cunetas.
static func _cinta(cap: MtzCapa, pts: PackedVector2Array, w: float, ox: float, oz: float, off: float,
		col: Color, puente: bool, borde: float) -> void:
	var nn := pts.size()
	if nn < 2:
		return
	var hw := w * 0.5
	var y0 := MtzDatos.alt(pts[0].x, pts[0].y)
	var y1 := MtzDatos.alt(pts[nn - 1].x, pts[nn - 1].y)
	var largo := 0.0
	var base := cap.v.size()
	var col_b := Color(col.r * (1.0 - borde), col.g * (1.0 - borde), col.b * (1.0 - borde), col.a)
	for k in nn:
		var p := pts[k]
		var dir := (pts[mini(k + 1, nn - 1)] - pts[maxi(k - 1, 0)]).normalized()
		var per := Vector2(-dir.y, dir.x)
		if k > 0:
			largo += p.distance_to(pts[k - 1])
		var izq := p - per * hw
		var der := p + per * hw
		var yc: float
		var yi: float
		var yd: float
		if puente:
			yc = lerpf(y0, y1, float(k) / (nn - 1)) + 0.35
			yi = yc
			yd = yc
		else:
			yc = MtzDatos.alt(p.x, p.y) + off
			yi = MtzDatos.alt(izq.x, izq.y) + off
			yd = MtzDatos.alt(der.x, der.y) + off
		var nor := Vector3.UP if puente else MtzDatos.normal(p.x, p.y)
		cap.punto(Vector3(izq.x - ox, yi, izq.y - oz), nor, col_b, Vector2(izq.x - ox, izq.y - oz), Vector2(0, largo))
		cap.punto(Vector3(p.x - ox, yc, p.y - oz), nor, col, Vector2(p.x - ox, p.y - oz), Vector2(0.5, largo))
		cap.punto(Vector3(der.x - ox, yd, der.y - oz), nor, col_b, Vector2(der.x - ox, der.y - oz), Vector2(1, largo))
	for k in nn - 1:
		var a := base + k * 3
		var b := a + 3
		cap.quad_n(a, b, b + 1, a + 1, Vector3.UP)
		cap.quad_n(a + 1, b + 1, b + 2, a + 2, Vector3.UP)


# ---------------------------------------------------------------- calles, aceras, puentes, postes

static func _calles(r: Dictionary, d: Dictionary, ox: float, oz: float, urb: bool) -> void:
	var capas := {
		"asfalto": MtzCapa.new(), "adoquin": MtzCapa.new(), "tierra": MtzCapa.new(), "losa": MtzCapa.new(),
		"acera": MtzCapa.new(), "puente": MtzCapa.new(), "via": MtzCapa.new(),
	}
	var col_puentes := MtzCapa.new()
	var postes: Array = []
	var calles: Array = d.get("c", [])
	var tipos := MtzDatos.tipos_calle
	# cruces: puntos compartidos por tres o más tramos
	var nudos := {}
	for c in calles:
		var p: Array = c[7]
		var w := float(c[1]) * 0.1
		var np := p.size() / 2
		for k in np:
			var clave := "%d,%d" % [int(p[2 * k]), int(p[2 * k + 1])]
			var e: Array = nudos.get(clave, [0, 0.0, Vector2(float(p[2 * k]) * 0.1, float(p[2 * k + 1]) * 0.1)])
			e[0] += 1 if (k == 0 or k == np - 1) else 2
			e[1] = maxf(e[1], w)
			nudos[clave] = e
	var cruces: Array = []
	for clave in nudos:
		var e: Array = nudos[clave]
		if e[0] >= 3:
			cruces.append(Vector3(e[2].x, e[2].y, e[1] * 0.5 + 1.9))
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(Vector2i(int(ox), int(oz)))
	# cintas de las calles de coche, para no poner acera encima del asfalto de otra calle
	# (junto al Palacio quedaban losas de acera en medio de la calzada)
	var cintas: Array = []
	for c0 in calles:
		var t0 := int(c0[0])
		var tp0: String = "tren" if t0 == 99 else (str(tipos[t0]) if t0 < tipos.size() else "road")
		if t0 != 99 and CALLE_COCHE.has(tp0):
			cintas.append([_densificar(c0[7], 4.0), maxf(float(c0[1]) * 0.1, 1.4) * 0.5])
	for c in calles:
		var ti := int(c[0])
		var tren := ti == 99
		var tipo: String = "tren" if tren else (str(tipos[ti]) if ti < tipos.size() else "road")
		var w := maxf(float(c[1]) * 0.1, 1.4)
		var sup := int(c[2])
		var puente := int(c[3]) == 1
		var pts := _densificar(c[7], 4.0)
		if pts.size() < 2:
			continue
		var capa := "asfalto"
		var col := Color(1, 1, 1)
		if tren:
			capa = "via"
		elif sup == 2:
			capa = "adoquin"
		elif sup == 3 or sup == 4 or sup == 5 or (sup < 0 and (tipo == "track" or tipo == "path")):
			capa = "tierra"
		elif sup == 1 or tipo == "footway" or tipo == "pedestrian" or tipo == "steps" or tipo == "cycleway":
			capa = "losa"
		if puente:
			capa = "puente" if capa != "via" else "via"
		var rango := 0.0
		var ix := CALLE_COCHE.find(tipo)
		if ix >= 0:
			rango = (15 - ix) * 0.002
		var off := 0.1 if tren else (0.07 if tipo == "footway" or tipo == "path" else 0.09 + rango)
		col = col * (0.9 + rng.randf() * 0.15)
		col.a = 1.0
		_cinta(capas[capa], pts, w, ox, oz, off, col, puente, 0.22 if capa == "asfalto" else 0.12)
		if puente:
			_puente(capas["puente"], col_puentes, pts, w, ox, oz)
			continue
		var acera := urb and not tren and CALLE_ACERA.has(tipo)
		if acera:
			_aceras(capas["acera"], pts, w, ox, oz, cruces, cintas)
		if urb and not tren and CALLE_COCHE.has(tipo) and w >= 4.0:
			_postes_calle(postes, pts, w + (3.4 if acera else 1.2), ox, oz, cruces, rng)
	for k in capas:
		r["calle_" + k] = capas[k]
	r["col_aceras"] = capas["acera"].caras()
	r["col_puentes"] = col_puentes.caras()
	r["postes"] = postes


static var _manzana_parque := PackedVector2Array()


static func _en_manzana_parque(p: Vector2) -> bool:
	if _manzana_parque.is_empty():
		for q in MtzDatos.libertad.get("manzana", []):
			_manzana_parque.append(Vector2(q[0], q[1]))
		if _manzana_parque.is_empty():
			_manzana_parque.append(Vector2(1e9, 1e9))
	if p.distance_to(MtzFachadas.PARQUE) > 90.0:
		return false
	return Geometry2D.is_point_in_polygon(p, _manzana_parque)


static func _sobre_otra_calle(p: Vector2, propia: PackedVector2Array, cintas: Array) -> bool:
	for ci in cintas:
		var q: PackedVector2Array = ci[0]
		if q == propia:
			continue
		var hw: float = ci[1]
		for k in q.size() - 1:
			var cp := Geometry2D.get_closest_point_to_segment(p, q[k], q[k + 1])
			if cp.distance_squared_to(p) < hw * hw:
				return true
	return false


static func _cerca_de_cruce(p: Vector2, cruces: Array, f := 1.0) -> bool:
	for c in cruces:
		var dx: float = p.x - c.x
		var dz: float = p.y - c.y
		if dx * dx + dz * dz < c.z * c.z * f * f:
			return true
	return false


static func _aceras(cap: MtzCapa, pts: PackedVector2Array, w: float, ox: float, oz: float, cruces: Array, cintas: Array = []) -> void:
	var hw := w * 0.5
	var ancho := 1.7
	var col := Color(0.86, 0.84, 0.8)
	var col_b := Color(0.95, 0.93, 0.88)  # borde claro de la acera, como en las fotos
	var nn := pts.size()
	for si in 2:
		var s := -1.0 if si == 0 else 1.0
		for k in nn - 1:
			var a := pts[k]
			var b := pts[k + 1]
			var dir := (b - a).normalized()
			if dir == Vector2.ZERO:
				continue
			var per := Vector2(-dir.y, dir.x) * s
			var ia := a + per * hw
			var ib := b + per * hw
			var ea := a + per * (hw + ancho)
			var eb := b + per * (hw + ancho)
			if _cerca_de_cruce(ia, cruces, 1.5) or _cerca_de_cruce(ib, cruces, 1.5) or _cerca_de_cruce((ea + eb) * 0.5, cruces, 1.5):
				continue
			if _sobre_otra_calle((ea + eb) * 0.5, pts, cintas) or _sobre_otra_calle((ia + ib + ea + eb) * 0.25, pts, cintas):
				continue
			# del lado del Parque de la Libertad la acera la pone el parque, con su contén
			if MtzTesela._en_manzana_parque((ia + ib + ea + eb) * 0.25):
				continue
			var yia := MtzDatos.alt(ia.x, ia.y)
			var yib := MtzDatos.alt(ib.x, ib.y)
			var yea := MtzDatos.alt(ea.x, ea.y)
			var yeb := MtzDatos.alt(eb.x, eb.y)
			var top_a := maxf(yia, yea) + 0.22
			var top_b := maxf(yib, yeb) + 0.22
			var p0 := cap.punto(Vector3(ia.x - ox, top_a, ia.y - oz), Vector3.UP, col_b, Vector2(ia.x - ox, ia.y - oz))
			var p1 := cap.punto(Vector3(ib.x - ox, top_b, ib.y - oz), Vector3.UP, col_b, Vector2(ib.x - ox, ib.y - oz))
			var p2 := cap.punto(Vector3(eb.x - ox, top_b, eb.y - oz), Vector3.UP, col, Vector2(eb.x - ox, eb.y - oz))
			var p3 := cap.punto(Vector3(ea.x - ox, top_a, ea.y - oz), Vector3.UP, col, Vector2(ea.x - ox, ea.y - oz))
			cap.quad_n(p0, p1, p2, p3, Vector3.UP)
			# bordillo que mira a la calle
			var nb := Vector3(-per.x, 0, -per.y)
			# contén amarillo alrededor del parque (fotos del Palacio, nov. 2026); gris claro en el resto
			var cb := Color(0.92, 0.9, 0.85)
			if ((ia + ib) * 0.5).distance_to(MtzFachadas.PARQUE) < 120.0:
				cb = Color(0.95, 0.78, 0.18)
			var q0 := cap.punto(Vector3(ia.x - ox, yia + 0.05, ia.y - oz), nb, cb, Vector2(ia.x - ox, 0))
			var q1 := cap.punto(Vector3(ib.x - ox, yib + 0.05, ib.y - oz), nb, cb, Vector2(ib.x - ox, 0))
			var q2 := cap.punto(Vector3(ib.x - ox, top_b, ib.y - oz), nb, cb, Vector2(ib.x - ox, 0.3))
			var q3 := cap.punto(Vector3(ia.x - ox, top_a, ia.y - oz), nb, cb, Vector2(ia.x - ox, 0.3))
			cap.quad_n(q0, q1, q2, q3, nb)


static func _puente(cap: MtzCapa, col: MtzCapa, pts: PackedVector2Array, w: float, ox: float, oz: float) -> void:
	var nn := pts.size()
	var y0 := MtzDatos.alt(pts[0].x, pts[0].y)
	var y1 := MtzDatos.alt(pts[nn - 1].x, pts[nn - 1].y)
	var hw := w * 0.5
	var gris := Color(0.82, 0.8, 0.74)
	for k in nn - 1:
		var a := pts[k]
		var b := pts[k + 1]
		var dir := (b - a).normalized()
		var per := Vector2(-dir.y, dir.x)
		var ya := lerpf(y0, y1, float(k) / (nn - 1)) + 0.35
		var yb := lerpf(y0, y1, float(k + 1) / (nn - 1)) + 0.35
		# tablero (colisión)
		var c0 := col.punto(Vector3(a.x - per.x * hw - ox, ya, a.y - per.y * hw - oz), Vector3.UP, gris, Vector2.ZERO)
		var c1 := col.punto(Vector3(b.x - per.x * hw - ox, yb, b.y - per.y * hw - oz), Vector3.UP, gris, Vector2.ZERO)
		var c2 := col.punto(Vector3(b.x + per.x * hw - ox, yb, b.y + per.y * hw - oz), Vector3.UP, gris, Vector2.ZERO)
		var c3 := col.punto(Vector3(a.x + per.x * hw - ox, ya, a.y + per.y * hw - oz), Vector3.UP, gris, Vector2.ZERO)
		col.quad_n(c0, c1, c2, c3, Vector3.UP)
		# pretiles de 1 m a cada lado y cara inferior
		for si in 2:
			var s := -1.0 if si == 0 else 1.0
			var pa := a + per * hw * s
			var pb := b + per * hw * s
			var nor := Vector3(per.x * s, 0, per.y * s)
			for li in 2:
				var lado := 1.0 if li == 0 else -1.0
				var nl: Vector3 = nor * lado
				var e := -per * s * 0.25 * (0.0 if lado > 0 else 1.0)
				var q0 := cap.punto(Vector3(pa.x + e.x - ox, ya - 0.9, pa.y + e.y - oz), nl, gris, Vector2(0, 0))
				var q1 := cap.punto(Vector3(pb.x + e.x - ox, yb - 0.9, pb.y + e.y - oz), nl, gris, Vector2(1, 0))
				var q2 := cap.punto(Vector3(pb.x + e.x - ox, yb + 1.0, pb.y + e.y - oz), nl, gris, Vector2(1, 1))
				var q3 := cap.punto(Vector3(pa.x + e.x - ox, ya + 1.0, pa.y + e.y - oz), nl, gris, Vector2(0, 1))
				cap.quad_n(q0, q1, q2, q3, nl)
				col.quad_n(col.punto(cap.v[q0], nl, gris, Vector2.ZERO), col.punto(cap.v[q1], nl, gris, Vector2.ZERO),
					col.punto(cap.v[q2], nl, gris, Vector2.ZERO), col.punto(cap.v[q3], nl, gris, Vector2.ZERO), nl)
		var u0 := cap.punto(Vector3(a.x - per.x * hw - ox, ya - 0.9, a.y - per.y * hw - oz), Vector3.DOWN, gris * 0.7, Vector2.ZERO)
		var u1 := cap.punto(Vector3(b.x - per.x * hw - ox, yb - 0.9, b.y - per.y * hw - oz), Vector3.DOWN, gris * 0.7, Vector2.ZERO)
		var u2 := cap.punto(Vector3(b.x + per.x * hw - ox, yb - 0.9, b.y + per.y * hw - oz), Vector3.DOWN, gris * 0.7, Vector2.ZERO)
		var u3 := cap.punto(Vector3(a.x + per.x * hw - ox, ya - 0.9, a.y + per.y * hw - oz), Vector3.DOWN, gris * 0.7, Vector2.ZERO)
		cap.quad_n(u0, u1, u2, u3, Vector3.DOWN)


static func _postes_calle(postes: Array, pts: PackedVector2Array, ancho: float, ox: float, oz: float,
		cruces: Array, rng: RandomNumberGenerator) -> void:
	var lado := 1.0 if rng.randf() < 0.5 else -1.0
	var acum := rng.randf() * 20.0
	for k in range(1, pts.size()):
		acum += pts[k].distance_to(pts[k - 1])
		if acum < 32.0:
			continue
		var dir := (pts[k] - pts[k - 1]).normalized()
		var per := Vector2(-dir.y, dir.x) * lado
		var p := pts[k] + per * (ancho * 0.5)
		if _cerca_de_cruce(p, cruces):
			continue
		# alrededor del Parque de la Libertad no hay postes de madera en las fotos de 2026
		if p.x > -200.0 and p.x < 20.0 and p.y > -80.0 and p.y < 155.0:
			continue
		acum = 0.0
		var hacia := Vector3(-per.x, 0, -per.y)
		var bas := Basis(hacia, Vector3.UP, hacia.cross(Vector3.UP))
		postes.append(Transform3D(bas, Vector3(p.x - ox, MtzDatos.alt(p.x, p.y) + 0.1, p.y - oz)))


# ---------------------------------------------------------------- edificios

static func _edificios(r: Dictionary, edif: Array, ox: float, oz: float) -> void:
	var muros := MtzCapa.new()
	muros.con_uv2 = true
	var techos := MtzCapa.new()
	var relieve := MtzCapa.new()
	var tanques: Array = []
	for e in edif:
		var anillo := _anillo(e[4])
		var nv := anillo.size()
		if nv < 3:
			continue
		var h := maxf(2.6, float(e[0]) * 0.1)
		var tipo := str(e[1])
		# las cuatro tiras de "techo" de OSM en el borde oeste del parque no salen en ninguna foto
		# ni en el video de 2026; dibujadas como naves quedaban como una pared gris en el parque
		if tipo == "roof" and anillo[0].distance_to(MtzFachadas.PARQUE) < 60.0:
			continue
		# la Catedral y lo que se modela entero en MtzAlrededores no lleva pared común
		if MtzAlrededores.propio(str(e[2])):
			MtzAlrededores.hacer(relieve, str(e[2]), ox, oz)
			continue
		if str(e[2]) == "" and MtzAlrededores.tapado(anillo):
			continue
		var spec := MtzFachadas.buscar(str(e[2]))
		if not spec.is_empty():
			h = float(spec["alto"])
		var ind := IND.has(tipo)
		var cx := 0.0
		var cz := 0.0
		var a2 := 0.0
		var ymin := 1e9
		for k in nv:
			var p := anillo[k]
			var q := anillo[(k + 1) % nv]
			cx += p.x
			cz += p.y
			a2 += p.x * q.y - q.x * p.y
			ymin = minf(ymin, MtzDatos.alt(p.x, p.y))
		cx /= nv
		cz /= nv
		var base := MtzDatos.alt(cx, cz)
		# casi todos los edificios del mapa traen la altura por defecto (4,6 m o 7,5 m): se reparte
		# como en la ciudad real, puntales altos y alguna casa de dos plantas en el centro,
		# casas más bajas en los repartos, para que la línea de techos no sea una regla
		if spec.is_empty() and not ind:
			var hd := int(e[0])
			var centro := Vector2(cx, cz).distance_to(MtzFachadas.PARQUE) < 950.0
			var r1 := hash2(cx, cz, 12)
			var r2 := hash2(cx, cz, 13)
			if hd == 46:
				if r1 < (0.14 if centro else 0.05):
					h = 7.0 + r2 * 2.0
				elif centro:
					h = 4.3 + r2 * 2.0
				else:
					h = 3.3 + r2 * 1.4
			elif hd == 75:
				h = (10.0 + r2 * 3.5) if r1 < 0.22 else (6.4 + r2 * 2.6)
		if spec.is_empty():
			h = MtzAlrededores.alto(cx, cz, h)
		var y0 := minf(ymin, base) - 0.6
		var top := base + h
		var par := top + (0.15 if ind else 0.5)
		var hs := hash2(cx, cz, 1)
		var tinte: Color
		if ind:
			tinte = Color(["b9bcbc", "c8c2b2", "a8b0b4"][int(hs * 2.999)])
		else:
			tinte = Color(PARED[int(hs * (PARED.size() - 0.001))]) * (0.9 + hash2(cx, cz, 2) * 0.12)
		var semilla := hash2(cx, cz, 3)
		# alfa (8 bits): casa común 0-0.32, colonial con fachada de foto 0.34-0.41,
		# colonial con arcos 0.43-0.49, nave industrial 0.5-1
		tinte.a = (0.5 + semilla * 0.49) if ind else semilla * 0.32
		if not spec.is_empty():
			tinte = Color(spec["color"])
			if spec["estilo"] == "colonial":
				tinte.a = (0.435 + semilla * 0.05) if spec.get("arcos", false) else (0.345 + semilla * 0.06)
			else:
				tinte.a = semilla * 0.32
		var sentido := 1.0 if a2 > 0.0 else -1.0
		for k in nv:
			var p := anillo[k]
			var q := anillo[(k + 1) % nv]
			var l := p.distance_to(q)
			if l < 0.05:
				continue
			var dx := (q.x - p.x) / l
			var dz := (q.y - p.y) / l
			var nor := Vector3(dz * sentido, 0, -dx * sentido)
			var t2 := Vector2(l, h)
			var a0 := muros.punto(Vector3(p.x - ox, y0, p.y - oz), nor, tinte, Vector2(0, y0 - base), t2)
			var a1 := muros.punto(Vector3(p.x - ox, par, p.y - oz), nor, tinte, Vector2(0, par - base), t2)
			var b1 := muros.punto(Vector3(q.x - ox, par, q.y - oz), nor, tinte, Vector2(l, par - base), t2)
			var b0 := muros.punto(Vector3(q.x - ox, y0, q.y - oz), nor, tinte, Vector2(l, y0 - base), t2)
			var propia := false
			if not spec.is_empty():
				propia = MtzFachadas.relieve(relieve, spec, p, q, nor, base, h, ox, oz)
			else:
				propia = MtzAlrededores.pared(relieve, p, q, nor, base, h, ox, oz)
			if not propia:
				muros.quad_n(a0, a1, b1, b0, nor)
			# cara interior y remate del pretil, para que se vea sólido desde las lomas
			var adentro := Vector3(-nor.x, 0, -nor.z) * 0.22
			var pi := Vector3(p.x - ox, 0, p.y - oz) + adentro
			var qi := Vector3(q.x - ox, 0, q.y - oz) + adentro
			var ni := -nor
			var i0 := muros.punto(Vector3(pi.x, top, pi.z), ni, tinte, Vector2(0, h), t2)
			var i1 := muros.punto(Vector3(pi.x, par, pi.z), ni, tinte, Vector2(0, par - base), t2)
			var j1 := muros.punto(Vector3(qi.x, par, qi.z), ni, tinte, Vector2(l, par - base), t2)
			var j0 := muros.punto(Vector3(qi.x, top, qi.z), ni, tinte, Vector2(l, h), t2)
			muros.quad_n(i0, i1, j1, j0, ni)
			var tope := Color(0.62, 0.6, 0.56, tinte.a)
			var r0 := muros.punto(Vector3(p.x - ox, par, p.y - oz), Vector3.UP, tope, Vector2(0, par - base + 5.0), t2)
			var r1 := muros.punto(Vector3(q.x - ox, par, q.y - oz), Vector3.UP, tope, Vector2(l, par - base + 5.0), t2)
			var r2 := muros.punto(Vector3(qi.x, par, qi.z), Vector3.UP, tope, Vector2(l, par - base + 5.0), t2)
			var r3 := muros.punto(Vector3(pi.x, par, pi.z), Vector3.UP, tope, Vector2(0, par - base + 5.0), t2)
			muros.quad_n(r0, r1, r2, r3, Vector3.UP)
		# azotea
		var idx := Geometry2D.triangulate_polygon(anillo)
		if not idx.is_empty():
			var rh := hash2(cx, cz, 4)
			var ct := Color(TECHO[int(rh * 5.999)])
			if ind:
				ct = Color(0.56, 0.58, 0.59)
			var b0 := techos.v.size()
			for p in anillo:
				techos.punto(Vector3(p.x - ox, top, p.y - oz), Vector3.UP, ct, Vector2(p.x - ox, p.y - oz))
			for k in range(0, idx.size(), 3):
				techos.tri_n(b0 + idx[k], b0 + idx[k + 1], b0 + idx[k + 2], Vector3.UP)
		# tanque de agua en la azotea: casi todas las casas de Matanzas tienen uno
		if not ind and absf(a2) > 120.0 and hash2(cx, cz, 8) < 0.62 \
				and Geometry2D.is_point_in_polygon(Vector2(cx, cz), anillo):
			var ty := hash2(cx, cz, 9)
			var tp := Vector3(cx - ox + (hash2(cx, cz, 10) - 0.5) * 2.0, top, cz - oz + (hash2(cx, cz, 11) - 0.5) * 2.0)
			tanques.append([Transform3D(Basis(Vector3.UP, ty * TAU), tp), ty])
	r["muros"] = muros
	r["techos"] = techos
	r["relieve"] = relieve
	var col := muros.caras()
	col.append_array(techos.caras())
	col.append_array(relieve.caras())
	r["col_edificios"] = col
	r["tanques"] = tanques


# ---------------------------------------------------------------- árboles y palmas

static func _vegetacion(r: Dictionary, d: Dictionary, ox: float, oz: float, tx: int, tz: int) -> void:
	var palmas: Array = []
	var arboles: Array = []
	for v in d.get("v", []):
		var x := float(v[0]) * 0.1
		var z := float(v[1]) * 0.1
		if _en_libertad(x, z) or MtzAlrededores.es_ceiba(x, z):
			continue
		var y := MtzDatos.alt(x, z)
		if y < 0.3:
			continue
		var t := Transform3D(Basis(Vector3.UP, hash2(x, z, 5) * TAU).scaled(Vector3.ONE * (0.8 + hash2(x, z, 6) * 0.5)),
			Vector3(x - ox, y - 0.1, z - oz))
		if int(v[2]) == 1:
			palmas.append(t)
		else:
			arboles.append(t)
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(Vector2i(tx * 7 + 3, tz * 13 + 5))
	for a in d.get("a", []):
		var den := 0.0
		match a[0]:
			"parque": den = 1.0 / 110.0
			"bosque": den = 1.0 / 150.0
			"monte": den = 1.0 / 380.0
			"humedal": den = 1.0 / 500.0
		if den == 0.0:
			continue
		var anillo := _anillo(a[1])
		if anillo.size() < 3:
			continue
		var mn := anillo[0]
		var mx := anillo[0]
		for q in anillo:
			mn = mn.min(q)
			mx = mx.max(q)
		mn = mn.max(Vector2(ox, oz))
		mx = mx.min(Vector2(ox + MtzDatos.TES, oz + MtzDatos.TES))
		if mx.x <= mn.x or mx.y <= mn.y:
			continue
		var cuantos := mini(int((mx.x - mn.x) * (mx.y - mn.y) * den), 260)
		for k in cuantos:
			var p := Vector2(rng.randf_range(mn.x, mx.x), rng.randf_range(mn.y, mx.y))
			if not Geometry2D.is_point_in_polygon(p, anillo) or _en_libertad(p.x, p.y) or MtzAlrededores.sin_relleno(p.x, p.y):
				continue
			var y := MtzDatos.alt(p.x, p.y)
			if y < 0.4:
				continue
			var t := Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(0.75, 1.3)),
				Vector3(p.x - ox, y - 0.1, p.y - oz))
			if a[0] != "bosque" and rng.randf() < 0.3:
				palmas.append(t)
			else:
				arboles.append(t)
	r["palmas"] = palmas
	r["arboles"] = arboles


## El Parque de la Libertad pone sus propios árboles (los de OSM), sin rellenos al azar.
static func _en_libertad(x: float, z: float) -> bool:
	return x > -134.0 and x < -43.0 and z > -5.0 and z < 73.0
