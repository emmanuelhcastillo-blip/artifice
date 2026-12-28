class_name MtzLibertad
extends RefCounted
## Parque de la Libertad, reconstruido sobre OpenStreetMap: senderos, bancos, faroles, árboles,
## la fuente de Leda y el pedestal de José Martí. El monumento se modela aparte (fase 2).

const BANCO := "res://recursos/modelos/painted_wooden_bench/painted_wooden_bench.gltf"


## El parque y su acera quedan a la altura de las aceras de la ciudad (0,22 m sobre el terreno),
## 12 cm por encima de donde estaban: todo lo del parque cuelga de un nodo subido esa altura.
const SUBIDA := 0.12


static func montar(tesela: Node3D, origen: Vector3) -> void:
	var d := MtzDatos.libertad
	if d.is_empty():
		return
	var ox := origen.x
	var oz := origen.z
	var raiz := Node3D.new()
	raiz.name = "ParqueLibertad"
	raiz.position.y = SUBIDA
	tesela.add_child(raiz)
	var centro := Vector2(-88.3, 32.2)
	# senderos de losa
	var losa := MtzCapa.new()
	for s in d.get("senderos", []):
		var pts := PackedVector2Array()
		for q in s:
			pts.append(Vector2(q[0], q[1]))
		var den := PackedVector2Array()
		for k in range(1, pts.size()):
			var n := maxi(1, ceili(pts[k - 1].distance_to(pts[k]) / 2.0))
			for t in n:
				den.append(pts[k - 1].lerp(pts[k], float(t) / n))
		if pts.size() > 0:
			den.append(pts[pts.size() - 1])
		MtzTesela._cinta(losa, den, 3.0, ox, oz, 0.13, Color(1, 1, 1), false, 0.0)
	if not losa.vacia():
		var mi := MeshInstance3D.new()
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, losa.arrays())
		mi.mesh = am
		mi.material_override = MtzMat.m["sendero"]
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		raiz.add_child(mi)
	# bancos mirando al centro del parque
	# banco de listones de madera verde sobre patas de hierro fundido, como en la foto del Louvre
	var banco_malla := _banco_listones()
	var bancos: Array = []
	for b in d.get("bancos", []):
		var p := Vector2(b[0], b[1])
		# los bancos del borde de los canteros dan la espalda al césped y miran al paseo
		var hacia := Vector2(b[2], b[3]) if b.size() >= 4 else (centro - p).normalized()
		var bas := Basis(Vector3.UP, atan2(hacia.x, hacia.y))
		bancos.append(Transform3D(bas, Vector3(p.x - ox, MtzDatos.alt(p.x, p.y) + 0.12, p.y - oz)))
	if banco_malla:
		# bancos pintados de verde, como los de las fotos de 2026
		var mb := _multi(raiz, banco_malla, bancos, 120.0)
		if mb:
			mb.add_to_group("sin_hornear")
		if mb:
			mb.material_override = MtzMat.comic(null, 1.0, Color.WHITE, false, true)
	# faroles
	var faroles: Array = []
	for f in d.get("farolas", []):
		faroles.append(Transform3D(Basis(), Vector3(f[0] - ox, MtzDatos.alt(f[0], f[1]) + 0.12, f[1] - oz)))
	_multi(raiz, MtzModelos.mallas["farol"], faroles, 160.0)
	# árboles del parque
	var palmas: Array = []
	var laureles: Array = []
	for a in d.get("arboles", []):
		var t := Transform3D(Basis(Vector3.UP, MtzTesela.hash2(a[0], a[1], 5) * TAU), Vector3(a[0] - ox, MtzDatos.alt(a[0], a[1]), a[1] - oz))
		if int(a[2]) == 1:
			palmas.append(t)
		else:
			laureles.append(t)
	# en el parque las palmas reales pasan de 15 m y los laureles son grandes y frondosos
	for i in palmas.size():
		var t: Transform3D = palmas[i]
		palmas[i] = Transform3D(t.basis.scaled(Vector3(1.25, 1.55 + MtzTesela.hash2(t.origin.x, t.origin.z, 7) * 0.25, 1.25)), t.origin)
	for i in laureles.size():
		var t: Transform3D = laureles[i]
		var e := 0.85 + MtzTesela.hash2(t.origin.x, t.origin.z, 8) * 0.3
		# el laurel grande frente al Palacio (foto del 28 nov. 2026): copa ancha, alta y tupida
		laureles[i] = Transform3D(t.basis.scaled(Vector3(e, e, e)), t.origin)
	_multi(raiz, MtzModelos.mallas["palma"], palmas, 320.0)
	# el laurel grande del cantero frente al Palacio, como en la foto del 28 nov. 2026
	var pg := Vector2(-58.8, 41.8)
	if pg.x - ox > -200.0 and pg.x - ox < 200.0:
		laureles.append(Transform3D(Basis(Vector3.UP, 2.2).scaled(Vector3(1.95, 1.75, 1.95)), Vector3(pg.x - ox, MtzDatos.alt(pg.x, pg.y), pg.y - oz)))
	_multi(raiz, MtzModelos.mallas["laurel_parque"], laureles, 320.0)
	# sombras de contacto: árboles, bancos y faroles (las reales se apagan en el teléfono)
	var sombras: Array = []
	var suelo := 0.16
	# las copas de laureles y palmas ya van horneadas en el suelo (herramientas/hornear_luz.py);
	# aquí queda solo la sombra fina del tronco de la palma
	for t: Transform3D in palmas:
		sombras.append([t.origin + Vector3(0, suelo, 0), 0.5 * t.basis.get_scale().x, 9.0, 0.55])
	for t: Transform3D in bancos:
		sombras.append([t.origin + Vector3(0, suelo - 0.12, 0), 0.95, 0.5, 0.9])
	for t: Transform3D in faroles:
		sombras.append([t.origin + Vector3(0, suelo - 0.12, 0), 0.35, 1.2, 0.6])
	MtzSombras.lote(raiz, sombras, 200.0)
	# oclusión pegada bajo cada banco: el asiento oscurece el suelo y las patas lo pisan
	if banco_malla:
		var bb := banco_malla.get_aabb()
		var medio := maxf(bb.size.x, bb.size.z) * 0.5
		var hondo := minf(bb.size.x, bb.size.z) * 0.5
		var cont: Array = []
		for t: Transform3D in bancos:
			var eje := t.basis.x.normalized() if bb.size.x >= bb.size.z else t.basis.z.normalized()
			var centro_b := t * (bb.get_center() * Vector3(1, 0, 1)) + Vector3(0, suelo - 0.11, 0)
			cont.append([centro_b, eje, medio * 0.95, hondo * 0.9, 0.7])
			for sx: float in [-0.8, 0.8]:
				cont.append([centro_b + eje * medio * sx, eje, 0.07, hondo * 0.75, 0.9])
			# la sombra dura del sol: el asiento y el espaldar caen corridos hacia el nordeste
			cont.append([centro_b + MtzSombras.SOL_SUELO * 0.45, eje, medio * 0.95, hondo * 0.75, 0.75, true])
			var atras := -t.basis.z.normalized() * hondo * 0.8 if bb.size.x >= bb.size.z else -t.basis.x.normalized() * hondo * 0.8
			cont.append([centro_b + atras + MtzSombras.SOL_SUELO * 0.72, eje, medio * 0.95, 0.12, 0.7, true])
		MtzSombras.contacto(raiz, cont, 90.0)
	# piso de losas claras en todo el parque, menos los cuatro canteros de césped
	var canteros: Array = d.get("canteros", [])
	_piso(raiz, d.get("manzana", d.get("plaza", {}).get("borde", [])), ox, oz, canteros)
	_conten(tesela, d.get("manzana", []), ox, oz)
	# tramo de prueba frente a la sede: basura, hojas, papeleras, hierba, arbustos y señales
	MtzDetalles.montar(tesela, raiz, d, ox, oz)
	# canteros: césped, bordillo blanco y baranda baja de hierro negro en celosía
	# (video «Cuba en 360» del parque que mandó Emmanuel, 27 dic. 2026)
	_canteros(raiz, canteros, ox, oz)
	# monumento a Martí y la Libertad (Salvatore Buemi, 1909), según OSM y fotos de 2011
	_monumento(raiz, ox, oz)
	# gente en el parque
	MtzPersonas.montar(raiz, d, ox, oz)
	# palomas y perros callejeros
	MtzVida.montar(raiz, ox, oz)
	# carros dando la vuelta al parque, guaguas paradas y baches
	MtzCarros.montar(tesela, ox, oz)
	# Leda y el cisne: el pedestal provisional era un bloque oscuro en medio del paseo; no se
	# dibuja hasta modelarlo con fotos de cerca de hoy


