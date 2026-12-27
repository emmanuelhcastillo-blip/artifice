class_name MtzAlrededores
extends RefCounted
## Lo que rodea al Parque de la Libertad hacia el este: la Catedral de San Carlos Borromeo, sus
## dos parquecitos (el de la Catedral en Milanés y el de la Rueda en Medio) y el callejón de la
## Sacristía. Posiciones de OpenStreetMap; aspecto desde fotos de 2026 (vladimirmf, 29 may. 2026,
## y 14ymedio, 31 ago. 2026), usadas solo como referencia de modelado, nunca como textura.
## Todo va en coordenadas del mundo (+x este, +z sur) y se pasa a la tesela restando su origen.

const PIEDRA := Color(0.35, 0.355, 0.355, 3.0)
const PIEDRA_OSC := Color(0.26, 0.26, 0.25, 3.0)
const REPELLO := Color(0.73, 0.69, 0.61, 3.0)
const REPELLO_LADO := Color(0.74, 0.68, 0.56, 3.0)
const MADERA := Color(0.17, 0.13, 0.1)
const HIERRO := Color(0.06, 0.06, 0.065)
const OSCURO := Color(0.07, 0.065, 0.07)
const TEJA := Color(0.8, 0.53, 0.43)
const TINTA := Color(0.07, 0.06, 0.08)

## Huella de OSM 434297136: la fachada de las dos torres da a Jovellanos (x = 75,9).
const FRENTE_X := 75.9
const SUR_Z := 140.0
const NORTE_Z := 103.6
const NAVE_X0 := 21.0
const NAVE_X1 := 67.4
const NAVE_Z0 := 103.6
const NAVE_Z1 := 137.6
const ALTO_NAVE := 13.0


static func _f(x: float, z: float, base: float, ox: float, oz: float) -> Vector3:
	return Vector3(x - ox, base, z - oz)


## Edificios del mapa que se hacen aquí enteros: la tesela no les pone pared común.
static func propio(nombre: String) -> bool:
	return nombre == "Catedral de Matanzas"


## Huellas viejas sin nombre que quedaron debajo de la Catedral en los datos del juego (una de
## ellas asomaba delante de la fachada como una casa de dos plantas con persianas de metal).
static func tapado(anillo: PackedVector2Array) -> bool:
	var cx := 0.0
	var cz := 0.0
	for p in anillo:
		cx += p.x
		cz += p.y
	cx /= maxf(1.0, anillo.size())
	cz /= maxf(1.0, anillo.size())
	return cx > NAVE_X0 and cx < FRENTE_X + 1.0 and cz > NORTE_Z and cz < SUR_Z


static func hacer(c: MtzCapa, nombre: String, ox: float, oz: float) -> void:
	if nombre == "Catedral de Matanzas":
		catedral(c, ox, oz)


# ---------------------------------------------------------------- Catedral

static func catedral(c: MtzCapa, ox: float, oz: float) -> void:
	var base := MtzDatos.alt(48.0, 121.0)
	# marco de la fachada de Jovellanos: x crece de sur a norte, d hacia la calle
	var o := _f(FRENTE_X, SUR_Z, base, ox, oz)
	var t := Vector3(0, 0, -1)
	var n := Vector3(1, 0, 0)
	var ancho := SUR_Z - NORTE_Z
	var torre := 6.4
	# nave: caja de repello con pilastras, ventanas altas y cornisa
	MtzParque._caja(c, o, t, n, SUR_Z - NAVE_Z1, ancho, -0.8, ALTO_NAVE, -(FRENTE_X - NAVE_X0), -(FRENTE_X - NAVE_X1), REPELLO_LADO)
	# cuerpo entre las torres, un poco hundido respecto a ellas
	_cuerpo_fachada(c, o, t, n, torre, ancho - torre)
	# las dos torres de piedra
	_torre(c, o, t, n, 0.0, torre, base)
	_torre(c, o, t, n, ancho - torre, ancho, base)
	# lados de la nave
	var on := _f(NAVE_X1, NAVE_Z0, base, ox, oz)
	_lado_nave(c, on, Vector3(-1, 0, 0), Vector3(0, 0, -1), NAVE_X1 - NAVE_X0, true)
	var os := _f(NAVE_X0, NAVE_Z1, base, ox, oz)
	_lado_nave(c, os, Vector3(1, 0, 0), Vector3(0, 0, 1), NAVE_X1 - NAVE_X0 - 1.0, false)
	# espalda al callejón de la Sacristía: dos filas de ventanas con persianas
	_espalda(c, _f(NAVE_X0, NAVE_Z0, base, ox, oz), Vector3(0, 0, 1), Vector3(-1, 0, 0), NAVE_Z1 - NAVE_Z0)
	# cúpula sobre el crucero, con tambor ochavado y linterna
	_cupula(c, Vector3(40.0 - ox, base, 121.0 - oz), 4.2)


static func _cuerpo_fachada(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float) -> void:
	var d := -0.45
	var on := o + n * d
	var y1 := 12.2
	var xc := (x0 + x1) * 0.5
	var puertas := [[xc - 1.6, xc + 1.6, 0.0, 5.9, true], [x0 + 1.9, x0 + 4.3, 0.0, 4.8, true], [x1 - 4.3, x1 - 1.9, 0.0, 4.8, true]]
	MtzParque._muro(c, on, t, n, x0, x1, 0.0, y1, puertas, REPELLO)
	# fondo oscuro detrás del muro y techo del cuerpo
	MtzParque._caja(c, o, t, n, x0, x1, -0.8, y1 + 0.1, -8.8, d - 0.7, REPELLO * 0.5)
	for h: Array in puertas:
		MtzParque._hueco(c, on, t, n, h, 0.6, REPELLO, Color(0.065, 0.05, 0.04, 0.5))
		var r: float = (float(h[1]) - float(h[0])) * 0.5
		MtzParque._archivolta(c, on, t, n, (float(h[0]) + float(h[1])) * 0.5, float(h[3]) - r, r, r + 0.38, 0.12, PIEDRA)
		# clave del arco y moldura exterior
		var hx: float = (float(h[0]) + float(h[1])) * 0.5
		MtzParque._caja(c, on, t, n, hx - 0.26, hx + 0.26, float(h[3]) - 0.1, float(h[3]) + 0.55, 0.0, 0.2, PIEDRA * 1.05)
		MtzParque._archivolta(c, on, t, n, hx, float(h[3]) - r, r + 0.38, r + 0.52, 0.18, PIEDRA * 0.95)
		MtzParque._caja(c, on, t, n, float(h[0]) - 0.38, float(h[0]), 0.0, float(h[3]) - r, 0.0, 0.12, PIEDRA)
		MtzParque._caja(c, on, t, n, float(h[1]), float(h[1]) + 0.38, 0.0, float(h[3]) - r, 0.0, 0.12, PIEDRA)
		# clavos de las hojas
		MtzParque._pared(c, on, t, n, (float(h[0]) + float(h[1])) * 0.5 - 0.02, (float(h[0]) + float(h[1])) * 0.5 + 0.02, 0.0, float(h[3]) - r, -0.58, OSCURO)
		# escalones de piedra
		MtzParque._caja(c, o, t, n, float(h[0]) - 0.5, float(h[1]) + 0.5, -0.3, 0.16, d, d + 0.75, PIEDRA)
		MtzParque._caja(c, o, t, n, float(h[0]) - 0.3, float(h[1]) + 0.3, -0.3, 0.32, d, d + 0.4, PIEDRA * 1.03)
	# pilastras de piedra pareadas
	for px: float in [x0 + 0.75, x0 + 5.3, xc - 2.6, xc + 2.6, x1 - 5.3, x1 - 0.75]:
		MtzParque._caja(c, on, t, n, px - 0.4, px + 0.4, 0.0, y1, 0.0, 0.2, REPELLO * 0.84)
		MtzParque._caja(c, on, t, n, px - 0.28, px + 0.28, 1.2, y1 - 0.9, 0.2, 0.32, REPELLO * 0.8)
		MtzParque._caja(c, on, t, n, px - 0.47, px + 0.47, 0.0, 1.2, 0.0, 0.4, PIEDRA)
		MtzParque._caja(c, on, t, n, px - 0.55, px + 0.55, y1 - 0.9, y1 - 0.55, 0.0, 0.42, PIEDRA)
	# ventanas con balcón y frontón quebrado encima de cada puerta
	var ventanas := [[xc - 1.0, xc + 1.0, 7.1, 10.0], [x0 + 2.3, x0 + 3.9, 7.1, 9.6], [x1 - 3.9, x1 - 2.3, 7.1, 9.6]]
	for v: Array in ventanas:
		var a: float = v[0]
		var b: float = v[1]
		MtzParque._caja(c, on, t, n, a, b, float(v[2]), float(v[3]), -0.05, 0.0, OSCURO)
		MtzParque._persiana(c, on, t, n, a + 0.1, b - 0.1, float(v[2]), float(v[3]) - 0.1, -0.03, Color(0.12, 0.08, 0.06))
		var xr := a + 0.12
		while xr < b - 0.08:
			MtzParque._caja(c, on, t, n, xr, xr + 0.035, float(v[2]), float(v[3]), -0.02, 0.01, HIERRO)
			xr += 0.16
		_marco_orejas(c, on, t, n, a, b, float(v[2]), float(v[3]), PIEDRA)
		MtzParque._caja(c, on, t, n, a - 0.5, b + 0.5, float(v[2]) - 0.25, float(v[2]), 0.0, 0.7, PIEDRA)
		MtzParque._balaustrada(c, on, t, n, a - 0.4, b + 0.4, float(v[2]), 0.85, 0.0, 0.62, PIEDRA * 1.05, 0.22)
		MtzParque._caja(c, on, t, n, a - 0.55, b + 0.55, float(v[3]) + 0.28, float(v[3]) + 0.5, 0.0, 0.36, PIEDRA)
		MtzParque._caja(c, on, t, n, a - 0.45, a + 0.25, float(v[3]) + 0.5, float(v[3]) + 0.95, 0.0, 0.3, PIEDRA)
		MtzParque._caja(c, on, t, n, b - 0.25, b + 0.45, float(v[3]) + 0.5, float(v[3]) + 0.95, 0.0, 0.3, PIEDRA)
		# copete curvo sobre el dintel de la ventana, como en las fotos
		MtzParque._archivolta(c, on, t, n, (a + b) * 0.5, float(v[3]) + 0.95, (b - a) * 0.42, (b - a) * 0.42 + 0.22, 0.3, PIEDRA * 1.04)
		MtzParque._caja(c, on, t, n, (a + b) * 0.5 - 0.14, (a + b) * 0.5 + 0.14, float(v[3]) + 0.95, float(v[3]) + 1.35 + (b - a) * 0.3, 0.0, 0.32, PIEDRA * 1.06)
		# ménsulas bajo el balcón
		for mx: float in [a - 0.25, b + 0.25]:
			MtzParque._caja(c, on, t, n, mx - 0.12, mx + 0.12, float(v[2]) - 0.75, float(v[2]) - 0.25, 0.0, 0.5, PIEDRA * 0.95)
	# recuadros de moldura entre las pilastras de la planta alta
	var bordes := [x0 + 0.75, x0 + 5.3, xc - 2.6, xc + 2.6, x1 - 5.3, x1 - 0.75]
	for bi in bordes.size() - 1:
		var pa: float = bordes[bi] + 0.6
		var pb: float = bordes[bi + 1] - 0.6
		if pb - pa < 0.8:
			continue
		for yy: Array in [[6.7, 6.9], [10.55, 10.75]]:
			MtzParque._caja(c, on, t, n, pa, pb, yy[0], yy[1], 0.0, 0.08, REPELLO * 0.86)
		MtzParque._caja(c, on, t, n, pa, pa + 0.12, 6.7, 10.75, 0.0, 0.08, REPELLO * 0.86)
		MtzParque._caja(c, on, t, n, pb - 0.12, pb, 6.7, 10.75, 0.0, 0.08, REPELLO * 0.86)
	# cornisa intermedia sobre las puertas, como en las fotos
	MtzParque._caja(c, on, t, n, x0, x1, 6.15, 6.45, 0.0, 0.3, REPELLO * 0.86)
	MtzParque._cornisa(c, on, t, n, x0, x1, 6.45, 0.35, REPELLO * 0.9)
	# entablamento y cornisa
	MtzParque._caja(c, on, t, n, x0, x1, 10.9, 11.6, 0.0, 0.2, PIEDRA)
	MtzParque._cornisa(c, on, t, n, x0, x1, y1 - 0.55, 0.7, PIEDRA)
	# ático central con la hornacina del santo, aletas a los lados y remates
	var a0 := xc - 5.4
	var a1 := xc + 5.4
	MtzParque._caja(c, on, t, n, a0, a1, y1, y1 + 3.3, -0.6, 0.0, REPELLO)
	MtzParque._caja(c, on, t, n, a0, a0 + 0.7, y1, y1 + 3.3, 0.0, 0.25, PIEDRA)
	MtzParque._caja(c, on, t, n, a1 - 0.7, a1, y1, y1 + 3.3, 0.0, 0.25, PIEDRA)
	for s: float in [-1.0, 1.0]:
		var e := xc + s * 6.3
		MtzParque._caja(c, on, t, n, minf(e, e - s * 0.9), maxf(e, e - s * 0.9), y1, y1 + 1.3, -0.5, 0.15, PIEDRA)
		MtzParque._caja(c, on, t, n, minf(e - s * 0.9, e - s * 1.1), maxf(e - s * 0.9, e - s * 1.1), y1, y1 + 2.0, -0.5, 0.15, PIEDRA)
	# frontón curvo que remata el ático (fotos de 2026)
	MtzFachadas._medio_disco(c, on, t, n, xc, y1 + 3.3, 2.5, -0.6, 0.0, REPELLO, true)
	MtzParque._archivolta(c, on, t, n, xc, y1 + 3.3, 2.5, 2.85, 0.28, PIEDRA)
	MtzParque._caja(c, on, t, n, a0 - 0.2, a1 + 0.2, y1 + 3.15, y1 + 3.4, 0.0, 0.35, PIEDRA)
	_pinaculo(c, on, t, n, xc, y1 + 3.3 + 2.85, 0.1, 0.4, 1.0, PIEDRA)
	var hn := [xc - 0.8, xc + 0.8, y1 + 0.35, y1 + 2.9, true]
	MtzParque._hueco(c, on, t, n, hn, 0.45, REPELLO, REPELLO * 0.6, Color(0, 0, 0, 0), true)
	MtzParque._archivolta(c, on, t, n, xc, y1 + 2.1, 0.8, 1.1, 0.1, PIEDRA)
	# la imagen blanca dentro de la hornacina
	var blanco := Color(0.92, 0.9, 0.86)
	MtzParque._caja(c, on, t, n, xc - 0.28, xc + 0.28, y1 + 0.4, y1 + 0.55, -0.42, -0.08, blanco * 0.9)
	MtzParque._caja(c, on, t, n, xc - 0.22, xc + 0.22, y1 + 0.55, y1 + 1.85, -0.36, -0.12, blanco)
	MtzParque._caja(c, on, t, n, xc - 0.12, xc + 0.12, y1 + 1.85, y1 + 2.15, -0.3, -0.16, blanco)
	MtzParque._cornisa(c, on, t, n, a0, a1, y1 + 3.3, 0.45, PIEDRA)
	for px: float in [a0 + 0.35, xc, a1 - 0.35]:
		_pinaculo(c, on, t, n, px, y1 + 3.8, -0.2, 0.45, 1.4, PIEDRA)
	_cruz(c, on, t, n, xc, y1 + 5.2, -0.2)
	# pretil sobre las partes de los lados
	MtzParque._caja(c, on, t, n, x0, a0, y1, y1 + 0.9, -0.5, 0.05, PIEDRA)
	MtzParque._caja(c, on, t, n, a1, x1, y1, y1 + 0.9, -0.5, 0.05, PIEDRA)


