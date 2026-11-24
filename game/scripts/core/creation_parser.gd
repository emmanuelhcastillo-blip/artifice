extends RefCounted
const Catalog = preload("res://game/scripts/core/original_catalog.gd")
const MATERIALS = ["oro","madera","piedra","cristal","metal","oxido","slime","lava","fantasma","oscuro","neon","arcoiris","caramelo","hielo"]
const ABILITIES = {"electrico":"electricidad","electrica":"electricidad","fuego":"fuego","volador":"vuelo","voladora":"vuelo","veneno":"veneno","invisible":"invisibilidad"}
var concepts: Dictionary = {}
func load_data() -> Error:
	var next := {}
	for source in ["humanoids","animals"]:
		var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://game/data/original_%s.json" % source))
		if not raw is Array:
			return ERR_PARSE_ERROR
		for entry in raw:
			if not entry is Dictionary or not entry.has_all(["id","aliases","hp","spd","dmg","fly"]):
				return ERR_INVALID_DATA
			var row: Dictionary = entry.duplicate(true)
			row["anatomy"] = "humanoid" if source == "humanoids" else "animal"
			var names: Array = row.aliases.duplicate()
			names.append(row.id)
			for alias in names:
				var key := Catalog.normalize(str(alias))
				if not next.has(key):
					next[key] = row
	concepts = next
	return OK
func parse(phrase: String) -> Dictionary:
	var normalized := Catalog.normalize(phrase)
	var regex := RegEx.new()
	regex.compile("[a-z0-9]+")
	var entities: Array = []
	var materials: Array = []
	var abilities: Array = []
	var unknown: Array = []
	var seen := {}
	for token in regex.search_all(normalized):
		var word := token.get_string()
		if concepts.has(word):
			var row: Dictionary = concepts[word]
			if not seen.has(row.id):
				entities.append(row.duplicate(true))
				seen[row.id] = true
		elif word in MATERIALS:
			if not word in materials:
				materials.append(word)
		elif ABILITIES.has(word):
			if not ABILITIES[word] in abilities:
				abilities.append(ABILITIES[word])
		elif not word in ["un","una","el","la","de","del","con","y","que","poder","poderes"]:
			unknown.append(word)
	return {"ok":not entities.is_empty(),"entities":entities,"materials":materials,"abilities":abilities,"unresolved":unknown,"source":phrase}
