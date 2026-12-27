class_name MtzFachadas
extends RefCounted
## Fachadas que rodean el Parque de la Libertad, tomadas de fotos reales (Wikimedia Commons,
## E. Huybrechts 2011 CC BY 2.0; Mapillary 2016 CC BY-SA; estereoscopia de 1899 del Palacio).
## Solo se describen los edificios que salen en una foto; los demás siguen con la fachada común.
## estilo: "colonial" (vanos verticales, balcón corrido), "moderno" (rejilla de ventanas).
## arcos: los vanos rematan en medio punto. portales: columnas delante de la planta baja.

const PARQUE := Vector2(-88.2, 33.2)

const SPEC := {
	# antiguo Casino Español (hoy biblioteca Gener y Del Monte): piedra gris, arcos en las dos plantas,
	# balcón corrido de hierro y ático ornamentado (foto 5981521230)
	"Gener y del Monte": {"color": "bdb8ab", "alto": 13.5, "estilo": "colonial", "propia": "gener"},
	# azul con pilastras y marcos blancos, balcones de hierro (fotos 5978027741 y 5981521230)
	"Empresa Eléctrica Matanzas": {"color": "338fed", "alto": 12.2, "estilo": "colonial", "propia": "electrica"},
	# Liceo: crema, ventanas altas en arco, balaustrada arriba (fotos 5978575312 y Liberty_park)
	"Salón de Conciertos José White": {"color": "f0ad38", "alto": 8.4, "estilo": "colonial", "propia": "white"},
	# amarillo con persianas verdes y balaustradas (fotos 5978575312 y Liberty_park)
	"Hotel Velazco": {"color": "f2ebcc", "alto": 12.4, "estilo": "colonial", "propia": "velasco"},
	# cuadra de Contreras donde OpenStreetMap pone el Biscuit: solo se abre el local del Biscuit
	"Policlínico José Luis Dubrocq (Contreras)": {"color": "ede6d1", "alto": 7.5, "estilo": "colonial", "propia": "biscuit", "propia_min": 0.3},
	# ocre con pilastras blancas pareadas y balcón corrido de hierro (CubaMemorias, 2019)
	"Hotel El Louvre": {"color": "e6b34d", "alto": 11.3, "estilo": "colonial", "propia": "louvre"},
	# Botica Triolet: piedra vista abajo con cuatro arcos, crema arriba con balcón corrido y
	# pretil de balaustrada (Radio 26, marzo de 2025)
	"Museo Farmacéutico": {"color": "f5dc99", "alto": 12.0, "estilo": "colonial", "propia": "botica"},
	# dos plantas con portales de arcos hacia el parque (estereoscopia de 1899)
	# fotos propias de @vladimirmf en Hive, 28 nov. 2026 (solo como referencia de modelado):
	# portal de arcos de medio punto en toda la planta baja, pilares crema con zócalo rojo y
	# almohadillado, paredes del portal ocre, ventanas altas con balcón de hierro arriba,
	# cornisa con dentículos y frontón central con el reloj
	"Palacio de Gobierno": {"color": "e9e3d3", "alto": 13.0, "estilo": "colonial",
		"palacio": true},
	# Sede del Partido: cuatro niveles, crema en Santa Teresa y amarilla en Milanés, franjas rojas,
	# soportales de mármol claro y letrero «MATANCEROS EN VICTORIA» (video «Cuba en 360» que mandó
	# Emmanuel el 27 dic. 2026; en la foto de 2011 era verde menta). Sus dos caras miran al parque
	# en diagonal, por eso basta con 0,5.
	"PCC Provincial": {"color": "edba4f", "alto": 14.65, "estilo": "moderno", "propia": "pcc",
		"propia_min": 0.5, "propia_l": 4.0},
	# casa amarilla de dos plantas con alero de tejas, al lado de la Botica (mismo video)
	"Casa amarilla de Milanés": {"color": "e8ba45", "alto": 8.3, "estilo": "colonial",
		"propia": "casa_amarilla", "propia_min": 0.5},
	# blanca de tres plantas con zócalo rojo y postigos rojos, cruzando Santa Teresa (mismo video)
	"Esquina de Santa Teresa y Milanés": {"color": "f2f0e8", "alto": 11.8, "estilo": "colonial",
		"propia": "esquina_noroeste"},
}


static func buscar(nombre: String) -> Dictionary:
	return SPEC.get(nombre, {})