## Torre de piedra: fuste macizo con zócalo, imposta, ventanita y óculo; campanario con un arco
## por cara y su campana; pináculos en las esquinas; remate escalonado con cruz.
static func _torre(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, base: float) -> void:
	var w := x1 - x0
	var fuste := 16.4
	MtzParque._caja(c, o, t, n, x0, x1, -0.8, fuste, -w, 0.0, PIEDRA)
	MtzParque._caja(c, o, t, n, x0 - 0.18, x1 + 0.18, -0.8, 1.2, -w - 0.18, 0.18, PIEDRA_OSC)
	MtzParque._caja(c, o, t, n, x0 - 0.22, x1 + 0.22, 7.55, 8.0, -w - 0.22, 0.22, PIEDRA * 1.06)
	MtzParque._caja(c, o, t, n, x0 - 0.12, x1 + 0.12, 8.0, 8.12, -w - 0.12, 0.12, PIEDRA_OSC)
	MtzParque._caja(c, o, t, n, x0 - 0.16, x1 + 0.16, 13.4, 13.75, -w - 0.16, 0.16, PIEDRA * 1.05)
	# cuatro caras de la torre (marcos propios) para las ventanas y las juntas de sillería
	var centro := o + t * (x0 + w * 0.5) + n * (-w * 0.5)
	for k in 4:
		var nn := n.rotated(Vector3.UP, k * PI * 0.5)
		var tt := (-nn).cross(Vector3.UP)
		var oc := centro + nn * (w * 0.5) - tt * (w * 0.5)
		# juntas horizontales de los sillares
		var y := 1.25
		var fila := 0
		var rsi := RandomNumberGenerator.new()
		rsi.seed = 77 + k * 13 + int(absf(oc.z))
		while y < fuste - 0.6:
			var hy := 0.6
			var xs := 0.06 - (0.55 if fila % 2 == 1 else 0.0)
			while xs < w - 0.06:
				var lb := rsi.randf_range(0.9, 1.3)
				var a := maxf(xs, 0.06)
				var b := minf(xs + lb, w - 0.06) - 0.035
				if b > a + 0.1:
					var tono := PIEDRA * rsi.randf_range(0.9, 1.07)
					tono.a = 3.0
					MtzParque._pared(c, oc, tt, nn, a, b, y + 0.035, y + hy, 0.006, tono)
				xs += lb
			y += hy
			fila += 1
		# recuadro bajo, ventanita enrejada y óculo
		MtzParque._caja(c, oc, tt, nn, w * 0.5 - 0.75, w * 0.5 + 0.75, 3.3, 4.3, -0.1, 0.0, OSCURO)
		MtzParque._marco(c, oc, tt, nn, w * 0.5 - 0.75, w * 0.5 + 0.75, 3.3, 4.3, 0.22, 0.12, PIEDRA * 1.04)
		var x := w * 0.5 - 0.68
		while x < w * 0.5 + 0.7:
			MtzParque._caja(c, oc, tt, nn, x, x + 0.04, 3.3, 4.3, 0.0, 0.05, HIERRO)
			x += 0.17
		MtzParque._hueco(c, oc, tt, nn, [w * 0.5 - 0.55, w * 0.5 + 0.55, 11.6, 12.9, true], 0.25, PIEDRA, OSCURO)
		MtzParque._archivolta(c, oc, tt, nn, w * 0.5, 12.35, 0.55, 0.78, 0.08, PIEDRA * 1.04)
		MtzParque._cornisa(c, oc, tt, nn, -0.25, w + 0.25, fuste - 0.5, 0.7, PIEDRA)
		# pretil con balaustres en la terraza del fuste y pináculos en las esquinas
		MtzParque._balaustrada(c, oc, tt, nn, 0.6, w - 0.6, fuste, 0.95, 0.1, 0.35, PIEDRA * 1.03, 0.28)
		_pinaculo(c, oc, tt, nn, 0.05, fuste + 0.2, 0.1, 0.6, 3.0, PIEDRA)
		# pilastras de esquina del fuste
		MtzParque._caja(c, oc, tt, nn, -0.05, 0.55, 1.2, fuste - 0.5, 0.0, 0.1, PIEDRA * 1.03)
		MtzParque._caja(c, oc, tt, nn, w - 0.55, w + 0.05, 1.2, fuste - 0.5, 0.0, 0.1, PIEDRA * 1.03)
		# chorreras: manchas irregulares que bajan desde cornisas y ventanas (fotos de 2026)
		var rch := RandomNumberGenerator.new()
		rch.seed = absi(int(oc.x * 13.0 + oc.z * 7.0)) + k * 101
		var fuentes: Array = [[fuste - 0.6, 0.4, w - 0.4, 6], [13.4, 0.4, w - 0.4, 4], [7.55, 0.4, w - 0.4, 3],
			[3.3, w * 0.5 - 0.7, w * 0.5 + 0.7, 2], [11.6, w * 0.5 - 0.5, w * 0.5 + 0.5, 2]]
		for fu: Array in fuentes:
			for j in int(fu[3]):
				_chorrera(c, oc, tt, nn, rch.randf_range(fu[1], fu[2]), float(fu[0]) - rch.randf_range(0.0, 0.4), rch.randf_range(0.6, 4.8), rch.randf_range(0.1, 0.75), rch)
		# luneta semicircular a media altura, como en la foto
		MtzParque._caja(c, oc, tt, nn, w * 0.5 - 0.9, w * 0.5 + 0.9, 7.0, 7.15, 0.0, 0.18, PIEDRA * 1.05)
	# campanario (foto de la torre sur, mayo 2026): dos arcos por cara con campana, pilastra
	# central con hornacina, pilastras de esquina, cornisa volada y ático con pináculos
	var m := w * 0.14
	var b0 := fuste + 0.95
	var b1 := b0 + 7.8
	var wb := w - 2.0 * m
	var cb := centro
	MtzParque._caja(c, o, t, n, x0 + m + 0.6, x1 - m - 0.6, b0, b1, -w + m + 0.6, -m - 0.6, OSCURO)
	MtzParque._caja(c, o, t, n, x0 + m - 0.1, x1 - m + 0.1, fuste, b0, -w + m - 0.1, -m + 0.1, PIEDRA * 0.97)
	for k in 4:
		var nn := n.rotated(Vector3.UP, k * PI * 0.5)
		var tt := (-nn).cross(Vector3.UP)
		var oc := cb + nn * (wb * 0.5) - tt * (wb * 0.5)
		var aw := wb * 0.15
		var arcos := []
		for xc: float in [wb * 0.27, wb * 0.73]:
			arcos.append([xc - aw, xc + aw, b0 + 1.0, b1 - 1.35, true])
		MtzParque._muro(c, oc, tt, nn, 0.0, wb, b0, b1, arcos, PIEDRA)
		for ar: Array in arcos:
			var xc: float = (ar[0] + ar[1]) * 0.5
			MtzParque._hueco(c, oc, tt, nn, ar, 0.55, PIEDRA, OSCURO, Color(0, 0, 0, 0), false)
			MtzParque._archivolta(c, oc, tt, nn, xc, b1 - 1.35 - aw, aw, aw + 0.22, 0.09, PIEDRA * 1.05)
			# impostas del arco y repisa
			MtzParque._caja(c, oc, tt, nn, ar[0] - 0.22, ar[0] + 0.02, b1 - 1.35 - aw - 0.14, b1 - 1.35 - aw, 0.0, 0.16, PIEDRA * 1.04)
			MtzParque._caja(c, oc, tt, nn, ar[1] - 0.02, ar[1] + 0.22, b1 - 1.35 - aw - 0.14, b1 - 1.35 - aw, 0.0, 0.16, PIEDRA * 1.04)
			MtzParque._caja(c, oc, tt, nn, ar[0] - 0.2, ar[1] + 0.2, b0 + 0.82, b0 + 1.0, 0.0, 0.22, PIEDRA * 1.04)
			# campana de bronce verdosa colgada del arco
			var pc := oc + tt * xc + nn * (-0.55) + Vector3.UP * (b1 - 1.35 - aw - 0.5)
			_campana(c, pc, 0.36)
		# pilastra central con hornacina y su frontoncito
		MtzParque._caja(c, oc, tt, nn, wb * 0.43, wb * 0.57, b0, b1 - 0.2, 0.0, 0.3, PIEDRA * 1.05)
		MtzParque._caja(c, oc, tt, nn, wb * 0.47, wb * 0.53, b0 + 2.0, b0 + 3.6, 0.22, 0.3, OSCURO * 1.3)
		MtzParque._caja(c, oc, tt, nn, wb * 0.455, wb * 0.545, b0 + 3.6, b0 + 3.85, 0.3, 0.45, PIEDRA * 1.08)
		MtzParque._caja(c, oc, tt, nn, wb * 0.455, wb * 0.545, b0 + 1.8, b0 + 2.0, 0.3, 0.45, PIEDRA * 1.08)
		# pilastras de esquina dobles
		MtzParque._caja(c, oc, tt, nn, -0.15, 0.5, b0, b1, 0.0, 0.3, PIEDRA * 1.04)
		MtzParque._caja(c, oc, tt, nn, wb - 0.5, wb + 0.15, b0, b1, 0.0, 0.3, PIEDRA * 1.04)
		# cornisa escalonada con vuelo
		MtzParque._caja(c, oc, tt, nn, -0.25, wb + 0.25, b1 - 0.2, b1 + 0.05, 0.0, 0.42, PIEDRA * 1.03)
		MtzParque._cornisa(c, oc, tt, nn, -0.45, wb + 0.45, b1 + 0.05, 0.62, PIEDRA)
		MtzParque._caja(c, oc, tt, nn, -0.55, wb + 0.55, b1 + 0.62, b1 + 0.8, 0.0, 0.7, PIEDRA_OSC * 1.1)
		_pinaculo(c, oc, tt, nn, -0.25, b1 + 0.8, 0.35, 0.55, 1.9, PIEDRA)
	# ático con volutas, tambor octogonal y cupulita de tejas con linterna
	var r1 := wb - 0.9
	var ya := b1 + 0.8
	MtzParque._caja(c, o, t, n, x0 + (w - r1) * 0.5, x1 - (w - r1) * 0.5, ya, ya + 1.9, -w + (w - r1) * 0.5, -(w - r1) * 0.5, PIEDRA)
	for k in 4:
		var nn := n.rotated(Vector3.UP, k * PI * 0.5)
		var tt := (-nn).cross(Vector3.UP)
		var oc := cb + nn * (r1 * 0.5) - tt * (r1 * 0.5)
		MtzParque._cornisa(c, oc, tt, nn, -0.15, r1 + 0.15, ya + 1.9, 0.35, PIEDRA)
		MtzParque._caja(c, oc, tt, nn, r1 * 0.5 - 0.35, r1 * 0.5 + 0.35, ya + 0.3, ya + 1.0, -0.02, 0.0, OSCURO)
		# voluta: cuña inclinada que baja del tambor al ático
		for s: float in [-1.0, 1.0]:
			var xv := r1 * 0.5 + s * (r1 * 0.5 - 0.35)
			MtzParque._caja(c, oc, tt, nn, xv - 0.18, xv + 0.18, ya + 2.25, ya + 2.9, -0.5, 0.05, PIEDRA * 1.03)
	var ct := cb + Vector3.UP * (ya + 2.25)
	_cupulita(c, ct, r1 * 0.42, 2.0)
	_cruz(c, o, t, n, x0 + w * 0.5, ya + 2.25 + 2.0 + r1 * 0.42 + 0.9, -w * 0.5)


