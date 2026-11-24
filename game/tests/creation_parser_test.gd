extends SceneTree
const Parser = preload("res://game/scripts/core/creation_parser.gd")
func _initialize() -> void:
	var parser := Parser.new()
	if parser.load_data() != OK:
		quit(1)
		return
	var a := parser.parse("Un león de cristal con poderes eléctricos")
	# Plural modifiers are not yet supported; unresolved tokens must remain visible.
	var b := parser.parse("caballo y lobo de metal con fuego")
	var c := parser.parse("xyzzy")
	var ok: bool = a.ok and a.entities.size() == 1 and a.entities[0].id == "leon" and "cristal" in a.materials
	ok = ok and b.ok and b.entities.size() == 2 and "metal" in b.materials and "fuego" in b.abilities
	ok = ok and not c.ok and "xyzzy" in c.unresolved
	print("Creation parser: ",ok)
	quit(0 if ok else 1)