## Relieve 3D en las paredes que dan al parque: cornisa, balcón, balaustrada, pilastras, portales.
## Devuelve true cuando la fachada entera se hizo aquí y la pared común no se dibuja.
static func relieve(capa: MtzCapa, s: Dictionary, p: Vector2, q: Vector2, nor: Vector3,
		base: float, h: float, ox: float, oz: float) -> bool:
	var l := p.distance_to(q)
	if l < minf(5.0, float(s.get("propia_l", 5.0))):
		return false
	var medio := (p + q) * 0.5
	var hacia := (PARQUE - medio).normalized()
	var t := Vector3(q.x - p.x, 0, q.y - p.y) / l
	var o := Vector3(p.x - ox, base, p.y - oz)
	if Vector2(nor.x, nor.z).dot(hacia) < 0.35:
		if s.get("palacio", false) and l > 8.0:
			palacio_lado(capa, o, t, nor, l, h)
			return true
		return false
	if s.has("propia") and l > float(s.get("propia_l", 8.0)) and Vector2(nor.x, nor.z).dot(hacia) > float(s.get("propia_min", 0.7)):
		MtzParque.origen = Vector3(ox, 0, oz)
		return MtzParque.hacer(capa, s["propia"], o, t, nor, l)
	if s.get("palacio", false) and l > 30.0:
		palacio(capa, o, t, nor, l, h)
		return true
	var blanco := Color(0.93, 0.91, 0.86)
	var hierro := Color(0.08, 0.08, 0.085)
	var hp := clampf(h * 0.45, 3.8, 6.0) if s["estilo"] == "colonial" else clampf(h * 0.52, 3.8, 4.8)
	if s.get("cornisa", false):
		_caja(capa, o, t, nor, 0.0, l, h - 0.55, h - 0.1, 0.0, 0.42, blanco)
		_caja(capa, o, t, nor, 0.0, l, h - 0.75, h - 0.55, 0.0, 0.22, blanco * 0.92)
		if h >= 7.0:
			_caja(capa, o, t, nor, 0.0, l, hp - 0.3, hp, 0.0, 0.2, blanco)
	if s.get("atico", false):
		# ático central con remate, como en el Casino Español
		var c := l * 0.5
		_caja(capa, o, t, nor, c - 3.2, c + 3.2, h + 0.4, h + 1.9, -0.1, 0.18, Color(s["color"]))
		_caja(capa, o, t, nor, c - 0.6, c + 0.6, h + 1.9, h + 2.8, -0.1, 0.12, blanco)
	if s.get("pilastras", "") != "":
		var pc := Color(s["pilastras"])
		var nb := maxi(1, floori(l / 3.6))
		for k in nb + 1:
			var x := clampf(l * k / nb, 0.3, l - 0.3)
			_caja(capa, o, t, nor, x - 0.28, x + 0.28, 0.0, h - 0.75, 0.0, 0.12, pc)
	if s.get("balcon", false) and h >= 7.0:
		# balcón corrido con baranda de hierro
		var y := hp + 0.02
		_caja(capa, o, t, nor, 0.6, l - 0.6, y - 0.18, y, 0.0, 0.95, Color(0.72, 0.7, 0.65))
		_caja(capa, o, t, nor, 0.6, l - 0.6, y + 0.98, y + 1.04, 0.88, 0.95, hierro)
		var x := 0.6
		while x < l - 0.6:
			_caja(capa, o, t, nor, x, x + 0.025, y, y + 0.98, 0.9, 0.925, hierro)
			x += 0.16
		var xx := 0.6
		while xx < l - 0.6:
			_caja(capa, o, t, nor, xx - 0.02, xx + 0.02, y, y + 0.98, 0.0, 0.95, hierro)
			xx += 3.6
	if s.get("balaustrada", false):
		var y0 := h - 0.1
		_caja(capa, o, t, nor, 0.0, l, y0, y0 + 0.12, -0.05, 0.3, blanco)
		_caja(capa, o, t, nor, 0.0, l, y0 + 0.82, y0 + 0.96, -0.05, 0.3, blanco)
		var x := 0.25
		while x < l - 0.2:
			_caja(capa, o, t, nor, x - 0.07, x + 0.07, y0 + 0.12, y0 + 0.82, 0.04, 0.2, blanco * 0.97)
			x += 0.32
	if s.get("portales", false):
		# columnas y arquitrabe de los portales delante de la planta baja
		var nb := maxi(1, floori(l / 3.8))
		for k in nb + 1:
			var x := clampf(l * k / nb, 0.35, l - 0.35)
			_caja(capa, o, t, nor, x - 0.32, x + 0.32, 0.0, hp - 0.45, 2.6, 3.24, blanco)
			_caja(capa, o, t, nor, x - 0.42, x + 0.42, 0.0, 0.4, 2.5, 3.34, blanco * 0.9)
		_caja(capa, o, t, nor, 0.0, l, hp - 0.45, hp + 0.15, 0.0, 3.34, Color(s["color"]))

	return false


