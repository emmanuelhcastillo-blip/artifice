extends SceneTree
## Deterministic persistence fault matrix. Uses only slot 1 in this isolated project.

const SaveStore = preload("res://game/scripts/core/save_store.gd")
const CYCLES := 100

var failures: Array[String] = []
var metrics := {
	"valid": 0,
	"generations": 0,
	"truncated_primary": 0,
	"interrupted_temp": 0,
	"oversized": 0,
	"transition_failure": 0,
}

func _base() -> String:
	return "user://artifice_1"

func _remove_directory(path: String) -> void:
	if DirAccess.dir_exists_absolute(path):
		var error := DirAccess.remove_absolute(path)
		if error != OK:
			failures.append("cleanup directory %s: %s" % [path, error])

func _clean() -> void:
	SaveStore.delete_slot(1)
	for suffix in [".json", ".bak", ".tmp"]:
		_remove_directory(_base() + suffix)

func _write_text(path: String, contents: String) -> Error:
	var file := FileAccess.open(path, FileAccess.WRITE)
	if file == null:
		return FileAccess.get_open_error()
	file.store_string(contents)
	file.flush()
	var error := file.get_error()
	file.close()
	return error

func _expect(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)

func _same_state(actual: Dictionary, expected: Dictionary) -> bool:
	return actual.get("route") == expected.get("route") and actual.get("cycle") == expected.get("cycle")

func _initialize() -> void:
	_clean()

	for cycle in range(CYCLES):
		_clean()
		var state := {"route":"valid", "cycle":cycle}
		_expect(SaveStore.write_slot(1, state) == OK, "valid write %d" % cycle)
		_expect(_same_state(SaveStore.read_slot(1), state), "valid read %d" % cycle)
		metrics.valid += 1

	for cycle in range(CYCLES):
		_clean()
		for generation in range(1, 4):
			_expect(SaveStore.write_slot(1, {"route":"generation", "cycle":cycle, "generation":generation}) == OK,
				"generation write %d/%d" % [cycle, generation])
		_expect(SaveStore.read_slot(1).get("generation") == 3, "generation primary %d" % cycle)
		_expect(SaveStore._read(_base() + ".bak").get("generation") == 2, "generation backup %d" % cycle)
		metrics.generations += 1

	for cycle in range(CYCLES):
		_clean()
		var previous := {"route":"backup", "cycle":cycle, "generation":1}
		_expect(SaveStore.write_slot(1, previous) == OK, "backup seed %d" % cycle)
		_expect(SaveStore.write_slot(1, {"route":"primary", "cycle":cycle, "generation":2}) == OK, "primary seed %d" % cycle)
		_expect(_write_text(_base() + ".json", "{truncated") == OK, "truncate primary %d" % cycle)
		_expect(_same_state(SaveStore.read_slot(1), previous), "backup recovery %d" % cycle)
		metrics.truncated_primary += 1

	for cycle in range(CYCLES):
		_clean()
		var current := {"route":"interrupted", "cycle":cycle}
		_expect(SaveStore.write_slot(1, current) == OK, "interrupted seed %d" % cycle)
		_expect(_write_text(_base() + ".tmp", "{partial") == OK, "interrupted temp %d" % cycle)
		_expect(_same_state(SaveStore.read_slot(1), current), "interrupted recovery %d" % cycle)
		metrics.interrupted_temp += 1

	var oversized := {"route":"oversized", "blob":"x".repeat(SaveStore.LIMIT / 2 + 1)}
	for cycle in range(CYCLES):
		_clean()
		var current := {"route":"before_oversized", "cycle":cycle}
		_expect(SaveStore.write_slot(1, current) == OK, "oversized seed %d" % cycle)
		_expect(SaveStore.write_slot(1, oversized) == ERR_OUT_OF_MEMORY, "oversized rejection %d" % cycle)
		_expect(_same_state(SaveStore.read_slot(1), current), "oversized preservation %d" % cycle)
		metrics.oversized += 1

	for cycle in range(CYCLES):
		_clean()
		var current := {"route":"before_transition_failure", "cycle":cycle}
		_expect(SaveStore.write_slot(1, current) == OK, "transition seed %d" % cycle)
		_expect(DirAccess.make_dir_absolute(_base() + ".bak") == OK, "transition obstacle %d" % cycle)
		var error := SaveStore.write_slot(1, {"route":"must_not_replace", "cycle":cycle})
		_expect(error != OK, "transition error %d" % cycle)
		_expect(_same_state(SaveStore.read_slot(1), current), "transition preservation %d" % cycle)
		_remove_directory(_base() + ".bak")
		metrics.transition_failure += 1

	_clean()
	print("T02_07_SAVE_MATRIX cycles=%d metrics=%s failures=%d user=%s" % [CYCLES, metrics, failures.size(), OS.get_user_data_dir()])
	for failure in failures:
		push_error(failure)
	quit(0 if failures.is_empty() else 1)
