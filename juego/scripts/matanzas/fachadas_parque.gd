class_name MtzParque
extends RefCounted
## Fachadas del Parque de la Libertad hechas una por una desde fotos de 2026 (y 2019 para el
## Louvre). Las fotos son solo referencia de modelado: aquí no se usa ninguna como textura.
##   Gener y del Monte: Hive @vladimirmf, «Matanzas en 100 miradas #26», 21 nov. 2026
##   Sala José White: CiberCuba, 18 abr. 2026 (foto de San Carlos de Matanzas)
##   Hotel Velasco: 14ymedio, 16 sep. 2026 (Julio César Contreras)
##   Empresa Eléctrica: borde de la foto de Gener (2026) y foto CC BY 2.0 de 2011
##   Hotel Louvre: CubaMemorias, ago. 2019
## x va de izquierda a derecha como se ve desde la calle, y hacia arriba, d hacia fuera.

const TINTA := Color(0.07, 0.06, 0.08)
const HIERRO := Color(0.06, 0.06, 0.065)
const OSCURO := Color(0.09, 0.08, 0.075)

## Origen de la tesela que se está armando (las fachadas van en coordenadas de la tesela).
static var origen := Vector3.ZERO
## Sitios para sentar gente dentro del café del Velasco, en coordenadas del mundo:
## cada uno [posición de los pies, hacia dónde mira].
static var cafe_sitios: Array = []
## Biscuit: sillas del público y puntos del escenario, en coordenadas del mundo.
static var biscuit_publico: Array = []
static var biscuit_escena: Array = []


## Punto de entrada desde MtzFachadas.relieve(): ordena la pared para que x crezca hacia la
## derecha de quien la mira desde la calle y llama al edificio que toca.
static func hacer(capa: MtzCapa, cual: String, o: Vector3, t: Vector3, n: Vector3, l: float) -> bool:
	var derecha := (-n).cross(Vector3.UP)
	if t.dot(derecha) < 0.0:
		o = o + t * l
		t = -t
	match cual:
		"gener":
			gener(capa, o, t, n, l)
		"electrica":
			electrica(capa, o, t, n, l)
		"white":
			sala_white(capa, o, t, n, l)
		"velasco":
			velasco(capa, o, t, n, l)
		"louvre":
			louvre(capa, o, t, n, l)
		"botica":
			botica(capa, o, t, n, l)
		"salud":
			salud(capa, o, t, n, l)
		"severino":
			san_severino(capa, o, t, n, l)
		"pcc":
			if l < 8.0:
				pcc_esquina(capa, o, t, n, l)
			elif absf(n.x) > absf(n.z):
				pcc_santa_teresa(capa, o, t, n, l)
			else:
				pcc_milanes(capa, o, t, n, l)
		"casa_amarilla":
			casa_amarilla(capa, o, t, n, l)
		"biscuit":
			biscuit_cuadra(capa, o, t, n, l)
		"esquina_noroeste":
			esquina_noroeste(capa, o, t, n, l)
		_:
			return false
	return true


# ---------------------------------------------------------------- piezas comunes

static func _caja(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, y0: float,
		y1: float, d0: float, d1: float, col: Color) -> void:
	MtzFachadas._caja(c, o, t, n, x0, x1, y0, y1, d0, d1, col)


static func _pared(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, y0: float,
		y1: float, d: float, col: Color) -> void:
	if x1 - x0 < 0.001 or y1 - y0 < 0.001:
		return
	MtzFachadas._pared(c, o, t, n, x0, x1, y0, y1, d, 1.0, col)


## Muro plano con huecos. Cada hueco es [x0, x1, y0, y1, arco]; en un arco y1 es la clave.
static func _muro(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, y0: float,
		y1: float, huecos: Array, col: Color) -> void:
	var lista := huecos.duplicate()
	lista.sort_custom(func(a, b): return a[0] < b[0])
	var x := x0
	for h: Array in lista:
		_pared(c, o, t, n, x, h[0], y0, y1, 0.0, col)
		_pared(c, o, t, n, h[0], h[1], y0, h[2], 0.0, col)
		_pared(c, o, t, n, h[0], h[1], h[3], y1, 0.0, col)
		x = h[1]
	_pared(c, o, t, n, x, x1, y0, y1, 0.0, col)


## Hueco hundido: jambas, alféizar, fondo y, si es arco, enjutas y abanico de cristal.
static func _hueco(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, h: Array, e: float, muro: Color,
		fondo: Color, abanico := Color(0, 0, 0, 0), con_fondo := true) -> void:
	var a: float = h[0]
	var b: float = h[1]
	var y0: float = h[2]
	var y1: float = h[3]
	var arco: bool = h[4]
	var r := (b - a) * 0.5
	var ys := y1 - r if arco else y1
	var xc := (a + b) * 0.5
	MtzFachadas._lado(c, o, t, n, a, -e, 0.0, y0, ys, 1.0, muro * 0.86)
	MtzFachadas._lado(c, o, t, n, b, -e, 0.0, y0, ys, -1.0, muro * 0.8)
	MtzFachadas._plano(c, o, t, n, a, b, -e, 0.0, y0, Vector3.UP, muro * 0.95)
	if con_fondo:
		_pared(c, o, t, n, a, b, y0, ys, -e, fondo)
	if arco:
		MtzFachadas._arco(c, o, t, n, xc, r, ys, y1, e, muro)
		var vid := abanico if abanico.a > 0.0 else fondo
		MtzFachadas._medio_disco(c, o, t, n, xc, ys, r, -e, -e + 0.01, vid, true)
		if abanico.a > 0.0:
			# rayos del abanico y su travesaño
			for i in range(1, 8):
				var ang := PI * i / 8.0
				_rayo(c, o, t, n, xc, ys, r * 0.16, r * 0.98, ang, -e + 0.02, 0.035, muro * 1.05)
			MtzFachadas._medio_disco(c, o, t, n, xc, ys, r * 0.18, -e, -e + 0.03, muro * 1.05, true)
			_caja(c, o, t, n, a, b, ys - 0.08, ys + 0.02, -e, -e + 0.06, muro * 1.05)
	else:
		MtzFachadas._plano(c, o, t, n, a, b, -e, 0.0, y1, Vector3.DOWN, muro * 0.7)


## Rayo plano de un abanico, del radio r0 al r1, con ángulo ang.
static func _rayo(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xc: float, ys: float, r0: float,
		r1: float, ang: float, d: float, g: float, col: Color) -> void:
	var u := Vector2(cos(ang), sin(ang))
	var p := Vector2(-u.y, u.x) * g * 0.5
	var b := o + n * d
	var q0 := Vector2(xc, ys) + u * r0
	var q1 := Vector2(xc, ys) + u * r1
	MtzFachadas._cara(c, b + t * (q0.x - p.x) + Vector3.UP * (q0.y - p.y), b + t * (q0.x + p.x) + Vector3.UP * (q0.y + p.y),
			b + t * (q1.x + p.x) + Vector3.UP * (q1.y + p.y), b + t * (q1.x - p.x) + Vector3.UP * (q1.y - p.y), n, col)


## Moldura en forma de anillo alrededor de un arco (archivolta).
static func _archivolta(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xc: float, ys: float, r0: float,
		r1: float, d: float, col: Color) -> void:
	var seg := 14
	for i in seg:
		var a0 := PI * i / seg
		var a1 := PI * (i + 1) / seg
		var b := o + n * d
		var p00 := b + t * (xc + r0 * cos(a0)) + Vector3.UP * (ys + r0 * sin(a0))
		var p01 := b + t * (xc + r1 * cos(a0)) + Vector3.UP * (ys + r1 * sin(a0))
		var p11 := b + t * (xc + r1 * cos(a1)) + Vector3.UP * (ys + r1 * sin(a1))
		var p10 := b + t * (xc + r0 * cos(a1)) + Vector3.UP * (ys + r0 * sin(a1))
		MtzFachadas._cara(c, p01, p00, p10, p11, n, col)
		var fuera := t * cos((a0 + a1) * 0.5) + Vector3.UP * sin((a0 + a1) * 0.5)
		MtzFachadas._cara(c, p01 - n * d, p01, p11, p11 - n * d, fuera, col * 0.9)
	# filete de tinta exterior
	_archivolta_linea(c, o, t, n, xc, ys, r1, d + 0.004)


static func _archivolta_linea(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xc: float, ys: float,
		r: float, d: float) -> void:
	var seg := 14
	var b := o + n * d
	for i in seg:
		var a0 := PI * i / seg
		var a1 := PI * (i + 1) / seg
		MtzFachadas._cara(c, b + t * (xc + r * cos(a0)) + Vector3.UP * (ys + r * sin(a0)),
				b + t * (xc + (r - 0.05) * cos(a0)) + Vector3.UP * (ys + (r - 0.05) * sin(a0)),
				b + t * (xc + (r - 0.05) * cos(a1)) + Vector3.UP * (ys + (r - 0.05) * sin(a1)),
				b + t * (xc + r * cos(a1)) + Vector3.UP * (ys + r * sin(a1)), n, TINTA)


## Marco plano alrededor de un hueco rectangular, con línea de tinta por fuera.
static func _marco(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, a: float, b: float, y0: float,
		y1: float, g: float, d: float, col: Color) -> void:
	_caja(c, o, t, n, a - g, a, y0, y1 + g, 0.0, d, col)
	_caja(c, o, t, n, b, b + g, y0, y1 + g, 0.0, d, col)
	_caja(c, o, t, n, a - g, b + g, y1, y1 + g, 0.0, d, col)
	_caja(c, o, t, n, a - g - 0.03, a - g, y0, y1 + g + 0.03, 0.0, d * 0.5, TINTA)
	_caja(c, o, t, n, b + g, b + g + 0.03, y0, y1 + g + 0.03, 0.0, d * 0.5, TINTA)
	_caja(c, o, t, n, a - g - 0.03, b + g + 0.03, y1 + g, y1 + g + 0.03, 0.0, d * 0.5, TINTA)


## Persiana de lamas: tablero de color con lamas más oscuras y la junta de las dos hojas.
static func _persiana(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, a: float, b: float, y0: float,
		y1: float, d: float, col: Color) -> void:
	_pared(c, o, t, n, a, b, y0, y1, d, col)
	var y := y0 + 0.12
	while y < y1 - 0.1:
		_pared(c, o, t, n, a + 0.08, b - 0.08, y, y + 0.03, d + 0.006, col * 0.72)
		y += 0.11
	var xc := (a + b) * 0.5
	_pared(c, o, t, n, xc - 0.025, xc + 0.025, y0, y1, d + 0.008, col * 0.6)
	_pared(c, o, t, n, a, a + 0.07, y0, y1, d + 0.008, col * 0.82)
	_pared(c, o, t, n, b - 0.07, b, y0, y1, d + 0.008, col * 0.82)


## Columna de ocho caras sobre pedestal, con basa y capitel.
static func _columna(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xc: float, y0: float, y1: float,
		r: float, dc: float, col: Color) -> void:
	var lados := 8
	for i in lados:
		var a0 := TAU * i / lados
		var a1 := TAU * (i + 1) / lados
		var p0 := t * (xc + r * cos(a0)) + n * (dc + r * sin(a0))
		var p1 := t * (xc + r * cos(a1)) + n * (dc + r * sin(a1))
		var nor := (t * cos((a0 + a1) * 0.5) + n * sin((a0 + a1) * 0.5)).normalized()
		var sombra := 0.85 + 0.15 * maxf(0.0, sin((a0 + a1) * 0.5))
		MtzFachadas._cara(c, o + p0 + Vector3.UP * y0, o + p0 + Vector3.UP * y1, o + p1 + Vector3.UP * y1,
				o + p1 + Vector3.UP * y0, nor, col * sombra)
	# basa y capitel con volutas
	_caja(c, o, t, n, xc - r * 1.35, xc + r * 1.35, y0, y0 + 0.22, dc - r * 1.35, dc + r * 1.35, col * 1.04)
	_caja(c, o, t, n, xc - r * 1.25, xc + r * 1.25, y1, y1 + 0.16, dc - r * 1.25, dc + r * 1.25, col * 1.04)
	_caja(c, o, t, n, xc - r * 1.6, xc + r * 1.6, y1 + 0.16, y1 + 0.32, dc - r * 1.4, dc + r * 1.4, col * 1.08)
	for s: float in [-1.0, 1.0]:
		MtzFachadas._disco(c, o + n * (dc + r * 1.41), t, n, xc + s * r * 1.25, y1 + 0.08, 0.12, col * 0.8, 10)


