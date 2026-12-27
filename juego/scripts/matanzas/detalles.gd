class_name MtzDetalles
extends RefCounted
## Vida de la calle en el tramo de prueba frente a la sede del Partido (esquina suroeste del
## Parque de la Libertad, Milanés y Santa Teresa): basura y hojas secas en la cuneta y en el
## piso, papeleras, arbustos con volumen en los canteros, matas de hierba de verdad, señales de
## tránsito y placas con el nombre de las calles. Todo hecho aquí, sin modelos de terceros.
## Primero solo este tramo; cuando convenza se extiende al resto del parque.

const CENTRO := Vector2(-124.0, 62.0)
const RADIO := 24.0


static func _cerca(p: Vector2) -> bool:
	return p.distance_to(CENTRO) < RADIO


## tesela: nodo de la tesela (calle); parque: nodo del parque, subido a la altura de la acera.
static func montar(tesela: Node3D, parque: Node3D, d: Dictionary, ox: float, oz: float) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 290083
	var mat := MtzMat.comic(null, 1.0, Color(1, 1, 1))
	var manzana := PackedVector2Array()
	for q in d.get("manzana", []):
		manzana.append(Vector2(q[0], q[1]))
	if Geometry2D.is_polygon_clockwise(manzana):
		manzana.reverse()
	var canteros: Array = []
	for ct in d.get("canteros", []):
		var pc := PackedVector2Array()
		for q in ct:
			pc.append(Vector2(q[0], q[1]))
		if pc.size() > 3 and pc[0].distance_to(pc[pc.size() - 1]) < 0.01:
			pc.remove_at(pc.size() - 1)
		canteros.append(pc)
	_cruces(tesela, d.get("cruces", []), ox, oz)
	_cuneta(tesela, manzana, rng, mat, ox, oz)
	_piso(parque, manzana, canteros, rng, mat, ox, oz)
	_canteros(parque, canteros, rng, ox, oz)
	_senales(tesela, ox, oz)


# ------------------------------------------------------------------ piezas de basura

static func _papel(cap: MtzCapa, o: Vector3, t: float, rng: RandomNumberGenerator, col: Color) -> void:
	# bola de papel arrugado: caja deformada con caras de tonos distintos
	for k in 3:
		var e := Vector3(rng.randf_range(0.6, 1.0), rng.randf_range(0.5, 0.8), rng.randf_range(0.6, 1.0)) * t
		MtzModelos._caja(cap, o + Vector3(rng.randf_range(-0.3, 0.3) * t, e.y * 0.5, rng.randf_range(-0.3, 0.3) * t), e, col.darkened(rng.randf() * 0.15))


static func _botella(cap: MtzCapa, o: Vector3, ang: float, rng: RandomNumberGenerator) -> void:
	# pomo plástico tirado: cuerpo, cuello y tapa
	var dir := Vector3(cos(ang), 0, sin(ang))
	var cuerpo := Color(0.62, 0.8, 0.88) if rng.randf() < 0.6 else Color(0.35, 0.62, 0.38)
	var r := 0.032
	MtzModelos._tubo(cap, o + Vector3(0, r, 0) - dir * 0.09, o + Vector3(0, r, 0) + dir * 0.06, r, r, 7, cuerpo, cuerpo.lightened(0.15))
	MtzModelos._tubo(cap, o + Vector3(0, r, 0) + dir * 0.06, o + Vector3(0, r, 0) + dir * 0.11, r, r * 0.4, 7, cuerpo, cuerpo)
	var tapa := Color(0.85, 0.15, 0.12) if rng.randf() < 0.5 else Color(0.15, 0.3, 0.75)
	MtzModelos._tubo(cap, o + Vector3(0, r, 0) + dir * 0.11, o + Vector3(0, r, 0) + dir * 0.13, r * 0.45, r * 0.45, 6, tapa, tapa)


