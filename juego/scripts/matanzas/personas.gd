class_name MtzPersonas
extends Node3D
## Gente en el Parque de la Libertad: caminan por los senderos, se sientan en los bancos y
## conversan de pie. Maniquí y animaciones CC0 (Universal Animation Library de Quaternius),
## ropa pintada por partes en el sombreador. Solo se animan las cercanas al jugador.

const MODELO := "res://recursos/modelos/personas/persona.gltf"
const PIELES := [Color(0.88, 0.66, 0.5), Color(0.78, 0.55, 0.39), Color(0.66, 0.45, 0.31),
		Color(0.5, 0.33, 0.22), Color(0.36, 0.23, 0.15)]
const ROPA := [Color(0.95, 0.95, 0.93), Color(0.15, 0.3, 0.6), Color(0.85, 0.2, 0.2),
		Color(0.98, 0.8, 0.25), Color(0.3, 0.6, 0.4), Color(0.95, 0.55, 0.65), Color(0.25, 0.25, 0.28),
		Color(0.55, 0.75, 0.95), Color(0.9, 0.5, 0.2), Color(0.6, 0.4, 0.75)]
const PANTALON := [Color(0.18, 0.24, 0.42), Color(0.25, 0.3, 0.5), Color(0.12, 0.12, 0.14),
		Color(0.72, 0.65, 0.5), Color(0.4, 0.42, 0.45), Color(0.85, 0.85, 0.82)]
const PELO := [Color(0.05, 0.04, 0.035), Color(0.18, 0.11, 0.06), Color(0.35, 0.22, 0.1),
		Color(0.75, 0.75, 0.72)]
const DIST := 75.0
const ANIM_LLENAS := 16
var _rango_t := 0.0

## para la vitrina de pruebas: obliga a un cuerpo concreto
static var forzar_cuerpo := ""

var gente: Array = []   # cada una: {nodo, anim, ruta, i, sentido, vel, estado}
var _revisa_cesped := OS.get_environment("REVISA_CESPED") != ""
var _t_rev := 0.0
var _canteros: Array = []
var _quietos: Array = []   # posiciones de quien está parado o sentado (se rehace cada medio segundo)   # polígonos del césped (mundo xz): nadie lo cruza para ir a un banco
var _ox := 0.0
var _oz := 0.0


## ¿El tramo recto (en coordenadas locales) pasa por algún cantero de césped?
func _cruza_cesped(a: Vector3, b: Vector3) -> bool:
	var l := a.distance_to(b)
	var pasos := maxi(2, int(l / 0.3))
	for k in pasos + 1:
		var q := a.lerp(b, float(k) / pasos)
		var w := Vector2(q.x + _ox, q.z + _oz)
		for pol: PackedVector2Array in _canteros:
			if Geometry2D.is_point_in_polygon(w, pol):
				return true
	return false


# objetos inteligentes del parque: asientos libres en los bancos que los caminantes van tomando
var _asientos: Array = []   # {pos: Vector3, rot: float, libre: bool}
var _jugador: Node3D
const SALUDOS := ["¿Qué volá, asere?", "¡Dime a ver, mi hermano!", "¿Cómo está la cosa?", "Aquí, luchándola.",
		"¿Y la familia, bien?", "¡Ese es mi socio!", "¿Tú viste el juego anoche?", "¡Oye, cuánto tiempo!"]
const PERMISO := ["¡Permiso, mi'jo!", "¡Oye, mira por dónde caminas!", "¡Ñooo, casi me tumbas!",
		"¿Qué pasó, asere?", "Con permiso, mi amor.", "¡Ey, despacio!"]
const AL_JUGADOR := ["¿Tú no eres de aquí, verdad?", "Asere, ¿tienes fosforera?", "¿Llegó el pollo a la bodega?",
		"Dicen que mañana quitan la corriente.", "¿Sabes si ya pasó la guagua?", "¿Tienes cambio de cien?"]
# lo que cuentan los viejos del parque: la Matanzas de verdad
const MATANCERO := ["Aquí al lado, en el Liceo, Failde estrenó el danzón en 1879.", "Matanzas es la Atenas de Cuba, no se te olvide.",
		"¡Este año los Cocodrilos sí ganan!", "¿Ya fuiste a las cuevas de Bellamar?", "Ciudad de los puentes: el San Juan y el Yumurí.",
		"Los Muñequitos tocaron aquí cuando yo era chama.", "El Sauto es más bonito que cualquier teatro de La Habana."]
var rng := RandomNumberGenerator.new()
static var demo := false   # video de prueba: deciden más rápido y se saludan casi siempre


static func montar(raiz: Node3D, d: Dictionary, ox: float, oz: float) -> void:
	if not ResourceLoader.exists(MODELO):
		return
	var g := MtzPersonas.new()
	g.name = "Gente"
	raiz.add_child(g)
	g._poblar(d, ox, oz)


## Grupo de gente aparte para los personajes escondidos (cada tesela el suyo).
static func grupo_secreto(raiz: Node3D) -> MtzPersonas:
	if not ResourceLoader.exists(MODELO):
		return null
	var g := raiz.get_node_or_null("GenteSecreta") as MtzPersonas
	if g == null:
		g = MtzPersonas.new()
		g.name = "GenteSecreta"
		g._escena = load(MODELO)
		g._shader = load("res://shaders/persona.gdshader")
		# este grupo no llena el café ni el Biscuit: eso ya lo hace la gente del parque
		g._cafe_listo = true
		g._biscuit_listo = true
		raiz.add_child(g)
	return g


## Pone un personaje quieto que habla cuando el jugador se acerca. `alto` sube la figura (asiento).
func secreto(tipo: String, semilla: int, q: Vector2, mira: Vector2, ox: float, oz: float, anim: String, frases: Array, sentado := false, alto := 0.0) -> Dictionary:
	rng.seed = semilla
	var p := _nueva(_escena, _shader, tipo)
	_poner_en(p, q, mira, ox, oz)
	(p["nodo"] as Node3D).position.y += alto
	p["estado"] = "sentado" if sentado else "habla"
	_anim(p, anim, rng.randf_range(0.85, 1.05))
	if not frases.is_empty():
		_hablar(p, frases)
	gente.append(p)
	return p


## Una persona suelta para montarla en una bici, una moto o un triciclo.
static func figura(tipo: String, semilla: int, anim: String) -> Node3D:
	if not ResourceLoader.exists(MODELO):
		return null
	var g := MtzPersonas.new()
	g.rng.seed = semilla
	var p := g._nueva(load(MODELO), load("res://shaders/persona.gdshader"), tipo)
	g._anim(p, anim, g.rng.randf_range(0.9, 1.1))
	var n: Node3D = p["nodo"]
	g.remove_child(n)
	g.free()
	return n


func _poblar(d: Dictionary, ox: float, oz: float) -> void:
	rng.seed = 1693
	var escena: PackedScene = load(MODELO)
	var shader: Shader = load("res://shaders/persona.gdshader")
	_escena = escena
	_shader = shader
	var rutas: Array = []
	for s in d.get("senderos", []):
		var pts := PackedVector3Array()
		for q in s:
			pts.append(Vector3(q[0] - ox, MtzDatos.alt(q[0], q[1]) + 0.12, q[1] - oz))
		if pts.size() >= 2 and pts[0].distance_to(pts[pts.size() - 1]) > 6.0:
			rutas.append(pts)
	# caminantes
	for k in mini(14, rutas.size() * 3):
		var ruta: PackedVector3Array = rutas[k % rutas.size()]
		# entre los caminantes van viejos con bastón, un dirigente con su carpeta y un vagabundo
		var tipo: String = {2: "viejo", 5: "dirigente", 8: "vagabundo", 11: "viejo"}.get(k, "")
		var p := _nueva(escena, shader, tipo)
		var i := rng.randi_range(0, ruta.size() - 2)
		p["ruta"] = ruta
		p["i"] = i
		p["t"] = rng.randf()
		p["sentido"] = 1 if rng.randf() < 0.5 else -1
		p["vel"] = rng.randf_range(1.05, 1.4)
		if tipo == "viejo" or tipo == "vagabundo":
			p["vel"] = rng.randf_range(0.55, 0.75)
		elif tipo == "dirigente":
			p["vel"] = 0.8
		p["estado"] = "camina"
		p["decide"] = rng.randf_range(4.0, 20.0)
		_anim(p, "Walk_Formal" if tipo == "dirigente" else ("Walk" if rng.randf() < 0.8 else "Walk_Formal"), p["vel"] / 1.25)
		gente.append(p)
	# sentados en los bancos
	var bancos: Array = d.get("bancos", [])
	var centro := Vector2(-88.3, 32.2)
	_ox = ox
	_oz = oz
	for cant in d.get("canteros", []):
		var pol := PackedVector2Array()
		for q in cant:
			pol.append(Vector2(q[0], q[1]))
		if pol.size() >= 3:
			_canteros.append(pol)
	for b: Array in bancos:
		var bp0 := Vector2(b[0], b[1])
		var h0 := Vector2(b[2], b[3]) if b.size() >= 4 else (centro - bp0).normalized()
		for sl: float in [0.25, -0.25]:
			var la: Vector3 = Vector3(h0.y, 0, -h0.x) * sl
			_asientos.append({"pos": Vector3(bp0.x - ox, MtzDatos.alt(bp0.x, bp0.y) + 0.12, bp0.y - oz) + Vector3(h0.x, 0, h0.y) * 0.23 + la,
					"rot": atan2(h0.x, h0.y), "libre": true})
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
		_asientos[((k * 5 + 3) % bancos.size()) * 2 + (0 if k % 2 == 0 else 1)]["libre"] = false
		if rng.randf() < 0.6:
			_hablar(p, MATANCERO.duplicate())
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
			p["rot0"] = n.rotation.y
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
			p["rot0"] = n.rotation.y
			_anim(p, "Idle_Talking" if i % 2 == 0 else "Idle", rng.randf_range(0.85, 1.15))
			gente.append(p)

	_escenas(escena, shader, ox, oz)