## Balaustrada: zócalo, pasamanos y balaustres con panza.
static func _balaustrada(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, y0: float,
		alto: float, d0: float, d1: float, col: Color, paso := 0.22) -> void:
	_caja(c, o, t, n, x0, x1, y0, y0 + 0.14, d0, d1, col * 0.95)
	_caja(c, o, t, n, x0 - 0.03, x1 + 0.03, y0 + alto - 0.14, y0 + alto, d0 - 0.02, d1 + 0.02, col * 1.04)
	_caja(c, o, t, n, x0, x1, y0 + alto - 0.15, y0 + alto - 0.13, d0, d1 + 0.025, TINTA)
	var dm := (d0 + d1) * 0.5
	var n_b := maxi(2, floori((x1 - x0) / paso))
	for k in n_b:
		var x := x0 + (k + 0.5) * (x1 - x0) / n_b
		_caja(c, o, t, n, x - 0.035, x + 0.035, y0 + 0.14, y0 + alto - 0.14, dm - 0.035, dm + 0.035, col)
		_caja(c, o, t, n, x - 0.065, x + 0.065, y0 + 0.24, y0 + alto * 0.55, dm - 0.06, dm + 0.06, col * 0.97)


## Baranda de hierro: dos pletinas, barrotes y una greca arriba.
static func _reja(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, y0: float,
		alto: float, d: float, col: Color, paso := 0.13) -> void:
	_caja(c, o, t, n, x0, x1, y0 + alto - 0.05, y0 + alto, d - 0.04, d + 0.03, col)
	_caja(c, o, t, n, x0, x1, y0 + 0.04, y0 + 0.08, d - 0.03, d, col)
	_caja(c, o, t, n, x0, x1, y0 + alto - 0.22, y0 + alto - 0.19, d - 0.03, d, col)
	var x := x0
	while x <= x1 + 0.001:
		_caja(c, o, t, n, x, x + 0.022, y0, y0 + alto, d - 0.025, d, col)
		x += paso
	# greca: pequeños aros entre las dos pletinas de arriba
	x = x0 + paso * 0.5
	while x < x1:
		MtzFachadas._disco(c, o + n * (d + 0.002), t, n, x, y0 + alto - 0.12, 0.05, col, 8)
		x += paso * 2.0


## Cornisa de tres molduras escalonadas con filete de tinta debajo.
static func _cornisa(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, y: float,
		vuelo: float, col: Color) -> void:
	_caja(c, o, t, n, x0, x1, y, y + 0.16, 0.0, vuelo * 0.35, col * 0.95)
	_caja(c, o, t, n, x0, x1, y + 0.16, y + 0.3, 0.0, vuelo * 0.65, col)
	_caja(c, o, t, n, x0 - 0.05, x1 + 0.05, y + 0.3, y + 0.5, 0.0, vuelo, col * 1.05)
	_caja(c, o, t, n, x0, x1, y - 0.03, y, 0.0, vuelo * 0.36, TINTA)
	_caja(c, o, t, n, x0 - 0.05, x1 + 0.05, y + 0.29, y + 0.31, 0.0, vuelo + 0.01, TINTA)


## Dentículos bajo una cornisa.
static func _denticulos(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, y: float,
		d: float, col: Color) -> void:
	var x := x0 + 0.1
	while x < x1 - 0.1:
		_caja(c, o, t, n, x, x + 0.11, y - 0.16, y, 0.0, d, col)
		x += 0.24


## Farol de pared negro con su brazo.
static func _farol(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x: float, y: float) -> void:
	_caja(c, o, t, n, x - 0.04, x + 0.04, y + 0.45, y + 0.52, 0.0, 0.32, HIERRO)
	_caja(c, o, t, n, x - 0.13, x + 0.13, y, y + 0.36, 0.2, 0.46, HIERRO)
	_caja(c, o, t, n, x - 0.1, x + 0.1, y + 0.05, y + 0.31, 0.19, 0.47, Color(0.95, 0.88, 0.62))
	_caja(c, o, t, n, x - 0.17, x + 0.17, y + 0.36, y + 0.44, 0.16, 0.5, HIERRO)
	_caja(c, o, t, n, x - 0.05, x + 0.05, y - 0.12, y, 0.28, 0.38, HIERRO)


## Puerta de dos hojas de madera con cuarterones.
static func _puerta(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, a: float, b: float, y0: float,
		y1: float, d: float, col: Color) -> void:
	_pared(c, o, t, n, a, b, y0, y1, d, col)
	var xc := (a + b) * 0.5
	_pared(c, o, t, n, xc - 0.02, xc + 0.02, y0, y1, d + 0.01, col * 0.55)
	for s in 2:
		var p0 := a + 0.15 if s == 0 else xc + 0.12
		var p1 := xc - 0.12 if s == 0 else b - 0.15
		var y := y0 + 0.3
		var alto := (y1 - y0 - 0.6) / 3.0
		for k in 3:
			_caja(c, o, t, n, p0, p1, y + 0.08, y + alto - 0.08, d, d + 0.04, col * 1.1)
			_pared(c, o, t, n, p0, p1, y + 0.06, y + 0.08, d + 0.045, col * 0.6)
			y += alto


# ---------------------------------------------------------------- edificios

## Biblioteca Gener y del Monte (antiguo Casino Español), lado norte, calle Contreras.
static func gener(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var p := Color(0.74, 0.72, 0.67)        # piedra gris clara
	var m := p * 1.09                         # molduras más claras
	var crema := Color(0.92, 0.9, 0.82)
	var m0 := 0.75
	var bw := (l - 2.0 * m0) / 5.0
	var e := 0.45
	# --- planta baja: cinco arcos con abanico entre columnas jónicas
	var hb := 6.6
	var huecos: Array = []
	for k in 5:
		var xc := m0 + (k + 0.5) * bw
		huecos.append([xc - 1.0, xc + 1.0, 0.3, 5.15, true])
	_muro(c, o, t, n, 0.0, l, 0.0, hb, huecos, p)
	_caja(c, o, t, n, 0.0, l, 0.0, 0.3, 0.0, 0.08, p * 0.86)
	for k in 5:
		var h: Array = huecos[k]
		var xc: float = (h[0] + h[1]) * 0.5
		var puerta := k == 4
		_hueco(c, o, t, n, h, e, p, Color(0.13, 0.11, 0.1), Color(0.62, 0.7, 0.68))
		_archivolta(c, o, t, n, xc, 4.15, 1.0, 1.28, 0.07, m)
		_caja(c, o, t, n, xc - 0.16, xc + 0.16, 5.0, 5.5, 0.0, 0.14, m)   # clave
		# imposta a la altura del arranque
		_caja(c, o, t, n, h[0] - 0.35, h[0], 4.0, 4.2, 0.0, 0.1, m)
		_caja(c, o, t, n, h[1], h[1] + 0.35, 4.0, 4.2, 0.0, 0.1, m)
		if puerta:
			# puerta tallada de dos hojas, abierta hacia dentro como en la foto
			for lado: float in [-1.0, 1.0]:
				var xj: float = h[0] + 0.03 if lado < 0.0 else h[1] - 0.03
				var b0 := o + t * xj - n * (e - 0.02)
				var dentro := -n * 0.85 + t * (-lado) * 0.2
				MtzFachadas._cara(c, b0 + Vector3.UP * 0.3, b0 + Vector3.UP * 4.1, b0 + dentro + Vector3.UP * 4.1,
						b0 + dentro + Vector3.UP * 0.3, -t * lado, crema)
				MtzFachadas._cara(c, b0 + dentro * 0.2 + Vector3.UP * 0.7, b0 + dentro * 0.2 + Vector3.UP * 3.7,
						b0 + dentro * 0.8 + Vector3.UP * 3.7, b0 + dentro * 0.8 + Vector3.UP * 0.7, -t * lado, crema * 0.88)
		else:
			_balaustrada(c, o, t, n, h[0], h[1], 0.3, 0.95, 0.02, 0.24, crema * 0.98)
	# columnas sobre pedestales y pilastras en los extremos
	for k in range(1, 5):
		var x := m0 + k * bw
		_caja(c, o, t, n, x - 0.42, x + 0.42, 0.0, 1.4, 0.0, 0.75, p * 1.02)
		_caja(c, o, t, n, x - 0.47, x + 0.47, 1.3, 1.46, 0.0, 0.8, m)
		_columna(c, o, t, n, x, 1.46, hb - 0.5, 0.27, 0.38, m)
		_farol(c, o, t, n, x - 0.72, 3.3)
	for x: float in [m0 * 0.5, l - m0 * 0.5]:
		_caja(c, o, t, n, x - 0.4, x + 0.4, 0.0, hb - 0.2, 0.0, 0.25, p * 1.03)
	_farol(c, o, t, n, l - m0 - 0.15, 3.3)
	# --- entablamento y losa del balcón corrido
	_caja(c, o, t, n, 0.0, l, hb - 0.2, hb + 0.45, 0.0, 0.28, m)
	_caja(c, o, t, n, 0.0, l, hb + 0.45, hb + 0.62, 0.0, 1.0, m * 1.02)
	_caja(c, o, t, n, 0.0, l, hb + 0.42, hb + 0.45, 0.0, 1.01, TINTA)
	for k in int(l / 0.9):
		var x := 0.45 + k * 0.9
		_caja(c, o, t, n, x - 0.08, x + 0.08, hb + 0.15, hb + 0.45, 0.0, 0.7, m * 0.95)   # ménsulas
	_reja(c, o, t, n, 0.25, l - 0.25, hb + 0.62, 1.0, 0.94, Color(0.93, 0.93, 0.9), 0.12)
	# --- planta alta: tres ventanas en arco al centro, dos rectas con frontón a los lados
	var y0 := hb + 0.62
	var ha := 12.3
	var arriba: Array = []
	for k in 5:
		var xc := m0 + (k + 0.5) * bw
		if k == 0 or k == 4:
			arriba.append([xc - 0.72, xc + 0.72, y0 + 0.05, y0 + 2.85, false])
		else:
			arriba.append([xc - 0.78, xc + 0.78, y0 + 0.05, y0 + 3.55, true])
	_muro(c, o, t, n, 0.0, l, y0, ha, arriba, p)
	for k in 5:
		var h: Array = arriba[k]
		var xc: float = (h[0] + h[1]) * 0.5
		# en la foto de 2026 las dos primeras ventanas en arco tienen persianas blancas
		var amarillo := Color(0.93, 0.92, 0.88) if (k == 1 or k == 2) else Color(0.93, 0.87, 0.58)
		_hueco(c, o, t, n, h, 0.3, p, amarillo, Color(0.62, 0.7, 0.68))
		var top: float = h[3] - 0.78 if h[4] else h[3]
		_persiana(c, o, t, n, h[0] + 0.02, h[1] - 0.02, h[2], top - 0.05, -0.27, amarillo)
		if h[4]:
			_archivolta(c, o, t, n, xc, h[3] - 0.78, 0.78, 0.98, 0.06, m)
			_caja(c, o, t, n, xc - 0.13, xc + 0.13, h[3] - 0.1, h[3] + 0.3, 0.0, 0.12, m)
			_caja(c, o, t, n, h[0] - 0.3, h[0], h[3] - 0.9, h[3] - 0.72, 0.0, 0.09, m)
			_caja(c, o, t, n, h[1], h[1] + 0.3, h[3] - 0.9, h[3] - 0.72, 0.0, 0.09, m)
		else:
			_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.2, 0.1, m)
			_caja(c, o, t, n, h[0] - 0.4, h[1] + 0.4, h[3] + 0.32, h[3] + 0.5, 0.0, 0.26, m)
			MtzFachadas._fronton(c, o, t, n, xc, 1.15, h[3] + 0.5, 0.55, 0.12)
			for s: float in [h[0] - 0.3, h[1] + 0.3]:
				_caja(c, o, t, n, s - 0.1, s + 0.1, h[3] - 0.4, h[3] + 0.32, 0.0, 0.2, m)
	# pilastras jónicas entre las ventanas
	for k in range(0, 6):
		var x := m0 + k * bw
		if k == 0 or k == 5:
			x = m0 * 0.5 if k == 0 else l - m0 * 0.5
		_caja(c, o, t, n, x - 0.26, x + 0.26, y0, ha - 0.3, 0.0, 0.13, m)
		_caja(c, o, t, n, x - 0.34, x + 0.34, ha - 0.4, ha - 0.2, 0.0, 0.18, m * 1.04)
	# --- friso ornamentado, cornisa con dentículos y ático
	_caja(c, o, t, n, 0.0, l, ha - 0.2, ha + 0.5, 0.0, 0.16, m)
	var xr := 0.5
	while xr < l - 0.3:
		MtzFachadas._disco(c, o + n * 0.165, t, n, xr, ha + 0.15, 0.13, p * 0.9, 8)
		xr += 0.62
	_denticulos(c, o, t, n, 0.0, l, ha + 0.68, 0.32, m)
	_cornisa(c, o, t, n, 0.0, l, ha + 0.68, 0.62, m)
	var ya := ha + 1.18
	_pared(c, o, t, n, 0.0, l, ya, ya + 1.05, 0.0, p)
	var np := maxi(4, int(round(l / 2.3)))
	for k in np + 1:
		var x := clampf(l * k / np, 0.25, l - 0.25)
		_caja(c, o, t, n, x - 0.25, x + 0.25, ya, ya + 1.2, 0.0, 0.2, m)
		_caja(c, o, t, n, x - 0.13, x + 0.13, ya + 1.2, ya + 1.38, 0.05, 0.15, m)
		MtzFachadas._disco(c, o + n * 0.16, t, n, x, ya + 1.5, 0.14, m, 8)          # remate
		if k < np:
			var x2 := clampf(l * (k + 1) / np, 0.25, l - 0.25)
			_caja(c, o, t, n, x + 0.45, x2 - 0.45, ya + 0.25, ya + 0.85, 0.0, 0.06, m * 1.03)
			_caja(c, o, t, n, x + 0.6, x2 - 0.6, ya + 0.37, ya + 0.73, 0.0, 0.08, p * 0.95)
	# frontón central con la cartela «CASINO ESPAÑOL», volutas y el escudo coronado
	var cx := l * 0.5
	_caja(c, o, t, n, cx - 3.1, cx + 3.1, ya, ya + 1.7, 0.0, 0.3, p)
	_caja(c, o, t, n, cx - 2.35, cx + 2.35, ya + 0.62, ya + 1.18, 0.0, 0.36, Color(0.84, 0.82, 0.77))
	_caja(c, o, t, n, cx - 2.35, cx + 2.35, ya + 1.18, ya + 1.22, 0.0, 0.37, TINTA)
	_caja(c, o, t, n, cx - 2.35, cx + 2.35, ya + 0.58, ya + 0.62, 0.0, 0.37, TINTA)
	_texto(c, o, t, n, "CASINO ESPAÑOL", cx, ya + 0.76, 0.28, 0.365, Color(0.36, 0.34, 0.31))
	MtzFachadas._medio_disco(c, o, t, n, cx, ya + 1.7, 2.3, -0.1, 0.24, p, false)
	_archivolta(c, o, t, n, cx, ya + 1.7, 2.05, 2.3, 0.28, m)
	for s: float in [-1.0, 1.0]:
		MtzFachadas._disco(c, o + n * 0.32, t, n, cx + s * 2.75, ya + 1.75, 0.42, m, 12)
		MtzFachadas._disco(c, o + n * 0.34, t, n, cx + s * 2.75, ya + 1.75, 0.2, p * 0.85, 10)
	_caja(c, o, t, n, cx - 0.55, cx + 0.55, ya + 3.6, ya + 4.7, 0.0, 0.34, m)
	MtzFachadas._medio_disco(c, o, t, n, cx, ya + 3.6, 0.55, 0.0, 0.34, m, false)
	_caja(c, o, t, n, cx - 0.4, cx + 0.4, ya + 4.7, ya + 5.0, 0.05, 0.3, m * 0.95)   # corona
	for s: float in [-1.0, 1.0]:
		MtzFachadas._disco(c, o + n * 0.3, t, n, cx + s * 0.95, ya + 3.9, 0.28, m, 10)


