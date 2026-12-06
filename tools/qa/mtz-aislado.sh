#!/bin/bash
# Construye el juego en una carpeta propia (para trabajar varios a la vez) y saca capturas.
# Uso: tools/qa/mtz-aislado.sh NOMBRE 'vista1' ['vista2'...]   (vista = nombre de tools/qa/matanzas.js o JSON ["n",x,z,yaw,pitch,y])
set -e; cd "$(dirname "$0")/../.."; N=$1; shift
D=/tmp/mtz-$N; mkdir -p $D; for f in www/*; do b=$(basename $f); [ "$b" = index.html ] || ln -sfn "$PWD/$f" "$D/$b"; done
SALIDA=$D/index.html python3 fuente/build.py
V=$(IFS='|'; echo "$*")
WWW=$D MTZ_OUT=docs/matanzas/$N MTZ_VISTAS="$V" timeout 400 node tools/qa/matanzas.js
