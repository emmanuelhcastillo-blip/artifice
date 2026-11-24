#!/bin/bash
# Fábrica de arte de ARTÍFICE: genera todos los modelos, los comprime y los pasa al juego.
# Requisitos: Python 3.11+ y Node 18+. Blender se usa como módulo (pip install bpy), sin ventana.
#   bash tools/blender/fabricar.sh            → modelos
#   bash tools/blender/fabricar.sh --previa   → además, renders de comprobación en docs/capturas/blender
set -e
cd "$(dirname "$0")"
PY=${BLENDER_PY:-python3}
$PY -c "import bpy" 2>/dev/null || { echo "Instalando Blender como módulo (bpy)…"; $PY -m pip install bpy; }
[ -d node_modules ] || npm install --no-audit --no-fund
for s in armas personaje vehiculos edificios; do
  echo "== $s"; if [ "$s" = personaje ]; then $PY $s.py --variante todas "$@"; else $PY $s.py "$@"; fi
done
node ../glb2mdl.js          # GLB → fuente/modelos_blender.js
python3 ../../fuente/build.py   # reconstruye www/index.html
