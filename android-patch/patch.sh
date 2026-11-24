#!/bin/bash
# Ajustes nativos: horizontal, inmersiva, pantalla siempre encendida, botón atrás, SDK, icono y pantalla de carga.
set -e
M=android/app/src/main/AndroidManifest.xml
V=android/variables.gradle
# horizontal (gira con el sensor entre las dos horizontales)
grep -q screenOrientation "$M" || sed -i '0,/<activity/s//<activity android:screenOrientation="sensorLandscape"/' "$M"
# tráfico sin cifrar SOLO para servidores de la Wi-Fi propia (ws://192.168.x.x); internet usa wss://
grep -q usesCleartextTraffic "$M" || sed -i '0,/<application/s//<application android:usesCleartextTraffic="true"/' "$M"
# SDK fijos: minSdk 24, compile/target 36
sed -i -E 's/minSdkVersion = [0-9]+/minSdkVersion = 24/; s/compileSdkVersion = [0-9]+/compileSdkVersion = 36/; s/targetSdkVersion = [0-9]+/targetSdkVersion = 36/' "$V"
mkdir -p android/app/src/main/java/com/matan2media/artifice
cp android-patch/MainActivity.java android/app/src/main/java/com/matan2media/artifice/MainActivity.java
# icono del juego (adaptivo + clásico + redondo)
RES=android/app/src/main/res
rm -f $RES/mipmap-*/ic_launcher*.png $RES/mipmap-*/ic_launcher*.webp $RES/mipmap-anydpi-v26/ic_launcher*.xml
cp -r android-res/mipmap-* $RES/
mkdir -p $RES/values && cp android-res/values/ic_launcher_background.xml $RES/values/
# pantalla de carga
for f in $(find $RES -name "splash.png"); do cp iconos/pantalla-carga.png "$f"; done
echo "--- comprobación ---"
grep -oE 'screenOrientation="[a-zA-Z]*"|usesCleartextTraffic="[a-z]*"' "$M"
grep -E 'minSdkVersion|targetSdkVersion|compileSdkVersion' "$V"
echo "parche aplicado"