## Conducta de cada persona cerca del jugador: los caminantes se apartan y protestan si el jugador
## se les mete delante, se saludan al cruzarse, a veces van a sentarse un rato en un banco libre y
## vuelven a su camino; los que conversan de pie se vuelven a mirar al jugador y le dicen algo.
## Devuelve true si ya movió a la persona y no hace falta el paso normal por la ruta.
func _conducta(p: Dictionary, n: Node3D, delta: float, dist: float) -> bool:
	if _jugador == null:
		_jugador = get_tree().get_first_node_in_group("jugador") as Node3D
	var est: String = p["estado"]
	var jp := _jugador.global_position if _jugador else Vector3(1e6, 0, 1e6)
	var aj := jp - n.global_position
	aj.y = 0.0
	var dj := aj.length()
	if _jugador and dj < 0.55 and dj > 0.001 and not est.begins_with("sent") and est != "descansa":
		_jugador.global_position += aj / dj * (0.55 - dj)
	p["calma"] = maxf(0.0, float(p.get("calma", 0.0)) - delta)
	match est:
		"camina":
			# el jugador delante: se aparta de lado y protesta (una vez cada rato)
			var fr := Vector3(sin(n.rotation.y), 0, cos(n.rotation.y))
			var meta_lat := 0.0
			if dj < 3.2 and fr.dot(aj / maxf(dj, 0.01)) > 0.1:
				var derecha := Vector3(fr.z, 0, -fr.x)
				meta_lat = -1.3 if derecha.dot(aj) > 0.0 else 1.3
				if float(p["calma"]) <= 0.0:
					_decir(p, PERMISO[rng.randi() % PERMISO.size()], 2.5)
					p["calma"] = 9.0
			if meta_lat == 0.0:
				# gente quieta en el camino (sentados, grupos que conversan): la rodea por el lado
				# libre, sin pasarle por dentro ni pisar el césped
				var derecha2 := Vector3(fr.z, 0, -fr.x)
				var lat0 := float(p.get("lat", 0.0))
				for qp: Vector3 in _quietos:
					var v := qp - n.position
					v.y = 0.0
					var al := v.dot(fr)
					if al < -0.3 or al > 2.2:
						continue
					var sl := v.dot(derecha2)
					if absf(sl) > 0.75:
						continue
					var cand := lat0 + (-0.85 if sl > 0.0 else 0.85)
					var punto_c := n.position + derecha2 * (cand - lat0) + fr * 0.8
					if _cruza_cesped(n.position, punto_c):
						cand = lat0 + (0.85 if sl > 0.0 else -0.85)
					meta_lat = clampf(cand, -1.6, 1.6)
					break
			p["lat"] = move_toward(float(p.get("lat", 0.0)), meta_lat, delta * (1.8 if meta_lat != 0.0 else 0.8))
			p["decide"] = float(p.get("decide", 10.0)) - delta
			if float(p["decide"]) <= 0.0:
				p["decide"] = rng.randf_range(10.0, 25.0) if not demo else rng.randf_range(3.0, 8.0)
				var tipo: String = p.get("tipo", "")
				if tipo != "dirigente" and rng.randf() < (0.35 if not demo else 0.6):
					var mejor := -1
					var md := 10.0
					for i in _asientos.size():
						if _asientos[i]["libre"]:
							var dd := (_asientos[i]["pos"] as Vector3).distance_to(n.position)
							if dd < md and not _cruza_cesped(n.position, _asientos[i]["pos"]):
								md = dd
								mejor = i
					if mejor >= 0:
						_asientos[mejor]["libre"] = false
						p["asiento"] = mejor
						p["estado"] = "va_banco"
			# saludo al cruzarse con otro caminante
			if float(p["calma"]) <= 0.0:
				for o in gente:
					if o == p or o["estado"] != "camina" or float(o.get("calma", 0.0)) > 0.0:
						continue
					var on: Node3D = o["nodo"]
					if on.position.distance_to(n.position) < (1.6 if not demo else 2.4):
						p["calma"] = 30.0
						o["calma"] = 30.0
						if rng.randf() < (0.45 if not demo else 0.9):
							for par in [[p, o], [o, p]]:
								var a: Dictionary = par[0]
								a["estado"] = "saluda"
								a["otro"] = par[1]
								a["reloj"] = rng.randf_range(4.0, 6.0)
								a["lat"] = 0.0
								_anim(a, "Idle_Talking", rng.randf_range(0.9, 1.2))
							_decir(p, SALUDOS[rng.randi() % SALUDOS.size()], 2.6)
							o["dice_t"] = 0.0
							o["dice_luego"] = SALUDOS[rng.randi() % SALUDOS.size()]
						break
			return false
		"saluda":
			var otro: Dictionary = p["otro"]
			var ao: Vector3 = (otro["nodo"] as Node3D).position - n.position
			n.rotation.y = lerp_angle(n.rotation.y, atan2(ao.x, ao.z), minf(1.0, delta * 5.0))
			p["reloj"] = float(p["reloj"]) - delta
			if p.has("dice_luego") and float(p["reloj"]) < 3.0:
				_decir(p, p["dice_luego"], 2.4)
				p.erase("dice_luego")
			if float(p["reloj"]) <= 0.0:
				p["estado"] = "camina"
				_anim(p, "Walk", float(p["vel"]) / 1.25)
			return true
		"va_banco", "vuelve":
			var meta: Vector3 = (_asientos[p["asiento"]]["pos"] as Vector3) if est == "va_banco" else (p["ruta"] as PackedVector3Array)[p["i"]]
			var hacia := meta - n.position
			hacia.y = 0.0
			if hacia.length() < 0.12:
				if est == "va_banco":
					n.position = meta
					n.rotation.y = _asientos[p["asiento"]]["rot"]
					p["estado"] = "descansa"
					p["reloj"] = rng.randf_range(20.0, 60.0)
					_anim(p, "Sitting_Idle" if rng.randf() < 0.6 else "Sitting_Talking", rng.randf_range(0.8, 1.1))
				else:
					p["estado"] = "camina"
					p["t"] = 0.0
					_anim(p, "Walk", float(p["vel"]) / 1.25)
			else:
				if not (p["anim"] as AnimationPlayer).current_animation.begins_with("Walk"):
					_anim(p, "Walk", float(p["vel"]) / 1.25)
				var paso := hacia.normalized() * float(p["vel"]) * delta
				# también se apartan del jugador cuando van derecho a un banco o de vuelta
				var fr2 := hacia.normalized()
				if dj < 3.0 and fr2.dot(aj / maxf(dj, 0.01)) > 0.1:
					var der2 := Vector3(fr2.z, 0, -fr2.x)
					paso += der2 * (-1.0 if der2.dot(aj) > 0.0 else 1.0) * delta * 1.4
					if float(p["calma"]) <= 0.0:
						_decir(p, PERMISO[rng.randi() % PERMISO.size()], 2.5)
						p["calma"] = 9.0
				n.position += paso if paso.length() < hacia.length() else hacia
				n.position.y = meta.y
				n.rotation.y = lerp_angle(n.rotation.y, atan2(hacia.x, hacia.z), minf(1.0, delta * 6.0))
			_sombra(p)
			return true
		"descansa":
			p["reloj"] = float(p["reloj"]) - delta
			if float(p["reloj"]) <= 0.0:
				_asientos[p["asiento"]]["libre"] = true
				p["estado"] = "vuelve"
			elif dj < 2.5 and float(p["calma"]) <= 0.0:
				_decir(p, (MATANCERO if p.get("tipo", "") == "viejo" else AL_JUGADOR).pick_random(), 3.5)
				p["calma"] = 14.0
			return true
		"habla":
			# se vuelve hacia el jugador cuando se acerca, y luego vuelve a su conversación
			if not p.has("rot0"):
				p["rot0"] = n.rotation.y
			var r0: float = p["rot0"]
			var meta_r := atan2(aj.x, aj.z) if dj < 3.2 else r0
			n.rotation.y = lerp_angle(n.rotation.y, meta_r, minf(1.0, delta * 3.0))
			if dj < 3.2 and float(p["calma"]) <= 0.0:
				_decir(p, AL_JUGADOR[rng.randi() % AL_JUGADOR.size()], 3.2)
				p["calma"] = 16.0
			return true
	return false


# --- ayudas para el video de prueba (principal._video): eligen y empujan a alguien a una conducta
func video_caminante(cerca: Vector3, excluir: Array) -> Dictionary:
	var mejor := {}
	var md := 1e9
	for p in gente:
		if p["estado"] != "camina" or excluir.has(p) or p.get("tipo", "") == "dirigente":
			continue
		var d := (p["nodo"] as Node3D).global_position.distance_to(cerca)
		if d < md:
			md = d
			mejor = p
	return mejor


## Punto delante del caminante, sobre su ruta, y la dirección en que camina.
func video_delante(p: Dictionary, metros: float) -> Array:
	var ruta: PackedVector3Array = p["ruta"]
	var i: int = p["i"]
	var sen: int = p["sentido"]
	var n: Node3D = p["nodo"]
	var pos := n.global_position
	var resto := metros
	var k := i + (1 if sen > 0 else 0)
	var dir := Vector3.FORWARD
	while resto > 0.0 and k >= 0 and k < ruta.size():
		var q := to_global(ruta[k])
		var tramo := q - pos
		tramo.y = 0.0
		if tramo.length() > 0.01:
			dir = tramo.normalized()
		if tramo.length() >= resto:
			pos += dir * resto
			resto = 0.0
		else:
			pos = q
			resto -= tramo.length()
			k += sen
	return [pos, dir]


func video_banco_frente(p: Dictionary) -> Vector3:
	var rot_a: float = _asientos[p["asiento"]]["rot"]
	return Vector3(sin(rot_a), 0, cos(rot_a))


func video_banco(p: Dictionary, cerca := Vector3.INF) -> Vector3:
	var n: Node3D = p["nodo"]
	var ref := n.position if cerca == Vector3.INF else to_local(cerca)
	var mejor := -1
	var md := 1e9
	for i in _asientos.size():
		if _asientos[i]["libre"]:
			var d := (_asientos[i]["pos"] as Vector3).distance_to(ref)
			# solo bancos que dan la cara a quien llega: si no, se queda trabado detrás del respaldo
			var rot_a: float = _asientos[i]["rot"]
			var fwd := Vector3(sin(rot_a), 0, cos(rot_a))
			var hacia_p := (n.position - (_asientos[i]["pos"] as Vector3))
			hacia_p.y = 0.0
			var ocupado := false   # alguien parado delante del banco (un grupo que conversa) lo tapa
			for o in gente:
				if o != p and o.get("estado", "") in ["habla", "bronca", "baila"] and (o["nodo"] as Node3D).position.distance_to(_asientos[i]["pos"]) < 2.0:
					ocupado = true
					break
			if d < md and not ocupado and fwd.dot(hacia_p.normalized()) > 0.35 and not _cruza_cesped(n.position, _asientos[i]["pos"]):
				md = d
				mejor = i
	if mejor < 0:
		return n.global_position
	_asientos[mejor]["libre"] = false
	p["asiento"] = mejor
	p["estado"] = "va_banco"
	p["calma"] = 0.0
	return to_global(_asientos[mejor]["pos"])