static func _primera_malla(ruta: String) -> Mesh:
	if not ResourceLoader.exists(ruta):
		return null
	var esc: PackedScene = load(ruta)
	var n := esc.instantiate()
	var mallas := n.find_children("*", "MeshInstance3D", true, false)
	var m: Mesh = null
	if not mallas.is_empty():
		m = (mallas[0] as MeshInstance3D).mesh
	n.free()
	return m


## Banco del parque: 1.8 m de largo, asiento a 0.46 m con cinco listones, respaldo inclinado de
## tres listones y tres costados de hierro fundido. Mira hacia +z.
static func _banco_listones() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var verde := Color(0.16, 0.46, 0.3)
	var hierro := Color(0.07, 0.07, 0.075)
	var largo := 0.9
	# listones del asiento
	for k in 5:
		var z := 0.2 - k * 0.093
		_bloque(st, Transform3D(Basis(), Vector3(0, 0.445, z)), Vector3(largo * 2.0, 0.03, 0.075), verde)
	# respaldo inclinado hacia atrás
	var incl := Basis(Vector3.RIGHT, deg_to_rad(-14.0))
	for k in 3:
		var y := 0.56 + k * 0.12
		var z := -0.22 - (y - 0.5) * 0.25
		_bloque(st, Transform3D(incl, Vector3(0, y, z)), Vector3(largo * 2.0, 0.085, 0.028), verde)
	# costados de hierro: pata delantera, pata trasera que sube al respaldo, larguero y brazo
	for x: float in [-largo + 0.08, 0.0, largo - 0.08]:
		_bloque(st, Transform3D(Basis(Vector3.RIGHT, deg_to_rad(6.0)), Vector3(x, 0.215, 0.17)), Vector3(0.045, 0.44, 0.05), hierro)
		_bloque(st, Transform3D(Basis(Vector3.RIGHT, deg_to_rad(-12.0)), Vector3(x, 0.43, -0.25)), Vector3(0.045, 0.9, 0.05), hierro)
		_bloque(st, Transform3D(Basis(), Vector3(x, 0.415, -0.02)), Vector3(0.045, 0.04, 0.48), hierro)
		_bloque(st, Transform3D(Basis(), Vector3(x, 0.04, -0.02)), Vector3(0.05, 0.035, 0.52), hierro)
		if absf(x) > 0.1:
			_bloque(st, Transform3D(Basis(), Vector3(x, 0.66, -0.03)), Vector3(0.05, 0.035, 0.46), hierro)
			_bloque(st, Transform3D(Basis(), Vector3(x, 0.55, 0.18)), Vector3(0.04, 0.22, 0.04), hierro)
	st.generate_normals()
	return st.commit()


