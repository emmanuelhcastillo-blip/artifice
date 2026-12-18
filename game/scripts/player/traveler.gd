extends CharacterBody3D
const ProxyRig = preload("res://game/scripts/actors/proxy_rig.gd")
signal damaged(amount: float)
signal step_taken(at: Vector3)
var controls := Vector2.ZERO
var enabled := false
var ascend := false
var descend := false
var jump_requested := false
var dodge_requested := false
var mounted := false
var flight_capable := false
var mount_bp: Dictionary = {}
var rig: Node3D
var mount_rig: Node3D
var capsule: CollisionShape3D
var pivot: Node3D
var shoulder: SpringArm3D
var camera: Camera3D
var yaw := 0.0
var pitch := -0.24
var sensitivity := 1.0
var invert_vertical := false
var _step := 0.0
var _dodge := 0.0
var _action := "idle"
var _action_left := 0.0
var _armor: Array[Node3D] = []

const MAX_STEP_HEIGHT := 0.28

@export var rig_script: Script = ProxyRig

func _ready() -> void:
	collision_layer = 2
	collision_mask = 3
	floor_snap_length = 0.32
	floor_max_angle = deg_to_rad(48)
	capsule = CollisionShape3D.new()
	capsule.shape = CapsuleShape3D.new()
	_resize(0.35,1.78)
	add_child(capsule)
	rig = rig_script.new()
	rig.configure({"rig":"humanoid","seed":93,"color":"#82bcab","archetype":"person","style":"explorer"})
	add_child(rig)
	pivot = Node3D.new()
	pivot.position.y = 1.65
	add_child(pivot)
	shoulder = SpringArm3D.new()
	shoulder.spring_length = 5.5
	shoulder.collision_mask = 1
	shoulder.margin = 0.25
	shoulder.add_excluded_object(get_rid())
	pivot.add_child(shoulder)
	camera = Camera3D.new()
	camera.fov = 63
	camera.current = true
	shoulder.add_child(camera)

func aim(relative: Vector2) -> void:
	yaw = wrapf(yaw-relative.x*0.004*sensitivity,-PI,PI)
	pitch = clampf(pitch-relative.y*0.004*sensitivity*(-1.0 if invert_vertical else 1.0),-1.03,0.40)

func _physics_process(delta: float) -> void:
	pivot.rotation.y = lerp_angle(pivot.rotation.y,yaw,minf(1,delta*18))
	shoulder.rotation.x = lerp_angle(shoulder.rotation.x,pitch,minf(1,delta*18))
	var grounded := is_on_floor()
	var direction := Vector3(controls.x,0,controls.y).rotated(Vector3.UP,yaw) if enabled else Vector3.ZERO
	_dodge = maxf(0,_dodge-delta)
	_action_left = maxf(0,_action_left-delta)
	if dodge_requested and grounded and enabled and not mounted: _dodge = 0.28
	dodge_requested = false
	var speed := 10.0 if mounted else (12.0 if _dodge>0 else 5.8)
	if _dodge > 0 and direction.length_squared()<0.01: direction = -rig.global_basis.z
	if direction.length_squared()>0.01:
		rig.rotation.y = lerp_angle(rig.rotation.y,atan2(-direction.x,-direction.z),minf(1,delta*14))
		if mounted: mount_rig.rotation.y = rig.rotation.y
	velocity.x = move_toward(velocity.x,direction.x*speed,delta*32)
	velocity.z = move_toward(velocity.z,direction.z*speed,delta*32)
	if mounted and flight_capable:
		var target := 7.0*float(int(ascend)-int(descend)) if enabled else 0.0
		if global_position.y>64 and target>0: target=0
		velocity.y = move_toward(velocity.y,target,delta*21)
	elif grounded and jump_requested and enabled and not mounted: velocity.y=6.2
	else: velocity.y-=19.6*delta
	jump_requested=false
	var impact := velocity.y
	var horizontal_motion := Vector3(velocity.x,0,velocity.z)*delta
	move_and_slide()
	var stopped_by_obstacle := is_on_wall() or Vector2(velocity.x,velocity.z).length_squared()<0.01
	if grounded and enabled and not mounted and stopped_by_obstacle:
		_try_step_up(horizontal_motion)
	if is_on_floor() and not grounded and impact < -11: damaged.emit(fall_damage(impact))
	var gait := Vector2(velocity.x,velocity.z).length()
	rig.animate(delta,0.0 if mounted else gait,_action if _action_left>0 else ("mount" if mounted else "idle"),is_on_floor())
	if mounted: mount_rig.animate(delta,gait,"idle",is_on_floor())
	_step-=delta
	if is_on_floor() and gait>1.5 and _step<=0:
		_step=0.36
		step_taken.emit(global_position)

static func fall_damage(impact: float) -> float:
	return clampf((-impact-11)*5.2,0,150)

