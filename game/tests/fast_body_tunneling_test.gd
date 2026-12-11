extends SceneTree

const VELOCITIES := [10.0, 20.0, 40.0, 80.0]
const REPETITIONS := 100
const FLOOR_THICKNESS_M := 0.05
const BODY_RADIUS_M := 0.10
const DEFAULT_TICKS := 60
const SUBSTEP_TICKS := 240

var failures: Array[String] = []

func _initialize() -> void:
	_run.call_deferred()

func _run() -> void:
	var original_ticks := Engine.physics_ticks_per_second
	var default_a := await _run_matrix(DEFAULT_TICKS, false)
	var default_b := await _run_matrix(DEFAULT_TICKS, false)
	var substeps_a := await _run_matrix(SUBSTEP_TICKS, false)
	var substeps_b := await _run_matrix(SUBSTEP_TICKS, false)
	var ccd_a := await _run_matrix(DEFAULT_TICKS, true)
	var ccd_b := await _run_matrix(DEFAULT_TICKS, true)
	Engine.physics_ticks_per_second = original_ticks
	if default_a != default_b:
		failures.append("default 60 Hz matrix was not reproducible")
	if substeps_a != substeps_b:
		failures.append("explicit 240 Hz matrix was not reproducible")
	if ccd_a != ccd_b:
		failures.append("continuous collision detection matrix was not reproducible")
	for velocity in VELOCITIES:
		var key := str(int(velocity))
		if int(default_a[key]) < int(substeps_a[key]):
			failures.append("240 Hz produced more penetrations at %s m/s" % key)
		if int(default_a[key]) < int(ccd_a[key]):
			failures.append("continuous collision detection produced more penetrations at %s m/s" % key)
	if failures.is_empty():
		print("ARTIFICE_TUNNELING_MATRIX_OK: floor_m=%.2f radius_m=%.2f repetitions=%d default_60hz=%s substeps_240hz=%s ccd_60hz=%s" %
			[FLOOR_THICKNESS_M, BODY_RADIUS_M, REPETITIONS, JSON.stringify(default_a), JSON.stringify(substeps_a), JSON.stringify(ccd_a)])
	else:
		for failure in failures:
			push_error(failure)
	quit(0 if failures.is_empty() else 1)

func _run_matrix(ticks: int, continuous: bool) -> Dictionary:
	Engine.physics_ticks_per_second = ticks
	var world := Node3D.new()
	root.add_child(world)
	world.add_child(_floor())
	var bodies: Array[RigidBody3D] = []
	var escaped: Dictionary = {}
	for row in VELOCITIES.size():
		var velocity: float = VELOCITIES[row]
		escaped[str(int(velocity))] = {}
		for repetition in REPETITIONS:
			var body := _body(velocity, continuous)
			body.position = Vector3((repetition - REPETITIONS / 2) * 0.32, 2.0, (row - 1.5) * 0.65)
			world.add_child(body)
			bodies.append(body)
	await physics_frame
	for frame in ticks:
		await physics_frame
		for index in bodies.size():
			var body := bodies[index]
			if body.position.y < -BODY_RADIUS_M - FLOOR_THICKNESS_M:
				var velocity_key := str(int(VELOCITIES[index / REPETITIONS]))
				escaped[velocity_key][index % REPETITIONS] = true
	var counts := {}
	for velocity in VELOCITIES:
		var key := str(int(velocity))
		counts[key] = escaped[key].size()
	world.queue_free()
	await physics_frame
	await physics_frame
	return counts

func _floor() -> StaticBody3D:
	var floor := StaticBody3D.new()
	floor.position.y = -FLOOR_THICKNESS_M * 0.5
	floor.collision_layer = 1
	floor.collision_mask = 0
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(REPETITIONS * 0.36, FLOOR_THICKNESS_M, VELOCITIES.size() * 0.8)
	collision.shape = shape
	floor.add_child(collision)
	return floor

func _body(speed: float, continuous: bool) -> RigidBody3D:
	var body := RigidBody3D.new()
	body.collision_layer = 2
	body.collision_mask = 1
	body.gravity_scale = 0.0
	body.continuous_cd = continuous
	body.can_sleep = false
	body.linear_velocity = Vector3(0, -speed, 0)
	var collision := CollisionShape3D.new()
	var shape := SphereShape3D.new()
	shape.radius = BODY_RADIUS_M
	collision.shape = shape
	body.add_child(collision)
	return body
