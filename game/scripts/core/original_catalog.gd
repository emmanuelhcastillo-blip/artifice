extends RefCounted
const SOURCE := "res://game/data/original_humanoids.json"
var entries: Dictionary = {}
var aliases: Dictionary = {}
func load_catalog() -> Error:
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(SOURCE))
	if not raw is Array:
		return ERR_PARSE_ERROR
	var next_entries := {}
	var next_aliases := {}
	for row in raw:
		if not row is Dictionary or not row.has_all(["id","name","aliases","hp","spd","dmg","fly"]):
			return ERR_INVALID_DATA
		if next_entries.has(row.id):
			return ERR_INVALID_DATA
		next_entries[row.id] = row
		for alias in row.aliases:
			var key := normalize(str(alias))
			if not next_aliases.has(key):
				next_aliases[key] = row.id
	entries = next_entries
	aliases = next_aliases
	return OK
static func normalize(value: String) -> String:
	var s := value.to_lower().strip_edges()
	for pair in [["á","a"],["é","e"],["í","i"],["ó","o"],["ú","u"],["ü","u"],["ñ","n"]]:
		s = s.replace(pair[0], pair[1])
	return s
func lookup(word: String) -> Dictionary:
	var key := normalize(word)
	var id: String = str(aliases.get(key,key))
	var entry: Dictionary = entries.get(id,{})
	return entry.duplicate(true)