## Empresa Eléctrica: azul vivo con pilastras y marcos blancos, balcones de hierro.
static func electrica(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var azul := Color(0.2, 0.56, 0.93)
	var blanco := Color(0.95, 0.95, 0.93)
	var nb := maxi(3, int(round(l / 4.2)))
	var bw := l / nb
	var hb := 5.7
	var ha := 10.7
	var bajo: Array = []
	var alto: Array = []
	for k in nb:
		var xc := (k + 0.5) * bw
		bajo.append([xc - 0.8, xc + 0.8, 0.25, 4.6, false])
		alto.append([xc - 0.7, xc + 0.7, hb + 0.55, hb + 3.55, false])
	_muro(c, o, t, n, 0.0, l, 0.0, hb, bajo, azul)
	_muro(c, o, t, n, 0.0, l, hb, ha, alto, azul)
	_caja(c, o, t, n, 0.0, l, 0.0, 0.55, 0.0, 0.06, blanco * 0.95)
	for k in nb:
		var h: Array = bajo[k]
		_hueco(c, o, t, n, h, 0.3, azul, OSCURO)
		_puerta(c, o, t, n, h[0] + 0.03, h[1] - 0.03, 0.25, 4.55, -0.28, Color(0.32, 0.22, 0.15))
		_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.2, 0.1, blanco)
		_caja(c, o, t, n, h[0] - 0.35, h[1] + 0.35, h[3] + 0.3, h[3] + 0.46, 0.0, 0.22, blanco)
		var a: Array = alto[k]
		_hueco(c, o, t, n, a, 0.25, azul, OSCURO)
		_persiana(c, o, t, n, a[0] + 0.02, a[1] - 0.02, a[2], a[3] - 0.02, -0.23, Color(0.9, 0.92, 0.94))
		_marco(c, o, t, n, a[0], a[1], a[2], a[3], 0.2, 0.1, blanco)
		_caja(c, o, t, n, a[0] - 0.35, a[1] + 0.35, a[3] + 0.32, a[3] + 0.5, 0.0, 0.26, blanco)
		MtzFachadas._fronton(c, o, t, n, (a[0] + a[1]) * 0.5, 1.1, a[3] + 0.5, 0.45, 0.12)
		# balcón de hierro de cada ventana
		_caja(c, o, t, n, a[0] - 0.4, a[1] + 0.4, hb + 0.38, hb + 0.55, 0.0, 0.75, blanco * 0.95)
		_reja(c, o, t, n, a[0] - 0.4, a[1] + 0.4, hb + 0.55, 0.95, 0.72, HIERRO)
		for s: float in [a[0] - 0.4, a[1] + 0.4 - 0.025]:
			_caja(c, o, t, n, s, s + 0.025, hb + 0.55, hb + 1.5, 0.0, 0.74, HIERRO)
	for k in nb + 1:
		var x := clampf(k * bw, 0.28, l - 0.28)
		_caja(c, o, t, n, x - 0.28, x + 0.28, 0.0, ha, 0.0, 0.12, blanco)
		_caja(c, o, t, n, x - 0.36, x + 0.36, hb - 0.35, hb - 0.15, 0.0, 0.18, blanco)
	_cornisa(c, o, t, n, 0.0, l, hb - 0.15, 0.4, blanco)
	_cornisa(c, o, t, n, 0.0, l, ha, 0.55, blanco)
	_pared(c, o, t, n, 0.0, l, ha + 0.5, ha + 1.3, 0.0, azul)
	_caja(c, o, t, n, 0.0, l, ha + 1.3, ha + 1.45, 0.0, 0.12, blanco)


## Sala José White (antiguo Liceo): una planta alta amarillo ocre, molduras blancas, ventanas en
## arco con abanico, puerta de madera roja oscura con guardapolvo y pretil de balaustres.
static func sala_white(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var ocre := Color(0.94, 0.68, 0.22)
	var blanco := Color(0.96, 0.95, 0.92)
	var bw := l / 5.0
	var hm := 7.4
	var tipos := ["arco", "arco", "puerta", "recta", "recta"]
	var huecos: Array = []
	for k in 5:
		var xc := (k + 0.5) * bw
		match tipos[k]:
			"arco":
				huecos.append([xc - 0.9, xc + 0.9, 0.95, 5.7, true])
			"puerta":
				huecos.append([xc - 0.95, xc + 0.95, 0.15, 4.7, false])
			_:
				huecos.append([xc - 0.85, xc + 0.85, 0.95, 5.3, false])
	_muro(c, o, t, n, 0.0, l, 0.0, hm, huecos, ocre)
	_caja(c, o, t, n, 0.0, l, 0.0, 0.45, 0.0, 0.07, blanco * 0.96)
	for k in 5:
		var h: Array = huecos[k]
		var xc: float = (h[0] + h[1]) * 0.5
		match tipos[k]:
			"arco":
				_hueco(c, o, t, n, h, 0.32, ocre, OSCURO, Color(0.16, 0.2, 0.24))
				_vidriera(c, o, t, n, h[0] + 0.02, h[1] - 0.02, h[2], h[3] - 0.95, -0.3, blanco * 0.97)
				_archivolta(c, o, t, n, xc, h[3] - 0.9, 0.9, 1.3, 0.07, blanco)
				_caja(c, o, t, n, h[0] - 0.4, h[0], 0.45, h[3] - 0.9, 0.0, 0.07, blanco)
				_caja(c, o, t, n, h[1], h[1] + 0.4, 0.45, h[3] - 0.9, 0.0, 0.07, blanco)
				_caja(c, o, t, n, xc - 0.14, xc + 0.14, h[3] - 0.08, h[3] + 0.35, 0.0, 0.12, blanco)
				_balaustrada(c, o, t, n, h[0] - 0.1, h[1] + 0.1, 0.45, 0.6, 0.0, 0.18, blanco, 0.2)
			"puerta":
				_hueco(c, o, t, n, h, 0.35, ocre, OSCURO)
				_puerta(c, o, t, n, h[0] + 0.03, h[1] - 0.03, h[2], h[3] - 0.03, -0.33, Color(0.32, 0.1, 0.08))
				_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.26, 0.12, blanco)
				_caja(c, o, t, n, h[0] - 0.55, h[1] + 0.55, h[3] + 0.4, h[3] + 0.62, 0.0, 0.4, blanco)
				_caja(c, o, t, n, h[0] - 0.55, h[1] + 0.55, h[3] + 0.38, h[3] + 0.4, 0.0, 0.41, TINTA)
				# marquesina de hierro sobre la puerta
				_caja(c, o, t, n, h[0] - 0.4, h[1] + 0.4, h[3] + 0.62, h[3] + 0.68, 0.0, 0.85, HIERRO)
				_reja(c, o, t, n, h[0] - 0.4, h[1] + 0.4, h[3] + 0.68, 0.45, 0.82, HIERRO, 0.16)
				MtzFachadas._disco(c, o + n * 0.13, t, n, xc, h[3] + 1.5, 0.3, blanco, 12)
			_:
				_hueco(c, o, t, n, h, 0.3, ocre, OSCURO)
				_vidriera(c, o, t, n, h[0] + 0.02, h[1] - 0.02, h[2], h[3] - 0.02, -0.28, blanco * 0.97)
				_marco(c, o, t, n, h[0], h[1], 0.45, h[3], 0.4, 0.1, blanco)
				_caja(c, o, t, n, h[0] - 0.55, h[1] + 0.55, h[3] + 0.48, h[3] + 0.66, 0.0, 0.26, blanco)
				_balaustrada(c, o, t, n, h[0] - 0.1, h[1] + 0.1, 0.45, 0.6, 0.0, 0.18, blanco, 0.2)
	# pilastras blancas pareadas con capitel
	for k in 6:
		var x := clampf(k * bw, 0.5, l - 0.5)
		for s: float in [-0.34, 0.34]:
			_caja(c, o, t, n, x + s - 0.2, x + s + 0.2, 0.0, hm - 0.7, 0.0, 0.12, blanco)
			_caja(c, o, t, n, x + s - 0.27, x + s + 0.27, hm - 0.9, hm - 0.7, 0.0, 0.17, blanco)
	# entablamento blanco con medallones, cornisa y pretil de balaustres entre pilares
	_caja(c, o, t, n, 0.0, l, hm - 0.7, hm, 0.0, 0.14, blanco)
	for k in 5:
		MtzFachadas._disco(c, o + n * 0.145, t, n, (k + 0.5) * bw, hm - 0.35, 0.18, ocre, 10)
	_cornisa(c, o, t, n, 0.0, l, hm, 0.5, blanco)
	var yp := hm + 0.5
	for k in 6:
		var x := clampf(k * bw, 0.3, l - 0.3)
		_caja(c, o, t, n, x - 0.3, x + 0.3, yp, yp + 1.15, 0.0, 0.3, blanco)
		_caja(c, o, t, n, x - 0.36, x + 0.36, yp + 1.15, yp + 1.28, -0.03, 0.33, blanco * 1.02)
		if k < 5:
			var x2 := clampf((k + 1) * bw, 0.3, l - 0.3)
			# paño de celosía, como en la foto de 2026
			_celosia(c, o, t, n, x + 0.3, x2 - 0.3, yp, 1.0, 0.15, blanco)