static func _lata(cap: MtzCapa, o: Vector3, ang: float, rng: RandomNumberGenerator) -> void:
	var dir := Vector3(cos(ang), 0, sin(ang))
	var cols := [Color(0.8, 0.12, 0.1), Color(0.9, 0.9, 0.92), Color(0.15, 0.35, 0.75), Color(0.95, 0.75, 0.1)]
	var col: Color = cols[rng.randi() % cols.size()]
	var r := 0.033
	if rng.randf() < 0.5:
		# aplastada
		MtzModelos._caja(cap, o + Vector3(0, 0.012, 0), Vector3(0.11, 0.024, 0.08), col.darkened(0.1))
	else:
		MtzModelos._tubo(cap, o + Vector3(0, r, 0) - dir * 0.06, o + Vector3(0, r, 0) + dir * 0.06, r, r, 8, col, Color(0.82, 0.83, 0.85))


static func _hoja(cap: MtzCapa, o: Vector3, rng: RandomNumberGenerator) -> void:
	# hoja seca de laurel: rombo algo doblado, de pardo a amarillo
	var cols := [Color(0.55, 0.38, 0.2), Color(0.7, 0.55, 0.25), Color(0.45, 0.33, 0.2), Color(0.62, 0.6, 0.3)]
	var col: Color = cols[rng.randi() % cols.size()]
	var a := rng.randf() * TAU
	var u := Vector3(cos(a), 0, sin(a))
	var v := Vector3(-u.z, 0, u.x)
	var l := rng.randf_range(0.07, 0.12)
	var w := l * 0.35
	var lev := rng.randf_range(0.004, 0.02)
	var p0 := cap.punto(o - u * l, Vector3.UP, col, Vector2.ZERO)
	var p1 := cap.punto(o + v * w + Vector3(0, lev, 0), Vector3.UP, col.lightened(0.08), Vector2.ZERO)
	var p2 := cap.punto(o + u * l, Vector3.UP, col, Vector2.ZERO)
	var p3 := cap.punto(o - v * w + Vector3(0, lev, 0), Vector3.UP, col.darkened(0.08), Vector2.ZERO)
	cap.quad_n(p0, p1, p2, p3, Vector3.UP)


static func _carton(cap: MtzCapa, o: Vector3, rng: RandomNumberGenerator) -> void:
	var t := Vector3(rng.randf_range(0.2, 0.4), 0.01, rng.randf_range(0.15, 0.3))
	MtzModelos._caja(cap, o + Vector3(0, 0.006, 0), t, Color(0.66, 0.52, 0.34).darkened(rng.randf() * 0.15))


static func _basura(cap: MtzCapa, o: Vector3, rng: RandomNumberGenerator) -> void:
	var t := rng.randf()
	if t < 0.3:
		_papel(cap, o, rng.randf_range(0.05, 0.09), rng, Color(0.93, 0.92, 0.88))
	elif t < 0.5:
		_botella(cap, o, rng.randf() * TAU, rng)
	elif t < 0.65:
		_lata(cap, o, rng.randf() * TAU, rng)
	elif t < 0.75:
		_carton(cap, o, rng)
	elif t < 0.85:
		# jaba de nailon blanca o negra, arrugada
		_papel(cap, o, rng.randf_range(0.1, 0.16), rng, Color(0.95, 0.95, 0.95) if rng.randf() < 0.6 else Color(0.12, 0.12, 0.13))
	else:
		# caja de cigarros aplastada
		MtzModelos._caja(cap, o + Vector3(0, 0.008, 0), Vector3(0.09, 0.016, 0.055), Color(0.85, 0.82, 0.75))


# ------------------------------------------------------------------ cruces

