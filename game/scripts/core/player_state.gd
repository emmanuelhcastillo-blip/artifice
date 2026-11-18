extends RefCounted

const PIECES := {
	"cota":{"name":"Coraza de latón","slot":"pecho","defense":5,"cost":3},
	"visor":{"name":"Visor del Taller","slot":"cabeza","defense":2,"cost":2},
	"grebas":{"name":"Grebas de guardia","slot":"piernas","defense":3,"cost":2}}
var inventory: Array[Dictionary] = []
var equipped: Dictionary = {}
var selected := -1
var hp := 100.0
var max_hp := 100.0
var energy := 85.0
var stamina := 100.0
var materials := 5
var xp := 0
var discoveries: Array[String] = []

func current() -> Dictionary:
	return inventory[selected] if selected >= 0 and selected < inventory.size() else {}

func add(bp: Dictionary, cost: int) -> bool:
	if cost < 0 or cost > energy or inventory.size() >= 40 or bp.is_empty(): return false
	for item in inventory:
		if item.get("id") == bp.get("id"): return false
	energy -= cost
	inventory.append(bp.duplicate(true))
	selected = inventory.size() - 1
	return true

func armor() -> int:
	var value := 0
	for piece in equipped.values(): value += int(PIECES.get(piece,{}).get("defense",0))
	return value

func buy(id: String) -> bool:
	if not PIECES.has(id): return false
	var item: Dictionary = PIECES[id]
	if equipped.has(item.slot) or materials < int(item.cost): return false
	materials -= int(item.cost)
	equipped[item.slot] = id
	return true

func upgrade_health() -> bool:
	if materials < 4 or max_hp >= 160: return false
	materials -= 4
	max_hp += 20
	hp = minf(max_hp,hp + 20)
	return true

func snapshot() -> Dictionary:
	return {"inventory":inventory,"equipped":equipped,"selected":selected,"hp":hp,"max_hp":max_hp,
		"energy":energy,"stamina":stamina,"materials":materials,"xp":xp,"discoveries":discoveries}

func restore(data: Dictionary, validator: Callable) -> void:
	max_hp = clampf(float(data.get("max_hp",100)),100,160)
	hp = clampf(float(data.get("hp",max_hp)),1,max_hp)
	energy = clampf(float(data.get("energy",85)),0,100)
	stamina = clampf(float(data.get("stamina",100)),0,100)
	materials = clampi(int(data.get("materials",5)),0,10000)
	xp = maxi(0,int(data.get("xp",0)))
	inventory.clear()
	var ids := {}
	for item in data.get("inventory",[]):
		if inventory.size() >= 40: break
		if item is Dictionary and validator.call(item).is_empty() and not ids.has(item.id):
			inventory.append(item.duplicate(true))
			ids[item.id] = true
	selected = clampi(int(data.get("selected",-1)),-1,inventory.size()-1)
	equipped.clear()
	for slot in data.get("equipped",{}):
		var piece: Variant = data.equipped[slot]
		if piece is String and PIECES.get(piece,{}).get("slot") == slot: equipped[slot] = piece
	discoveries.clear()
	for zone in data.get("discoveries",[]):
		if zone is String and zone.length() <= 80 and not discoveries.has(zone): discoveries.append(zone)