static func _bloque(st: SurfaceTool, t: Transform3D, tam: Vector3, col: Color) -> void:
	var h := tam * 0.5
	var caras := [
		[Vector3(1, 0, 0), Vector3(0, 1, 0), Vector3(0, 0, 1)], [Vector3(-1, 0, 0), Vector3(0, 0, 1), Vector3(0, 1, 0)],
		[Vector3(0, 1, 0), Vector3(0, 0, 1), Vector3(1, 0, 0)], [Vector3(0, -1, 0), Vector3(1, 0, 0), Vector3(0, 0, 1)],
		[Vector3(0, 0, 1), Vector3(1, 0, 0), Vector3(0, 1, 0)], [Vector3(0, 0, -1), Vector3(0, 1, 0), Vector3(1, 0, 0)],
	]
	for c: Array in caras:
		var nn: Vector3 = c[0]
		var u: Vector3 = c[1]
		var v: Vector3 = c[2]
		var centro := nn * h
		var du := u * h
		var dv := v * h
		var q := [centro - du - dv, centro + du - dv, centro + du + dv, centro - du + dv]
		for k: int in [0, 2, 1, 0, 3, 2]:
			st.set_color(col)
			st.add_vertex(t * (q[k] as Vector3))


static func _multi(raiz: Node3D, malla: Mesh, lista: Array, hasta: float) -> MultiMeshInstance3D:
	if lista.is_empty() or malla == null:
		return null
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = malla
	mm.instance_count = lista.size()
	for i in lista.size():
		mm.set_instance_transform(i, lista[i])
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.visibility_range_end = hasta
	raiz.add_child(mi)
	return mi


const C_MONU := Vector2(-88.25, 33.15)
const MARTI := Vector2(-88.29, 32.23)
const LIBERTAD := Vector2(-88.27, 35.09)
const PED := Vector2(-88.28, 32.4)
static var _mat_piedra: ShaderMaterial


static func _piedra() -> ShaderMaterial:
	if _mat_piedra == null:
		_mat_piedra = MtzMat.comic(load("res://recursos/texturas/acera/color.jpg"), 2.0, Color(1.05, 1.05, 1.05), true)
	return _mat_piedra


static func _malla_capa(raiz: Node3D, cap: MtzCapa, mat: Material, sombra := true) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sombra else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	raiz.add_child(mi)
	return mi


static func _anillo_muro(cap: MtzCapa, o: Vector3, r0: float, r1: float, y0: float, y1: float, col: Color,
		huecos := [], seg := 72) -> void:
	# muro circular de r0 a r1, de y0 a y1, con huecos [[ángulo, medio ancho en metros], ...]
	for k in seg:
		var a0 := TAU * k / seg
		var a1 := TAU * (k + 1) / seg
		var am := (a0 + a1) * 0.5
		var salta := false
		for hh in huecos:
			var dx := absf(r1 * sin(am - float(hh[0])))
			if cos(am - float(hh[0])) > 0.0 and dx < float(hh[1]):
				salta = true
		if salta:
			continue
		var d0 := Vector3(sin(a0), 0, cos(a0))
		var d1 := Vector3(sin(a1), 0, cos(a1))
		var nn := Vector3(sin(am), 0, cos(am))
		MtzFachadas._cara(cap, o + d0 * r1 + Vector3.UP * y0, o + d0 * r1 + Vector3.UP * y1, o + d1 * r1 + Vector3.UP * y1, o + d1 * r1 + Vector3.UP * y0, nn, col)
		MtzFachadas._cara(cap, o + d0 * r0 + Vector3.UP * y0, o + d0 * r0 + Vector3.UP * y1, o + d1 * r0 + Vector3.UP * y1, o + d1 * r0 + Vector3.UP * y0, -nn, col)
		MtzFachadas._cara(cap, o + d0 * r0 + Vector3.UP * y1, o + d0 * r1 + Vector3.UP * y1, o + d1 * r1 + Vector3.UP * y1, o + d1 * r0 + Vector3.UP * y1, Vector3.UP, col * 1.04)


static func _disco(cap: MtzCapa, o: Vector3, r0: float, r1: float, y: float, col: Color, seg := 72) -> void:
	for k in seg:
		var a0 := TAU * k / seg
		var a1 := TAU * (k + 1) / seg
		var d0 := Vector3(sin(a0), 0, cos(a0))
		var d1 := Vector3(sin(a1), 0, cos(a1))
		var up := Vector3.UP * y
		MtzFachadas._cara(cap, o + d0 * r0 + up, o + d0 * r1 + up, o + d1 * r1 + up, o + d1 * r0 + up, Vector3.UP, col)