## Donde se juntan dos calles las cintas de asfalto dejan un pico de tierra: un disco de asfalto
## justo debajo de ellas lo tapa.
static func _cruces(tesela: Node3D, cruces: Array, ox: float, oz: float) -> void:
	# disco en anillos, un poco por encima de las cintas, para que ningún pico del terreno asome
	var cap := MtzCapa.new()
	for cr in cruces:
		var c := Vector2(cr[0], cr[1])
		var r: float = float(cr[2]) * 1.9   # hasta donde las cintas ya no dejan picos
		var n := 28
		var anillos := 5
		var filas := []
		for an in range(anillos + 1):
			var rr := r * float(an) / anillos
			var fila := []
			for k in (1 if an == 0 else n):
				var a := TAU * k / n
				var q := c + Vector2(cos(a), sin(a)) * rr
				fila.append(cap.punto(Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.112, q.y - oz), Vector3.UP, Color(1, 1, 1), q * 0.5))
			filas.append(fila)
		for k in n:
			cap.tri_n(filas[0][0], filas[1][k], filas[1][(k + 1) % n], Vector3.UP)
		for an in range(1, anillos):
			for k in n:
				cap.quad_n(filas[an][k], filas[an][(k + 1) % n], filas[an + 1][(k + 1) % n], filas[an + 1][k], Vector3.UP)
	_poner(tesela, cap, MtzMat.m["asfalto"], "CrucesAsfalto", 300.0)


# ------------------------------------------------------------------ cuneta

## Contra el contén se junta lo que barre el agua: hojas secas, papeles, pomos y latas; y una
## franja de tierra y polvo en el asfalto pegada al borde.
static func _cuneta(tesela: Node3D, manzana: PackedVector2Array, rng: RandomNumberGenerator, mat: Material, ox: float, oz: float) -> void:
	var cap := MtzCapa.new()
	var polvo := MtzCapa.new()
	var n := manzana.size()
	for k in n:
		var a := manzana[k]
		var b := manzana[(k + 1) % n]
		var l := a.distance_to(b)
		if l < 0.2:
			continue
		var dir := (b - a) / l
		var fuera := Vector2(dir.y, -dir.x)
		var t := 0.0
		while t < l:
			var p := a + dir * t
			if _cerca(p):
				# polvo y tierra contra el contén: tiras irregulares
				var w := rng.randf_range(0.12, 0.35)
				var lt := minf(rng.randf_range(0.4, 1.2), l - t)
				if lt < 0.15:
					break
				var p0 := p + fuera * 0.01
				var p1 := p0 + dir * lt
				var y0 := MtzDatos.alt(p0.x, p0.y) + 0.137
				var y1 := MtzDatos.alt(p1.x, p1.y) + 0.137
				var cpolvo := Color(0.56, 0.53, 0.48).darkened(rng.randf() * 0.12)
				var i0 := polvo.punto(Vector3(p0.x - ox, y0, p0.y - oz), Vector3.UP, cpolvo, Vector2.ZERO)
				var i1 := polvo.punto(Vector3(p1.x - ox, y1, p1.y - oz), Vector3.UP, cpolvo, Vector2.ZERO)
				var e1 := p1 + fuera * w * rng.randf_range(0.5, 1.0)
				var e0 := p0 + fuera * w
				var i2 := polvo.punto(Vector3(e1.x - ox, y1, e1.y - oz), Vector3.UP, cpolvo.lightened(0.05), Vector2.ZERO)
				var i3 := polvo.punto(Vector3(e0.x - ox, y0, e0.y - oz), Vector3.UP, cpolvo.lightened(0.05), Vector2.ZERO)
				polvo.quad_n(i0, i1, i2, i3, Vector3.UP)
				# hojas y basura
				for h in rng.randi_range(2, 7):
					var q := p + dir * rng.randf() * lt + fuera * rng.randf_range(0.03, 0.4)
					_hoja(cap, Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.14, q.y - oz), rng)
				if rng.randf() < 0.35:
					var q := p + dir * rng.randf() * lt + fuera * rng.randf_range(0.05, 0.3)
					_basura(cap, Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.135, q.y - oz), rng)
				t += lt
			else:
				t += 2.0
	_poner(tesela, polvo, mat, "PolvoCuneta", 90.0)
	_poner(tesela, cap, mat, "BasuraCuneta", 60.0)