## Hotel Velasco: bajos crema con bandas y zócalo gris, vanos anchos con marcos y puertas
## verdes y letreros oscuros, faroles; arriba balaustrada blanca y ventanas de persianas verdes.
## Sala del café del Hotel Velasco detrás de sus puertas: piso de mosaico, zócalo de madera,
## barra con cafetera y botellas, ventiladores de techo y mesas redondas de mármol.
## Sin foto actual del interior: armado como un café de hotel colonial cubano (supuesto).
static func _cafe_velasco(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xa: float, xb: float) -> void:
	var d0 := -0.45
	var d1 := -7.6
	var techo := 4.5
	var pared := Color(0.93, 0.88, 0.74)
	var madera := Color(0.36, 0.21, 0.12)
	var marmol := Color(0.93, 0.93, 0.9)
	# piso de mosaico en damero con cenefa
	var paso := 0.6
	var x := xa
	var i := 0
	while x < xb - 0.001:
		var d := d0
		var j := 0
		var x2 := minf(x + paso, xb)
		while d > d1 + 0.001:
			var d2 := maxf(d - paso, d1)
			var borde := x - xa < paso or xb - x2 < 0.05 or d1 - d2 > -0.05 or d0 - d < 0.05
			var col := Color(0.55, 0.22, 0.16) if borde else (Color(0.94, 0.92, 0.86) if (i + j) % 2 == 0 else Color(0.18, 0.17, 0.17))
			MtzFachadas._plano(c, o, t, n, x, x2, d, d2, 0.08, Vector3.UP, col)
			d = d2
			j += 1
		x = x2
		i += 1
	# paredes, zócalo, techo
	_pared(c, o, t, n, xa, xb, 0.08, techo, d1, pared)
	MtzFachadas._lado(c, o, t, n, xa, d0, d1, 0.08, techo, 1.0, pared * 0.92)
	MtzFachadas._lado(c, o, t, n, xb, d0, d1, 0.08, techo, -1.0, pared * 0.88)
	_pared(c, o, t, n, xa, xb, 0.08, 1.1, d1 + 0.02, madera)
	MtzFachadas._lado(c, o, t, n, xa + 0.02, d0, d1, 0.08, 1.1, 1.0, madera * 0.9)
	MtzFachadas._lado(c, o, t, n, xb - 0.02, d0, d1, 0.08, 1.1, -1.0, madera * 0.85)
	MtzFachadas._plano(c, o, t, n, xa, xb, d0, d1, techo, Vector3.DOWN, Color(0.97, 0.96, 0.92))
	# barra al fondo con cafetera, botellas y espejo
	var bx0 := xa + (xb - xa) * 0.25
	var bx1 := xb - 0.6
	_caja(c, o, t, n, bx0, bx1, 0.08, 1.05, d1 + 0.6, d1 + 1.25, madera)
	_caja(c, o, t, n, bx0 - 0.05, bx1 + 0.05, 1.05, 1.11, d1 + 0.55, d1 + 1.3, marmol)
	_caja(c, o, t, n, bx0 + 0.6, bx0 + 1.2, 1.11, 1.55, d1 + 0.75, d1 + 1.1, Color(0.78, 0.78, 0.8))   # cafetera
	_caja(c, o, t, n, bx0 + 0.7, bx0 + 1.1, 1.55, 1.62, d1 + 0.8, d1 + 1.05, Color(0.2, 0.2, 0.22))
	_caja(c, o, t, n, bx0, bx1, 1.6, 2.7, d1 + 0.02, d1 + 0.05, Color(0.6, 0.68, 0.72))               # espejo
	for fila: float in [1.75, 2.2]:
		_caja(c, o, t, n, bx0, bx1, fila - 0.03, fila, d1 + 0.05, d1 + 0.35, madera)
		var xb2 := bx0 + 0.15
		var kk := 0
		while xb2 < bx1 - 0.1:
			var colb: Color = [Color(0.25, 0.45, 0.2), Color(0.55, 0.3, 0.12), Color(0.85, 0.8, 0.6), Color(0.2, 0.18, 0.15)][kk % 4]
			_caja(c, o, t, n, xb2, xb2 + 0.08, fila, fila + 0.3, d1 + 0.12, d1 + 0.2, colb)
			xb2 += 0.17
			kk += 1
	# ventiladores de techo
	for xv: float in [xa + (xb - xa) * 0.3, xa + (xb - xa) * 0.7]:
		var cv := o + t * xv + n * (d0 + d1) * 0.5 + Vector3.UP * (techo - 0.45)
		MtzModelos._tubo(c, cv + Vector3.UP * 0.45, cv + Vector3.UP * 0.05, 0.015, 0.015, 5, Color(0.3, 0.3, 0.3), Color(0.3, 0.3, 0.3))
		MtzModelos._caja(c, cv, Vector3(0.18, 0.1, 0.18), Color(0.85, 0.82, 0.75))
		for a in 4:
			var dir := t.rotated(Vector3.UP, a * PI * 0.5 + 0.3)
			MtzModelos._caja(c, cv + dir * 0.45, Vector3(0.12, 0.015, 0.12) + Vector3(absf(dir.x), 0, absf(dir.z)) * 0.6, madera)
	# mesas redondas de mármol con sillas de madera; los sitios quedan para sentar gente
	cafe_sitios.clear()
	var ancho := xb - xa
	for fila in 2:
		var dm := d0 - 1.8 - fila * 2.4
		var nm := int(ancho / 2.6)
		for m in nm:
			var xm := xa + (m + 0.5) * ancho / nm
			var cm := o + t * xm + n * dm
			MtzModelos._tubo(c, cm + Vector3.UP * 0.08, cm + Vector3.UP * 0.74, 0.03, 0.03, 6, Color(0.15, 0.15, 0.15), Color(0.15, 0.15, 0.15))
			MtzModelos._tubo(c, cm + Vector3.UP * 0.74, cm + Vector3.UP * 0.77, 0.36, 0.36, 14, marmol, marmol)
			MtzModelos._tubo(c, cm + Vector3.UP * 0.08, cm + Vector3.UP * 0.1, 0.22, 0.22, 10, Color(0.15, 0.15, 0.15), Color(0.15, 0.15, 0.15))
			# tazas de café en la mesa
			MtzModelos._tubo(c, cm + t * 0.12 + Vector3.UP * 0.77, cm + t * 0.12 + Vector3.UP * 0.82, 0.03, 0.035, 6, Color(0.97, 0.97, 0.97), Color(0.97, 0.97, 0.97))
			MtzModelos._tubo(c, cm - t * 0.1 + n * 0.1 + Vector3.UP * 0.77, cm - t * 0.1 + n * 0.1 + Vector3.UP * 0.82, 0.03, 0.035, 6, Color(0.97, 0.97, 0.97), Color(0.97, 0.97, 0.97))
			for lado: float in [-1.0, 1.0]:
				var dir := t * lado
				var silla := cm + dir * 0.75
				MtzModelos._caja(c, silla + Vector3.UP * 0.5, Vector3(0.4, 0.04, 0.4), madera)
				for lx: float in [-0.17, 0.17]:
					for lz: float in [-0.17, 0.17]:
						var px := silla + t * lx + n * lz
						MtzModelos._tubo(c, px + Vector3.UP * 0.08, px + Vector3.UP * 0.5, 0.015, 0.015, 4, madera, madera)
				var resp := silla + dir * 0.19
				MtzModelos._tubo(c, resp + n * 0.17 + Vector3.UP * 0.5, resp + n * 0.17 + Vector3.UP * 0.95, 0.015, 0.015, 4, madera, madera)
				MtzModelos._tubo(c, resp - n * 0.17 + Vector3.UP * 0.5, resp - n * 0.17 + Vector3.UP * 0.95, 0.015, 0.015, 4, madera, madera)
				MtzModelos._caja(c, resp + Vector3.UP * 0.88, Vector3(0.06, 0.12, 0.36).rotated(Vector3.UP, 0.0) if absf(t.x) > 0.5 else Vector3(0.36, 0.12, 0.06), madera)
				# pies 0.33 m por delante de la cadera, que cae sobre el asiento
				var pies := silla - dir * 0.33
				cafe_sitios.append([pies + origen + Vector3(0, -0.04, 0), -dir])


## Cuadra de Contreras con el Biscuit (OpenStreetMap lo marca aquí como café; OnCuba, 2013, en
## Contreras, con micrófono). Sin foto actual de la fachada ni del interior: la pared queda lisa
## con puertas comunes y solo se abre el local del Biscuit, con su cabaret dentro (supuesto, a
## partir de lo que contó Emmanuel: show de transformistas con público).
static func biscuit_cuadra(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var pared := Color(0.93, 0.9, 0.82)
	var hb := 4.2
	var huecos: Array = []
	var x := 6.6
	while x < l - 2.0:
		huecos.append([x, x + 1.3, 0.08, 2.9, false])
		x += 3.4
	var puerta := [1.8, 5.2, 0.08, 3.3, false]
	huecos.append(puerta)
	_muro(c, o, t, n, 0.0, l, 0.0, hb, huecos, pared)
	var desde_b := c.v.size()   # puertas, letrero y cabaret: sin desconchado
	for h: Array in huecos:
		if h == puerta:
			continue
		_hueco(c, o, t, n, h, 0.3, pared, OSCURO)
		_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.12, 0.06, Color(0.75, 0.72, 0.65))
	_hueco(c, o, t, n, puerta, 0.35, pared, OSCURO, Color(0, 0, 0, 0), false)
	_marco(c, o, t, n, puerta[0], puerta[1], puerta[2], puerta[3], 0.16, 0.08, Color(0.12, 0.1, 0.12))
	# letrero BISCUIT encima de la puerta, en neón rosado sobre negro
	_caja(c, o, t, n, puerta[0] - 0.3, puerta[1] + 0.3, 3.35, 4.0, 0.0, 0.08, Color(0.06, 0.05, 0.07))
	_texto(c, o, t, n, "BISCUIT", (puerta[0] + puerta[1]) * 0.5, 3.47, 0.4, 0.1, Color(1.0, 0.35, 0.75))
	_cornisa(c, o, t, n, 0.0, l, hb - 0.1, 0.35, pared * 0.95)
	_cabaret(c, o, t, n, puerta[0] - 1.2, puerta[1] + 3.5)
	c.sin_desgaste(desde_b)


