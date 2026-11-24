#!/data/data/com.termux/files/usr/bin/bash
# Servidor de ARTÍFICE en un teléfono Android con Termux (misma Wi-Fi o punto de acceso del teléfono).
# 1) Instala Termux (desde F-Droid) · 2) copia la carpeta del repositorio al teléfono · 3) bash servidor/termux.sh
set -e
cd "$(dirname "$0")"
command -v node >/dev/null || pkg install -y nodejs-lts
[ -d node_modules ] || npm install --omit=dev
command -v termux-wake-lock >/dev/null && termux-wake-lock   # evita que Android duerma el servidor
echo "Deja esta ventana abierta. Los demás escriben en EN LÍNEA la IP que aparece abajo."
exec node server.js
