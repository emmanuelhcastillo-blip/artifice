# ARTÍFICE — memoria del proyecto (léelo entero antes de tocar código)

> **Antes de trabajar lee `PLAN_MAESTRO.md`** (tareas priorizadas con criterios de aceptación) y `docs/auditoria-2/AUDITORIA-2.md` (fallos medidos el 1–6 dic 2026).

**Dueño:** Emmanuel H. Castillo (@castleeee_ed). Todo el juego, la interfaz, los textos y los mensajes van en **español**. Marca de autor: "Emmanuel H. Castillo".
Se comunica en español; quiere entregas rápidas, sin gastar de más, y que se compruebe de verdad antes de decir "listo".

## Qué es
Juego FPS de mundo abierto, para **Android, en horizontal**, completo y funcionando **sin que el jugador meta ninguna clave de API**.
Se crean cosas (objetos, armas, vehículos, criaturas) por texto o voz mientras se juega; hoy hay ~1079 objetos definidos y un sistema de fusión.

## Reglas de diseño que él pidió (no las rompas)
- Mundo abierto tipo GTA: gente viviendo su vida, misiones, portales, armas con efectos, construcción/destrucción, viajar a otros mundos.
- Solo se pueden montar animales y medios de transporte (no personas ni objetos).
- Fusionar mezcla conceptos y efectos en UNA sola cosa, sin duplicar.
- Objetos y edificios se rompen en fragmentos. Quiere tiendas y edificios con interiores. Música de alto nivel.
- Cada planeta/mundo debe verse distinto, no la misma ciudad recoloreada.
- **Dirección artística (nov. 2026):** ya NO quiere "juego voxel" ni geometría primitiva con mejor luz. Quiere un juego hecho de verdad: texturas reales, modelos 3D reales, luz física. Estilo elegido: **mezcla** (mundo y texturas realistas + personajes estilizados bien animados).
- No hacer réplicas fieles de personajes o naves con derechos (se rechazó Demogorgon, Going Merry). Armas "a lo COD" = armas modernas genéricas.
- Solo assets con licencia libre (CC0/MIT/OFL) o propios, anotados en `CREDITOS.md`.

## Estado real (build del 15-nov-2026, `www/index.html`, 7,9 MB)
Qué hay: motor WebGL2 propio (`fuente/engine.js`), mallas por SDF (`sdf.js`), ciudad por chunks, 16 texturas PBR reales de Polyhaven (`matpack.js`, triplanar en el shader),
modelos reales de Quaternius CC0 convertidos desde FBX (`modelos.js`, `juego9.js`): personajes en partes (cabeza/torso/brazos/piernas), autos, buses y armas.
Kit Android: Capacitor + GitHub Actions (`.github/workflows/android.yml`), icono y pantalla de carga en `iconos/`, guía en `LEEME.md`.
Reconstruir el HTML: `python3 fuente/build.py` (esbuild opcional).

## Lo que NO está verificado / fallos conocidos
1. Los brazos de los personajes nuevos salieron en T en una prueba; se aplicó una corrección que nunca se vio en pantalla.
2. La pistola en primera persona salía casi blanca; las armas nuevas no tienen colores asignados bien (los FBX no traen color; se asignaban por nombre de material).
3. **Nunca se midió el rendimiento en un teléfono real.** Bake de mallas grandes tarda 1–3 s en CPU lenta (camión, autobús, francotirador, railgun...).
4. El entorno donde se desarrolló solo tiene render por software y se cae a ratos: lo visual casi no se ha podido ver en vivo.
5. Esqueletos, robots y criaturas siguen con el modelado viejo (chibi).
6. `experimental/engine3/engine3.js` es un borrador de motor con Three.js, escrito pero nunca ejecutado.
7. **Versión base confirmada:** el dueño aportó su último HTML (archivo "ARTIFICE_9.html", lo que él llama ARTÍFICE 20) y es idéntico byte a byte (md5 86642de1f738b8fc4f809a776e8ec0ed) a `www/index.html`. No hay nada más nuevo: `www/index.html` ES la base.

## Cómo trabajar
- Verifica con evidencia (captura, log, prueba). Nunca digas "listo" sin haberlo corrido.
- Entrega por fases, cada fase con su informe corto en `docs/` y su build.
- No inventes datos ni rendimiento. Si no puedes comprobar algo, dilo.
- Trabaja SOLO en la rama `html-artifice`. Ignora `main` y `development` (un intento anterior en Godot, descartado por el dueño).

## Estado tras la sesión del 24-nov-2026 (ver AUDITORIA.md y docs/)
- APK: el workflow corre en `html-artifice`; trabajo `prueba-emulador` instala y abre el APK en Android 13 y guarda capturas/log/memoria.
- Motor: se mantiene el WebGL2 propio (medido: Three.js 6–10× más CPU). Cuello real: 450–620 mil triángulos/frame.
- Arte: `tools/blender/` (bpy headless) genera personajes riggeados, armas, vehículos, tienda y props → `tools/glb2mdl.js` → `fuente/modelos_blender.js`.
- Online: `servidor/` (Node + ws, 20 ticks/s, 6 modos) y `fuente/online.js`. Probado en local; nube sin probar.
- Pendiente urgente: mundos distintos de verdad (hoy recoloreados), voz nativa en APK, bajar triángulos.
- Reconstruir: `python3 fuente/build.py` (con esbuild). El orden de módulos está en `fuente/build.py` (guardado.js va primero).
