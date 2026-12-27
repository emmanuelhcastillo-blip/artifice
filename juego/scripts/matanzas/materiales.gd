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
	# mismo material con el recorte de los baches; se vuelven a poner los parámetros por si acaso
	var guardados := {}
	for k in ["textura", "color", "metros", "del_mundo", "color_vertice", "textura_fuerza"]:
		guardados[k] = m["asfalto"].get_shader_parameter(k)
	m["asfalto"].shader = load("res://shaders/asfalto.gdshader")
	for k in guardados:
		m["asfalto"].set_shader_parameter(k, guardados[k])
	m["asfalto"].set_shader_parameter("color", Color(0.72, 0.72, 0.74))
	m["adoquin"] = _std("adoquin", 2.56)
	m["adoquin"].set_shader_parameter("color", Color(1.04, 1.08, 1.18))
	m["tierra"] = _std("tierra", 4.0)
	var plaza := ShaderMaterial.new()
	plaza.shader = load("res://shaders/plaza.gdshader")
	plaza.set_shader_parameter("modo", 2)   # losas grandes de hormigón como en el video
	m["plaza"] = plaza
	var laja := ShaderMaterial.new()
	laja.shader = plaza.shader
	laja.set_shader_parameter("modo", 3)
	m["laja"] = laja
	var sendero := ShaderMaterial.new()
	sendero.shader = plaza.shader
	sendero.set_shader_parameter("modo", 1)
	sendero.set_shader_parameter("modo", 2)   # en el video los senderos son de las mismas losas grises
	m["sendero"] = sendero
	m["losa"] = _std("acera", 2.0)
	# aceras de las calles con las mismas losas de hormigón gastadas que el parque
	var acera := ShaderMaterial.new()
	acera.shader = plaza.shader
	acera.set_shader_parameter("modo", 2)
	m["acera"] = acera
	m["puente"] = _std("acera", 4.0)
	var via := _std("tierra", 2.0)
	via.set_shader_parameter("color", Color(0.62, 0.58, 0.55))
	m["via"] = via
	m["azotea"] = _std("azotea", 4.0)

	# fachadas hechas a mano (las del parque): repello de verdad sobre el color, en coordenadas del
	# mundo, con manchas de humedad y chorreones
	# (el color compensa el tono medio de la textura, que es oscuro y pardo, para no ensuciar la pintura)
	# sombras largas de los edificios alrededor del parque en el suelo (sol bajo de la tarde)
	var tex_sombra: Texture2D = load("res://recursos/mundo/sombras_parque.png")
	var rect_sombra := Vector4(-200.0, -60.0, 20.0, 140.0)
	var fs := FileAccess.open("res://recursos/mundo/sombras_parque.json", FileAccess.READ)
	if fs:
		var j: Dictionary = JSON.parse_string(fs.get_as_text())
		rect_sombra = Vector4(j["x0"], j["z0"], j["x1"], j["z1"])
	for clave in ["plaza", "sendero", "acera", "asfalto"]:
		var sm: ShaderMaterial = m[clave]
		sm.set_shader_parameter("sombra_edif", tex_sombra)
		sm.set_shader_parameter("sombra_rect", rect_sombra)
		sm.set_shader_parameter("sombra_fuerza", 0.85)
	# la misma luz horneada para el césped, los bancos y el pie de las paredes del parque
	RenderingServer.global_shader_parameter_set("luz_rect", rect_sombra)
	RenderingServer.global_shader_parameter_set("luz_fuerza", 0.85)
	var liso := comic(_t("yeso_blanco", "color"), 2.4, Color(2.78, 2.76, 2.78), true, true, 0.7)
	liso.set_shader_parameter("manchas", 0.8)
	m["liso"] = liso
	listo = true
