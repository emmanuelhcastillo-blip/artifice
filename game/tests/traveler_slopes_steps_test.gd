extends SceneTree

const Traveler = preload("res://game/scripts/player/traveler.gd")
const REPETITIONS := 100
const WIDTH := 120.0
const START_Z := -5.0

var failures: Array[String] = []
var traversals := 0
var recoveries := 0
var minimum_y := INF
var maximum_residual_y := 0.0

func _initialize() -> void:
	_run.call_deferred()

func _run() -> void:
	await _ramp_case("ramp_30", 30.0, true)
	await _ramp_case("ramp_55", 55.0, false)
	await _step_case("step_018", 0.18, true)
	await _step_case("step_050", 0.50, false)
	if failures.is_empty():
		print("ARTIFICE_SLOPES_STEPS_OK: cases=4 repetitions=%d traversals=%d recoveries=%d min_y=%.5f max_residual_y=%.5f" %
			[REPETITIONS, traversals, recoveries, minimum_y, maximum_residual_y])
	else:
		for failure in failures:
			push_error(failure)
	quit(0 if failures.is_empty() else 1)

func _ramp_case(label: String, degrees: float, should_climb: bool) -> void:
	var world := Node3D.new()
	root.add_child(world)
	var radians := deg_to_rad(degrees)
	var length := 6.0
	var rise := sin(radians) * length
	# A continuous catch floor prevents a non-walkable incline from becoming a
	# synthetic pit at the exact lower seam; the ramp still owns the contact
	# surface wherever its height is above zero.
	world.add_child(_box(Vector3(WIDTH, 0.5, 12.0), Vector3(0, -0.25, -2.0)))
	var ramp := _box(Vector3(WIDTH, 0.20, length), Vector3(0, rise * 0.5 - cos(radians) * 0.10, 0))
	ramp.rotation.x = -radians
	world.add_child(ramp)
	world.add_child(_box(Vector3(WIDTH, 0.5, 4.0), Vector3(0, rise - 0.25, 5.0)))
	var travelers := await _spawn(world)
	await _drive_to_z(travelers, Vector2.DOWN, 3.5, 180)
	var climbed := _count_beyond(travelers, 3.5)
	if should_climb and climbed != REPETITIONS:
		failures.append("%s climbed %d/%d" % [label, climbed, REPETITIONS])
	if not should_climb and climbed != 0:
		failures.append("%s exceeded the floor angle in %d/%d runs" % [label, climbed, REPETITIONS])
	traversals += climbed if should_climb else REPETITIONS - climbed
	await _drive_to_z(travelers, Vector2.UP, START_Z, 180)
	_check_recovery(label, travelers)
	world.queue_free()
	await physics_frame
	await physics_frame

func _step_case(label: String, height: float, should_climb: bool) -> void:
	var world := Node3D.new()
	root.add_child(world)
	world.add_child(_box(Vector3(WIDTH, 0.5, 8.0), Vector3(0, -0.25, -4.0)))
	world.add_child(_box(Vector3(WIDTH, 0.5, 8.0), Vector3(0, height - 0.25, 4.0)))
	var travelers := await _spawn(world)
	await _drive_to_z(travelers, Vector2.DOWN, 2.0, 180)
	var climbed := _count_beyond(travelers, 2.0)
	if should_climb and climbed != REPETITIONS:
		var stalled := []
		for index in travelers.size():
			if travelers[index].position.z < 2.0:
				stalled.append("%d:%s" % [index, travelers[index].position])
		failures.append("%s climbed %d/%d; stalled=%s" % [label, climbed, REPETITIONS, stalled])
	if not should_climb and climbed != 0:
		failures.append("%s climbed an unsupported height in %d/%d runs" % [label, climbed, REPETITIONS])
	traversals += climbed if should_climb else REPETITIONS - climbed
	await _drive_to_z(travelers, Vector2.UP, START_Z, 180)
	_check_recovery(label, travelers)
	world.queue_free()
	await physics_frame
	await physics_frame

func _spawn(world: Node3D) -> Array[CharacterBody3D]:
	var travelers: Array[CharacterBody3D] = []
	for repetition in REPETITIONS:
		var traveler := Traveler.new()
		traveler.position = Vector3((repetition - REPETITIONS * 0.5) * 1.05, 0.04, START_Z)
		traveler.enabled = true
		world.add_child(traveler)
		travelers.append(traveler)
	for frame in 12:
		await physics_frame
	return travelers

func _drive_to_z(travelers: Array[CharacterBody3D], input: Vector2, target_z: float, frames: int) -> void:
	for traveler in travelers:
		traveler.controls = input
	for frame in frames:
		await physics_frame
		for traveler in travelers:
			minimum_y = minf(minimum_y, traveler.position.y)
			var reached := traveler.position.z >= target_z if input.y > 0.0 else traveler.position.z <= target_z
			if reached:
				traveler.controls = Vector2.ZERO
			if traveler.position.y < -1.0:
				failures.append("traveler fell below contact floor")
				return
	for traveler in travelers:
		traveler.controls = Vector2.ZERO
	for frame in 12:
		await physics_frame

func _count_beyond(travelers: Array[CharacterBody3D], z: float) -> int:
	var count := 0
	for traveler in travelers:
		if traveler.position.z >= z:
			count += 1
	return count

func _check_recovery(label: String, travelers: Array[CharacterBody3D]) -> void:
	var recovered := 0
	for traveler in travelers:
		maximum_residual_y = maxf(maximum_residual_y, absf(traveler.position.y))
		if traveler.position.z <= START_Z + 0.5 and absf(traveler.position.y) <= 0.05 and traveler.is_on_floor():
			recovered += 1
	if recovered != REPETITIONS:
		failures.append("%s recovered %d/%d to level ground" % [label, recovered, REPETITIONS])
	recoveries += recovered

func _box(size: Vector3, at: Vector3) -> StaticBody3D:
	var body := StaticBody3D.new()
	body.position = at
	body.collision_layer = 1
	body.collision_mask = 0
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	collision.shape = shape
	body.add_child(collision)
	return body
