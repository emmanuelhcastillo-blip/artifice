extends RefCounted
## Fixed, comparable Android rendering profiles for the Palimpsesto route.

const OUTPUT_SIZE := Vector2i(1280, 720)
const PROFILES := [
	{
		"id": "balanced_30",
		"target_fps": 30,
		"render_scale": 0.75,
		"output_size": OUTPUT_SIZE,
	},
	{
		"id": "quality_60",
		"target_fps": 60,
		"render_scale": 1.0,
		"output_size": OUTPUT_SIZE,
	},
]

static func apply(viewport: Viewport, profile: Dictionary) -> Dictionary:
	var window := viewport.get_window()
	window.content_scale_size = profile["output_size"]
	window.content_scale_aspect = Window.CONTENT_SCALE_ASPECT_KEEP
	viewport.scaling_3d_mode = Viewport.SCALING_3D_MODE_BILINEAR
	viewport.scaling_3d_scale = float(profile["render_scale"])
	Engine.max_fps = int(profile["target_fps"])
	return describe(viewport, profile)

static func describe(viewport: Viewport, profile: Dictionary) -> Dictionary:
	var output := Vector2i(viewport.get_visible_rect().size.round())
	var scale := float(profile["render_scale"])
	var internal := Vector2i(roundi(output.x * scale), roundi(output.y * scale))
	var surface := DisplayServer.window_get_size()
	return {
		"profile": profile["id"],
		"target_fps": int(profile["target_fps"]),
		"render_scale": scale,
		"scaling_mode": "bilinear",
		"configured_output_width": int(profile["output_size"].x),
		"configured_output_height": int(profile["output_size"].y),
		"output_width": output.x,
		"output_height": output.y,
		"internal_3d_width": internal.x,
		"internal_3d_height": internal.y,
		"surface_width": surface.x,
		"surface_height": surface.y,
	}

static func validate() -> void:
	assert(PROFILES.size() == 2)
	var ids := {}
	for profile in PROFILES:
		var id := String(profile["id"])
		assert(not id.is_empty())
		assert(not ids.has(id))
		ids[id] = true
		assert(int(profile["target_fps"]) > 0)
		assert(float(profile["render_scale"]) > 0.0)
		assert(float(profile["render_scale"]) <= 1.0)
		assert(profile["output_size"] == OUTPUT_SIZE)