## Chorrera de humedad: tiras apiladas que se van afinando y torciendo hacia abajo, gris oscuro.
static func _chorrera(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x: float, top: float, largo: float, ancho: float, rng: RandomNumberGenerator, base := Color(0.28, 0.28, 0.27)) -> void:
	var tramos := 5
	var xc := x
	var w0 := ancho
	for i in tramos:
		var f0 := float(i) / tramos
		var f1 := float(i + 1) / tramos
		var w1 := ancho * (1.0 - f1) * rng.randf_range(0.6, 1.1) + 0.03
		var x1 := xc + rng.randf_range(-0.07, 0.07)
		var y0 := top - largo * f0
		var y1 := top - largo * f1
		var tono := base * (rng.randf_range(0.85, 1.12) + 0.25 * f0)
		tono.a = 3.0
		var d := 0.008 + 0.001 * i
		MtzFachadas._cara(c, o + t * (xc - w0 * 0.5) + n * d + Vector3.UP * y0, o + t * (x1 - w1 * 0.5) + n * d + Vector3.UP * y1,
				o + t * (x1 + w1 * 0.5) + n * d + Vector3.UP * y1, o + t * (xc + w0 * 0.5) + n * d + Vector3.UP * y0, n, tono)
		xc = x1
		w0 = w1


## Campana: cono truncado de bronce verdoso con boca ancha.
static func _campana(c: MtzCapa, p: Vector3, r: float) -> void:
	var bronce := Color(0.3, 0.33, 0.24)
	MtzModelos._tubo(c, p + Vector3.UP * 0.35, p + Vector3.UP * (-0.25), r * 0.45, r * 0.8, 10, bronce * 1.1, bronce)
	MtzModelos._tubo(c, p + Vector3.UP * (-0.25), p + Vector3.UP * (-0.42), r * 0.8, r, 10, bronce, bronce * 0.85)


## Tambor octogonal con ventanitas, cupulita de tejas en anillos y linterna.
static func _cupulita(c: MtzCapa, cen: Vector3, r: float, alto: float) -> void:
	var lados := 8
	for k in lados:
		var a0 := TAU * k / lados
		var a1 := TAU * (k + 1) / lados
		var p0 := cen + Vector3(cos(a0), 0, sin(a0)) * r
		var p1 := cen + Vector3(cos(a1), 0, sin(a1)) * r
		var nn := Vector3(cos((a0 + a1) * 0.5), 0, sin((a0 + a1) * 0.5))
		MtzFachadas._cara(c, p0, p0 + Vector3.UP * alto, p1 + Vector3.UP * alto, p1, nn, PIEDRA)
		var tt := (p1 - p0).normalized()
		var lw := p0.distance_to(p1)
		MtzParque._caja(c, p0, tt, nn, lw * 0.5 - 0.15, lw * 0.5 + 0.15, alto * 0.25, alto * 0.75, -0.02, 0.02, OSCURO)
		MtzParque._caja(c, p0, tt, nn, -0.08, 0.08, 0.0, alto, 0.0, 0.12, PIEDRA * 1.05)
	var anillos := 4
	var y1 := alto
	for j in anillos:
		var f0 := PI * 0.5 * j / anillos
		var f1 := PI * 0.5 * (j + 1) / anillos
		var ra := r * 1.08 * cos(f0)
		var rb := r * 1.08 * cos(f1)
		var ya := y1 + r * 1.0 * sin(f0)
		var yb := y1 + r * 1.0 * sin(f1)
		for k in lados:
			var a0 := TAU * k / lados
			var a1 := TAU * (k + 1) / lados
			var nn := Vector3(cos((a0 + a1) * 0.5) * cos((f0 + f1) * 0.5), sin((f0 + f1) * 0.5), sin((a0 + a1) * 0.5) * cos((f0 + f1) * 0.5))
			MtzFachadas._cara(c, cen + Vector3(cos(a0) * ra, ya, sin(a0) * ra), cen + Vector3(cos(a0) * rb, yb, sin(a0) * rb),
					cen + Vector3(cos(a1) * rb, yb, sin(a1) * rb), cen + Vector3(cos(a1) * ra, ya, sin(a1) * ra), nn, TEJA * (0.86 + 0.14 * float(k % 2)))
	var yl := y1 + r
	MtzModelos._tubo(c, cen + Vector3.UP * (yl - 0.1), cen + Vector3.UP * (yl + 0.55), r * 0.3, r * 0.26, 8, PIEDRA, PIEDRA)
	MtzModelos._tubo(c, cen + Vector3.UP * (yl + 0.55), cen + Vector3.UP * (yl + 0.9), r * 0.34, 0.04, 8, PIEDRA_OSC, PIEDRA_OSC)


static func _lado_nave(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, con_puerta: bool) -> void:
	MtzParque._caja(c, o, t, n, 0.0, l, -0.8, 0.95, 0.0, 0.14, PIEDRA_OSC)
	var paso := 4.6
	var nb := maxi(2, int(l / paso))
	var p := l / nb
	for k in nb + 1:
		var x := k * p
		MtzParque._caja(c, o, t, n, maxf(0.0, x - 0.4), minf(l, x + 0.4), 0.0, ALTO_NAVE - 1.0, 0.0, 0.18, REPELLO)
	MtzParque._caja(c, o, t, n, 0.0, l, 4.4, 4.7, 0.0, 0.16, REPELLO * 1.03)
	for k in nb:
		var xc := (k + 0.5) * p
		if con_puerta and k == nb / 2:
			var h := [xc - 1.2, xc + 1.2, 0.0, 4.6, true]
			MtzParque._caja(c, o, t, n, xc - 1.2, xc + 1.2, 0.0, 3.4, -0.05, 0.0, MADERA)
			MtzParque._archivolta(c, o, t, n, xc, 3.4, 1.2, 1.55, 0.12, PIEDRA)
			MtzFachadas._medio_disco(c, o, t, n, xc, 3.4, 1.2, 0.0, 0.01, MADERA, true)
			MtzParque._caja(c, o, t, n, xc - 1.55, xc - 1.2, 0.0, 3.4, 0.0, 0.12, PIEDRA)
			MtzParque._caja(c, o, t, n, xc + 1.2, xc + 1.55, 0.0, 3.4, 0.0, 0.12, PIEDRA)
		# ventana alta enmarcada
		MtzParque._caja(c, o, t, n, xc - 0.65, xc + 0.65, 8.0, 10.4, -0.02, 0.0, OSCURO)
		MtzParque._marco(c, o, t, n, xc - 0.65, xc + 0.65, 8.0, 10.4, 0.22, 0.1, REPELLO * 1.04)
	MtzParque._cornisa(c, o, t, n, 0.0, l, ALTO_NAVE - 0.6, 0.55, REPELLO * 1.02)


