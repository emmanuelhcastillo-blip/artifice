extends Node3D

const Art = preload("res://game/art.gd")

var health := 3
var home := Vector3.ZERO
var phase := 0.0
var clock := 0.0
var windup := -1.0
var cooldown := 0.0
var body := Node3D.new()
var eye: MeshInstance3D
var warning_ring: MeshInstance3D
var vanes: Array[Node3D] = []

func _ready() -> void:
	home = global_position
	add_child(body)
	var shell := Art.material(Color("#3c5260"), "stone", 0.24)
	var copper := Art.material(Color("#d59b61"), "stone", 0.4)
	var eye_material := Art.material(Color("#ff9068"), "", 0.0, 0.85)
	Art.orb(body, Vector3.ZERO, Vector3(0.82, 0.6, 0.55), shell)
	Art.orb(body, Vector3(0, -0.038, -0.269), Vector3(0.48, 0.23, 0.17), copper)
	eye = Art.orb(body, Vector3(0, -0.035, -0.335), Vector3(0.30, 0.102, 0.089), eye_material)
	for side in [-1, 1]:
		var hinge := Node3D.new()
		body.add_child(hinge)
		hinge.position.x = 0.32 * side
		vanes.append(hinge)
		Art.orb(hinge, Vector3(side * 0.3, 0, 0.07), Vector3(0.71, 0.069, 0.35), copper)
		Art.crystal(hinge, Vector3(side * 0.48, 0.01, 0.03), 0.07, 0.29, eye_material).rotation.z = PI * 0.52
	Art.ring(body, Vector3(0, 0.18, 0), 0.31, 0.043, copper)
	warning_ring = Art.ring(self, Vector3.ZERO, 1.65, 0.043, eye_material)
	warning_ring.hide()

func advance(delta: float, target: Vector3, height_at: Callable) -> bool:
	if health <= 0:
		return false
	clock += delta
	cooldown = maxf(0, cooldown - delta)
	var flat := Vector3(target.x - position.x, 0, target.z - position.z)
	var distance := flat.length()
	var attacking := windup >= 0
	var floor_y: float = height_at.call(position.x, position.z)
	position.y = floor_y
	body.position.y = 1.13 + sin(clock * 4.5 + phase) * 0.135
	for i in vanes.size():
		vanes[i].rotation.z = sin(clock * (18.0 if attacking else 10.0) + i * PI) * 0.34
	if distance > 0.10 and distance < 9.5:
		rotation.y = lerp_angle(rotation.y, atan2(-flat.x, -flat.z), delta * 9.0)
	if attacking:
		windup += delta
		warning_ring.scale = Vector3.ONE * (0.52 + windup)
		if windup > 0.64:
			windup = -1.0
			cooldown = 1.52
			warning_ring.hide()
			return distance < 1.8 and absf(target.y - floor_y) < 1.27
	elif distance < 1.55 and cooldown <= 0:
		windup = 0.0
		warning_ring.position.y = 0.1
		warning_ring.show()
	elif distance < 8.6 and distance > 1.15 and position.distance_to(home) < 9.0:
		position += flat.normalized() * delta * (1.62 if cooldown > 0.0 else 2.0)
	else:
		var patrol := home + Vector3(cos(clock * 0.5 + phase), 0, sin(clock * 0.5 + phase)) * 1.4
		patrol.y = position.y
		position = position.move_toward(patrol, delta * 0.69)
	eye.scale.y = 0.17 if attacking else 0.102
	return false

func hit() -> bool:
	health -= 1
	if health == 0:
		hide()
		return true
	windup = -1.0
	cooldown = maxf(cooldown, 0.39)
	warning_ring.hide()
	return false
