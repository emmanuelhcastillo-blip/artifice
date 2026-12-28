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
	Vector2(-50, 72.7), Vector2(-90, 72.7), Vector2(-118, 72.7), Vector2(-128, 72.8),
	Vector2(-135.5, 71.6), Vector2(-139.6, 67.5), Vector2(-141.0, 60.0), Vector2(-141.0, 20.0),
	Vector2(-141.0, 6.0), Vector2(-138.6, -1.6), Vector2(-131.0, -5.0), Vector2(-122.0, -6.8),
	Vector2(-107.0, -6.8), Vector2(-80.0, -5.2), Vector2(-56.0, -3.6), Vector2(-48.0, -2.0),
	Vector2(-43.6, 2.5), Vector2(-42.0, 10.0), Vector2(-42.4, 40.0), Vector2(-42.6, 64.0),
	Vector2(-44.5, 69.6), Vector2(-48.0, 72.2),
]
const GLB_ALMENDRON := "res://recursos/modelos/carros/almendron.glb"
const GLB_ALMENDRON_LEJOS := "res://recursos/modelos/carros/almendron_lejos.glb"
const CERCA := 20.0   # a partir de aquí se ve la versión ligera
const R_RUEDA := 0.36
## color de cada material del glTF; "pintura" y "techo" los pone cada carro. El alfa es el brillo
## que lee shaders/carro.gdshader (1 cromo, 0 mate).
const COL_PIEZA := {"vidrio": Color(0.12, 0.17, 0.22, 0.7), "cromo": Color(0.9, 0.91, 0.94, 1.0),
		"goma": Color(0.07, 0.07, 0.08, 0.0), "banda_blanca": Color(0.95, 0.95, 0.92, 0.1),
		"faro": Color(1.0, 0.97, 0.85, 0.6), "piloto": Color(0.86, 0.1, 0.08, 0.5),
		"oscuro": Color(0.05, 0.05, 0.055, 0.0), "ambar": Color(0.95, 0.58, 0.1, 0.5),
		"acero": Color(0.6, 0.61, 0.63, 0.55), "azul": Color(0.12, 0.32, 0.78, 0.35),
		"rojo": Color(0.86, 0.14, 0.12, 0.35), "gris_bajo": Color(0.36, 0.37, 0.39, 0.1)}
