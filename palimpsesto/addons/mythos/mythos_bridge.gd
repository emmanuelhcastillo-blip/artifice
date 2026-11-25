extends RefCounted
class_name MythosBridge

var bundle: Dictionary = {}
var nodes: Dictionary = {}
var current: String = ""
var flags: Dictionary = {}
var history: Array = []

func load_bundle(text: String) -> bool:
	var parsed = JSON.parse_string(text)
	if not parsed is Dictionary or parsed.get("schema") != "mythos.exchange" or parsed.get("version") != 1:
		return false
	var graph = parsed.get("graph")
	if not graph is Dictionary or not graph.get("nodes") is Array:
		return false
	var candidate: Dictionary = {}
	for node in graph["nodes"]:
		if not node is Dictionary or not node.get("id") is String or candidate.has(node["id"]):
			return false
		if not node.get("choices", []) is Array or not node.get("lines", []) is Array:
			return false
		candidate[node["id"]] = node
	var start = graph.get("start")
	if not start is String or not candidate.has(start):
		return false
	for node in candidate.values():
		for choice in node.get("choices", []):
			if not choice is Dictionary or not choice.get("id") is String or not candidate.has(choice.get("to")):
				return false
			if not choice.get("requires", {}) is Dictionary or not choice.get("effects", {}) is Dictionary:
				return false
	bundle = parsed
	nodes = candidate
	current = start
	flags = {}
	history = []
	return true

func choices() -> Array:
	var result: Array = []
	if not nodes.has(current):
		return result
	for choice in nodes[current].get("choices", []):
		var allowed := true
		for key in choice.get("requires", {}):
			if not flags.has(key) or flags[key] != choice["requires"][key]:
				allowed = false
		if allowed:
			result.append(choice.duplicate(true))
	return result

func lines() -> Array:
	return nodes.get(current, {}).get("lines", []).duplicate(true)

func choose(id: String) -> bool:
	for choice in choices():
		if choice["id"] == id:
			var previous := current
			current = choice["to"]
			flags.merge(choice.get("effects", {}), true)
			history.append({"from": previous, "choice": id, "to": current})
			return true
	return false

func snapshot() -> Dictionary:
	return {"worldId": bundle.get("worldId"), "node": current, "flags": flags.duplicate(true), "history": history.duplicate(true)}
