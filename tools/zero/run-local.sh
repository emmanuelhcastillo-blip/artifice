#!/usr/bin/env bash
set -euo pipefail
# Usage: bash tools/zero/run-local.sh /path/to/artifice /path/to/prism /path/to/mythos
# No network, no Actions, no dependency installation, no changes to source repositories.
a="$(realpath "${1:?Artifice checkout required}")"
p="$(realpath "${2:?PRISM checkout required}")"
m="$(realpath "${3:?MYTHOS checkout required}")"
out="${TRIAD_QA_OUT:-$PWD/triad-local-qa}"
mkdir -p "$out"
for r in "$a" "$p" "$m"; do git -C "$r" rev-parse HEAD; done > "$out/revisions.txt"
cmp "$a/tools/asset-studio/character-identity.mjs" "$m/src/character-identity.mjs"
node --test "$a/tools/asset-studio/character-identity.test.mjs" | tee "$out/artifice-identity.log"
node --test "$m/test/character-identity.test.mjs" | tee "$out/mythos-identity.log"
python3 "$a/tools/blender/test_attachment_fit.py" 2>&1 | tee "$out/attachment-fit.log"
python3 "$a/tools/blender/test_anatomy_preflight.py" 2>&1 | tee "$out/anatomy-preflight.log"
bin="$(mktemp)"; trap 'rm -f "$bin"' EXIT
"${CXX:-g++}" -std=c++17 -O2 -Wall -Wextra "$p/native/tests/secondary_test.cpp" -o "$bin"
"$bin" | tee "$out/prism-secondary.log"
printf '%s\n' 'Portable checks passed. No visual/Android release approval implied.'
