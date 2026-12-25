extends Node3D
## Sala de pruebas de la fase 1: un patio con portal colonial para medir cómo se maneja el juego.
## No es todavía Matanzas: es el banco de pruebas de controles, luz y rendimiento.

const TEX := "res://recursos/texturas/"
const MOD := "res://recursos/modelos/"

var luz: DirectionalLight3D
var entorno: WorldEnvironment
var punto_inicio := Vector3(0, 0.05, 9)
var _mats := {}


func _ready() -> void:
	_cielo_y_luz()
	_suelo()
	_portal_norte()
	_casa_oeste()
	_pruebas_de_movimiento()
	_muebles()
	_letreros()


# ---------- materiales ----------

func mat(nombre: String, tinte := Color.WHITE, metros := 2.0) -> StandardMaterial3D:
	var clave := "%s|%s|%s" % [nombre, tinte.to_html(), metros]
	if _mats.has(clave):
		return _mats[clave]
	var m := StandardMaterial3D.new()
	m.albedo_texture = load(TEX + nombre + "/color.jpg")
	m.albedo_color = tinte
	var nor := TEX + nombre + "/normal.jpg"
	if ResourceLoader.exists(nor):
		m.normal_enabled = true
		m.normal_texture = load(nor)
		m.normal_scale = 1.0
	var rug := TEX + nombre + "/rugosidad.jpg"
	if ResourceLoader.exists(rug):
		m.roughness_texture = load(rug)
		m.roughness_texture_channel = BaseMaterial3D.TEXTURE_CHANNEL_GREEN
	m.roughness = 1.0
	m.uv1_triplanar = true
	m.uv1_world_triplanar = true
	m.uv1_triplanar_sharpness = 4.0
	m.uv1_scale = Vector3.ONE / metros
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	_mats[clave] = m
	return m


func liso(color: Color, rugosidad := 0.8, metal := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.roughness = rugosidad
	m.metallic = metal
	return m


# ---------- piezas ----------

func caja(centro: Vector3, tam: Vector3, m: Material, solida := true, giro := Vector3.ZERO) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = tam
	mi.mesh = bm
	mi.material_override = m
	var cuerpo: Node3D = mi
	if solida:
		var sb := StaticBody3D.new()
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = tam
		cs.shape = bs
		sb.add_child(cs)
		sb.add_child(mi)
		cuerpo = sb
	cuerpo.position = centro
	cuerpo.rotation_degrees = giro
	add_child(cuerpo)
	return mi


func columna(base: Vector3, alto: float, radio: float, m: Material) -> void:
	var sb := StaticBody3D.new()
	sb.position = base + Vector3(0, alto / 2.0, 0)
	var mi := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = radio
	cm.bottom_radius = radio * 1.06
	cm.height = alto
	cm.radial_segments = 20
	mi.mesh = cm
	mi.material_override = m
	sb.add_child(mi)
	var cs := CollisionShape3D.new()
	var cy := CylinderShape3D.new()
	cy.radius = radio
	cy.height = alto
	cs.shape = cy
	sb.add_child(cs)
	add_child(sb)
	# basa y capitel
	caja(base + Vector3(0, 0.12, 0), Vector3(radio * 3, 0.24, radio * 3), m, false)
	caja(base + Vector3(0, alto - 0.1, 0), Vector3(radio * 3.2, 0.2, radio * 3.2), m, false)


func modelo(nombre: String, pos: Vector3, giro_y := 0.0, escala := 1.0, solido := true) -> Node3D:
	var escena: PackedScene = load(MOD + nombre + "/" + nombre + ".gltf")
	var n: Node3D = escena.instantiate()
	n.position = pos
	n.rotation_degrees.y = giro_y
	n.scale = Vector3.ONE * escala
	add_child(n)
	if solido:
		var caja_total := AABB()
		var primera := true
		for mi in n.find_children("*", "MeshInstance3D", true, false):
			var a: AABB = (mi as MeshInstance3D).global_transform * (mi as MeshInstance3D).get_aabb()
			caja_total = a if primera else caja_total.merge(a)
			primera = false
		if not primera:
			var sb := StaticBody3D.new()
			var cs := CollisionShape3D.new()
			var bs := BoxShape3D.new()
			bs.size = caja_total.size
			cs.shape = bs
			sb.position = caja_total.get_center()
			sb.add_child(cs)
			add_child(sb)
	return n


# ---------- escena ----------

func _cielo_y_luz() -> void:
	var cielo_mat := PanoramaSkyMaterial.new()
	cielo_mat.panorama = load("res://recursos/cielo/cielo_parcial.hdr")
	cielo_mat.energy_multiplier = 1.0
	var cielo := Sky.new()
	cielo.sky_material = cielo_mat
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = cielo
	# Luz ambiente de color fijo: en algunos teléfonos la del cielo llega en cero y las paredes en sombra salían negras.
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.62, 0.67, 0.76)
	env.ambient_light_sky_contribution = 0.0
	env.ambient_light_energy = 0.9
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.0
	env.fog_enabled = true
	env.fog_light_color = Color(0.72, 0.8, 0.88)
	env.fog_density = 0.0025
	env.fog_sky_affect = 0.0
	env.glow_enabled = true
	env.glow_intensity = 0.35
	env.glow_bloom = 0.04
	env.adjustment_enabled = true
	env.adjustment_saturation = 1.08
	env.adjustment_contrast = 1.04
	entorno = WorldEnvironment.new()
	entorno.environment = env
	add_child(entorno)

	luz = DirectionalLight3D.new()
	luz.rotation_degrees = Vector3(-48, -32, 0)
	luz.light_color = Color(1.0, 0.95, 0.86)
	luz.light_energy = 1.35
	luz.shadow_enabled = true
	luz.shadow_blur = 1.2
	luz.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	luz.directional_shadow_max_distance = 45.0
	add_child(luz)