# ------------------------------------------------------------------ piso del parque

static func _piso(parque: Node3D, manzana: PackedVector2Array, canteros: Array, rng: RandomNumberGenerator, mat: Material, ox: float, oz: float) -> void:
	var cap := MtzCapa.new()
	var piezas := 0
	var intentos := 0
	while piezas < 260 and intentos < 6000:
		intentos += 1
		var p := CENTRO + Vector2(rng.randf_range(-RADIO, RADIO), rng.randf_range(-RADIO, RADIO))
		if not _cerca(p) or not Geometry2D.is_point_in_polygon(p, manzana):
			continue
		var en_cantero := false
		for c: PackedVector2Array in canteros:
			if Geometry2D.is_point_in_polygon(p, c):
				en_cantero = true
				break
		if en_cantero:
			continue
		var o := Vector3(p.x - ox, MtzDatos.alt(p.x, p.y) + 0.102, p.y - oz)
		if rng.randf() < 0.82:
			# hojas secas en grupitos
			for h in rng.randi_range(1, 6):
				_hoja(cap, o + Vector3(rng.randf_range(-0.4, 0.4), 0.0, rng.randf_range(-0.4, 0.4)), rng)
		else:
			_basura(cap, o, rng)
		piezas += 1
	# papeleras: tanque de hierro gris con aro negro arriba y dos patas, como la del video
	var hierro := Color(0.55, 0.56, 0.55)
	var negro := Color(0.1, 0.1, 0.11)
	for b: Vector2 in [Vector2(-130.6, 66.5), Vector2(-118.5, 63.6), Vector2(-133.0, 52.0)]:
		var o := Vector3(b.x - ox, MtzDatos.alt(b.x, b.y) + 0.1, b.y - oz)
		MtzModelos._tubo(cap, o + Vector3(-0.24, 0, 0), o + Vector3(-0.24, 0.85, 0), 0.025, 0.025, 6, negro, negro)
		MtzModelos._tubo(cap, o + Vector3(0.24, 0, 0), o + Vector3(0.24, 0.85, 0), 0.025, 0.025, 6, negro, negro)
		MtzModelos._tubo(cap, o + Vector3(0, 0.2, 0), o + Vector3(0, 0.82, 0), 0.2, 0.22, 14, hierro.darkened(0.15), hierro)
		MtzModelos._tubo(cap, o + Vector3(0, 0.8, 0), o + Vector3(0, 0.86, 0), 0.235, 0.235, 14, negro, negro)
		# boca oscura y algo de basura que asoma
		MtzModelos._tubo(cap, o + Vector3(0, 0.861, 0), o + Vector3(0, 0.862, 0), 0.2, 0.2, 14, negro, negro)
		_papel(cap, o + Vector3(0.05, 0.84, -0.03), 0.07, rng, Color(0.95, 0.94, 0.9))
	var mi := _poner(parque, cap, mat, "BasuraParque", 60.0)
	if mi:
		MtzSombras.lote(parque, [[Vector3(-130.6 - ox, MtzDatos.alt(-130.6, 66.5) + 0.105, 66.5 - oz), 0.32, 0.9, 0.9],
				[Vector3(-118.5 - ox, MtzDatos.alt(-118.5, 63.6) + 0.105, 63.6 - oz), 0.32, 0.9, 0.9],
				[Vector3(-133.0 - ox, MtzDatos.alt(-133.0, 52.0) + 0.105, 52.0 - oz), 0.32, 0.9, 0.9]], 80.0)


# ------------------------------------------------------------------ canteros