## Cabaret del Biscuit: escenario con telón rojo y luces de colores, bola de espejos, mesitas con
## velas y sillas para el público.
static func _cabaret(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, xa: float, xb: float) -> void:
	var d0 := -0.35
	var d1 := -9.0
	var techo := 3.9
	var negro := Color(0.06, 0.05, 0.08)
	var morado := Color(0.22, 0.08, 0.3)
	MtzFachadas._plano(c, o, t, n, xa, xb, d0, d1, 0.08, Vector3.UP, Color(0.12, 0.08, 0.1))
	MtzFachadas._lado(c, o, t, n, xa, d0, d1, 0.08, techo, 1.0, morado)
	MtzFachadas._lado(c, o, t, n, xb, d0, d1, 0.08, techo, -1.0, morado * 0.9)
	MtzFachadas._plano(c, o, t, n, xa, xb, d0, d1, techo, Vector3.DOWN, negro)
	_pared(c, o, t, n, xa, xb, 0.08, techo, d1, negro)
	# escenario al fondo con telón rojo en pliegues y borde de bombillos
	var de := d1 + 2.6
	_caja(c, o, t, n, xa + 0.3, xb - 0.3, 0.08, 0.6, d1, de, Color(0.2, 0.12, 0.08))
	var xp := xa + 0.3
	var k := 0
	while xp < xb - 0.31:
		var col := Color(0.72, 0.06, 0.12) if k % 2 == 0 else Color(0.5, 0.03, 0.08)
		_caja(c, o, t, n, xp, minf(xp + 0.25, xb - 0.3), 0.6, techo - 0.2, d1 + 0.02, d1 + 0.12 + (k % 2) * 0.06, col)
		xp += 0.25
		k += 1
	_caja(c, o, t, n, xa + 0.3, xb - 0.3, techo - 0.55, techo - 0.15, de - 0.15, de, Color(0.72, 0.06, 0.12))
	var xl := xa + 0.5
	k = 0
	while xl < xb - 0.4:
		var col: Color = [Color(1, 0.9, 0.4), Color(1, 0.4, 0.8), Color(0.4, 0.9, 1)][k % 3]
		_caja(c, o, t, n, xl, xl + 0.08, 0.5, 0.58, de - 0.01, de + 0.03, col)
		xl += 0.35
		k += 1
	# manchas de luz de los focos sobre el escenario
	var xm := (xa + xb) * 0.5
	for f: Array in [[xm - 1.5, Color(1.0, 0.45, 0.85)], [xm, Color(1.0, 0.95, 0.6)], [xm + 1.5, Color(0.45, 0.85, 1.0)]]:
		var cf := o + t * float(f[0]) + n * (d1 + 1.3) + Vector3.UP * 0.605
		MtzModelos._tubo(c, cf, cf + Vector3.UP * 0.005, 0.7, 0.7, 16, f[1], f[1])
		var foco := o + t * float(f[0]) + n * (d0 - 2.5) + Vector3.UP * (techo - 0.1)
		MtzVida.bola(c, foco, Vector3(0.12, 0.12, 0.12), Color(0.15, 0.15, 0.15), 4, 6)
		MtzVida.bola(c, foco + (cf - foco).normalized() * 0.1, Vector3(0.07, 0.07, 0.07), f[1], 3, 6)
	# bola de espejos
	var bola := o + t * xm + n * ((d0 + d1) * 0.5) + Vector3.UP * (techo - 0.6)
	MtzModelos._tubo(c, bola + Vector3.UP * 0.6, bola + Vector3.UP * 0.25, 0.01, 0.01, 4, negro, negro)
	MtzVida.bola(c, bola, Vector3(0.25, 0.25, 0.25), Color(0.85, 0.88, 0.95), 6, 10)
	# mesitas con vela y sillas mirando al escenario
	biscuit_publico.clear()
	biscuit_escena.clear()
	var hacia_escena := -n
	for fila in 3:
		var dm := d0 - 1.2 - fila * 1.5
		var cols := 3
		for m in cols:
			var xt := xa + 0.9 + (m + 0.5) * (xb - xa - 1.8) / cols
			var cm := o + t * xt + n * dm
			MtzModelos._tubo(c, cm + Vector3.UP * 0.08, cm + Vector3.UP * 0.72, 0.025, 0.025, 5, negro, negro)
			MtzModelos._tubo(c, cm + Vector3.UP * 0.72, cm + Vector3.UP * 0.75, 0.3, 0.3, 12, Color(0.85, 0.2, 0.35), Color(0.85, 0.2, 0.35))
			MtzModelos._tubo(c, cm + Vector3.UP * 0.75, cm + Vector3.UP * 0.85, 0.025, 0.025, 6, Color(1, 0.95, 0.85), Color(1, 0.95, 0.85))
			MtzVida.bola(c, cm + Vector3.UP * 0.88, Vector3(0.012, 0.025, 0.012), Color(1, 0.8, 0.2), 3, 5)
			for lado: float in [-1.0, 1.0]:
				var silla := cm + t * lado * 0.42 + n * 0.45
				MtzModelos._caja(c, silla + Vector3.UP * 0.48, Vector3(0.36, 0.04, 0.36), negro)
				MtzModelos._caja(c, silla + n * 0.17 + Vector3.UP * 0.75, Vector3(0.36, 0.5, 0.04) if absf(n.z) > 0.5 else Vector3(0.04, 0.5, 0.36), negro)
				for lx: float in [-0.15, 0.15]:
					for lz: float in [-0.15, 0.15]:
						var px := silla + t * lx + n * lz
						MtzModelos._tubo(c, px + Vector3.UP * 0.08, px + Vector3.UP * 0.48, 0.012, 0.012, 4, negro, negro)
				biscuit_publico.append([silla + hacia_escena * 0.33 + origen + Vector3(0, -0.06, 0), hacia_escena])
	for xe: float in [xm - 1.4, xm, xm + 1.4]:
		biscuit_escena.append([o + t * xe + n * (d1 + 1.3) + Vector3.UP * 0.6 + origen, n])


static func velasco(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var crema := Color(0.96, 0.9, 0.74)
	var crema_alta := Color(0.95, 0.92, 0.8)
	var gris := Color(0.72, 0.72, 0.7)
	var verde := Color(0.34, 0.69, 0.52)
	var blanco := Color(0.96, 0.96, 0.94)
	var letrero := Color(0.36, 0.27, 0.22)
	var hb := 5.5
	var nv := 5
	var pil := 0.95
	var pi := 1.5
	var w := (l - pil - 0.5 - (nv - 1) * pi) / nv
	var huecos: Array = []
	var x := pil + 0.25
	for k in nv:
		huecos.append([x, x + w, 0.08, 4.55, false])
		x += w + pi
	_muro(c, o, t, n, 0.0, l, 0.0, hb, huecos, crema)
	var desde_v := c.v.size()
	_cafe_velasco(c, o, t, n, huecos[1][0] - 0.3, l - 0.3)
	c.sin_desgaste(desde_v)
	# almohadillado: juntas horizontales sobre los pilares
	var yj := 1.75
	while yj < 4.4:
		for k in nv + 1:
			var x0: float = pil if k == 0 else huecos[k - 1][1] + 0.22
			var x1: float = huecos[k][0] - 0.22 if k < nv else l
			_pared(c, o, t, n, x0, x1, yj, yj + 0.035, 0.006, crema * 0.78)
		yj += 0.42
	# zócalo gris solo en los pilares: las puertas llegan al suelo
	var xz := 0.0
	for hz: Array in huecos:
		_caja(c, o, t, n, xz, hz[0], 0.0, 1.35, 0.0, 0.07, gris)
		xz = hz[1]
	_caja(c, o, t, n, xz, l, 0.0, 1.35, 0.0, 0.07, gris)
	var desde_m := c.v.size()   # marcos, hojas y letreros pintados de nuevo: sin desconchado
	for k in nv:
		var h: Array = huecos[k]
		# la primera puerta es el hotel; las otras cuatro dan al café, abierto y con gente
		if k == 0:
			_hueco(c, o, t, n, h, 1.6, crema, Color(0.11, 0.08, 0.07))
		else:
			_hueco(c, o, t, n, h, 0.45, crema, Color(0.11, 0.08, 0.07), Color(0, 0, 0, 0), false)
		_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.22, 0.1, verde)
		# letrero oscuro en el montante, con borde verde
		_caja(c, o, t, n, h[0], h[1], h[3] - 0.95, h[3], -0.05, 0.02, verde)
		_caja(c, o, t, n, h[0] + 0.15, h[1] - 0.15, h[3] - 0.82, h[3] - 0.13, 0.0, 0.04, letrero)
		var rotulo := "HOTEL" if k == 0 else ("CAFÉ" if k == 2 else "")
		if rotulo != "":
			_texto(c, o, t, n, rotulo, (h[0] + h[1]) * 0.5, h[3] - 0.66, 0.38, 0.045, Color(0.56, 0.48, 0.38))
		_caja(c, o, t, n, h[0], h[1], h[3] - 1.05, h[3] - 0.95, -0.05, 0.03, verde * 0.9)
		# hojas verdes de cristal abiertas a los lados
		# hojas verdes de cristal abiertas hacia fuera, contra las jambas
		for lado: float in [-1.0, 1.0]:
			var xj: float = h[0] if lado < 0.0 else h[1]
			var b0 := o + t * xj
			var hacia := n * 0.62 - t * lado * 0.12
			var y0h: float = h[2]
			var y1h: float = h[3] - 1.05
			MtzFachadas._cara(c, b0 + Vector3.UP * y0h, b0 + Vector3.UP * y1h, b0 + hacia + Vector3.UP * y1h,
					b0 + hacia + Vector3.UP * y0h, t * lado, verde)
			MtzFachadas._cara(c, b0 + hacia * 0.15 + Vector3.UP * (y0h + 0.5), b0 + hacia * 0.15 + Vector3.UP * (y1h - 0.15),
					b0 + hacia * 0.85 + Vector3.UP * (y1h - 0.15), b0 + hacia * 0.85 + Vector3.UP * (y0h + 0.5), t * lado * 1.0, Color(0.36, 0.5, 0.48))
		if k == 0 or k == 3:
			_reja(c, o, t, n, h[0] + 0.05, h[1] - 0.05, h[2], 0.9, 0.12, HIERRO, 0.12)
	c.sin_desgaste(desde_m)
	# faroles en los pilares y molduras blancas encima de cada pilar
	for k in nv + 1:
		var x0: float = pil if k == 0 else huecos[k - 1][1] + 0.22
		var x1: float = huecos[k][0] - 0.22 if k < nv else l
		var xc := (x0 + x1) * 0.5
		if k > 0:
			_farol(c, o, t, n, xc, 2.9)
		_caja(c, o, t, n, x0 - 0.05, x1 + 0.05, h_top(huecos) + 0.1, h_top(huecos) + 0.55, 0.0, 0.2, blanco)
	# pilastra blanca acanalada de la esquina
	_caja(c, o, t, n, 0.0, pil, 0.0, hb + 0.1, 0.0, 0.2, blanco)
	for k in 5:
		var xf := 0.15 + k * 0.17
		_pared(c, o, t, n, xf, xf + 0.05, 1.4, hb - 0.4, 0.205, blanco * 0.78)
	_caja(c, o, t, n, -0.08, pil + 0.08, hb - 0.45, hb - 0.1, 0.0, 0.28, blanco)
	_cornisa(c, o, t, n, 0.0, l, hb - 0.1, 0.55, blanco)
	# dos plantas altas con balaustrada corrida y persianas verdes
	var y1 := hb + 0.4
	var ytop := 12.4
	var altas: Array = []
	var nva := nv
	for piso in 2:
		var yb := y1 + piso * 3.4
		for k in nva:
			var h: Array = huecos[k]
			var xc: float = (h[0] + h[1]) * 0.5
			altas.append([xc - 0.65, xc + 0.65, yb + 0.15, yb + 2.65, false])
	_muro(c, o, t, n, 0.0, l, y1, ytop, altas, crema_alta)
	for a: Array in altas:
		_hueco(c, o, t, n, a, 0.25, crema_alta, OSCURO)
		_persiana(c, o, t, n, a[0] + 0.02, a[1] - 0.02, a[2], a[3] - 0.02, -0.23, verde)
		_marco(c, o, t, n, a[0], a[1], a[2], a[3], 0.18, 0.09, blanco)
		_caja(c, o, t, n, a[0] - 0.3, a[1] + 0.3, a[3] + 0.25, a[3] + 0.42, 0.0, 0.22, blanco)
	_caja(c, o, t, n, 0.0, l, y1 - 0.05, y1 + 0.12, 0.0, 0.85, blanco * 0.95)
	_balaustrada(c, o, t, n, 0.2, l - 0.2, y1 + 0.12, 0.95, 0.6, 0.82, blanco)
	_cornisa(c, o, t, n, 0.0, l, y1 + 3.3, 0.3, blanco)
	_cornisa(c, o, t, n, 0.0, l, ytop - 0.5, 0.5, blanco)
	_balaustrada(c, o, t, n, 0.0, l, ytop, 0.95, 0.0, 0.25, blanco)
	for k in 5:
		var xp := clampf(l * k / 4.0, 0.25, l - 0.25)
		_caja(c, o, t, n, xp - 0.25, xp + 0.25, ytop, ytop + 1.1, -0.02, 0.28, blanco)


static func h_top(huecos: Array) -> float:
	return float(huecos[0][3])


## Hotel Louvre: ocre con pilastras blancas pareadas, vitrales en los montantes, rejas blancas
## abajo, balcón corrido de hierro y persianas blancas arriba.
static func louvre(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var ocre := Color(0.9, 0.7, 0.3)
	var blanco := Color(0.96, 0.95, 0.92)
	var nb := maxi(3, int(round(l / 4.4)))
	var bw := l / nb
	var hb := 5.1
	var ha := 9.9
	var bajo: Array = []
	var alto: Array = []
	for k in nb:
		var xc := (k + 0.5) * bw
		bajo.append([xc - 0.8, xc + 0.8, 0.45, 4.3, false])
		alto.append([xc - 0.7, xc + 0.7, hb + 0.6, hb + 3.6, false])
	_muro(c, o, t, n, 0.0, l, 0.0, hb, bajo, ocre)
	_muro(c, o, t, n, 0.0, l, hb, ha, alto, ocre)
	_caja(c, o, t, n, 0.0, l, 0.0, 0.45, 0.0, 0.08, blanco)
	for k in nb:
		for pair in [[bajo[k], true], [alto[k], false]]:
			var h: Array = pair[0]
			var abajo: bool = pair[1]
			_hueco(c, o, t, n, h, 0.28, ocre, OSCURO)
			var yv: float = h[3] - 0.75
			_vitral(c, o, t, n, h[0] + 0.05, h[1] - 0.05, yv, h[3] - 0.05, -0.26)
			if abajo:
				_pared(c, o, t, n, h[0], h[1], h[2], yv - 0.08, -0.27, Color(0.16, 0.18, 0.2))
				_reja(c, o, t, n, h[0] + 0.05, h[1] - 0.05, h[2], 1.5, -0.05, blanco, 0.11)
			else:
				_persiana(c, o, t, n, h[0] + 0.02, h[1] - 0.02, h[2], yv - 0.08, -0.26, blanco * 0.97)
			_caja(c, o, t, n, h[0], h[1], yv - 0.1, yv, -0.28, 0.02, blanco)
			_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.2, 0.1, blanco)
			_caja(c, o, t, n, h[0] - 0.32, h[1] + 0.32, h[3] + 0.28, h[3] + 0.45, 0.0, 0.24, blanco)
	for k in nb + 1:
		var x := clampf(k * bw, 0.55, l - 0.55)
		for s: float in [-0.3, 0.3]:
			_caja(c, o, t, n, x + s - 0.16, x + s + 0.16, 0.0, ha, 0.0, 0.12, blanco)
	_cornisa(c, o, t, n, 0.0, l, hb - 0.2, 0.45, blanco)
	_caja(c, o, t, n, 0.0, l, hb + 0.3, hb + 0.45, 0.0, 0.95, blanco * 0.95)
	_reja(c, o, t, n, 0.2, l - 0.2, hb + 0.45, 1.0, 0.92, HIERRO, 0.12)
	_cornisa(c, o, t, n, 0.0, l, ha, 0.5, blanco)
	_pared(c, o, t, n, 0.0, l, ha + 0.5, ha + 1.25, 0.0, ocre)
	_caja(c, o, t, n, 0.0, l, ha + 1.25, ha + 1.4, -0.02, 0.12, blanco)