static func _monumento(raiz: Node3D, ox: float, oz: float) -> void:
	var ys := -1e9
	for k in 8:
		var a := TAU * k / 8.0
		ys = maxf(ys, MtzDatos.alt(C_MONU.x + sin(a) * 6.0, C_MONU.y + cos(a) * 6.0))
	var o := Vector3(C_MONU.x - ox, ys, C_MONU.y - oz)
	var crema := Color(1.0, 0.96, 0.89)
	var salmon := Color(0.93, 0.91, 0.86)  # escalones blancos (miniaturas de video 2025-2026)
	var terracota := Color(0.86, 0.83, 0.76)  # bordillo claro, como en las fotos de 2023-2026
	var losa := Color(0.95, 0.93, 0.9)
	# piedra clara y cálida del pedestal (foto de Girón 2018): beige, no gris
	var granito := Color(0.86, 0.76, 0.6)
	var ALTO := 0.72
	var cap := MtzCapa.new()
	var huecos := [[0.0, 2.35], [PI, 2.35]]
	# bordillo claro del cantero de césped y plataforma redonda con escaleras al norte y al sur
	_anillo_muro(cap, o, 10.25, 10.45, -0.3, 0.24, terracota, huecos)
	_anillo_muro(cap, o, 0.0, 6.0, -0.4, ALTO, crema, huecos)
	_anillo_muro(cap, o, 5.75, 6.12, ALTO, ALTO + 0.1, crema * 1.03, huecos)
	_disco(cap, o, 0.0, 5.75, ALTO + 0.01, losa)
	for lado in [1.0, -1.0]:
		var dir := Vector3(0, 0, lado)
		var t := Vector3(lado, 0, 0)
		var ob := o
		for k in 4:
			var alto_k := (k + 1) * ALTO / 4.0
			var fin := 7.7 - k * 0.42
			MtzFachadas._caja(cap, ob, t, dir, -2.05, 2.05, -0.3, alto_k - 0.03, 5.0, fin, salmon)
			MtzFachadas._caja(cap, ob, t, dir, -2.05, 2.05, alto_k - 0.03, alto_k, 5.0, fin + 0.03, losa)
		for sx in [-1.0, 1.0]:
			var x0 := 2.05 if sx > 0 else -2.4
			MtzFachadas._caja(cap, ob, t, dir, x0, x0 + 0.35, -0.3, ALTO + 0.18, 5.6, 7.0, salmon)
			MtzFachadas._caja(cap, ob, t, dir, x0, x0 + 0.35, -0.3, 0.32, 7.0, 7.95, salmon)
			MtzFachadas._caja(cap, ob, t, dir, x0 - 0.03, x0 + 0.38, ALTO + 0.18, ALTO + 0.24, 5.6, 7.0, crema)
	# pedestal de granito: tres gradas, plinto, dado con el nombre y cornisa
	var op := Vector3(PED.x - ox, ys + ALTO, PED.y - oz)
	# medidas tomadas de las fotos: el pedestal alto (3,8 m) domina el parque y Martí mide 2,5 m
	var gr := [[4.4, 6.4], [3.7, 5.6], [3.0, 4.8]]
	var y := 0.0
	for g in gr:
		var hx: float = g[0] * 0.5
		var hz: float = g[1] * 0.5
		MtzFachadas._caja(cap, op, Vector3.RIGHT, Vector3.BACK, -hx, hx, y, y + 0.3, 0.9 - hz, 0.9 + hz, granito * (0.97 + y * 0.04))
		y += 0.3
	MtzFachadas._caja(cap, op, Vector3.RIGHT, Vector3.BACK, -1.05, 1.05, y, y + 1.1, -1.2, 0.95, granito)
	MtzFachadas._caja(cap, op, Vector3.RIGHT, Vector3.BACK, -1.17, 1.17, y + 1.1, y + 1.24, -1.32, 1.07, granito * 1.04)
	var ydado := y + 1.24
	MtzFachadas._caja(cap, op, Vector3.RIGHT, Vector3.BACK, -0.74, 0.74, ydado, ydado + 1.45, -0.87, 0.6, granito * 0.98)
	MtzFachadas._caja(cap, op, Vector3.RIGHT, Vector3.BACK, -0.9, 0.9, ydado + 1.45, ydado + 1.62, -1.03, 0.76, granito * 1.05)
	MtzFachadas._caja(cap, op, Vector3.RIGHT, Vector3.BACK, -0.8, 0.8, ydado + 1.62, ydado + 1.72, -0.93, 0.66, granito)
	var ytope := ydado + 1.72
	_malla_capa(raiz, cap, _piedra())
	# reja blanca de hierro alrededor de la plataforma: se puso en la remodelación de 2018 para
	# proteger el conjunto (foto y nota de Girón, 4 sep. 2018); barrotes con punta de lanza,
	# tres travesaños y postes gruesos; cierra también lo alto de las dos escaleras
	var reja := MtzCapa.new()
	var choque_reja := MtzCapa.new()
	var blanco := Color(0.95, 0.95, 0.93)
	var RR := 5.88
	var yb := ALTO + 0.02
	var HR := 0.92
	var nseg := 96
	for k in nseg:
		var a0 := TAU * k / nseg
		var a1 := TAU * (k + 1) / nseg
		var p0 := o + Vector3(sin(a0), 0, cos(a0)) * RR
		var p1 := o + Vector3(sin(a1), 0, cos(a1)) * RR
		var tt := p1 - p0
		var lseg := tt.length()
		tt /= lseg
		var nn := tt.cross(Vector3.UP)
		for yy in [0.1, 0.92, HR - 0.05]:
			MtzFachadas._caja(reja, p0, tt, nn, -0.01, lseg + 0.01, yb + yy, yb + yy + 0.05, -0.022, 0.022, blanco)
		var nbar := maxi(1, roundi(lseg / 0.13))
		for b in nbar:
			var x := (b + 0.5) * lseg / nbar
			MtzFachadas._caja(reja, p0, tt, nn, x - 0.011, x + 0.011, yb, yb + HR, -0.011, 0.011, blanco)
			MtzFachadas._caja(reja, p0, tt, nn, x - 0.024, x + 0.024, yb + HR, yb + HR + 0.035, -0.018, 0.018, blanco)
			MtzFachadas._caja(reja, p0, tt, nn, x - 0.01, x + 0.01, yb + HR + 0.035, yb + HR + 0.1, -0.01, 0.01, blanco)
		if k % 4 == 0:
			MtzFachadas._caja(reja, p0, tt, nn, -0.045, 0.045, yb - 0.02, yb + HR + 0.14, -0.045, 0.045, blanco)
			MtzFachadas._caja(reja, p0, tt, nn, -0.06, 0.06, yb + HR + 0.14, yb + HR + 0.2, -0.06, 0.06, blanco)
	_anillo_muro(choque_reja, o, RR - 0.04, RR + 0.04, ALTO, ALTO + 1.3, blanco)
	var hierro := MtzMat.comic(null, 1.0, Color(0.92, 0.92, 0.92))
	_malla_capa(raiz, reja, hierro)
	# césped y setos alrededor de la plataforma
	var verde := MtzCapa.new()
	_disco(verde, o, 6.0, 10.25, 0.14, Color(0.42, 0.78, 0.26))
	_malla_capa(raiz, verde, _cesped(), false)
	# arbustos bajos al pie de la plataforma (no en las escaleras)
	var arbustos: Array = []
	for k in 44:
		var a := TAU * (k + 0.5) / 44.0
		if absf(sin(a)) * 6.8 < 2.7:
			continue
		var rr := 6.6 + MtzTesela.hash2(a, 7.0, 3) * 0.5
		var pp := o + Vector3(sin(a), 0, cos(a)) * rr
		var esc := 0.1 + MtzTesela.hash2(a, 2.0, 4) * 0.05
		arbustos.append(Transform3D(Basis(Vector3.UP, a * 3.0).scaled(Vector3(esc * 1.6, esc, esc * 1.6)), pp + Vector3(0, -0.15, 0)))
	_multi(raiz, MtzModelos.mallas["laurel"], arbustos, 140.0)
	# letras de bronce
	var nombre := Label3D.new()
	nombre.text = "MARTÍ"
	nombre.font_size = 96
	nombre.pixel_size = 0.005
	nombre.modulate = Color(0.36, 0.33, 0.22)
	nombre.outline_size = 0
	nombre.shaded = true
	nombre.double_sided = false
	nombre.position = op + Vector3(0, ydado + 1.1, 0.605)
	raiz.add_child(nombre)
	# estatuas de bronce
	var bronce := MtzMat.comic(null, 1.0, Color(0.34, 0.42, 0.35), false, false)
	var est := [["marti", MARTI, ys + ALTO + ytope, 2.5 / 2.25], ["libertad", LIBERTAD, ys + ALTO + 1.15, 2.4 / 2.1]]
	for e in est:
		var ruta := "res://recursos/modelos/estatuas/estatua_%s.res" % e[0]
		if not ResourceLoader.exists(ruta):
			continue
		# de cerca la estatua entera (8 mil triángulos); a más de 25 m la versión ligera (2 mil)
		var ruta_lejos := ruta.get_basename() + "_lejos.res"
		for par: Array in [[ruta, 0.0, 25.0 if ResourceLoader.exists(ruta_lejos) else 0.0], [ruta_lejos, 25.0, 0.0]]:
			if not ResourceLoader.exists(par[0]):
				continue
			var mi := MeshInstance3D.new()
			mi.mesh = load(par[0])
			mi.material_override = bronce
			var pos: Vector2 = e[1]
			mi.position = Vector3(pos.x - ox, e[2], pos.y - oz)
			mi.scale = Vector3.ONE * float(e[3])
			mi.visibility_range_begin = par[1]
			mi.visibility_range_end = par[2]
			raiz.add_child(mi)
	# choques: plataforma, escaleras y pedestal
	var cuerpo := StaticBody3D.new()
	raiz.add_child(cuerpo)
	var cs := CollisionShape3D.new()
	var cil := CylinderShape3D.new()
	cil.radius = 6.0
	cil.height = ALTO + 0.4
	cs.shape = cil
	cs.position = o + Vector3(0, (ALTO - 0.4) * 0.5, 0)
	cuerpo.add_child(cs)
	var caras := cap.caras()
	caras.append_array(choque_reja.caras())
	var forma := ConcavePolygonShape3D.new()
	forma.set_faces(caras)
	var cs2 := CollisionShape3D.new()
	cs2.shape = forma
	cuerpo.add_child(cs2)


