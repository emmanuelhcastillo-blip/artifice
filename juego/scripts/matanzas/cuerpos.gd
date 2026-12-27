class_name MtzCuerpos
## Cuerpos de la gente hechos con MakeHuman (CC0): hombre, mujer, viejo, vieja, gordo, gorda,
## niño y niña, cada uno con sus proporciones. Usan los mismos huesos DEF-* que el maniquí de la
## Universal Animation Library, así que bailan, caminan y se sientan con sus animaciones.
## Cada cuerpo lleva su copia de la biblioteca con la cadera a su altura.

const CARPETA := "res://recursos/modelos/personas/cuerpos/"
const ANIMS := "res://recursos/modelos/personas/persona.gltf"
const CADERA_UAL := 0.917
# altura de la cadera de cada cuerpo (sale de herramientas/blender/humanos.py)
const CADERA := {
	"hombre": 0.929, "hombre2": 1.033, "mujer": 0.81, "mujer2": 0.823, "viejo": 0.902,
	"vieja": 0.786, "gordo": 0.912, "gorda": 0.799, "nino": 0.704, "nina": 0.685,
}

# cabeza de cada cuerpo frente a la del maniquí: [cuánto más baja la coronilla, ancho, fondo, corrimiento z]
# (para que gorras, sombreros y moños asienten en la cabeza; sale de humanos.py)
const CABEZA := {
	"hombre": [-0.111, 0.992, 0.948, 0.015], "hombre2": [-0.104, 1.029, 0.997, 0.02],
	"mujer": [-0.122, 0.931, 0.86, 0.014], "mujer2": [-0.117, 0.92, 0.871, 0.013],
	"viejo": [-0.112, 0.957, 0.93, 0.02], "vieja": [-0.111, 0.894, 0.844, 0.012],
	"gordo": [-0.112, 0.981, 0.939, 0.018], "gorda": [-0.119, 0.916, 0.859, 0.013],
	"nino": [-0.118, 0.927, 0.846, 0.012], "nina": [-0.129, 0.838, 0.785, 0.011],
}

static var _escenas := {}
static var _bibliotecas := {}
static var _base: AnimationLibrary = null


static func hay() -> bool:
	return ResourceLoader.exists(CARPETA + "hombre.glb")


static func elegir(rng: RandomNumberGenerator, tipo: String, mujer: bool, nino: bool) -> String:
	if nino:
		return "nina" if mujer else "nino"
	match tipo:
		"viejo":
			return "viejo"
		"dirigente":
			return "gordo"
		"vagabundo":
			return "viejo" if rng.randf() < 0.5 else "hombre"
		"artista":
			return "mujer"
	var r := rng.randf()
	if mujer:
		if r < 0.14:
			return "vieja"
		if r < 0.3:
			return "gorda"
		return "mujer" if r < 0.65 else "mujer2"
	if r < 0.12:
		return "viejo"
	if r < 0.26:
		return "gordo"
	return "hombre" if r < 0.63 else "hombre2"


## Un cuerpo listo, con su AnimationPlayer y la biblioteca de animaciones a su altura.
static func nuevo(nombre: String) -> Node3D:
	if not _escenas.has(nombre):
		_escenas[nombre] = load(CARPETA + nombre + ".glb")
	var n: Node3D = (_escenas[nombre] as PackedScene).instantiate()
	for sk in n.find_children("*", "Skeleton3D", true, false):
		sk.set_meta("cabeza", CABEZA[nombre])
	n.set_meta("cadera", float(CADERA.get(nombre, CADERA_UAL)) / CADERA_UAL)
	var ap := AnimationPlayer.new()
	ap.name = "AnimationPlayer"
	n.add_child(ap)
	ap.add_animation_library("", _biblioteca(nombre))
	return n


static func _biblioteca(nombre: String) -> AnimationLibrary:
	if _bibliotecas.has(nombre):
		return _bibliotecas[nombre]
	if _base == null:
		var m: Node = (load(ANIMS) as PackedScene).instantiate()
		var ap: AnimationPlayer = m.find_children("*", "AnimationPlayer", true, false)[0]
		_base = ap.get_animation_library("")
		m.free()
	var f: float = CADERA.get(nombre, CADERA_UAL) / CADERA_UAL
	var lib := AnimationLibrary.new()
	for an in _base.get_animation_list():
		var a: Animation = _base.get_animation(an).duplicate(true)
		var i := a.get_track_count() - 1
		while i >= 0:
			if a.track_get_type(i) == Animation.TYPE_POSITION_3D:
				var hueso := str(a.track_get_path(i)).get_slice(":", 1)
				if hueso == "DEF-hips" or hueso == "root":
					for k in a.track_get_key_count(i):
						a.track_set_key_value(i, k, (a.track_get_key_value(i, k) as Vector3) * f)
				else:
					# cada cuerpo tiene sus propios largos de hueso: solo giran
					a.remove_track(i)
			elif a.track_get_type(i) == Animation.TYPE_SCALE_3D:
				a.remove_track(i)
			i -= 1
		lib.add_animation(an, a)
	_bibliotecas[nombre] = lib
	return lib