const GLB_GUAGUA := "res://recursos/modelos/carros/guagua.glb"
const GLB_GUAGUA_LEJOS := "res://recursos/modelos/carros/guagua_lejos.glb"
const GLB_LADA := "res://recursos/modelos/carros/lada.glb"
const GLB_LADA_LEJOS := "res://recursos/modelos/carros/lada_lejos.glb"
const OXIDO := Color(0.5, 0.26, 0.14)
static var _mat_carro: ShaderMaterial
static var _mat_contacto: ShaderMaterial
static var _mat_sombra: ShaderMaterial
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
		var uso := 0.0 if rng.randf() < 0.3 else rng.randf_range(0.25, 0.9)
		var vis: Node3D = almendron_glb(col, techo, mat, ruedas, uso, rng.randf() * 10.0) if almendron else lada_glb(col, ruedas, uso, rng.randf() * 10.0)
		var cuerpo := _cuerpo(vis, Vector3(1.98 if almendron else 1.62, 1.48, largo))
		add_child(cuerpo)
		# humo del escape: más oscuro y más espeso en los almendrones viejos
		cuerpo.add_child(_humo(largo, 0.75 if almendron else 0.45, uso))
		# motor: ronco en los almendrones, más agudo en el Lada; se apaga de lejos
		var mot := MtzSonido.fuente(cuerpo, "motor_almendron" if almendron else "motor_lada", -8.0, 26.0, Vector3(0, 0.6, largo * 0.35), true, false)
		carros.append({"cuerpo": cuerpo, "s": _total * k / n + rng.randf() * 3.0, "largo": largo, "ruedas": ruedas,
				"radio": R_RUEDA if almendron else 0.3, "motor": mot})
	# bicis, motos eléctricas y triciclos eléctricos (el transporte de verdad en Matanzas hoy:
	# CiberCuba, jun. 2026, sobre la subida de tarifas de los triciclos; mayo 2026, motos en la calle del Medio)
	var chicos := [["triciclo", 4.2], ["moto", 7.5], ["bici", 4.0], ["moto", 7.0], ["triciclo", 4.4], ["bici", 3.6]]
	for k in chicos.size():
		var tipo: String = chicos[k][0]
		var ruedas: Array = []
		var vis := _vehiculo_chico(tipo, ruedas, rng, mat)
		var caja := Vector3(1.3, 1.9, 2.6) if tipo == "triciclo" else Vector3(0.7, 1.6, 1.8)
		var cuerpo := _cuerpo(vis, caja)
		add_child(cuerpo)
		carros.append({"cuerpo": cuerpo, "s": _total * (k + 0.5) / chicos.size() + rng.randf() * 4.0, "largo": caja.z,
				"ruedas": ruedas, "radio": 0.33 if tipo != "moto" else 0.27, "vel": float(chicos[k][1])})
	# un triciclo esperando pasaje y una moto parqueada en Milanés, frente al parque
	var tp := _cuerpo(_vehiculo_chico("triciclo", [], rng, mat), Vector3(1.3, 1.9, 2.6))
	add_child(tp)
	_poner(tp, Vector2(-81.0, 75.9), Vector2(-1, 0))
	var mp := _cuerpo(_vehiculo_chico("moto", [], rng, mat, false), Vector3(0.7, 1.2, 1.8))
	add_child(mp)
	_poner(mp, Vector2(-64.5, 76.2), Vector2(-0.4, 1))
	# guaguas paradas junto al parque en Santa Teresa, de frente al norte
	# guaguas paradas pegadas al contén del parque (borde de la calzada en x = -137,2)
	# no son gemelas: una recién lavada y vacía, la otra con años de polvo y salitre, el chofer
	# esperando y gente sentada dentro
	for gi in 2:
		var z: float = [24.0, 37.5][gi]
		var blanco := Color(0.95, 0.95, 0.93) if gi == 0 else Color(0.88, 0.87, 0.82)
		var g := _cuerpo(modelo_glb(GLB_GUAGUA, GLB_GUAGUA_LEJOS, blanco, blanco, [], 0.25 if gi == 0 else 0.9, z), Vector3(2.5, 3.2, 11.0))
		add_child(g)
		_poner(g, Vector2(-138.6, z), Vector2(0, -1))
		if gi == 1:
			var pas := MtzCapa.new()
			var pieles := [Color(0.78, 0.55, 0.39), Color(0.55, 0.36, 0.24), Color(0.88, 0.66, 0.5), Color(0.4, 0.26, 0.17)]
			var ropas := [Color(0.85, 0.2, 0.2), Color(0.15, 0.3, 0.6), Color(0.95, 0.95, 0.93), Color(0.95, 0.8, 0.15), Color(0.3, 0.6, 0.4)]
			var sitios := [[0.75, 4.6, true], [-0.55, 2.4, false], [0.6, 1.0, false], [-0.6, -0.6, false], [0.55, -2.4, false], [-0.5, -3.9, false]]
			for k in sitios.size():
				var st: Array = sitios[k]
				var q := Vector3(st[0], 0, st[1])
				var piel: Color = pieles[k % pieles.size()]
				MtzModelos._tubo(pas, q + Vector3(0, 1.3, 0), q + Vector3(0, 1.85, 0), 0.19, 0.16, 8, ropas[(k * 2) % ropas.size()], ropas[(k * 2) % ropas.size()])
				MtzVida.bola(pas, q + Vector3(0, 2.0, 0.02), Vector3(0.1, 0.12, 0.11), piel, 5, 8)
				MtzVida.bola(pas, q + Vector3(0, 2.07, -0.01), Vector3(0.105, 0.07, 0.11), Color(0.08, 0.06, 0.05), 4, 8)
				if st[2]:
					# el chofer con el brazo afuera de la ventanilla
					MtzModelos._tubo(pas, q + Vector3(0.12, 1.75, 0), q + Vector3(0.55, 1.6, 0.1), 0.05, 0.045, 6, piel, piel)
			var mpas := MeshInstance3D.new()
			var am := ArrayMesh.new()
			am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, pas.arrays())
			mpas.mesh = am
			mpas.material_override = MtzMat.comic(null, 1.0, Color(1, 1, 1))
			mpas.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mpas.visibility_range_end = 60.0
			g.add_child(mpas)
			# con el chofer dentro, el motor en marcha esperando
			MtzSonido.fuente(g, "motor_guagua", -10.0, 22.0, Vector3(0, 0.8, 4.5))
	# almendrón parqueado en Milanés, pegado a la acera de enfrente
	var p := _cuerpo(almendron_glb(ALMENDRON[2], Color(0.97, 0.96, 0.92), mat, [], 0.6, 3.0), Vector3(1.98, 1.48, 5.5))
	add_child(p)
	_poner(p, Vector2(-72.0, 75.7), Vector2(-1, 0))   # lado sur de Milanés, fuera del carril
	# autos parqueados junto a la acera del Palacio de Gobierno (fotos del 28 nov. 2026)
	var fila := [[13.5, 0], [20.5, 1], [33.5, 2], [40.5, 3], [57.5, 4]]
	for f: Array in fila:
		var j: int = f[1]
		var auto: Node3D
		if j % 2 == 0:
			auto = _cuerpo(lada_glb(LADA[j % LADA.size()], [], 0.5, 11.0 + j), Vector3(1.62, 1.44, 4.2))
		else:
			auto = _cuerpo(almendron_glb(ALMENDRON[j % ALMENDRON.size()], Color(0.97, 0.96, 0.92), mat, [], 0.5, 5.0 + j), Vector3(1.98, 1.48, 5.5))
		add_child(auto)
		_poner(auto, Vector2(-35.9, float(f[0])), Vector2(0, 1 if j % 3 == 0 else -1))
	# Lada parqueado en Santa Teresa, detrás de las guaguas
	var lp := _cuerpo(lada_glb(LADA[1], [], 0.7, 7.0), Vector3(1.62, 1.44, 4.2))
	add_child(lp)
	_poner(lp, Vector2(-138.2, 50.0), Vector2(0, -1))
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
static func _malla_pieza(sup: Array, pintura: Color, techo: Color, uso := 0.0, semilla := 0.0) -> ArrayMesh:
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var c := PackedColorArray()
	var idx := PackedInt32Array()
	for s: Array in sup:
		var a: Array = s[0]
		var nom: String = s[1]
		var es_pintura := nom.begins_with("pintura") or nom.begins_with("techo")
		var col: Color = pintura if nom.begins_with("pintura") else (techo if nom.begins_with("techo") else COL_PIEZA.get(nom.get_slice(".", 0), Color(0.5, 0.5, 0.5, 0.0)))
		if es_pintura:
			col.a = lerpf(0.42, 0.12, uso)   # pintura vieja: menos brillo
		var base := v.size()
		var sv: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		v.append_array(sv)
		n.append_array(a[Mesh.ARRAY_NORMAL])
		for k in sv.size():
			var cv := col
			if es_pintura and uso > 0.0:
				# uso real: pintura desigual, polvo abajo y algo de óxido en los bajos
				var q := sv[k]
				var ruido := sin(q.x * 3.7 + semilla) * sin(q.z * 2.9 + semilla * 1.3) * sin(q.y * 5.1 + semilla * 0.7)
				var parche := 0.5 + 0.5 * sin(q.z * 1.3 + semilla * 2.1) * sin(q.x * 2.2 + q.y * 3.0)
				cv = Color(cv.r, cv.g, cv.b, cv.a).darkened(0.08 * uso * (ruido + 1.0)).lerp(cv.lightened(0.15), uso * parche * 0.35)
				var bajo := clampf((0.62 - q.y) / 0.3, 0.0, 1.0)
				cv = cv.lerp(Color(0.62, 0.58, 0.52), bajo * uso * 0.35)
				if ruido > 0.55 - uso * 0.3 and q.y < 0.7:
					cv = cv.lerp(OXIDO, uso * 0.75)
				cv.a = col.a
			c.append(cv)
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
static func material_carro() -> ShaderMaterial:
	if _mat_carro == null:
		_mat_carro = ShaderMaterial.new()
		_mat_carro.shader = load("res://shaders/carro.gdshader")
	return _mat_carro


