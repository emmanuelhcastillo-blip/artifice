extends Node3D

const Art = preload("res://game/art.gd")
const Island = preload("res://game/island.gd")
const Warden = preload("res://game/warden.gd")
const Fusion = preload("res://game/scripts/core/fusion_stats.gd")
const CRATES = preload("res://media/crate/fort.gltf")
const WORKBENCH := Vector2(-15, -11)
const ARCHIVE := Vector2(-19, -6.0)
const GARDEN := Vector2(16, -13.0)
const BEACH := Vector2(18, 15)
const PARTS := [Vector2(-10.5, -9.0), Vector2(-17.0, -16.6)]
const PLATES := [Vector2(15.0, -9.3), Vector2(16.4, -11.8), Vector2(18.1, -14.1)]
const PIECES := ["copper", "glass"]
const NAMES := ["bobina de cobre", "vidrio cantor"]

var game: Node3D
var available: Dictionary = {}
var seals := [false, false, false]
var tuning := 0
var plate_positions: Array[Vector3] = []
var plate_lights: Array[Node3D] = []
var pickups: Array[Node3D] = []
var archive_gate: Node3D
var resonator: Node3D
var warden: CharacterBody3D

func _ready() -> void:
	var stone := Art.material(Color("#64766e"), "stone", 0.15)
	var metal := Art.material(Color("#bf905a"), "stone", 0.52)
	var glass := Art.material(Color("#a0f4da"), "", 0.14, 0.72)
	var dusk := Art.material(Color("#53a495"), "", 0.14, 0.26)
	var kit := CRATES.instantiate()
	var meshes := kit.find_children("*", "MeshInstance3D", true, false)
	if not meshes.is_empty():
		for i in range(5):
			var pile := Art.part(self, meshes[i % meshes.size()].mesh,
				Island.point(Vector2(-12.4 + cos(i * 1.9) * 2.1, -11.3 + sin(i * 1.9) * 2.5)), null)
			pile.scale = Vector3.ONE * (0.72 + 0.15 * i)
			pile.rotation.y = i * 1.34
	kit.free()
	for i in PARTS.size():
		var pickup := Art.crystal(self, Island.point(PARTS[i], 0.56), 0.18, 0.56, metal if i == 0 else glass)
		pickups.append(pickup)
		game._label(self, pickup.position + Vector3.UP * 0.53, NAMES[i].capitalize(), Color("#f3dab1"))
	var forge := Island.point(WORKBENCH)
	Art.box(self, forge + Vector3.UP * 0.45, Vector3(1.8, 0.9, 0.8), stone).create_trimesh_collision()
	Art.ring(self, forge + Vector3.UP * 0.98, 0.69, 0.09, metal)
	resonator = Art.crystal(self, forge + Vector3.UP * 1.29, 0.17, 0.58, glass)
	resonator.hide()
	game._label(self, forge + Vector3.UP * 1.74, "Banco de fusión", Color("#ffdaa1"))

	var mouth := Island.point(ARCHIVE)
	var entrance := Node3D.new()
	add_child(entrance)
	entrance.position = mouth
	for x in [-0.92, 0.92]:
		Art.box(entrance, Vector3(x, 1.2, -0.17), Vector3(0.37, 2.75, 0.52), stone).create_trimesh_collision()
	Art.box(entrance, Vector3(0, 2.63, -0.17), Vector3(2.36, 0.40, 0.6), stone).create_trimesh_collision()
	archive_gate = Art.box(entrance, Vector3(0, 1.22, -0.18), Vector3(1.52, 2.45, 0.18), metal)
	archive_gate.create_trimesh_collision()
	game._label(self, mouth + Vector3.UP * 3.05, "Archivo hundido", Color("#f8ce9a"))

	for i in PLATES.size():
		var at := Island.point(PLATES[i])
		var height := 0.49 + i * 0.47
		var step := Art.cylinder(self, at + Vector3.UP * height * 0.43, 1.36, 1.23, height * 1.13, 8, stone)
		step.create_trimesh_collision()
		var top := at + Vector3.UP * height
		plate_positions.append(top)
		plate_lights.append(Art.ring(self, top + Vector3.UP * 0.025, 1.14, 0.07, dusk))
		for j in range(i + 1):
			Art.crystal(self, top + Vector3(-0.35 + j * 0.35, 0.29, -0.51), 0.095, 0.38, glass)
	game._label(self, plate_positions.back() + Vector3.UP * 1.1, "Agujas de marea", Color("#ddf7c5"))

	warden = Warden.new()
	warden.position = Island.point(BEACH, 0.1)
	add_child(warden)
	game._label(warden, Vector3.UP * 2.38, "Custodio de la sal", Color("#ffca9a"))

func advance(delta: float) -> bool:
	for index in pickups.size():
		if pickups[index].visible:
			pickups[index].rotate_y(delta * 0.87)
	if resonator.visible:
		resonator.rotate_y(delta * 0.64)
	return warden.advance(delta, game.player.position)

