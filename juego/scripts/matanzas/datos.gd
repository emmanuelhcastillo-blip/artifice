class_name MtzDatos
extends RefCounted
## Datos reales de Matanzas: OpenStreetMap (ODbL) y relieve SRTM (NASA).
## Origen (0,0) = Parque de la Libertad. +x este, +z sur, metros.
## Las teselas miden 256 m y vienen en paquetes de 4×4 teselas (recursos/mundo/t/PX_PZ.json).

const BASE := "res://recursos/mundo/"

static var listo := false
static var X0 := 0.0
static var Z0 := 0.0
static var NX := 0
static var NZ := 0
static var REJ := 20.0
static var TES := 256.0
static var PQ := 4
static var tipos_calle: Array = []
static var paquetes := {}
## Teselas de mar abierto (sin datos guardados).
static var mar := {}
static var alturas := PackedFloat32Array()
static var lugares: Array = []
static var libertad: Dictionary = {}


static func cargar() -> void:
	if listo:
		return
	var ind: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(BASE + "indice.json"))
	var r: Array = ind["relieve"]
	X0 = float(r[0])
	Z0 = float(r[1])
	NX = int(r[2])
	NZ = int(r[3])
	REJ = float(ind["rej"])
	TES = float(ind["tes"])
	PQ = int(ind["paquete"])
	tipos_calle = ind["tipos_calle"]
	for p in ind["paquetes"]:
		paquetes[p] = true
	for p in ind["mar"]:
		mar[p] = true
	alturas = FileAccess.get_file_as_bytes(BASE + "relieve.f32").to_float32_array()
	_aplanar_centro()
	var l = JSON.parse_string(FileAccess.get_file_as_string(BASE + "lugares.json"))
	if l is Array:
		lugares = l
	var s = JSON.parse_string(FileAccess.get_file_as_string(BASE + "libertad.json"))
	if s is Dictionary:
		libertad = s
	listo = true


## El Parque de la Libertad y sus cuatro manzanas son planos (Emmanuel, que vivió allí): el SRTM
## de 30 m trae una loma de 2 m en la calle Milanés que no existe. Se deja plano a la altura del
## parque y se funde con el relieve real en 50 m alrededor.
static func _aplanar_centro() -> void:
	var cota := 12.9
	var x0 := -195.0
	var x1 := 15.0
	var z0 := -75.0
	var z1 := 150.0
	var fundido := 50.0
	for j in NZ:
		var z := Z0 + j * REJ
		for i in NX:
			var x := X0 + i * REJ
			var dx := maxf(maxf(x0 - x, x - x1), 0.0)
			var dz := maxf(maxf(z0 - z, z - z1), 0.0)
			var d := sqrt(dx * dx + dz * dz)
			if d >= fundido:
				continue
			var t := smoothstep(0.0, fundido, d)
			var k := j * NX + i
			alturas[k] = lerpf(cota, alturas[k], t)


static func _h(i: int, j: int) -> float:
	i = clampi(i, 0, NX - 1)
	j = clampi(j, 0, NZ - 1)
	return alturas[j * NX + i]


## Altura del terreno con la misma partición en triángulos que usaba el juego anterior.
static func alt(x: float, z: float) -> float:
	var u := (x - X0) / REJ
	var v := (z - Z0) / REJ
	var i := floori(u)
	var j := floori(v)
	var fx := u - i
	var fz := v - j
	var a := _h(i, j)
	var d := _h(i + 1, j + 1)
	if fx >= fz:
		var b := _h(i + 1, j)
		return a + (b - a) * fx + (d - b) * fz
	var c := _h(i, j + 1)
	return a + (d - c) * fx + (c - a) * fz


static func normal(x: float, z: float) -> Vector3:
	var dx := alt(x + 2.0, z) - alt(x - 2.0, z)
	var dz := alt(x, z + 2.0) - alt(x, z - 2.0)
	return Vector3(-dx, 4.0, -dz).normalized()


## Lee la tesela (tx,tz). Devuelve {} si no hay datos (campo o mar).
static func tesela(tx: int, tz: int) -> Dictionary:
	var px := floori(float(tx) / PQ)
	var pz := floori(float(tz) / PQ)
	var clave := "%d_%d" % [px, pz]
	if not paquetes.has(clave):
		return {}
	var txt := FileAccess.get_file_as_string(BASE + "t/" + clave + ".json")
	var d = JSON.parse_string(txt)
	if not (d is Dictionary):
		return {}
	var k := "%d_%d" % [tx, tz]
	return d.get(k, {})