static func almendron_glb(col: Color, techo: Color, _mat: Material, ruedas: Array, uso := 0.0, semilla := 0.0) -> Node3D:
	return modelo_glb(GLB_ALMENDRON, GLB_ALMENDRON_LEJOS, col, techo, ruedas, uso, semilla)


static func lada_glb(col: Color, ruedas: Array, uso := 0.0, semilla := 0.0) -> Node3D:
	return modelo_glb(GLB_LADA, GLB_LADA_LEJOS, col, col, ruedas, uso, semilla)


static func modelo_glb(glb: String, glb_lejos: String, col: Color, techo: Color, ruedas: Array, uso := 0.0, semilla := 0.0) -> Node3D:
	var pivote := Node3D.new()
	pivote.name = glb.get_file().get_basename().capitalize()
	pivote.rotation.y = PI   # el glTF mira a -Z; los carros del juego miran a +Z
	# cada versión del carro va en una sola malla (de cerca, las ruedas aparte para que giren):
	# antes cada pieza era un objeto y el tráfico pasaba de 120 llamadas de dibujo por cuadro
	for par: Array in [[glb, 0.0, CERCA], [glb_lejos, CERCA, 120.0]]:
		var ruta: String = par[0]
		var cerca: bool = ruta == glb
		var piezas := _piezas(ruta)
		var clave_union := "union|%s|%s|%s|%.2f|%.1f" % [ruta, col.to_html(), techo.to_html(), uso, semilla]
		if not _mallas_cache.has(clave_union):
			var st := SurfaceTool.new()
			var hay := false
			for nom: String in piezas:
				if cerca and nom.begins_with("rueda"):
					continue
				var es_rueda := nom.begins_with("rueda")
				var m: ArrayMesh = _malla_pieza(piezas[nom]["sup"], col, techo, 0.0 if es_rueda else uso, semilla)
				for si in m.get_surface_count():
					st.append_from(m, si, piezas[nom]["t"])
					hay = true
			if hay:
				st.index()   # sin esto la malla unida queda sin índices: el triple de vértices en memoria
			_mallas_cache[clave_union] = st.commit() if hay else null
		if _mallas_cache[clave_union] != null:
			var mu := MeshInstance3D.new()
			mu.name = "carroceria" if cerca else "carro_lejos"
			mu.mesh = _mallas_cache[clave_union]
			mu.material_override = material_carro()
			mu.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mu.visibility_range_begin = par[1]
			mu.visibility_range_end = par[2]
			pivote.add_child(mu)
		if not cerca:
			continue
		for nom: String in piezas:
			if not nom.begins_with("rueda"):
				continue
			var clave := "%s|%s|%s|%s|0.00|0.0" % [ruta, nom, col.to_html(), techo.to_html()]
			if not _mallas_cache.has(clave):
				_mallas_cache[clave] = _malla_pieza(piezas[nom]["sup"], col, techo, 0.0, semilla)
			var mi := MeshInstance3D.new()
			mi.name = nom
			mi.mesh = _mallas_cache[clave]
			mi.transform = piezas[nom]["t"]
			mi.material_override = material_carro()
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.visibility_range_end = CERCA
			pivote.add_child(mi)
			ruedas.append(mi)
	return pivote


## Rueda de bici o moto: goma, llanta y rayos; gira en su eje x.
static func _rueda_fina(r: float, ancho: float, rayos: int, mat: Material) -> MeshInstance3D:
	var cap := MtzCapa.new()
	var goma := Color(0.08, 0.08, 0.09)
	var n := 16
	for k in n:
		var a0 := TAU * k / n
		var a1 := TAU * (k + 1) / n
		MtzModelos._tubo(cap, Vector3(0, sin(a0) * r, cos(a0) * r), Vector3(0, sin(a1) * r, cos(a1) * r), ancho, ancho, 5, goma, goma)
	var metal := Color(0.75, 0.76, 0.78)
	for k in rayos:
		var a := TAU * k / rayos
		MtzModelos._tubo(cap, Vector3.ZERO, Vector3(0, sin(a) * r * 0.92, cos(a) * r * 0.92), 0.006 if rayos > 6 else 0.02, 0.006 if rayos > 6 else 0.02, 3, metal, metal)
	MtzModelos._tubo(cap, Vector3(-0.05, 0, 0), Vector3(0.05, 0, 0), 0.035, 0.035, 8, metal, metal)
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 120.0
	return mi