func _suelo() -> void:
	caja(Vector3(0, -0.25, 0), Vector3(90, 0.5, 90), mat("adoquin", Color(0.78, 0.75, 0.7), 2.4))


func _portal_norte() -> void:
	# tres casas pegadas con portal de columnas, como en el centro de Matanzas
	var casas := [
		{"x0": -18.0, "x1": -6.0, "tex": "pared_azul", "tinte": Color(1, 1, 1), "alto": 7.2},
		{"x0": -6.0, "x1": 6.0, "tex": "pared_barro", "tinte": Color(1.0, 0.86, 0.62), "alto": 8.0},
		{"x0": 6.0, "x1": 18.0, "tex": "yeso_roto", "tinte": Color(1.0, 0.82, 0.8), "alto": 7.0},
	]
	var fondo_z := -22.0
	var fachada_z := -14.0
	for c in casas:
		var ancho: float = c["x1"] - c["x0"]
		var cx: float = (c["x0"] + c["x1"]) / 2.0
		var alto: float = c["alto"]
		var pared := mat(c["tex"], c["tinte"], 3.0)
		caja(Vector3(cx, alto / 2.0, (fondo_z + fachada_z) / 2.0), Vector3(ancho, alto, fachada_z - fondo_z), pared)
		# cornisa y alero de tejas
		caja(Vector3(cx, alto + 0.15, fachada_z + 0.25), Vector3(ancho, 0.3, 0.7), mat("yeso_roto", Color(0.97, 0.95, 0.9), 2.0), false)
		caja(Vector3(cx, alto + 0.55, fachada_z - 1.2), Vector3(ancho, 0.18, 3.2), mat("tejas", Color.WHITE, 1.6), false, Vector3(-14, 0, 0))
		# puertas altas y ventanas con rejas en planta baja y alta
		var n_vanos := 3
		for k in n_vanos:
			var vx: float = c["x0"] + ancho * (k + 0.5) / n_vanos
			if k == 1:
				modelo("rollershutter_door", Vector3(vx, 0.15, fachada_z + 0.06), 0.0, 1.0, false)
			else:
				_ventana_con_reja(Vector3(vx, 1.6, fachada_z), 1.3, 2.0)
			_ventana_con_reja(Vector3(vx, 5.0, fachada_z), 1.1, 1.7, true)
	# acera elevada (bordillo de 15 cm) bajo el portal
	caja(Vector3(0, 0.075, -11.8), Vector3(36, 0.15, 4.4), mat("acera", Color(0.95, 0.93, 0.9), 1.5))
	# techo del portal
	caja(Vector3(0, 4.35, -11.8), Vector3(36, 0.3, 4.4), mat("yeso_roto", Color(0.96, 0.94, 0.9), 2.0))
	# columnas
	var blanco := mat("yeso_roto", Color(0.98, 0.96, 0.92), 1.5)
	var x := -17.0
	while x <= 17.01:
		columna(Vector3(x, 0.15, -9.9), 4.05, 0.2, blanco)
		x += 3.4


