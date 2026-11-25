#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
godot="${GODOT_BIN:-godot}"
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:?Set ANDROID_SDK_ROOT or ANDROID_HOME}}"
jdk="${JAVA_HOME:-$(dirname "$(dirname "$(readlink -f "$(command -v java)")")")}"
build_tools="${ANDROID_BUILD_TOOLS:-$sdk/build-tools/36.0.0}"
output="${1:-$project_dir/dist/Palimpsesto-Marea-de-Vidrio-0.2.0.apk}"
preset="${2:-Android arm64}"
case "$output" in /*) ;; *) output="$PWD/$output" ;; esac

if [[ "$("$godot" --version)" != 4.6.3.* ]]; then
  echo "Usa Godot 4.6.3 con su plantilla Android oficial." >&2
  exit 2
fi

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/config/godot" "$(dirname "$output")"
export XDG_CONFIG_HOME="$work/config"
export GODOT_ANDROID_KEYSTORE_DEBUG_PATH="${GODOT_ANDROID_KEYSTORE_DEBUG_PATH:-$work/debug.keystore}"
export GODOT_ANDROID_KEYSTORE_DEBUG_USER="${GODOT_ANDROID_KEYSTORE_DEBUG_USER:-androiddebugkey}"
export GODOT_ANDROID_KEYSTORE_DEBUG_PASSWORD="${GODOT_ANDROID_KEYSTORE_DEBUG_PASSWORD:-android}"
if [[ ! -f "$GODOT_ANDROID_KEYSTORE_DEBUG_PATH" ]]; then
  "$jdk/bin/keytool" -genkeypair -keystore "$GODOT_ANDROID_KEYSTORE_DEBUG_PATH" \
    -storepass "$GODOT_ANDROID_KEYSTORE_DEBUG_PASSWORD" -keypass "$GODOT_ANDROID_KEYSTORE_DEBUG_PASSWORD" \
    -alias "$GODOT_ANDROID_KEYSTORE_DEBUG_USER" -dname 'CN=Palimpsesto Debug,O=RCASTLE GAMES' \
    -keyalg RSA -keysize 2048 -validity 10000
fi
python3 - "$XDG_CONFIG_HOME/godot/editor_settings-4.6.tres" "$sdk" "$jdk" <<'PY'
import json
import sys
from pathlib import Path
settings, sdk, java = sys.argv[1:]
Path(settings).write_text('[gd_resource type="EditorSettings" format=3]\n\n[resource]\n'
    f'export/android/android_sdk_path={json.dumps(sdk)}\n'
    f'export/android/java_sdk_path={json.dumps(java)}\n')
PY

check_log() {
  local log="$1"
  shift
  "$@" > "$log" 2>&1 || { cat "$log"; return 1; }
  cat "$log"
  ! grep -Eq 'SCRIPT ERROR:|(^|[[:space:]])ERROR:' "$log"
}
check_log "$work/import.log" "$godot" --headless --path "$project_dir" --editor --import
check_log "$work/playthrough.log" "$godot" --headless --path "$project_dir" \
  --fixed-fps 60 --script tests/playthrough.gd -- --qa --touch
grep -q 'PALIMPSESTO_TEST_OK' "$work/playthrough.log"
check_log "$work/export.log" "$godot" --headless --path "$project_dir" --export-debug "$preset" "$work/game.apk"
"$build_tools/apksigner" verify --verbose "$work/game.apk"
"$build_tools/zipalign" -c -P 16 4 "$work/game.apk"
mv "$work/game.apk" "$output"
(cd "$(dirname "$output")" && sha256sum "$(basename "$output")" > "$(basename "$output").sha256")
