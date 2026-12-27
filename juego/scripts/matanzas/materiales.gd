class_name MtzMat
extends RefCounted
## Materiales compartidos de la ciudad (se crean una sola vez).

const TEX := "res://recursos/texturas/"

static var listo := false
static var m := {}


static func _t(nombre: String, mapa: String) -> Texture2D:
	return load(TEX + nombre + "/" + mapa + ".jpg")


static func _std(nombre: String, metros: float, rugosidad := 1.0) -> StandardMaterial3D:
	var s := StandardMaterial3D.new()
	s.albedo_texture = _t(nombre, "color")
	s.vertex_color_use_as_albedo = true
	s.normal_enabled = true
	s.normal_texture = _t(nombre, "normal")
	s.roughness_texture = _t(nombre, "rugosidad")
	s.roughness_texture_channel = BaseMaterial3D.TEXTURE_CHANNEL_GREEN
	s.roughness = rugosidad
	s.uv1_scale = Vector3.ONE / metros
	s.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return s


static func preparar() -> void:
	if listo:
		return
	var ter := ShaderMaterial.new()
	ter.shader = load("res://shaders/terreno.gdshader")
	ter.set_shader_parameter("t_hierba", _t("hierba", "color"))
	ter.set_shader_parameter("n_hierba", _t("hierba", "normal"))
	ter.set_shader_parameter("t_tierra", _t("tierra", "color"))
	ter.set_shader_parameter("n_tierra", _t("tierra", "normal"))
	ter.set_shader_parameter("t_pav", _t("acera", "color"))
	ter.set_shader_parameter("n_pav", _t("acera", "normal"))
	ter.set_shader_parameter("t_arena", _t("arena", "color"))
	m["terreno"] = ter

	var fa := ShaderMaterial.new()
	fa.shader = load("res://shaders/fachada.gdshader")
	fa.set_shader_parameter("t_yeso", _t("yeso_blanco", "color"))
	fa.set_shader_parameter("n_yeso", _t("yeso_blanco", "normal"))
	fa.set_shader_parameter("t_gastado", _t("yeso_roto", "color"))
	fa.set_shader_parameter("t_persiana", _t("persiana", "color"))
	fa.set_shader_parameter("n_persiana", _t("persiana", "normal"))
	fa.set_shader_parameter("t_piedra_ladrillo", _t("piedra_ladrillo", "color"))
	m["fachada"] = fa

	var ag := ShaderMaterial.new()
	ag.shader = load("res://shaders/agua.gdshader")
	m["agua"] = ag

	var ve := ShaderMaterial.new()
	ve.shader = load("res://shaders/vegetacion.gdshader")
	m["vegetacion"] = ve

	m["asfalto"] = _std("asfalto", 4.0)
	m["adoquin"] = _std("adoquin", 2.56)
	m["tierra"] = _std("tierra", 4.0)
	m["losa"] = _std("acera", 2.0)
	m["acera"] = _std("acera", 2.0)
	m["puente"] = _std("acera", 4.0)
	var via := _std("tierra", 2.0)
	via.albedo_color = Color(0.62, 0.58, 0.55)
	m["via"] = via
	m["azotea"] = _std("azotea", 4.0)

	var liso := StandardMaterial3D.new()
	liso.vertex_color_use_as_albedo = true
	liso.roughness = 0.75
	m["liso"] = liso
	listo = true