## Caja alineada con la pared: de x0 a x1 a lo largo, de y0 a y1 en alto, de d0 a d1 hacia fuera.
static func _caja(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float,
		y0: float, y1: float, d0: float, d1: float, col: Color) -> void:
	var up := Vector3.UP
	var c := []
	for k in 8:
		var x := x1 if (k & 1) else x0
		var y := y1 if (k & 2) else y0
		var d := d1 if (k & 4) else d0
		c.append(o + t * x + up * y + n * d)
	_cara(capa, c[4], c[6], c[7], c[5], n, col)
	_cara(capa, c[1], c[3], c[2], c[0], -n, col)
	_cara(capa, c[2], c[3], c[7], c[6], up, col)
	_cara(capa, c[0], c[4], c[5], c[1], -up, col)
	_cara(capa, c[0], c[2], c[6], c[4], -t, col)
	_cara(capa, c[5], c[7], c[3], c[1], t, col)


static func _cara(capa: MtzCapa, a: Vector3, b: Vector3, cc: Vector3, d: Vector3, nor: Vector3, col: Color) -> void:
	var ia := capa.punto(a, nor, col, Vector2.ZERO)
	var ib := capa.punto(b, nor, col, Vector2.ZERO)
	var ic := capa.punto(cc, nor, col, Vector2.ZERO)
	var id := capa.punto(d, nor, col, Vector2.ZERO)
	capa.quad_n(ia, ib, ic, id, nor)


const CREMA := Color(0.91, 0.885, 0.82)
const OCRE := Color(0.9, 0.7, 0.36)
const ROJO := Color(0.66, 0.2, 0.15)
const MADERA := Color(0.33, 0.19, 0.12)
## Palacio de Gobierno (fotos del 28 nov. 2026): zócalo rojo vino y madera casi negra.
const ROJO_PAL := Color(0.24, 0.055, 0.05)
const MADERA_PAL := Color(0.07, 0.05, 0.035)
const OCRE_PAL := Color(0.29, 0.26, 0.19)
const TINTA := Color(0.07, 0.06, 0.08)
const HIERRO := Color(0.06, 0.06, 0.065)


