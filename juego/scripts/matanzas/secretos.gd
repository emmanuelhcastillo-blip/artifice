class_name MtzSecretos
## Secretos de la ciudad: carteles, papeles y personajes apartados con crítica escondida.
## No se anuncian en ningún sitio: hay que encontrarlos. Cada cosa va en la tesela que le toca.

## Lo que cualquiera en Matanzas reconoce, dicho con humor y sin sermón.
const PIZARRA := "BODEGA «LA ESPERANZA»\nHOY: no hay\nMAÑANA: veremos\nPAN: uno por núcleo\n(80 g, pesado por el administrador)"
const PIZARRA_DORSO := "SE AVISA:\nel pollo de la canasta\nllega cuando llegue\nNo pregunten"
const PAPEL_POSTE := "SE PERMUTA\napartamento en Matanzas\npor cualquier cosa\nen cualquier otro país\nUrgente · Preguntar por nadie"
const APAGONES := "HORARIO DE APAGONES\nBloque 1: de 6 a 6\nBloque 2: también\nBloque 3: pregunte en la\nEléctrica, si tienen corriente"
const VALLA := "¡VAMOS BIEN!"
const VALLA_PEGATINA := "¿pa' dónde?"
const PERIODICO := "PERIÓDICO OFICIAL\nRÉCORD HISTÓRICO:\neste año se produjeron\nmás titulares que nunca"
const GRAFITI := "PATRIA Y VIDA"

const VIEJO := [
	"Yo corté caña pa' los diez millones. Todavía estoy esperando los diez.",
	"Aquí uno hace como que trabaja y ellos hacen como que pagan.",
	"Yo no hablo de política. Hablo del arroz, que es peor.",
	"Nos prometieron el futuro. No dijeron que había que hacer cola pa' cogerlo.",
	"La libreta tiene más años que yo y está más flaca.",
	"Más de sesenta años resistiendo. Ya ni me acuerdo contra qué.",
	"Mi nieto me manda fotos del supermercado de Brasil como quien manda fotos de la playa.",
]
const CHARLY := [
	"¡MATAN2MEDIA en vivo desde el parque!",
	"Dígame, ¿qué opina de la situación?",
	"¿Y la corriente? ¿Vino hoy?",
	"Salude a la gente que nos ve desde afuera.",
]
const ENTREVISTADO := [
	"¿Cuál situación? Hay como veinte.",
	"¿La corriente? Yo me acuerdo de ella.",
	"Saludos pa' mi primo en Hialeah, que no manda nada.",
]
const IRAN := [
	"Esta se la dedico al San Juan, que sigue corriendo aunque no haya corriente.",
	"Asere, ¿tú te sabes alguna que no sea triste?",
	"Afino la guitarra y se me va el día. Igual no hay otra cosa.",
]

const ALREDEDORES := Vector3(48, 0, 120)
const PARQUE := Vector3(-88, 0, 32)
const RIO := Vector3(331, 0, 279.5)


static func montar(raiz: Node3D, clave: Vector2i, ox: float, oz: float, ciudad: Node) -> void:
	if clave == ciudad.clave_de(ALREDEDORES):
		_alrededores(raiz, ox, oz)
	if clave == ciudad.clave_de(PARQUE):
		_parque(raiz, ox, oz)
	if clave == ciudad.clave_de(RIO):
		_rio(raiz, ox, oz)


# ------------------------------------------------------------------ alrededores de la Catedral

