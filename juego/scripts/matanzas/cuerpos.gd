class_name MtzCuerpos
## Cuerpos de la gente hechos con MakeHuman (CC0): hombre, mujer, viejo, vieja, gordo, gorda,
## niño y niña, cada uno con sus proporciones. Usan los mismos huesos DEF-* que el maniquí de la
## Universal Animation Library, así que bailan, caminan y se sientan con sus animaciones.
## Cada cuerpo lleva su copia de la biblioteca con la cadera a su altura.

const CARPETA := "res://recursos/modelos/personas/cuerpos/"
const ANIMS := "res://recursos/modelos/personas/persona.gltf"
const CADERA_UAL := 0.917


# medidas de cada cuerpo (cadera, cabeza frente al maniquí): las escribe herramientas/blender/humanos.py
static var _tabla := {}
static var _escenas := {}


static func tabla() -> Dictionary:
	if _tabla.is_empty():
		_tabla = JSON.parse_string(FileAccess.get_file_as_string(CARPETA + "cuerpos.json"))
	return _tabla
static var _bibliotecas := {}
static var _base: AnimationLibrary = null


static func hay() -> bool:
	return ResourceLoader.exists(CARPETA + "hombre.glb")


static func elegir(rng: RandomNumberGenerator, tipo: String, mujer: bool, nino: bool) -> String:
	var t := tabla()
	var de := func(base: String) -> String:
		# entre las variantes de un cuerpo (hombre, hombre2, hombre3...), una al azar
		var op: Array = []
		for k: String in t.keys():
			if k == base or (k.begins_with(base) and k.substr(base.length()).is_valid_int()):
				op.append(k)
		return op[rng.randi() % op.size()] if not op.is_empty() else base
	if nino:
		return de.call("nina" if mujer else "nino")
	match tipo:
		"viejo":
			return de.call("viejo")
		"dirigente":
			return "gordo"
		"vagabundo":
			return de.call("viejo") if rng.randf() < 0.5 else de.call("hombre")
		"artista":
			return de.call("mujer")
	var r := rng.randf()
	if mujer:
		if r < 0.16:
			return de.call("vieja")
		if r < 0.3:
			return "gorda"
		return de.call("mujer")
	if r < 0.14:
		return de.call("viejo")
	if r < 0.27:
		return "gordo"
	return de.call("hombre")


## Un cuerpo listo, con su AnimationPlayer y la biblioteca de animaciones a su altura.
static func nuevo(nombre: String) -> Node3D:
	if not _escenas.has(nombre):
		_escenas[nombre] = load(CARPETA + nombre + ".glb")
	var n: Node3D = (_escenas[nombre] as PackedScene).instantiate()
	for sk in n.find_children("*", "Skeleton3D", true, false):
		sk.set_meta("cabeza", tabla()[nombre]["cabeza"])
	_niveles_detalle(n, nombre)
	n.set_meta("cadera", float(tabla()[nombre]["cadera"]) / CADERA_UAL)
	var ap := AnimationPlayer.new()
	ap.name = "AnimationPlayer"
	n.add_child(ap)
	var sks := n.find_children("*", "Skeleton3D", true, false)
	ap.add_animation_library("", _biblioteca(nombre, sks[0] if not sks.is_empty() else null))
	if _sentado.has(nombre):
		n.set_meta("sentado", _sentado[nombre])   # desplazamiento del Rig para que la cadera caiga en el asiento
	return n
static var _sentado := {}


