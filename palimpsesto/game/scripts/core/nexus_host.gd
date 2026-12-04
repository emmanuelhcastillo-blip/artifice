extends RefCounted
## Optional composition of the separately versioned Mythos and Prism addons.

const MYTHOS_PATH := "res://addons/mythos/nexus_session.gd"
const PRISM_PATH := "res://addons/prism/nexus_presentation.gd"

const CUE_APPLIED := &"applied"
const CUE_NO_MEMORY := &"no_memory"
const CUE_PRESENTATION_UNAVAILABLE := &"presentation_unavailable"
const CUE_REJECTED := &"rejected"

var _mythos: RefCounted
var _prism: RefCounted

func configure(world: String, actors: Array[String]) -> void:
	_mythos = _open(MYTHOS_PATH, world)
	_prism = _open(PRISM_PATH, world)
	if _mythos != null:
		for actor in actors:
			_mythos.add_actor(actor)

func bind_gestures(actor: String, player: AnimationPlayer, mapping: Dictionary) -> void:
	if _prism != null:
		_prism.bind_actor(actor, player, mapping)

func ingest(event: Dictionary) -> String:
	if _mythos == null:
		return "unavailable"
	return _mythos.ingest(event)

func remembers(actor: String, event_id: String) -> bool:
	return _mythos != null and _mythos.remembers(actor, event_id)

func request_gesture(actor: String, event_id: String, gesture: String, options: Dictionary = {}) -> bool:
	return request_gesture_result(actor, event_id, gesture, options) == CUE_APPLIED

func request_gesture_result(actor: String, event_id: String, gesture: String, options: Dictionary = {}) -> StringName:
	if not remembers(actor, event_id):
		return CUE_NO_MEMORY
	if _prism == null:
		return CUE_PRESENTATION_UNAVAILABLE
	var parameters := options.duplicate()
	parameters["name"] = gesture
	var cue: Dictionary = _mythos.cue(event_id + ":gesture", actor, "gesture", parameters)
	return CUE_APPLIED if _prism.apply(cue) else CUE_REJECTED

func export_replay() -> Dictionary:
	return _mythos.export_replay() if _mythos != null else {}

func restore_replay(replay: Dictionary) -> bool:
	return _mythos != null and _mythos.restore_replay(replay)

func _open(path: String, world: String) -> RefCounted:
	if not ResourceLoader.exists(path, "Script"):
		return null
	var script := load(path) as Script
	return script.new(world) if script != null and script.can_instantiate() else null