static var _voz_libre := 0.0
static var _reloj := 0.0   # tiempo de juego (no del reloj de la máquina): igual en el video a fotogramas fijos
static var _ultima_frase := ""
## Globos de diálogo en pantalla: caja blanca con borde de tinta y letra grande, encima de la
## cabeza de quien habla. Se leen en el teléfono (las etiquetas 3D quedaban diminutas).
var _capa_globos: CanvasLayer
var _globos: Array = []
func _globos_2d() -> void:
	var cam := get_viewport().get_camera_3d()
	if cam == null:
		return
	if _capa_globos == null:
		_capa_globos = CanvasLayer.new()
		_capa_globos.name = "Globos"
		_capa_globos.layer = 5
		add_child(_capa_globos)
	var usados := 0
	var alto_pant := get_viewport().get_visible_rect().size.y
	for p in gente:
		if not p.has("globo"):
			continue
		var gl: Label3D = p["globo"]
		if not gl.visible or gl.text == "":
			continue
		var punto := gl.global_position + Vector3(0, 0.25, 0)
		if cam.is_position_behind(punto):
			continue
		if usados >= _globos.size():
			var caja := PanelContainer.new()
			var est := StyleBoxFlat.new()
			est.bg_color = Color(1, 1, 0.97, 0.95)
			est.border_color = Color(0.08, 0.06, 0.08)
			est.set_border_width_all(3)
			est.set_corner_radius_all(16)
			est.content_margin_left = 14
			est.content_margin_right = 14
			est.content_margin_top = 6
			est.content_margin_bottom = 8
			caja.add_theme_stylebox_override("panel", est)
			var et := Label.new()
			et.add_theme_color_override("font_color", Color(0.08, 0.06, 0.08))
			et.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			et.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			caja.add_child(et)
			_capa_globos.add_child(caja)
			_globos.append(caja)
		var c: PanelContainer = _globos[usados]
		var etq: Label = c.get_child(0)
		var tam := int(clampf(alto_pant * 0.034, 18.0, 44.0))   # unos 25 px en 720: grande en el teléfono
		etq.add_theme_font_size_override("font_size", tam)
		etq.text = gl.text
		# ancho del texto en una línea; si pasa de un tope, se parte en dos o tres líneas
		var fuente := etq.get_theme_font("font")
		var w_txt := fuente.get_string_size(gl.text, HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x
		var tope := alto_pant * 0.62
		etq.custom_minimum_size = Vector2(minf(w_txt + 4.0, tope), 0)
		c.size = Vector2.ZERO
		c.reset_size()
		# el alto con el texto ya partido en líneas: si no, en el primer cuadro sale corto y el
		# globo de dos líneas se iba por arriba de la pantalla
		var lineas := maxi(1, ceili((w_txt + 4.0) / maxf(tope, 1.0)))
		var alto_c := maxf(c.size.y, lineas * tam * 1.35 + 20.0)
		c.size = Vector2(c.size.x, alto_c)
		var sp := cam.unproject_position(punto)
		var ancho_pant := get_viewport().get_visible_rect().size.x
		var pos := sp - Vector2(c.size.x * 0.5, alto_c + 6.0)
		pos.x = clampf(pos.x, 8.0, maxf(8.0, ancho_pant - c.size.x - 8.0))
		pos.y = clampf(pos.y, 8.0, maxf(8.0, alto_pant - alto_c - 8.0))
		c.position = pos
		c.visible = true
		usados += 1
	for k in range(usados, _globos.size()):
		(_globos[k] as Control).visible = false


func _decir(p: Dictionary, texto: String, tiempo: float) -> void:
	var ahora := _reloj
	if ahora < _voz_libre or texto == _ultima_frase:
		return   # ya está hablando alguien: no se pisan los globos
	_voz_libre = ahora + tiempo + 0.4
	_ultima_frase = texto
	p["dice"] = texto
	p["dice_t"] = tiempo
	# mientras habla calla su frase de siempre
	p["fase"] = float(p.get("fase", 0.0)) + 0.0


func _globo(p: Dictionary) -> Label3D:
	if not p.has("globo"):
		_hablar(p, [])
	return p["globo"]


## Globo de diálogo sobre la cabeza: aparece cuando el jugador está cerca y va cambiando de frase.
func _hablar(p: Dictionary, frases: Array) -> void:
	var l := Label3D.new()
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.font_size = 30
	l.pixel_size = 0.0012
	l.fixed_size = true    # mismo tamaño en pantalla de cerca y de lejos: no tapa la vista
	l.outline_size = 10
	l.outline_modulate = Color(0.05, 0.04, 0.05)
	l.modulate = Color(1, 1, 1)
	l.position = Vector3(0, 2.15, 0)
	l.visible = false
	# la etiqueta 3D solo guarda el estado; se ve como globo 2D con fondo (_globos_2d)
	l.modulate = Color(1, 1, 1, 0)
	l.outline_modulate = Color(0, 0, 0, 0)
	l.no_depth_test = false
	(p["nodo"] as Node3D).add_child(l)
	p["globo"] = l
	p["frases"] = frases
	p["fase"] = rng.randf() * 10.0


func _poner_en(p: Dictionary, q: Vector2, mira: Vector2, ox: float, oz: float) -> void:
	var n: Node3D = p["nodo"]
	n.position = Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.12, q.y - oz)
	var d := (mira - q).normalized()
	n.rotation.y = atan2(d.x, d.y)


var _escena_raiz: Node3D
var _escena: PackedScene
var _shader: Shader
var _cafe_listo := false
var _biscuit_listo := false
var _artistas := 0


## El show del Biscuit: tres artistas transformistas bailando en el escenario como estrellas
## del cabaret, y el público en las mesitas. Ningún niño dentro del local.
func _llenar_biscuit() -> void:
	_biscuit_listo = true
	var ka := 0
	var poses := ["Dance", "Spell_Simple_Idle", "Dance"]
	for e: Array in MtzParque.biscuit_escena:
		var p := _nueva(_escena, _shader, "artista")
		var n: Node3D = p["nodo"]
		n.global_position = e[0]
		var m: Vector3 = e[1]
		n.rotation.y = atan2(m.x, m.z) + [0.35, 0.0, -0.35][ka % 3]
		p["estado"] = "baila"
		_anim(p, poses[ka % 3], [1.0, 0.8, 1.12][ka % 3])
		gente.append(p)
		var sk := n.find_child("*", true, false) as Skeleton3D
		for c in n.find_children("*", "Skeleton3D", true, false):
			sk = c
		if sk:
			# saya larga de lentejuelas hasta el suelo, abierta abajo
			var tela: Color = [Color(0.95, 0.15, 0.55), Color(0.55, 0.2, 0.9), Color(0.1, 0.75, 0.85)][ka % 3]
			var falda := MtzCapa.new()
			MtzModelos._tubo(falda, Vector3(0, 0.08, 0.0), Vector3(0, -0.88, 0.02), 0.165, 0.4 + 0.06 * ka, 20, tela, tela.darkened(0.25))
			for k in 20:
				var ang := TAU * k / 20.0
				var lr := 0.4 + 0.06 * ka
				_bola(falda, Vector3(cos(ang) * lr * 0.95, -0.86, 0.02 + sin(ang) * lr * 0.95), Vector3(0.03, 0.012, 0.03), Color(1.0, 0.92, 0.6), 1.0, 6)
			_pegar(sk, "DEF-hips", falda)
			if ka == 1:
				# la del centro canta: micrófono plateado en la mano
				var mic := MtzCapa.new()
				MtzModelos._tubo(mic, Vector3(0, 0.05, 0.0), Vector3(0, 0.2, 0.0), 0.012, 0.016, 8, Color(0.1, 0.1, 0.1), Color(0.2, 0.2, 0.2))
				_bola(mic, Vector3(0, 0.22, 0.0), Vector3(0.03, 0.035, 0.03), Color(0.8, 0.82, 0.86), 1.0, 10)
				_pegar(sk, "DEF-hand.R", mic)
		ka += 1
	_luces_cabaret()
	for s: Array in MtzParque.biscuit_publico:
		if rng.randf() > 0.7:
			continue
		var p := _nueva(_escena, _shader, "adulto")
		var n: Node3D = p["nodo"]
		n.global_position = s[0]
		var m: Vector3 = s[1]
		n.rotation.y = atan2(m.x, m.z)
		p["estado"] = "sentado"
		_anim(p, "Sitting_Talking" if rng.randf() < 0.4 else "Sitting_Idle", rng.randf_range(0.8, 1.1))
		gente.append(p)


## Conos de luz de los focos sobre cada artista (aditivos, sin escribir profundidad), la bola de
## espejos que gira y destella, y motas de luz que barren las paredes.
var _bola_espejos: Node3D
var _motas: Node3D
func _luces_cabaret() -> void:
	var esc: Array = MtzParque.biscuit_escena
	if esc.is_empty():
		return
	# música del show: se oye fuerte dentro y apenas desde la puerta
	var cen_m: Vector3 = esc[0][0]
	var mus := MtzSonido.fuente(self, "cabaret_biscuit", -3.0, 16.0)
	if mus:
		mus.global_position = cen_m + Vector3(0, 2.0, 0)
	var cono_mat := ShaderMaterial.new()
	var sh := Shader.new()
	sh.code = """shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;
uniform vec4 tinte : source_color = vec4(1.0);
varying float h;
void vertex() { h = UV.y; }
void fragment() {
	float borde = pow(1.0 - abs(dot(NORMAL, VIEW)), 1.5);
	ALBEDO = tinte.rgb;
	ALPHA = (0.5 - 0.32 * borde) * mix(0.35, 1.0, h) * tinte.a;
}"""
	cono_mat.shader = sh
	var cols := [Color(1.0, 0.45, 0.85, 0.7), Color(1.0, 0.95, 0.65, 0.8), Color(0.45, 0.85, 1.0, 0.7)]
	var centro := Vector3.ZERO
	for e: Array in esc:
		centro += e[0]
	centro /= esc.size()
	var hacia: Vector3 = esc[0][1]
	for i in esc.size():
		var pie: Vector3 = esc[i][0] + Vector3(0, -0.55, 0)
		var foco := pie + hacia * 3.6 + Vector3(0, 3.7, 0)
		var largo := foco.distance_to(pie)
		var cm := CylinderMesh.new()
		cm.top_radius = 0.06
		cm.bottom_radius = 0.75
		cm.height = largo
		cm.radial_segments = 20
		cm.rings = 1
		cm.cap_top = false
		cm.cap_bottom = false
		var mi := MeshInstance3D.new()
		mi.mesh = cm
		var mat := cono_mat.duplicate() as ShaderMaterial
		mat.set_shader_parameter("tinte", cols[i % 3])
		mi.material_override = mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)
		var eje := (foco - pie).normalized()
		var ex := eje.cross(Vector3.FORWARD)
		if ex.length() < 0.1:
			ex = eje.cross(Vector3.RIGHT)
		ex = ex.normalized()
		mi.global_transform = Transform3D(Basis(ex, eje, ex.cross(eje).normalized()), (foco + pie) * 0.5)
		mi.visibility_range_end = 30.0
	# bola de espejos facetada que gira y destella
	var bp := centro + hacia * 2.8 + Vector3(0, 2.75, 0)
	# luz cálida de la sala que le da volumen al público (una sola, de alcance corto)
	var luz := OmniLight3D.new()
	luz.light_color = Color(1.0, 0.62, 0.75)
	luz.light_energy = 1.6
	luz.omni_range = 7.5
	luz.shadow_enabled = false
	add_child(luz)
	luz.global_position = centro + hacia * 2.2 + Vector3(0, 1.6, 0)
	luz.visible = true
	_bola_espejos = Node3D.new()
	add_child(_bola_espejos)
	_bola_espejos.global_position = bp
	var sm := SphereMesh.new()
	sm.radius = 0.26
	sm.height = 0.52
	sm.radial_segments = 14
	sm.rings = 8
	var bm := ShaderMaterial.new()
	var sb := Shader.new()
	sb.code = """shader_type spatial;
render_mode unshaded;
varying vec3 lp;
void vertex() { lp = VERTEX; }
void fragment() {
	vec3 n = normalize(cross(dFdx(lp), dFdy(lp)));
	vec2 celda = floor(vec2(atan(lp.z, lp.x) * 7.0, lp.y * 24.0));
	float r = fract(sin(dot(celda, vec2(12.9898, 78.233))) * 43758.5453);
	float destello = step(0.93, fract(r + TIME * 0.6));
	vec3 c = mix(vec3(0.45, 0.47, 0.55), vec3(0.85, 0.88, 0.95), r);
	ALBEDO = mix(c, vec3(1.6, 1.5, 1.3), destello);
}"""
	bm.shader = sb
	var bmi := MeshInstance3D.new()
	bmi.mesh = sm
	bmi.material_override = bm
	_bola_espejos.add_child(bmi)
	# motas de luz: puntitos aditivos alrededor que giran con la bola
	_motas = Node3D.new()
	add_child(_motas)
	_motas.global_position = bp
	var qm := QuadMesh.new()
	qm.size = Vector2(0.09, 0.09)
	var mm := StandardMaterial3D.new()
	mm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mm.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	mm.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	mm.vertex_color_use_as_albedo = true
	mm.albedo_color = Color(1.0, 1.0, 1.0, 0.9)
	# mota redonda y suave, no un cuadrado
	var gt := GradientTexture2D.new()
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.5)
	gt.fill_to = Vector2(1.0, 0.5)
	var gg := Gradient.new()
	gg.set_color(0, Color(1, 1, 1, 1))
	gg.add_point(0.35, Color(1, 1, 1, 0.6))
	gg.set_color(gg.get_point_count() - 1, Color(1, 1, 1, 0))
	gt.gradient = gg
	mm.albedo_texture = gt
	qm.material = mm
	var mmesh := MultiMesh.new()
	mmesh.transform_format = MultiMesh.TRANSFORM_3D
	mmesh.use_colors = true
	mmesh.mesh = qm
	mmesh.instance_count = 60
	for k in 60:
		var u := rng.randf_range(-1.0, 1.0)
		var a := rng.randf() * TAU
		var dd := Vector3(sqrt(1.0 - u * u) * cos(a), u * 0.5 - 0.3, sqrt(1.0 - u * u) * sin(a))
		mmesh.set_instance_transform(k, Transform3D(Basis(), dd * rng.randf_range(2.2, 3.4)))
		mmesh.set_instance_color(k, [Color(1, 1, 1), Color(1.0, 0.6, 0.9), Color(0.6, 0.9, 1.0), Color(1.0, 0.9, 0.5)][k % 4])
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mmesh
	mmi.visibility_range_end = 25.0
	_motas.add_child(mmi)


