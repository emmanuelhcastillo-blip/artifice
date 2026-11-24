#!/bin/bash
# Ajustes nativos: pantalla horizontal, inmersiva, siempre encendida, icono y pantalla de carga propios
set -e
M=android/app/src/main/AndroidManifest.xml
sed -i '0,/<activity/s//<activity android:screenOrientation="sensorLandscape"/' "$M"
cp android-patch/MainActivity.java android/app/src/main/java/com/matan2media/artifice/MainActivity.java
# icono del juego (adaptivo + clásico + redondo)
RES=android/app/src/main/res
rm -f $RES/mipmap-*/ic_launcher*.png $RES/mipmap-*/ic_launcher*.webp $RES/mipmap-anydpi-v26/ic_launcher*.xml
cp -r android-res/mipmap-* $RES/
mkdir -p $RES/values && cp android-res/values/ic_launcher_background.xml $RES/values/
# pantalla de carga
for f in $(find $RES -name "splash.png"); do cp iconos/pantalla-carga.png "$f"; done
echo "parche aplicado"