## Pared del callejón de la Sacristía (foto de 14ymedio): repello claro, zócalo oscuro manchado,
## dos filas de ventanas rectangulares con marco y persianas pardas.
static func _espalda(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var blanco := Color(0.88, 0.86, 0.82, 3.0)
	MtzParque._caja(c, o, t, n, 0.0, l, -0.8, ALTO_NAVE, -0.02, 0.0, blanco)
	MtzParque._caja(c, o, t, n, 0.0, l, -0.8, 1.1, 0.0, 0.08, Color(0.5, 0.49, 0.46, 3.0))
	var paso := 4.3
	var nb := int(l / paso)
	var x0 := (l - nb * paso) * 0.5
	for k in nb:
		var xc := x0 + (k + 0.5) * paso
		for fila: Array in [[1.8, 4.4], [6.4, 9.0]]:
			MtzParque._caja(c, o, t, n, xc - 0.65, xc + 0.65, fila[0], fila[1], -0.03, 0.0, OSCURO)
			MtzParque._persiana(c, o, t, n, xc - 0.58, xc + 0.58, fila[0], fila[1] - 0.05, 0.0, Color(0.3, 0.2, 0.13))
			_marco_orejas(c, o, t, n, xc - 0.65, xc + 0.65, fila[0], fila[1], blanco * 1.04)
	MtzParque._cornisa(c, o, t, n, 0.0, l, ALTO_NAVE - 0.6, 0.5, blanco)


## Marco de ventana con orejas en las esquinas de arriba y repisa abajo (fachada y callejón).
static func _marco_orejas(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, a: float, b: float, y0: float, y1: float, col: Color) -> void:
	var g := 0.26
	MtzParque._marco(c, o, t, n, a, b, y0, y1, g, 0.12, col)
	# orejas: el marco sale hacia los lados en la parte alta
	MtzParque._caja(c, o, t, n, a - g - 0.2, a - g + 0.02, y1 - 0.45, y1 + g, 0.0, 0.12, col)
	MtzParque._caja(c, o, t, n, b + g - 0.02, b + g + 0.2, y1 - 0.45, y1 + g, 0.0, 0.12, col)
	# gotas bajo las orejas
	MtzParque._caja(c, o, t, n, a - g - 0.14, a - g - 0.04, y1 - 0.62, y1 - 0.45, 0.0, 0.1, col * 0.97)
	MtzParque._caja(c, o, t, n, b + g + 0.04, b + g + 0.14, y1 - 0.62, y1 - 0.45, 0.0, 0.1, col * 0.97)
	# dintel con cornisita y repisa volada abajo
	MtzParque._caja(c, o, t, n, a - g - 0.25, b + g + 0.25, y1 + g, y1 + g + 0.14, 0.0, 0.22, col * 1.02)
	MtzParque._caja(c, o, t, n, a - g - 0.1, b + g + 0.1, y0 - 0.16, y0, 0.0, 0.24, col * 1.02)


static func _cupula(c: MtzCapa, cen: Vector3, r: float) -> void:
	var lados := 8
	var y0 := ALTO_NAVE
	var y1 := ALTO_NAVE + 3.4
	for k in lados:
		var a0 := TAU * k / lados
		var a1 := TAU * (k + 1) / lados
		var p0 := cen + Vector3(cos(a0), 0, sin(a0)) * r
		var p1 := cen + Vector3(cos(a1), 0, sin(a1)) * r
		var nn := Vector3(cos((a0 + a1) * 0.5), 0, sin((a0 + a1) * 0.5))
		MtzFachadas._cara(c, p0 + Vector3.UP * y0, p0 + Vector3.UP * y1, p1 + Vector3.UP * y1, p1 + Vector3.UP * y0, nn, REPELLO)
		# ventanita del tambor
		var tt := (p1 - p0).normalized()
		var lw := p0.distance_to(p1)
		MtzParque._caja(c, p0, tt, nn, lw * 0.5 - 0.4, lw * 0.5 + 0.4, y0 + 1.0, y0 + 2.5, -0.02, 0.02, OSCURO)
		MtzParque._caja(c, p0, tt, nn, -0.12, 0.12, y0, y1, 0.0, 0.2, PIEDRA)
	# casquete en anillos
	var anillos := 5
	for j in anillos:
		var f0 := PI * 0.5 * j / anillos
		var f1 := PI * 0.5 * (j + 1) / anillos
		var ra := r * 1.04 * cos(f0)
		var rb := r * 1.04 * cos(f1)
		var ya := y1 + 0.3 + r * 0.9 * sin(f0)
		var yb := y1 + 0.3 + r * 0.9 * sin(f1)
		for k in lados:
			var a0 := TAU * k / lados
			var a1 := TAU * (k + 1) / lados
			var nn := Vector3(cos((a0 + a1) * 0.5) * cos((f0 + f1) * 0.5), sin((f0 + f1) * 0.5), sin((a0 + a1) * 0.5) * cos((f0 + f1) * 0.5))
			var sombra := 0.86 + 0.14 * float(k % 2)
			MtzFachadas._cara(c, cen + Vector3(cos(a0) * ra, ya, sin(a0) * ra), cen + Vector3(cos(a0) * rb, yb, sin(a0) * rb),
					cen + Vector3(cos(a1) * rb, yb, sin(a1) * rb), cen + Vector3(cos(a1) * ra, ya, sin(a1) * ra), nn, TEJA * sombra)
	# cornisa del tambor y linterna
	MtzParque._caja(c, cen + Vector3(-r - 0.3, 0, -r - 0.3), Vector3(1, 0, 0), Vector3(0, 0, 1), 0.0, 2.0 * r + 0.6, y1, y1 + 0.3, 0.0, 2.0 * r + 0.6, PIEDRA)
	var yl := y1 + 0.3 + r * 0.9
	MtzParque._caja(c, cen + Vector3(-0.8, 0, -0.8), Vector3(1, 0, 0), Vector3(0, 0, 1), 0.0, 1.6, yl - 0.1, yl + 1.4, 0.0, 1.6, REPELLO)
	MtzParque._caja(c, cen + Vector3(-0.95, 0, -0.95), Vector3(1, 0, 0), Vector3(0, 0, 1), 0.0, 1.9, yl + 1.4, yl + 1.6, 0.0, 1.9, PIEDRA)
	_piramide(c, cen + Vector3.UP * (yl + 1.6), 0.8, 0.8, TEJA)
	_cruz(c, cen, Vector3(1, 0, 0), Vector3(0, 0, 1), 0.0, yl + 2.5, 0.0)


static func _pinaculo(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x: float, y: float, d: float, g: float,
		alto: float, col: Color) -> void:
	MtzParque._caja(c, o, t, n, x - g * 0.5, x + g * 0.5, y, y + 0.25, d - g * 0.5, d + g * 0.5, col * 0.95)
	MtzParque._caja(c, o, t, n, x - g * 0.32, x + g * 0.32, y + 0.25, y + alto * 0.7, d - g * 0.32, d + g * 0.32, col)
	MtzParque._caja(c, o, t, n, x - g * 0.18, x + g * 0.18, y + alto * 0.7, y + alto, d - g * 0.18, d + g * 0.18, col * 1.05)


static func _cruz(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x: float, y: float, d: float) -> void:
	MtzParque._caja(c, o, t, n, x - 0.05, x + 0.05, y, y + 1.2, d - 0.05, d + 0.05, HIERRO)
	MtzParque._caja(c, o, t, n, x - 0.35, x + 0.35, y + 0.75, y + 0.85, d - 0.05, d + 0.05, HIERRO)


static func _piramide(c: MtzCapa, base_c: Vector3, mitad: float, alto: float, col: Color) -> void:
	var cima := base_c + Vector3.UP * alto
	var esq := [Vector3(-mitad, 0, -mitad), Vector3(mitad, 0, -mitad), Vector3(mitad, 0, mitad), Vector3(-mitad, 0, mitad)]
	for k in 4:
		var a: Vector3 = base_c + esq[k]
		var b: Vector3 = base_c + esq[(k + 1) % 4]
		var nn := ((b - a).cross(cima - a)).normalized()
		if nn.dot((a + b) * 0.5 - base_c) < 0.0:
			nn = -nn
		var ia := c.punto(a, nn, col, Vector2.ZERO)
		var ib := c.punto(b, nn, col, Vector2.ZERO)
		var ic := c.punto(cima, nn, col * 1.05, Vector2.ZERO)
		c.tri_n(ia, ib, ic, nn)


# ---------------------------------------------------------------- parquecitos y callejón

const CEIBA := Vector2(66.5, 149.7)
const ANCHO_EXTRA := 2.0
## Paredes blancas del callejón: van en su propia capa, con luz rebotada (en la foto se ven blancas a la sombra).
static var capa_callejon := MtzCapa.new()
const RUEDA := Vector2(68.0, 151.3)
## Parque de la Rueda (OSM 434297113) y parque de la Catedral (OSM 434297117).
const P_RUEDA := [Vector2(56.3, 140.0), Vector2(76.2, 140.0), Vector2(76.0, 156.9), Vector2(55.9, 156.8)]
const P_CATEDRAL := [Vector2(22.1, 83.3), Vector2(76.1, 83.9), Vector2(75.9, 103.4), Vector2(21.9, 103.1)]
const BANCOS_RUEDA := [Vector2(73.5, 147.2), Vector2(71.1, 143.4), Vector2(66.7, 143.1), Vector2(60.9, 143.8), Vector2(60.7, 148.2), Vector2(57.1, 148.1)]
const BANCOS_CATEDRAL := [Vector2(46.7, 87.3), Vector2(43.8, 93.3), Vector2(52.2, 87.4), Vector2(68.2, 94.9), Vector2(36.3, 92.1),
	Vector2(29.3, 92.8), Vector2(52.3, 95.9), Vector2(69.6, 91.5), Vector2(61.5, 93.7), Vector2(40.8, 88.4), Vector2(33.4, 88.2), Vector2(60.9, 97.6)]
const FAROLES_RUEDA := [Vector2(72.4, 142.3), Vector2(72.3, 149.7), Vector2(62.9, 142.7), Vector2(59.2, 148.2), Vector2(67.5, 155.3)]
const ASTAS := [Vector2(71.0, 154.6), Vector2(73.0, 152.3)]


## Los dos parquecitos ponen sus propios árboles: la tesela no los rellena al azar.
static func sin_relleno(x: float, z: float) -> bool:
	return (x > 21.0 and x < 77.0 and z > 82.5 and z < 104.0) or (x > 55.5 and x < 77.0 and z > 139.5 and z < 157.5)


## La ceiba de 1898 la pone este archivo, más grande que un árbol común.
static func es_ceiba(x: float, z: float) -> bool:
	return Vector2(x, z).distance_to(CEIBA) < 1.6


static func montar(tesela: Node3D, origen: Vector3) -> void:
	var ox := origen.x
	var oz := origen.z
	var raiz := Node3D.new()
	raiz.name = "AlrededoresCatedral"
	tesela.add_child(raiz)
	var piso := MtzCapa.new()
	var cosas := MtzCapa.new()
	var piso_ad := cosas
	for poli: Array in [P_RUEDA, P_CATEDRAL]:
		_losa(piso, poli, ox, oz)
	# ---- Parque de la Rueda (fotos de vladimirmf, 29 may. 2026)
	var yc := MtzDatos.alt(CEIBA.x, CEIBA.y) + 0.2
	var cc := Vector3(CEIBA.x - ox, yc, CEIBA.y - oz)
	# cantero de la ceiba: muro bajo de piedras blancas irregulares, tierra y matas
	_anillo(cosas, cc, 2.1, 2.42, 0.0, 0.6, Color(0.1, 0.1, 0.095), 24)
	_mamposteria(cosas, cc, 2.42, 0.0, 0.6)
	_disco_h(cosas, cc + Vector3.UP * 0.45, 2.1, Color(0.24, 0.18, 0.13), 18)
	var rng := RandomNumberGenerator.new()
	rng.seed = 1898
	for k in 26:
		var a := rng.randf() * TAU
		var r := 2.18 + rng.randf() * 0.25
		var g := 0.12 + rng.randf() * 0.18
		var p := cc + Vector3(cos(a) * r, 0.1 + rng.randf() * 0.4, sin(a) * r)
		MtzParque._caja(cosas, p, Vector3(-sin(a), 0, cos(a)), Vector3(cos(a), 0, sin(a)), -g, g, -g * 0.6, g * 0.6, 0.0, 0.03, Color(0.62, 0.6, 0.55))
	# tronco gris de la ceiba con aletones en la base
	_tronco(cosas, cc + Vector3.UP * 0.45, 1.05, 0.62, 5.2, Color(0.3, 0.29, 0.27), 20)
	_tronco(cosas, cc + Vector3.UP * 0.45, 1.25, 0.95, 0.7, Color(0.28, 0.27, 0.25), 20)
	# rueda dentada de un ingenio, recostada al cantero (OSM «Rueda de la Ceiba»)
	_rueda(cosas, RUEDA, cc, ox, oz)
	# dos canteros redondos de césped con matas, como en la esquina de la foto
	var verde := MtzCapa.new()
	for b: Vector2 in [Vector2(59.6, 153.6), Vector2(73.6, 143.2)]:
		var cb := Vector3(b.x - ox, MtzDatos.alt(b.x, b.y) + 0.2, b.y - oz)
		_anillo(cosas, cb, 1.9, 2.1, 0.0, 0.18, Color(0.78, 0.76, 0.7), 20)
		_disco_h(verde, cb + Vector3.UP * 0.12, 1.9, Color(0.45, 0.6, 0.3), 20)
	_disco_h(verde, cc + Vector3.UP * 0.5, 2.0, Color(0.4, 0.55, 0.28), 18)
	# OSM marca dos astas de bandera, pero no salen en las fotos de mayo de 2026: no se ponen
	# ---- bancos de hierro oscuro de los dos parques, mirando hacia el centro de cada uno
	for b: Vector2 in BANCOS_RUEDA:
		_banco(cosas, b, (CEIBA - b).normalized(), ox, oz)
	var cen_cat := Vector2(49.0, 93.4)
	for b: Vector2 in BANCOS_CATEDRAL:
		_banco(cosas, b, (cen_cat - b).normalized(), ox, oz)
	# ---- carritos con techo de zinc arrimados a la espalda de la Catedral (14ymedio, 31 ago. 2026)
	var colores := [Color(0.25, 0.26, 0.27), Color(0.22, 0.23, 0.24), Color(0.34, 0.26, 0.07), Color(0.27, 0.28, 0.29), Color(0.09, 0.18, 0.3), Color(0.23, 0.24, 0.25)]
	var z := 136.0
	var i := 0
	while z > 112.0:
		var ini := cosas.v.size()
		_carrito(cosas, Vector2(19.4, z), colores[i % colores.size()], ox, oz, i)
		# los carros de la foto son más grandes: 2 m de largo y techo a 2,4 m
		var oc := Vector3(19.4 - ox, MtzDatos.alt(19.4, z) + 0.12, z - oz)
		for vi in range(ini, cosas.v.size()):
			var dv: Vector3 = cosas.v[vi] - oc
			cosas.v[vi] = oc + Vector3(dv.x * 1.25, dv.y * 1.28, dv.z * 1.3)
		z -= 3.9 + float(i % 3) * 0.4
		i += 1
	# adoquines rectangulares grises del callejón, en hiladas trabadas (foto de 14ymedio)
	_adoquines(piso_ad, 12.5, 21.0, 84.0, 159.5, ox, oz)
	# caseta de rayas azules y blancas con techo verde al final del callejón (foto de 14ymedio)
	_caseta(cosas, Vector2(21.2, 86.5), ox, oz)
	# postes de concreto con cables en Jovellanos y en Medio (fotos de mayo de 2026)
	_postes_cables(cosas, ox, oz)
	_vida_callejon(raiz, ox, oz)
	# almendrón amarillo parqueado en Jovellanos frente a la Catedral (foto de mayo de 2026)
	var alm := MtzCarros.almendron_glb(Color(0.98, 0.78, 0.2), Color(0.97, 0.96, 0.92), null, [], 0.5, 3.0)
	if alm:
		alm.position = Vector3(79.2 - ox, MtzDatos.alt(79.2, 153.5) + 0.05, 153.5 - oz)
		alm.rotation.y = PI
		raiz.add_child(alm)
	var mp := MeshInstance3D.new()
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, piso.arrays())
	mp.mesh = am
	mp.material_override = MtzMat.m["laja"]
	mp.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	raiz.add_child(mp)
	MtzLibertad._malla_capa(raiz, cosas, MtzMat.m["liso"], true)
	if capa_callejon.v.size() > 0:
		var mc2: ShaderMaterial = MtzMat.m["liso"].duplicate()
		mc2.set_shader_parameter("relleno", 0.75)
		MtzLibertad._malla_capa(raiz, capa_callejon, mc2, true)
		capa_callejon = MtzCapa.new()
	MtzLibertad._malla_capa(raiz, verde, MtzLibertad._cesped(), false)
	# copa de la ceiba: la copa de laurel del parque, grande (15 m de alto y 20 de copa en OSM)
	var tc := Transform3D(Basis(Vector3.UP, 0.7).scaled(Vector3(1.75, 1.3, 1.75)), cc + Vector3.UP * 0.3)
	var tc2 := Transform3D(Basis(Vector3.UP, 2.6).scaled(Vector3(1.55, 1.2, 1.55)), cc + Vector3(0.8, 1.5, -0.6))
	var tc3 := Transform3D(Basis(Vector3.UP, 4.4).scaled(Vector3(1.45, 1.15, 1.45)), cc + Vector3(-0.7, 2.2, 0.7))
	MtzLibertad._multi(raiz, MtzModelos.mallas["laurel_parque"], [tc, tc2, tc3], 400.0)
	# árbol frondoso delante de ETECSA, a la derecha del callejón (foto de 14ymedio)
	var pe := Vector3(27.5 - ox, MtzDatos.alt(27.5, 74.6) + 0.2, 74.6 - oz)
	MtzLibertad._multi(raiz, MtzModelos.mallas["laurel_parque"], [Transform3D(Basis(Vector3.UP, 1.3).scaled(Vector3(0.95, 0.9, 0.95)), pe)], 300.0)
	var faroles: Array = []
	for f: Vector2 in FAROLES_RUEDA:
		faroles.append(Transform3D(Basis(), Vector3(f.x - ox, MtzDatos.alt(f.x, f.y) + 0.2, f.y - oz)))
	MtzLibertad._multi(raiz, MtzModelos.mallas["farol"], faroles, 160.0)
	# choques: cantero, tronco, rueda, bancos y carritos
	var cuerpo := StaticBody3D.new()
	raiz.add_child(cuerpo)
	var s := ConcavePolygonShape3D.new()
	s.backface_collision = true
	s.set_faces(cosas.caras())
	var cs := CollisionShape3D.new()
	cs.shape = s
	cuerpo.add_child(cs)