## Botica francesa Triolet (Museo Farmacéutico), foto de Radio 26, marzo de 2025: planta baja de
## piedra vista con cuatro arcos (montantes de abanico y puertas color marfil con rejilla de
## agujeros; la de la izquierda abierta tras una cancela de hierro), entablamento de piedra,
## planta alta crema con pilastras blancas, ventanas con montante calado y persianas de madera,
## balcón corrido de hierro y pretil con balaustrada blanca.
static func botica(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var piedra := Color(0.88, 0.8, 0.67)
	var crema := Color(0.97, 0.87, 0.62)
	var blanco := Color(0.97, 0.96, 0.92)
	var marfil := Color(0.93, 0.88, 0.58)
	var madera := Color(0.8, 0.63, 0.36)
	var nb := maxi(3, int(round(l / 4.0)))
	var bw := l / nb
	var hb := 5.2
	var ent := 0.9
	var ha := hb + ent + 4.4
	var bajo: Array = []
	var alto: Array = []
	for k in nb:
		var xc := (k + 0.5) * bw
		bajo.append([xc - 0.85, xc + 0.85, 0.35, 4.45, true])
		alto.append([xc - 0.62, xc + 0.62, hb + ent + 0.15, hb + ent + 3.25, false])
	_muro(c, o, t, n, 0.0, l, 0.0, hb, bajo, piedra)
	# juntas de sillería
	var y := 0.55
	var fila := 0
	while y < hb - 0.1:
		_pared(c, o, t, n, 0.0, l, y, y + 0.025, 0.004, piedra * 0.84)
		# sillares con manchas de piedra vieja, más oscuros o más claros
		var x := fmod(fila * 0.47, 0.9)
		while x < l - 0.9:
			var v := 0.94 + 0.13 * sin(x * 7.3 + fila * 2.1)
			var libre := true
			for h: Array in bajo:
				if x + 0.88 > h[0] - 0.2 and x < h[1] + 0.2 and y - 0.52 < h[3] + 0.2:
					libre = false
			if libre:
				_pared(c, o, t, n, x, x + 0.88, y - 0.52, y - 0.03, 0.002, piedra * v)
			x += 0.9
		fila += 1
		y += 0.55
	_caja(c, o, t, n, 0.0, l, 0.0, 0.35, 0.0, 0.1, piedra * 0.9)
	for k in nb + 1:
		var xp := clampf(k * bw, 0.35, l - 0.35)
		_caja(c, o, t, n, xp - 0.35, xp + 0.35, 0.0, hb, 0.0, 0.1, piedra * 1.03)
	for k in nb:
		var h: Array = bajo[k]
		_hueco(c, o, t, n, h, 0.32, piedra, OSCURO, Color(0.2, 0.22, 0.24))
		var r: float = (h[1] - h[0]) * 0.5
		var ys: float = h[3] - r
		_archivolta(c, o, t, n, (h[0] + h[1]) * 0.5, ys, r, r + 0.18, 0.06, piedra * 1.06)
		if k == 0:
			# puerta abierta con cancela de hierro
			_reja(c, o, t, n, h[0] + 0.05, h[1] - 0.05, h[2], ys - h[2], -0.06, HIERRO, 0.16)
		else:
			_pared(c, o, t, n, h[0] + 0.04, h[1] - 0.04, h[2], ys - 0.05, -0.27, marfil)
			var xc: float = (h[0] + h[1]) * 0.5
			_pared(c, o, t, n, xc - 0.025, xc + 0.025, h[2], ys - 0.05, -0.26, marfil * 0.7)
			var yy: float = h[2] + 0.3
			while yy < ys - 0.2:
				for xx: float in [h[0] + 0.24, h[0] + 0.5, h[0] + 0.76, h[1] - 0.76, h[1] - 0.5, h[1] - 0.24]:
					MtzFachadas._disco(c, o + n * (-0.255), t, n, xx, yy, 0.105, Color(0.16, 0.14, 0.1), 10)
				yy += 0.27
	# entablamento de piedra
	_caja(c, o, t, n, 0.0, l, hb, hb + ent, 0.0, 0.2, piedra * 1.04)
	_cornisa(c, o, t, n, 0.0, l, hb + ent - 0.35, 0.5, piedra)
	# planta alta
	_muro(c, o, t, n, 0.0, l, hb + ent, ha, alto, crema)
	for k in nb:
		var h: Array = alto[k]
		var yv: float = h[3] - 1.0
		_hueco(c, o, t, n, h, 0.26, crema, OSCURO)
		_celosia(c, o, t, n, h[0] + 0.04, h[1] - 0.04, yv, h[3] - yv - 0.04, -0.2, blanco)
		_persiana(c, o, t, n, h[0] + 0.03, h[1] - 0.03, h[2], yv, -0.24, madera)
		_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.18, 0.1, blanco)
		_caja(c, o, t, n, h[0] - 0.35, h[1] + 0.35, h[3] + 0.3, h[3] + 0.48, 0.0, 0.26, blanco)
		_caja(c, o, t, n, h[0] - 0.2, h[1] + 0.2, h[3] + 0.48, h[3] + 0.7, 0.0, 0.18, blanco * 0.97)
	for k in nb + 1:
		var xp := clampf(k * bw, 0.28, l - 0.28)
		_caja(c, o, t, n, xp - 0.28, xp + 0.28, hb + ent, ha, 0.0, 0.14, blanco)
	# balcón corrido
	_caja(c, o, t, n, 0.0, l, hb + ent - 0.05, hb + ent + 0.12, 0.0, 1.0, piedra * 0.95)
	_reja(c, o, t, n, 0.15, l - 0.15, hb + ent + 0.12, 1.05, 0.97, HIERRO, 0.12)
	# cornisa y pretil con balaustrada
	_cornisa(c, o, t, n, 0.0, l, ha, 0.55, blanco)
	_balaustrada(c, o, t, n, 0.0, l, ha + 0.5, 1.0, 0.0, 0.24, blanco)
	for k in nb + 1:
		var xp := clampf(k * bw, 0.25, l - 0.25)
		_caja(c, o, t, n, xp - 0.25, xp + 0.25, ha + 0.5, ha + 1.6, -0.02, 0.28, blanco)
	_farol(c, o, t, n, 0.25, 3.4)


## Dirección Provincial de Salud Pública, lado de Santa Teresa. Solo hay una foto actual y es de
## lejos (Radio 26, septiembre de 2024): dos plantas altas azul claro, pilastras y marcos blancos,
## vanos altos rectangulares, faja azul y pretil liso arriba. El detalle fino no se ve en la foto.
static func salud(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var azul := Color(0.55, 0.76, 0.92)
	var azul_osc := Color(0.24, 0.5, 0.78)
	var blanco := Color(0.96, 0.96, 0.94)
	var nb := maxi(3, int(round(l / 3.4)))
	var bw := l / nb
	var hb := 4.9
	var ha := 9.4
	var bajo: Array = []
	var alto: Array = []
	for k in nb:
		var xc := (k + 0.5) * bw
		bajo.append([xc - 0.65, xc + 0.65, 0.3, 3.9, false])
		alto.append([xc - 0.6, xc + 0.6, hb + 0.55, hb + 3.5, false])
	_muro(c, o, t, n, 0.0, l, 0.0, hb, bajo, azul)
	_muro(c, o, t, n, 0.0, l, hb, ha, alto, blanco * 0.97)
	_caja(c, o, t, n, 0.0, l, 0.0, 0.3, 0.0, 0.08, azul_osc)
	for k in nb:
		for pair in [[bajo[k], azul], [alto[k], blanco]]:
			var h: Array = pair[0]
			var muro: Color = pair[1]
			_hueco(c, o, t, n, h, 0.25, muro, OSCURO)
			_persiana(c, o, t, n, h[0] + 0.03, h[1] - 0.03, h[2], h[3] - 0.05, -0.24, Color(0.62, 0.8, 0.9))
			_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.16, 0.08, blanco)
		_reja(c, o, t, n, alto[k][0] - 0.1, alto[k][1] + 0.1, hb + 0.55, 0.9, 0.35, HIERRO, 0.12)
		_caja(c, o, t, n, alto[k][0] - 0.2, alto[k][1] + 0.2, hb + 0.45, hb + 0.55, 0.0, 0.4, blanco)
	for k in nb + 1:
		var xp := clampf(k * bw, 0.25, l - 0.25)
		_caja(c, o, t, n, xp - 0.25, xp + 0.25, 0.0, ha, 0.0, 0.12, blanco)
	_cornisa(c, o, t, n, 0.0, l, hb - 0.15, 0.35, blanco)
	_caja(c, o, t, n, 0.0, l, ha - 0.9, ha - 0.2, 0.0, 0.1, azul_osc)
	_cornisa(c, o, t, n, 0.0, l, ha - 0.2, 0.4, blanco)
	_pared(c, o, t, n, 0.0, l, ha + 0.3, ha + 1.1, 0.0, azul)
	_caja(c, o, t, n, 0.0, l, ha + 1.1, ha + 1.22, -0.02, 0.1, blanco)


## San Severino, esquina de Santa Teresa frente al parque (misma foto lejana de 2024): una planta
## naranja con pretil de balaustrada, tres ventanas en arco con montante blanco en el centro y
## una puerta alta a la derecha.
static func san_severino(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var naranja := Color(0.93, 0.6, 0.25)
	var crema := Color(0.95, 0.88, 0.72)
	var blanco := Color(0.97, 0.96, 0.92)
	var hb := 5.4
	var huecos: Array = []
	var xm := l * 0.5
	for k in 3:
		var xc := xm + (k - 1.4) * 2.0
		huecos.append([xc - 0.7, xc + 0.7, 0.5, 4.3, true])
	huecos.append([l - 2.0, l - 0.8, 0.0, 4.0, false])
	_muro(c, o, t, n, 0.0, l, 0.0, hb, huecos, naranja)
	for k in huecos.size():
		var h: Array = huecos[k]
		if h[4]:
			_hueco(c, o, t, n, h, 0.28, naranja, OSCURO, Color(0.85, 0.86, 0.82))
			var r: float = (h[1] - h[0]) * 0.5
			_archivolta(c, o, t, n, (h[0] + h[1]) * 0.5, h[3] - r, r, r + 0.16, 0.05, crema)
			_vidriera(c, o, t, n, h[0] + 0.04, h[1] - 0.04, h[2], h[3] - r - 0.05, -0.25, blanco)
		else:
			_hueco(c, o, t, n, h, 0.28, naranja, OSCURO)
			_puerta(c, o, t, n, h[0] + 0.03, h[1] - 0.03, h[2], h[3] - 0.03, -0.26, Color(0.42, 0.25, 0.14))
			_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.16, 0.08, crema)
	for x: float in [0.3, xm - 3.7, xm + 2.5, l - 2.4, l - 0.3]:
		var xp := clampf(x, 0.3, l - 0.3)
		_caja(c, o, t, n, xp - 0.3, xp + 0.3, 0.0, hb, 0.0, 0.12, crema)
	_caja(c, o, t, n, 0.0, l, 0.0, 0.5, 0.0, 0.1, naranja * 0.85)
	_cornisa(c, o, t, n, 0.0, l, hb, 0.45, crema)
	_balaustrada(c, o, t, n, 0.0, l, hb + 0.5, 0.95, 0.0, 0.25, crema)
	for x: float in [0.3, xm - 3.7, xm + 2.5, l - 2.4, l - 0.3]:
		var xp := clampf(x, 0.3, l - 0.3)
		_caja(c, o, t, n, xp - 0.28, xp + 0.28, hb + 0.5, hb + 1.55, -0.02, 0.28, crema)


