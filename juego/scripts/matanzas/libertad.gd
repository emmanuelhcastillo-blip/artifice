class_name MtzLibertad
extends RefCounted
## Parque de la Libertad, reconstruido sobre OpenStreetMap: senderos, bancos, faroles, árboles,
## la fuente de Leda y el pedestal de José Martí. El monumento se modela aparte (fase 2).

const BANCO := "res://recursos/modelos/painted_wooden_bench/painted_wooden_bench.gltf"


static func montar(raiz: Node3D, origen: Vector3) -> void:
	var d := MtzDatos.libertad
	if d.is_empty():
		return
	var ox := origen.x
	var oz := origen.z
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
		MtzTesela._cinta(losa, den, 3.0, ox, oz, 0.13, Color(1.0, 0.97, 0.92), false, 0.08)
	if not losa.vacia():
		var mi := MeshInstance3D.new()
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, losa.arrays())
		mi.mesh = am
		mi.material_override = MtzMat.m["losa"]
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		raiz.add_child(mi)
	# bancos mirando al centro del parque
	var banco_malla := _primera_malla(BANCO)
	var bancos: Array = []
	for b in d.get("bancos", []):
		var p := Vector2(b[0], b[1])
		var hacia := (centro - p).normalized()
		var bas := Basis(Vector3.UP, atan2(hacia.x, hacia.y))
		bancos.append(Transform3D(bas, Vector3(p.x - ox, MtzDatos.alt(p.x, p.y) + 0.12, p.y - oz)))
	if banco_malla:
		_multi(raiz, banco_malla, bancos, 120.0)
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
	_multi(raiz, MtzModelos.mallas["palma"], palmas, 300.0)
	_multi(raiz, MtzModelos.mallas["laurel"], laureles, 300.0)
	# pedestales y letreros
	var granito := StandardMaterial3D.new()
	granito.albedo_texture = load("res://recursos/texturas/acera/color.jpg")
	granito.albedo_color = Color(0.86, 0.84, 0.8)
	granito.uv1_triplanar = true
	granito.uv1_scale = Vector3.ONE * 0.6
	for e in d.get("estatuas", []):
		var x: float = e["x"]
		var z: float = e["z"]
		var alto: float = float(e.get("alto", 3.0))
		var y := MtzDatos.alt(x, z)
		var cuerpo := StaticBody3D.new()
		cuerpo.position = Vector3(x - ox, y, z - oz)
		raiz.add_child(cuerpo)
		var escalones := [[4.2, 0.3], [3.4, 0.3], [2.2, alto * 0.45], [1.7, 0.35]]
		var h := 0.0
		for es in escalones:
			var lado: float = es[0]
			var alt_e: float = es[1]
			var mi := MeshInstance3D.new()
			var bm := BoxMesh.new()
			bm.size = Vector3(lado, alt_e, lado)
			mi.mesh = bm
			mi.material_override = granito
			mi.position.y = h + alt_e * 0.5
			cuerpo.add_child(mi)
			var cs := CollisionShape3D.new()
			var bs := BoxShape3D.new()
			bs.size = bm.size
			cs.shape = bs
			cs.position = mi.position
			cuerpo.add_child(cs)
			h += alt_e
		var cartel := Label3D.new()
		cartel.text = str(e.get("nombre", "")).replace("🦢", "").strip_edges()
		cartel.font_size = 64
		cartel.pixel_size = 0.006
		cartel.modulate = Color(0.25, 0.2, 0.12)
		cartel.outline_size = 0
		cartel.position = Vector3(0, 0.6 + alto * 0.2, 1.11)
		cuerpo.add_child(cartel)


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


static func _multi(raiz: Node3D, malla: Mesh, lista: Array, hasta: float) -> void:
	if lista.is_empty() or malla == null:
		return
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