static func _losa(c: MtzCapa, poli: Array, ox: float, oz: float) -> void:
	var pts := PackedVector2Array(poli)
	var idx := Geometry2D.triangulate_polygon(pts)
	var b0 := c.v.size()
	for p: Vector2 in pts:
		c.punto(Vector3(p.x - ox, MtzDatos.alt(p.x, p.y) + 0.2, p.y - oz), Vector3.UP, Color.WHITE, Vector2(p.x, p.y) * 0.5)
	for k in range(0, idx.size(), 3):
		c.tri_n(b0 + idx[k], b0 + idx[k + 1], b0 + idx[k + 2], Vector3.UP)


## Adoquines grises rectangulares (0,5 x 0,26 m) trabados, sobre una cama de junta oscura.
static func _adoquines(c: MtzCapa, x0: float, x1: float, z0: float, z1: float, ox: float, oz: float) -> void:
	var lz := 0.5
	var lx := 0.26
	var junta := 0.015
	var z := z0
	var fila := 0
	while z < z1:
		var y := MtzDatos.alt((x0 + x1) * 0.5, z + lz * 0.5) + 0.235
		MtzFachadas._cara(c, Vector3(x0 - ox, y - 0.01, z - oz), Vector3(x0 - ox, y - 0.01, z + lz - oz), Vector3(x1 - ox, y - 0.01, z + lz - oz),
				Vector3(x1 - ox, y - 0.01, z - oz), Vector3.UP, Color(0.17, 0.17, 0.165))
		var x := x0 - (lx * 0.5 if fila % 2 == 1 else 0.0)
		var k := 0
		while x < x1:
			var a := maxf(x, x0) + junta
			var b := minf(x + lx, x1) - junta
			if b > a:
				var h := float((fila * 31 + k * 17) % 9)
				var col := Color(0.24, 0.235, 0.235) * (0.9 + h * 0.025)
				MtzFachadas._cara(c, Vector3(a - ox, y, z + junta - oz), Vector3(a - ox, y, z + lz - junta - oz), Vector3(b - ox, y, z + lz - junta - oz),
						Vector3(b - ox, y, z + junta - oz), Vector3.UP, col)
			x += lx
			k += 1
		z += lz
		fila += 1


static func _anillo(c: MtzCapa, cen: Vector3, r0: float, r1: float, y0: float, y1: float, col: Color, seg: int) -> void:
	for k in seg:
		var a0 := TAU * k / seg
		var a1 := TAU * (k + 1) / seg
		var u0 := Vector3(cos(a0), 0, sin(a0))
		var u1 := Vector3(cos(a1), 0, sin(a1))
		var nm := Vector3(cos((a0 + a1) * 0.5), 0, sin((a0 + a1) * 0.5))
		var sh := 0.9 + 0.1 * float(k % 3) * 0.5
		MtzFachadas._cara(c, cen + u0 * r1 + Vector3.UP * y0, cen + u0 * r1 + Vector3.UP * y1, cen + u1 * r1 + Vector3.UP * y1, cen + u1 * r1 + Vector3.UP * y0, nm, col * sh)
		MtzFachadas._cara(c, cen + u0 * r0 + Vector3.UP * y0, cen + u0 * r0 + Vector3.UP * y1, cen + u1 * r0 + Vector3.UP * y1, cen + u1 * r0 + Vector3.UP * y0, -nm, col * 0.8)
		MtzFachadas._cara(c, cen + u0 * r0 + Vector3.UP * y1, cen + u0 * r1 + Vector3.UP * y1, cen + u1 * r1 + Vector3.UP * y1, cen + u1 * r0 + Vector3.UP * y1, Vector3.UP, col * 1.04)


static func _disco_h(c: MtzCapa, cen: Vector3, r: float, col: Color, seg: int) -> void:
	var c0 := c.punto(cen, Vector3.UP, col, Vector2(cen.x, cen.z))
	for k in seg:
		var a0 := TAU * k / seg
		var a1 := TAU * (k + 1) / seg
		var p0 := cen + Vector3(cos(a0), 0, sin(a0)) * r
		var p1 := cen + Vector3(cos(a1), 0, sin(a1)) * r
		var i0 := c.punto(p0, Vector3.UP, col, Vector2(p0.x, p0.z))
		var i1 := c.punto(p1, Vector3.UP, col, Vector2(p1.x, p1.z))
		c.tri_n(c0, i0, i1, Vector3.UP)


static func _tronco(c: MtzCapa, base_c: Vector3, r0: float, r1: float, alto: float, col: Color, seg := 10) -> void:
	for k in seg:
		var a0 := TAU * k / seg
		var a1 := TAU * (k + 1) / seg
		var u0 := Vector3(cos(a0), 0, sin(a0))
		var u1 := Vector3(cos(a1), 0, sin(a1))
		var nm := Vector3(cos((a0 + a1) * 0.5), 0.05, sin((a0 + a1) * 0.5)).normalized()
		var sh := 0.85 + 0.15 * maxf(0.0, nm.x)
		MtzFachadas._cara(c, base_c + u0 * r0, base_c + u0 * r1 + Vector3.UP * alto, base_c + u1 * r1 + Vector3.UP * alto, base_c + u1 * r0, nm, col * sh)


## Rueda dentada de hierro: llanta con dientes, cuatro rayos y maza, de pie y apoyada en el cantero.
static func _rueda(c: MtzCapa, donde: Vector2, ceiba: Vector3, ox: float, oz: float) -> void:
	var r := 1.65
	var y := MtzDatos.alt(donde.x, donde.y) + 0.05
	var fuera := (Vector3(donde.x - ox, 0, donde.y - oz) - Vector3(ceiba.x, 0, ceiba.z))
	fuera.y = 0.0
	fuera = fuera.normalized()
	var cen := Vector3(ceiba.x, y, ceiba.z) + fuera * 2.75 + Vector3.UP * (r * cos(deg_to_rad(56.0)))
	var t := fuera.cross(Vector3.UP).normalized()
	var inc := Basis(t, deg_to_rad(56.0))
	var n := inc * fuera
	var up := inc * Vector3.UP
	var g := 0.06
	var hierro := Color(0.12, 0.12, 0.13)
	var seg := 46
	for k in seg:
		var a0 := TAU * k / seg
		var a1 := TAU * (k + 1) / seg
		for rr: Array in [[r - 0.15, r], [0.11, 0.2]]:
			var p00: Vector3 = cen + (t * cos(a0) + up * sin(a0)) * float(rr[0])
			var p01: Vector3 = cen + (t * cos(a0) + up * sin(a0)) * float(rr[1])
			var p11: Vector3 = cen + (t * cos(a1) + up * sin(a1)) * float(rr[1])
			var p10: Vector3 = cen + (t * cos(a1) + up * sin(a1)) * float(rr[0])
			for s: float in [-1.0, 1.0]:
				MtzFachadas._cara(c, p00 + n * g * s, p01 + n * g * s, p11 + n * g * s, p10 + n * g * s, n * s, hierro)
			var ru := (t * cos((a0 + a1) * 0.5) + up * sin((a0 + a1) * 0.5))
			MtzFachadas._cara(c, p01 - n * g, p01 + n * g, p11 + n * g, p11 - n * g, ru, hierro * 1.2)
		# un diente por segmento y medio
		var am := (a0 + a1) * 0.5
		var ru2 := t * cos(am) + up * sin(am)
		var tg := t * -sin(am) + up * cos(am)
		MtzParque._caja(c, cen + ru2 * r, tg, ru2, -0.035, 0.035, -g, g, 0.0, 0.08, hierro)
	# seis rayos gruesos con nervio y cubo grande con su maza
	for k in 6:
		var a := TAU * k / 6.0 + 0.3
		var ru := t * cos(a) + up * sin(a)
		var tg := t * -sin(a) + up * cos(a)
		MtzParque._caja(c, cen, tg, ru, -0.1, 0.1, -g * 0.7, g * 0.7, 0.24, r - 0.12, hierro)
		MtzParque._caja(c, cen, tg, ru, -0.025, 0.025, -g * 1.6, g * 1.6, 0.26, r - 0.16, hierro * 0.9)
	_disco_eje(c, cen - n * g * 1.7, t, up, -n, 0.32, hierro * 1.1)
	_disco_eje(c, cen + n * g * 1.7, t, up, n, 0.32, hierro * 1.1)
	for k2 in 16:
		var b0 := TAU * k2 / 16.0
		var b1 := TAU * (k2 + 1) / 16.0
		var q0 := cen + (t * cos(b0) + up * sin(b0)) * 0.32
		var q1 := cen + (t * cos(b1) + up * sin(b1)) * 0.32
		MtzFachadas._cara(c, q0 - n * g * 1.7, q0 + n * g * 1.7, q1 + n * g * 1.7, q1 - n * g * 1.7, (t * cos((b0 + b1) * 0.5) + up * sin((b0 + b1) * 0.5)), hierro)
	_disco_eje(c, cen + n * g * 1.72, t, up, n, 0.12, Color(0.05, 0.05, 0.05))


static func _banco(c: MtzCapa, p: Vector2, hacia: Vector2, ox: float, oz: float) -> void:
	var o := Vector3(p.x - ox, MtzDatos.alt(p.x, p.y) + 0.2, p.y - oz)
	var n := Vector3(hacia.x, 0, hacia.y)
	var t := n.cross(Vector3.UP).normalized()
	var o0 := o - t * 0.9
	var hierro := Color(0.08, 0.08, 0.09)
	var tabla := Color(0.16, 0.15, 0.15)
	for k in 4:
		MtzParque._caja(c, o0, t, n, 0.0, 1.8, 0.43, 0.46, -0.2 + k * 0.11, -0.12 + k * 0.11, tabla)
	for k in 3:
		MtzParque._caja(c, o0, t, n, 0.0, 1.8, 0.58 + k * 0.12, 0.66 + k * 0.12, -0.3, -0.27, tabla)
	for x: float in [0.08, 0.9, 1.72]:
		MtzParque._caja(c, o0, t, n, x - 0.025, x + 0.025, 0.0, 0.45, 0.15, 0.2, hierro)
		MtzParque._caja(c, o0, t, n, x - 0.025, x + 0.025, 0.0, 0.92, -0.32, -0.27, hierro)
		MtzParque._caja(c, o0, t, n, x - 0.025, x + 0.025, 0.4, 0.44, -0.3, 0.2, hierro)


