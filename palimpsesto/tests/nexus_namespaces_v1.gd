extends SceneTree
const Registry = preload("res://addons/nexus/nexus_namespaces.gd")

func _initialize() -> void:
	var fixture = JSON.parse_string(FileAccess.get_file_as_string(
		"res://tests/fixtures/nexus-namespaces-v1.json"))
	if not fixture is Dictionary:
		quit(1)
		return
	var registry = Registry.new()
	var metrics := {"accepted": 0, "duplicates": 0, "rejected": 0, "reservations": 0}
	for claim in fixture["claims"]:
		metrics["accepted"] += int(registry.reserve(claim) == "accepted")
	for claim in fixture["claims"]:
		metrics["duplicates"] += int(registry.reserve(claim) == "duplicate")
	for claim in fixture["conflicts"] + fixture["invalid"]:
		metrics["rejected"] += int(registry.reserve(claim) == "rejected")
	metrics["reservations"] = registry.snapshot()["reservations"].size()
	for key in fixture["expected"]:
		if int(metrics.get(key, -1)) != int(fixture["expected"][key]):
			push_error("Namespace metric mismatch " + key)
			quit(1)
			return
	var before := registry.snapshot()
	var unknown := before.duplicate(true)
	unknown["version"] = 2
	if registry.restore(unknown) or registry.snapshot() != before:
		push_error("Unknown registry version changed state")
		quit(1)
		return
	var conflicting := before.duplicate(true)
	conflicting["reservations"].append(fixture["conflicts"][0])
	if registry.restore(conflicting) or registry.snapshot() != before:
		push_error("Late namespace conflict changed state")
		quit(1)
		return
	print("PALIMPSESTO_NAMESPACES_V1_OK: accepted=4 duplicates=4 rejected=9 transactional_rejections=2")
	quit(0)