## Gente tomando café dentro del Velasco: se sienta cuando la fachada ya dejó marcadas las sillas.
func _llenar_cafe() -> void:
	_cafe_listo = true
	var sitios: Array = MtzParque.cafe_sitios
	for k in sitios.size():
		if rng.randf() > 0.6:
			continue
		var tipo := "viejo" if rng.randf() < 0.35 else ""
		var p := _nueva(_escena, _shader, tipo)
		var n: Node3D = p["nodo"]
		var pos: Vector3 = sitios[k][0]
		var mira: Vector3 = sitios[k][1]
		n.global_position = pos
		n.rotation.y = atan2(mira.x, mira.z)
		p["estado"] = "sentado"
		_anim(p, "Sitting_Talking" if rng.randf() < 0.5 else "Sitting_Idle", rng.randf_range(0.8, 1.1))
		gente.append(p)
		_sombra(p)
var _bronca: Array = []
var _ruedas: Array = []      # niños corriendo en círculo


## Escenas de barrio: dominó de los viejos, la charla del dirigente que nadie oye, la rueda de
## reparto con su bocina, una bronca con su público y niños jugando a la pelota.
func _escenas(escena: PackedScene, shader: Shader, ox: float, oz: float) -> void:
	var mat := MtzMat.comic(null, 1.0, Color(1, 1, 1))
	var cap := MtzCapa.new()
	# --- dominó: mesa de madera, cuatro taburetes y las fichas en cruz
	var mesa := Vector2(-104.0, 62.0)
	var y0 := MtzDatos.alt(mesa.x, mesa.y) + 0.12
	var o := Vector3(mesa.x - ox, y0, mesa.y - oz)
	MtzSonido.fuente(self, "domino", -6.0, 12.0, o + Vector3(0, 0.8, 0))
	var madera := Color(0.5, 0.32, 0.18)
	MtzModelos._caja(cap, o + Vector3(0, 0.74, 0), Vector3(0.82, 0.04, 0.82), madera)
	for sx: float in [-0.36, 0.36]:
		for sz: float in [-0.36, 0.36]:
			MtzModelos._caja(cap, o + Vector3(sx, 0.36, sz), Vector3(0.05, 0.72, 0.05), madera.darkened(0.2))
	# el tren de fichas sobre la mesa: una cruz con sus doblados atravesados y los puntos negros
	var fichas: Array = []
	for i in range(-4, 5):
		fichas.append([i * 0.052, 0.0, i == 0])
	for i in [-3, -2, -1, 1, 2]:
		fichas.append([0.0, i * 0.052 + (0.013 if i > 0 else -0.013), false, true])
	for f: Array in fichas:
		var vert: bool = f.size() > 3
		var doble: bool = f[2]
		var tam := Vector3(0.025, 0.011, 0.05) if (vert != doble) else Vector3(0.05, 0.011, 0.025)
		var fc := o + Vector3(f[0], 0.766, f[1])
		MtzModelos._caja(cap, fc, tam, Color(0.96, 0.95, 0.9))
		var raya := Vector3(0.002, 0.002, tam.z * 0.9) if tam.x > tam.z else Vector3(tam.x * 0.9, 0.002, 0.002)
		MtzModelos._caja(cap, fc + Vector3(0, 0.0065, 0), raya, Color(0.1, 0.1, 0.1))
		for pp in 4:
			var u := (float(pp % 2) - 0.5) * 0.5
			var v := (float(pp / 2) - 0.5) * 0.5
			var off := Vector3(u * tam.x * 0.45 + (tam.x * 0.25 if tam.x > tam.z else 0.0), 0.0066, v * tam.z * 0.45 + (tam.z * 0.25 if tam.z > tam.x else 0.0))
			MtzModelos._caja(cap, fc + off, Vector3(0.005, 0.002, 0.005), Color(0.08, 0.08, 0.1))
	for k in 4:
		var ang := TAU * k / 4.0
		var dir := Vector2(cos(ang), sin(ang))
		# la pose sentada pone la cadera 0.33 m detrás de los pies: los pies van bajo la mesa
		var pies := mesa + dir * 0.42
		var cadera := mesa + dir * 0.75
		var t := Vector3(cadera.x - ox, y0, cadera.y - oz)
		MtzModelos._caja(cap, t + Vector3(0, 0.25, 0), Vector3(0.32, 0.04, 0.32), madera.lightened(0.1))
		for lx: float in [-0.13, 0.13]:
			for lz: float in [-0.13, 0.13]:
				MtzModelos._caja(cap, t + Vector3(lx, 0.12, lz), Vector3(0.035, 0.24, 0.035), madera.darkened(0.25))
		# fichas en la mano: paradas de canto delante de cada jugador, de espaldas a los otros
		var mano := mesa + dir * 0.3
		var lado_m := Vector2(-dir.y, dir.x)
		for fi in 6:
			var fq := mano + lado_m * (float(fi) - 2.5) * 0.034
			var de_frente := absf(dir.x) < 0.5
			MtzModelos._caja(cap, Vector3(fq.x - ox, y0 + 0.785, fq.y - oz), Vector3(0.024 if de_frente else 0.011, 0.048, 0.011 if de_frente else 0.024), Color(0.96, 0.95, 0.9))
		# dos viejos de guayabera y sombrero, y dos más jóvenes del barrio
		var p := _nueva(escena, shader, "viejo" if k % 2 == 0 else "")
		_poner_en(p, pies, mesa, ox, oz)
		(p["nodo"] as Node3D).position.y -= 0.27   # el taburete es más bajo que un banco
		p["estado"] = "sentado"
		_anim(p, "Sitting_Talking" if k % 2 == 0 else "Sitting_Idle", rng.randf_range(0.8, 1.1))
		gente.append(p)
		if k == 0:
			_hablar(p, ["¡Capicúa!", "¡Me pegué!", "Ahí va el doble seis", "¡Agua, que no hay fichas!"])
	# --- el dirigente da su charla frente a la sede; dos lo oyen sin ganas y uno mira el celular
	var charla := Vector2(-124.5, 60.2)
	var d1 := _nueva(escena, shader, "dirigente")
	_poner_en(d1, charla, charla + Vector2(1, 0.3), ox, oz)
	d1["estado"] = "habla"
	_anim(d1, "Idle_Talking", 1.25)
	_hablar(d1, ["Compañeros, hay que ahorrar...", "¡Este año sí cumplimos el plan!", "La culpa no es nuestra, es del bloqueo", "Vamos a resistir... ustedes"])
	gente.append(d1)
	for k in 3:
		var q := charla + Vector2(1.5, -0.9 + k * 0.9)
		var p := _nueva(escena, shader, "viejo" if k == 1 else "")
		_poner_en(p, q, charla + Vector2(0, rng.randf_range(-2.0, 2.0)) if k != 2 else q + Vector2(0, 1), ox, oz)
		p["estado"] = "habla"
		_anim(p, "Idle", rng.randf_range(0.7, 0.9))
		gente.append(p)
	# --- rueda de reparto alrededor de la bocina
	var rueda := Vector2(-68.0, 63.6)
	var yb := MtzDatos.alt(rueda.x, rueda.y) + 0.12
	var bo := Vector3(rueda.x - ox, yb, rueda.y - oz)
	MtzSonido.fuente(self, "bocina_reparto", -2.0, 32.0, bo + Vector3(0, 0.6, 0))
	# bocina de fiesta: caja alta con dos bajos, rejilla, aros de luz de colores, asa y el celular encima
	var negro := Color(0.07, 0.07, 0.08)
	MtzModelos._caja(cap, bo + Vector3(0, 0.4, 0), Vector3(0.44, 0.8, 0.38), negro)
	var luces := [Color(0.2, 1.0, 0.95), Color(1.0, 0.25, 0.75)]
	# suena para los dos lados de la rueda: cara delante y detrás, cada una con sus bajos y sus luces
	for zs: float in [1.0, -1.0]:
		var cara_b := bo + Vector3(0, 0, 0.2 * zs)
		var fz := Vector3(0, 0, zs)
		MtzModelos._caja(cap, bo + Vector3(0, 0.4, 0.19 * zs), Vector3(0.4, 0.76, 0.01), Color(0.13, 0.13, 0.14))
		for k2 in 18:   # rejilla: rayas finas de metal
			MtzModelos._caja(cap, cara_b + Vector3(0, 0.05 + k2 * 0.04, 0) + fz * 0.002, Vector3(0.38, 0.006, 0.004), Color(0.2, 0.2, 0.22))
		for j in 2:
			var yy: float = [0.24, 0.56][j]
			MtzModelos._tubo(cap, cara_b + Vector3(0, yy, 0) + fz * 0.004, cara_b + Vector3(0, yy, 0) + fz * 0.014, 0.155, 0.155, 24, luces[j], luces[j])
			MtzModelos._tubo(cap, cara_b + Vector3(0, yy, 0) + fz * 0.014, cara_b + Vector3(0, yy, 0) + fz * 0.03, 0.135, 0.09, 20, Color(0.16, 0.16, 0.17), negro)
			MtzModelos._tubo(cap, cara_b + Vector3(0, yy, 0) + fz * 0.03, cara_b + Vector3(0, yy, 0) + fz * 0.036, 0.035, 0.02, 10, Color(0.3, 0.3, 0.32), Color(0.3, 0.3, 0.32))
		MtzModelos._caja(cap, cara_b + Vector3(0, 0.74, 0) + fz * 0.008, Vector3(0.12, 0.03, 0.006), Color(0.95, 0.95, 0.95))   # la marca
	MtzModelos._tubo(cap, bo + Vector3(-0.14, 0.85, 0), bo + Vector3(0.14, 0.85, 0), 0.016, 0.016, 6, negro, negro)
	for sx2: float in [-0.14, 0.14]:
		MtzModelos._tubo(cap, bo + Vector3(sx2, 0.8, 0), bo + Vector3(sx2, 0.85, 0), 0.016, 0.016, 6, negro, negro)
	MtzModelos._caja(cap, bo + Vector3(0.08, 0.805, 0.05), Vector3(0.075, 0.008, 0.15), Color(0.1, 0.1, 0.12))   # el celular
	MtzModelos._caja(cap, bo + Vector3(0.08, 0.81, 0.05), Vector3(0.065, 0.002, 0.13), Color(0.3, 0.6, 0.95))
	for k in 6:
		var ang := TAU * k / 6.0 + 0.3
		var q := rueda + Vector2(cos(ang), sin(ang)) * rng.randf_range(1.2, 1.6)
		var p := _nueva(escena, shader, "repartero")
		_poner_en(p, q, rueda, ox, oz)
		p["estado"] = "baila"
		_anim(p, "Dance" if k % 3 != 2 else "Idle_Talking", rng.randf_range(0.9, 1.15))
		gente.append(p)
		if k == 0:
			_hablar(p, ["¡Dale, que se formó!", "¡Súbele a la bocina!", "¡Eso está durísimo!"])
	# --- bronca: dos discuten cara a cara, uno los separa y la gente hace rueda para mirar
	var br := Vector2(-114.0, 31.9)   # en medio del paseo entre los dos canteros, no sobre el césped
	var a := _nueva(escena, shader, "")
	var b := _nueva(escena, shader, "repartero")
	_poner_en(a, br + Vector2(-0.5, 0), br + Vector2(1, 0), ox, oz)
	_poner_en(b, br + Vector2(0.5, 0), br - Vector2(1, 0), ox, oz)
	for p: Dictionary in [a, b]:
		p["estado"] = "bronca"
		_anim(p, "Idle_Talking", 1.7)
		gente.append(p)
	var sep := _nueva(escena, shader, "")
	_poner_en(sep, br + Vector2(0, 0.55), br + Vector2(-1, 0.55), ox, oz)
	sep["estado"] = "habla"
	_anim(sep, "Push", 0.8)
	gente.append(sep)
	_bronca = [a, b, sep]
	_hablar(a, ["¡Tú me debes dinero, asere!", "¡Habla bajito, compadre!", "¿Qué tú dices?"])
	_hablar(b, ["¡Te lo pago el lunes!", "¡No me empujes, mi hermano!", "¡Suéltame!"])
	_hablar(sep, ["Ya, ya, caballeros...", "¡Tranquilos, que viene la policía!"])
	for k in 5:
		var ang := PI * 0.15 + k * PI * 0.32
		var q := br + Vector2(cos(ang), sin(ang)) * 2.2
		var p := _nueva(escena, shader, "nino" if k == 2 else "")
		_poner_en(p, q, br, ox, oz)
		p["estado"] = "habla"
		_anim(p, "Idle", rng.randf_range(0.8, 1.2))
		gente.append(p)
	# --- niños corriendo detrás de una pelota cerca de la fuente de Leda
	var juego := Vector2(-78.0, 4.8)
	var pelota := MeshInstance3D.new()
	var pc := MtzCapa.new()
	MtzVida.bola(pc, Vector3(0, 0.11, 0), Vector3(0.11, 0.11, 0.11), Color(0.95, 0.95, 0.95), 6, 10)
	MtzVida.bola(pc, Vector3(0, 0.11, 0), Vector3(0.112, 0.03, 0.112), Color(0.1, 0.3, 0.8), 3, 10)
	var pa := ArrayMesh.new()
	pa.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, pc.arrays())
	pelota.mesh = pa
	pelota.material_override = mat
	add_child(pelota)
	for k in 3:
		var p := _nueva(escena, shader, "nino")
		p["estado"] = "juega"
		p["centro"] = Vector3(juego.x - ox, MtzDatos.alt(juego.x, juego.y) + 0.12, juego.y - oz)
		p["ang"] = TAU * k / 3.0
		(p["nodo"] as Node3D).position = p["centro"]
		_anim(p, "Jog_Fwd", 1.0)
		gente.append(p)
		_ruedas.append(p)
	_ruedas.append({"pelota": pelota})
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	# rincón de prueba: dos sentados en el banco frente a Milanés y un niño de pie
	var rb := Vector2(-76.49, 59.85)
	var rh := Vector2(-0.032, 0.999)
	for k in 2:
		var p := _nueva(escena, shader, "viejo" if k == 0 else "adulto")
		var n: Node3D = p["nodo"]
		var lado := Vector3(rh.y, 0, -rh.x) * (0.32 if k == 0 else -0.32)
		n.position = Vector3(rb.x - ox, MtzDatos.alt(rb.x, rb.y) + 0.12, rb.y - oz) + Vector3(rh.x, 0, rh.y) * 0.23 + lado
		n.rotation.y = atan2(rh.x, rh.y)
		p["estado"] = "sentado"
		_anim(p, "Sitting_Talking" if k == 0 else "Sitting_Idle", 1.0)
		gente.append(p)
	var nr := _nueva(escena, shader, "nino")
	_poner_en(nr, Vector2(-74.6, 62.4), Vector2(-76.0, 60.5), ox, oz)
	nr["estado"] = "habla"
	_anim(nr, "Idle", 1.0)
	gente.append(nr)
	# la cola de la guagua en Santa Teresa: la guagua no llega nunca
	var parada := Vector2(-135.0, 44.0)
	for k in 6:
		var q := parada + Vector2(0.15 * sin(k * 1.7), -k * 0.85)
		var p := _nueva(escena, shader, "viejo" if k == 3 else "")
		_poner_en(p, q, q + Vector2(0.3, 1.0), ox, oz)
		p["estado"] = "habla"
		_anim(p, "Idle", rng.randf_range(0.7, 1.0))
		gente.append(p)
		if k == 5:
			_hablar(p, ["¿Quién es el último?", "¿Usted va detrás de quién?"])
		elif k == 1:
			_hablar(p, ["Esa guagua no viene...", "Llevo dos horas aquí", "Mejor cojo un triciclo"])
	# el manisero da vueltas al parque con sus cucuruchos
	var ruta: PackedVector3Array = PackedVector3Array()
	for q: Vector2 in [Vector2(-126, 60.6), Vector2(-89, 61.6), Vector2(-54.6, 62.5), Vector2(-53.8, 33.9), Vector2(-53.1, 6.1), Vector2(-87.8, 5.2), Vector2(-124.5, 4.2), Vector2(-125.2, 31.5), Vector2(-126, 60.6)]:
		ruta.append(Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.12, q.y - oz))
	var mani := _nueva(escena, shader, "viejo")
	mani["ruta"] = ruta
	mani["i"] = 0
	mani["t"] = 0.0
	mani["sentido"] = 1
	mani["vel"] = 0.7
	mani["estado"] = "camina"
	(mani["nodo"] as Node3D).position = ruta[0]
	_anim(mani, "Walk", 0.6)
	gente.append(mani)
	_hablar(mani, ["¡Maní! ¡Manisero se va!", "¡Cucurucho de maní, caliente!", "¡Maní tostado, a diez pesos!"])
	for sk in (mani["nodo"] as Node3D).find_children("*", "Skeleton3D", true, false):
		var lata := MtzCapa.new()
		MtzModelos._tubo(lata, Vector3(0.2, -0.05, 0.1), Vector3(0.2, 0.15, 0.1), 0.09, 0.09, 10, Color(0.75, 0.75, 0.72), Color(0.75, 0.75, 0.72))
		for k in 5:
			var ang := TAU * k / 5.0
			MtzModelos._tubo(lata, Vector3(0.2 + cos(ang) * 0.05, 0.15, 0.1 + sin(ang) * 0.05), Vector3(0.2 + cos(ang) * 0.05, 0.27, 0.1 + sin(ang) * 0.05), 0.002, 0.025, 6, Color(0.95, 0.9, 0.75), Color(0.95, 0.9, 0.75))
		_pegar(sk as Skeleton3D, "DEF-spine.003", lata)
	for p in gente:
		if p.get("tipo", "") != "" and p["estado"] != "camina":
			_sombra(p)


