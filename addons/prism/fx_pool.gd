extends Node3D
## Fixed emitter pool. Returns false when capacity is exhausted; never allocates on trigger.
var emitters: Array[GPUParticles3D] = []
var capacity := 8
var busy: Dictionary = {}
func _ready() -> void:
    var process := ParticleProcessMaterial.new()
    process.direction = Vector3.UP
    process.spread = 80.0
    process.initial_velocity_min = 1.0
    process.initial_velocity_max = 4.0
    process.gravity = Vector3(0,-2,0)
    process.scale_min = 0.3
    process.scale_max = 1.0
    var mesh := SphereMesh.new()
    mesh.radius = 0.06
    mesh.height = 0.12
    mesh.radial_segments = 8
    mesh.rings = 4
    var mat := StandardMaterial3D.new()
    mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
    mat.albedo_color = Color("69ddff")
    mesh.material = mat
    for i in range(clampi(capacity,1,32)):
        var emitter := GPUParticles3D.new()
        emitter.emitting = false
        emitter.one_shot = true
        emitter.explosiveness = 0.85
        emitter.amount = 48
        emitter.lifetime = 0.9
        emitter.process_material = process
        emitter.draw_pass_1 = mesh
        emitter.visibility_aabb = AABB(Vector3(-5,-5,-5),Vector3(10,10,10))
        add_child(emitter)
        emitters.append(emitter)
        emitter.finished.connect(_on_finished.bind(emitter.get_instance_id()))
func burst(position_world: Vector3) -> bool:
    for emitter in emitters:
        var id := emitter.get_instance_id()
        if not busy.has(id):
            busy[id] = true
            emitter.global_position = position_world
            emitter.restart()
            emitter.emitting = true
            return true
    return false
func _on_finished(id: int) -> void:
    busy.erase(id)
