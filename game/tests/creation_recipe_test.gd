extends SceneTree
const Recipe = preload("res://game/scripts/core/creation_recipe.gd")
func _initialize() -> void:
	var recipe := Recipe.new()
	if recipe.initialize() != OK:
		quit(1)
		return
	var single := recipe.plan("caballo de cristal")
	var hybrid := recipe.plan("caballo y rey")
	var unsupported := recipe.plan("caballo y lobo")
	var ok: bool = single.ok and single.mode == "single" and single.stats.hp == 100 and not single.spawn_ready
	ok = ok and hybrid.ok and hybrid.mode == "centaur" and hybrid.anatomy == "centaur" and not hybrid.spawn_ready
	ok = ok and not unsupported.ok and unsupported.reason == "chimera_rules_pending"
	print("Recipe contract: ",ok)
	quit(0 if ok else 1)
