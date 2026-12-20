extends RefCounted
## Checksummed versioned envelopes, atomic replacement, previous valid backup.
const LIMIT := 4000000

static func _parse_dictionary(contents: String) -> Dictionary:
	var parser := JSON.new()
	if parser.parse(contents) != OK:
		return {}
	return parser.data if parser.data is Dictionary else {}

static func _read(path: String) -> Dictionary:
	if not FileAccess.file_exists(path): return {}
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null or file.get_length() > LIMIT: return {}
	var data := _parse_dictionary(file.get_as_text())
	if data.is_empty() or data.get("schema") != 1: return {}
	var payload: Variant = data.get("payload")
	if not payload is String or payload.sha256_text() != data.get("sha256"): return {}
	return _parse_dictionary(payload)

static func read_slot(slot: int) -> Dictionary:
	if slot < 1 or slot > 3: return {}
	var base := "user://artifice_%d" % slot
	var primary := _read(base + ".json")
	return primary if not primary.is_empty() else _read(base + ".bak")

static func write_slot(slot: int, data: Dictionary) -> Error:
	if slot < 1 or slot > 3 or data.is_empty(): return ERR_INVALID_PARAMETER
	var base := "user://artifice_%d" % slot
	var payload := JSON.stringify(data)
	if payload.to_utf8_buffer().size() > LIMIT / 2: return ERR_OUT_OF_MEMORY
	var file := FileAccess.open(base + ".tmp", FileAccess.WRITE)
	if file == null: return FileAccess.get_open_error()
	file.store_string(JSON.stringify({"schema":1,"payload":payload,"sha256":payload.sha256_text()}))
	file.flush()
	var error := file.get_error()
	file.close()
	if error != OK or _read(base + ".tmp").is_empty(): return ERR_FILE_CANT_WRITE
	if FileAccess.file_exists(base + ".json"):
		if not _read(base + ".json").is_empty():
			error = DirAccess.rename_absolute(base + ".json", base + ".bak")
		else:
			error = DirAccess.remove_absolute(base + ".json")
		if error != OK: return error
	return DirAccess.rename_absolute(base + ".tmp", base + ".json")

static func delete_slot(slot: int) -> void:
	if slot < 1 or slot > 3: return
	for suffix in [".json", ".bak", ".tmp"]:
		var path := "user://artifice_%d%s" % [slot,suffix]
		if FileAccess.file_exists(path): DirAccess.remove_absolute(path)

