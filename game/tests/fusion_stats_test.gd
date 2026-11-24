extends SceneTree
const Rules = preload("res://game/scripts/core/fusion_stats.gd")
var failures := 0
func check(mode: String, a: Dictionary, b: Dictionary, expected: Dictionary) -> void:
	var actual := Rules.combine(mode,a,b)
	for key in expected:
		if not actual.has(key) or not is_equal_approx(float(actual[key]),float(expected[key])):
			push_error(mode + ":" + str(key))
			failures += 1
func _initialize() -> void:
	var a := {"hp":100,"spd":8,"dmg":10,"fly":0}
	var b := {"hp":50,"spd":4,"dmg":20,"fly":3}
	check("evolve",a,b,{"hp":200,"spd":8.8,"dmg":17,"fly":0})
	check("people",a,b,{"hp":122.5,"spd":6.4,"dmg":24,"fly":3})
	check("centaur",a,b,{"hp":130,"spd":8.64,"dmg":23,"fly":0})
	check("mecha",a,b,{"hp":135,"spd":8,"dmg":23,"fly":3})
	check("blend",a,b,{"hp":130,"spd":8,"dmg":24,"fly":3})
	if Rules.fusion_cost(20,30,false) != 30 or Rules.fusion_cost(20,30,true) != 33 or Rules.fusion_cost(100,100,true) != 58:
		failures += 1
	print("Fusion fixture failures: ",failures)
	quit(0 if failures == 0 else 1)