## Vitral del montante: abanico de colores sobre fondo claro con plomos de tinta, como los del
## Louvre y la Sala White.
static func _vitral(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, a: float, b: float, y0: float,
		y1: float, d: float) -> void:
	_pared(c, o, t, n, a, b, y0, y1, d, Color(0.86, 0.88, 0.86))
	var xc := (a + b) * 0.5
	var r := minf((b - a) * 0.5, y1 - y0) - 0.03
	MtzFachadas._medio_disco(c, o, t, n, xc, y0, r, d, d + 0.004, Color(0.22, 0.4, 0.72), true)
	MtzFachadas._medio_disco(c, o, t, n, xc, y0, r * 0.68, d, d + 0.008, Color(0.9, 0.9, 0.82), true)
	MtzFachadas._medio_disco(c, o, t, n, xc, y0, r * 0.4, d, d + 0.012, Color(0.8, 0.22, 0.2), true)
	for i in range(1, 8):
		_rayo(c, o, t, n, xc, y0, 0.0, r, PI * i / 8.0, d + 0.016, 0.022, TINTA)


# ---------------------------------------------------------------- letras, vidrieras, celosías

## Letras de palo en una rejilla de 4 × 6 (y 8 para tildes): solo las que usan los letreros.
const LETRAS := {
	"A": [[0, 0, 2, 6], [2, 6, 4, 0], [1, 2.5, 3, 2.5]],
	"M": [[0, 0, 0, 6], [0, 6, 2, 3], [2, 3, 4, 6], [4, 6, 4, 0]],
	"R": [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 3], [4, 3, 0, 3], [1.5, 3, 4, 0]],
	"V": [[0, 6, 2, 0], [2, 0, 4, 6]],
	"C": [[4, 6, 0, 6], [0, 6, 0, 0], [0, 0, 4, 0]],
	"E": [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3], [0, 0, 4, 0]],
	"É": [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3], [0, 0, 4, 0], [1.6, 7, 2.8, 8]],
	"F": [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3]],
	"H": [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
	"I": [[2, 0, 2, 6], [1, 6, 3, 6], [1, 0, 3, 0]],
	"L": [[0, 0, 0, 6], [0, 0, 4, 0]],
	"N": [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]],
	"Ñ": [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6], [1, 7.2, 3, 7.6]],
	"O": [[0, 0, 4, 0], [4, 0, 4, 6], [4, 6, 0, 6], [0, 6, 0, 0]],
	"P": [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 3], [4, 3, 0, 3]],
	"S": [[4, 6, 0, 6], [0, 6, 0, 3], [0, 3, 4, 3], [4, 3, 4, 0], [4, 0, 0, 0]],
	"T": [[0, 6, 4, 6], [2, 0, 2, 6]],
	"B": [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 3.6, 4.6], [3.6, 4.6, 3, 3], [0, 3, 3.2, 3], [3.2, 3, 4, 1.5], [4, 1.5, 3.2, 0], [3.2, 0, 0, 0]],
	"U": [[0, 6, 0, 0], [0, 0, 4, 0], [4, 0, 4, 6]],
	"K": [[0, 0, 0, 6], [0, 3, 4, 6], [1.2, 3.8, 4, 0]],
}


## Escribe un texto centrado en xc con letras de altura alto, a la profundidad d.
static func _texto(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, texto: String, xc: float, y0: float,
		alto: float, d: float, col: Color) -> void:
	var u := alto / 6.0
	var ancho := 4.0 * u
	var paso := ancho + 1.6 * u
	var total := texto.length() * paso - 1.6 * u
	var x := xc - total * 0.5
	for ch in texto:
		if LETRAS.has(ch):
			for sg: Array in LETRAS[ch]:
				_trazo(c, o, t, n, Vector2(x + sg[0] * u, y0 + sg[1] * u), Vector2(x + sg[2] * u, y0 + sg[3] * u), u * 0.9, d, col)
		x += paso


static func _trazo(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, a: Vector2, b: Vector2, g: float,
		d: float, col: Color) -> void:
	var dir := (b - a).normalized()
	var p := Vector2(-dir.y, dir.x) * g * 0.5
	a -= dir * g * 0.5
	b += dir * g * 0.5
	var base := o + n * d
	MtzFachadas._cara(c, base + t * (a.x - p.x) + Vector3.UP * (a.y - p.y), base + t * (a.x + p.x) + Vector3.UP * (a.y + p.y),
			base + t * (b.x + p.x) + Vector3.UP * (b.y + p.y), base + t * (b.x - p.x) + Vector3.UP * (b.y - p.y), n, col)


## Puerta-ventana de cuadros: cristal oscuro con montantes blancos y, abajo, tablero de lamas.
static func _vidriera(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, a: float, b: float, y0: float,
		y1: float, d: float, marco: Color) -> void:
	var yc := y0 + (y1 - y0) * 0.4
	_persiana(c, o, t, n, a, b, y0, yc, d, marco)
	_pared(c, o, t, n, a, b, yc, y1, d, Color(0.2, 0.26, 0.3))
	var xc := (a + b) * 0.5
	for x: float in [a, a + (xc - a) * 0.5, xc, xc + (b - xc) * 0.5, b]:
		_pared(c, o, t, n, x - 0.035, x + 0.035, yc, y1, d + 0.008, marco)
	var y := yc
	while y <= y1 + 0.001:
		_pared(c, o, t, n, a, b, y - 0.03, y + 0.03, d + 0.01, marco)
		y += 0.36


## Celosía de cuadrícula entre dos pilares, con pasamanos y zócalo.
static func _celosia(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float, y0: float,
		alto: float, d: float, col: Color) -> void:
	_pared(c, o, t, n, x0, x1, y0, y0 + alto, d - 0.06, col * 0.62)
	_caja(c, o, t, n, x0, x1, y0, y0 + 0.14, d - 0.1, d + 0.05, col)
	_caja(c, o, t, n, x0 - 0.03, x1 + 0.03, y0 + alto - 0.14, y0 + alto, d - 0.1, d + 0.07, col * 1.03)
	_caja(c, o, t, n, x0, x1, y0 + alto - 0.15, y0 + alto - 0.13, d - 0.1, d + 0.075, TINTA)
	var paso := 0.17
	var x := x0 + paso * 0.5
	while x < x1:
		_pared(c, o, t, n, x - 0.03, x + 0.03, y0 + 0.14, y0 + alto - 0.14, d, col)
		x += paso
	var y := y0 + 0.14 + paso
	while y < y0 + alto - 0.14:
		_pared(c, o, t, n, x0, x1, y - 0.03, y + 0.03, d + 0.004, col)
		y += paso

# ---------------------------------------------------------------- esquina de Milanés y Santa Teresa
# Todo lo de aquí sale del video «Cuba en 360 · Parque de la Libertad» que Emmanuel mandó el
# 27 dic. 2026 (segundos 7,3 a 11), solo como referencia de modelado. La verja blanca del Martí sale
# en el mismo video. El árbol tapa parte del edificio blanco de ventanas rojas y el sol da de frente.

const PCC_CREMA := Color(0.94, 0.87, 0.8)
const PCC_AMARILLO := Color(0.93, 0.73, 0.3)
const PCC_ROJO := Color(0.82, 0.36, 0.22)
const PCC_MARMOL := Color(0.8, 0.79, 0.76)
const PCC_VIDRIO := Color(0.17, 0.2, 0.23)

## Muro con varias filas de huecos: cada franja [y0, y1] lleva solo los huecos que caen dentro,
## porque _muro solo sabe de una fila.
static func _muro_filas(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, x0: float, x1: float,
		cortes: Array, huecos: Array, col: Color) -> void:
	for i in cortes.size() - 1:
		var y0: float = cortes[i]
		var y1: float = cortes[i + 1]
		var fila: Array = []
		for h: Array in huecos:
			if h[2] >= y0 - 0.001 and h[3] <= y1 + 0.001:
				fila.append(h)
		_muro(c, o, t, n, x0, x1, y0, y1, fila, col)


