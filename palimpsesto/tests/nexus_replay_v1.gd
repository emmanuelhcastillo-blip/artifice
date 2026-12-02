extends SceneTree
const Session = preload("res://addons/mythos/nexus_session.gd")

func _initialize() -> void:
	var fixture = JSON.parse_string(FileAccess.get_file_as_string(
		"res://tests/fixtures/nexus-replay-v1.json"))
	if not fixture is Dictionary:
		quit(1)
		return
	var session = Session.new(fixture["worldId"])
	if not session.restore_replay(fixture):
		push_error("Replay v1 restore failed")
		quit(1)
		return
	var expected: Dictionary = fixture["expected"]
	var actual := {
		"actors": session.actors.size(),
		"events": session.events.size(),
		"receipts": session.receipts.size(),
		"aBeliefs": session.known("a").size(),
		"bBeliefs": session.known("b").size(),
		"cBeliefs": session.known("c").size(),
	}
	for key in expected:
		if int(actual.get(key, -1)) != int(expected[key]):
			push_error("Replay metric mismatch " + key + ": " + str(actual.get(key)))
			quit(1)
			return
	var before := session.export_replay()
	var unknown: Dictionary = fixture.duplicate(true)
	unknown["version"] = 2
	if session.restore_replay(unknown) or session.export_replay() != before:
		push_error("Unknown version changed state")
		quit(1)
		return
	var malformed: Dictionary = fixture.duplicate(true)
	malformed["events"][1]["actor"] = "missing"
	if session.restore_replay(malformed) or session.export_replay() != before:
		push_error("Late invalid event changed state")
		quit(1)
		return
	print("PALIMPSESTO_REPLAY_V1_OK: actors=3 events=2 receipts=2 transactional_rejections=2")
	quit(0)