## Palacio de Gobierno: la fachada al parque completa, con el portal de arcos hueco de verdad.
## x a lo largo de la pared, y desde la acera, d hacia el parque (el portal queda hacia dentro).
static func palacio(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, h: float) -> void:
	var cw := 1.3                       # pilastra de esquina almohadillada
	var nb := maxi(4, roundi((l - 2.0 * cw) / 5.2))
	var bw := (l - 2.0 * cw) / nb
	var r := bw * 0.34                  # radio del arco
	var ys := 3.8                       # arranque de los arcos
	var hp := 6.7                       # imposta entre plantas
	var e := 0.75                       # grueso del muro del portal
	var gd := 3.6                       # fondo del portal
	var top := h + 0.5
	# esquinas
	for x0 in [0.0, l - cw]:
		_caja(capa, o, t, n, x0, x0 + cw, 0.0, top, -e, 0.06, CREMA)
		_caja(capa, o, t, n, x0, x0 + cw, 0.0, 1.0, 0.06, 0.09, ROJO_PAL)
		var y := 1.45
		while y < hp - 0.3:
			_caja(capa, o, t, n, x0, x0 + cw, y, y + 0.05, 0.06, 0.08, CREMA * 0.8)
			y += 0.55
	# portal
	_plano(capa, o, t, n, cw, l - cw, 0.0, -gd, 0.02, Vector3.UP, Color(0.17, 0.165, 0.155))       # piso
	_plano(capa, o, t, n, cw, l - cw, -e, -gd, hp - 0.05, Vector3.DOWN, Color(0.2, 0.19, 0.17))           # techo
	_pared(capa, o, t, n, cw, l - cw, 0.0, hp, -gd, 1.0, OCRE_PAL)                                   # fondo
	_lado(capa, o, t, n, cw, -e, -gd, 0.0, hp, 1.0, OCRE_PAL)
	_lado(capa, o, t, n, l - cw, -e, -gd, 0.0, hp, -1.0, OCRE_PAL)
	for k in nb:
		var x0 := cw + bw * k
		var x1 := x0 + bw
		var xc := (x0 + x1) * 0.5
		var xa := xc - r
		var xb := xc + r
		# medios pilares a cada lado del vano, hasta la imposta
		for par in [[x0, xa], [xb, x1]]:
			var a: float = par[0]
			var b: float = par[1]
			_pared(capa, o, t, n, a, b, 0.0, hp, 0.0, 1.0, CREMA)
			_pared(capa, o, t, n, a, b, 0.0, ys, -e, -1.0, Color(0.26, 0.25, 0.235))
			_caja(capa, o, t, n, a, b, 0.0, 1.05, 0.0, 0.03, ROJO_PAL)
			var y := 1.5
			while y < ys - 0.2:
				_caja(capa, o, t, n, a, b, y, y + 0.045, 0.0, 0.02, CREMA * 0.8)
				y += 0.5
		_lado(capa, o, t, n, xa, 0.0, -e, 0.0, ys, 1.0, Color(0.27, 0.26, 0.245))
		_lado(capa, o, t, n, xb, 0.0, -e, 0.0, ys, -1.0, Color(0.27, 0.26, 0.245))
		_caja(capa, o, t, n, xa - 0.12, xa + 0.02, 0.0, 1.05, -e, 0.03, ROJO_PAL)
		_caja(capa, o, t, n, xb - 0.02, xb + 0.12, 0.0, 1.05, -e, 0.03, ROJO_PAL)
		# imposta del arco
		_caja(capa, o, t, n, xa - 0.3, xa + 0.06, ys - 0.18, ys, -e - 0.05, 0.1, CREMA * 1.04)
		_caja(capa, o, t, n, xb - 0.06, xb + 0.3, ys - 0.18, ys, -e - 0.05, 0.1, CREMA * 1.04)
		_arco(capa, o, t, n, xc, r, ys, hp, e)
		# clave
		_caja(capa, o, t, n, xc - 0.22, xc + 0.22, ys + r - 0.05, ys + r + 0.55, 0.0, 0.07, CREMA * 1.03)
		# puerta del fondo del portal con su marco
		_caja(capa, o, t, n, xc - 0.95, xc + 0.95, 0.0, 3.5, -gd, -gd + 0.04, MADERA_PAL)
		_caja(capa, o, t, n, xc - 0.98, xc + 0.98, 3.2, 3.42, -gd, -gd + 0.08, CREMA)
		_caja(capa, o, t, n, xc - 0.98, xc - 0.8, 0.0, 3.2, -gd, -gd + 0.08, CREMA)
		_caja(capa, o, t, n, xc + 0.8, xc + 0.98, 0.0, 3.2, -gd, -gd + 0.08, CREMA)
		_caja(capa, o, t, n, xc - 0.02, xc + 0.02, 0.0, 3.2, -gd, -gd + 0.05, TINTA)
		_caja(capa, o, t, n, x0, x1, 0.0, 0.9, -gd, -gd + 0.03, ROJO_PAL)
		# ventana alta con balcón
		_ventana(capa, o, t, n, xc, hp, h, k, nb)
	# imposta corrida entre plantas
	_caja(capa, o, t, n, 0.0, l, hp - 0.12, hp + 0.12, 0.0, 0.18, CREMA * 1.03)
	_caja(capa, o, t, n, 0.0, l, hp - 0.14, hp - 0.11, 0.0, 0.19, TINTA)
	# planta alta lisa hasta el pretil
	_pared(capa, o, t, n, cw, l - cw, hp + 0.12, top, 0.0, 1.0, CREMA)
	# cornisa con dentículos
	_caja(capa, o, t, n, -0.1, l + 0.1, h - 0.6, h - 0.45, 0.0, 0.3, CREMA * 0.96)
	var x := 0.1
	while x < l - 0.1:
		_caja(capa, o, t, n, x, x + 0.13, h - 0.45, h - 0.27, 0.0, 0.26, CREMA * 1.02)
		x += 0.3
	_caja(capa, o, t, n, -0.2, l + 0.2, h - 0.27, h - 0.05, 0.0, 0.5, CREMA)
	_caja(capa, o, t, n, -0.2, l + 0.2, h - 0.31, h - 0.27, 0.0, 0.51, TINTA)
	_caja(capa, o, t, n, -0.1, l + 0.1, h - 0.05, top, -0.2, 0.12, CREMA)
	# suciedad gris que baja de la cornisa y de los balcones (fotos del 28 nov. 2026)
	var rs := RandomNumberGenerator.new()
	rs.seed = int(l * 10.0)
	var sucio := Color(0.245, 0.235, 0.22)
	for j in int(l / 2.2):
		MtzAlrededores._chorrera(capa, o, t, n, rs.randf_range(0.3, l - 0.3), h - 0.6, rs.randf_range(0.8, 3.5), rs.randf_range(0.2, 0.9), rs, sucio)
	for k in nb:
		var xk := cw + bw * (k + 0.5)
		for j in 2:
			MtzAlrededores._chorrera(capa, o, t, n, xk + rs.randf_range(-1.1, 1.1), hp, rs.randf_range(0.6, 2.4), rs.randf_range(0.15, 0.5), rs, sucio)
	# frontón central con el reloj
	var c := l * 0.5
	var fw := minf(bw * 2.5, 13.0)
	_caja(capa, o, t, n, c - fw * 0.5, c + fw * 0.5, top, top + 0.35, -0.3, 0.25, CREMA)
	_fronton(capa, o, t, n, c, fw * 0.5, top + 0.35, 2.6, 0.2)
	_disco(capa, o + n * 0.24, t, n, c, top + 1.3, 0.72, TINTA, 20)
	_disco(capa, o + n * 0.26, t, n, c, top + 1.3, 0.63, Color(0.97, 0.96, 0.92), 20)
	_caja(capa, o, t, n, c - 0.025, c + 0.025, top + 1.3, top + 1.78, 0.26, 0.28, TINTA)
	_caja(capa, o, t, n, c - 0.025, c + 0.36, top + 1.28, top + 1.32, 0.26, 0.28, TINTA)
	# remate curvo sobre el vértice: arco macizo con moldura, volutas a los lados y bola
	var yr := top + 2.45
	_medio_disco(capa, o, t, n, c, yr, 1.05, -0.3, 0.3, CREMA)
	_medio_disco(capa, o, t, n, c, yr, 1.2, -0.22, 0.22, CREMA * 0.94)
	_medio_disco(capa, o + n * 0.305, t, n, c, yr, 0.82, 0.0, 0.0, CREMA * 1.05, true)
	_caja(capa, o, t, n, c - 0.13, c + 0.13, yr + 1.2, yr + 1.5, -0.13, 0.13, CREMA)
	for sx: float in [-1.0, 1.0]:
		_medio_disco(capa, o, t, n, c + sx * 1.45, yr - 0.05, 0.42, -0.2, 0.2, CREMA * 0.97)