## Chaflán de la esquina de la sede (el tramo estrecho entre Santa Teresa y Milanés, como en la
## foto de 2011): crema, pilastras rojas a los dos lados, una ventana por piso y encima de los
## soportales el cartel grande con una figura oscura.
static func pcc_esquina(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var hb := 4.2
	var top := hb + 0.85 + 3.2 * 3.0
	_pcc_bajo(c, o, t, n, l, hb)
	var huecos: Array = []
	var xm := l * 0.5
	for piso: int in [1, 2]:
		var y0 := hb + 0.85 + piso * 3.2 + 0.9
		huecos.append([xm - 0.85, xm + 0.85, y0, y0 + 1.5, false])
	_muro_filas(c, o, t, n, 0.0, l, [hb + 0.85, hb + 4.05, hb + 7.25, top], huecos, PCC_CREMA)
	for h: Array in huecos:
		_pcc_ventana(c, o, t, n, h[0], h[1], h[2], h[3], PCC_CREMA)
	_pcc_franjas(c, o, t, n, l, hb, top)
	for xp: float in [0.09, l - 0.09]:
		_caja(c, o, t, n, xp - 0.09, xp + 0.09, hb, top, 0.0, 0.2, PCC_ROJO)
	var a := 0.7
	var b := l - 0.7
	var yc := hb + 0.95
	_caja(c, o, t, n, a, b, yc, yc + 3.0, 0.22, 0.27, Color(0.96, 0.95, 0.93))
	var fig := Color(0.2, 0.19, 0.19)
	MtzFachadas._disco(c, o + n * 0.28, t, n, xm, yc + 2.45, 0.24, fig, 12)
	_pared(c, o, t, n, xm - 0.42, xm + 0.42, yc + 1.3, yc + 2.18, 0.28, fig)
	_pared(c, o, t, n, xm - 0.32, xm + 0.32, yc + 0.25, yc + 1.32, 0.28, fig)
	_pared(c, o, t, n, xm + 0.42, xm + 0.85, yc + 1.95, yc + 2.12, 0.28, fig)
	# caseta de la escalera en la azotea
	_caja(c, o, t, n, -1.0, l + 1.0, top, top + 2.3, -5.5, -1.5, Color(0.93, 0.92, 0.88))
	_caja(c, o, t, n, -1.2, l + 1.2, top + 2.3, top + 2.55, -5.7, -1.3, Color(0.97, 0.96, 0.93))


## Planta baja de la sede: pilares de mármol claro y fondo hundido con puertas de cristal.
static func _pcc_bajo(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, hb: float) -> void:
	var nb := maxi(2, int(round(l / 3.6)))
	var bw := l / nb
	_pared(c, o, t, n, 0.0, l, 0.0, hb, -1.4, Color(0.3, 0.29, 0.28))
	MtzFachadas._plano(c, o, t, n, 0.0, l, -1.4, 0.0, hb, Vector3.DOWN, Color(0.55, 0.53, 0.5))
	MtzFachadas._plano(c, o, t, n, 0.0, l, -1.4, 0.0, 0.02, Vector3.UP, Color(0.62, 0.6, 0.57))
	for k in nb:
		var a := k * bw + 0.55
		var b := (k + 1) * bw - 0.55
		# puerta de cristal con marco de aluminio
		_pared(c, o, t, n, a + 0.2, b - 0.2, 0.0, 2.7, -1.38, PCC_VIDRIO)
		_marco(c, o, t, n, a + 0.2, b - 0.2, 0.0, 2.7, 0.07, -1.37 + 0.03, Color(0.72, 0.72, 0.7))
		_pared(c, o, t, n, (a + b) * 0.5 - 0.03, (a + b) * 0.5 + 0.03, 0.0, 2.7, -1.33, Color(0.72, 0.72, 0.7))
	for k in nb + 1:
		var xp := clampf(k * bw, 0.3, l - 0.3)
		_caja(c, o, t, n, xp - 0.3, xp + 0.3, 0.0, hb, -0.1, 0.15, PCC_MARMOL)
		_pared(c, o, t, n, xp - 0.3, xp + 0.3, 1.2, 1.23, 0.155, PCC_MARMOL * 0.85)
		_pared(c, o, t, n, xp - 0.3, xp + 0.3, 2.5, 2.53, 0.155, PCC_MARMOL * 0.85)


## Ventana de los años cincuenta: hueco con cristal oscuro, montante y marco blanco.
static func _pcc_ventana(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, a: float, b: float, y0: float,
		y1: float, muro: Color) -> void:
	_hueco(c, o, t, n, [a, b, y0, y1, false], 0.18, muro, PCC_VIDRIO)
	var blanco := Color(0.96, 0.95, 0.92)
	_pared(c, o, t, n, (a + b) * 0.5 - 0.03, (a + b) * 0.5 + 0.03, y0, y1, -0.16, blanco)
	_pared(c, o, t, n, a, b, y1 - 0.45, y1 - 0.4, -0.16, blanco)
	_marco(c, o, t, n, a, b, y0, y1, 0.09, 0.06, blanco)
	_caja(c, o, t, n, a - 0.12, b + 0.12, y0 - 0.1, y0, 0.0, 0.16, blanco)


## Remate común de la sede: losa blanca volada arriba y franjas rojas en los forjados.
static func _pcc_franjas(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float, hb: float, top: float) -> void:
	# losa entre soportales y primer piso: crema con dos filetes naranja rojizo
	_caja(c, o, t, n, 0.0, l, hb, hb + 0.85, 0.0, 0.16, PCC_CREMA * 0.97)
	_caja(c, o, t, n, 0.0, l, hb, hb + 0.14, 0.0, 0.2, PCC_ROJO)
	_caja(c, o, t, n, 0.0, l, hb + 0.71, hb + 0.85, 0.0, 0.2, PCC_ROJO)
	_caja(c, o, t, n, 0.0, l, hb + 3.33, hb + 3.47, 0.0, 0.14, PCC_ROJO)
	_caja(c, o, t, n, -0.1, l + 0.1, top, top + 0.38, 0.0, 0.55, Color(0.97, 0.96, 0.93))
	_caja(c, o, t, n, -0.1, l + 0.1, top - 0.03, top, 0.0, 0.5, TINTA)


## Sede del Partido, cara de Santa Teresa: crema claro, cuatro niveles, baranda corrida en el
## segundo piso y pilastra roja donde empieza el chaflán (en la foto de 2011 era verde menta).
static func pcc_santa_teresa(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var hb := 4.2
	var top := hb + 0.85 + 3.2 * 3.0
	_pcc_bajo(c, o, t, n, l, hb)
	var huecos: Array = []
	var nv := maxi(2, int(round(l / 4.4)))
	for piso in 3:
		var y0 := hb + 0.85 + piso * 3.2 + 0.9
		for k in nv:
			var xc := (k + 0.5) * l / nv
			huecos.append([xc - 0.85, xc + 0.85, y0, y0 + 1.5, false])
	_muro_filas(c, o, t, n, 0.0, l, [hb + 0.85, hb + 4.05, hb + 7.25, top], huecos, PCC_CREMA)
	for h: Array in huecos:
		_pcc_ventana(c, o, t, n, h[0], h[1], h[2], h[3], PCC_CREMA)
	_pcc_franjas(c, o, t, n, l, hb, top)
	_caja(c, o, t, n, 0.2, l - 0.6, hb + 3.55, hb + 3.65, 0.0, 0.7, Color(0.9, 0.88, 0.84))
	_reja(c, o, t, n, 0.3, l - 0.7, hb + 3.65, 0.95, 0.66, HIERRO, 0.14)
	_caja(c, o, t, n, l - 0.18, l, hb, top, 0.0, 0.2, PCC_ROJO)
	# cartelito blanco con raya roja sobre el soportal, cerca de la esquina
	_caja(c, o, t, n, l - 5.0, l - 1.6, hb + 0.1, hb + 0.75, 0.2, 0.26, Color(0.95, 0.94, 0.92))
	_pared(c, o, t, n, l - 4.8, l - 1.8, hb + 0.33, hb + 0.52, 0.265, PCC_ROJO)


## Sede del Partido, cara de Milanés: amarilla, ventanas más estrechas y tupidas, y encima de los
## soportales el letrero rojo «MATANCEROS EN VICTORIA» sobre la franja roja.
static func pcc_milanes(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var hb := 4.2
	var top := hb + 0.85 + 3.2 * 3.0
	_pcc_bajo(c, o, t, n, l, hb)
	var huecos: Array = []
	var nv := maxi(3, int(round((l - 0.6) / 2.8)))
	for piso in 3:
		var y0 := hb + 0.85 + piso * 3.2 + 0.9
		for k in nv:
			var xc := 0.6 + (k + 0.5) * (l - 0.6) / nv
			huecos.append([xc - 0.55, xc + 0.55, y0, y0 + 1.5, false])
	var pisos := [hb + 0.85, hb + 4.05, hb + 7.25, top]
	_muro_filas(c, o, t, n, 0.0, l, pisos, huecos, PCC_AMARILLO)
	for h: Array in huecos:
		_pcc_ventana(c, o, t, n, h[0], h[1], h[2], h[3], PCC_AMARILLO)
	_pcc_franjas(c, o, t, n, l, hb, top)
	_caja(c, o, t, n, 0.0, 0.18, hb, top, 0.0, 0.2, PCC_ROJO)
	# letrero: tablero blanco con letras rojas
	_caja(c, o, t, n, 1.0, l - 0.6, hb + 0.12, hb + 0.73, 0.2, 0.25, Color(0.97, 0.96, 0.94))
	_texto(c, o, t, n, "MATANCEROS EN VICTORIA", (1.0 + l - 0.6) * 0.5, hb + 0.24, 0.38, 0.255, PCC_ROJO)


## Casa amarilla de dos plantas en la esquina de Milanés y Santa Teresa, al lado de la Botica, con
## las señales de tráfico en su esquina. Alero de tejas, puertas altas con balconcito arriba y
## ventanas con reja abajo (en 2011 tenía las puertas azules y el cartel de Inmobiliaria del Turismo).
static func casa_amarilla(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var amarillo := Color(0.91, 0.73, 0.27)
	var blanco := Color(0.97, 0.95, 0.88)
	var puerta := Color(0.36, 0.47, 0.6)
	var teja := Color(0.66, 0.33, 0.22)
	var hb := 4.3
	var ha := 8.1
	var nb := maxi(2, int(round(l / 3.7)))
	var bw := l / nb
	var bajo: Array = []
	var alto: Array = []
	for k in nb:
		var xc := (k + 0.5) * bw
		bajo.append([xc - 0.65, xc + 0.65, 0.3, 3.4, false])
		alto.append([xc - 0.6, xc + 0.6, hb + 0.3, hb + 2.9, false])
	_muro_filas(c, o, t, n, 0.0, l, [0.0, hb, ha], bajo + alto, amarillo)
	_caja(c, o, t, n, 0.0, l, 0.0, 0.3, 0.0, 0.08, amarillo * 0.78)
	for k in nb:
		var h: Array = bajo[k]
		_hueco(c, o, t, n, h, 0.25, amarillo, OSCURO)
		if k == nb - 1:
			_puerta(c, o, t, n, h[0] + 0.03, h[1] - 0.03, h[2], h[3], -0.22, Color(0.42, 0.3, 0.2))
		else:
			_reja(c, o, t, n, h[0] + 0.04, h[1] - 0.04, h[2] + 0.1, h[3] - h[2] - 0.15, -0.05, HIERRO, 0.11)
		_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.1, 0.05, blanco)
		var a: Array = alto[k]
		_hueco(c, o, t, n, a, 0.25, amarillo, OSCURO)
		_puerta(c, o, t, n, a[0] + 0.03, a[1] - 0.03, a[2], a[3], -0.22, puerta)
		_marco(c, o, t, n, a[0], a[1], a[2], a[3], 0.1, 0.05, blanco)
		# balconcito de hierro sobre losa
		_caja(c, o, t, n, a[0] - 0.3, a[1] + 0.3, a[2] - 0.12, a[2], 0.0, 0.55, amarillo * 0.85)
		_reja(c, o, t, n, a[0] - 0.25, a[1] + 0.25, a[2], 0.95, 0.52, HIERRO, 0.12)
	# faja entre plantas, cornisa fina y alero de tejas
	_caja(c, o, t, n, 0.0, l, hb - 0.05, hb + 0.1, 0.0, 0.12, amarillo * 1.05)
	_caja(c, o, t, n, 0.0, l, ha - 0.25, ha, 0.0, 0.2, blanco)
	_caja(c, o, t, n, -0.1, l + 0.1, ha, ha + 0.1, 0.0, 0.6, teja * 0.8)
	var y := ha + 0.1
	var d := 0.6
	while d > -0.6:
		_caja(c, o, t, n, -0.1, l + 0.1, y, y + 0.12, d - 0.32, d, teja * (0.9 + 0.1 * sin(d * 9.0)))
		y += 0.11
		d -= 0.3
	# farol de pared y poste de señales en la esquina de Santa Teresa
	_farol(c, o, t, n, l - 0.45, 3.65)
	_caja(c, o, t, n, l - 0.3, l - 0.22, 0.0, 3.1, 0.9, 0.98, Color(0.55, 0.56, 0.58))
	for k in 3:
		var ys := 1.7 + k * 0.42
		_caja(c, o, t, n, l - 0.62, l + 0.1, ys, ys + 0.34, 0.99, 1.02, Color(0.2, 0.36, 0.7) if k != 1 else Color(0.95, 0.95, 0.95))
		_pared(c, o, t, n, l - 0.55, l + 0.03, ys + 0.13, ys + 0.2, 1.025, Color(0.95, 0.95, 0.95) if k != 1 else Color(0.2, 0.36, 0.7))


## Edificio blanco de tres plantas en la esquina de Santa Teresa con Milanés, cara al parque:
## zócalo rojo, puertas altas oscuras abajo, ventanas con postigos rojos arriba y balcón con
## balaustrada en la última planta. El árbol del parque tapa la parte de arriba en el video.
static func esquina_noroeste(c: MtzCapa, o: Vector3, t: Vector3, n: Vector3, l: float) -> void:
	var blanco := Color(0.95, 0.94, 0.91)
	var rojo := Color(0.72, 0.16, 0.14)
	var oscuro := Color(0.2, 0.19, 0.18)
	var nb := maxi(3, int(round(l / 3.2)))
	var bw := l / nb
	var hb := 4.6
	var h1 := hb + 3.9
	var ha := h1 + 3.6
	var bajo: Array = []
	var p1: Array = []
	var p2: Array = []
	for k in nb:
		var xc := (k + 0.5) * bw
		bajo.append([xc - 0.75, xc + 0.75, 0.0, 3.6, false])
		p1.append([xc - 0.62, xc + 0.62, hb + 0.4, hb + 3.2, false])
		p2.append([xc - 0.58, xc + 0.58, h1 + 0.35, h1 + 2.9, false])
	_muro_filas(c, o, t, n, 0.0, l, [0.0, hb, h1, ha], bajo + p1 + p2, blanco)
	# zócalo rojo
	_caja(c, o, t, n, 0.0, l, 0.0, 1.45, 0.0, 0.06, rojo)
	_pared(c, o, t, n, 0.0, l, 1.45, 1.49, 0.062, TINTA)
	for k in nb:
		var h: Array = bajo[k]
		_hueco(c, o, t, n, h, 0.3, blanco, OSCURO)
		_puerta(c, o, t, n, h[0] + 0.03, h[1] - 0.03, 0.0, h[3], -0.27, oscuro)
		_marco(c, o, t, n, h[0], h[1], h[2], h[3], 0.12, 0.06, blanco * 1.02)
		for a: Array in [p1[k], p2[k]]:
			_hueco(c, o, t, n, a, 0.24, blanco, OSCURO)
			_persiana(c, o, t, n, a[0] + 0.02, a[1] - 0.02, a[2], a[3], -0.2, rojo)
			_marco(c, o, t, n, a[0], a[1], a[2], a[3], 0.12, 0.06, blanco * 1.02)
			_caja(c, o, t, n, a[0] - 0.25, a[1] + 0.25, a[3] + 0.12, a[3] + 0.3, 0.0, 0.2, blanco * 0.97)
	# molduras entre plantas
	_cornisa(c, o, t, n, 0.0, l, hb - 0.25, 0.35, blanco)
	_caja(c, o, t, n, 0.0, l, h1 - 0.1, h1 + 0.1, 0.0, 0.16, blanco * 0.97)
	# balcón corrido con balaustrada en la última planta
	_caja(c, o, t, n, 0.0, l, h1 + 0.1, h1 + 0.28, 0.0, 0.85, blanco * 0.93)
	_balaustrada(c, o, t, n, 0.1, l - 0.1, h1 + 0.28, 0.95, 0.6, 0.8, blanco)
	# cornisa y pretil
	_cornisa(c, o, t, n, 0.0, l, ha, 0.5, blanco)
	_caja(c, o, t, n, 0.0, l, ha + 0.5, ha + 1.1, -0.05, 0.2, blanco)
	_caja(c, o, t, n, 0.0, l, ha + 1.1, ha + 1.2, -0.05, 0.26, blanco * 1.02)