func _ventana_con_reja(centro: Vector3, ancho: float, alto: float, balcon := false) -> void:
	var madera := liso(Color(0.24, 0.36, 0.33), 0.7)
	var hierro := liso(Color(0.08, 0.08, 0.09), 0.45, 0.7)
	var hueco := liso(Color(0.05, 0.05, 0.06), 0.9)
	caja(centro + Vector3(0, 0, 0.02), Vector3(ancho, alto, 0.06), hueco, false)
	# marco
	caja(centro + Vector3(0, alto / 2.0 + 0.06, 0.06), Vector3(ancho + 0.2, 0.12, 0.1), madera, false)
	caja(centro + Vector3(-ancho / 2.0 - 0.06, 0, 0.06), Vector3(0.12, alto, 0.1), madera, false)
	caja(centro + Vector3(ancho / 2.0 + 0.06, 0, 0.06), Vector3(0.12, alto, 0.1), madera, false)
	# barrotes
	var n := int(ancho / 0.14)
	for i in n:
		var bx := -ancho / 2.0 + (i + 0.5) * ancho / n
		caja(centro + Vector3(bx, 0, 0.16), Vector3(0.025, alto, 0.025), hierro, false)
	if balcon:
		caja(centro + Vector3(0, -alto / 2.0 - 0.06, 0.4), Vector3(ancho + 0.6, 0.12, 0.8), liso(Color(0.85, 0.83, 0.8), 0.9), false)
		for i in int((ancho + 0.6) / 0.15):
			var bx2 := -(ancho + 0.6) / 2.0 + i * 0.15
			caja(centro + Vector3(bx2, -alto / 2.0 + 0.45, 0.78), Vector3(0.02, 0.9, 0.02), hierro, false)
		caja(centro + Vector3(0, -alto / 2.0 + 0.92, 0.78), Vector3(ancho + 0.6, 0.04, 0.05), hierro, false)


func _casa_oeste() -> void:
	var pared := mat("pared_azul", Color(0.85, 1.0, 0.92), 3.0)
	caja(Vector3(-21, 3.0, 2), Vector3(6, 6.0, 30), pared)
	for z in [-6.0, 2.0, 10.0]:
		_rotada(Vector3(-17.97, 1.7, z))
	caja(Vector3(-17.9, 6.3, 2), Vector3(0.4, 0.4, 30), mat("yeso_roto", Color(0.97, 0.95, 0.9), 2.0), false)
	# muro bajo al este con ventanas falsas, cierra el patio
	caja(Vector3(21, 1.2, 0), Vector3(1.0, 2.4, 40), mat("pared_barro", Color(1.0, 0.92, 0.78), 2.5))


func _rotada(c: Vector3) -> Node3D:
	# ventana mirando al este en la casa oeste
	var raiz := Node3D.new()
	add_child(raiz)
	var hueco := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = Vector3(0.06, 2.0, 1.3)
	hueco.mesh = bm
	hueco.material_override = liso(Color(0.05, 0.05, 0.06), 0.9)
	raiz.add_child(hueco)
	var hierro := liso(Color(0.08, 0.08, 0.09), 0.45, 0.7)
	for i in 9:
		var b := MeshInstance3D.new()
		var bb := BoxMesh.new()
		bb.size = Vector3(0.025, 2.0, 0.025)
		b.mesh = bb
		b.material_override = hierro
		b.position = Vector3(0.14, 0, -0.6 + i * 0.15)
		raiz.add_child(b)
	raiz.position = c
	return raiz


