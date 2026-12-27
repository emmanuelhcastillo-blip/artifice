class_name MtzSonido
## Sonidos del parque, hechos por código en herramientas/sonidos.py (nada grabado ni de bancos
## de terceros). Fuentes 3D con distancia corta: solo suena lo que está cerca, y en el teléfono
## cada fuente lejana se apaga sola.

const CARPETA := "res://recursos/sonidos/"
static var _cache := {}


static func flujo(nombre: String, bucle := true) -> AudioStreamWAV:
	var clave := nombre + ("@b" if bucle else "")
	if _cache.has(clave):
		return _cache[clave]
	var ruta := CARPETA + nombre + ".wav"
	if not ResourceLoader.exists(ruta):
		return null
	var s: AudioStreamWAV = (load(ruta) as AudioStreamWAV).duplicate()
	if bucle:
		s.loop_mode = AudioStreamWAV.LOOP_FORWARD
		s.loop_begin = 0
		s.loop_end = int(s.get_length() * s.mix_rate)
	else:
		s.loop_mode = AudioStreamWAV.LOOP_DISABLED
	_cache[clave] = s
	return s


## Fuente 3D pegada a un nodo. dist: a partir de ahí ya no se oye.
static func fuente(padre: Node3D, nombre: String, db: float, dist: float, pos := Vector3.ZERO, bucle := true, auto := true) -> AudioStreamPlayer3D:
	var s := flujo(nombre, bucle)
	if s == null:
		return null
	var a := AudioStreamPlayer3D.new()
	a.name = "Sonido_" + nombre
	a.stream = s
	a.volume_db = db
	a.max_distance = dist
	a.unit_size = dist * 0.22
	a.attenuation_model = AudioStreamPlayer3D.ATTENUATION_INVERSE_DISTANCE
	a.panning_strength = 0.8
	a.position = pos
	a.autoplay = auto
	padre.add_child(a)
	if auto and a.is_inside_tree():
		a.play(randf() * s.get_length())
	return a
