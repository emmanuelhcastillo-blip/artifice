extends SceneTree

const Traveler = preload("res://game/scripts/player/traveler.gd")
const REPETITIONS := 100
const SPACING := 1.05
const VALID_Z := 0.0
const BLOCKED_Z := 4.0
const LOW_CEILING_Z := 8.0
const VOID_Z := 30.0

var failures: Array[String] = []
var accepted := 0
var rejected := 0
var fallback_recoveries := 0

func _initialize() -> void:
	_run.call_deferred()

func _run() -> void:
	var world := _build_world()
	root.add_child(world)
	await physics_frame
	await physics_frame
	var probe := Traveler.new()
	probe.enabled = false
	world.add_child(probe)
	await physics_frame
	if not probe.has_method("is_safe_respawn") or not probe.has_method("recover_to"):
		await _record_unsafe_baseline(world)
		world.queue_free()
		await physics_frame
		quit(1)
		return
	for repetition in REPETITIONS:
		var x := _x(repetition)
		var valid := Vector3(x, 0.0, VALID_Z)
		if probe.is_safe_respawn(valid):
			accepted += 1
		else:
			failures.append("supported point rejected at repetition %d" % repetition)
		_check_invalid(probe, Vector3(x, 0.0, VOID_Z), valid, "void", repetition)
		_check_invalid(probe, Vector3(x, 0.0, BLOCKED_Z), valid, "obstacle", repetition)
		_check_invalid(probe, Vector3(x, 0.0, LOW_CEILING_Z), valid, "low_ceiling", repetition)
	if probe.is_safe_respawn(Vector3(NAN, 0.0, 0.0)) or probe.is_safe_respawn(Vector3(0.0, INF, 0.0)):
		failures.append("non-finite respawn point accepted")
	if accepted != REPETITIONS or rejected != REPETITIONS * 3 or fallback_recoveries != REPETITIONS * 3:
		failures.append("matrix accepted=%d rejected=%d fallbacks=%d" % [accepted, rejected, fallback_recoveries])
	if failures.is_empty():
		print("ARTIFICE_RESPAWN_SAFETY_OK: cases=4 repetitions=%d accepted=%d rejected=%d fallback_recoveries=%d nonfinite_rejected=2" %
			[REPETITIONS, accepted, rejected, fallback_recoveries])
	else:
		for failure in failures:
			push_error(failure)
	world.queue_free()
	await physics_frame
	quit(0 if failures.is_empty() else 1)

func _check_invalid(probe: CharacterBody3D, candidate: Vector3, fallback: Vector3, label: String, repetition: int) -> void:
	if probe.is_safe_respawn(candidate):
		failures.append("%s point accepted at repetition %d" % [label, repetition])
		return
	rejected += 1
	probe.global_position = Vector3(0.0, 5.0, -5.0)
	probe.velocity = Vector3(7.0, -9.0, 3.0)
	var used_candidate: bool = probe.recover_to(candidate, fallback)
	if used_candidate:
		failures.append("%s recovery reported candidate acceptance at repetition %d" % [label, repetition])
		return
	if probe.global_position.distance_to(fallback) <= 0.0001 and probe.velocity == Vector3.ZERO:
		fallback_recoveries += 1
	else:
		failures.append("%s fallback failed at repetition %d" % [label, repetition])

func _record_unsafe_baseline(world: Node3D) -> void:
	var unsupported := 0
	var travelers: Array[CharacterBody3D] = []
	for repetition in REPETITIONS:
		var traveler := Traveler.new()
		traveler.enabled = false
		traveler.position = Vector3(_x(repetition), 0.0, VOID_Z)
		world.add_child(traveler)
		travelers.append(traveler)
	await physics_frame
	for traveler in travelers:
		if not traveler.is_on_floor():
			unsupported += 1
	push_error("baseline has no respawn validator; direct checkpoint placement left %d/%d travelers unsupported" % [unsupported, REPETITIONS])

func _build_world() -> Node3D:
	var world := Node3D.new()
	world.add_child(_box(Vector3(120.0, 1.0, 24.0), Vector3(0.0, -0.5, 4.0)))
	world.add_child(_box(Vector3(120.0, 1.50, 1.5), Vector3(0.0, 0.75, BLOCKED_Z)))
	world.add_child(_box(Vector3(120.0, 0.20, 1.5), Vector3(0.0, 1.55, LOW_CEILING_Z)))
	return world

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

func _x(repetition: int) -> float:
	return (repetition - REPETITIONS * 0.5) * SPACING