## Matas de hierba con hojas de verdad (triángulos finos, sin texturas) y arbustos de hojas
## recortadas en el shader de vegetación, pegados a la baranda por dentro.
static func _canteros(parque: Node3D, canteros: Array, rng: RandomNumberGenerator, ox: float, oz: float) -> void:
	var hierba := MtzCapa.new()
	var arbustos := MtzCapa.new()
	var sombras: Array = []
	for c: PackedVector2Array in canteros:
		var mn := c[0]
		var mx := c[0]
		var y := MtzDatos.alt(c[0].x, c[0].y)
		for v in c:
			mn = mn.min(v)
			mx = mx.max(v)
			y = maxf(y, MtzDatos.alt(v.x, v.y))
		var suelo := y + 0.22
		# hierba: matas sueltas al azar, de tamaños distintos, con zonas peladas donde la gente pisa
		var area := (mx.x - mn.x) * (mx.y - mn.y)
		for i in int(area * 3.2):
			var p := Vector2(rng.randf_range(mn.x, mx.x), rng.randf_range(mn.y, mx.y))
			if not _cerca(p) or not Geometry2D.is_point_in_polygon(p, c):
				continue
			var pelado := MtzTesela.hash2(floorf(p.x / 2.3), floorf(p.y / 2.3), 71) * 0.6 + MtzTesela.hash2(p.x * 0.7, p.y * 0.7, 72) * 0.4
			if pelado < 0.38:
				continue
			_mata(hierba, Vector3(p.x - ox, suelo, p.y - oz), rng, rng.randf_range(0.5, 1.5))
		# arbustos a lo largo de la baranda, 0,7 m hacia dentro
		var n := c.size()
		var cen := Vector2.ZERO
		for v in c:
			cen += v
		cen /= n
		for k in n:
			var a := c[k]
			var b := c[(k + 1) % n]
			var l := a.distance_to(b)
			if l < 0.5:
				continue
			var dir := (b - a) / l
			var dentro := Vector2(-dir.y, dir.x)
			if dentro.dot(cen - (a + b) * 0.5) < 0.0:
				dentro = -dentro
			var t := 1.0
			while t < l - 1.0:
				var p := a + dir * t + dentro * 0.75
				if false and _cerca(p):   # en el video no hay arbustos redondos en los canteros
					var r := rng.randf_range(0.4, 0.65)
					_arbusto(arbustos, Vector3(p.x - ox, suelo, p.y - oz), r, rng)
					sombras.append([Vector3(p.x - ox, suelo + 0.01, p.y - oz), r * 1.1, r * 1.2, 0.9])
				t += rng.randf_range(1.0, 1.8)
	_poner(parque, hierba, MtzMat.comic(null, 1.0, Color(1, 1, 1)), "MatasHierba", 45.0)
	var mi := _poner(parque, arbustos, MtzMat.m["vegetacion"], "Arbustos", 90.0)
	if mi:
		MtzSombras.lote(parque, sombras, 90.0)


static func _mata(cap: MtzCapa, o: Vector3, rng: RandomNumberGenerator, escala := 1.0) -> void:
	var seco := rng.randf()
	var base := Color(0.32, 0.52, 0.18).lerp(Color(0.7, 0.66, 0.35), seco * seco)
	var hojas := rng.randi_range(5, 8)
	for k in hojas:
		var a := TAU * k / hojas + rng.randf_range(-0.3, 0.3)
		var dir := Vector3(cos(a), 0, sin(a))
		var lado := Vector3(-dir.z, 0, dir.x)
		var alto := rng.randf_range(0.08, 0.22) * escala
		var incl := rng.randf_range(0.03, 0.12) * escala
		var w := 0.012
		var col := base.darkened(rng.randf() * 0.25)
		var punta := o + dir * incl + Vector3(0, alto, 0)
		var nor := (dir * 0.3 + Vector3.UP).normalized()
		var i0 := cap.punto(o - lado * w, nor, col.darkened(0.25), Vector2.ZERO)
		var i1 := cap.punto(o + lado * w, nor, col.darkened(0.25), Vector2.ZERO)
		var i2 := cap.punto(punta, nor, col.lightened(0.1), Vector2.ZERO)
		cap.tri(i0, i1, i2)
		cap.tri(i0, i2, i1)