static var _mat_cesped: ShaderMaterial


static func _cesped() -> ShaderMaterial:
	if _mat_cesped == null:
		_mat_cesped = ShaderMaterial.new()
		_mat_cesped.shader = load("res://shaders/cesped.gdshader")
	return _mat_cesped


## Matas de hierba sobre el césped: dos tarjetas cruzadas por mata, más tupidas cerca del borde.
static func _matas(raiz: Node3D, poli: PackedVector2Array, y: float, ox: float, oz: float, semilla: int) -> void:
	var cap := MtzCapa.new()
	var rng := RandomNumberGenerator.new()
	rng.seed = semilla
	var mn := poli[0]
	var mx := poli[0]
	for v in poli:
		mn = mn.min(v)
		mx = mx.max(v)
	var area := absf(_area(poli))
	var n := int(area * 1.1)
	var hechas := 0
	var intentos := 0
	while hechas < n and intentos < n * 4:
		intentos += 1
		var pt := Vector2(rng.randf_range(mn.x, mx.x), rng.randf_range(mn.y, mx.y))
		if not Geometry2D.is_point_in_polygon(pt, poli):
			continue
		hechas += 1
		var alto := rng.randf_range(0.12, 0.3)
		var ancho := rng.randf_range(0.18, 0.34)
		var seco := rng.randf()
		var col := Color(0.33, 0.5, 0.17).lerp(Color(0.62, 0.6, 0.3), seco * seco * 0.8)
		col.a = rng.randf()
		var ang := rng.randf() * PI
		for k in 2:
			var d := Vector3(cos(ang + k * PI * 0.5), 0, sin(ang + k * PI * 0.5)) * ancho * 0.5
			var b := Vector3(pt.x - ox, y, pt.y - oz)
			var i0 := cap.punto(b - d, Vector3.UP, col, Vector2(0, 0))
			var i1 := cap.punto(b + d, Vector3.UP, col, Vector2(1, 0))
			var i2 := cap.punto(b + d + Vector3(0, alto, 0), Vector3.UP, col, Vector2(1, 1))
			var i3 := cap.punto(b - d + Vector3(0, alto, 0), Vector3.UP, col, Vector2(0, 1))
			cap.tri(i0, i1, i2)
			cap.tri(i0, i2, i3)
	if hechas == 0:
		return
	var mat := ShaderMaterial.new()
	mat.shader = load("res://shaders/matas.gdshader")
	var mi := _malla_capa(raiz, cap, mat, false)
	mi.visibility_range_end = 45.0


