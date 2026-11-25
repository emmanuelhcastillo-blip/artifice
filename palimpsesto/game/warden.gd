extends CharacterBody3D

const Rig = preload("res://game/scripts/actors/salt_rig.gd")
const Art = preload("res://game/art.gd")
var rig: Node3D
var warning: MeshInstance3D
var home := Vector3.ZERO
var health := 5
var winding := 0.0
var recovering := 0.0
var stagger := 0.0
var cooldown := 0.0
var pattern := 0
var range_now := 2.95
var active := false

func _ready() -> void:
	home = global_position
	collision_layer = 4
	collision_mask = 1
	floor_snap_length = 0.34
	var shell := CollisionShape3D.new()
	var collision := CapsuleShape3D.new()
	collision.height = 1.89
	collision.radius = 0.37
	shell.shape = collision
	shell.position.y = 0.94
	add_child(shell)
	rig = Rig.new()
	rig.configure({"character": "warden"})
	add_child(rig)
	warning = Art.ring(self, Vector3.UP * 0.07, 1.0, 0.052, Art.material(Color("#f9594e"), "", 0.12, 0.87))
	warning.hide()

func advance(delta: float, target: Vector3) -> bool:
	if health <= 0:
		return false
	var dir := Vector3(target.x - position.x, 0, target.z - position.z)
	var distance := dir.length()
	var motion := Vector3.ZERO
	var impacted := false
	var animation := "idle"
	stagger = maxf(0, stagger - delta)
	recovering = maxf(0, recovering - delta)
	cooldown = maxf(0, cooldown - delta)
	if distance > 0.09 and (active or distance < 5.5):
		var yaw := atan2(-dir.x, -dir.z)
		rig.rotation.y = lerp_angle(rig.rotation.y, yaw, minf(1, delta * 8.5))
	if active and winding > 0.0:
		winding -= delta
		var s := range_now * (0.52 + 0.48 * (1.0 - winding / 0.8))
		warning.scale = Vector3(s, 1.0, s)
		animation = "strike"
		if winding <= 0:
			warning.hide()
			impacted = distance < range_now and absf(target.y - position.y) < 0.95
			recovering = 1.24
			cooldown = 1.45
	elif active and recovering == 0.0 and distance < 2.22 and cooldown == 0.0:
		pattern += 1
		winding = 0.78 if pattern % 2 else 0.62
		range_now = 2.95 if pattern % 2 else 2.35
		warning.show()
	elif active and recovering == 0.0 and distance > 1.75 and distance < 11.0:
		motion = dir.normalized() * 2.63
	elif position.distance_to(home) > 10.0 or distance > 11.0:
		var back := Vector3(home.x - position.x, 0, home.z - position.z)
		if back.length() > 0.25:
			motion = back.normalized() * 2.2
	if stagger > 0.0:
		animation = "stagger"
		motion = Vector3.ZERO
	velocity.x = motion.x
	velocity.z = motion.z
	velocity.y = minf(velocity.y - delta * 19.6, -0.1)
	move_and_slide()
	rig.animate(delta, motion.length(), animation, is_on_floor())
	return impacted

func hit() -> String:
	if health <= 0:
		return ""
	if not active:
		active = true
		cooldown = 0.21
		return "began"
	if recovering <= 0 or stagger > 0.0:
		return "blocked"
	health -= 1
	stagger = 0.37
	if health == 0:
		disarm()
		return "defeated"
	return "struck"

func disarm() -> void:
	active = false
	health = 0
	warning.hide()
	rig.rotation.z = -0.9
	rig.position.y = -0.18

func stand_down() -> void:
	active = false
	health = 0
	warning.hide()
	rig.gear.hide()
