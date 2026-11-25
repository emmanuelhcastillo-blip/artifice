# Perfil reproducible de Android

Este build abre Palimpsesto en un recorrido de cuatro estaciones. Usa la escena original con paneos fijados y tres ataques al vigía en cada vuelta. Se reconstruye la escena al completar una vuelta. La ruta tiene 720 ticks físicos por vuelta e incluye costa, combate, faro y campamento. La partida normal usa su propio paquete Android y no se carga ni escribe en la ruta de perfil.

## Validación lógica

```sh
godot --headless --path palimpsesto --editor --import
bash palimpsesto/tools/check_profile.sh
```

La prueba compara posiciones de inicio, ticks, ecos y resultado del combate en dos vueltas. Protege un archivo de prueba en un directorio de usuario temporal. En headless solo registra estaciones y resultados lógicos.

## Android físico

Instala el APK `Palimpsesto-Android-Profile.apk` de la rama `triad-infinity/palimpsesto-android-profile`. Conserva su SHA-256 y el commit de Actions. Abre **Palimpsesto Perfil** en el dispositivo. Fija resolución, frecuencia, estado de carga, condiciones ambientales y perfil de rendimiento. Calienta durante dos minutos y captura una sesión continua de 30 minutos. Repite tres veces.

```sh
adb shell dumpsys meminfo com.rcastlegames.palimpsesto.vidrio.profile
adb shell dumpsys thermalservice
adb exec-out run-as com.rcastlegames.palimpsesto.vidrio.profile \
  cat files/palimpsesto-profile.jsonl > palimpsesto-profile.jsonl
```

La ruta de datos exacta se anuncia en logcat con el marcador `PALIMPSESTO_PROFILE_FILE`. Copia el informe antes de reiniciar la app. El JSONL registra el motor, renderer, GPU, estaciones y percentiles de intervalos entre llamadas de proceso. Las ventanas pueden incluir cambios de estación y reinstanciación. Para intervalos de presentación, CPU y GPU, captura una traza Perfetto con FrameTimeline y atribuye las muestras al proceso. Compara el mismo recorrido y entradas al cambiar renderer o dispositivo. [Herramientas Android](https://developer.android.com/games/tools)
