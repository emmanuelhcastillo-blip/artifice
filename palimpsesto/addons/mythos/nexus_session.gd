extends RefCounted
# Trusted host input only. Event-only replay, not full JS session parity.
var world_id: String
var actors: Dictionary = {}
var events: Array = []
var receipts: Dictionary = {}
var beliefs: Dictionary = {}
var _id_pattern := RegEx.new()
const TYPES = ["interaction", "combat.resolved", "item.transferred", "location.entered", "quest.action", "world.changed"]

func _init(world: String = "") -> void:
	world_id = world
	_id_pattern.compile("^[A-Za-z0-9_.:-]{1,120}\\z")

func _valid_id(value: Variant) -> bool:
	return value is String and _id_pattern.search(value) != null

func add_actor(id: String) -> bool:
	if not _valid_id(id) or actors.has(id):
		return false
	actors[id] = true
	beliefs[id] = {}
	return true

func _json_safe(value: Variant, depth: int = 0) -> bool:
	if depth > 24:
		return false
	match typeof(value):
		TYPE_NIL, TYPE_STRING, TYPE_BOOL:
			return true
		TYPE_INT:
			return value >= -9007199254740991 and value <= 9007199254740991
		TYPE_FLOAT:
			return is_finite(value)
		TYPE_ARRAY:
			for entry in value:
				if not _json_safe(entry, depth + 1):
					return false
			return true
		TYPE_DICTIONARY:
			for key in value:
				if not key is String or not _json_safe(value[key], depth + 1):
					return false
			return true
	return false

func _copy_json(value: Variant) -> Variant:
	# Godot's JSON parser reads numbers as floats. Normalize native event facts too.
	match typeof(value):
		TYPE_INT:
			return float(value)
		TYPE_ARRAY:
			var result := []
			for entry in value:
				result.append(_copy_json(entry))
			return result
		TYPE_DICTIONARY:
			var result := {}
			for key in value:
				result[key] = _copy_json(value[key])
			return result
	return value

func ingest(raw: Dictionary) -> String:
	if not _valid_id(world_id) or raw.get("schema") != "nexus.event" or raw.get("version") != 1 or raw.get("source") != "artifice" or raw.get("worldId") != world_id:
		return "rejected"
	if not _valid_id(raw.get("id")) or not _valid_id(raw.get("actor")) or not TYPES.has(raw.get("type")):
		return "rejected"
	var tick: Variant = raw.get("tick")
	if not (tick is int or tick is float) or not is_finite(float(tick)) or tick < 0 or tick > 9007199254740991 or floor(float(tick)) != float(tick):
		return "rejected"
	var witnesses: Variant = raw.get("witnesses")
	var facts: Variant = raw.get("facts")
	if not witnesses is Array or not facts is Dictionary or not _json_safe(facts):
		return "rejected"
	var unique: Array = []
	for witness in witnesses:
		if not _valid_id(witness) or not actors.has(witness):
			return "rejected"
		if not unique.has(witness):
			unique.append(witness)
	unique.sort()
	var actor: String = raw["actor"]
	if not actors.has(actor):
		return "rejected"
	var normalized_facts: Dictionary = _copy_json(facts)
	var e := {"schema":"nexus.event", "version":1, "source":"artifice", "id":raw["id"], "worldId":world_id, "type":raw["type"], "tick":int(tick), "actor":actor, "witnesses":unique, "facts":normalized_facts}
	var id: String = e["id"]
	if receipts.has(id):
		return "duplicate" if receipts[id] == e else "rejected"
	if not events.is_empty() and int(tick) < int(events.back()["tick"]):
		return "rejected"
	events.append(e.duplicate(true))
	receipts[id] = e.duplicate(true)
	var observers := unique.duplicate()
	if not observers.has(actor):
		observers.append(actor)
	for observer in observers:
		beliefs[observer][id] = {"claim":normalized_facts.duplicate(true), "confidence":1, "source":"observation"}
	return "accepted"

func known(actor: String) -> Dictionary:
	return beliefs.get(actor, {}).duplicate(true)

func remembers(actor: String, event_id: String) -> bool:
	return beliefs.has(actor) and beliefs[actor].has(event_id)

func export_replay() -> Dictionary:
	var roster := actors.keys()
	roster.sort()
	return {"schema": "nexus.replay", "version": 1, "worldId": world_id,
		"actors": roster, "events": events.duplicate(true)}

func restore_replay(replay: Variant) -> bool:
	if not replay is Dictionary or replay.get("schema") != "nexus.replay" or replay.get("version") != 1:
		return false
	if not _valid_id(world_id) or replay.get("worldId") != world_id:
		return false
	if not replay.get("actors") is Array or not replay.get("events") is Array:
		return false
	var staged = get_script().new(world_id)
	for id in replay["actors"]:
		if not _valid_id(id) or not staged.add_actor(id):
			return false
	for event in replay["events"]:
		if not event is Dictionary or staged.ingest(event) != "accepted":
			return false
	actors = staged.actors
	events = staged.events
	receipts = staged.receipts
	beliefs = staged.beliefs
	return true

func cue(id: String, actor: String, kind: String, params: Dictionary = {}) -> Dictionary:
	if not _valid_id(id) or not actors.has(actor) or not ["expression","gesture","camera","ambient"].has(kind) or not _json_safe(params):
		return {}
	if kind == "gesture":
		var intensity: Variant = params.get("intensity", 1.0)
		var duration: Variant = params.get("duration", 1.0)
		var fallback: Variant = params.get("fallback", "")
		if not _number_in_range(intensity, 0.0, 1.0) or not _number_in_range(duration, 0.1, 5.0):
			return {}
		if params.has("fallback") and (not fallback is String or fallback.is_empty()):
			return {}
	return {"schema":"nexus.presentation","version":1,"source":"mythos","target":"prism","worldId":world_id,"id":id,"actor":actor,"kind":kind,"params":params.duplicate(true),"authority":"request"}

func _number_in_range(value: Variant, minimum: float, maximum: float) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and value >= minimum and value <= maximum
