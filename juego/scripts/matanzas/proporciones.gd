class_name MtzProporciones
extends SkeletonModifier3D
## Ajusta las proporciones del maniquí después de la animación: cabeza más ancha y menos larga,
## hombros y manos más pequeños. El maniquí de Quaternius es de cómic musculoso y la gente del
## parque tiene que verse normal.

const AJUSTES := {
	"DEF-head": Vector3(1.12, 0.95, 1.1),
	"DEF-neck": Vector3(0.92, 1.0, 0.92),
	"DEF-shoulder.L": Vector3(0.86, 0.86, 0.86),
	"DEF-shoulder.R": Vector3(0.86, 0.86, 0.86),
	"DEF-upper_arm.L": Vector3(0.9, 0.97, 0.9),
	"DEF-upper_arm.R": Vector3(0.9, 0.97, 0.9),
	"DEF-hand.L": Vector3(0.8, 0.8, 0.8),
	"DEF-hand.R": Vector3(0.8, 0.8, 0.8),
}
var _huesos: Array = []
## Más gruesa o más delgada de cuerpo (1 es el maniquí normal).
var ancho := 1.0


func _ready() -> void:
	var sk := get_skeleton()
	if sk == null:
		return
	for nombre: String in AJUSTES:
		var i := sk.find_bone(nombre)
		if i >= 0:
			_huesos.append([i, AJUSTES[nombre]])
	if absf(ancho - 1.0) > 0.01:
		for nombre: String in ["DEF-spine.001", "DEF-spine.002", "DEF-hips"]:
			var i := sk.find_bone(nombre)
			if i >= 0:
				_huesos.append([i, Vector3(ancho, 1.0, ancho)])


func _process_modification() -> void:
	var sk := get_skeleton()
	if sk == null:
		return
	for h: Array in _huesos:
		var i: int = h[0]
		var e: Vector3 = h[1]
		sk.set_bone_pose_scale(i, sk.get_bone_pose_scale(i) * e)