var _ultima_camisa := -1


func _nueva(escena: PackedScene, shader: Shader, tipo := "") -> Dictionary:
	var mujer := rng.randf() < 0.5
	if tipo == "dirigente" or tipo == "vagabundo" or tipo == "charly" or tipo == "iran" or tipo == "viejo_solo":
		mujer = false
	elif tipo == "artista":
		mujer = true
	var nino := rng.randf() < 0.12 if tipo == "" else tipo == "nino"
	var cuerpo := ""
	var n: Node3D
	if MtzCuerpos.hay():
		cuerpo = MtzCuerpos.elegir(rng, tipo, mujer, nino) if forzar_cuerpo == "" else forzar_cuerpo
		n = MtzCuerpos.nuevo(cuerpo)
	else:
		n = escena.instantiate()
	add_child(n)
	var mat := ShaderMaterial.new()
	mat.shader = shader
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
	var tono := rng.randf()   # en Matanzas casi todo el mundo tiene el pelo negro o castaño oscuro
	mat.set_shader_parameter("pelo", PELO[0] if tono < 0.58 else (PELO[1] if tono < 0.88 else PELO[2]))
	mat.set_shader_parameter("cejas_alto", rng.randf_range(-1.0, 1.0))
	mat.set_shader_parameter("sonrisa", rng.randf_range(0.1, 0.9))
	mat.set_shader_parameter("ojos_abiertos", rng.randf_range(0.6, 1.0))
	mat.set_shader_parameter("ceja_grosor", rng.randf_range(0.0016, 0.0033))
	mat.set_shader_parameter("ceja_angulo", rng.randf_range(-1.0, 0.35))
	mat.set_shader_parameter("raya", rng.randf_range(-1.0, 1.0))
	mat.set_shader_parameter("zapatos", [Color(0.1, 0.1, 0.1), Color(0.9, 0.9, 0.88), Color(0.35, 0.22, 0.12)][rng.randi() % 3])
	mat.set_shader_parameter("short", rng.randf() < (0.45 if mujer else 0.35))
	mat.set_shader_parameter("manga_larga", rng.randf() < 0.15)
	_vestir(mat, tipo, mujer)
	mat.set_shader_parameter("piezas", cuerpo != "")
	if cuerpo != "":
		mat.set_shader_parameter("pelo_largo", rng.randf_range(0.35, 1.0) if mujer else 0.0)
		mat.set_shader_parameter("calvo", cuerpo == "viejo" and rng.randf() < 0.5)
		# cortes de hoy en Matanzas: degradado, trenzas, rapado y afro, además del pelo normal
		var pe := 0
		var rp := rng.randf()
		if mujer:
			pe = 2 if rp < 0.16 else (4 if rp < 0.32 else 0)
		elif cuerpo != "viejo":
			# hombres: degradado, rapado, afro, trenzas pegadas y algo de corte normal
			pe = 1 if rp < 0.36 else (3 if rp < 0.56 else (4 if rp < 0.7 else (2 if rp < 0.8 else 0)))
		if tipo == "charly":
			pe = 1   # rapado a los lados: la cresta azul va encima
		elif tipo == "iran" or tipo == "viejo_solo":
			pe = 0
		mat.set_shader_parameter("peinado", pe)
		n.set_meta("peinado", pe)
	for m in n.find_children("*", "MeshInstance3D", true, false):
		var mi := m as MeshInstance3D
		mi.material_override = mat
		var rango: Vector2 = mi.get_meta("lod_rango", Vector2(0.0, -1.0))
		mi.visibility_range_begin = rango.x
		mi.visibility_range_end = DIST + 10.0 if rango.y < 0.0 else rango.y
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# cuerpos distintos: gente gruesa, delgada, alta, baja y algún niño
	if cuerpo != "":
		# los cuerpos de MakeHuman ya traen su talla; solo un poco de variedad
		n.scale = Vector3.ONE * rng.randf_range(0.96, 1.04)
	elif nino:
		n.scale = Vector3.ONE * rng.randf_range(0.6, 0.72)
	else:
		n.scale = Vector3.ONE * rng.randf_range(0.88, 1.05)
	var ancho := rng.randf_range(0.9, 1.22) if not nino else 1.0
	if cuerpo != "":
		ancho = 1.0
	if cuerpo == "" and tipo == "dirigente":
		ancho = rng.randf_range(1.42, 1.6)   # barriga de dirigente
	elif cuerpo == "" and tipo == "vagabundo":
		ancho = 0.86
	elif tipo == "viejo" and cuerpo == "":
		n.scale *= 0.95
	for sk in n.find_children("*", "Skeleton3D", true, false):
		var prop := MtzProporciones.new()
		prop.ancho = ancho
		sk.add_child(prop)
		sk.set_meta("pelo", mat.get_shader_parameter("pelo"))
		sk.set_meta("peinado", n.get_meta("peinado", 0))
		_accesorios(sk as Skeleton3D, mujer, nino, tipo)
		if sk.get_meta("gorro", false):
			mat.set_shader_parameter("gorro", true)   # el pelo de arriba queda debajo del sombrero
	var ap: AnimationPlayer = null
	var lista := n.find_children("*", "AnimationPlayer", true, false)
	if not lista.is_empty():
		ap = lista[0]
	return {"nodo": n, "anim": ap, "sombra": MtzSombras.persona(n), "tipo": tipo, "cuerpo": cuerpo}