func _pruebas_de_movimiento() -> void:
	var piedra := mat("acera", Color(0.92, 0.9, 0.86), 1.5)
	# escalera de 6 escalones de 17 cm hasta una terraza de 1,02 m
	var alto_esc := 0.17
	for i in 6:
		var h := alto_esc * (i + 1)
		caja(Vector3(7.0 + i * 0.32, h / 2.0, 6.0), Vector3(0.32, h, 3.0), piedra)
	caja(Vector3(11.96, 0.51, 6.0), Vector3(6.4, 1.02, 7.0), mat("acera", Color(0.88, 0.86, 0.82), 1.5))
	# rampa de 18 grados (se sube caminando)
	var largo := 1.2 / sin(deg_to_rad(18.0))
	caja(Vector3(-9.0, 0.6, 7.5), Vector3(2.6, 0.12, largo), piedra, true, Vector3(18, 0, 0))
	caja(Vector3(-9.0, 0.6, 4.25), Vector3(2.6, 1.2, 2.8), piedra)
	# rampa de 50 grados (no se sube)
	caja(Vector3(3.5, 0.8, 13.0), Vector3(2.0, 0.12, 2.2), piedra, true, Vector3(-50, 0, 0))
	# muro para probar choques
	caja(Vector3(-3.0, 1.0, 14.5), Vector3(5.0, 2.0, 0.4), mat("pared_barro", Color(1.0, 0.9, 0.75), 2.5))


func _muebles() -> void:
	# portal: mesa de dominó con sillas plásticas
	modelo("Barrel_01", Vector3(-4.0, 0.15, -12.0), 0.0, 1.0)
	modelo("plastic_monobloc_chair_01", Vector3(-4.0, 0.15, -10.9), 180.0, 1.0)
	modelo("plastic_monobloc_chair_01", Vector3(-5.1, 0.15, -12.0), 90.0, 1.0)
	modelo("plastic_monobloc_chair_01", Vector3(-2.9, 0.15, -12.2), -90.0, 1.0)
	# macetas entre columnas
	for x in [-13.6, -6.8, 6.8, 13.6]:
		modelo("planter_pot_clay", Vector3(x, 0.15, -10.4), 0.0, 1.0)
	modelo("potted_plant_01", Vector3(10.2, 0.15, -12.6), 0.0, 1.2)
	modelo("potted_plant_01", Vector3(-10.2, 0.15, -12.6), 30.0, 1.2)
	# bancos del patio
	modelo("painted_wooden_bench", Vector3(-4.5, 0.0, 2.0), 90.0, 1.0)
	modelo("painted_wooden_bench", Vector3(4.5, 0.0, 2.0), -90.0, 1.0)
	modelo("metal_trash_can", Vector3(6.2, 0.0, -8.6), 0.0, 1.0)


func _letreros() -> void:
	var f: Font = load("res://recursos/fuentes/BarlowCondensed-Bold.ttf")
	var datos := [
		["Escalones de 17 cm", Vector3(8.0, 1.9, 7.8)],
		["Rampa de 18°: se sube", Vector3(-9.0, 2.0, 9.6)],
		["Rampa de 50°: no se sube", Vector3(3.5, 2.2, 13.0)],
		["Bordillo de 15 cm", Vector3(0.0, 0.9, -9.2)],
		["Muro: no se atraviesa", Vector3(-3.0, 2.6, 14.3)],
	]
	for d in datos:
		var l := Label3D.new()
		l.text = d[0]
		l.font = f
		l.font_size = 64
		l.pixel_size = 0.004
		l.outline_size = 14
		l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		l.position = d[1]
		l.modulate = Color(1, 0.95, 0.85)
		add_child(l)
