class_name MtzCiudad
extends Node3D
## Carga Matanzas por teselas de 256 m alrededor del jugador.
## Cada tesela se calcula en otro hilo y se monta aquí cuando está lista, para no trabar el juego.

signal tesela_lista(clave: Vector2i)

const CARGAR := 430.0
const SOLTAR := 640.0

var objetivo: Node3D
var teselas := {}
var _cola: Array[Vector2i] = []
var _tarea := -1
var _clave_tarea := Vector2i.ZERO
var _caja := {}
var _ultimo_centro := Vector2i(999999, 999999)
var _pos := Vector3.ZERO


func _ready() -> void:
	MtzDatos.cargar()
	MtzMat.preparar()
	MtzModelos.preparar()


func clave_de(p: Vector3) -> Vector2i:
	return Vector2i(floori(p.x / MtzDatos.TES), floori(p.z / MtzDatos.TES))


## Construye ya, sin hilos, las teselas alrededor de un punto (para la primera imagen).
func precargar(p: Vector3, radio := 1) -> void:
	var c := clave_de(p)
	for dz in range(-radio, radio + 1):
		for dx in range(-radio, radio + 1):
			var k := c + Vector2i(dx, dz)
			if not teselas.has(k):
				_montar(MtzTesela.construir(k.x, k.y))


func pendientes() -> int:
	return _cola.size() + (1 if _tarea >= 0 else 0)


func _process(_delta: float) -> void:
	_pos = objetivo.global_position if is_instance_valid(objetivo) else _pos
	var c := clave_de(_pos)
	if c != _ultimo_centro:
		_ultimo_centro = c
		_actualizar()
	if _tarea >= 0 and WorkerThreadPool.is_task_completed(_tarea):
		WorkerThreadPool.wait_for_task_completion(_tarea)
		_tarea = -1
		var r: Dictionary = _caja.get("r", {})
		_caja = {}
		if not r.is_empty() and teselas.get(_clave_tarea) == null and _distancia(_clave_tarea) < SOLTAR:
			_montar(r)
		else:
			teselas.erase(_clave_tarea)
	if _tarea < 0 and not _cola.is_empty():
		_cola.sort_custom(func(a: Vector2i, b: Vector2i) -> bool: return _distancia(a) < _distancia(b))
		var k: Vector2i = _cola.pop_front()
		if _distancia(k) > CARGAR + 60.0:
			teselas.erase(k)
			return
		_clave_tarea = k
		var caja := {}
		_caja = caja
		_tarea = WorkerThreadPool.add_task(func() -> void: caja["r"] = MtzTesela.construir(k.x, k.y), false, "tesela")


func _distancia(k: Vector2i) -> float:
	var t := MtzDatos.TES
	var cx := clampf(_pos.x, k.x * t, (k.x + 1) * t)
	var cz := clampf(_pos.z, k.y * t, (k.y + 1) * t)
	return Vector2(_pos.x - cx, _pos.z - cz).length()


func _actualizar() -> void:
	var c := clave_de(_pos)
	var rad := ceili(CARGAR / MtzDatos.TES)
	for dz in range(-rad, rad + 1):
		for dx in range(-rad, rad + 1):
			var k := c + Vector2i(dx, dz)
			if teselas.has(k):
				continue
			if _distancia(k) < CARGAR:
				teselas[k] = null
				_cola.append(k)
	for k in teselas.keys():
		var n = teselas[k]
		if n != null and _distancia(k) > SOLTAR:
			(n as Node3D).queue_free()
			teselas.erase(k)


# ---------------------------------------------------------------- montaje

func _montar(r: Dictionary) -> void:
	var k := Vector2i(r["tx"], r["tz"])
	var raiz := Node3D.new()
	raiz.name = "T_%d_%d" % [k.x, k.y]
	raiz.position = Vector3(r["ox"], 0, r["oz"])
	add_child(raiz)
	teselas[k] = raiz
	_malla(raiz, r["terreno"], "terreno", false)
	_malla(raiz, r["agua"], "agua", false)
	for capa in ["asfalto", "adoquin", "tierra", "losa", "acera", "puente", "via"]:
		_malla(raiz, r["calle_" + capa], capa, capa == "puente")
	_malla(raiz, r["muros"], "fachada", true)
	_malla(raiz, r["techos"], "azotea", false)
	if r.has("relieve"):
		_malla(raiz, r["relieve"], "liso", true)
	# colisiones
	var cuerpo := StaticBody3D.new()
	raiz.add_child(cuerpo)
	_forma(cuerpo, (r["terreno"] as MtzCapa).caras())
	_forma(cuerpo, r["col_edificios"])
	_forma(cuerpo, r["col_aceras"])
	_forma(cuerpo, r["col_puentes"])
	# repetidos
	var arboles: Array = r["arboles"]
	var laurel: Array = []
	var flamboyan: Array = []
	for t in arboles:
		var tt: Transform3D = t
		if MtzTesela.hash2(tt.origin.x + r["ox"], tt.origin.z + r["oz"], 31) < 0.18:
			flamboyan.append(tt)
		else:
			laurel.append(tt)
	_multi(raiz, "palma", r["palmas"], 300.0, true)
	_multi(raiz, "laurel", laurel, 280.0, true)
	_multi(raiz, "flamboyan", flamboyan, 280.0, true)
	_multi(raiz, "poste", r["postes"], 160.0, false)
	var tq: Array = r["tanques"]
	if not tq.is_empty():
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.mesh = MtzModelos.mallas["tanque"]
		mm.instance_count = tq.size()
		for i in tq.size():
			mm.set_instance_transform(i, tq[i][0])
			var ty: float = tq[i][1]
			var col := Color(0.12, 0.12, 0.13) if ty < 0.55 else (Color(0.2, 0.36, 0.62) if ty < 0.8 else Color(0.78, 0.76, 0.72))
			mm.set_instance_color(i, col)
		var mi := MultiMeshInstance3D.new()
		mi.multimesh = mm
		mi.visibility_range_end = 170.0
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		raiz.add_child(mi)
	if k == clave_de(Vector3(-88, 0, 32)):
		MtzLibertad.montar(raiz, Vector3(r["ox"], 0, r["oz"]))
	if k == clave_de(Vector3(48, 0, 120)):
		MtzAlrededores.montar(raiz, Vector3(r["ox"], 0, r["oz"]))
	MtzSecretos.montar(raiz, k, float(r["ox"]), float(r["oz"]), self)
	tesela_lista.emit(k)


func _malla(raiz: Node3D, cap: MtzCapa, mat: String, sombra: bool) -> void:
	if cap == null or cap.vacia():
		return
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	var mi := MeshInstance3D.new()
	mi.mesh = am
	mi.material_override = MtzMat.m[mat]
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sombra else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	raiz.add_child(mi)


func _forma(cuerpo: StaticBody3D, caras: PackedVector3Array) -> void:
	if caras.is_empty():
		return
	var s := ConcavePolygonShape3D.new()
	s.backface_collision = true
	s.set_faces(caras)
	var cs := CollisionShape3D.new()
	cs.shape = s
	cuerpo.add_child(cs)


func _multi(raiz: Node3D, malla: String, lista: Array, hasta: float, sombra: bool) -> void:
	if lista.is_empty():
		return
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = MtzModelos.mallas[malla]
	mm.instance_count = lista.size()
	for i in lista.size():
		mm.set_instance_transform(i, lista[i])
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.visibility_range_end = hasta
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sombra else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	raiz.add_child(mi)