static func _ventana(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xc: float, hp: float,
		h: float, k: int, nb: int, alas := true) -> void:
	var y0 := hp + 0.25
	var y1 := minf(h - 1.5, y0 + 3.7)
	var w := 0.8
	# hoja de madera con montantes y cristales arriba
	_caja(capa, o, t, n, xc - w, xc + w, y0, y1, 0.0, 0.03, MADERA_PAL)
	_caja(capa, o, t, n, xc - w + 0.12, xc + w - 0.12, y1 - 1.0, y1 - 0.12, 0.0, 0.035, Color(0.2, 0.24, 0.27))
	_caja(capa, o, t, n, xc - 0.025, xc + 0.025, y0, y1, 0.0, 0.05, TINTA)
	# marco y guardapolvo
	_caja(capa, o, t, n, xc - w - 0.2, xc - w, y0, y1, 0.0, 0.08, CREMA * 1.04)
	_caja(capa, o, t, n, xc + w, xc + w + 0.2, y0, y1, 0.0, 0.08, CREMA * 1.04)
	_caja(capa, o, t, n, xc - w - 0.2, xc + w + 0.2, y1, y1 + 0.22, 0.0, 0.08, CREMA * 1.04)
	_caja(capa, o, t, n, xc - w - 0.38, xc + w + 0.38, y1 + 0.32, y1 + 0.48, 0.0, 0.2, CREMA * 1.06)
	_caja(capa, o, t, n, xc - w - 0.38, xc + w + 0.38, y1 + 0.3, y1 + 0.33, 0.0, 0.21, TINTA)
	# balcón: losa sobre ménsulas y baranda de hierro; en las alas el balcón es corrido
	var corrido := alas and (k < 3 or k >= nb - 3)
	var bx := 1.2
	var y := hp + 0.12
	_caja(capa, o, t, n, xc - bx, xc + bx, y, y + 0.14, 0.0, 0.7, CREMA * 0.98)
	_caja(capa, o, t, n, xc - bx, xc + bx, y - 0.02, y, 0.0, 0.71, TINTA)
	for mx in [xc - bx + 0.2, xc + bx - 0.3]:
		_caja(capa, o, t, n, mx, mx + 0.1, y - 0.5, y, 0.0, 0.5, CREMA * 0.9)
	var ry := y + 0.14
	_caja(capa, o, t, n, xc - bx, xc + bx, ry + 0.95, ry + 1.0, 0.62, 0.68, HIERRO)
	_caja(capa, o, t, n, xc - bx, xc + bx, ry + 0.08, ry + 0.12, 0.62, 0.68, HIERRO)
	var xx := xc - bx
	while xx <= xc + bx + 0.001:
		_caja(capa, o, t, n, xx, xx + 0.025, ry, ry + 0.98, 0.63, 0.66, HIERRO)
		xx += 0.13
	for sx in [xc - bx, xc + bx - 0.03]:
		_caja(capa, o, t, n, sx, sx + 0.03, ry, ry + 1.0, 0.0, 0.68, HIERRO)
	if corrido:
		# baranda que sigue hasta el vano vecino
		var w2 := 5.2 * 0.5
		_caja(capa, o, t, n, xc - w2, xc + w2, y, y + 0.14, 0.0, 0.7, CREMA * 0.98)
		_caja(capa, o, t, n, xc - w2, xc + w2, ry + 0.95, ry + 1.0, 0.62, 0.68, HIERRO)
		var zx := xc - w2
		while zx <= xc + w2:
			_caja(capa, o, t, n, zx, zx + 0.025, ry, ry + 0.98, 0.63, 0.66, HIERRO)
			zx += 0.13