static func _bandera(c: MtzCapa, p: Vector3) -> void:
	var t := Vector3(1, 0, 0)
	var n := Vector3(0, 0, 1)
	var azul := Color(0.1, 0.25, 0.6)
	var blanco := Color(0.95, 0.95, 0.95)
	for k in 5:
		var y := 1.2 - k * 0.24
		MtzParque._caja(c, p, t, n, 0.06, 1.86, y - 0.24, y, -0.01, 0.01, azul if k % 2 == 0 else blanco)
	# triángulo rojo con la estrella blanca
	var rojo := Color(0.8, 0.12, 0.12)
	var a := c.punto(p + t * 0.06, n, rojo, Vector2.ZERO)
	var b := c.punto(p + t * 0.06 + Vector3.UP * 1.2, n, rojo, Vector2.ZERO)
	var d := c.punto(p + t * 0.9 + Vector3.UP * 0.6 + n * 0.015, n, rojo, Vector2.ZERO)
	c.tri_n(a, b, d, n)
	var a2 := c.punto(p + t * 0.06 - n * 0.015, -n, rojo, Vector2.ZERO)
	var b2 := c.punto(p + t * 0.06 + Vector3.UP * 1.2 - n * 0.015, -n, rojo, Vector2.ZERO)
	var d2 := c.punto(p + t * 0.9 + Vector3.UP * 0.6 - n * 0.015, -n, rojo, Vector2.ZERO)
	c.tri_n(a2, b2, d2, -n)
	MtzFachadas._disco(c, p + n * 0.02, t, n, 0.36, 0.6, 0.12, blanco, 5)


## Carrito de comida del callejón: mostrador de chapa con cartel, vitrina, cuatro postes y techo
## de zinc. Mira al callejón (hacia el oeste).
static func _carrito(c: MtzCapa, p: Vector2, col: Color, ox: float, oz: float, k: int) -> void:
	var o := Vector3(p.x - ox, MtzDatos.alt(p.x, p.y) + 0.12, p.y - oz)
	var n := Vector3(-1, 0, 0)
	var t := Vector3(0, 0, 1)
	var o0 := o - t * 0.8
	var chapa := Color(0.27, 0.28, 0.29)
	var zinc := Color(0.21, 0.21, 0.2)
	MtzParque._caja(c, o0, t, n, 0.0, 1.6, 0.25, 1.05, -0.5, 0.45, col)
	MtzParque._caja(c, o0, t, n, -0.03, 1.63, 1.05, 1.1, -0.53, 0.5, chapa)
	# cartel pintado en el frente
	var cartel: Color = [Color(0.95, 0.75, 0.2), Color(0.3, 0.65, 0.85), Color(0.9, 0.45, 0.2), Color(0.55, 0.8, 0.4)][k % 4]
	MtzParque._caja(c, o0, t, n, 0.25, 1.35, 0.45, 0.95, 0.45, 0.47, cartel)
	# vitrina
	MtzParque._caja(c, o0, t, n, 0.1, 1.5, 1.1, 1.45, -0.4, 0.2, Color(0.55, 0.65, 0.7))
	# ruedas
	for x: float in [0.25, 1.35]:
		MtzFachadas._disco(c, o0 + n * 0.47, t, n, x, 0.18, 0.17, Color(0.08, 0.08, 0.08), 10)
	# postes y techo de zinc curvo, gris y acanalado
	for x: float in [0.0, 1.6]:
		for d: float in [-0.5, 0.45]:
			MtzParque._caja(c, o0, t, n, x - 0.025, x + 0.025, 1.1, 2.1, d - 0.025, d + 0.025, chapa)
	var y0 := 2.08
	var tira := 0.14
	var x := -0.22
	var j := 0
	while x < 1.82:
		var tono := zinc * (1.0 if j % 2 == 0 else 0.82)
		var segs := 7
		for sgi in segs:
			var s0 := float(sgi) / segs
			var s1 := float(sgi + 1) / segs
			var d0 := lerpf(-0.75, 0.8, s0)
			var d1 := lerpf(-0.75, 0.8, s1)
			var h0 := y0 + 0.26 * sin(PI * s0)
			var h1 := y0 + 0.26 * sin(PI * s1)
			var nr := (Vector3.UP * (d1 - d0) - n * (h1 - h0)).normalized()
			MtzFachadas._cara(c, o0 + t * x + n * d0 + Vector3.UP * h0, o0 + t * (x + tira) + n * d0 + Vector3.UP * h0,
					o0 + t * (x + tira) + n * d1 + Vector3.UP * h1, o0 + t * x + n * d1 + Vector3.UP * h1, nr, tono)
			MtzFachadas._cara(c, o0 + t * x + n * d0 + Vector3.UP * (h0 - 0.015), o0 + t * (x + tira) + n * d0 + Vector3.UP * (h0 - 0.015),
					o0 + t * (x + tira) + n * d1 + Vector3.UP * (h1 - 0.015), o0 + t * x + n * d1 + Vector3.UP * (h1 - 0.015), -nr, zinc * 0.6)
		x += tira
		j += 1
	# cartel de comida pintado a mano en el frente (sin marcas)
	var carteles := [["PAN CON", "MINUTA"], ["PIZZAS"], ["REFRESCOS"], ["ROSITAS"], ["PAN CON", "LECHON"], ["BATIDOS"]]
	var lineas: Array = carteles[k % carteles.size()]
	MtzParque._caja(c, o0, t, n, 0.18, 1.42, 0.38, 1.0, 0.45, 0.47, Color(0.97, 0.95, 0.88))
	var tinta: Color = [Color(0.75, 0.1, 0.1), Color(0.1, 0.25, 0.6), Color(0.1, 0.45, 0.2)][k % 3]
	for li in lineas.size():
		MtzParque._texto(c, o0, t, n, lineas[li], 0.8, 0.84 - li * 0.17, 0.12, 0.475, tinta)
	# dibujito: pan, pizza, vaso o cucurucho
	var dib := o0 + n * 0.478
	match k % 4:
		0:
			MtzFachadas._disco(c, dib, t, n, 0.55, 0.5, 0.09, Color(0.85, 0.6, 0.3), 12)
			MtzFachadas._disco(c, dib + n * 0.002, t, n, 0.55, 0.5, 0.05, Color(0.95, 0.85, 0.6), 12)
		1:
			MtzFachadas._disco(c, dib, t, n, 0.55, 0.5, 0.1, Color(0.95, 0.7, 0.25), 12)
			for q: Vector2 in [Vector2(0.52, 0.53), Vector2(0.58, 0.48), Vector2(0.53, 0.46)]:
				MtzFachadas._disco(c, dib + n * 0.002, t, n, q.x, q.y, 0.018, Color(0.8, 0.15, 0.1), 8)
		2:
			MtzParque._caja(c, o0, t, n, 0.5, 0.6, 0.42, 0.6, 0.478, 0.482, Color(0.3, 0.55, 0.9))
		3:
			MtzParque._caja(c, o0, t, n, 0.5, 0.6, 0.42, 0.56, 0.478, 0.482, Color(0.85, 0.15, 0.15))
			MtzFachadas._disco(c, dib + n * 0.002, t, n, 0.55, 0.6, 0.06, Color(0.98, 0.97, 0.9), 10)


## Motos parqueadas entre los carritos, una bici recostada a la pared y gente comprando
## (en la foto de 14ymedio: motos entre los puestos, una bicicleta, gente de paso).
static func _vida_callejon(raiz: Node3D, ox: float, oz: float) -> void:
	var mc := MtzCarros.new()
	var rng := RandomNumberGenerator.new()
	rng.seed = 3108
	var mat := MtzMat.comic(null, 1.0, Color(1, 1, 1))
	for m: Array in [[Vector2(19.2, 130.3), 0.25], [Vector2(19.0, 123.1), -0.3], [Vector2(19.1, 116.4), 0.2]]:
		var q: Vector2 = m[0]
		var mo := mc._vehiculo_chico("moto", [], rng, mat, false)
		mo.position = Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.12, q.y - oz)
		mo.rotation = Vector3(0, PI + float(m[1]), 0.07)
		raiz.add_child(mo)
	# motos parqueadas delante de ETECSA, en la acera de Milanés (foto de 14ymedio)
	for m2: Array in [[Vector2(18.6, 73.4), 1.4], [Vector2(20.2, 73.6), 1.7], [Vector2(31.5, 73.3), 1.5]]:
		var q2: Vector2 = m2[0]
		var mo2 := mc._vehiculo_chico("moto", [], rng, mat, false)
		mo2.position = Vector3(q2.x - ox, MtzDatos.alt(q2.x, q2.y) + 0.12, q2.y - oz)
		mo2.rotation = Vector3(0, float(m2[1]), 0.07)
		raiz.add_child(mo2)
	var bi := mc._vehiculo_chico("bici", [], rng, mat, false)
	bi.position = Vector3(15.1 - ox, MtzDatos.alt(15.1, 133.5) + 0.12, 133.5 - oz)
	bi.rotation = Vector3(0, PI, -0.18)
	raiz.add_child(bi)
	mc.free()
	# compradores delante de los carritos y vendedores detrás del mostrador
	var gente := [[Vector2(17.35, 134.6), PI * 0.5, ""], [Vector2(17.20, 127.4), PI * 0.5, "viejo"], [Vector2(17.00, 121.0), PI * 0.62, ""],
		[Vector2(20.55, 135.8), -PI * 0.5, ""], [Vector2(20.50, 120.4), -PI * 0.5, ""], [Vector2(16.70, 128.6), -PI * 0.15, ""],
		[Vector2(17.40, 117.2), PI * 0.5, ""], [Vector2(16.50, 132.5), PI * 0.9, "viejo"], [Vector2(16.10, 124.6), 0.0, ""],
		[Vector2(17.10, 112.8), PI * 0.45, ""], [Vector2(20.50, 128.0), -PI * 0.5, ""], [Vector2(15.90, 109.5), PI, ""],
		[Vector2(17.00, 138.4), PI * 0.6, ""]]
	for k in gente.size():
		var g: Array = gente[k]
		var f := MtzPersonas.figura(str(g[2]), 900 + k * 37, "Idle_Talking" if k % 2 == 0 else "Idle")
		if f == null:
			continue
		var q: Vector2 = g[0]
		f.position = Vector3(q.x - ox, MtzDatos.alt(q.x, q.y) + 0.12, q.y - oz)
		f.rotation.y = float(g[1])
		raiz.add_child(f)


## Paredes que se hacen aquí en lugar de la común: el lado oeste del callejón de la Sacristía y la
## casa de los helados frente al parque de la Rueda. Devuelve true si la pared quedó hecha.
static func pared(c: MtzCapa, p: Vector2, q: Vector2, nor: Vector3, base: float, h: float, ox: float, oz: float) -> bool:
	var l := p.distance_to(q)
	if l < 2.0 or (nor.x < 0.7 and absf(nor.z) < 0.7):
		return false
	var m := (p + q) * 0.5
	var d := Vector3(q.x - p.x, 0, q.y - p.y) / l
	var o := Vector3(p.x - ox, base, p.y - oz)
	var derecha := (-nor).cross(Vector3.UP)
	if d.dot(derecha) < 0.0:
		o += d * l
		d = -d
	if m.x > 12.0 and m.x < 18.8 and m.y > 84.0 and m.y < 159.0:
		# en la foto el callejón es más ancho que el contorno del mapa: la pared se corre 2 m
		# al oeste y el techo de la casa se cierra con un alero de repello
		var o2 := o - nor * ANCHO_EXTRA
		_pared_callejon(capa_callejon, o2, d, nor, l, h)
		MtzParque._caja(c, o2, d, nor, 0.0, l, h - 0.25, h + 0.05, 0.0, ANCHO_EXTRA + 0.05, Color(0.9, 0.88, 0.84))
		for e: float in [0.0, l]:
			MtzParque._caja(c, o2, d, nor, e - 0.02, e + 0.02, -0.6, h, 0.0, ANCHO_EXTRA, Color(0.9, 0.88, 0.84))
		return true
	if absf(m.x - 56.0) < 0.8 and m.y > 141.0 and m.y < 158.0 and nor.x > 0.7:
		_casa_helados(c, o, d, nor, l, h)
		return true
	if nor.z > 0.7 and absf(m.y - 68.6) < 2.0 and m.x > 3.0 and m.x < 77.0:
		_etecsa(c, o, d, nor, l, h)
		return true
	if nor.z < -0.7 and absf(m.y - 166.3) < 1.0:
		if m.x > 45.0 and m.x < 60.5:
			_casa_rosada(c, o, d, nor, l, h)
			return true
		if m.x > 61.5 and m.x < 76.5:
			_portal_verde(c, o, d, nor, l, h)
			return true
	return false


