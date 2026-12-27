class_name MtzMat
extends RefCounted
## Materiales compartidos de la ciudad (se crean una sola vez).

const TEX := "res://recursos/texturas/"

static var listo := false
static var m := {}


static func _t(nombre: String, mapa: String) -> Texture2D:
	return load(TEX + nombre + "/" + mapa + ".jpg")


static func _std(nombre: String, metros: float, _rugosidad := 1.0) -> ShaderMaterial:
	return comic(_t(nombre, "color"), metros)


## Material común en estilo cómic (ver shaders/comic_std.gdshader).
static func comic(tex: Texture2D, metros := 1.0, col := Color.WHITE, del_mundo := false,
		con_vertice := true, fuerza := 0.45) -> ShaderMaterial:
	var s := ShaderMaterial.new()
	s.shader = load("res://shaders/comic_std.gdshader")
	if tex != null:
		s.set_shader_parameter("textura", tex)
	s.set_shader_parameter("color", col)
	s.set_shader_parameter("metros", metros)
	s.set_shader_parameter("del_mundo", del_mundo)
	s.set_shader_parameter("color_vertice", con_vertice)
	s.set_shader_parameter("textura_fuerza", fuerza)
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

	# calles gris claro como en las fotos de 2026, sin el tono pardo de las texturas
	m["asfalto"] = _std("asfalto", 4.0)
	m["asfalto"].set_shader_parameter("color", Color(1.6, 1.62, 1.66))
	m["adoquin"] = _std("adoquin", 2.56)
	m["adoquin"].set_shader_parameter("color", Color(1.04, 1.08, 1.18))
	m["tierra"] = _std("tierra", 4.0)
	var plaza := ShaderMaterial.new()
	plaza.shader = load("res://shaders/plaza.gdshader")
	m["plaza"] = plaza
	var sendero := ShaderMaterial.new()
	sendero.shader = plaza.shader
	sendero.set_shader_parameter("modo", 1)
	m["sendero"] = sendero
	m["losa"] = _std("acera", 2.0)
	m["acera"] = _std("acera", 2.0)
	m["puente"] = _std("acera", 4.0)
	var via := _std("tierra", 2.0)
	via.set_shader_parameter("color", Color(0.62, 0.58, 0.55))
	m["via"] = via
	m["azotea"] = _std("azotea", 4.0)

	var liso := comic(null, 1.0, Color(0.8, 0.8, 0.8))
	m["liso"] = liso
	listo = true