static func _alrededores(raiz: Node3D, ox: float, oz: float) -> void:
	var cap := MtzCapa.new()
	# pizarra de la bodega en su caballete, en el callejón de la Sacristía
	var pz := Vector2(17.7, 108.6)
	var o := Vector3(pz.x - ox, MtzDatos.alt(pz.x, pz.y) + 0.12, pz.y - oz)
	var madera := Color(0.33, 0.22, 0.13)
	for sz: float in [-1.0, 1.0]:
		MtzModelos._caja(cap, o + Vector3(0, 0.66, sz * 0.13), Vector3(0.96, 1.06, 0.03), madera)
		MtzModelos._caja(cap, o + Vector3(0, 0.68, sz * 0.15), Vector3(0.86, 0.92, 0.012), Color(0.1, 0.12, 0.11))
	MtzModelos._caja(cap, o + Vector3(0, 1.2, 0), Vector3(0.96, 0.04, 0.3), madera.darkened(0.2))
	_texto(raiz, PIZARRA, o + Vector3(0, 0.7, 0.158), 0.0, 0.00118, Color(0.94, 0.94, 0.9))
	_texto(raiz, PIZARRA_DORSO, o + Vector3(0, 0.7, -0.158), PI, 0.0016, Color(0.94, 0.94, 0.9))
	# grafiti medio tapado con pintura gris en la pared del callejón
	var gq := Vector2(14.86, 127.0)
	var go := Vector3(gq.x - ox, MtzDatos.alt(gq.x, gq.y) + 0.12, gq.y - oz)
	var g := _texto(raiz, GRAFITI, go + Vector3(0.03, 1.15, 0), PI * 0.5, 0.0065, Color(0.12, 0.12, 0.14))
	g.visibility_range_end = 30.0
	MtzModelos._caja(cap, go + Vector3(0.04, 1.08, 0.55), Vector3(0.012, 0.42, 0.9), Color(0.6, 0.6, 0.58))
	# papel pegado en un poste de concreto, en la acera de Jovellanos
	var pp := Vector2(85.9, 99.0)
	var po := Vector3(pp.x - ox, MtzDatos.alt(pp.x, pp.y) + 0.12, pp.y - oz)
	MtzModelos._caja(cap, po + Vector3(0, 2.0, 0), Vector3(0.2, 4.0, 0.2), Color(0.6, 0.59, 0.56))
	MtzModelos._caja(cap, po + Vector3(-0.106, 1.55, 0), Vector3(0.006, 0.34, 0.24), Color(0.96, 0.95, 0.9))
	_texto(raiz, PAPEL_POSTE, po + Vector3(-0.112, 1.55, 0), -PI * 0.5, 0.0019, Color(0.12, 0.12, 0.2))
	# el viejo apartado de todos, sentado en un cajón con el periódico al lado
	var vq := Vector2(85.4, 103.6)
	var vo := Vector3(vq.x - ox, MtzDatos.alt(vq.x, vq.y) + 0.12, vq.y - oz)
	# mira al oeste (a la Catedral): el cajón queda detrás de él, hacia el este
	MtzModelos._caja(cap, vo + Vector3(0.28, 0.22, 0), Vector3(0.4, 0.44, 0.5), Color(0.45, 0.32, 0.18))
	MtzModelos._caja(cap, vo + Vector3(0.28, 0.2, 0.55), Vector3(0.36, 0.4, 0.4), Color(0.42, 0.3, 0.17))
	MtzModelos._caja(cap, vo + Vector3(0.28, 0.405, 0.55), Vector3(0.22, 0.01, 0.3), Color(0.9, 0.88, 0.82))
	_texto(raiz, PERIODICO, vo + Vector3(0.28, 0.415, 0.55), -PI * 0.5, 0.0011, Color(0.1, 0.1, 0.12), true)
	_poner(raiz, cap, "SecretosAlrededores")
	var gs := MtzPersonas.grupo_secreto(raiz)
	if gs:
		gs.secreto("viejo_solo", 4411, vq + Vector2(-0.05, 0), vq + Vector2(-2.0, 0.1), ox, oz, "Sitting_Idle", VIEJO, true, -0.08)
	# horario de apagones pegado en un panel junto a la puerta de ETECSA
	var eq := Vector2(23.4, 76.2)
	var eo := Vector3(eq.x - ox, MtzDatos.alt(eq.x, eq.y) + 0.12, eq.y - oz)
	var cap2 := MtzCapa.new()
	MtzModelos._caja(cap2, eo + Vector3(0, 0.75, 0), Vector3(0.06, 1.5, 0.06), Color(0.3, 0.3, 0.32))
	MtzModelos._caja(cap2, eo + Vector3(0, 1.5, 0.035), Vector3(0.78, 0.52, 0.012), Color(0.97, 0.96, 0.92))
	_texto(raiz, APAGONES, eo + Vector3(0, 1.5, 0.043), 0.0, 0.0011, Color(0.12, 0.12, 0.16))
	_poner(raiz, cap2, "SecretoEtecsa")


# ------------------------------------------------------------------ parque de la Libertad

static func _parque(raiz: Node3D, ox: float, oz: float) -> void:
	var gs := MtzPersonas.grupo_secreto(raiz)
	if gs == null:
		return
	# Charly con su micrófono entrevistando a uno del parque, frente al Palacio
	var cq := Vector2(-53.2, 70.4)
	var eq := Vector2(-52.0, 71.4)
	var pc := gs.secreto("charly", 7101, cq, eq, ox, oz, "Idle_Talking", CHARLY)
	gs.secreto("", 7102, eq, cq, ox, oz, "Idle_Talking", ENTREVISTADO)
	var sk: Skeleton3D = null
	for c in (pc["nodo"] as Node3D).find_children("*", "Skeleton3D", true, false):
		sk = c
	if sk:
		var mic := MtzCapa.new()
		MtzModelos._tubo(mic, Vector3(0, 0.04, 0.0), Vector3(0, 0.2, 0.0), 0.013, 0.017, 8, Color(0.1, 0.1, 0.1), Color(0.2, 0.2, 0.2))
		gs._bola(mic, Vector3(0, 0.225, 0.0), Vector3(0.032, 0.036, 0.032), Color(0.18, 0.18, 0.2), 1.0, 10)
		# cubito con el logo
		MtzModelos._caja(mic, Vector3(0, 0.16, 0.0), Vector3(0.045, 0.04, 0.045), Color(0.85, 0.12, 0.1))
		gs._pegar(sk, "DEF-hand.R", mic)