## Plano horizontal (piso o techo) de x0 a x1 y de d0 a d1 a la altura y.
static func _plano(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float,
		d0: float, d1: float, y: float, cara: Vector3, col: Color) -> void:
	var up := Vector3.UP * y
	_cara(capa, o + t * x0 + n * d0 + up, o + t * x1 + n * d0 + up, o + t * x1 + n * d1 + up,
			o + t * x0 + n * d1 + up, cara, col)


## Pared paralela a la fachada a la profundidad d, mirando hacia +n (lado 1) o -n (lado -1).
static func _pared(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float,
		y0: float, y1: float, d: float, lado: float, col: Color) -> void:
	var b := o + n * d
	_cara(capa, b + t * x0 + Vector3.UP * y0, b + t * x0 + Vector3.UP * y1, b + t * x1 + Vector3.UP * y1,
			b + t * x1 + Vector3.UP * y0, n * lado, col)


## Pared perpendicular a la fachada en x, de d0 a d1, mirando hacia +t (lado 1) o -t.
static func _lado(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x: float, d0: float, d1: float,
		y0: float, y1: float, lado: float, col: Color) -> void:
	var b := o + t * x
	_cara(capa, b + n * d0 + Vector3.UP * y0, b + n * d0 + Vector3.UP * y1, b + n * d1 + Vector3.UP * y1,
			b + n * d1 + Vector3.UP * y0, t * lado, col)


## Muro sobre un arco de medio punto: enjutas delante y detrás, intradós y filete de tinta.
static func _arco(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xc: float, r: float, ys: float,
		yt: float, e: float, col := CREMA) -> void:
	var seg := 14
	for i in seg:
		var a0 := PI - PI * i / seg
		var a1 := PI - PI * (i + 1) / seg
		var p0 := Vector2(xc + r * cos(a0), ys + r * sin(a0))
		var p1 := Vector2(xc + r * cos(a1), ys + r * sin(a1))
		for dd in [[0.0, 1.0], [-e, -1.0]]:
			var d: float = dd[0]
			var b := o + n * d
			var nn: Vector3 = n * float(dd[1])
			_cara(capa, b + t * p0.x + Vector3.UP * p0.y, b + t * p0.x + Vector3.UP * yt,
					b + t * p1.x + Vector3.UP * yt, b + t * p1.x + Vector3.UP * p1.y, nn, col if d == 0.0 else Color(0.26, 0.25, 0.235))
		# intradós: mira hacia el centro del arco
		var am := (a0 + a1) * 0.5
		var hacia := -(t * cos(am) + Vector3.UP * sin(am))
		var q0 := o + t * p0.x + Vector3.UP * p0.y
		var q1 := o + t * p1.x + Vector3.UP * p1.y
		_cara(capa, q0, q1, q1 - n * e, q0 - n * e, hacia, Color(0.29, 0.28, 0.26))
		# filete de tinta en el borde del arco
		var k0 := Vector2(xc + (r + 0.07) * cos(a0), ys + (r + 0.07) * sin(a0))
		var k1 := Vector2(xc + (r + 0.07) * cos(a1), ys + (r + 0.07) * sin(a1))
		var f := o + n * 0.012
		_cara(capa, f + t * p0.x + Vector3.UP * p0.y, f + t * k0.x + Vector3.UP * k0.y,
				f + t * k1.x + Vector3.UP * k1.y, f + t * p1.x + Vector3.UP * p1.y, n, TINTA)


