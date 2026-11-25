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
        key = (entry["profile"], entry["profile_cycle"])
        stages.setdefault(key, []).append(
            (entry["name"], entry["from"], entry["tick"], entry["echoes"])
        )
profiles = [entry for entry in records if entry["kind"] == "profile_start"]
expected_profiles = [
    {
        "profile": "balanced_30", "target_fps": 30, "render_scale": 0.75,
        "output_width": 1280, "output_height": 720,
        "internal_3d_width": 960, "internal_3d_height": 540,
    },
    {
        "profile": "quality_60", "target_fps": 60, "render_scale": 1.0,
        "output_width": 1280, "output_height": 720,
        "internal_3d_width": 1280, "internal_3d_height": 720,
    },
]
assert len(profiles) == 2, profiles
for actual, expected in zip(profiles, expected_profiles):
    for field, value in expected.items():
        assert actual[field] == value, (field, actual, expected)
    assert actual["configured_output_width"] == 1280, actual
    assert actual["configured_output_height"] == 720, actual
    assert actual["scaling_mode"] == "bilinear", actual
    assert actual["cycles_per_profile"] == 2, actual

expected_keys = [
    ("balanced_30", 0), ("balanced_30", 1),
    ("quality_60", 0), ("quality_60", 1),
]
assert list(stages) == expected_keys, stages
for key in expected_keys:
    assert [entry[0] for entry in stages[key]] == ["coast", "combat", "lighthouse", "camp"], stages
assert stages[expected_keys[0]] == stages[expected_keys[1]], stages
assert stages[expected_keys[2]] == stages[expected_keys[3]], stages
assert stages[expected_keys[0]] == stages[expected_keys[2]], stages
combat = [
    (entry["profile"], entry["profile_cycle"], entry["guard_health"])
    for entry in records if entry["kind"] == "combat"
]
assert combat == [
    ("balanced_30", 0, 0), ("balanced_30", 1, 0),
    ("quality_60", 0, 0), ("quality_60", 1, 0),
], combat
print("PALIMPSESTO_PROFILE_PRESETS_OK: 2 profiles x 2 equal routes, game save preserved")
PY