# ------------------------------------------------------------------ río San Juan

static func _rio(raiz: Node3D, ox: float, oz: float) -> void:
	var cap := MtzCapa.new()
	# muro bajo de piedra en la orilla: Irán se sienta ahí con la guitarra mirando al agua
	var iq := Vector2(RIO.x, RIO.z)
	var y := MtzDatos.alt(iq.x, iq.y)
	var o := Vector3(iq.x - ox, y, iq.y - oz)
	MtzModelos._caja(cap, o + Vector3(0, 0.25, -0.15), Vector3(3.2, 0.5, 0.55), Color(0.62, 0.6, 0.55))
	MtzModelos._caja(cap, o + Vector3(0, 0.52, -0.15), Vector3(3.3, 0.05, 0.62), Color(0.7, 0.68, 0.63))
	# valla de propaganda vieja con la pegatina que alguien le puso
	var vq := Vector2(RIO.x - 12.0, RIO.z - 5.0)
	var vo := Vector3(vq.x - ox, MtzDatos.alt(vq.x, vq.y), vq.y - oz)
	for sx: float in [-1.6, 1.6]:
		MtzModelos._caja(cap, vo + Vector3(sx, 1.3, -0.16), Vector3(0.12, 2.6, 0.12), Color(0.35, 0.33, 0.3))
	MtzModelos._caja(cap, vo + Vector3(0, 2.6, 0), Vector3(4.2, 1.5, 0.08), Color(0.78, 0.12, 0.1))
	MtzModelos._caja(cap, vo + Vector3(0, 2.6, -0.05), Vector3(4.3, 1.6, 0.04), Color(0.9, 0.88, 0.8))
	_texto(raiz, VALLA, vo + Vector3(0, 2.85, 0.045), 0.0, 0.0105, Color(0.98, 0.95, 0.85)).visibility_range_end = 60.0
	MtzModelos._caja(cap, vo + Vector3(1.2, 2.1, 0.047), Vector3(1.3, 0.42, 0.006), Color(0.97, 0.94, 0.4))
	_texto(raiz, VALLA_PEGATINA, vo + Vector3(1.2, 2.1, 0.052), 0.0, 0.0062, Color(0.1, 0.1, 0.1)).visibility_range_end = 30.0
	# guitarra
	_poner(raiz, cap, "SecretosRio")
	var gs := MtzPersonas.grupo_secreto(raiz)
	if gs == null:
		return
	var pi := gs.secreto("iran", 9301, iq + Vector2(0, 0.25), iq + Vector2(0, 5.0), ox, oz, "Sitting_Idle", IRAN, true, 0.0)
	var sk: Skeleton3D = null
	for c in (pi["nodo"] as Node3D).find_children("*", "Skeleton3D", true, false):
		sk = c
	if sk:
		var gu := MtzCapa.new()
		var caoba := Color(0.55, 0.3, 0.14)
		# caja de la guitarra sobre el muslo, de canto hacia delante, y el mástil hacia la mano izquierda
		gs._bola(gu, Vector3(-0.04, 0.02, 0.24), Vector3(0.17, 0.13, 0.05), caoba, 1.0, 14)
		gs._bola(gu, Vector3(0.1, 0.06, 0.24), Vector3(0.12, 0.1, 0.05), caoba, 1.0, 12)
		gs._bola(gu, Vector3(0.0, 0.04, 0.29), Vector3(0.04, 0.04, 0.004), Color(0.08, 0.06, 0.05), 1.0, 10)
		MtzModelos._tubo(gu, Vector3(0.17, 0.08, 0.24), Vector3(0.55, 0.2, 0.22), 0.022, 0.02, 6, Color(0.3, 0.17, 0.08), Color(0.3, 0.17, 0.08))
		MtzModelos._caja(gu, Vector3(0.6, 0.215, 0.22), Vector3(0.1, 0.05, 0.03), Color(0.25, 0.14, 0.07))
		gs._pegar(sk, "DEF-hips", gu)


# ------------------------------------------------------------------ piezas

static func _texto(raiz: Node3D, t: String, pos: Vector3, giro: float, px: float, col: Color, tumbado := false) -> Label3D:
	var l := Label3D.new()
	l.text = t
	l.font_size = 48
	l.pixel_size = px
	l.outline_size = 0
	l.modulate = col
	l.double_sided = false
	l.shaded = true
	l.position = pos
	l.basis = Basis(Vector3.UP, giro)
	if tumbado:
		l.basis = l.basis * Basis(Vector3.RIGHT, -PI * 0.5)
	l.visibility_range_end = 18.0
	raiz.add_child(l)
	return l


static func _poner(raiz: Node3D, cap: MtzCapa, nombre: String) -> void:
	if cap.vacia():
		return
	var mi := MeshInstance3D.new()
	mi.name = nombre
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, cap.arrays())
	mi.mesh = am
	mi.material_override = MtzMat.comic(null, 1.0, Color(1, 1, 1))
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 90.0
	raiz.add_child(mi)
