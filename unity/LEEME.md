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

## Estado (13-dic-2026)
- **Los scripts del juego compilan** contra las bibliotecas de referencia de Unity 2021.3 (comprobado con el compilador de Mono).
  `Assets/Editor/Configuracion.cs` usa `NamedBuildTarget`, que esas bibliotecas viejas no traen pero Unity 6 sí; el shader no se pudo comprobar.
- Nunca se ha abierto en Unity ni se ha jugado: el entorno de Claude no puede descargar Unity.

## Cómo compilar gratis y sin PC (GitHub Actions)
El flujo `.github/workflows/unity-android.yml` instala Unity en un servidor de GitHub, activa la licencia **Personal (gratis)**
con tu cuenta de Unity, compila el APK y lo deja en la release `apk-unity` del repositorio. No hace falta pagar nada.

Pasos tuyos (una sola vez, desde el navegador del teléfono):
1. **Cuenta de Unity gratis:** créala en id.unity.com si no tienes una.
2. **Dos secretos en GitHub:** repositorio `artifice` → Settings → Secrets and variables → Actions → New repository secret:
   `UNITY_USERNAME` (el correo de esa cuenta) y `UNITY_PASSWORD` (su contraseña).
3. **Minutos gratis de GitHub Actions:** hoy Actions no arranca en este repositorio privado porque se gastó el cupo gratis
   del mes (GitHub lo explica como pago fallido o límite de gasto). Dos salidas gratis:
   - esperar a que el cupo se renueve con tu ciclo mensual de GitHub, o
   - hacer público el repositorio (Settings → General → Change visibility): los repositorios públicos tienen Actions gratis
     sin límite de minutos, pero entonces cualquiera puede ver el código del juego.

Con eso, cada cambio en la rama `unity` compila solo; también se puede lanzar a mano en Actions → «ARTÍFICE Unity · APK» → Run workflow.

## Otras vías que se descartaron
- **Unity Build Automation (nube de Unity):** su cupo gratis no está publicado y puede pedir pago.
- **GameCI:** pide un archivo de licencia `.ulf` que Unity ya casi no entrega para la licencia Personal sin un computador.
