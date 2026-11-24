extends RefCounted
const Parser = preload("res://game/scripts/core/creation_parser.gd")
const Fusion = preload("res://game/scripts/core/fusion_stats.gd")
var parser := Parser.new()
func initialize() -> Error:
	return parser.load_data()
func plan(phrase: String) -> Dictionary:
	var parsed := parser.parse(phrase)
	if not parsed.ok:
		return {"ok":false,"reason":"unknown_entity","parsed":parsed}
	var entities: Array = parsed.entities
	if entities.size() > 2:
		return {"ok":false,"reason":"multi_stage_fusion_required","parsed":parsed}
	var a: Dictionary = entities[0]
	var stats := {"hp":a.hp,"spd":a.spd,"dmg":a.dmg,"fly":a.fly}
	var anatomy: String = a.anatomy
	var mode := "single"
	if entities.size() == 2:
		var b: Dictionary = entities[1]
		if a.anatomy == "humanoid" and b.anatomy == "humanoid":
			mode = "people"
			stats = Fusion.combine(mode,a,b)
		elif a.anatomy != b.anatomy:
			mode = "centaur"
			stats = Fusion.combine(mode,a,b) if a.anatomy == "animal" else Fusion.combine(mode,b,a)
			anatomy = "centaur"
		else:
			return {"ok":false,"reason":"chimera_rules_pending","parsed":parsed}
	return {"ok":true,"mode":mode,"anatomy":anatomy,"stats":stats,"components":entities,"materials":parsed.materials,"requested_abilities":parsed.abilities,"unresolved":parsed.unresolved,"spawn_ready":false}
