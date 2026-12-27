extends SceneTree
## Mide la pose de reposo (Idle) de cada cuerpo contra el maniquí UAL: separación de los tobillos
## dividida por la de las caderas, ángulo de la rodilla y altura de la cadera sobre el tobillo.

func _medir(n: Node3D, anim: String, t: float) -> String:
	var ap: AnimationPlayer = n.find_children("*", "AnimationPlayer", true, false)[0]
	var sk: Skeleton3D = n.find_children("*", "Skeleton3D", true, false)[0]
	ap.play(anim)
	ap.seek(t, true)
	ap.advance(0.0)
	sk.force_update_all_bone_transforms()
	var g := func(b: String) -> Vector3:
		var i := sk.find_bone(b)
		return (sk.global_transform * sk.get_bone_global_pose(i)).origin if i >= 0 else Vector3.ZERO
	var tl: Vector3 = g.call("DEF-thigh.L")
	var tr: Vector3 = g.call("DEF-thigh.R")
	var kl: Vector3 = g.call("DEF-shin.L")
	var fl: Vector3 = g.call("DEF-foot.L")
	var fr: Vector3 = g.call("DEF-foot.R")
	var cad := tl.distance_to(tr)
	var pies := absf(fl.x - fr.x)   # solo de lado (miran a +z o -z)
	var a := (tl - kl).normalized().angle_to((fl - kl).normalized())
	return "pies/cadera=%.2f rodilla=%.0f° cadera_sobre_pie=%.2f largo_pierna=%.2f" % [pies / maxf(cad, 0.001), rad_to_deg(a), tl.y - fl.y, tl.distance_to(kl) + kl.distance_to(fl)]

func _init() -> void:
	var raiz := Node3D.new()
	root.add_child(raiz)
	var m: Node3D = (load(MtzCuerpos.ANIMS) as PackedScene).instantiate()
	raiz.add_child(m)
	await process_frame
	print("UAL      ", _medir(m, "Idle", 0.3), " | sit ", _medir(m, "Sitting_Idle", 0.3), " | sitT ", _medir(m, "Sitting_Talking", 0.3))
	for nombre in ["hombre", "mujer", "vieja", "gorda", "nino", "nina", "viejo", "hombre2"]:
		var n := MtzCuerpos.nuevo(nombre)
		raiz.add_child(n)
		await process_frame
		print(nombre.rpad(8), " ", _medir(n, "Idle", 0.3), " | sit ", _medir(n, "Sitting_Idle", 0.3), " | sitT ", _medir(n, "Sitting_Talking", 0.3))
	quit()