## Bici, moto eléctrica o triciclo eléctrico con su gente encima. Mirando a +z.
func _vehiculo_chico(tipo: String, ruedas: Array, rng: RandomNumberGenerator, mat: Material, con_gente := true) -> Node3D:
	var raiz := Node3D.new()
	var cap := MtzCapa.new()
	var colores := [Color(0.85, 0.15, 0.15), Color(0.1, 0.35, 0.75), Color(0.1, 0.1, 0.12), Color(0.95, 0.95, 0.93), Color(0.1, 0.6, 0.45), Color(0.95, 0.75, 0.1)]
	var col: Color = colores[rng.randi() % colores.size()]
	var negro := Color(0.08, 0.08, 0.09)
	var metal := Color(0.7, 0.71, 0.73)
	var jinetes: Array = []   # [tipo, posición de la raíz]
	match tipo:
		"bici":
			var r := 0.33
			var del := Vector3(0, r, 0.52)
			var tra := Vector3(0, r, -0.5)
			var pedal := Vector3(0, 0.3, 0.0)
			var asiento := Vector3(0, 0.88, -0.18)
			var manubrio := Vector3(0, 0.98, 0.42)
			for par: Array in [[tra, pedal], [pedal, asiento], [asiento, tra], [asiento + Vector3(0, -0.1, 0.05), manubrio + Vector3(0, -0.12, 0)],
					[pedal, manubrio + Vector3(0, -0.15, 0)], [manubrio, del]]:
				MtzModelos._tubo(cap, par[0], par[1], 0.022, 0.022, 6, col, col)
			MtzModelos._tubo(cap, manubrio + Vector3(-0.27, 0, 0), manubrio + Vector3(0.27, 0, 0), 0.016, 0.016, 6, metal, metal)
			MtzVida.bola(cap, asiento + Vector3(0, 0.03, -0.02), Vector3(0.08, 0.03, 0.13), negro)
			# parrilla atrás con una jaba
			MtzModelos._caja(cap, tra + Vector3(0, 0.12, 0.05), Vector3(0.22, 0.02, 0.35), metal)
			if rng.randf() < 0.5:
				MtzModelos._caja(cap, tra + Vector3(0, 0.25, 0.05), Vector3(0.28, 0.22, 0.3), Color(0.9, 0.9, 0.85))
			for c: Vector3 in [del, tra]:
				var w := _rueda_fina(r, 0.018, 16, mat)
				w.position = c
				raiz.add_child(w)
				ruedas.append(w)
			jinetes.append(["", asiento + Vector3(0, -0.56, 0.36)])
		"moto":
			# moto eléctrica de las que hay ahora en Cuba: carenado de plástico, batería bajo el asiento
			var r := 0.27
			var del := Vector3(0, r, 0.62)
			var tra := Vector3(0, r, -0.58)
			# carenado trasero que cubre la batería, con su piloto rojo y la parrilla
			MtzVida.bola(cap, Vector3(0, 0.56, -0.3), Vector3(0.16, 0.17, 0.4), col)
			MtzModelos._caja(cap, Vector3(0, 0.44, -0.3), Vector3(0.3, 0.16, 0.62), col.darkened(0.12))
			MtzVida.bola(cap, Vector3(0, 0.6, -0.69), Vector3(0.09, 0.035, 0.025), Color(0.95, 0.12, 0.1))
			MtzModelos._caja(cap, Vector3(0, 0.75, -0.62), Vector3(0.26, 0.02, 0.22), negro)
			# asiento largo de dos plazas, con escalón para el de atrás
			MtzVida.bola(cap, Vector3(0, 0.76, -0.12), Vector3(0.15, 0.05, 0.2), negro)
			MtzVida.bola(cap, Vector3(0, 0.79, -0.42), Vector3(0.14, 0.055, 0.18), negro)
			# piso plano para los pies y escudo delantero con el faro
			MtzModelos._caja(cap, Vector3(0, 0.3, 0.12), Vector3(0.3, 0.05, 0.46), negro)
			MtzVida.bola(cap, Vector3(0, 0.62, 0.4), Vector3(0.19, 0.3, 0.07), col)
			MtzVida.bola(cap, Vector3(0, 0.98, 0.47), Vector3(0.12, 0.08, 0.07), col.lightened(0.08))
			MtzVida.bola(cap, Vector3(0, 0.99, 0.53), Vector3(0.07, 0.045, 0.02), Color(1.0, 0.98, 0.86))
			MtzVida.bola(cap, Vector3(-0.1, 0.7, 0.47), Vector3(0.025, 0.02, 0.012), Color(1.0, 0.65, 0.1))
			MtzVida.bola(cap, Vector3(0.1, 0.7, 0.47), Vector3(0.025, 0.02, 0.012), Color(1.0, 0.65, 0.1))
			# horquilla doble, guardafango, manubrio con puños y espejos
			for sx: float in [-0.06, 0.06]:
				MtzModelos._tubo(cap, Vector3(sx, 0.9, 0.5), del + Vector3(sx, 0, 0), 0.018, 0.016, 6, metal, metal)
			MtzVida.bola(cap, del + Vector3(0, 0.12, 0), Vector3(0.07, 0.05, 0.26), col, 0.5)
			MtzModelos._tubo(cap, Vector3(-0.33, 1.03, 0.43), Vector3(0.33, 1.03, 0.43), 0.016, 0.016, 6, metal, metal)
			for sx: float in [-0.33, 0.33]:
				MtzModelos._tubo(cap, Vector3(sx * 0.82, 1.03, 0.43), Vector3(sx, 1.03, 0.43), 0.022, 0.022, 6, negro, negro)
				MtzModelos._tubo(cap, Vector3(sx * 0.7, 1.03, 0.43), Vector3(sx * 0.85, 1.25, 0.4), 0.008, 0.008, 4, negro, negro)
				MtzVida.bola(cap, Vector3(sx * 0.87, 1.27, 0.4), Vector3(0.045, 0.03, 0.012), negro)
			# chapa y pata de apoyo
			MtzModelos._caja(cap, Vector3(0, 0.5, -0.74), Vector3(0.16, 0.08, 0.01), Color(0.95, 0.93, 0.85))
			MtzModelos._tubo(cap, Vector3(0.12, 0.3, -0.05), Vector3(0.2, 0.02, -0.1), 0.012, 0.012, 4, metal, metal)
			for c: Vector3 in [del, tra]:
				var w := _rueda_fina(r, 0.06, 5, mat)
				w.position = c
				raiz.add_child(w)
				ruedas.append(w)
			jinetes.append(["repartero" if rng.randf() < 0.6 else "", Vector3(0, 0.22, 0.1)])
			if rng.randf() < 0.45:
				jinetes.append(["repartero", Vector3(0, 0.28, -0.25)])
		"triciclo":
			# triciclo eléctrico de pasaje: el chofer delante y un banco con techo de lona detrás
			var r := 0.3
			var del := Vector3(0, r, 1.05)
			var lona: Color = [Color(0.15, 0.4, 0.8), Color(0.85, 0.15, 0.15), Color(0.95, 0.75, 0.1), Color(0.1, 0.55, 0.35)][rng.randi() % 4]
			MtzModelos._caja(cap, Vector3(0, 0.42, -0.2), Vector3(1.1, 0.08, 1.4), negro)
			MtzModelos._caja(cap, Vector3(0, 0.62, -0.3), Vector3(1.05, 0.3, 0.04), col)
			MtzModelos._caja(cap, Vector3(0, 0.46, -0.85), Vector3(1.1, 0.4, 0.06), col)
			for sx: float in [-0.54, 0.54]:
				MtzModelos._caja(cap, Vector3(sx, 0.62, -0.5), Vector3(0.04, 0.35, 0.7), col)
			MtzModelos._caja(cap, Vector3(0, 0.6, -0.6), Vector3(0.95, 0.06, 0.4), Color(0.25, 0.25, 0.28))   # banco
			for sx: float in [-0.52, 0.52]:
				for sz: float in [-0.85, 0.15]:
					MtzModelos._tubo(cap, Vector3(sx, 0.45, sz), Vector3(sx, 1.85, sz), 0.018, 0.018, 5, metal, metal)
			MtzModelos._caja(cap, Vector3(0, 1.88, -0.35), Vector3(1.2, 0.05, 1.25), lona)
			MtzModelos._caja(cap, Vector3(0, 1.8, 0.27), Vector3(1.2, 0.18, 0.02), lona.darkened(0.15))
			MtzModelos._caja(cap, Vector3(0, 1.8, -0.97), Vector3(1.2, 0.18, 0.02), lona.darkened(0.15))
			MtzModelos._caja(cap, Vector3(0, 0.35, 0.45), Vector3(0.22, 0.1, 0.9), col)   # chasis al frente
			MtzVida.bola(cap, Vector3(0, 0.8, 0.45), Vector3(0.14, 0.05, 0.2), negro)      # asiento del chofer
			MtzModelos._tubo(cap, Vector3(0, 1.05, 0.92), del, 0.025, 0.025, 6, metal, metal)
			MtzModelos._tubo(cap, Vector3(-0.3, 1.08, 0.88), Vector3(0.3, 1.08, 0.88), 0.018, 0.018, 6, negro, negro)
			MtzModelos._caja(cap, Vector3(0, 0.55, -0.25), Vector3(0.5, 0.18, 0.35), Color(0.15, 0.15, 0.17))   # baterías
			var w0 := _rueda_fina(r, 0.04, 6, mat)
			w0.position = del
			raiz.add_child(w0)
			ruedas.append(w0)
			for sx: float in [-0.62, 0.62]:
				var w := _rueda_fina(r, 0.045, 6, mat)
				w.position = Vector3(sx, r, -0.35)
				raiz.add_child(w)
				ruedas.append(w)
			jinetes.append(["", Vector3(0, 0.27, 0.78)])
			var pasaje := rng.randi_range(1, 2)
			for k in pasaje:
				jinetes.append(["viejo" if rng.randf() < 0.4 else "", Vector3(-0.22 + 0.44 * k if pasaje == 2 else 0.0, 0.07, -0.27)])
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 150.0
	raiz.add_child(mi)
	for j: Array in (jinetes if con_gente else []):
		var f := MtzPersonas.figura(j[0], rng.randi(), "Driving")
		if f:
			f.position = j[1]
			raiz.add_child(f)
	return raiz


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
	var so := MtzSombras.lote(b, [[Vector3(0, 0.05, media), caja.x * 0.62, 0.9, 1.0],
			[Vector3(0, 0.05, -media), caja.x * 0.62, 0.9, 1.0],
			[Vector3(0, 0.05, 0), caja.x * 0.6, caja.y * 0.6, 0.8]], 220.0, false)
	# oclusión justo debajo: el bajo del carro oscurece el suelo y cada rueda lo pisa
	var rx := caja.x * 0.4
	var rz := caja.z * 0.33
	var co := MtzSombras.contacto(b, [[Vector3(0, 0.056, 0), Vector3.BACK, caja.z * 0.5, caja.x * 0.5, 0.9],
			[Vector3(rx, 0.058, rz), Vector3.BACK, 0.2, 0.1, 1.0], [Vector3(-rx, 0.058, rz), Vector3.BACK, 0.2, 0.1, 1.0],
			[Vector3(rx, 0.058, -rz), Vector3.BACK, 0.2, 0.1, 1.0], [Vector3(-rx, 0.058, -rz), Vector3.BACK, 0.2, 0.1, 1.0]], 120.0, false)
	# sombra dura del sol: la caja del carro proyectada en el suelo (se recoloca al girar)
	var sol := MtzSombras.contacto(b, [[Vector3(0, 0.06, 0), Vector3.BACK, caja.z * 0.47, caja.x * 0.52, 0.6, true]], 160.0, false)
	if sol:
		sol.name = "SombraSol"
		sol.set_meta("alto", caja.y * 0.45)
		if _mat_contacto == null:
			_mat_contacto = MtzSombras.material().duplicate()
			_mat_contacto.set_shader_parameter("fuerza", 0.8)
		sol.material_override = _mat_contacto
	if co:
		if _mat_contacto == null:
			_mat_contacto = MtzSombras.material().duplicate()
			_mat_contacto.set_shader_parameter("fuerza", 0.8)
		co.material_override = _mat_contacto
	if so:
		if _mat_sombra == null:
			_mat_sombra = MtzSombras.material().duplicate()
			_mat_sombra.set_shader_parameter("fuerza", 0.62)
		so.material_override = _mat_sombra
	return b


