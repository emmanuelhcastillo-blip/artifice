extends RefCounted
## Reusable animation state controller: works with a named idle, walk and run clip.
## Translation belongs to the owning gameplay controller, not to this class.
const IDLE := 0
const WALK := 1
const RUN := 2
var player: AnimationPlayer
var clips: Array[StringName] = []
var state := -1
var blend_seconds := 0.18
var walk_threshold := 0.12
var run_threshold := 2.0
var hysteresis := 0.12
var walk_reference_speed := 1.1
var run_reference_speed := 2.7
func configure(p: AnimationPlayer, idle: StringName, walk: StringName, run: StringName) -> bool:
    if not is_instance_valid(p) or idle==walk or walk==run or idle==run:
        return false
    for clip in [idle,walk,run]:
        if clip==&"" or not p.has_animation(clip) or p.get_animation(clip).length<=0.0:
            return false
    player=p
    clips.assign([idle,walk,run])
    state=-1
    return update_speed(0.0)
static func choose_state(speed: float, prior: int, walk_at: float, run_at: float, band: float) -> int:
    if not is_finite(speed) or speed<0.0 or walk_at<=0.0 or run_at<=walk_at:
        return IDLE
    var h := clampf(band,0.0,0.45)
    if prior==RUN and speed>=run_at*(1.0-h):
        return RUN
    if speed>=run_at*(1.0+h if prior!=RUN else 1.0):
        return RUN
    if prior==IDLE and speed<walk_at*(1.0+h):
        return IDLE
    if speed<walk_at*(1.0-h):
        return IDLE
    return WALK
func update_speed(speed: float) -> bool:
    if not is_instance_valid(player) or clips.size()!=3 or not is_finite(speed) or speed<0:
        return false
    var next := choose_state(speed,state,walk_threshold,run_threshold,hysteresis)
    var ratio := 1.0
    if next==WALK:
        ratio=clampf(speed/maxf(0.01,walk_reference_speed),0.65,1.5)
    elif next==RUN:
        ratio=clampf(speed/maxf(0.01,run_reference_speed),0.65,1.5)
    if next!=state or not player.is_playing():
        player.play(clips[next],maxf(0.0,blend_seconds),1.0)
        state=next
    player.speed_scale=ratio
    return true