static func _arbusto(cap: MtzCapa, o: Vector3, r: float, rng: RandomNumberGenerator) -> void:
	# ramitas y racimos de hojas (modo 0,5 del shader de vegetación) dentro de una media esfera
	var corteza := Color(0.3, 0.25, 0.2, 1.0)
	for b in 3:
		var a := rng.randf() * TAU
		MtzModelos._tubo(cap, o, o + Vector3(cos(a) * r * 0.5, r * 0.8, sin(a) * r * 0.5), 0.02, 0.01, 4, corteza, corteza, 0.0, 1.0)
	var centro := o + Vector3(0, r * 0.7, 0)
	for k in 16:
		var dir := Vector3(rng.randf_range(-1, 1), rng.randf_range(-0.2, 1), rng.randf_range(-1, 1)).normalized()
		var p := centro + Vector3(dir.x * r, dir.y * r * 0.75, dir.z * r) * rng.randf_range(0.35, 0.95)
		var nor := (p - centro).normalized()
		var tam := rng.randf_range(0.38, 0.55) * r * 1.6
		var a := nor.cross(Vector3(rng.randf_range(-1, 1), rng.randf_range(-1, 1), rng.randf_range(-1, 1)).normalized()).normalized()
		if a.length() < 0.1:
			a = Vector3.RIGHT
		var bb := nor.cross(a).normalized()
		var col := Color(rng.randf_range(0.15, 0.24), rng.randf_range(0.34, 0.46), rng.randf_range(0.1, 0.16), 0.5)
		var h := tam * 0.5
		var i0 := cap.punto(p - a * h - bb * h, nor, col, Vector2(0, 0))
		var i1 := cap.punto(p + a * h - bb * h, nor, col, Vector2(1, 0))
		var i2 := cap.punto(p + a * h + bb * h, nor, col, Vector2(1, 1))
		var i3 := cap.punto(p - a * h + bb * h, nor, col, Vector2(0, 1))
		cap.quad_n(i0, i1, i2, i3, nor)


# ------------------------------------------------------------------ señales

## Señales de tránsito cubanas en la esquina de Milanés y Santa Teresa: PARE de un lado, no
## estacionar del otro, en postes de hierro, más una placa con el nombre de cada calle.
static func _senales(tesela: Node3D, ox: float, oz: float) -> void:
	var cap := MtzCapa.new()
	var poste := Color(0.55, 0.56, 0.58)
	var raiz := Node3D.new()
	raiz.name = "Senales"
	tesela.add_child(raiz)
	# PARE (octógono rojo) en la esquina del parque, mirando a quien sube por Santa Teresa
	var pare := Vector2(-136.2, 70.3)
	var op := Vector3(pare.x - ox, MtzDatos.alt(pare.x, pare.y) + 0.22, pare.y - oz)
	MtzModelos._tubo(cap, op, op + Vector3(0, 2.3, 0), 0.03, 0.03, 6, poste, poste)
	_octogono(cap, op + Vector3(0, 2.15, 0.04), 0.33, Vector3.BACK, Color(0.82, 0.08, 0.08), Color(0.97, 0.97, 0.95))
	_letrero(raiz, "PARE", op + Vector3(0, 2.15, 0.075), Vector3.BACK, 0.15, Color.WHITE)
	# no estacionar: círculo azul con borde rojo y raya, en la acera del parque sobre Milanés
	var ne := Vector2(-121.0, 70.6)
	var on := Vector3(ne.x - ox, MtzDatos.alt(ne.x, ne.y) + 0.22, ne.y - oz)
	MtzModelos._tubo(cap, on, on + Vector3(0, 2.25, 0), 0.03, 0.03, 6, poste, poste)
	_disco(cap, on + Vector3(0, 2.05, 0.035), 0.3, Vector3.BACK, Color(0.85, 0.1, 0.1), 16)
	_disco(cap, on + Vector3(0, 2.05, 0.04), 0.24, Vector3.BACK, Color(0.12, 0.3, 0.72), 16)
	MtzModelos._caja(cap, on + Vector3(0, 2.05, 0.045), Vector3(0.06, 0.5, 0.004), Color(0.85, 0.1, 0.1))
	# placas de las calles en la esquina del parque, en un poste bajo con dos brazos
	var pl := Vector2(-135.6, 69.4)
	var opl := Vector3(pl.x - ox, MtzDatos.alt(pl.x, pl.y) + 0.22, pl.y - oz)
	MtzModelos._tubo(cap, opl, opl + Vector3(0, 2.7, 0), 0.035, 0.03, 6, poste, poste)
	var azul := Color(0.1, 0.25, 0.6)
	MtzModelos._caja(cap, opl + Vector3(0.45, 2.55, 0), Vector3(0.85, 0.2, 0.02), azul)
	MtzModelos._caja(cap, opl + Vector3(0, 2.3, 0.45), Vector3(0.02, 0.2, 0.85), azul)
	_letrero(raiz, "MILANÉS", opl + Vector3(0.45, 2.55, 0.015), Vector3.BACK, 0.12, Color.WHITE)
	_letrero(raiz, "MILANÉS", opl + Vector3(0.45, 2.55, -0.015), Vector3.FORWARD, 0.12, Color.WHITE)
	_letrero(raiz, "STA. TERESA", opl + Vector3(0.015, 2.3, 0.45), Vector3.RIGHT, 0.1, Color.WHITE)
	_letrero(raiz, "STA. TERESA", opl + Vector3(-0.015, 2.3, 0.45), Vector3.LEFT, 0.1, Color.WHITE)
	_poner(raiz, cap, MtzMat.comic(null, 1.0, Color(1, 1, 1)), "Postes", 120.0)


