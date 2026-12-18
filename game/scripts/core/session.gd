extends Node3D

const TouchPad = preload("res://game/scripts/player/touch_pad.gd")
const NexusHost = preload("res://game/scripts/core/nexus_host.gd")
const WORLD_ID := "halito"
const PLAYER_ID := "traveler"
const ITEM_ID := "taller.fragmento"
const KEEPER_ID := "keeper"
const BYSTANDER_ID := "bystander"
const REACH := 2.0

signal gameplay_event(event: Dictionary)

@onready var player = $Traveler
@onready var fragment: MeshInstance3D = $Fragment
@onready var keeper: MeshInstance3D = $Keeper
@onready var hud: CanvasLayer = $HUD
@onready var objective: Label = $HUD/Objective

var _tick := 0
var _item_owner := "ground"
var _movement := Vector2.ZERO
var _checkpoint := Vector3.ZERO
var _fallback_checkpoint := Vector3.ZERO
var _look_finger := -1
var nexus := NexusHost.new()

func _ready() -> void:
	_checkpoint = player.global_position
	_fallback_checkpoint = _checkpoint
	player.enabled = true
	var pad := TouchPad.new()
	pad.name = "TouchPad"
	hud.add_child(pad)
	pad.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT)
	pad.offset_left = 24
	pad.offset_right = 148
	pad.offset_top = -148
	pad.offset_bottom = -24
	pad.displaced.connect(func(direction: Vector2) -> void: _movement = direction)
	$HUD/Jump.pressed.connect(request_jump)
	$HUD/Interact.pressed.connect(try_interact)
	nexus.configure(WORLD_ID, [PLAYER_ID, KEEPER_ID, BYSTANDER_ID])
	nexus.bind_gestures(KEEPER_ID, $Keeper/AnimationPlayer, {"acknowledge": "nod"})
	gameplay_event.connect(_advance_story)

func _physics_process(_delta: float) -> void:
	_tick += 1
	if not player.global_position.is_finite() or player.global_position.y < -12.0:
		player.recover_to(_checkpoint,_fallback_checkpoint)
	var keys := Vector2(
		int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)),
		int(Input.is_physical_key_pressed(KEY_S)) - int(Input.is_physical_key_pressed(KEY_W))
	)
	player.controls = (_movement + keys).limit_length()

func set_checkpoint(candidate: Vector3) -> bool:
	if not player.is_safe_respawn(candidate):
		return false
	_checkpoint=candidate
	return true

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch and not event.pressed and event.index == _look_finger:
		_look_finger = -1

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch and event.pressed and _look_finger == -1:
		if event.position.x >= get_viewport().get_visible_rect().size.x * 0.5:
			_look_finger = event.index
	elif event is InputEventScreenDrag and event.index == _look_finger:
		player.aim(event.relative)
		get_viewport().set_input_as_handled()
	elif event is InputEventMouseMotion and (event.button_mask & MOUSE_BUTTON_MASK_RIGHT) != 0:
		player.aim(event.relative)
		get_viewport().set_input_as_handled()

func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	match event.physical_keycode:
		KEY_SPACE:
			request_jump()
		KEY_E:
			try_interact()

func request_jump() -> void:
	player.jump_requested = true

func try_interact() -> bool:
	if _item_owner == "ground" and _in_reach(fragment):
		_item_owner = PLAYER_ID
		fragment.hide()
		objective.text = "Lleva el fragmento al guardián."
		_emit_transfer("ground", PLAYER_ID, [])
		return true
	if _item_owner == PLAYER_ID and _in_reach(keeper):
		_item_owner = KEEPER_ID
		objective.text = "El guardián recibió el fragmento."
		_emit_transfer(PLAYER_ID, KEEPER_ID, [KEEPER_ID])
		return true
	return false

func _in_reach(target: Node3D) -> bool:
	return player.global_position.distance_squared_to(target.global_position) <= REACH * REACH

func _emit_transfer(from: String, to: String, witnesses: Array) -> void:
	gameplay_event.emit({
		"schema": "nexus.event", "version": 1, "source": "artifice",
		"worldId": WORLD_ID, "id": "%s:%s:%s" % [WORLD_ID, ITEM_ID, to],
		"type": "item.transferred", "tick": _tick, "actor": PLAYER_ID,
		"witnesses": witnesses, "facts": {"itemId": ITEM_ID, "from": from, "to": to},
	})

func _advance_story(event: Dictionary) -> void:
	if nexus.ingest(event) != "accepted" or event["facts"]["to"] != KEEPER_ID:
		return
	var event_id: String = event["id"]
	if nexus.remembers(KEEPER_ID, event_id):
		objective.text = "Guardián: Guardaré tu fragmento hasta que vuelvas."
		nexus.request_gesture(KEEPER_ID, event_id, "acknowledge")