## Frontón triangular macizo sobre la cornisa.
static func _fronton(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, c: float, hw: float, y0: float,
		alto: float, d: float) -> void:
	for dd in [[d, 1.0], [-0.3, -1.0]]:
		var b := o + n * float(dd[0])
		var a := capa.punto(b + t * (c - hw) + Vector3.UP * y0, n * float(dd[1]), CREMA, Vector2.ZERO)
		var bb := capa.punto(b + t * c + Vector3.UP * (y0 + alto), n * float(dd[1]), CREMA, Vector2.ZERO)
		var cc := capa.punto(b + t * (c + hw) + Vector3.UP * y0, n * float(dd[1]), CREMA, Vector2.ZERO)
		capa.tri_n(a, bb, cc, n * float(dd[1]))
	# vertientes y filete de tinta
	for s: float in [-1.0, 1.0]:
		var p0 := o + t * (c + s * hw) + Vector3.UP * y0
		var p1 := o + t * c + Vector3.UP * (y0 + alto)
		var lad := (p1 - p0).normalized()
		var nn := lad.cross(n).normalized()
		if nn.y < 0.0:
			nn = -nn
		_cara(capa, p0 + n * (d + 0.15) + nn * 0.2, p1 + n * (d + 0.15) + nn * 0.2, p1 - n * 0.3 + nn * 0.2,
				p0 - n * 0.3 + nn * 0.2, nn, CREMA * 1.02)
		_cara(capa, p0 + n * (d + 0.16), p1 + n * (d + 0.16), p1 + n * (d + 0.16) + nn * 0.2,
				p0 + n * (d + 0.16) + nn * 0.2, n, CREMA * 0.95)
		_cara(capa, p0 + n * (d + 0.165) + nn * 0.2, p1 + n * (d + 0.165) + nn * 0.2,
				p1 + n * (d + 0.165) + nn * 0.26, p0 + n * (d + 0.165) + nn * 0.26, n, TINTA)


static func _disco(capa: MtzCapa, o: Vector3, t: Vector3, nn: Vector3, xc: float, y: float, rr: float,
		col: Color, seg: int) -> void:
	var c0 := capa.punto(o + t * xc + Vector3.UP * y, nn, col, Vector2.ZERO)
	var prev := -1
	for i in seg + 1:
		var a := TAU * i / seg
		var id := capa.punto(o + t * (xc + rr * cos(a)) + Vector3.UP * (y + rr * sin(a)), nn, col, Vector2.ZERO)
		if prev >= 0:
			capa.tri_n(c0, prev, id, nn)
		prev = id



## Medio disco macizo (arco del remate): cara delantera, trasera y canto curvo.
## Con solo_cara dibuja únicamente la cara delantera (moldura plana).
static func _medio_disco(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xc: float, y: float,
		r: float, d0: float, d1: float, col: Color, solo_cara := false) -> void:
	var seg := 16
	for dd in ([[d1, 1.0]] if solo_cara else [[d1, 1.0], [d0, -1.0]]):
		var b := o + n * float(dd[0])
		var nn: Vector3 = n * float(dd[1])
		var c0 := capa.punto(b + t * xc + Vector3.UP * y, nn, col, Vector2.ZERO)
		var prev := -1
		for i in seg + 1:
			var a := PI * i / seg
			var id := capa.punto(b + t * (xc + r * cos(a)) + Vector3.UP * (y + r * sin(a)), nn, col, Vector2.ZERO)
			if prev >= 0:
				capa.tri_n(c0, prev, id, nn)
			prev = id
	if solo_cara:
		return
	for i in seg:
		var a0 := PI * i / seg
		var a1 := PI * (i + 1) / seg
		var am := (a0 + a1) * 0.5
		var fuera := t * cos(am) + Vector3.UP * sin(am)
		var p0 := o + t * (xc + r * cos(a0)) + Vector3.UP * (y + r * sin(a0))
		var p1 := o + t * (xc + r * cos(a1)) + Vector3.UP * (y + r * sin(a1))
		_cara(capa, p0 + n * d0, p0 + n * d1, p1 + n * d1, p1 + n * d0, fuera, col * 0.97)
	# filete de tinta por el borde delantero
	for i in seg:
		var a0 := PI * i / seg
		var a1 := PI * (i + 1) / seg
		var f := o + n * (d1 + 0.004)
		_cara(capa, f + t * (xc + r * cos(a0)) + Vector3.UP * (y + r * sin(a0)),
				f + t * (xc + (r - 0.05) * cos(a0)) + Vector3.UP * (y + (r - 0.05) * sin(a0)),
				f + t * (xc + (r - 0.05) * cos(a1)) + Vector3.UP * (y + (r - 0.05) * sin(a1)),
				f + t * (xc + r * cos(a1)) + Vector3.UP * (y + r * sin(a1)), n, TINTA)