## Ropa según quién es: el viejo de guayabera, el dirigente de camisa de cuadros metida en el
## pantalón, el repartero de colores con tenis blancos, el vagabundo con la ropa gastada.
func _vestir(mat: ShaderMaterial, tipo: String, mujer: bool) -> void:
	match tipo:
		"viejo":
			mat.set_shader_parameter("pelo", PELO[3] if rng.randf() < 0.75 else PELO[0])
			mat.set_shader_parameter("camisa", [Color(0.96, 0.94, 0.86), Color(0.92, 0.9, 0.95), Color(0.82, 0.88, 0.95)][rng.randi() % 3])
			mat.set_shader_parameter("estampado", 0)
			mat.set_shader_parameter("pantalon", [Color(0.72, 0.65, 0.5), Color(0.4, 0.42, 0.45), Color(0.3, 0.28, 0.25)][rng.randi() % 3])
			mat.set_shader_parameter("short", false)
			mat.set_shader_parameter("zapatos", Color(0.2, 0.13, 0.08))
			mat.set_shader_parameter("sonrisa", rng.randf_range(0.0, 0.5))
		"dirigente":
			var base: Color = [Color(0.72, 0.82, 0.95), Color(0.9, 0.85, 0.7), Color(0.95, 0.78, 0.78), Color(0.75, 0.9, 0.78)][rng.randi() % 4]
			mat.set_shader_parameter("camisa", base)
			mat.set_shader_parameter("camisa2", base.darkened(0.45))
			mat.set_shader_parameter("estampado", 2)
			mat.set_shader_parameter("manga_larga", rng.randf() < 0.5)
			mat.set_shader_parameter("pantalon", [Color(0.12, 0.12, 0.14), Color(0.25, 0.22, 0.2), Color(0.3, 0.3, 0.32)][rng.randi() % 3])
			mat.set_shader_parameter("short", false)
			mat.set_shader_parameter("zapatos", Color(0.08, 0.07, 0.07))
			mat.set_shader_parameter("pelo", PELO[rng.randi() % 4])
			mat.set_shader_parameter("sonrisa", 0.15)
			mat.set_shader_parameter("cejas_alto", 1.0)
		"repartero":
			var viva: Color = [Color(1.0, 0.2, 0.55), Color(0.1, 0.85, 0.75), Color(0.98, 0.85, 0.1), Color(0.95, 0.95, 0.95), Color(0.1, 0.1, 0.12), Color(0.55, 0.25, 0.9)][rng.randi() % 6]
			mat.set_shader_parameter("camisa", viva)
			mat.set_shader_parameter("estampado", 5 if rng.randf() < 0.6 else 0)
			mat.set_shader_parameter("camisa2", Color(0.95, 0.8, 0.2) if viva.v < 0.5 else Color(0.1, 0.1, 0.12))
			mat.set_shader_parameter("manga_larga", false)
			mat.set_shader_parameter("short", true)
			mat.set_shader_parameter("pantalon", [Color(0.1, 0.1, 0.12), Color(0.15, 0.35, 0.7), Color(0.9, 0.9, 0.9), Color(0.75, 0.15, 0.2)][rng.randi() % 4])
			mat.set_shader_parameter("zapatos", Color(0.97, 0.97, 0.97))
			if mujer and rng.randf() < 0.6:
				mat.set_shader_parameter("pelo", [Color(0.95, 0.45, 0.7), Color(0.95, 0.85, 0.45), Color(0.6, 0.3, 0.85)][rng.randi() % 3])
			mat.set_shader_parameter("sonrisa", 0.9)
		"vagabundo":
			var gastada := (ROPA[rng.randi() % ROPA.size()] as Color).lerp(Color(0.45, 0.38, 0.28), 0.6).darkened(0.3)
			mat.set_shader_parameter("camisa", gastada)
			mat.set_shader_parameter("estampado", 0)
			mat.set_shader_parameter("manga_larga", true)
			mat.set_shader_parameter("short", false)
			mat.set_shader_parameter("pantalon", Color(0.28, 0.24, 0.2))
			mat.set_shader_parameter("zapatos", Color(0.2, 0.17, 0.14))
			mat.set_shader_parameter("pelo", Color(0.5, 0.48, 0.45))
			mat.set_shader_parameter("sonrisa", 0.3)
		"artista":
			# vestido largo de lentejuelas, tacones plateados y melena de color
			var tela: Color = [Color(0.95, 0.15, 0.55), Color(0.55, 0.2, 0.9), Color(0.1, 0.75, 0.85), Color(0.95, 0.75, 0.15)][_artistas % 4]
			_artistas += 1
			mat.set_shader_parameter("camisa", tela)
			mat.set_shader_parameter("camisa2", Color(1.0, 0.92, 0.6))
			mat.set_shader_parameter("estampado", 4)
			mat.set_shader_parameter("manga_larga", false)
			mat.set_shader_parameter("short", false)
			mat.set_shader_parameter("pantalon", tela.darkened(0.1))
			mat.set_shader_parameter("zapatos", Color(0.85, 0.85, 0.9))
			mat.set_shader_parameter("pelo", [Color(0.95, 0.85, 0.45), Color(0.08, 0.06, 0.05), Color(0.95, 0.45, 0.7)][rng.randi() % 3])
			mat.set_shader_parameter("boca", Color(0.85, 0.08, 0.2))
			mat.set_shader_parameter("sonrisa", 1.0)
		"nino":
			mat.set_shader_parameter("short", true)
			mat.set_shader_parameter("sonrisa", 1.0)
		"charly":
			# Charly, de MATAN2MEDIA: blanco, cresta azul, bigotazo, todo de oscuro y botas
			mat.set_shader_parameter("piel", Color(0.9, 0.71, 0.56))
			mat.set_shader_parameter("camisa", Color(0.15, 0.15, 0.18))
			mat.set_shader_parameter("estampado", 0)
			mat.set_shader_parameter("manga_larga", false)
			mat.set_shader_parameter("short", false)
			mat.set_shader_parameter("pantalon", Color(0.14, 0.16, 0.29))
			mat.set_shader_parameter("zapatos", Color(0.16, 0.14, 0.16))
			mat.set_shader_parameter("pelo", Color(0.29, 0.23, 0.21))
			mat.set_shader_parameter("sonrisa", 0.85)
			mat.set_shader_parameter("cejas_alto", 0.6)
		"iran":
			# Irán: blanco, gorra, gafas azules, pullover gris, tenis blancos
			mat.set_shader_parameter("piel", Color(0.94, 0.78, 0.64))
			mat.set_shader_parameter("camisa", Color(0.42, 0.4, 0.39))
			mat.set_shader_parameter("camisa2", Color(0.9, 0.88, 0.85))
			mat.set_shader_parameter("estampado", 5)
			mat.set_shader_parameter("manga_larga", false)
			mat.set_shader_parameter("short", false)
			mat.set_shader_parameter("pantalon", Color(0.14, 0.13, 0.17))
			mat.set_shader_parameter("zapatos", Color(0.92, 0.9, 0.86))
			mat.set_shader_parameter("pelo", Color(0.14, 0.11, 0.12))
			mat.set_shader_parameter("sonrisa", 0.7)
		"viejo_solo":
			mat.set_shader_parameter("piel", Color(0.66, 0.45, 0.31))
			mat.set_shader_parameter("pelo", PELO[3])
			mat.set_shader_parameter("camisa", Color(0.88, 0.86, 0.78))
			mat.set_shader_parameter("estampado", 0)
			mat.set_shader_parameter("pantalon", Color(0.3, 0.28, 0.25))
			mat.set_shader_parameter("short", false)
			mat.set_shader_parameter("zapatos", Color(0.2, 0.13, 0.08))
			mat.set_shader_parameter("sonrisa", 0.05)
			mat.set_shader_parameter("ojos_abiertos", 0.55)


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
	var n: Node3D = p["nodo"]
	var rig := n.get_node_or_null("Rig") as Node3D
	if rig and n.has_meta("sentado"):
		rig.position = (n.get_meta("sentado") as Vector3) if nombre.begins_with("Sitting") else Vector3.ZERO
	elif rig and n.has_meta("cadera"):
		# sentado: la cadera queda en el asiento sea cual sea el largo de las piernas
		# (en la pose de la UAL la cadera va a 0,54 m de alto y 0,33 m detrás de los pies)
		var f: float = n.get_meta("cadera")
		rig.position = Vector3(0, 0.54 * (1.0 - f), 0.33 * (f - 1.0)) if nombre.begins_with("Sitting") else Vector3.ZERO
	ap.play(nombre, 0.3, velocidad)   # 0,3 s de mezcla: sin saltos al sentarse o pararse
	ap.seek(rng.randf() * a.length, true)


var _sombras_listas := false


func _process(delta: float) -> void:
	_reloj += delta
	if not _sombras_listas:
		_sombras_listas = true
		for p in gente:
			_sombra(p)
	if not _cafe_listo and not MtzParque.cafe_sitios.is_empty() and _escena != null:
		_llenar_cafe()
	if not _biscuit_listo and not MtzParque.biscuit_escena.is_empty() and _escena != null:
		_llenar_biscuit()
	var cam := get_viewport().get_camera_3d()
	if cam == null:
		return
	var yo := cam.global_position
	if not _ruedas.is_empty():
		# la pelota rueda de un niño al otro
		var t := _reloj
		var cual := int(t / 1.6) % 3
		var de: Node3D = _ruedas[cual]["nodo"]
		var a: Node3D = _ruedas[(cual + 1) % 3]["nodo"]
		var f := fmod(t, 1.6) / 1.6
		var bola: Node3D = _ruedas[3]["pelota"]
		bola.position = de.position.lerp(a.position, f) + Vector3(0, absf(sin(f * PI)) * 0.25, 0)
		bola.rotation.x = t * 8.0
	_globos_2d()
	if _revisa_cesped:
		_t_rev += delta
		if _t_rev > 0.5:
			_t_rev = 0.0
			for q in gente:
				var nq: Node3D = q["nodo"]
				var w := Vector2(nq.position.x + _ox, nq.position.z + _oz)
				for pol: PackedVector2Array in _canteros:
					if Geometry2D.is_point_in_polygon(w, pol):
						print("[CESPED] ", nq.name, " ", q.get("estado", "?"), " ", w, " tipo=", q.get("tipo", ""))
	if _bola_espejos:
		_bola_espejos.rotate_y(delta * 0.8)
		_motas.rotate_y(delta * 0.8)
	for b: Array in _bastones:
		var at: Node3D = b[0]
		var mi: Node3D = b[1]
		mi.global_transform = Transform3D(Basis(Vector3.UP, at.global_rotation.y), at.global_position)
	var ahora := _reloj
	_rango_t -= delta
	if _rango_t <= 0.0:
		_rango_t = 0.5
		var orden := gente.duplicate()
		orden.sort_custom(func(a, b): return (a["nodo"] as Node3D).global_position.distance_squared_to(yo) < (b["nodo"] as Node3D).global_position.distance_squared_to(yo))
		for i in orden.size():
			orden[i]["rango"] = i
		_quietos.clear()
		for q in gente:
			if not (q.get("estado", "") in ["camina", "va_banco", "vuelve", "juega", "saluda"]):
				_quietos.append((q["nodo"] as Node3D).position)
	for p in gente:
		var n: Node3D = p["nodo"]
		var dist := n.global_position.distance_to(yo)
		var cerca := dist < DIST
		if float(p.get("dice_t", 0.0)) > 0.0:
			p["dice_t"] = float(p["dice_t"]) - delta
			var gd := _globo(p)
			gd.visible = dist < 14.0 and float(p["dice_t"]) > 0.0
			gd.text = p["dice"]
		elif p.has("globo") and p.has("frases") and not (p["frases"] as Array).is_empty():
			var gl: Label3D = p["globo"]
			var frases: Array = p["frases"]
			var ciclo := ahora + float(p["fase"])
			# habla 3,5 s de cada 6
			gl.visible = dist < 9.0 and fmod(ciclo, 6.0) < 3.5 and ahora > _voz_libre
			if gl.visible:
				gl.text = frases[int(ciclo / 6.0) % frases.size()]
		elif p.has("globo"):
			(p["globo"] as Label3D).visible = false
		var ap: AnimationPlayer = p["anim"]
		if ap:
			# animación por niveles: las 16 personas más cercanas a ritmo completo; las demás
			# a un cuarto de ritmo; fuera de la distancia, quietas (ahorro grande en el teléfono)
			ap.active = cerca
			if cerca:
				var lleno: bool = int(p.get("rango", 0)) < ANIM_LLENAS and dist < 30.0
				var modo := AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_IDLE if lleno else AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
				if ap.callback_mode_process != modo:
					ap.callback_mode_process = modo
				if not lleno:
					p["acum"] = float(p.get("acum", 0.0)) + delta
					if float(p["acum"]) > 0.25:
						ap.advance(float(p["acum"]))
						p["acum"] = 0.0
		# la animación por niveles va antes de la conducta: si no, quien va a un banco o descansa
		# se quedaba congelado en la pose de caminar (de pie sobre el banco)
		if cerca and dist < 30.0 and _conducta(p, n, delta, dist):
			continue
		if cerca and p["estado"] == "juega":
			var t := _reloj
			var ang: float = p["ang"] + t * 0.55
			var cen: Vector3 = p["centro"]
			var r := 2.6 + sin(t * 0.7 + float(p["ang"])) * 0.6
			n.position = cen + Vector3(cos(ang) * r, 0, sin(ang) * r * 0.7)
			n.rotation.y = atan2(-sin(ang), cos(ang) * 0.7)
			_sombra(p)
			continue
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
		var lado_d := Vector3(dir.z, 0, -dir.x).normalized() * float(p.get("lat", 0.0))
		n.position = pos + lado_d
		if dir.length() > 0.01:
			n.rotation.y = lerp_angle(n.rotation.y, atan2(dir.x, dir.z), minf(1.0, delta * 6.0))
		_sombra(p)


