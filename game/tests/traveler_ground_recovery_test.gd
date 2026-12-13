extends SceneTree

const Traveler = preload("res://game/scripts/player/traveler.gd")
const REPETITIONS := 100
const WIDTH := 120.0
const FLOOR_Y := -0.5
const REST_Y_TOLERANCE := 0.06

var failures: Array[String] = []
var landings := 0
var damage_events := 0
var maximum_airborne_frames := 0
var maximum_residual_speed := 0.0
var minimum_y := INF
var fall_recovery_frames := 0
var jump_recovery_frames := 0
var push_recovery_frames := 0
var scene_recovery_frames := 0
var jump_apex_y := 0.0

func _initialize() -> void:
	_run.call_deferred()

func _run() -> void:
	await _fall_case()
	await _jump_case()
	await _push_case()
	await _scene_replacement_case()
	if failures.is_empty():
		print("ARTIFICE_GROUND_RECOVERY_OK: cases=4 repetitions=%d landings=%d damage_events=%d fall_frames=%d jump_frames=%d push_frames=%d scene_frames=%d jump_apex_y=%.5f min_y=%.5f max_residual_speed=%.5f" %
			[REPETITIONS, landings, damage_events, fall_recovery_frames, jump_recovery_frames,
			push_recovery_frames, scene_recovery_frames, jump_apex_y, minimum_y, maximum_residual_speed])
	else:
		for failure in failures:
			push_error(failure)
	quit(0 if failures.is_empty() else 1)

func _fall_case() -> void:
	var world := _world_with_floor()
	root.add_child(world)
	var travelers := await _spawn(world, 8.0)
	var damaged := {"count": 0}
	for traveler in travelers:
		traveler.damaged.connect(func(amount: float) -> void:
			if amount > 0.0:
				damaged.count += 1
		)
	var recovery := await _await_settled(travelers, 180)
	var settled: int = recovery.settled
	fall_recovery_frames = recovery.frames
	if settled != REPETITIONS:
		failures.append("fall landed %d/%d" % [settled, REPETITIONS])
	if damaged.count != REPETITIONS:
		failures.append("fall emitted damage for %d/%d travelers" % [damaged.count, REPETITIONS])
	damage_events += damaged.count
	landings += settled
	await _dispose(world)

func _jump_case() -> void:
	var world := _world_with_floor()
	root.add_child(world)
	var travelers := await _spawn(world, 0.04)
	await _settle_initial(travelers)
	for traveler in travelers:
		traveler.jump_requested = true
	var left_floor := {}
	var apex := -INF
	for frame in 120:
		await physics_frame
		var grounded := 0
		for traveler in travelers:
			if not traveler.is_on_floor():
				left_floor[traveler.get_instance_id()] = true
			else:
				grounded += 1
			apex = maxf(apex, traveler.position.y)
			minimum_y = minf(minimum_y, traveler.position.y)
		if jump_recovery_frames == 0 and left_floor.size() == REPETITIONS and grounded == REPETITIONS:
			jump_recovery_frames = frame + 1
	jump_apex_y = apex
	var settled := _count_settled(travelers)
	if left_floor.size() != REPETITIONS or apex < 0.8:
		failures.append("jump launch count=%d/%d apex=%.5f" % [left_floor.size(), REPETITIONS, apex])
	if settled != REPETITIONS:
		failures.append("jump recovered %d/%d" % [settled, REPETITIONS])
	landings += settled
	await _dispose(world)

func _push_case() -> void:
	var world := _world_with_floor()
	root.add_child(world)
	var travelers := await _spawn(world, 0.04)
	await _settle_initial(travelers)
	for traveler in travelers:
		traveler.velocity = Vector3(6.0, 3.0, 0.0)
	var recovery := await _await_settled(travelers, 120)
	var settled: int = recovery.settled
	push_recovery_frames = recovery.frames
	if settled != REPETITIONS:
		failures.append("external impulse recovered %d/%d" % [settled, REPETITIONS])
	landings += settled
	await _dispose(world)

func _scene_replacement_case() -> void:
	var source := _world_with_floor()
	root.add_child(source)
	var travelers := await _spawn(source, 0.04)
	await _settle_initial(travelers)
	var destination := Node3D.new()
	for traveler in travelers:
		traveler.reparent(destination, true)
	source.queue_free()
	destination.add_child(_floor())
	root.add_child(destination)
	var recovery_frames := 0
	for frame in 12:
		await physics_frame
		var grounded := 0
		for traveler in travelers:
			minimum_y = minf(minimum_y, traveler.position.y)
			if traveler.is_on_floor():
				grounded += 1
		if grounded == REPETITIONS:
			recovery_frames = frame + 1
			break
	maximum_airborne_frames = maxi(maximum_airborne_frames, recovery_frames)
	scene_recovery_frames = recovery_frames
	var settled := _count_settled(travelers)
	if recovery_frames == 0 or recovery_frames > 4 or settled != REPETITIONS:
		failures.append("scene replacement recovery frames=%d settled=%d/%d" % [recovery_frames, settled, REPETITIONS])
	landings += settled
	await _dispose(destination)

func _spawn(world: Node3D, height: float) -> Array[CharacterBody3D]:
	var travelers: Array[CharacterBody3D] = []
	for repetition in REPETITIONS:
		var traveler := Traveler.new()
		traveler.position = Vector3((repetition - REPETITIONS * 0.5) * 1.05, height, 0.0)
		traveler.enabled = true
		world.add_child(traveler)
		travelers.append(traveler)
	return travelers

func _settle_initial(travelers: Array[CharacterBody3D]) -> void:
	for frame in 16:
		await physics_frame
	if _count_settled(travelers) != REPETITIONS:
		failures.append("initial floor contact failed")

func _await_settled(travelers: Array[CharacterBody3D], frames: int) -> Dictionary:
	var airborne_frames := 0
	for frame in frames:
		await physics_frame
		var all_grounded := true
		for traveler in travelers:
			minimum_y = minf(minimum_y, traveler.position.y)
			all_grounded = all_grounded and traveler.is_on_floor()
		if all_grounded:
			airborne_frames = frame + 1
			break
	maximum_airborne_frames = maxi(maximum_airborne_frames, airborne_frames)
	for frame in 12:
		await physics_frame
	return {"settled": _count_settled(travelers), "frames": airborne_frames}

func _count_settled(travelers: Array[CharacterBody3D]) -> int:
	var settled := 0
	for traveler in travelers:
		var speed := traveler.velocity.length()
		maximum_residual_speed = maxf(maximum_residual_speed, speed)
		if traveler.global_position.is_finite() and traveler.is_on_floor() and absf(traveler.position.y) <= REST_Y_TOLERANCE and speed <= 0.05:
			settled += 1
	return settled

func _world_with_floor() -> Node3D:
	var world := Node3D.new()
	world.add_child(_floor())
	return world

func _floor() -> StaticBody3D:
	var body := StaticBody3D.new()
	body.position.y = FLOOR_Y
	body.collision_layer = 1
	body.collision_mask = 0
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(WIDTH, 1.0, 24.0)
	collision.shape = shape
	body.add_child(collision)
	return body

func _dispose(world: Node3D) -> void:
	world.queue_free()
	await physics_frame
	await physics_frame
