#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "Usage: bash tools/check-nexus.sh /path/to/mythos /path/to/forja-prism" >&2
  exit 2
fi

artifice="$(cd "$(dirname "$0")/.." && pwd)"
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT

cp "$artifice/project.godot" "$stage/"
cp -R "$artifice/addons" "$artifice/game" "$stage/"
mkdir -p "$stage/addons/mythos"
cp "$1/integrations/godot/nexus_session.gd" "$stage/addons/mythos/"
cp "$2/addons/prism/nexus_presentation.gd" "$stage/addons/prism/"

"${GODOT_BIN:-godot}" --headless --fixed-fps 60 --path "$stage" \
  --script res://game/tests/halito_boot_test.gd -- --require-nexus