## Niveles de detalle de cada cuerpo: de cerca el cuerpo entero (10 mil triángulos), a media
## distancia una cuarta parte y lejos una octava parte. Los índices salen de los niveles que el
## importador ya generó; el renderizador del teléfono no los usa solo con mallas con esqueleto.
const LOD_CERCA := 9.0
const LOD_MEDIO := 26.0
static var _mallas_lod := {}
static func _niveles_detalle(n: Node3D, nombre: String) -> void:
	for m in n.find_children("*", "MeshInstance3D", true, false):
		var mi := m as MeshInstance3D
		if mi.mesh == null or mi.skin == null:
			continue
		var clave := nombre + "/" + String(mi.name)
		if not _mallas_lod.has(clave):
			_mallas_lod[clave] = [_malla_lod(mi.mesh, 1), _malla_lod(mi.mesh, 2)]
		var lods: Array = _mallas_lod[clave]
		if lods[0] == null:
			continue
		mi.set_meta("lod_rango", Vector2(0.0, LOD_CERCA))
		var rangos := [Vector2(LOD_CERCA, LOD_MEDIO), Vector2(LOD_MEDIO, -1.0)]
		for k in 2:
			if lods[k] == null:
				continue
			var copia := MeshInstance3D.new()
			copia.name = String(mi.name) + "Lejos" + str(k + 1)
			copia.mesh = lods[k]
			copia.skin = mi.skin
			mi.get_parent().add_child(copia)
			copia.transform = mi.transform
			copia.skeleton = copia.get_path_to(mi.get_node(mi.skeleton)) if not mi.skeleton.is_empty() else NodePath("..")
			copia.set_meta("lod_rango", rangos[k])


## Una malla con los mismos vértices (huesos, pesos, UV) y los índices de un nivel de detalle.
static func _malla_lod(m: Mesh, nivel: int) -> ArrayMesh:
	var am := ArrayMesh.new()
	for si in m.get_surface_count():
		var d := RenderingServer.mesh_get_surface(m.get_rid(), si)
		var lods: Array = d.get("lods", [])
		if lods.size() <= nivel:
			return null
		var arr := m.surface_get_arrays(si)
		var nv: int = (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()
		var datos: PackedByteArray = lods[nivel]["index_data"]
		var idx := PackedInt32Array()
		if nv <= 65535:
			idx.resize(datos.size() / 2)
			for i in idx.size():
				idx[i] = datos.decode_u16(i * 2)
		else:
			idx = datos.to_int32_array()
		arr[Mesh.ARRAY_INDEX] = idx
		var fl: int = m.surface_get_format(si) & Mesh.ARRAY_FLAG_USE_8_BONE_WEIGHTS
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr, [], {}, fl)
		am.surface_set_material(si, m.surface_get_material(si))
	return am


## Altura de la cadera y del arranque del muslo en reposo (espacio del esqueleto).
static func _alturas(sk: Skeleton3D) -> Vector2:
	var h := sk.find_bone("DEF-hips")
	var t := sk.find_bone("DEF-thigh.L")
	if h < 0 or t < 0:
		return Vector2.ZERO
	return Vector2(sk.get_bone_global_rest(h).origin.y, sk.get_bone_global_rest(t).origin.y)
static var _ual := Vector2.ZERO
static var _rest_ual := {}


## El Idle del maniquí UAL está en guardia: pies a más de medio metro y rodillas dobladas 24°,
## que en estos cuerpos se lee como gente agachada, en postura de cangrejo. En las poses de pie
## se llevan las piernas casi al reposo (rectas, pies bajo la cadera) y la cadera sube lo mismo.
const ENDEREZA := 0.8
static func _enderezar(a: Animation, sk: Skeleton3D, cadera_reposo: float) -> void:
	for i in a.get_track_count():
		var hueso := str(a.track_get_path(i)).get_slice(":", 1)
		var es_pierna := hueso.begins_with("DEF-thigh") or hueso.begins_with("DEF-shin") or hueso.begins_with("DEF-foot") or hueso.begins_with("DEF-toe")
		if a.track_get_type(i) == Animation.TYPE_ROTATION_3D and es_pierna:
			var b := sk.find_bone(hueso)
			if b < 0:
				continue
			var q0 := sk.get_bone_rest(b).basis.get_rotation_quaternion()
			for k in a.track_get_key_count(i):
				var q: Quaternion = a.track_get_key_value(i, k)
				a.track_set_key_value(i, k, q.slerp(q0, ENDEREZA).normalized())
		elif a.track_get_type(i) == Animation.TYPE_POSITION_3D and hueso == "DEF-hips":
			for k in a.track_get_key_count(i):
				var v: Vector3 = a.track_get_key_value(i, k)
				v.z = lerpf(v.z, cadera_reposo - 0.006, ENDEREZA)
				a.track_set_key_value(i, k, v)


## Giro de reposo global de cada hueso y el nombre de su padre.
static func _rest_global(sk: Skeleton3D) -> Dictionary:
	var d := {}
	for b in sk.get_bone_count():
		var pa := sk.get_bone_parent(b)
		d[sk.get_bone_name(b)] = [sk.get_bone_global_rest(b).basis.get_rotation_quaternion(), sk.get_bone_name(pa) if pa >= 0 else ""]
	return d