static func _area(poli: PackedVector2Array) -> float:
	var a := 0.0
	for i in poli.size():
		var p := poli[i]
		var q := poli[(i + 1) % poli.size()]
		a += p.x * q.y - q.x * p.y
	return a * 0.5


## Losas claras sobre todo el parque, en celdas que siguen el relieve.
static func _piso(raiz: Node3D, borde: Array, ox: float, oz: float, canteros := []) -> void:
	if borde.size() < 3:
		return
	var poli := PackedVector2Array()
	var mn := Vector2(1e9, 1e9)
	var mx := Vector2(-1e9, -1e9)
	for q in borde:
		var v := Vector2(q[0], q[1])
		poli.append(v)
		mn = mn.min(v)
		mx = mx.max(v)
	var huecos: Array = []
	for ct in canteros:
		var pc := PackedVector2Array()
		for q in ct:
			pc.append(Vector2(q[0], q[1]))
		huecos.append(pc)
	var cap := MtzCapa.new()
	var paso := 1.5
	var col := Color(1, 1, 1)
	var x := mn.x
	while x < mx.x:
		var z := mn.y
		while z < mx.y:
			var cel := Vector2(x + paso * 0.5, z + paso * 0.5)
			var libre := Geometry2D.is_point_in_polygon(cel, poli)
			if libre:
				for ct: PackedVector2Array in huecos:
					if Geometry2D.is_point_in_polygon(cel, ct):
						libre = false
						break
			var celda := PackedVector2Array([Vector2(x, z), Vector2(x + paso, z), Vector2(x + paso, z + paso), Vector2(x, z + paso)])
			var dentro := 0
			for q in celda:
				if Geometry2D.is_point_in_polygon(q, poli):
					dentro += 1
			if libre and dentro == 4:
				var a := cap.punto(Vector3(x - ox, MtzDatos.alt(x, z) + 0.1, z - oz), Vector3.UP, col, Vector2(x, z))
				var b := cap.punto(Vector3(x + paso - ox, MtzDatos.alt(x + paso, z) + 0.1, z - oz), Vector3.UP, col, Vector2(x + paso, z))
				var c := cap.punto(Vector3(x + paso - ox, MtzDatos.alt(x + paso, z + paso) + 0.1, z + paso - oz), Vector3.UP, col, Vector2(x + paso, z + paso))
				var dd := cap.punto(Vector3(x - ox, MtzDatos.alt(x, z + paso) + 0.1, z + paso - oz), Vector3.UP, col, Vector2(x, z + paso))
				cap.quad_n(a, b, c, dd, Vector3.UP)
			elif dentro > 0 or Geometry2D.is_point_in_polygon(cel, poli) or _cruza(celda, poli):
				# celda del borde: se recorta justo por el borde de la manzana, sin dientes
				for trozo: PackedVector2Array in Geometry2D.intersect_polygons(celda, poli):
					if Geometry2D.is_polygon_clockwise(trozo):
						continue
					var tri := Geometry2D.triangulate_polygon(trozo)
					for k in range(0, tri.size(), 3):
						var ids := []
						for m in 3:
							var q: Vector2 = trozo[tri[k + m]]
							ids.append(cap.punto(Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.1, q.y - oz), Vector3.UP, col, q))
						cap.tri_n(ids[0], ids[1], ids[2], Vector3.UP)
			z += paso
		x += paso
	if cap.vacia():
		return
	var mi := _malla_capa(raiz, cap, MtzMat.m["plaza"], false)
	mi.name = "PisoParque"
	# el piso se pisa: colisión con las mismas caras (sube con el parque)
	var cuerpo := StaticBody3D.new()
	cuerpo.name = "PisoParqueColision"
	var cs := CollisionShape3D.new()
	var forma := ConcavePolygonShape3D.new()
	forma.set_faces(cap.caras())
	cs.shape = forma
	cuerpo.add_child(cs)
	raiz.add_child(cuerpo)