## Fachadas a las calles laterales del Palacio: muro crema con zócalo rojo, puertas y ventanas
## enmarcadas abajo, balcones de hierro arriba y la misma cornisa (foto de la calle Milanés).
static func palacio_lado(capa: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, h: float) -> void:
	var hp := 6.7
	var top := h + 0.5
	var cw := 1.3
	_pared(capa, o, t, n, 0.0, l, -0.6, top, 0.0, 1.0, CREMA)
	_caja(capa, o, t, n, 0.0, l, 0.0, 0.9, 0.0, 0.03, ROJO_PAL)
	for x0 in [0.0, l - cw]:
		_caja(capa, o, t, n, x0, x0 + cw, 0.0, top, 0.0, 0.06, CREMA)
		_caja(capa, o, t, n, x0, x0 + cw, 0.0, 1.0, 0.06, 0.09, ROJO_PAL)
		var y := 1.45
		while y < hp - 0.3:
			_caja(capa, o, t, n, x0, x0 + cw, y, y + 0.05, 0.06, 0.08, CREMA * 0.8)
			y += 0.55
	var nb := maxi(1, floori((l - 2.0 * cw) / 4.2))
	var bw := (l - 2.0 * cw) / nb
	for k in nb:
		var xc := cw + bw * (k + 0.5)
		# puerta alta de madera con marco claro y dintel
		_caja(capa, o, t, n, xc - 0.75, xc + 0.75, 0.0, 3.6, 0.0, 0.03, MADERA)
		_caja(capa, o, t, n, xc - 0.02, xc + 0.02, 0.0, 3.6, 0.0, 0.05, TINTA)
		_caja(capa, o, t, n, xc - 0.95, xc - 0.75, 0.0, 3.6, 0.0, 0.08, CREMA * 1.04)
		_caja(capa, o, t, n, xc + 0.75, xc + 0.95, 0.0, 3.6, 0.0, 0.08, CREMA * 1.04)
		_caja(capa, o, t, n, xc - 0.95, xc + 0.95, 3.6, 3.85, 0.0, 0.1, CREMA * 1.04)
		_caja(capa, o, t, n, xc - 0.95, xc + 0.95, 3.58, 3.61, 0.0, 0.11, TINTA)
		_ventana(capa, o, t, n, xc, hp, h, k, nb, false)
	_caja(capa, o, t, n, 0.0, l, hp - 0.12, hp + 0.12, 0.0, 0.18, CREMA * 1.03)
	_caja(capa, o, t, n, 0.0, l, hp - 0.14, hp - 0.11, 0.0, 0.19, TINTA)
	_caja(capa, o, t, n, -0.1, l + 0.1, h - 0.6, h - 0.45, 0.0, 0.3, CREMA * 0.96)
	var x := 0.1
	while x < l - 0.1:
		_caja(capa, o, t, n, x, x + 0.13, h - 0.45, h - 0.27, 0.0, 0.26, CREMA * 1.02)
		x += 0.3
	_caja(capa, o, t, n, -0.2, l + 0.2, h - 0.27, h - 0.05, 0.0, 0.5, CREMA)
	_caja(capa, o, t, n, -0.2, l + 0.2, h - 0.31, h - 0.27, 0.0, 0.51, TINTA)
	_caja(capa, o, t, n, -0.1, l + 0.1, h - 0.05, top, -0.2, 0.12, CREMA)