func _poner(b: Node3D, p: Vector2, dir: Vector2) -> void:
	b.add_to_group("parqueado")   # quieto: entra en la luz horneada del suelo
	var y := MtzDatos.alt(p.x, p.y) + 0.12
	b.position = Vector3(p.x - _ox, y, p.y - _oz)
	b.rotation = Vector3(0, atan2(dir.x, dir.y), 0)
	_sol(b)


func _en(s: float) -> Array:
	s = fposmod(s, _total)
	var k := 0
	while k < _pts.size() - 1 and _acum[k + 1] < s:
		k += 1
	var a: Vector2 = _pts[k]
	var b: Vector2 = _pts[(k + 1) % _pts.size()]
	var t := (s - float(_acum[k])) / maxf(0.01, float(_acum[k + 1]) - float(_acum[k]))
	return [a.lerp(b, t), (b - a).normalized()]


static var _mat_humo: ShaderMaterial


## Penacho de humo detrás del carro. Partículas por CPU: funcionan igual en todos los teléfonos.
func _humo(largo: float, espeso: float, uso: float) -> CPUParticles3D:
	var h := CPUParticles3D.new()
	h.name = "Humo"
	h.position = Vector3(0.45, 0.32, -largo * 0.5 - 0.05)
	h.amount = 44
	h.lifetime = 2.8
	h.local_coords = false
	h.direction = Vector3(0, 0.2, -1)
	h.spread = 14.0
	h.initial_velocity_min = 0.35
	h.initial_velocity_max = 0.7
	h.gravity = Vector3(0, 0.42, 0)
	h.damping_min = 0.5
	h.damping_max = 0.9
	h.angle_min = 0.0
	h.angle_max = 360.0
	h.angular_velocity_min = -25.0
	h.angular_velocity_max = 25.0
	h.scale_amount_min = 0.38
	h.scale_amount_max = 0.55
	var crece := Curve.new()
	crece.add_point(Vector2(0, 0.25))
	crece.add_point(Vector2(0.4, 0.9))
	crece.add_point(Vector2(1, 2.2))
	h.scale_amount_curve = crece
	var g := Gradient.new()
	var gris := lerpf(0.82, 0.42, clampf(uso * espeso * 1.3, 0.0, 1.0))
	g.set_color(0, Color(gris * 0.9, gris * 0.9, gris * 0.92, 0.0))
	g.add_point(0.1, Color(gris, gris, gris * 1.03, 0.6 * espeso + 0.3))
	g.set_color(g.get_point_count() - 1, Color(gris + 0.15, gris + 0.15, gris + 0.17, 0.0))
	h.color_ramp = g
	var q := QuadMesh.new()
	q.size = Vector2(1.15, 1.15)
	if _mat_humo == null:
		# humo de verdad: cada partícula es una nube con ruido, no un disco liso; giran y se funden
		_mat_humo = ShaderMaterial.new()
		var sh := Shader.new()
		sh.code = """shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;
uniform sampler2D ruido : repeat_enable, filter_linear;
varying float semilla;
void vertex() {
	float esc = length(MODEL_MATRIX[0].xyz);
	mat4 m = mat4(INV_VIEW_MATRIX[0], INV_VIEW_MATRIX[1], INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
	float a = INSTANCE_CUSTOM.x;
	VERTEX.xy = mat2(vec2(cos(a), sin(a)), vec2(-sin(a), cos(a))) * VERTEX.xy;
	MODELVIEW_MATRIX = VIEW_MATRIX * m * mat4(vec4(esc, 0, 0, 0), vec4(0, esc, 0, 0), vec4(0, 0, esc, 0), vec4(0, 0, 0, 1));
	semilla = fract(float(INSTANCE_ID) * 0.6180339);
}
void fragment() {
	vec2 q = UV * 2.0 - 1.0;
	float r = length(q);
	float n = texture(ruido, UV * 0.7 + vec2(semilla * 3.1, semilla * 1.7) + TIME * 0.03).r;
	float n2 = texture(ruido, UV * 1.6 - vec2(semilla, TIME * 0.05)).r;
	float nube = smoothstep(0.12, 0.7, n * 0.65 + n2 * 0.35 + (0.6 - r) * 0.9);
	ALBEDO = COLOR.rgb * (0.85 + 0.25 * n2);
	ALPHA = COLOR.a * nube * (1.0 - smoothstep(0.6, 1.0, r));
}"""
		_mat_humo.shader = sh
		var nt := NoiseTexture2D.new()
		nt.width = 128
		nt.height = 128
		nt.seamless = true
		var fn := FastNoiseLite.new()
		fn.frequency = 0.035
		fn.fractal_octaves = 4
		nt.noise = fn
		_mat_humo.set_shader_parameter("ruido", nt)
	q.material = _mat_humo
	h.mesh = q
	h.visibility_aabb = AABB(Vector3(-3, -1, -6), Vector3(6, 4, 8))
	return h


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
		var v: float = c.get("vel", VEL)
		if nc > 1 and hueco < HUECO:
			v = 0.0
		var b: AnimatableBody3D = c["cuerpo"]
		var r := _en(float(c["s"]) + c["largo"] * 0.5 + 2.2)
		# se para si hay alguien delante en el carril
		var delante: Vector2 = r[0]
		var yo_l := to_local(yo)
		if Vector2(yo_l.x + _ox, yo_l.z + _oz).distance_to(delante) < 2.6:
			v = 0.0
		var h := b.get_node_or_null("Humo") as CPUParticles3D
		if h:
			# al arrancar después de parar suelta una bocanada más negra
			var antes: float = c.get("v_antes", 1.0)
			c["bocanada"] = 1.2 if v > 0.0 and antes == 0.0 else maxf(0.0, float(c.get("bocanada", 0.0)) - delta)
			h.speed_scale = 1.0 + float(c["bocanada"]) * 1.5
			h.emitting = b.global_position.distance_to(yo) < 45.0
			c["v_antes"] = v
		var mot: AudioStreamPlayer3D = c.get("motor")
		if mot:
			var oye := b.global_position.distance_to(yo) < 28.0
			if oye and not mot.playing:
				mot.play(randf() * 1.5)
			elif not oye and mot.playing:
				mot.stop()
			mot.pitch_scale = lerpf(mot.pitch_scale, 0.85 if v == 0.0 else 1.12, minf(1.0, delta * 2.0))
		# claxon: si alguien le tapa el paso más de un segundo, toca (y no vuelve a tocar en un rato)
		if v == 0.0 and Vector2(yo_l.x + _ox, yo_l.z + _oz).distance_to(delante) < 2.6:
			c["tapado"] = float(c.get("tapado", 0.0)) + delta
			if float(c["tapado"]) > 1.2 and float(c.get("pito_t", 0.0)) <= 0.0:
				var pito := MtzSonido.fuente(b, "claxon", -2.0, 40.0, Vector3(0, 0.8, 1.5), false, true)
				if pito:
					pito.finished.connect(pito.queue_free)
				c["pito_t"] = 5.0
		else:
			c["tapado"] = 0.0
		c["pito_t"] = maxf(0.0, float(c.get("pito_t", 0.0)) - delta)
		c["s"] = float(c["s"]) + v * delta
		for r_mi: Node3D in c["ruedas"]:
			r_mi.rotation.x -= v * delta / float(c["radio"])
		var e := _en(float(c["s"]))
		var p: Vector2 = e[0]
		var d: Vector2 = e[1]
		var y := MtzDatos.alt(p.x, p.y) + 0.12
		b.position = Vector3(p.x - _ox, y, p.y - _oz)
		b.rotation.y = lerp_angle(b.rotation.y, atan2(d.x, d.y), minf(1.0, delta * 5.0))
		_sol(b)


