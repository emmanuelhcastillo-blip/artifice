extends Node
signal loaded(path: String, resource: Resource)
signal failed(path: String, reason: String)
var max_inflight := 2
var max_cached_unused := 12
var entries: Dictionary = {}
var pending: Array[String] = []
var inflight: Array[String] = []
func acquire(path: String) -> bool:
    if not path.begins_with("res://") or not ResourceLoader.exists(path):
        return false
    if entries.has(path):
        entries[path].refs += 1
        entries[path].touch = Time.get_ticks_msec()
        return true
    entries[path] = {"refs":1,"resource":null,"state":"queued","touch":Time.get_ticks_msec()}
    pending.append(path)
    return true
func release(path: String) -> void:
    if not entries.has(path):
        return
    entries[path].refs = maxi(0,entries[path].refs-1)
    entries[path].touch = Time.get_ticks_msec()
func get_resource(path: String) -> Resource:
    if entries.has(path) and entries[path].state == "ready":
        return entries[path].resource as Resource
    return null
func state(path: String) -> String:
    return str(entries[path].state) if entries.has(path) else "absent"
func _process(_delta: float) -> void:
    for path in inflight.duplicate():
        var status := ResourceLoader.load_threaded_get_status(path)
        if status == ResourceLoader.THREAD_LOAD_LOADED:
            var asset := ResourceLoader.load_threaded_get(path)
            inflight.erase(path)
            if asset == null:
                mark_failed(path,"Empty resource")
            else:
                entries[path].resource = asset
                entries[path].state = "ready"
                loaded.emit(path,asset)
        elif status == ResourceLoader.THREAD_LOAD_FAILED or status == ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
            inflight.erase(path)
            mark_failed(path,"Threaded load failed")
    while inflight.size() < max_inflight and not pending.is_empty():
        var path: String = pending.pop_front()
        if entries[path].refs == 0:
            entries.erase(path)
            continue
        var error := ResourceLoader.load_threaded_request(path,"",false,ResourceLoader.CACHE_MODE_REUSE)
        if error != OK:
            mark_failed(path,error_string(error))
            continue
        entries[path].state = "loading"
        inflight.append(path)
    trim()
func mark_failed(path: String, reason: String) -> void:
    entries[path].state = "failed"
    failed.emit(path,reason)
func trim() -> void:
    var unused: Array[String] = []
    for path in entries:
        var e: Dictionary = entries[path]
        if e.refs == 0 and e.state == "failed":
            unused.push_front(path)
        elif e.refs == 0 and e.state == "ready":
            unused.append(path)
    unused.sort_custom(func(a,b): return entries[a].touch < entries[b].touch)
    for path in unused.duplicate():
        if entries[path].state == "failed":
            entries.erase(path)
            unused.erase(path)
    while unused.size() > max_cached_unused:
        entries.erase(unused.pop_front())
func stats() -> Dictionary:
    return {"entries":entries.size(),"queued":pending.size(),"loading":inflight.size()}
