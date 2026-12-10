extends SceneTree

const Traveler = preload("res://game/scripts/player/traveler.gd")
const REPETITIONS := 100
var routes := [
	{"name": "seam_z_forward", "start": Vector3(0, 0.04, -1.2), "input": Vector2(0, 1), "axis": 2, "target": 1.0},
	{"name": "seam_z_reverse", "start": Vector3(0, 0.04, 1.2), "input": Vector2(0, -1), "axis": 2, "target": -1.0},
	{"name": "seam_x_forward", "start": Vector3(-1.2, 0.04, 0), "input": Vector2(1, 0), "axis": 0, "target": 1.0},
	{"name": "seam_x_reverse", "start": Vector3(1.2, 0.04, 0), "input": Vector2(-1, 0), "axis": 0, "target": -1.0},
	{"name": "corner_ne", "start": Vector3(-1.2, 0.04, -1.2), "input": Vector2(1, 1).normalized(), "axis": 0, "target": 1.0},
	{"name": "corner_sw", "start": Vector3(1.2, 0.04, 1.2), "input": Vector2(-1, -1).normalized(), "axis": 0, "target": -1.0},
]

var failures: Array[String] = []
var crossings := 0
var minimum_y := INF
var maximum_frames := 0

func _initialize() -> void:
	_run.call_deferred()

func _run() -> void:
	var world := Node3D.new()
	root.add_child(world)
	for x in [-2.0, 2.0]:
		for z in [-2.0, 2.0]:
			world.add_child(_sector(Vector3(x, -0.5, z)))
	for repetition in REPETITIONS:
		for route in routes:
			await _exercise(world, route)
	if failures.is_empty():
		print("ARTIFICE_CAPSULE_SEAMS_OK: routes=%d repetitions=%d crossings=%d min_y=%.5f max_frames=%d" %
			[routes.size(), REPETITIONS, crossings, minimum_y, maximum_frames])
	else:
		for failure in failures:
			push_error(failure)
	world.queue_free()
	await physics_frame
	quit(0 if failures.is_empty() else 1)

func _sector(at: Vector3) -> StaticBody3D:
	var body := StaticBody3D.new()
	body.position = at
	body.collision_layer = 1
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(4, 1, 4)
	collision.shape = shape
	body.add_child(collision)
	return body

func _exercise(world: Node3D, route: Dictionary) -> void:
	var traveler := Traveler.new()
	traveler.position = route.start
	traveler.enabled = true
	world.add_child(traveler)
	await _frames(12)
	if not traveler.is_on_floor():
		failures.append("%s did not settle on the loaded sectors" % route.name)
	traveler.controls = route.input
	var frames := 0
	var crossed := false
	while frames < 60:
		await physics_frame
		frames += 1
		minimum_y = minf(minimum_y, traveler.position.y)
		if traveler.position.y < -0.05:
			failures.append("%s penetrated the sector seam at frame %d" % [route.name, frames])
			break
		var coordinate: float = traveler.position[route.axis]
		if (route.target > 0 and coordinate >= route.target) or (route.target < 0 and coordinate <= route.target):
			crossed = true
			break
	traveler.controls = Vector2.ZERO
	maximum_frames = maxi(maximum_frames, frames)
	if crossed:
		crossings += 1
	else:
		failures.append("%s stalled before crossing its seam or corner" % route.name)
	traveler.queue_free()
	await physics_frame

func _frames(count: int) -> void:
	for i in count:
		await physics_frame
