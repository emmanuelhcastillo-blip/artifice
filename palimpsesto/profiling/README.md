# Perfil reproducible de Android

Este build abre Palimpsesto en un recorrido de cuatro estaciones. Usa la escena original con paneos fijados y tres ataques al vigía en cada vuelta. Se reconstruye la escena al completar una vuelta. La ruta tiene 720 ticks físicos por vuelta e incluye costa, combate, faro y campamento. La partida normal usa su propio paquete Android y no se carga ni escribe en la ruta de perfil.

## Perfiles fijos

| Perfil | Salida lógica | Búfer 3D interno | Escala 3D | Tope |
| --- | --- | --- | --- | --- |
| `balanced_30` | 1280 × 720 | 960 × 540 | 0,75 bilineal | 30 FPS |
| `quality_60` | 1280 × 720 | 1280 × 720 | 1,00 | 60 FPS |

Cada bloque ejecuta dos vueltas completas antes de cambiar de perfil. El JSONL registra `profile_start` con resolución configurada, resolución lógica observada, superficie del sistema, búfer 3D calculado, escala y frecuencia objetivo. Las muestras de proceso llevan el ID del perfil. La superficie física puede diferir de la salida lógica por el escalado de ventana de Android y por eso se conserva como campo separado.

## Validación lógica

```sh
godot --headless --path palimpsesto --editor --import
bash palimpsesto/tools/check_profile.sh
```

La prueba compara posiciones de inicio, ticks, ecos y resultado del combate en dos vueltas para cada perfil. También comprueba todos los metadatos del preset y protege un archivo de prueba en un directorio de usuario temporal. En headless solo verifica configuración y resultados lógicos; no afirma rendimiento gráfico.

## Android físico

Instala el APK `Palimpsesto-Android-Profile-Presets.apk` de la rama `triad-infinity/palimpsesto-profile-presets`. Conserva su SHA-256 y el commit de Actions. Abre **Palimpsesto Perfiles** en el dispositivo. Fija frecuencia física de pantalla, estado de carga, condiciones ambientales y modo de rendimiento. Calienta durante dos minutos y captura una sesión continua de 30 minutos. Repite tres veces.

```sh
adb shell dumpsys meminfo com.rcastlegames.palimpsesto.vidrio.profile.presets
adb shell dumpsys thermalservice
adb exec-out run-as com.rcastlegames.palimpsesto.vidrio.profile.presets \
  cat files/palimpsesto-profile.jsonl > palimpsesto-profile.jsonl
```

La ruta de datos exacta se anuncia en logcat con el marcador `PALIMPSESTO_PROFILE_FILE`. Copia el informe antes de reiniciar la app. El JSONL registra el motor, renderer, GPU, estaciones y percentiles de intervalos entre llamadas de proceso. Las ventanas pueden incluir cambios de estación y reinstanciación. Para intervalos de presentación, CPU y GPU, captura una traza Perfetto con FrameTimeline y atribuye las muestras al proceso. Compara el mismo recorrido y entradas al cambiar renderer o dispositivo. [Herramientas Android](https://developer.android.com/games/tools)

La implementación usa únicamente APIs de Godot: `Viewport.scaling_3d_scale` para el búfer 3D y `Engine.max_fps` para el tope. La documentación oficial advierte que el VSync o la frecuencia física pueden imponerse al tope, por lo que el JSONL registra un objetivo, no FPS presentados. Referencias: [escalado de resolución en Godot](https://docs.godotengine.org/en/stable/tutorials/3d/resolution_scaling.html), [Engine.max_fps](https://docs.godotengine.org/en/stable/classes/class_engine.html) y [Frame Pacing de Android](https://developer.android.com/games/sdk/frame-pacing).

No se incorporan bibliotecas, código ni activos de terceros en esta tarea.

