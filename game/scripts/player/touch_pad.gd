extends Control
signal displaced(direction: Vector2)
var finger := -1
var offset := Vector2.ZERO

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP

func _draw() -> void:
	var center := size * 0.5
	draw_circle(center, size.x * 0.46, Color(0.1,0.19,0.17,0.7))
	draw_arc(center,size.x*0.46,0,TAU,48,Color(0.6,0.88,0.76,0.45),2,true)
	draw_circle(center + offset * size.x * 0.30,size.x*0.19,Color(0.7,0.92,0.81,0.6))

func _gui_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed and finger < 0:
			finger = event.index
			_update(event.position)
		elif not event.pressed and event.index == finger: reset()
		accept_event()
	elif event is InputEventScreenDrag and event.index == finger:
		_update(event.position)
		accept_event()
	elif event is InputEventMouseButton:
		if event.pressed:
			finger = -2
			_update(event.position)
		else: reset()
		accept_event()
	elif event is InputEventMouseMotion and finger == -2:
		_update(event.position)
		accept_event()

func _update(at: Vector2) -> void:
	offset = ((at-size*0.5)/(size.x*0.3)).limit_length()
	displaced.emit(offset)
	queue_redraw()

func reset() -> void:
	finger = -1
	offset = Vector2.ZERO
	displaced.emit(offset)
	queue_redraw()