## Gorra, sombrero de yarey, pelo largo, mochila o bolso, para que no todos parezcan iguales.
func _accesorios(sk: Skeleton3D, mujer: bool, nino: bool, tipo := "") -> void:
	if sk == null:
		return
	var cap := MtzCapa.new()
	var cap_espalda := MtzCapa.new()
	var r := rng.randf()
	if tipo != "":
		_accesorios_tipo(sk, cap, cap_espalda, mujer, tipo)
		_pegar(sk, "DEF-head", cap)
		_pegar(sk, "DEF-spine.003", cap_espalda)
		return
	var oscuro: Color = sk.get_meta("pelo") if sk.has_meta("pelo") else PELO[rng.randi() % 3]
	var nuevo := sk.has_meta("cabeza")   # cuerpo de MakeHuman: el pelo ya es una pieza modelada
	var corte: int = sk.get_meta("peinado", 0)
	if nuevo and corte == 4:
		# afro: volumen redondo encima de la cabeza
		var b0 := cap.v.size()
		# redondo y bajo, abrazando la cabeza por los lados: con poca altura parecía una boina
		var ca := Vector3(0, 0.12, -0.03)
		_bola(cap, ca, Vector3(0.108, 0.104, 0.112), oscuro, 1.0, 22)   # arriba y atrás: la cara queda libre
		# por detrás baja hasta la nuca: sin esto el borde de abajo quedaba recto y se leía como boina
		_bola(cap, Vector3(0, 0.065, -0.05), Vector3(0.1, 0.085, 0.092), oscuro, 1.0, 18)
		# rizos: la superficie se ondula en motas, de lejos se distingue de un casco liso
		for iv in range(b0, cap.v.size()):
			var dv: Vector3 = (cap.v[iv] - ca).normalized()
			cap.v[iv] += dv * 0.017 * sin(dv.x * 33.0) * sin(dv.y * 29.0 + 1.3) * sin(dv.z * 31.0 + 0.7)
			# castaño muy oscuro con brillo arriba y motas: negro plano se leía como una boina
			var moteado := 0.85 + 0.3 * absf(sin(dv.x * 41.0 + dv.z * 37.0))
			var ca2: Color = oscuro.lerp(Color(0.2, 0.13, 0.09), 0.55) * (0.75 + 0.45 * maxf(dv.y, 0.0)) * moteado
			ca2.a = cap.c[iv].a
			cap.c[iv] = ca2
	elif nuevo and corte == 2 and mujer:
		# trenzas que caen por la espalda
		for tx: float in [-0.05, -0.017, 0.017, 0.05]:
			MtzModelos._tubo(cap, Vector3(tx, 0.1, -0.095), Vector3(tx * 1.3, -0.16, -0.13), 0.013, 0.009, 6, oscuro, oscuro * 0.8)
	if mujer and nuevo and corte == 0:
		# peinados recogidos sobre el pelo modelado: moño alto, cola de caballo o suelto
		var peinado := rng.randf()
		if peinado < 0.3:
			# moño alto
			_bola(cap, Vector3(0, 0.19, -0.1), Vector3(0.058, 0.052, 0.052), oscuro, 1.0, 14)
		elif peinado < 0.55:
			# cola de caballo
			_bola(cap, Vector3(0, 0.13, -0.125), Vector3(0.035, 0.03, 0.035), oscuro)
			_bola(cap, Vector3(0, 0.03, -0.15), Vector3(0.038, 0.1, 0.035), oscuro)
		else:
			# melena suelta: un volumen grande detrás que cae hasta los hombros
			_bola(cap, Vector3(0, 0.07, -0.06), Vector3(0.112, 0.13, 0.075), oscuro, 1.0, 16)
			_bola(cap, Vector3(0, -0.02, -0.07), Vector3(0.1, 0.07, 0.06), oscuro * 0.92, 1.0, 14)
	if mujer and rng.randf() < 0.6 and not nuevo:
		# melena o cola de caballo por detrás de la cabeza
		var largo := rng.randf_range(0.12, 0.26)
		# volumen redondo de pelo detrás de la cabeza, más largo o más corto
		_bola(cap, Vector3(0, 0.15 - largo * 0.45, -0.075), Vector3(0.1, 0.07 + largo * 0.5, 0.068), oscuro)
		if rng.randf() < 0.4:
			# moño o cola recogida
			_bola(cap, Vector3(0, 0.2, -0.13), Vector3(0.05, 0.05, 0.045), oscuro)
	if r < 0.22 and not nuevo:
		# gorra con visera
		var c: Color = ROPA[rng.randi() % ROPA.size()]
		# copa redonda y visera curva, no cajas
		_bola(cap, Vector3(0, 0.17, -0.005), Vector3(0.107, 0.08, 0.112), c, 0.5)
		_bola(cap, Vector3(0, 0.172, 0.12), Vector3(0.088, 0.009, 0.075), c * 0.85)
	elif r < 0.32 and not nino and corte != 4:
		sk.set_meta("gorro", true)
		# sombrero de yarey
		var yarey := Color(0.88, 0.8, 0.55)
		_bola(cap, Vector3(0, 0.19, 0), Vector3(0.145, 0.007, 0.15), yarey, 1.0, 28)   # ala: un disco, no una tira
		MtzModelos._tubo(cap, Vector3(0, 0.2, 0), Vector3(0, 0.29, 0), 0.098, 0.088, 18, yarey, yarey)
		# copa cerrada arriba (sin tapa parecía una corona)
		_bola(cap, Vector3(0, 0.29, 0), Vector3(0.088, 0.013, 0.088), yarey, 1.0, 18)
		MtzModelos._tubo(cap, Vector3(0, 0.2, 0), Vector3(0, 0.226, 0), 0.1, 0.098, 18, Color(0.25, 0.18, 0.12), Color(0.25, 0.18, 0.12))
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


