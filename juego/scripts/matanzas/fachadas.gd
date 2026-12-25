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
	"Gener y del Monte": {"color": "bdb8ab", "alto": 13.5, "estilo": "colonial", "arcos": true,
		"balcon": true, "cornisa": true, "atico": true},
	# azul con pilastras y marcos blancos, balcones de hierro (fotos 5978027741 y 5981521230)
	"Empresa Eléctrica Matanzas": {"color": "3f79bd", "alto": 11.0, "estilo": "colonial",
		"balcon": true, "cornisa": true, "pilastras": "f2f0ea"},
	# Liceo: crema, ventanas altas en arco, balaustrada arriba (fotos 5978575312 y Liberty_park)
	"Salón de Conciertos José White": {"color": "ece2c6", "alto": 10.0, "estilo": "colonial",
		"arcos": true, "balaustrada": true, "cornisa": true},
	# amarillo con persianas verdes y balaustradas (fotos 5978575312 y Liberty_park)
	"Hotel Velazco": {"color": "eec35a", "alto": 11.5, "estilo": "colonial", "balcon": true,
		"balaustrada": true, "cornisa": true, "persiana": "2f6b45"},
	# dos plantas con portales de arcos hacia el parque (estereoscopia de 1899)
	"Palacio de Gobierno": {"color": "ece7da", "alto": 11.0, "estilo": "colonial", "arcos": true,
		"portales": true, "cornisa": true},
	# tres plantas de los años cincuenta, verde menta con marcos verdes y planta baja de mármol
	# gris (foto 5980956413)
	"PCC Provincial": {"color": "bfe2cf", "alto": 11.0, "estilo": "moderno", "cornisa": true},
}


static func buscar(nombre: String) -> Dictionary:
	return SPEC.get(nombre, {})


## Relieve 3D en las paredes que dan al parque: cornisa, balcón, balaustrada, pilastras, portales.
static func relieve(capa: MtzCapa, s: Dictionary, p: Vector2, q: Vector2, nor: Vector3,
		base: float, h: float, ox: float, oz: float) -> void:
	var l := p.distance_to(q)
	if l < 5.0:
		return
	var medio := (p + q) * 0.5
	var hacia := (PARQUE - medio).normalized()
	if Vector2(nor.x, nor.z).dot(hacia) < 0.35:
		return
	var t := Vector3(q.x - p.x, 0, q.y - p.y) / l
	var o := Vector3(p.x - ox, base, p.y - oz)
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
