# ARTÍFICE en Unity (fase 0)

Proyecto Unity 6 (`6000.0`), render integrado, Android en horizontal. Todo se arma desde código al abrir la escena
`Assets/Escenas/Inicio.unity`: no hay prefabs ni pasos manuales en el editor.

## Qué hay
| Archivo | Qué hace |
|---|---|
| `Assets/Scripts/Juego.cs` | Arranque: luz, cielo, bruma, mundo, jugador, controles y medidor |
| `Assets/Scripts/MundoMatanzas.cs` | Matanzas real desde OpenStreetMap y SRTM (`StreamingAssets/mundo`, los mismos datos de la versión HTML): relieve, calles con aceras, ríos, parques, plazas y edificios extruidos de su huella real |
| `Assets/Scripts/Jugador.cs` | Primera persona con CharacterController, salto, correr y rescate si cae del mapa |
| `Assets/Scripts/ControlTactil.cs` | Joystick a la izquierda, deslizar a la derecha para mirar, SALTAR y CORRER |
| `Assets/Scripts/Medidor.cs` | FPS, peor fotograma, memoria y botón «Copiar informe» |
| `Assets/Resources/Shaders/ArtificeMundo.shader` | Material del mundo: textura proyectada en el mundo y teñida por color de vértice |
| `Assets/Resources/Texturas/` | Texturas Poly Haven (CC0) sacadas de `fuente/matpack.js` |
| `Assets/Editor/Configuracion.cs` | Ajustes de Android (id `com.matan2media.artifice.unity`, IL2CPP, ARM64, horizontal) al abrir el proyecto |

## Estado
**Nunca se ha compilado.** El código se escribió sin Unity (el entorno de Claude no puede descargarlo).
El primer paso es compilarlo en la nube y corregir lo que salga.

## Cómo compilar sin PC
**A. Unity Build Automation (desde el navegador del teléfono).**
1. Entrar en cloud.unity.com con tu cuenta de Unity.
2. Crear un proyecto y abrir Build Automation (DevOps).
3. Conectar el repositorio de GitHub `artifice`, rama `unity`, carpeta del proyecto `unity`.
4. Objetivo Android, versión de Unity 6000.0 (la más reciente de esa línea).
Unity pone la licencia. Tiene un cupo gratis que Unity no detalla en su documentación; si se pasa, pide pago.

**B. GitHub Actions con GameCI** (`.github/workflows/unity-android.yml`).
Necesita que GitHub Actions vuelva a arrancar (hoy lo bloquea la facturación de la cuenta) y tres secretos
del repositorio: `UNITY_LICENSE` (archivo .ulf de licencia Personal), `UNITY_EMAIL` y `UNITY_PASSWORD`.
Unity ya no da fácil el archivo de licencia Personal sin un computador, así que esta vía es la más difícil desde el teléfono.