static func _cruza(celda: PackedVector2Array, poli: PackedVector2Array) -> bool:
	for k in poli.size():
		if Geometry2D.is_point_in_polygon(poli[k], celda):
			return true
	return false


## Contén alrededor de la manzana del parque: cara de 13 cm hacia la calle, pintada de amarillo
## con desconchones grises, y una piedra de borde clara encima (fotos del Palacio, nov. 2026).
static func _conten(raiz: Node3D, manzana: Array, ox: float, oz: float) -> void:
	if manzana.size() < 3:
		return
	var cap := MtzCapa.new()
	var poli := PackedVector2Array()
	for q in manzana:
		poli.append(Vector2(q[0], q[1]))
	if Geometry2D.is_polygon_clockwise(poli):
		poli.reverse()
	var n := poli.size()
	var amarillo := Color(0.93, 0.76, 0.2)
	var gris := Color(0.72, 0.71, 0.68)
	var piedra := Color(0.88, 0.87, 0.83)
	var arriba := 0.1 + SUBIDA + 0.005
	for k in n:
		var a := poli[k]
		var b := poli[(k + 1) % n]
		var l := a.distance_to(b)
		if l < 0.05:
			continue
		var dir := (b - a) / l
		var fuera := Vector2(dir.y, -dir.x)   # polígono antihorario: la calle queda a la derecha
		var pasos := maxi(1, ceili(l / 0.8))
		for t in pasos:
			var p0 := a.lerp(b, float(t) / pasos)
			var p1 := a.lerp(b, float(t + 1) / pasos)
			var y0 := MtzDatos.alt(p0.x, p0.y)
			var y1 := MtzDatos.alt(p1.x, p1.y)
			var h := MtzTesela.hash2(p0.x, p0.y, 41)
			var cara := amarillo if h > 0.18 else gris
			cara = cara.darkened(0.06 * MtzTesela.hash2(p0.x, p0.y, 42))
			var nf := Vector3(fuera.x, 0, fuera.y)
			var q0 := cap.punto(Vector3(p0.x - ox, y0 + 0.06, p0.y - oz), nf, cara, Vector2.ZERO)
			var q1 := cap.punto(Vector3(p1.x - ox, y1 + 0.06, p1.y - oz), nf, cara, Vector2.ZERO)
			var q2 := cap.punto(Vector3(p1.x - ox, y1 + arriba, p1.y - oz), nf, cara, Vector2.ZERO)
			var q3 := cap.punto(Vector3(p0.x - ox, y0 + arriba, p0.y - oz), nf, cara, Vector2.ZERO)
			cap.quad_n(q0, q1, q2, q3, nf)
			# piedra del borde: franja clara de 16 cm, una pieza por tramo, con su junta
			var i0 := p0 - fuera * 0.16
			var i1 := p1 - fuera * 0.16
			var pc := piedra.darkened(0.08 * MtzTesela.hash2(p0.x, p0.y, 43))
			var s0 := cap.punto(Vector3(p0.x - ox, y0 + arriba + 0.004, p0.y - oz), Vector3.UP, pc, Vector2.ZERO)
			var s1 := cap.punto(Vector3(p1.x - ox, y1 + arriba + 0.004, p1.y - oz), Vector3.UP, pc, Vector2.ZERO)
			var s2 := cap.punto(Vector3(i1.x - ox, y1 + arriba + 0.004, i1.y - oz), Vector3.UP, pc, Vector2.ZERO)
			var s3 := cap.punto(Vector3(i0.x - ox, y0 + arriba + 0.004, i0.y - oz), Vector3.UP, pc, Vector2.ZERO)
			cap.quad_n(s0, s3, s2, s1, Vector3.UP)
	var mi := _malla_capa(raiz, cap, MtzMat.comic(null, 1.0, Color(1, 1, 1)), false)
	mi.name = "ContenParque"



