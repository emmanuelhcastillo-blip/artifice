#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
export XDG_DATA_HOME="$work/data"
save_dir="$XDG_DATA_HOME/godot/app_userdata/Palimpsesto · La Marea de Vidrio"
mkdir -p "$save_dir"
printf 'benchmark-must-not-replace-this-checkpoint\n' > "$save_dir/palimpsesto.json"
cp "$save_dir/palimpsesto.json" "$work/before.json"
timeout 45s "${GODOT_BIN:-godot}" --headless --path "$project_dir" --fixed-fps 60 \
  res://profiling/route.tscn -- --verify-profile > "$work/route.log" 2>&1 || { cat "$work/route.log"; exit 1; }
if grep -Eq 'SCRIPT ERROR:|(^|[[:space:]])ERROR:' "$work/route.log"; then
  cat "$work/route.log"
  exit 1
fi
cmp "$work/before.json" "$save_dir/palimpsesto.json"
test ! -e "$save_dir/palimpsesto.json.bak"
python3 - "$work/route.log" <<'PY'
import json
import sys

with open(sys.argv[1], encoding="utf-8") as log:
    records = [json.loads(line) for line in log if line.startswith("{")]
stages = {}
for entry in records:
    if entry["kind"] == "stage":
        stages.setdefault(entry["cycle"], []).append(
            (entry["name"], entry["from"], entry["tick"], entry["echoes"])
        )
combat = [(entry["cycle"], entry["guard_health"]) for entry in records if entry["kind"] == "combat"]
assert list(stages) == [0, 1], stages
assert [entry[0] for entry in stages[0]] == ["coast", "combat", "lighthouse", "camp"], stages
assert stages[0] == stages[1], stages
assert combat == [(0, 0), (1, 0)], combat
print("PALIMPSESTO_PROFILE_OK: same checkpoints and combat twice, game save preserved")
PY
