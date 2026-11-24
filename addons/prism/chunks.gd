extends Node3D
var cache
var observer: Node3D
var cell_size := 32.0
var load_radius := 2
var unload_radius := 3
var max_mount_per_frame := 1
var catalog: Dictionary = {}
var leases: Dictionary = {}
var mounted: Dictionary = {}
var failed: Dictionary = {}
func register_sector(cell: Vector2i, path: String) -> bool:
    if catalog.has(cell) or not path.begins_with("res://"):
        return false
    catalog[cell] = path
    return true
func _process(_delta: float) -> void:
    if not is_instance_valid(cache) or not is_instance_valid(observer) or cell_size <= 0.0:
        return
    var p := to_local(observer.global_position)
    var center := Vector2i(floori(p.x/cell_size),floori(p.z/cell_size))
    var load_distance := maxi(0,load_radius)
    var unload_distance := maxi(load_distance+1,unload_radius)
    for cell in leases.keys():
        var d: Vector2i = cell-center
        if maxi(absi(d.x),absi(d.y)) > unload_distance:
            if mounted.has(cell):
                mounted[cell].queue_free()
                mounted.erase(cell)
            cache.release(leases[cell])
            leases.erase(cell)
            failed.erase(cell)
    for cell in failed.keys():
        var d: Vector2i = cell-center
        if maxi(absi(d.x),absi(d.y)) > unload_distance:
            failed.erase(cell)
    var candidates: Array[Vector2i] = []
    for x in range(-load_distance,load_distance+1):
        for y in range(-load_distance,load_distance+1):
            var cell := center+Vector2i(x,y)
            if catalog.has(cell):
                candidates.append(cell)
    candidates.sort_custom(func(a,b): return (a-center).length_squared() < (b-center).length_squared())
    var mounts := 0
    for cell in candidates:
        if failed.has(cell):
            continue
        if not leases.has(cell):
            if cache.acquire(catalog[cell]):
                leases[cell] = catalog[cell]
            else:
                failed[cell] = true
                continue
        var path: String = leases[cell]
        if cache.state(path) == "failed":
            failed[cell] = true
            continue
        if mounted.has(cell) or mounts >= max_mount_per_frame:
            continue
        var scene := cache.get_resource(path) as PackedScene
        if scene == null:
            if cache.state(path) == "ready":
                failed[cell] = true
            continue
        var node := scene.instantiate()
        if not node is Node3D:
            node.free()
            failed[cell] = true
            continue
        node.position = Vector3(cell.x*cell_size,0,cell.y*cell_size)
        add_child(node)
        mounted[cell] = node
        mounts += 1
func _exit_tree() -> void:
    if is_instance_valid(cache):
        for path in leases.values():
            cache.release(path)