static func _octogono(cap: MtzCapa, c: Vector3, r: float, nor: Vector3, col: Color, borde: Color) -> void:
	var u := nor.cross(Vector3.UP).normalized()
	for capa in 2:
		var rr := r if capa == 0 else r * 0.88
		var cc := c + nor * 0.004 * capa
		var cl := borde if capa == 0 else col
		var cen := cap.punto(cc, nor, cl, Vector2.ZERO)
		var ids := []
		for k in 8:
			var a := TAU * (k + 0.5) / 8.0
			ids.append(cap.punto(cc + u * cos(a) * rr + Vector3.UP * sin(a) * rr, nor, cl, Vector2.ZERO))
		for k in 8:
			cap.tri_n(cen, ids[k], ids[(k + 1) % 8], nor)


static func _disco(cap: MtzCapa, c: Vector3, r: float, nor: Vector3, col: Color, lados: int) -> void:
	var u := nor.cross(Vector3.UP).normalized()
	var cen := cap.punto(c, nor, col, Vector2.ZERO)
	var ids := []
	for k in lados:
		var a := TAU * k / lados
		ids.append(cap.punto(c + u * cos(a) * r + Vector3.UP * sin(a) * r, nor, col, Vector2.ZERO))
	for k in lados:
		cap.tri_n(cen, ids[k], ids[(k + 1) % lados], nor)


static func _letrero(raiz: Node3D, texto: String, pos: Vector3, mira: Vector3, alto: float, col: Color) -> void:
	var l := Label3D.new()
	l.text = texto
	l.pixel_size = alto / 64.0
	l.font_size = 64
	l.outline_size = 0
	l.modulate = col
	l.double_sided = false
	l.shaded = false
	l.position = pos
	l.visibility_range_end = 40.0
	# Label3D mira hacia +Z; se gira para que su cara mire hacia `mira`
	l.basis = Basis(Vector3.UP, atan2(mira.x, mira.z))
	raiz.add_child(l)


static func _poner(raiz: Node3D, cap: MtzCapa, mat: Material, nombre: String, hasta: float) -> MeshInstance3D:
	if cap.vacia():
		return null
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = hasta
	mi.name = nombre
	raiz.add_child(mi)
	return mi