## Altura propia para las casas que se hacen aquí (la de los helados tiene dos plantas).
static func alto(cx: float, cz: float, h: float) -> float:
	if cx > 45.0 and cx < 56.5 and cz > 142.0 and cz < 157.0:
		return 8.2
	if cx > 44.0 and cx < 61.0 and cz > 166.0 and cz < 186.0:
		return 8.6
	if cx > 60.0 and cx < 77.0 and cz > 166.0 and cz < 186.0:
		return 9.4
	return h


## Lado oeste del callejón (foto de 14ymedio): paredes blancas, zócalo gris, puertas altas con
## rejas de hierro trabajadas y faroles de pared.
static func _pared_callejon(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, h: float) -> void:
	# blanco limpio, sin manchas de humedad: en la foto esta pared se ve blanca aun a la sombra
	var blanco := Color(1.0, 0.99, 0.96, 0.5)
	var huecos: Array = []
	var paso := 3.6
	var nb := maxi(1, int(l / paso))
	var x0 := (l - nb * paso) * 0.5
	for k in nb:
		var xc := x0 + (k + 0.5) * paso
		huecos.append([xc - 0.65, xc + 0.65, 0.0, 3.1, false])
	MtzParque._muro(c, o, t, n, 0.0, l, -0.6, h, huecos, blanco)
	MtzParque._caja(c, o, t, n, 0.0, l, -0.6, 0.85, 0.0, 0.06, Color(0.6, 0.6, 0.58))
	for hh: Array in huecos:
		var a: float = hh[0]
		var b: float = hh[1]
		MtzParque._hueco(c, o, t, n, hh, 0.35, blanco, MADERA * 1.4)
		MtzParque._marco(c, o, t, n, a, b, 0.0, 3.1, 0.18, 0.08, blanco * 1.02)
		# reja de hierro con barrotes y un arco de volutas arriba
		var x := a + 0.06
		while x < b - 0.04:
			MtzParque._caja(c, o, t, n, x, x + 0.03, 0.0, 3.0, -0.12, -0.09, HIERRO)
			x += 0.13
		for yy: float in [0.9, 2.1, 2.95]:
			MtzParque._caja(c, o, t, n, a, b, yy, yy + 0.04, -0.13, -0.09, HIERRO)
		MtzFachadas._disco(c, o + n * -0.085, t, n, (a + b) * 0.5, 2.5, 0.22, HIERRO, 10)
		MtzFachadas._disco(c, o + n * -0.08, t, n, (a + b) * 0.5, 2.5, 0.15, MADERA * 1.4, 10)
		if h > 4.6:
			# ventana alta con su marco en la planta de arriba
			MtzParque._caja(c, o, t, n, a + 0.05, b - 0.05, 4.2, minf(h - 0.6, 6.0), -0.03, 0.0, OSCURO)
			MtzParque._marco(c, o, t, n, a + 0.05, b - 0.05, 4.2, minf(h - 0.6, 6.0), 0.15, 0.07, blanco)
	for k in nb - 1:
		MtzParque._farol(c, o, t, n, x0 + (k + 1) * paso, 3.2)
	MtzParque._cornisa(c, o, t, n, 0.0, l, h - 0.5, 0.4, blanco)


## Casa de dos plantas frente al parque de la Rueda (fotos de mayo de 2026): repello crema, zócalo
## rosado, puertas azules de cristales, letrero «HELADOS», balcón corrido de hierro con persianas
## azules arriba y alero de tejas.
static func _casa_helados(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, h: float) -> void:
	var crema := Color(0.93, 0.86, 0.66)
	var azul := Color(0.16, 0.36, 0.66)
	var rosa := Color(0.85, 0.42, 0.42)
	var puertas: Array = []
	var nb := maxi(2, int(l / 3.6))
	var paso := l / nb
	for k in nb:
		var xc := (k + 0.5) * paso
		puertas.append([xc - 0.75, xc + 0.75, 0.0, 3.0, false])
	MtzParque._muro(c, o, t, n, 0.0, l, -0.6, h, puertas, crema)
	MtzParque._caja(c, o, t, n, 0.0, l, -0.6, 0.85, 0.0, 0.05, rosa)
	for k in nb:
		var hh: Array = puertas[k]
		var a: float = hh[0]
		var b: float = hh[1]
		MtzParque._hueco(c, o, t, n, hh, 0.3, crema, azul)
		# hojas azules con cuarterones de cristal
		var xm := (a + b) * 0.5
		for s2: float in [0.0, 1.0]:
			var p0 := a + 0.08 if s2 == 0.0 else xm + 0.04
			var p1 := xm - 0.04 if s2 == 0.0 else b - 0.08
			MtzParque._caja(c, o, t, n, p0, p1, 1.3, 2.8, -0.27, -0.25, Color(0.15, 0.2, 0.25))
			for fy: float in [1.8, 2.3]:
				MtzParque._caja(c, o, t, n, p0, p1, fy, fy + 0.05, -0.25, -0.23, azul * 1.1)
			MtzParque._caja(c, o, t, n, xm - 0.02, xm + 0.02, 0.0, 3.0, -0.25, -0.22, azul * 0.7)
		MtzParque._marco(c, o, t, n, a, b, 0.0, 3.0, 0.16, 0.06, crema * 1.02)
		MtzParque._farol(c, o, t, n, b + 0.55, 2.6)
		# arriba: puerta-ventana con persianas azules
		MtzParque._caja(c, o, t, n, a + 0.1, b - 0.1, 4.6, 7.0, -0.04, 0.0, OSCURO)
		MtzParque._persiana(c, o, t, n, a + 0.12, xm - 0.02, 4.6, 6.95, 0.0, azul)
		MtzParque._persiana(c, o, t, n, xm + 0.02, b - 0.12, 4.6, 6.95, 0.0, azul)
		MtzParque._marco(c, o, t, n, a + 0.1, b - 0.1, 4.6, 7.0, 0.16, 0.06, crema * 1.03)
	# letrero de los helados sobre la primera puerta
	var x1: float = puertas[0][0]
	var x2: float = puertas[0][1]
	MtzParque._caja(c, o, t, n, x1 - 0.1, x2 + 0.1, 2.75, 3.0, -0.27, -0.24, Color(0.12, 0.2, 0.3))
	MtzParque._texto(c, o, t, n, "HELADOS", (x1 + x2) * 0.5, 2.8, 0.14, -0.235, Color(0.95, 0.85, 0.5))
	# balcón corrido con losa gris, ménsulas y baranda de hierro
	MtzParque._caja(c, o, t, n, 0.2, l - 0.2, 4.35, 4.55, 0.0, 0.85, Color(0.62, 0.62, 0.6))
	MtzParque._reja(c, o, t, n, 0.25, l - 0.25, 4.55, 0.95, 0.82, HIERRO, 0.11)
	var mx := 0.6
	while mx < l - 0.4:
		MtzParque._caja(c, o, t, n, mx - 0.07, mx + 0.07, 3.95, 4.35, 0.0, 0.55, Color(0.58, 0.58, 0.56))
		mx += 1.4
	# cornisa y alero de tejas criollas
	MtzParque._cornisa(c, o, t, n, 0.0, l, h - 0.75, 0.35, crema)
	MtzParque._caja(c, o, t, n, -0.1, l + 0.1, h - 0.3, h - 0.12, 0.0, 0.6, Color(0.66, 0.3, 0.2))
	var tx := -0.05
	while tx < l:
		MtzParque._caja(c, o, t, n, tx, tx + 0.11, h - 0.36, h - 0.24, 0.45, 0.62, Color(0.72, 0.34, 0.22))
		tx += 0.2


## Casa rosada de dos plantas al sur de la calle del Medio, frente al parque de la Rueda (fotos de
## mayo de 2026): repello salmón, balcones de caja con antepecho macizo rosado oscuro, puertas y
## ventanas de madera oscura.
static func _casa_rosada(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, h: float) -> void:
	var rosa := Color(0.93, 0.66, 0.6)
	var antepecho := Color(0.8, 0.42, 0.42)
	var huecos: Array = []
	var nb := maxi(2, int(l / 3.3))
	var paso := l / nb
	for k in nb:
		var xc := (k + 0.5) * paso
		huecos.append([xc - 0.6, xc + 0.6, 0.0, 2.9, false])
		huecos.append([xc - 0.55, xc + 0.55, 4.5, 6.9, false])
	MtzParque._muro(c, o, t, n, 0.0, l, -0.6, h, huecos, rosa)
	MtzParque._caja(c, o, t, n, 0.0, l, -0.6, 0.7, 0.0, 0.05, rosa * 0.82)
	for hh: Array in huecos:
		var a: float = hh[0]
		var b: float = hh[1]
		var y0: float = hh[2]
		var y1: float = hh[3]
		MtzParque._hueco(c, o, t, n, hh, 0.3, rosa, MADERA)
		MtzParque._marco(c, o, t, n, a, b, y0, y1, 0.14, 0.05, rosa * 1.06)
		if y0 > 1.0:
			# balcón de caja: losa, antepecho macizo al frente y a los lados
			MtzParque._caja(c, o, t, n, a - 0.35, b + 0.35, 4.3, 4.45, 0.0, 0.75, Color(0.62, 0.6, 0.58))
			MtzParque._caja(c, o, t, n, a - 0.35, b + 0.35, 4.45, 5.4, 0.66, 0.75, antepecho)
			MtzParque._caja(c, o, t, n, a - 0.35, a - 0.26, 4.45, 5.4, 0.0, 0.75, antepecho)
			MtzParque._caja(c, o, t, n, b + 0.26, b + 0.35, 4.45, 5.4, 0.0, 0.75, antepecho)
			MtzParque._caja(c, o, t, n, a - 0.38, b + 0.38, 5.4, 5.47, 0.0, 0.79, antepecho * 1.1)
	MtzParque._caja(c, o, t, n, 0.0, l, 3.75, 3.95, 0.0, 0.12, rosa * 1.05)
	MtzParque._cornisa(c, o, t, n, 0.0, l, h - 0.6, 0.35, rosa * 1.04)


## Edificio verde menta con portal de columnas en la esquina de Medio (fotos de mayo de 2026):
## columnas lisas altas, entablamento, puertas altas oscuras detrás y escalón.
static func _portal_verde(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, h: float) -> void:
	var menta := Color(0.62, 0.86, 0.76)
	var blanco := Color(0.92, 0.93, 0.88)
	var huecos: Array = []
	var nb := maxi(2, int(l / 3.6))
	var paso := l / nb
	for k in nb:
		var xc := (k + 0.5) * paso
		huecos.append([xc - 0.75, xc + 0.75, 0.0, 4.2, false])
	MtzParque._muro(c, o, t, n, 0.0, l, -0.6, h, huecos, Color(0.33, 0.46, 0.42))
	for hh: Array in huecos:
		MtzParque._hueco(c, o, t, n, hh, 0.35, menta, OSCURO * 1.3)
		MtzParque._marco(c, o, t, n, hh[0], hh[1], 0.0, 4.2, 0.18, 0.07, blanco)
	# escalón y piso del portal
	MtzParque._caja(c, o, t, n, 0.0, l, -0.6, 0.18, 0.0, 2.4, Color(0.6, 0.6, 0.58))
	# columnas lisas con basa y capitel, entre los vanos
	for k in nb + 1:
		var xc := k * paso
		xc = clampf(xc, 0.35, l - 0.35)
		MtzParque._columna(c, o, t, n, xc, 0.18, 6.0, 0.26, 2.0, Color(0.8, 0.95, 0.88))
	# entablamento y cornisa sobre las columnas
	MtzParque._caja(c, o, t, n, 0.0, l, 6.0, 6.9, 0.0, 2.35, menta * 1.05)
	MtzParque._caja(c, o, t, n, 0.0, l, 6.9, h - 0.7, 0.0, 0.3, menta)
	MtzParque._caja(c, o, t, n, 0.0, l, 6.9, 7.05, 0.0, 2.5, blanco)
	MtzParque._caja(c, o, t, n, 0.0, l, 5.94, 6.0, 0.0, 2.35, Color(0.22, 0.3, 0.28))
	MtzParque._cornisa(c, o, t, n, 0.0, l, h - 0.7, 0.4, blanco)


