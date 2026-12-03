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
	var intensity: Variant = parameters.get("intensity", 1.0)
	var duration: Variant = parameters.get("duration", 1.0)
	var fallback: Variant = parameters.get("fallback", "")
	if not _number_in_range(intensity, 0.0, 1.0) or not _number_in_range(duration, 0.1, 5.0):
		return false
	if intensity == 0.0 or (parameters.has("fallback") and (not fallback is String or fallback.is_empty())):
		return false
	var actor_id: String = request["actor"]
	var binding: Dictionary = _actors.get(actor_id, {})
	if binding.is_empty():
		return false
	var player := binding["player"].get_ref() as AnimationPlayer
	if not is_instance_valid(player) or _leaving_scene(player):
		unbind_actor(actor_id)
		return false
	if not player.is_inside_tree():
		return false
	var names: Array[String] = [parameters["name"]]
	if parameters.has("fallback"):
		names.append(fallback)
	var timed: bool = parameters.has("duration")
	if timed and (not is_finite(player.speed_scale) or player.speed_scale <= 0.0):
		return false
	for gesture in names:
		var variants: Array[String] = [gesture]
		if intensity < 0.5:
			variants.push_front(gesture + ".soft")
		for variant in variants:
			var animation: StringName = binding["clips"].get(variant, &"")
			if animation.is_empty() or not player.has_animation(animation):
				continue
			if not timed:
				player.play(animation)
				return true
			var clip := player.get_animation(animation)
			var speed := clip.length / float(duration) / player.speed_scale
			if clip.loop_mode != Animation.LOOP_NONE or not is_finite(speed) or speed <= 0.0:
				continue
			player.play(animation, -1.0, speed)
			player.seek(0.0)
			return true
	return false

func _number_in_range(value: Variant, minimum: float, maximum: float) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and value >= minimum and value <= maximum

func _leaving_scene(player: AnimationPlayer) -> bool:
	var node: Node = player
	while node != null:
		if node.is_queued_for_deletion():
			return true
		node = node.get_parent()
	return false
