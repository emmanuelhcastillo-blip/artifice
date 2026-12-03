extends RefCounted

const SCOPES := ["world", "actor", "event", "schema"]
const OWNERS := ["artifice", "mythos", "prism", "nexus"]
var reservations: Dictionary = {}
var _stable_id := RegEx.new()
var _schema_id := RegEx.new()

func _init() -> void:
	_stable_id.compile("^[A-Za-z0-9_.:-]{1,120}\\z")
	_schema_id.compile("^[a-z][a-z0-9]*(\\.[a-z][a-z0-9]*)+\\z")

func _valid(claim: Variant) -> bool:
	if not claim is Dictionary or not SCOPES.has(claim.get("scope")) or not OWNERS.has(claim.get("owner")):
		return false
	var name: Variant = claim.get("name")
	if not name is String:
		return false
	return (_schema_id if claim["scope"] == "schema" else _stable_id).search(name) != null

func reserve(claim: Variant) -> String:
	if not _valid(claim):
		return "rejected"
	var key := str(claim["scope"]) + ":" + str(claim["name"])
	if reservations.has(key):
		return "duplicate" if reservations[key] == claim["owner"] else "rejected"
	reservations[key] = claim["owner"]
	return "accepted"

func owner(scope: String, name: String) -> Variant:
	return reservations.get(scope + ":" + name)

func snapshot() -> Dictionary:
	var entries := []
	for raw_key in reservations:
		var key: String = str(raw_key)
		var split: int = key.find(":")
		entries.append({"scope": key.left(split), "name": key.substr(split + 1), "owner": reservations[key]})
	entries.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a["scope"]) + ":" + str(a["name"]) < str(b["scope"]) + ":" + str(b["name"]))
	return {"schema": "nexus.namespaces", "version": 1, "reservations": entries}

func restore(value: Variant) -> bool:
	if not value is Dictionary or value.get("schema") != "nexus.namespaces" or value.get("version") != 1:
		return false
	if not value.get("reservations") is Array:
		return false
	var staged = get_script().new()
	for claim in value["reservations"]:
		if staged.reserve(claim) != "accepted":
			return false
	reservations = staged.reservations
	return true