func is_safe_respawn(candidate: Vector3) -> bool:
	if not candidate.is_finite() or not is_instance_valid(capsule) or capsule.shape == null:
		return false
	var clearance := PhysicsShapeQueryParameters3D.new()
	clearance.shape = capsule.shape
	clearance.transform = Transform3D(global_basis,candidate+global_basis*capsule.position)
	clearance.collision_mask = collision_mask
	clearance.exclude = [get_rid()]
	clearance.collide_with_areas = false
	clearance.collide_with_bodies = true
	clearance.margin = 0.001
	if not get_world_3d().direct_space_state.intersect_shape(clearance,1).is_empty():
		return false
	var support := PhysicsRayQueryParameters3D.create(
		candidate+Vector3.UP*0.12,
		candidate+Vector3.DOWN*(floor_snap_length+0.12),
		collision_mask,
		[get_rid()]
	)
	support.collide_with_areas = false
	support.collide_with_bodies = true
	var contact := get_world_3d().direct_space_state.intersect_ray(support)
	if contact.is_empty():
		return false
	var normal: Vector3 = contact.get("normal",Vector3.ZERO)
	return normal.length_squared()>0.0 and normal.angle_to(Vector3.UP)<=floor_max_angle

func recover_to(candidate: Vector3, fallback: Vector3) -> bool:
	var candidate_is_safe := is_safe_respawn(candidate)
	var target := candidate if candidate_is_safe else fallback
	if not candidate_is_safe and not is_safe_respawn(fallback):
		return false
	global_position=target
	velocity=Vector3.ZERO
	reset_physics_interpolation()
	return candidate_is_safe

func _try_step_up(horizontal_motion: Vector3) -> void:
	if horizontal_motion.length_squared() < 0.000001 or velocity.y > 0.0:
		return
	var upward := Vector3.UP*MAX_STEP_HEIGHT
	if test_move(global_transform,upward):
		return
	var step_forward: Vector3 = horizontal_motion.normalized()*(float(capsule.shape.get("radius"))+horizontal_motion.length())
	var raised := global_transform.translated(upward)
	if test_move(raised,step_forward):
		return
	global_position+=upward
	move_and_collide(step_forward)
	move_and_collide(Vector3.DOWN*(MAX_STEP_HEIGHT+floor_snap_length))

func perform(action: String, duration: float) -> void:
	_action=action
	_action_left=duration

func try_mount(bp: Dictionary) -> bool:
	if mounted or not is_on_floor(): return false
	return restore_mount(bp)

func restore_mount(bp: Dictionary) -> bool:
	if mounted or bp.get("family") not in ["creature","vehicle"]: return false
	var modes: Array = bp.get("locomotion",[])
	if not modes.has("walk") and not modes.has("fly") and not modes.has("drive"): return false
	mounted=true
	flight_capable=modes.has("fly")
	mount_bp=bp.duplicate(true)
	mount_rig=rig_script.new()
	mount_rig.configure(bp)
	add_child(mount_rig)
	rig.position.y=1.12*float(bp.get("scale",1.0))
	pivot.position.y=2.65
	_resize(0.67,2.65)
	return true

func try_dismount() -> bool:
	if not mounted: return false
	var ray := PhysicsRayQueryParameters3D.create(global_position+Vector3.UP*0.20,global_position-Vector3.UP*0.55,1,[get_rid()])
	if get_world_3d().direct_space_state.intersect_ray(ray).is_empty() or absf(velocity.y)>1.3: return false
	clear_mount()
	return true

func clear_mount() -> void:
	if is_instance_valid(mount_rig):
		remove_child(mount_rig)
		mount_rig.queue_free()
	mount_rig=null
	mount_bp.clear()
	mounted=false
	flight_capable=false
	if is_instance_valid(rig): rig.position.y=0
	if is_instance_valid(pivot): pivot.position.y=1.65
	if is_instance_valid(capsule): _resize(0.35,1.78)

func rebuild_armor(equipment: Dictionary) -> void:
	for node in _armor: node.queue_free()
	_armor.clear()
	for slot in equipment:
		var item := MeshInstance3D.new()
		var mesh := SphereMesh.new()
		mesh.radius=0.26 if slot=="pecho" else 0.17
		mesh.height=mesh.radius*1.1
		var mat := StandardMaterial3D.new()
		mat.albedo_color=Color("#ba9464")
		mat.metallic=0.6
		mesh.material=mat
		item.mesh=mesh
		item.position=Vector3(0,1.15 if slot=="pecho" else (1.69 if slot=="cabeza" else 0.34),-0.14)
		rig.add_child(item)
		_armor.append(item)

func _resize(radius: float, height: float) -> void:
	capsule.shape.radius=radius
	capsule.shape.height=height
	capsule.position.y=height*0.5+0.02