func _accesorios_tipo(sk: Skeleton3D, cap: MtzCapa, pecho: MtzCapa, mujer: bool, tipo: String) -> void:
	var oro := Color(0.95, 0.78, 0.3)
	match tipo:
		"charly":
			# cresta azul de delante atrás, más alta en el medio
			var azul := Color(0.17, 0.24, 0.6)
			for k in 9:
				var f := float(k) / 8.0
				var zz := lerpf(0.09, -0.11, f)
				var yy := 0.19 + 0.05 * sin(f * PI) - 0.03 * f
				_bola(cap, Vector3(0, yy, zz), Vector3(0.032, 0.05, 0.034), azul.lerp(Color(0.29, 0.27, 0.71), 0.5 * float(k % 2)), 1.0, 10)
			# bigotazo que cae por los lados de la boca
			var big := Color(0.36, 0.25, 0.17)
			for sx: float in [-1.0, 1.0]:
				_bola(cap, Vector3(sx * 0.024, 0.056, 0.112), Vector3(0.026, 0.011, 0.012), big, 1.0, 10)
				_bola(cap, Vector3(sx * 0.047, 0.04, 0.104), Vector3(0.009, 0.02, 0.009), big, 1.0, 8)
			# aretes y argolla en la nariz
			var plata := Color(0.82, 0.84, 0.88)
			for sx: float in [-0.095, 0.095]:
				_bola(cap, Vector3(sx, 0.07, 0.01), Vector3(0.011, 0.016, 0.004), plata, 1.0, 8)
			_bola(cap, Vector3(0.012, 0.074, 0.121), Vector3(0.005, 0.006, 0.004), plata, 1.0, 6)
			# collar de cordón con dije
			var pts2 := [Vector3(-0.07, 0.29, -0.02), Vector3(-0.06, 0.22, 0.08), Vector3(0, 0.18, 0.12), Vector3(0.06, 0.22, 0.08), Vector3(0.07, 0.29, -0.02)]
			for k in pts2.size() - 1:
				MtzModelos._tubo(pecho, pts2[k], pts2[k + 1], 0.005, 0.005, 4, Color(0.09, 0.08, 0.1), Color(0.09, 0.08, 0.1))
			_bola(pecho, Vector3(0, 0.16, 0.125), Vector3(0.012, 0.016, 0.006), plata)
		"iran":
			sk.set_meta("gorro", true)
			# gorra de visera al frente
			var gc := Color(0.25, 0.22, 0.2)
			_bola(cap, Vector3(0, 0.17, -0.005), Vector3(0.108, 0.082, 0.113), gc, 0.5, 16)
			_bola(cap, Vector3(0, 0.174, 0.12), Vector3(0.088, 0.008, 0.075), gc.darkened(0.3), 1.0, 14)
			# gafas de cristal azul
			for gx: float in [-0.034, 0.034]:
				_bola(cap, Vector3(gx, 0.098, 0.106), Vector3(0.025, 0.018, 0.006), Color(0.11, 0.16, 0.42))
			MtzModelos._tubo(cap, Vector3(-0.01, 0.102, 0.11), Vector3(0.01, 0.102, 0.11), 0.003, 0.003, 4, Color(0.1, 0.1, 0.12), Color(0.1, 0.1, 0.12))
			# bigote fino
			_bola(cap, Vector3(0, 0.056, 0.113), Vector3(0.03, 0.007, 0.008), Color(0.23, 0.16, 0.15), 1.0, 10)
			# audífonos colgados al cuello
			var ne := Color(0.1, 0.1, 0.12)
			MtzModelos._tubo(pecho, Vector3(-0.085, 0.3, 0.02), Vector3(0.085, 0.3, 0.02), 0.012, 0.012, 6, ne, ne)
			for sx: float in [-0.09, 0.09]:
				_bola(pecho, Vector3(sx, 0.28, 0.05), Vector3(0.03, 0.035, 0.022), Color(0.2, 0.2, 0.24), 1.0, 10)
		"viejo_solo":
			sk.set_meta("gorro", true)
			var c2 := Color(0.33, 0.31, 0.28)
			_bola(cap, Vector3(0, 0.16, 0.0), Vector3(0.106, 0.07, 0.112), c2, 0.5, 16)
			_bola(cap, Vector3(0, 0.2, 0.012), Vector3(0.1, 0.026, 0.108), c2.lightened(0.05), 1.0, 16)
			_bola(cap, Vector3(0, 0.165, 0.112), Vector3(0.082, 0.009, 0.06), c2 * 0.85, 1.0, 14)
		"viejo":
			sk.set_meta("gorro", true)
			if rng.randf() < 0.6:
				var yarey := Color(0.88, 0.8, 0.55)
				_bola(cap, Vector3(0, 0.19, 0), Vector3(0.145, 0.007, 0.15), yarey, 1.0, 28)   # ala: un disco, no una tira
				MtzModelos._tubo(cap, Vector3(0, 0.2, 0), Vector3(0, 0.29, 0), 0.098, 0.088, 18, yarey, yarey)
				# copa cerrada arriba (sin tapa parecía una corona)
				_bola(cap, Vector3(0, 0.29, 0), Vector3(0.088, 0.013, 0.088), yarey, 1.0, 18)
				MtzModelos._tubo(cap, Vector3(0, 0.2, 0), Vector3(0, 0.226, 0), 0.1, 0.098, 18, Color(0.25, 0.18, 0.12), Color(0.25, 0.18, 0.12))
			else:
				# boina de paño: más ancha que la cabeza y caída hacia delante, tapa el pelo
				var c := Color(0.35, 0.33, 0.3)
				_bola(cap, Vector3(0, 0.16, 0.0), Vector3(0.106, 0.07, 0.112), c, 0.5, 16)
				_bola(cap, Vector3(0, 0.2, 0.012), Vector3(0.1, 0.026, 0.108), c.lightened(0.05), 1.0, 16)
				_bola(cap, Vector3(0, 0.165, 0.112), Vector3(0.082, 0.009, 0.06), c * 0.85, 1.0, 14)
			_baston(sk)
		"dirigente":
			# carpeta de documentos apretada contra el costado
			MtzModelos._caja(pecho, Vector3(0.21, 0.02, 0.02), Vector3(0.025, 0.3, 0.23), Color(0.55, 0.4, 0.22))
			MtzModelos._caja(pecho, Vector3(0.222, 0.03, 0.02), Vector3(0.006, 0.27, 0.2), Color(0.95, 0.95, 0.9))
			# bolígrafo en el bolsillo de la camisa
			MtzModelos._tubo(pecho, Vector3(-0.07, 0.17, 0.115), Vector3(-0.07, 0.24, 0.115), 0.006, 0.006, 4, Color(0.1, 0.2, 0.6), Color(0.1, 0.2, 0.6))
		"repartero":
			# cadena dorada con medalla
			var pts := [Vector3(-0.075, 0.3, -0.02), Vector3(-0.07, 0.25, 0.07), Vector3(-0.035, 0.19, 0.11), Vector3(0, 0.16, 0.12),
					Vector3(0.035, 0.19, 0.11), Vector3(0.07, 0.25, 0.07), Vector3(0.075, 0.3, -0.02)]
			for k in pts.size() - 1:
				MtzModelos._tubo(pecho, pts[k], pts[k + 1], 0.009, 0.009, 5, oro, oro)
			_bola(pecho, Vector3(0, 0.14, 0.125), Vector3(0.025, 0.03, 0.008), oro)
			if rng.randf() < 0.6:
				sk.set_meta("gorro", true)
				# gorra plana de visera recta, para atrás o de lado, con su botón arriba
				var c: Color = [Color(0.1, 0.1, 0.12), Color(0.95, 0.95, 0.95), Color(0.85, 0.15, 0.2), Color(0.95, 0.8, 0.15)][rng.randi() % 4]
				var giro := PI if rng.randf() < 0.6 else PI * 0.5
				_bola(cap, Vector3(0, 0.17, -0.005), Vector3(0.11, 0.085, 0.114), c, 0.5, 16)
				var vis := Vector3(sin(giro), 0, cos(giro))
				_bola(cap, Vector3(0, 0.176, 0) + vis * 0.13, Vector3(0.09 if absf(vis.z) > 0.5 else 0.075, 0.007, 0.075 if absf(vis.z) > 0.5 else 0.09), c.darkened(0.25), 1.0, 16)
				_bola(cap, Vector3(0, 0.255, -0.005), Vector3(0.014, 0.008, 0.014), c.darkened(0.3))
			elif mujer:
				_bola(cap, Vector3(0, 0.15, -0.09), Vector3(0.1, 0.12, 0.07), Color(0.05, 0.04, 0.035))
			if rng.randf() < 0.45:
				# gafas oscuras
				for gx: float in [-0.033, 0.033]:
					_bola(cap, Vector3(gx, 0.098, 0.104), Vector3(0.026, 0.017, 0.006), Color(0.04, 0.04, 0.06))
				MtzModelos._tubo(cap, Vector3(-0.01, 0.103, 0.108), Vector3(0.01, 0.103, 0.108), 0.003, 0.003, 4, oro, oro)
			if rng.randf() < 0.5:
				# riñonera cruzada sobre el pecho, de marca
				var rc: Color = [Color(0.08, 0.08, 0.1), Color(0.85, 0.75, 0.6), Color(0.2, 0.3, 0.6)][rng.randi() % 3]
				MtzModelos._tubo(pecho, Vector3(0.12, 0.28, -0.02), Vector3(-0.1, -0.02, 0.12), 0.008, 0.008, 4, rc.darkened(0.3), rc.darkened(0.3))
				_bola(pecho, Vector3(-0.02, 0.1, 0.135), Vector3(0.085, 0.045, 0.03), rc, 1.0, 12)
				MtzModelos._caja(pecho, Vector3(-0.02, 0.1, 0.166), Vector3(0.05, 0.008, 0.002), Color(0.95, 0.95, 0.95))
		"artista":
			# melena larga, aretes y tocado de plumas
			var pelo := Color(0.95, 0.85, 0.45)
			_bola(cap, Vector3(0, 0.1, -0.07), Vector3(0.12, 0.17, 0.08), pelo.darkened(0.1))
			for sx: float in [-0.095, 0.095]:
				_bola(cap, Vector3(sx, 0.09, 0.02), Vector3(0.012, 0.02, 0.012), Color(1.0, 0.85, 0.3))
			# tocado distinto para cada artista: abanico de plumas, tiara alta o turbante con flor
			var cual := (_artistas + 3) % 3
			var plumas := [Color(1, 1, 1), Color(1.0, 0.4, 0.75), Color(1.0, 0.85, 0.3), Color(0.6, 0.35, 1.0)]
			if cual == 0:
				for k in 11:
					var ang := -1.1 + k * 0.22
					var dir := Vector3(sin(ang), cos(ang), -0.25).normalized()
					var base := Vector3(0, 0.2, -0.02)
					MtzModelos._tubo(cap, base, base + dir * 0.32, 0.012, 0.004, 6, plumas[k % 4], plumas[k % 4])
					_bola(cap, base + dir * 0.3, Vector3(0.035, 0.06, 0.02), plumas[k % 4], 1.0, 10)
				_bola(cap, Vector3(0, 0.2, 0.07), Vector3(0.1, 0.022, 0.03), Color(1.0, 0.85, 0.3), 1.0, 16)
			elif cual == 1:
				var plata := Color(0.85, 0.88, 0.95)
				for k in 9:
					var xk := -0.08 + k * 0.02
					var alto := 0.05 + 0.06 * (1.0 - absf(xk) / 0.08)
					MtzModelos._tubo(cap, Vector3(xk, 0.19, 0.07), Vector3(xk * 1.2, 0.19 + alto, 0.06), 0.006, 0.002, 4, plata, plata)
					_bola(cap, Vector3(xk * 1.2, 0.19 + alto, 0.06), Vector3(0.008, 0.008, 0.008), [Color(0.4, 0.9, 1.0), Color(1.0, 0.4, 0.8)][k % 2])
				for k in 5:
					var ang := -0.5 + k * 0.25
					var dir := Vector3(sin(ang), cos(ang), -0.6).normalized()
					MtzModelos._tubo(cap, Vector3(0, 0.22, -0.05), Vector3(0, 0.22, -0.05) + dir * 0.45, 0.014, 0.004, 6, plumas[1], plumas[0])
			else:
				var tur := Color(0.1, 0.75, 0.7)
				_bola(cap, Vector3(0, 0.17, -0.01), Vector3(0.125, 0.11, 0.13), tur, 1.0, 16)
				_bola(cap, Vector3(0, 0.26, 0.0), Vector3(0.09, 0.06, 0.1), tur.lightened(0.2), 1.0, 14)
				for k in 6:
					var ang := TAU * k / 6.0
					_bola(cap, Vector3(0.06 + cos(ang) * 0.035, 0.2 + sin(ang) * 0.035, 0.12), Vector3(0.028, 0.028, 0.012), Color(1.0, 0.3, 0.45), 1.0, 10)
				_bola(cap, Vector3(0.06, 0.2, 0.13), Vector3(0.018, 0.018, 0.012), Color(1.0, 0.85, 0.3))
			# boa de plumas sobre los hombros, con las puntas colgando delante
			var boa: Color = plumas[(_artistas + 1) % 4]
			for k in 14:
				var ang := PI * 0.15 + (PI * 1.7) * k / 13.0
				var q := Vector3(sin(ang) * 0.15, 0.3 - 0.02 * cos(ang), -cos(ang) * 0.11 + 0.01)
				_bola(pecho, q, Vector3(0.045, 0.04, 0.045), boa, 1.0, 9)
			for sx: float in [-0.08, 0.08]:
				for k in 4:
					_bola(pecho, Vector3(sx * (1.0 + k * 0.15), 0.24 - k * 0.09, 0.12 - k * 0.005), Vector3(0.04, 0.045, 0.035), boa, 1.0, 9)
		"vagabundo":
			# pelo largo y revuelto, y un saco lleno colgado a la espalda
			_bola(cap, Vector3(0, 0.12, -0.07), Vector3(0.11, 0.13, 0.075), Color(0.5, 0.48, 0.45))
			_bola(pecho, Vector3(0.05, 0.12, -0.22), Vector3(0.17, 0.2, 0.13), Color(0.62, 0.55, 0.42))
			_bola(pecho, Vector3(-0.08, 0.02, -0.25), Vector3(0.1, 0.1, 0.09), Color(0.55, 0.5, 0.38))
			MtzModelos._tubo(pecho, Vector3(0.05, 0.3, -0.12), Vector3(0.12, 0.3, 0.06), 0.02, 0.02, 5, Color(0.45, 0.4, 0.3), Color(0.45, 0.4, 0.3))


var _bastones: Array = []


## Bastón en la mano derecha: sigue a la mano pero siempre recto hacia el suelo.
func _baston(sk: Skeleton3D) -> void:
	var hueso := "DEF-hand.R"
	if sk.find_bone(hueso) < 0:
		return
	var at := BoneAttachment3D.new()
	at.bone_name = hueso
	sk.add_child(at)
	var cap := MtzCapa.new()
	var madera := Color(0.35, 0.22, 0.12)
	MtzModelos._tubo(cap, Vector3(0, 0.02, 0), Vector3(0, -0.86, 0), 0.014, 0.012, 6, madera, madera)
	MtzModelos._tubo(cap, Vector3(0, 0.02, 0), Vector3(0, 0.03, 0.09), 0.015, 0.015, 6, madera, madera)
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = MtzMat.comic(null, 1.0, Color(1, 1, 1))
	mi.top_level = true
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	at.add_child(mi)
	_bastones.append([at, mi])


## Elipsoide con normales suaves (corte: 1 entera, 0.5 solo la mitad de arriba).
func _bola(cap: MtzCapa, c: Vector3, r: Vector3, col: Color, corte := 1.0, nk := 12) -> void:
	var nl := 8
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
	mi.visibility_range_end = 40.0   # pelo, gorras, mochilas: de lejos no se distinguen y cuestan triángulos
	if hueso == "DEF-head" and sk.has_meta("cabeza"):
		# cada cuerpo tiene su cabeza: el sombrero baja a la coronilla y toma su ancho
		var c: Array = sk.get_meta("cabeza")
		mi.scale = Vector3(c[1], (c[1] + c[2]) * 0.5, c[2]) * 0.92
		mi.position = Vector3(0, c[0] - 0.012 + 0.19 * (1.0 - mi.scale.y), c[3] - 0.012)   # el ala baja hasta la frente: la copa se encaja sobre el pelo
	at.add_child(mi)