func interact() -> bool:
	for i in PIECES.size():
		if not available.has(PIECES[i]) and game._near(Island.point(PARTS[i]), 1.85):
			return _record("material." + PIECES[i], "item.transferred", {"itemId": PIECES[i], "to": game.PLAYER},
				"Recogiste " + NAMES[i] + ".")
	if not available.has("resonator") and game._near(Island.point(WORKBENCH), 2.14):
		if not available.has("copper") or not available.has("glass"):
			game._say("BANCO DE FUSIÓN", "Busca la bobina y el vidrio alrededor del archivo.", 4.0)
			return true
		var stats := Fusion.combine("blend", {"hp": 30, "spd": 0, "dmg": 8}, {"hp": 10, "spd": 0, "dmg": 15})
		return _record("forge", "quest.action", {"recipe": "resonator", "materials": PIECES, "strength": stats.dmg, "durability": stats.hp},
			"Resonador forjado. La puerta del archivo responde a su frecuencia.")
	if not seals[0] and game._near(Island.point(ARCHIVE), 2.13):
		if not available.has("resonator"):
			game._say("ARCHIVO", "La cerradura tiene dos bobinas enfrentadas. Falta un resonador.", 4.0)
			return true
		return _record("echo.0", "item.transferred", {"itemId": "sello", "from": "archive", "to": game.PLAYER},
			"Encontraste el sello del archivo.")
	for i in plate_positions.size():
		if seals[1] or not _on_plate(i):
			continue
		if i != tuning:
			game._say("AGUJAS", "Lee los cristales. Empieza por la plataforma con uno.", 4.0)
			return true
		if i < plate_positions.size() - 1:
			return _record("tune.%d" % i, "quest.action", {"plate": i},
				"Señal %d/3. Salta hasta la plataforma siguiente." % (i + 1))
		return _record("echo.1", "world.changed", {"state": "tuned"}, "Las tres agujas apuntan al faro. Obtuviste la señal.")
	if not seals[2] and game._near(warden.position, 2.65):
		if warden.active:
			game._say("CUSTODIO", "El rojo te avisa. Ataca cuando baje el filo.", 4.0)
			return true
		if seals[0] and seals[1]:
			return _record("echo.2", "quest.action", {"path": "truce"}, "Custodio: Llevas el sello y la señal. Te doy mi palabra.")
		game._say("CUSTODIO", "Tráeme el sello y la señal y te escucharé. Si alzas ese filo, tendrás que sostenerlo.", 6.0)
		return true
	return false

func strike() -> void:
	if not game._near(warden.position, 2.56):
		return
	var flat: Vector3 = warden.position - game.player.position
	game.player.rig.rotation.y = atan2(-flat.x, -flat.z)
	var outcome: String = warden.hit()
	match outcome:
		"began": game._say("CUSTODIO", "Mira el círculo. Cuando desaparezca, tendrás un instante.", 4.0)
		"blocked": game._pulse(warden.position + Vector3.UP * 0.86, Color("#9faaba"), 0.35)
		"struck", "defeated":
			game._pulse(warden.position + Vector3.UP * 0.86, Color("#ffca8b"), 0.61)
			game._sound("hit")
			if outcome == "defeated":
				_record("echo.2", "combat.resolved", {"path": "duel", "target": "warden"}, "Ganaste el permiso del custodio.")

func caption() -> String:
	for i in PIECES.size():
		if not available.has(PIECES[i]) and game._near(Island.point(PARTS[i]), 1.85):
			return "Recoger " + NAMES[i]
	if not available.has("resonator") and game._near(Island.point(WORKBENCH), 2.14):
		return "Usar el banco de fusión"
	if not seals[0] and game._near(Island.point(ARCHIVE), 2.13):
		return "Abrir archivo"
	for i in plate_positions.size():
		if not seals[1] and _on_plate(i):
			return "Sintonizar aguja %d" % (i + 1)
	if not seals[2] and game._near(warden.position, 2.65):
		return "Hablar con el custodio"
	return ""

func map_points() -> Array[Dictionary]:
	var points: Array[Dictionary] = []
	if not seals[0]:
		for i in PIECES.size():
			if not available.has(PIECES[i]):
				points.append({"pos": PARTS[i], "active": false})
		points.append({"pos": ARCHIVE if available.has("resonator") else WORKBENCH, "active": true})
	if not seals[1]:
		points.append({"pos": GARDEN, "active": true})
	if not seals[2]:
		points.append({"pos": BEACH, "active": true})
	return points

func _on_plate(index: int) -> bool:
	var point := plate_positions[index]
	var position_delta: Vector3 = game.player.position - point
	return Vector2(position_delta.x, position_delta.z).length_squared() < 1.33 and absf(position_delta.y) < 0.28

func _record(id: String, type: String, facts: Dictionary, line: String) -> bool:
	if not game._event(id, type, [], facts):
		return false
	replay_event(id, facts)
	game._say("NERIA", line, 5.0)
	game._sound("echo")
	game._save_game()
	return true

func replay_event(id: String, facts: Dictionary) -> void:
	match id:
		"material.copper", "material.glass":
			var piece := id.get_slice(".", 1)
			available[piece] = true
			pickups[PIECES.find(piece)].hide()
		"forge":
			available["resonator"] = true
			resonator.show()
		"echo.0":
			seals[0] = true
			archive_gate.position.y = -2.3
		"tune.0", "tune.1", "echo.1":
			var index := 2 if id == "echo.1" else int(id.get_slice(".", 1))
			plate_lights[index].material_override = Art.material(Color("#d9ffb4"), "", 0.0, 0.75)
			tuning = maxi(tuning, index + 1)
			seals[1] = tuning == 3
		"echo.2":
			seals[2] = true
			if facts.get("path") == "truce":
				warden.stand_down()
			else:
				warden.disarm()
