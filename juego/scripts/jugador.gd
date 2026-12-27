extends CharacterBody3D
## Jugador en primera persona: caminar, correr, saltar, subir escalones de acera.

const VEL_CAMINAR := 4.2
const VEL_CORRER := 7.0
const IMPULSO_SALTO := 5.4
const GRAVEDAD := 16.0
const ACEL_SUELO := 14.0
const ACEL_AIRE := 3.0
const ALTO := 1.75
const RADIO := 0.33
const OJOS := 1.62
const ESCALON_MAX := 0.36
const SENS_BASE := 0.0032

var tactil: Node = null            # controles táctiles (tactil.gd)
var activo := true
var punto_inicio := Vector3.ZERO

var cabeza: Node3D
var camara: Camera3D
var _cabeceo := 0.0
var _t_paso := 0.0
var _pide_salto := false
var _mouse_mirar := Vector2.ZERO


func _ready() -> void:
	add_to_group("jugador")
	var forma := CapsuleShape3D.new()
	forma.radius = RADIO
	forma.height = ALTO
	var col := CollisionShape3D.new()
	col.shape = forma
	col.position.y = ALTO / 2.0
	add_child(col)

	cabeza = Node3D.new()
	cabeza.position.y = OJOS
	add_child(cabeza)
	camara = Camera3D.new()
	camara.near = 0.05
	camara.fov = Ajustes.campo_vision
	cabeza.add_child(camara)

	floor_max_angle = deg_to_rad(46.0)
	floor_snap_length = 0.45
	floor_stop_on_slope = true
	safe_margin = 0.02
	punto_inicio = global_position
	Ajustes.cambiado.connect(func(): camara.fov = Ajustes.campo_vision)


func conectar_tactil(t: Node) -> void:
	tactil = t
	t.saltar.connect(func(): _pide_salto = true)


func _unhandled_input(e: InputEvent) -> void:
	# teclado y ratón para probar en computadora
	if e is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		_mouse_mirar += (e as InputEventMouseMotion).relative
	elif e is InputEventKey and e.pressed and (e as InputEventKey).keycode == KEY_SPACE:
		_pide_salto = true


func _physics_process(delta: float) -> void:
	if not activo:
		return
	_girar(delta)

	var entrada := Vector2.ZERO
	var corre := false
	if tactil:
		entrada = tactil.mover
		corre = tactil.corriendo
	var teclado := Input.get_vector("ui_left", "ui_right", "ui_down", "ui_up")
	if teclado.length() > 0.1:
		entrada = teclado
	corre = corre or Input.is_key_pressed(KEY_SHIFT)

	var base := global_transform.basis
	var adelante := -base.z
	var derecha := base.x
	var dir := (derecha * entrada.x + adelante * entrada.y)
	dir.y = 0.0
	var fuerza: float = min(1.0, entrada.length())
	if dir.length() > 0.001:
		dir = dir.normalized()
	var vel_obj := dir * fuerza * (VEL_CORRER if corre else VEL_CAMINAR)

	var en_suelo := is_on_floor()
	var acel := ACEL_SUELO if en_suelo else ACEL_AIRE
	var horizontal := Vector3(velocity.x, 0, velocity.z).lerp(vel_obj, clamp(acel * delta, 0.0, 1.0))
	velocity.x = horizontal.x
	velocity.z = horizontal.z

	if en_suelo:
		if _pide_salto:
			velocity.y = IMPULSO_SALTO
	else:
		velocity.y -= GRAVEDAD * delta
	_pide_salto = false

	var antes := global_position
	move_and_slide()
	if en_suelo and is_on_wall() and vel_obj.length() > 0.5:
		_intentar_escalon(antes, dir * 0.18)

	_balanceo(delta, en_suelo, horizontal.length(), corre)

	if global_position.y < -40.0:
		global_position = punto_inicio
		velocity = Vector3.ZERO


func _intentar_escalon(antes: Vector3, avance: Vector3) -> void:
	# sube bordillos y escalones de hasta 36 cm sin tener que saltar
	var t := global_transform
	t.origin = antes
	for alto in [0.2, ESCALON_MAX]:
		var arriba: Vector3 = Vector3.UP * float(alto)
		if test_move(t, arriba):
			continue
		var t2 := t.translated(arriba)
		if test_move(t2, avance):
			continue
		global_position = antes + arriba + avance
		apply_floor_snap()
		return


func _girar(_delta: float) -> void:
	var px := Vector2.ZERO
	if tactil:
		px += tactil.leer_mirar()
	px += _mouse_mirar * 0.6
	_mouse_mirar = Vector2.ZERO
	if px == Vector2.ZERO:
		return
	var s := SENS_BASE * Ajustes.sensibilidad
	rotate_y(-px.x * s)
	var signo := -1.0 if Ajustes.invertir_y else 1.0
	_cabeceo = clamp(_cabeceo - px.y * s * signo, deg_to_rad(-85), deg_to_rad(85))
	cabeza.rotation.x = _cabeceo


func _balanceo(delta: float, en_suelo: bool, rapidez: float, corre: bool) -> void:
	# movimiento de cabeza suave al caminar, nada brusco
	var y_obj := OJOS
	if en_suelo and rapidez > 0.6:
		_t_paso += delta * rapidez * 1.9
		y_obj += sin(_t_paso * 2.0) * 0.03
		cabeza.position.x = cos(_t_paso) * 0.02
	else:
		cabeza.position.x = lerp(cabeza.position.x, 0.0, 8.0 * delta)
	cabeza.position.y = lerp(cabeza.position.y, y_obj, 10.0 * delta)
	var fov_obj := Ajustes.campo_vision + (5.0 if corre and rapidez > 5.0 else 0.0)
	camara.fov = lerp(camara.fov, fov_obj, 6.0 * delta)