## Canteros de césped del parque: césped verde apagado con zonas secas, un bordillo blanco ancho
## y encima una baranda baja y fina de arcos cruzados, sin postes gruesos. Los bancos quedan por
## fuera, de espaldas a la baranda, como en el video.
static func _canteros(raiz: Node3D, canteros: Array, ox: float, oz: float) -> void:
	if canteros.is_empty():
		return
	var verde := MtzCapa.new()
	var bordillo := MtzCapa.new()
	var baranda := MtzCapa.new()
	var choque := MtzCapa.new()
	var blanco := Color(0.98, 0.97, 0.94)
	var negro := Color(0.07, 0.07, 0.075)
	var HB := 0.26
	var HR := 0.24
	var VIVO := Color(0.55, 0.84, 0.34)
	var SECO := Color(0.8, 0.8, 0.46)
	for ct in canteros:
		var poli := PackedVector2Array()
		for q in ct:
			poli.append(Vector2(q[0], q[1]))
		if poli.size() > 3 and poli[0].distance_to(poli[poli.size() - 1]) < 0.01:
			poli.remove_at(poli.size() - 1)
		var y := MtzDatos.alt(poli[0].x, poli[0].y)
		var mn := poli[0]
		var mx := poli[0]
		for v in poli:
			y = maxf(y, MtzDatos.alt(v.x, v.y))
			mn = mn.min(v)
			mx = mx.max(v)
		# césped de fondo, de un tono medio, para los bordes
		var idx := Geometry2D.triangulate_polygon(poli)
		var medio := VIVO.lerp(SECO, 0.25)
		for i in range(0, idx.size(), 3):
			var pts: Array = []
			for k in 3:
				var a := poli[idx[i + k]]
				pts.append(verde.punto(Vector3(a.x - ox, y + HB - 0.06, a.y - oz), Vector3.UP, medio, Vector2(a.x, a.y)))
			verde.tri_n(pts[0], pts[1], pts[2], Vector3.UP)
		# encima, celdas de 1.2 m que van de verde a seco a manchas
		var paso := 1.2
		var x := mn.x
		while x < mx.x:
			var z := mn.y
			while z < mx.y:
				var cen := Vector2(x + paso * 0.5, z + paso * 0.5)
				if Geometry2D.is_point_in_polygon(cen, poli) and Geometry2D.is_point_in_polygon(Vector2(x, z), poli) \
						and Geometry2D.is_point_in_polygon(Vector2(x + paso, z + paso), poli) \
						and Geometry2D.is_point_in_polygon(Vector2(x + paso, z), poli) \
						and Geometry2D.is_point_in_polygon(Vector2(x, z + paso), poli):
					var r := MtzTesela.hash2(floorf(x / 3.6), floorf(z / 3.6), 21) * 0.7 + MtzTesela.hash2(x, z, 22) * 0.3
					var col := VIVO.lerp(SECO, clampf(r * 1.4 - 0.5, 0.0, 1.0))
					var q0 := verde.punto(Vector3(x - ox, y + HB - 0.04, z - oz), Vector3.UP, col, Vector2(x, z))
					var q1 := verde.punto(Vector3(x + paso - ox, y + HB - 0.04, z - oz), Vector3.UP, col, Vector2(x + paso, z))
					var q2 := verde.punto(Vector3(x + paso - ox, y + HB - 0.04, z + paso - oz), Vector3.UP, col, Vector2(x + paso, z + paso))
					var q3 := verde.punto(Vector3(x - ox, y + HB - 0.04, z + paso - oz), Vector3.UP, col, Vector2(x, z + paso))
					verde.quad_n(q0, q1, q2, q3, Vector3.UP)
				z += paso
			x += paso
		_matas(raiz, poli, y + HB - 0.04, ox, oz, int(mn.x * 13.0 + mn.y * 7.0))
		# bordillo y baranda por cada lado
		var nv := poli.size()
		for k in nv:
			var p := poli[k]
			var q := poli[(k + 1) % nv]
			var l := p.distance_to(q)
			if l < 0.05:
				continue
			var t := Vector3(q.x - p.x, 0, q.y - p.y) / l
			var nn := Vector3(t.z, 0, -t.x)
			var mid := (p + q) * 0.5
			if Geometry2D.is_point_in_polygon(mid + Vector2(nn.x, nn.z) * 0.2, poli):
				nn = -nn
			var o := Vector3(p.x - ox, y, p.y - oz)
			# bordillo blanco ancho: asoma 0.12 hacia el paseo y entra 0.36 en el cantero
			MtzFachadas._caja(bordillo, o, t, nn, -0.02, l + 0.02, -0.25, HB, -0.36, 0.12, blanco)
			MtzFachadas._caja(choque, o, t, nn, 0.0, l, -0.25, HB + HR, -0.2, 0.0, blanco)
			var yb := HB
			var dr := -0.2
			# pasamanos fino y arcos cruzados continuos
			MtzFachadas._caja(baranda, o, t, nn, 0.0, l, yb + HR - 0.022, yb + HR, dr - 0.011, dr + 0.011, negro)
			var w := l / maxi(2, int(round(l / 0.22)))
			var ra := w * 2.0
			var xc := -w
			while xc < l + w:
				var prev := Vector3.ZERO
				for m in 7:
					var ang := PI * m / 6.0
					var xx := clampf(xc - ra * cos(ang), 0.0, l)
					var yy := yb + 0.01 + (HR - 0.03) * sin(ang)
					var pt := o + t * xx + nn * dr + Vector3.UP * yy
					if m > 0 and prev.distance_to(pt) > 0.01:
						var g := nn.cross((pt - prev).normalized()).normalized() * 0.008
						MtzFachadas._cara(baranda, prev - g, pt - g, pt + g, prev + g, nn, negro)
						MtzFachadas._cara(baranda, prev + g, pt + g, pt - g, prev - g, -nn, negro)
					prev = pt
				xc += w
			# solo un poste fino en cada esquina
			MtzFachadas._caja(baranda, o, t, nn, -0.012, 0.012, yb, yb + HR + 0.03, dr - 0.012, dr + 0.012, negro)
	_malla_capa(raiz, verde, _cesped(), false)
	_malla_capa(raiz, bordillo, MtzMat.comic(null, 1.0, Color(1, 1, 1)), false)
	_malla_capa(raiz, baranda, MtzMat.comic(null, 1.0, Color(1, 1, 1)), false)
	var cuerpo := StaticBody3D.new()
	raiz.add_child(cuerpo)
	var forma := ConcavePolygonShape3D.new()
	forma.set_faces(choque.caras())
	var cs := CollisionShape3D.new()
	cs.shape = forma
	cuerpo.add_child(cs)
