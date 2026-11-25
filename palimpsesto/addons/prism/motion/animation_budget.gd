extends Node
## Opt-in visual-only animation scheduling. Never register gameplay event tracks,
## root motion, hitboxes, physics callbacks or authoritative combat animation.
## Critical visuals are updated each frame; noncritical work has a fair deadline budget.
const RATES = [[30.0,15.0,8.0,4.0],[45.0,20.0,10.0,5.0],[60.0,30.0,15.0,8.0],[60.0,45.0,20.0,10.0]]
var profile := 2
var observer: Node3D
var max_background_updates := 32
var entries: Dictionary = {}
var last_updates := 0
var last_critical_updates := 0
var last_due := 0
var total_updates := 0
var clock := 0.0
static func frequency(distance: float, quality: int) -> float:
    var tier := 0
    if distance>=40.0:
        tier=3
    elif distance>=20.0:
        tier=2
    elif distance>=8.0:
        tier=1
    return RATES[clampi(quality,0,3)][tier]
func register_visual(player: AnimationPlayer, anchor: Node3D, critical: bool = false) -> bool:
    if not is_instance_valid(player) or not is_instance_valid(anchor) or not player.is_inside_tree() or not anchor.is_inside_tree():
        return false
    var id := player.get_instance_id()
    if entries.has(id) or player.callback_mode_process==AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL:
        return false
    entries[id]={"player":weakref(player),"anchor":weakref(anchor),"original_mode":player.callback_mode_process,"critical":critical,"last":clock,"updates":0}
    player.callback_mode_process=AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
    return true
func set_critical(player: AnimationPlayer, value: bool) -> bool:
    if not is_instance_valid(player) or not entries.has(player.get_instance_id()):
        return false
    entries[player.get_instance_id()].critical=value
    return true
func unregister_visual(player: AnimationPlayer) -> void:
    if is_instance_valid(player):
        restore(player.get_instance_id())
func restore(id: int) -> void:
    if not entries.has(id):
        return
    var entry: Dictionary = entries[id]
    var player := entry.player.get_ref() as AnimationPlayer
    if is_instance_valid(player):
        player.callback_mode_process=entry.original_mode
    entries.erase(id)
func advance_entry(id: int) -> void:
    if not entries.has(id):
        return
    var e: Dictionary=entries[id]
    var player:=e.player.get_ref() as AnimationPlayer
    if not is_instance_valid(player):
        entries.erase(id)
        return
    var elapsed: float=maxf(0.0,clock-float(e.last))
    # Mark before calling into animation: callbacks may unregister/free an entry.
    e.last=clock
    e.updates=int(e.updates)+1
    last_updates+=1
    total_updates+=1
    if player.is_playing() and elapsed>0.0:
        player.advance(elapsed)
func tick(delta: float) -> void:
    if not is_finite(delta) or delta<=0.0:
        return
    clock+=delta
    last_updates=0
    last_critical_updates=0
    last_due=0
    var due: Array[Dictionary]=[]
    for id in entries.keys():
        var e: Dictionary=entries[id]
        var player:=e.player.get_ref() as AnimationPlayer
        var anchor:=e.anchor.get_ref() as Node3D
        if not is_instance_valid(player) or not is_instance_valid(anchor) or not player.is_inside_tree() or not anchor.is_inside_tree():
            restore(id)
            continue
        if not player.is_playing():
            e.last=clock
            continue
        # Without a camera, preserve visual behavior rather than guessing distance.
        if e.critical or not is_instance_valid(observer):
            advance_entry(id)
            last_critical_updates+=1
            continue
        var distance:=observer.global_position.distance_to(anchor.global_position)
        var interval:=1.0/frequency(distance,profile)
        var deadline: float=float(e.last)+interval
        if clock+0.0000001>=deadline:
            due.append({"id":id,"deadline":deadline})
    last_due=due.size()
    # Earliest deadline first prevents a permanent near-character monopoly.
    due.sort_custom(func(a:Dictionary,b:Dictionary): return a.id<b.id if a.deadline==b.deadline else a.deadline<b.deadline)
    for i in range(mini(maxi(1,max_background_updates),due.size())):
        advance_entry(int(due[i].id))
func stats(player: AnimationPlayer) -> Dictionary:
    if not is_instance_valid(player) or not entries.has(player.get_instance_id()):
        return {}
    var e:Dictionary=entries[player.get_instance_id()]
    return {"updates":e.updates,"pending_seconds":maxf(0.0,clock-float(e.last)),"critical":e.critical}
func _process(delta: float) -> void:
    tick(delta)
func _exit_tree() -> void:
    for id in entries.keys():
        restore(id)

