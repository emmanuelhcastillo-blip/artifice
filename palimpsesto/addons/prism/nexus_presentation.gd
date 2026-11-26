extends RefCounted
## Maps an authored Nexus gesture to a clip on a registered actor.

var _world_id: String
var _actors: Dictionary = {}
var _request_id := RegEx.new()

func _init(world_id: String) -> void:
	_world_id = world_id
	_request_id.compile("^[A-Za-z0-9_.:-]{1,120}\\z")

func bind_actor(actor_id: String, player: AnimationPlayer, gestures: Dictionary) -> bool:
	if actor_id.is_empty() or not is_instance_valid(player) or _leaving_scene(player):
		return false
	var clips := {}
	for gesture in gestures:
		var animation: Variant = gestures[gesture]
		if not gesture is String or gesture.is_empty() or not (animation is String or animation is StringName):
			return false
		if not player.has_animation(animation):
			return false
		clips[gesture] = StringName(animation)
	_actors[actor_id] = {"player": weakref(player), "clips": clips}
	return true

func unbind_actor(actor_id: String) -> void:
	_actors.erase(actor_id)

func apply(request: Dictionary) -> bool:
	if _world_id.is_empty() or request.get("worldId") != _world_id:
		return false
	if request.get("schema") != "nexus.presentation" or request.get("version") != 1:
		return false
	if request.get("source") != "mythos" or request.get("target") != "prism" or request.get("authority") != "request":
		return false
	var id: Variant = request.get("id")
	if not id is String or _request_id.search(id) == null:
		return false
	if request.get("kind") != "gesture" or not request.get("actor") is String:
		return false
	var parameters: Variant = request.get("params")
	if not parameters is Dictionary or not parameters.get("name") is String:
		return false
	var actor_id: String = request["actor"]
	var binding: Dictionary = _actors.get(actor_id, {})
	if binding.is_empty():
		return false
	var player := binding["player"].get_ref() as AnimationPlayer
	if not is_instance_valid(player) or _leaving_scene(player):
		unbind_actor(actor_id)
		return false
	var animation: StringName = binding["clips"].get(parameters["name"], &"")
	if animation.is_empty() or not player.has_animation(animation) or not player.is_inside_tree():
		return false
	player.play(animation)
	return true

func _leaving_scene(player: AnimationPlayer) -> bool:
	var node: Node = player
	while node != null:
		if node.is_queued_for_deletion():
			return true
		node = node.get_parent()
	return false