static func _sol(b: Node3D) -> void:
	var s := b.get_node_or_null("SombraSol") as Node3D
	if s:
		var off: Vector3 = MtzSombras.SOL_SUELO * float(s.get_meta("alto"))
		s.position = Basis(Vector3.UP, b.rotation.y).inverse() * off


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
	# valores para el asfalto gris medio medido en las fotos de 2026 (con los de antes, del asfalto
	# claro, los parches salían como rombos blancos)
	var hueco := Color(0.11, 0.11, 0.11)
	var borde := Color(0.2, 0.195, 0.19)
	var parche := Color(0.17, 0.17, 0.175)   # el parche nuevo solo un poco más oscuro que el asfalto viejo
	var hoyos: Array = []
	var hueco_cap := MtzCapa.new()
	# baches fijos del tramo de prueba frente a la sede (Milanés y Santa Teresa)
	for fijo: Vector4 in [Vector4(-117.5, 73.4, 0.6, 1.0), Vector4(-127.0, 74.8, 0.42, 2.5), Vector4(-140.2, 60.0, 0.5, 4.0),
			Vector4(-109.0, 75.6, 0.35, 5.5)]:
		hoyos.append(fijo)
		_hoyo(hueco_cap, Vector2(fijo.x, fijo.y), fijo.z, fijo.w, rng)
	var s := 3.0
	while s < _total:
		var e := _en(s)
		var p: Vector2 = e[0]
		var d: Vector2 = e[1]
		var lado := Vector2(-d.y, d.x)
		var tipo := rng.randf()
		var q := p + lado * rng.randf_range(-1.6, 1.6)
		var y := MtzDatos.alt(q.x, q.y) + 0.135
		if tipo < 0.5 and hoyos.size() < 16:
			# bache de verdad: el asfalto se recorta y debajo va el hueco con su borde roto
			var r := rng.randf_range(0.3, 0.75)
			var sem := rng.randf() * 6.28
			hoyos.append(Vector4(q.x, q.y, r, sem))
			_hoyo(hueco_cap, q, r, sem, rng)
		elif tipo < 0.5:
			var r := rng.randf_range(0.28, 0.7)
			_mancha(cap, q, y, r * 1.25, d, rng, borde)
			_mancha(cap, q, y + 0.004, r, d, rng, hueco)
		elif tipo < 0.8:
			# parche de asfalto más nuevo: mancha irregular algo más oscura, no un rectángulo
			_mancha(cap, q, y - 0.002, rng.randf_range(0.6, 1.1), d, rng, parche)
		s += rng.randf_range(5.0, 12.0)
	var asf: ShaderMaterial = MtzMat.m.get("asfalto")
	if asf and not hoyos.is_empty():
		var arr := PackedVector4Array()
		arr.resize(16)
		for k in hoyos.size():
			arr[k] = hoyos[k]
		asf.set_shader_parameter("baches", arr)
		asf.set_shader_parameter("n_baches", hoyos.size())
		var mh := MeshInstance3D.new()
		var amh := ArrayMesh.new()
		amh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, hueco_cap.arrays())
		mh.mesh = amh
		mh.material_override = MtzMat.comic(null, 1.0, Color(1, 1, 1))
		mh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mh.name = "Baches"
		add_child(mh)
	if cap.vacia():
		return
	var mi := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)


