extends Node3D
## Physics-lab silhouette. An authored rig can implement configure and animate instead.

var _color := Color.WHITE
var _legs: Array[MeshInstance3D] = []
var _phase := 0.0

func configure(blueprint: Dictionary) -> void:
	_color = Color.from_string(str(blueprint.get("color", "")), Color("#82bcab"))

func _ready() -> void:
	_part(Vector3(0.55, 0.66, 0.36), Vector3(0, 1.08, 0), _color)
	_part(Vector3(0.34, 0.32, 0.32), Vector3(0, 1.57, -0.04), Color("#dde6dc"))
	_part(Vector3(0.28, 0.09, 0.04), Vector3(0, 1.60, -0.21), Color("#284855"))
	for side in [-1, 1]:
		_part(Vector3(0.16, 0.52, 0.18), Vector3(side * 0.36, 1.07, 0), _color.darkened(0.15))
		_legs.append(_part(Vector3(0.20, 0.72, 0.23), Vector3(side * 0.15, 0.38, 0), Color("#284855")))

func animate(delta: float, gait: float, _action: String, grounded: bool) -> void:
	_phase = fposmod(_phase + delta * gait * 2.0, TAU)
	var stride := sin(_phase) * minf(gait * 0.07, 0.33) if grounded else 0.0
	_legs[0].rotation.x = stride
	_legs[1].rotation.x = -stride

func _part(size: Vector3, center: Vector3, color: Color) -> MeshInstance3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	var mesh := BoxMesh.new()
	mesh.size = size
	mesh.material = material
	var part := MeshInstance3D.new()
	part.mesh = mesh
	part.position = center
	add_child(part)
	return part
