class_name MtzSombras
extends RefCounted
## Sombras de contacto en el suelo para árboles, bancos, faroles y personas. Un solo lote de
## óvalos por grupo de objetos: casi no cuesta nada y se ve también en calidad mínima.
## El óvalo se corre hacia donde cae la luz del sol, según la altura de lo que lo proyecta.

## Mismo ángulo que la luz del mundo (mundo_matanzas.gd: -38°, -35°, sol de la tarde).
const SOL := Vector3(-38.0, -35.0, 0.0)
## Con sombras reales encendidas, las de árboles y bancos se esconden para no doblar la sombra.
static var estaticas_visibles := true
static var _mat: ShaderMaterial
static var _plano: PlaneMesh


## Desplazamiento horizontal de la sombra por cada metro de altura del objeto.
static func corrimiento() -> Vector3:
	var b := Basis.from_euler(Vector3(deg_to_rad(SOL.x), deg_to_rad(SOL.y), 0.0))
	var d := b * Vector3.FORWARD
	return Vector3(d.x, 0.0, d.z) / maxf(0.2, -d.y)


static func material() -> ShaderMaterial:
	if _mat == null:
		_mat = ShaderMaterial.new()
		_mat.shader = load("res://shaders/sombra_falsa.gdshader")
		_mat.render_priority = -1
	return _mat


static func plano() -> PlaneMesh:
	if _plano == null:
		_plano = PlaneMesh.new()
		_plano.size = Vector2(1, 1)
	return _plano


## lista: cada elemento [base: Vector3, radio: float, alto: float, fuerza: float]. El óvalo se
## alarga en la dirección del sol en proporción a la altura.
static func lote(raiz: Node3D, lista: Array, hasta: float, estatica := true) -> MeshInstance3D:
	# una sola malla con todos los óvalos (un MultiMesh transparente no se dibujaba en Compatibility)
	if lista.is_empty():
		return null
	var c := corrimiento()
	var dir := Vector3(c.x, 0, c.z).normalized()
	var lado := Vector3(dir.z, 0, -dir.x)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for e: Array in lista:
		var base: Vector3 = e[0]
		var radio: float = e[1]
		var alto: float = e[2]
		var a := float(e[3]) if e.size() > 3 else 1.0
		var largo := radio + alto * c.length() * 0.35
		var centro := base + c * alto * 0.5
		var col := Color(1, 1, 1, a)
		var esq := [centro - lado * radio - dir * largo, centro + lado * radio - dir * largo,
				centro + lado * radio + dir * largo, centro - lado * radio + dir * largo]
		var uv := [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]
		for k: int in [0, 1, 2, 0, 2, 3]:
			st.set_color(col)
			st.set_uv(uv[k])
			st.set_normal(Vector3.UP)
			st.add_vertex(esq[k])
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = material()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = hasta
	if estatica:
		# siempre visibles: en media y alta se suman a las reales, pero el teléfono usa mínima o baja
		mi.add_to_group("sombras_falsas")
	raiz.add_child(mi)
	return mi


## Sombra de contacto pegada a lo que se apoya en el suelo (oclusión bajo bancos y carros):
## rectángulos de esquinas redondas, oscuros en el centro, sin corrimiento del sol.
## lista: cada elemento [centro: Vector3, eje del largo: Vector3, medio largo, medio ancho, fuerza].
## Hacia dónde cae la sombra del sol en el suelo por cada metro de altura (sol de la tarde, 38°).
const SOL_SUELO := Vector3(0.734, 0.0, -1.048)


static func contacto(raiz: Node3D, lista: Array, hasta: float, estatica := true) -> MeshInstance3D:
	if lista.is_empty():
		return null
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for e: Array in lista:
		var c: Vector3 = e[0]
		var eje: Vector3 = (e[1] as Vector3).normalized()
		var lado := Vector3(eje.z, 0, -eje.x)
		var l: float = e[2]
		var w: float = e[3]
		var col := Color(0, 0.0 if e.size() < 6 else 0.55, 1.0 if e.size() < 6 else 0.5, float(e[4]))   # r = 0: rectángulo; g = 0: centro macizo; b = 0,5: sombra del sol
		var esq := [c - eje * l - lado * w, c + eje * l - lado * w, c + eje * l + lado * w, c - eje * l + lado * w]
		var uv := [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]
		for k: int in [0, 1, 2, 0, 2, 3]:
			st.set_color(col)
			st.set_uv(uv[k])
			st.set_normal(Vector3.UP)
			st.add_vertex(esq[k])
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = material()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = hasta
	if estatica:
		mi.add_to_group("sombras_falsas")
	raiz.add_child(mi)
	return mi


## Sombra que sigue a una persona: va como hija de su nodo, a ras del suelo.
static func persona(nodo: Node3D) -> MeshInstance3D:
	var c := corrimiento()
	var mi := MeshInstance3D.new()
	mi.mesh = plano()
	mi.material_override = material()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.top_level = false
	var dir := Vector2(c.x, c.z).normalized()
	mi.set_meta("dir", dir)
	mi.scale = Vector3(0.62, 1.0, 0.95)
	mi.position = Vector3(0, 0.03, 0)
	nodo.add_child(mi)
	return mi