## Hueco de un bache bajo el asfalto recortado: borde de asfalto roto que cae, paredes de
## base de piedra, fondo de tierra y piedras sueltas, a veces con un charco.
func _hoyo(cap: MtzCapa, q: Vector2, r: float, sem: float, rng: RandomNumberGenerator) -> void:
	var y := MtzDatos.alt(q.x, q.y)
	var n := 22
	var prof := rng.randf_range(0.1, 0.12)
	var top := y + 0.13
	var fondo := top - prof
	var asf := Color(0.34, 0.34, 0.35)
	var base := Color(0.3, 0.3, 0.3)
	var tierra := Color(0.16, 0.155, 0.15)
	var agua := rng.randf() < 0.35
	var anillos := [[1.1, top + 0.002, asf * 1.05], [1.0, top + 0.01, asf], [0.97, top - 0.03, asf * 0.5],
			[0.88, top - prof * 0.6, base * 0.7], [0.72, fondo, tierra]]
	var o := Vector3(q.x - _ox, 0, q.y - _oz)
	var ids: Array = []
	for an: Array in anillos:
		var fila := []
		for k in n:
			var a := TAU * k / n
			var rr := r * (1.0 + 0.22 * sin(a * 3.0 + sem) + 0.12 * sin(a * 5.0 + sem * 2.3) + 0.06 * sin(a * 9.0 + sem * 4.1))
			rr *= float(an[0]) * (1.0 + (rng.randf() - 0.5) * 0.06)
			var p := o + Vector3(cos(a) * rr, float(an[1]) - y + y, sin(a) * rr)
			var col: Color = an[2]
			col = col.darkened(rng.randf() * 0.12)
			fila.append(cap.punto(p, Vector3.UP, col, Vector2.ZERO))
		ids.append(fila)
	for f in anillos.size() - 1:
		for k in n:
			var a0: int = ids[f][k]
			var a1: int = ids[f][(k + 1) % n]
			var b1: int = ids[f + 1][(k + 1) % n]
			var b0: int = ids[f + 1][k]
			var nor := (cap.v[a0] - cap.v[b0]).normalized()
			cap.quad_n(a0, a1, b1, b0, (Vector3(cap.v[b0].x - o.x, 0, cap.v[b0].z - o.z).normalized() * -0.6 + Vector3.UP).normalized() if nor.y > 0.0 else Vector3.UP)
	# fondo
	var cen := cap.punto(o + Vector3(0, fondo - 0.005, 0), Vector3.UP, tierra * 0.85, Vector2.ZERO)
	for k in n:
		cap.tri_n(cen, ids[4][k], ids[4][(k + 1) % n], Vector3.UP)
	if agua:
		var ag := Color(0.2, 0.26, 0.32)
		var c2 := cap.punto(o + Vector3(0, fondo + 0.02, 0), Vector3.UP, ag, Vector2.ZERO)
		var fila2 := []
		for k in n:
			var a := TAU * k / n
			fila2.append(cap.punto(o + Vector3(cos(a) * r * 0.62, fondo + 0.02, sin(a) * r * 0.55), Vector3.UP, ag.lightened(0.1), Vector2.ZERO))
		for k in n:
			cap.tri_n(c2, fila2[k], fila2[(k + 1) % n], Vector3.UP)
	# piedras sueltas en el fondo y trozos de asfalto en el borde
	# grietas que salen del borde
	for k in rng.randi_range(3, 6):
		var a := rng.randf() * TAU
		var p0 := o + Vector3(cos(a) * r, top + 0.006, sin(a) * r)
		var largo := rng.randf_range(0.3, 0.9)
		var p1 := p0 + Vector3(cos(a + rng.randf_range(-0.4, 0.4)) * largo, 0, sin(a + rng.randf_range(-0.4, 0.4)) * largo)
		var lado := Vector3(-(p1 - p0).z, 0, (p1 - p0).x).normalized() * 0.012
		var g := Color(0.16, 0.16, 0.17)
		cap.quad_n(cap.punto(p0 - lado, Vector3.UP, g, Vector2.ZERO), cap.punto(p1, Vector3.UP, g, Vector2.ZERO),
				cap.punto(p1, Vector3.UP, g, Vector2.ZERO), cap.punto(p0 + lado, Vector3.UP, g, Vector2.ZERO), Vector3.UP)
	for k in rng.randi_range(10, 18):
		var a := rng.randf() * TAU
		var d := rng.randf() * r * (0.7 if k % 3 else 1.15)
		var hh := fondo + 0.012 if d < r * 0.75 else top + 0.005
		var t := rng.randf_range(0.025, 0.06)
		MtzModelos._caja(cap, o + Vector3(cos(a) * d, hh, sin(a) * d), Vector3(t, t * 0.6, t * 0.8), (base if d < r * 0.75 else asf).darkened(rng.randf() * 0.2))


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
