#!/bin/bash
# Prueba del APK de Godot en el emulador (la ejecuta GitHub Actions).
# Abre el juego, toca JUGAR, camina con el joystick, mira, abre la pausa y guarda capturas y registro.
set -x
PKG=com.matan2media.artifice2
mkdir -p qa-out
adb install -r ARTIFICE.apk | tee qa-out/instalar.txt
# Android sigue registrando el paquete unos segundos después de instalarlo; si el juego se abre
# en ese momento, el sistema recrea la actividad y Godot se cierra antes de empezar
sleep 10
adb logcat -c
adb shell am start -W -n $PKG/com.godot.game.GodotAppLauncher | tee qa-out/arranque.txt \
  || adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1
sleep 25
if [ -z "$(adb shell pidof $PKG)" ]; then
  echo "el juego no arrancó al primer intento; se abre otra vez" | tee -a qa-out/arranque.txt
  adb shell am start -W -n $PKG/com.godot.game.GodotAppLauncher | tee -a qa-out/arranque.txt
  sleep 25
fi
TAM=$(adb shell wm size | grep -o '[0-9]*x[0-9]*' | tail -1)
W=${TAM%x*}; H=${TAM#*x}
# en horizontal el lado largo es el ancho
if [ "$H" -gt "$W" ]; then T=$W; W=$H; H=$T; fi
echo "pantalla ${W}x${H}" | tee qa-out/pantalla.txt
adb exec-out screencap -p > qa-out/01-menu.png
# botón JUGAR: en la interfaz de 720 de alto está en (345, 412); se escala por el alto
adb shell input tap $((345*H/720)) $((412*H/720)); sleep 8
adb exec-out screencap -p > qa-out/02-jugando.png
# joystick: arrastrar hacia arriba en la mitad izquierda durante 3 s
adb shell input swipe $((W*15/100)) $((H*75/100)) $((W*15/100)) $((H*50/100)) 3000; sleep 2
adb exec-out screencap -p > qa-out/03-caminando.png
# mirar: deslizar a la derecha
adb shell input swipe $((W*60/100)) $((H*50/100)) $((W*80/100)) $((H*50/100)) 600; sleep 3
adb exec-out screencap -p > qa-out/04-mirando.png
# pausa: botón arriba a la derecha
adb shell input tap $((W-56*H/720)) $((52*H/720)); sleep 3
adb exec-out screencap -p > qa-out/05-pausa.png
adb shell pidof $PKG | tee qa-out/pid.txt
adb shell dumpsys meminfo $PKG | head -40 > qa-out/memoria.txt
adb logcat -d > qa-out/logcat-completo.txt
grep -iE "godot|ARTIFICE|AndroidRuntime|FATAL" qa-out/logcat-completo.txt | head -400 > qa-out/logcat-juego.txt
grep "\[ARTIFICE\]" qa-out/logcat-completo.txt > qa-out/rendimiento.txt || true
test -s qa-out/pid.txt || { echo "LA APP NO ESTÁ CORRIENDO"; exit 1; }
if grep -E "SCRIPT ERROR|Parse Error|FATAL EXCEPTION" qa-out/logcat-completo.txt > qa-out/errores.txt; then
  echo "ERRORES EN EL JUEGO:"; cat qa-out/errores.txt; exit 1
fi
echo "prueba terminada"