static func _biblioteca(nombre: String, sk: Skeleton3D = null) -> AnimationLibrary:
	if _bibliotecas.has(nombre):
		return _bibliotecas[nombre]
	if _base == null:
		var m: Node = (load(ANIMS) as PackedScene).instantiate()
		var ap: AnimationPlayer = m.find_children("*", "AnimationPlayer", true, false)[0]
		_base = ap.get_animation_library("")
		for usk in m.find_children("*", "Skeleton3D", true, false):
			_ual = _alturas(usk)
			_rest_ual = _rest_global(usk)
		m.free()
	var f: float = float(tabla()[nombre]["cadera"]) / CADERA_UAL
	# la cadera de las animaciones se lleva al largo de la pierna de este cuerpo, no a la altura de
	# su pelvis: si no, los cuerpos con la pelvis más alta que el muslo quedan con las rodillas
	# dobladas, como agachados
	var cuerpo := _alturas(sk) if sk else Vector2.ZERO
	var por_pierna := cuerpo.y > 0.1 and _ual.y > 0.1
	var fp := cuerpo.y / _ual.y if por_pierna else f
	var off_u := _ual.x - _ual.y
	var off_c := cuerpo.x - cuerpo.y
	if por_pierna:
		var z_sent := (0.5415 - off_u) * fp + off_c
		_sentado[nombre] = Vector3(0, 0.5415 - z_sent, 0.3315 * (1.0 - fp) * -1.0)
	# las animaciones vienen del maniquí UAL; los huesos de este cuerpo tienen otro reposo (otra
	# orientación de ejes). Cada giro se pasa por el reposo global de los dos esqueletos para que la
	# pose quede igual en el mundo: q_cuerpo = A(padre) * q_ual * B(hueso). Sin esto las piernas
	# quedaban abiertas, como agachados.
	var rb: Dictionary = _rest_global(sk) if sk else {}
	var lib := AnimationLibrary.new()
	for an in _base.get_animation_list():
		var a: Animation = _base.get_animation(an).duplicate(true)
		var i := a.get_track_count() - 1
		while i >= 0:
			if a.track_get_type(i) == Animation.TYPE_POSITION_3D:
				var hueso := str(a.track_get_path(i)).get_slice(":", 1)
				if hueso == "DEF-hips" or hueso == "root":
					for k in a.track_get_key_count(i):
						var v: Vector3 = a.track_get_key_value(i, k)
						if por_pierna and hueso == "DEF-hips":
							# z es la altura (la raíz va girada): muslo a escala, y encima el tramo cadera-muslo propio
							v = Vector3(v.x * fp, v.y * fp, (v.z - off_u) * fp + off_c)
						else:
							v *= fp
						a.track_set_key_value(i, k, v)
				else:
					# cada cuerpo tiene sus propios largos de hueso: solo giran
					a.remove_track(i)
			elif a.track_get_type(i) == Animation.TYPE_ROTATION_3D and not rb.is_empty():
				var hueso := str(a.track_get_path(i)).get_slice(":", 1)
				if rb.has(hueso) and _rest_ual.has(hueso):
					var pa: String = _rest_ual[hueso][1]
					var qa := Quaternion.IDENTITY
					if pa != "" and rb.has(pa) and _rest_ual.has(pa):
						qa = (rb[pa][0] as Quaternion).inverse() * (_rest_ual[pa][0] as Quaternion)
					var qb := (_rest_ual[hueso][0] as Quaternion).inverse() * (rb[hueso][0] as Quaternion)
					for k in a.track_get_key_count(i):
						var q: Quaternion = a.track_get_key_value(i, k)
						a.track_set_key_value(i, k, (qa * q * qb).normalized())
			elif a.track_get_type(i) == Animation.TYPE_SCALE_3D:
				a.remove_track(i)
			i -= 1
		if not rb.is_empty() and (an.begins_with("Idle") or an == "Spell_Simple_Idle"):
			_enderezar(a, sk, cuerpo.x)
		lib.add_animation(an, a)
	_bibliotecas[nombre] = lib
	return lib
