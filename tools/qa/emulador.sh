#!/bin/bash
# Prueba de humo del APK dentro del emulador (la ejecuta GitHub Actions).
set -x
mkdir -p qa-out
adb install -r ARTIFICE-debug.apk | tee qa-out/instalar.txt
adb logcat -c
adb shell am start -W -n com.matan2media.artifice/.MainActivity | tee qa-out/arranque.txt
sleep 45
adb exec-out screencap -p > qa-out/01-arranque.png
adb shell dumpsys window | grep -iE "mCurrentRotation|mCurrentFocus" | tee qa-out/ventana.txt
# ¿la app sigue viva?
adb shell pidof com.matan2media.artifice | tee qa-out/pid.txt
# toque en el centro y luego ATRÁS
adb shell input tap 1000 500; sleep 5
adb exec-out screencap -p > qa-out/02-toque.png
adb shell input keyevent KEYCODE_BACK; sleep 4
adb exec-out screencap -p > qa-out/03-atras.png
adb shell pidof com.matan2media.artifice | tee qa-out/pid-tras-atras.txt
adb shell dumpsys meminfo com.matan2media.artifice | head -40 > qa-out/memoria.txt
adb logcat -d > qa-out/logcat-completo.txt
grep -E "Capacitor/Console|chromium|AndroidRuntime|FATAL" qa-out/logcat-completo.txt | head -300 > qa-out/logcat-juego.txt
test -s qa-out/pid.txt || { echo "LA APP NO ESTÁ CORRIENDO"; exit 1; }
if grep -E "Capacitor/Console.*(SyntaxError|Uncaught)" qa-out/logcat-completo.txt > qa-out/errores-js.txt; then
  echo "ERRORES DE JAVASCRIPT EN EL APK:"; cat qa-out/errores-js.txt; exit 1
fi
echo "prueba terminada"