## Muro bajo de mampostería: piedras irregulares blancuzcas, grises y beige con su junta oscura
## (cantero de la ceiba en las fotos de mayo de 2026).
static func _mamposteria(c: MtzCapa, cen: Vector3, r: float, y0: float, y1: float) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1899
	var tonos := [Color(0.31, 0.3, 0.285), Color(0.26, 0.255, 0.24), Color(0.29, 0.27, 0.23), Color(0.22, 0.215, 0.205), Color(0.33, 0.325, 0.31)]
	# hiladas de altura desigual; cada piedra con sus cuatro esquinas movidas, como la mampostería de la foto
	var cortes: Array = [y0, y0 + rng.randf_range(0.16, 0.24), y0 + rng.randf_range(0.36, 0.44), y1]
	for f in 3:
		var a0 := rng.randf() * 0.4
		while a0 < TAU - 0.05:
			var ancho := rng.randf_range(0.22, 0.62) / r
			var a1 := minf(a0 + ancho, TAU)
			var hb: float = cortes[f]
			var ht: float = cortes[f + 1]
			if f < 2 and rng.randf() < 0.18:
				ht = cortes[f + 2]
			var jl0 := hb + rng.randf_range(0.01, 0.05)
			var jl1 := ht - rng.randf_range(0.01, 0.05)
			var jr0 := hb + rng.randf_range(0.01, 0.05)
			var jr1 := ht - rng.randf_range(0.01, 0.05)
			var sale := rng.randf_range(0.025, 0.07)
			var col: Color = tonos[rng.randi() % tonos.size()] * rng.randf_range(0.9, 1.04)
			col.a = 1.0
			var b0 := a0 + rng.randf_range(0.015, 0.04) / r
			var b1 := a1 - rng.randf_range(0.015, 0.04) / r
			var pasos := maxi(2, int((b1 - b0) * r / 0.12))
			for k in pasos:
				var u := float(k) / pasos
				var v := float(k + 1) / pasos
				var e0 := lerpf(b0, b1, u)
				var e1 := lerpf(b0, b1, v)
				# abombada: sale más en el centro que en los cantos
				var s0 := sale * (0.55 + 0.45 * sin(PI * u))
				var s1 := sale * (0.55 + 0.45 * sin(PI * v))
				var lo0 := lerpf(jl0, jr0, u)
				var lo1 := lerpf(jl0, jr0, v)
				var hi0 := lerpf(jl1, jr1, u)
				var hi1 := lerpf(jl1, jr1, v)
				var u0 := Vector3(cos(e0), 0, sin(e0))
				var u1 := Vector3(cos(e1), 0, sin(e1))
				var nm := Vector3(cos((e0 + e1) * 0.5), 0, sin((e0 + e1) * 0.5))
				MtzFachadas._cara(c, cen + u0 * (r + s0) + Vector3.UP * lo0, cen + u0 * (r + s0) + Vector3.UP * hi0,
						cen + u1 * (r + s1) + Vector3.UP * hi1, cen + u1 * (r + s1) + Vector3.UP * lo1, nm, col)
				MtzFachadas._cara(c, cen + u0 * r + Vector3.UP * hi0, cen + u0 * (r + s0) + Vector3.UP * hi0,
						cen + u1 * (r + s1) + Vector3.UP * hi1, cen + u1 * r + Vector3.UP * hi1, Vector3.UP, col * 1.05)
				MtzFachadas._cara(c, cen + u1 * r + Vector3.UP * lo1, cen + u1 * (r + s1) + Vector3.UP * lo1,
						cen + u0 * (r + s0) + Vector3.UP * lo0, cen + u0 * r + Vector3.UP * lo0, Vector3.DOWN, col * 0.7)
			a0 = a1
	# remate de piedra encima
	_anillo(c, cen, 2.08, r + 0.08, y1, y1 + 0.07, Color(0.8, 0.78, 0.72), 24)


## Disco plano en el plano (t, up) con normal nn, para piezas inclinadas.
static func _disco_eje(c: MtzCapa, cen: Vector3, t: Vector3, up: Vector3, nn: Vector3, r: float, col: Color) -> void:
	var c0 := c.punto(cen, nn, col, Vector2.ZERO)
	var prev := -1
	for i in 17:
		var a := TAU * i / 16.0
		var id := c.punto(cen + (t * cos(a) + up * sin(a)) * r, nn, col, Vector2.ZERO)
		if prev >= 0:
			c.tri_n(c0, prev, id, nn)
			c.tri_n(c0, id, prev, -nn)
		prev = id


## Frente de ETECSA a Milanés, visto al fondo del callejón en la foto de 14ymedio (ago. 2026):
## pilares blancos, ventanales de cristal azul en cuadrícula blanca, alero turquesa y jardinera con palmas.
static func _etecsa(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, h: float) -> void:
	var blanco := Color(0.93, 0.93, 0.9)
	var vidrio := Color(0.07, 0.15, 0.24)
	var turquesa := Color(0.32, 0.72, 0.74)
	var paso := 4.0
	var nb := maxi(1, int(l / paso))
	var p := l / nb
	MtzParque._caja(c, o, t, n, 0.0, l, -0.6, 0.45, -0.1, 0.12, blanco * 0.92)
	for k in nb:
		var x0 := k * p + 0.3
		var x1 := (k + 1) * p - 0.3
		# vidrio y su cuadrícula: dos hiladas de paños por planta
		MtzParque._caja(c, o, t, n, x0, x1, 0.45, h - 1.0, -0.15, -0.1, vidrio)
		var cols := 3
		for j in cols + 1:
			var xm := lerpf(x0, x1, float(j) / cols)
			MtzParque._caja(c, o, t, n, xm - 0.05, xm + 0.05, 0.45, h - 1.0, -0.12, -0.04, blanco)
		for yy: float in [0.45, 1.9, 3.4, 3.65, 5.1, h - 1.05]:
			MtzParque._caja(c, o, t, n, x0, x1, yy, yy + 0.08, -0.12, -0.04, blanco)
	for k in nb + 1:
		var xp: float = clampf(k * p, 0.3, l - 0.3)
		MtzParque._caja(c, o, t, n, xp - 0.3, xp + 0.3, -0.6, h - 0.9, -0.1, 0.22, blanco)
	# banda de entrepiso, alero turquesa y pretil
	MtzParque._caja(c, o, t, n, 0.0, l, 3.4, 3.7, -0.1, 0.25, blanco)
	MtzParque._caja(c, o, t, n, -0.3, l + 0.3, h - 1.0, h - 0.7, -0.1, 0.9, turquesa)
	MtzParque._caja(c, o, t, n, -0.3, l + 0.3, h - 1.0, h - 0.96, -0.1, 0.9, turquesa * 0.6)
	MtzParque._caja(c, o, t, n, 0.0, l, h - 0.7, h, -0.1, 0.15, blanco)
	# jardinera baja corrida con tierra y matas
	MtzParque._caja(c, o, t, n, 0.6, l - 0.6, -0.6, 0.55, 0.9, 2.1, Color(0.85, 0.84, 0.8))
	MtzParque._caja(c, o, t, n, 0.7, l - 0.7, 0.55, 0.58, 1.0, 2.0, Color(0.26, 0.2, 0.14))
	var x := 1.4
	var k2 := 0
	while x < l - 1.0:
		var base := o + t * x + n * 1.5 + Vector3.UP * 0.58
		_areca(c, base, 2.2 + float(k2 % 3) * 0.5, k2)
		x += 2.6 + float(k2 % 2) * 0.8
		k2 += 1


## Mata de areca: varios tallos finos con hojas largas que se abren hacia arriba y caen.
static func _areca(c: MtzCapa, base: Vector3, alto: float, sem: int) -> void:
	var verde := Color(0.55, 0.68, 0.22)
	for k in 7:
		var a := TAU * (float(k) / 7.0) + sem * 0.7
		var dir := Vector3(cos(a), 0, sin(a))
		var tope := base + dir * 0.25 + Vector3.UP * (alto * (0.8 + 0.2 * ((k + sem) % 3)))
		MtzModelos._tubo(c, base + dir * 0.05, tope, 0.025, 0.015, 4, Color(0.5, 0.55, 0.25), Color(0.5, 0.55, 0.25))
		# penacho: cinco hojas que caen desde el tope
		for j in 5:
			var b := a + (j - 2) * 0.45
			var fuera := Vector3(cos(b), 0, sin(b))
			var hl := maxf(1.0, alto * 0.55)
			var p1 := tope + fuera * 0.45 * hl + Vector3.UP * 0.12 * hl
			var p2 := tope + fuera * 0.85 * hl - Vector3.UP * 0.25 * hl
			var lado := fuera.cross(Vector3.UP).normalized() * 0.2 * hl
			var col := verde * (0.85 + 0.1 * j)
			col.a = 0.5
			MtzFachadas._cara(c, tope, p1 - lado, p1 + lado, tope, Vector3.UP, col)
			MtzFachadas._cara(c, p1 - lado, p2, p2, p1 + lado, (Vector3.UP + fuera).normalized(), col * 0.9)


## Caseta de rayas azules y blancas con techo verde (al final del callejón, foto de 14ymedio).
static func _caseta(c: MtzCapa, p: Vector2, ox: float, oz: float) -> void:
	var o := Vector3(p.x - ox, MtzDatos.alt(p.x, p.y), p.y - oz)
	var t := Vector3(0, 0, 1)
	var n := Vector3(-1, 0, 0)
	var azul := Color(0.12, 0.35, 0.75)
	var bl := Color(0.95, 0.95, 0.93)
	for k in 6:
		var col: Color = azul if k % 2 == 0 else bl
		var d0 := -0.75 + k * 0.25
		MtzParque._caja(c, o, t, n, -0.75, 0.75, 0.0, 1.2, d0, d0 + 0.25, col)
	for xx: float in [-0.75, 0.7]:
		for dd: float in [-0.75, 0.7]:
			MtzParque._caja(c, o, t, n, xx, xx + 0.05, 1.2, 2.3, dd, dd + 0.05, Color(0.2, 0.5, 0.35))
	MtzParque._caja(c, o, t, n, -0.95, 0.95, 2.3, 2.42, -0.95, 0.95, Color(0.15, 0.48, 0.32))
	MtzParque._caja(c, o, t, n, -0.95, 0.95, 2.18, 2.3, 0.9, 0.95, Color(0.15, 0.48, 0.32))


## Postes de concreto con travesaño y tres cables que cuelgan entre ellos, como en todas las fotos de 2026.
static func _postes_cables(c: MtzCapa, ox: float, oz: float) -> void:
	var lineas := [[Vector2(86.2, 84.0), Vector2(86.2, 108.0), Vector2(86.2, 136.0), Vector2(86.2, 163.0)],
		[Vector2(86.2, 163.0), Vector2(58.0, 163.4), Vector2(36.0, 163.6), Vector2(14.0, 163.8)]]
	var gris := Color(0.62, 0.61, 0.58)
	var cable := Color(0.08, 0.08, 0.08)
	var hecho := {}
	for linea: Array in lineas:
		var tops: Array = []
		for q: Vector2 in linea:
			var b := Vector3(q.x - ox, MtzDatos.alt(q.x, q.y), q.y - oz)
			if not hecho.has(q):
				hecho[q] = true
				MtzModelos._tubo(c, b, b + Vector3.UP * 9.0, 0.16, 0.1, 6, gris, gris)
				MtzParque._caja(c, b + Vector3.UP * 8.2, Vector3(1, 0, 0), Vector3(0, 0, 1), -0.9, 0.9, 0.0, 0.12, -0.06, 0.06, gris * 0.9)
			tops.append(b + Vector3.UP * 8.3)
		for j in tops.size() - 1:
			var a: Vector3 = tops[j]
			var bb: Vector3 = tops[j + 1]
			var lado := (bb - a).cross(Vector3.UP).normalized()
			for w: float in [-0.75, 0.0, 0.75]:
				var prev := a + lado * w
				var segs := 8
				for sgi in segs:
					var f := float(sgi + 1) / segs
					var pt := a.lerp(bb, f) + lado * w - Vector3.UP * (4.0 * f * (1.0 - f) * 0.7)
					MtzModelos._tubo(c, prev, pt, 0.012, 0.012, 3, cable, cable)
					prev = pt
