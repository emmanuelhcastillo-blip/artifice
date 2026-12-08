# Fase 1 · Auditoría de las 20 medidas (rama `trabajo/fase1-rendimiento`)

Base de partida: commit `4561622`. Prueba: `tools/qa/recorrido.js` (arranque en frío, primera aparición,
controles, colisión, Libertad → Vigía → Narváez → puente Calixto García → regreso), 915×412 horizontal.

**Todas las mediciones son en Chromium headless + SwiftShader (render por CPU). No es Android ni GPU real.
Ninguna medida cuenta como aprobada en Android.** El hilo principal va saturado (~1,05) en este entorno,
así que los milisegundos absolutos no sirven para el teléfono; sí sirven las comparaciones A/B y la memoria.

Estados: **Aplicada+medida** (código y A/B en navegador) · **Parcial** · **Pendiente** · **Ya existía**.

| # | Medida | Estado | Evidencia / qué falta |
|---|---|---|---|
| 1 | Instrumentación por fotograma y pase | **Aplicada+medida** (CPU) | Además de p50/p95/p99, tareas largas, heap, GL, draw calls y triángulos: tiempo CPU por fase (`RND.pases()`: simulación, render, sombras, streaming, ciudad, escena) y perfil de CPU opcional (`PERFIL=1`). Con eso se encontró la causa de los picos (ver abajo). Falta: tiempos GPU (SwiftShader no trae `EXT_disjoint_timer_query`) y traza en APK. |
| 2 | Arranque por fases | **Aplicada+medida** (navegador) | En el menú se construyen primero las 4 teselas que rodean la aparición y se hornean los coches de tráfico; si están listas, «Jugar» no vacía la cola de golpe. Con 12 s de menú (`ESPERA_MENU=12000`): control a **1,1 s** desde «Jugar» (antes 4,0–6,0 s). Si se pulsa Jugar al instante no hay ganancia. Arranque síncrono de `startGame`: 265 ms (antes 60–94 ms: ahora coloca bien al jugador con la tesela completa). Falta APK frío/caliente. |
| 3 | Presupuesto de trabajo real | **Aplicada+medida** (navegador) | Cada paso de `mrConstruir` se mide (`MR.pasos`); árboles y subida de cada malla van en pasos separados. Dos pasadas (`m3-pasos/`): 279 pasos, máximo 43 y 37 ms, ninguno >50 ms. Barrido de mallas ≤0,5 ms; horneado tardío ≤36 ms. |
| 4 | Worker y transferibles | Pendiente (evaluada) | No hay Worker. El JSON de tesela pesa ~117 KB y su parseo no aparece en el perfil; el generador depende de globales del juego. El coste real estaba en el horneado SDF, que se resolvió con caché (ver «Hallazgo»). Pasar `sdfBake` a Worker queda como siguiente paso si en teléfono el primer horneado sigue molestando. |
| 5 | Liberación y cachés | **Aplicada+medida** | Teselas: libera los 5 grupos. Objetos: barrido de mallas SDF sin dueño + horneado perezoso de vecinos M3D. A/B abajo. Falta LRU por bytes y vueltas largas (20 min). |
| 6 | Precarga direccional | **Aplicada** (navegador) | `mrBombear` reduce hasta un 35 % la distancia efectiva de las teselas que están delante de la cámara. Sin regresión en el recorrido; el beneficio solo se nota conduciendo rápido en un teléfono. |
| 7 | Cadencia y simulación | Pendiente | Paso variable con tope 0,05 s (`game3.js:97`), sin paso fijo. |
| 8 | Frustum por cámara | **Aplicada+medida** | Además de `visibilidad.js` y `mrVisible` por tesela, ahora las capas de detalle y árboles se descartan por celda de 64 m (ver «Triángulos»). |
| 9 | Oclusión conservadora | Pendiente | — |
| 10 | LOD/HLOD | Parcial | Los radios por capa (detalle 150 m, árboles 280 m) se aplican ahora por celda y no por tesela entera. Personas con LOD `_l` a >14 m. Sin HLOD de edificios. |
| 11 | Instancias y lotes | Parcial | Instancing existe en `engine.js:303` solo para un sistema. Ciudad: ~50–60 draw calls por fotograma (ya bajo). |
| 12 | Ancho de banda y geometría | **Aplicada+medida** | Normales en Int8 y color en Uint8 normalizados (de 24 a 8 bytes por vértice en esos atributos), solo si los valores caben. Memoria GL al final de la vuelta: **91,6 → 62–65 MB (−30 %)**. Triángulos medios por tramo: **200–300 mil → 98–148 mil** (celdas). Poses fijas antes/después iguales. |
| 13 | Compresión de texturas | Pendiente | No hay texturas comprimidas (KTX2/ETC2/ASTC). |
| 14 | LOD de animación | **Aplicada** | La pose de esqueleto se recalcula cada fotograma a <20 m, cada 2 a 20–40 m y cada 4 a >40 m. Cerca de la cámara no cambia nada. |
| 15 | Sombras escalables | Parcial | Sombra limitada a SHE+40 m y proxy de sectores; sin cascadas ni coste por pase medido. |
| 16 | Overdraw | Pendiente | — |
| 17 | Composición y estados WebGL | Pendiente | Tinta del cómic retirada (parpadeaba); falta medir blits. |
| 18 | Precalentamiento de shaders | **Medida** (no hace falta más) | Solo hay 3 programas y se compilan antes de jugar: 20–28 ms el principal+sombra y 10–13 ms el de estilo (en el menú). No justifica `KHR_parallel_shader_compile`. Falta confirmarlo en el teléfono (los drivers Android compilan más lento). |
| 19 | Perfiles dinámicos y térmica | Parcial | `GFX.auto` baja calidad según FPS (`game3.js:98`). Sin prueba de 20 min ni térmica (requiere teléfono). |
| 20 | GC, HUD y reanudación | Parcial | Quitada la creación de un array `[1,1,1]` por objeto y fotograma (tinte por defecto compartido). Pausa y guardado en `visibilitychange`/`pagehide`. HUD dentro de pantalla en horizontal (verificado). Falta traza de asignaciones y reorientación. |

## A/B de la medida 5 (una vuelta, dos repeticiones alternas, `ab-mallas/`)

| Pasada | Control desde Jugar | p95 medio | Tareas >800 ms | Tarea máx. | Buffers GL fin | MB GL fin | Heap fin |
|---|---|---|---|---|---|---|---|
| base 1 | 4368 ms | 384 ms | 3 | 1227 ms | 2621 | 111,3 | 78 MB |
| candidata 1 | 5672 ms | 404 ms | 2 | 1118 ms | 1767 | 92,3 | 49,6 MB |
| base 2 | 3980 ms | 367 ms | 3 | 1336 ms | 2256 | 108,4 | 92,1 MB |
| candidata 2 | 3979 ms | 356 ms | 1 | 1727 ms | 1436 | 91,5 | 66,7 MB |

Conclusión: la liberación baja ~35 % los buffers GL, ~17 % la memoria GL y ~30 % el heap, sin más tirones
(menos tareas >800 ms). El máximo aislado (1,1–1,7 s) aparece en ambas versiones: es ruido de SwiftShader o
una causa previa, no del parche. El primer «empeoramiento» de `f1-mallas/` (9 tramos >800 ms, dos vueltas)
no se reproduce. El tiempo hasta control varía 4,0–5,7 s entre pasadas iguales: hace falta medirlo en APK.

## Hallazgo: los picos de 0,4–1,3 s eran el horneado de los coches de tráfico

Los cronómetros por fase (medida 1) mostraron que los picos estaban en **simulación** (400–917 ms), no en
render (≤44 ms) ni en streaming (≤38 ms). El perfil de CPU de una vuelta (`t2/r1/perfil.cpuprofile.gz`) lo concretó:
**5,7 s** en `manageVehs → makeVeh → ensureMeshes → sdfBake`. Cada coche de tráfico es un objeto nuevo y volvía a
hornear su malla SDF aunque fuera el mismo modelo.

Arreglo (`rendimiento.js`): los coches de tráfico sin modificadores comparten las mallas por modelo; el barrido
no las libera, y se rehacen si el jugador cambia la calidad. En el menú se hornean los modelos de uno en uno cuando
el hilo está libre.

| Pasada (1 vuelta) | Simulación máx. por tramo | p95 peor | p99 peor | Control desde Jugar | MB GL fin |
|---|---|---|---|---|---|
| `m3-pasos` (antes del lote) | — | 550 ms | 1283 ms | 3,9 s | 91,6 |
| `t1` (M1, M6, M12, M14) | 400–917 ms | 1083 ms | 1283 ms | 6,0 s | 64,6 |
| `t3` (+ caché de tráfico) | ≤31 ms tras el 1.er tramo | 1150 ms (1.er tramo) | 1150 ms | 4,7 s | 63,5 |
| `t5` (+ 12 s en menú: prehorneo y 4 teselas) | **≤20 ms en toda la vuelta** | **433 ms** | **533 ms** | **1,1 s** | 65,2 |

Lo que queda: cada fotograma tarda 250–450 ms en este entorno porque SwiftShader dibuja por CPU (el JS de render
es 1–8 ms). Eso no dice nada del teléfono: hay que medirlo en el APK.

## Triángulos: la capa de detalle se dibujaba entera (`desglose/`, `t6/`)

`tools/qa/desglose.js` cuenta triángulos y draw calls por capa en las 4 poses. La ciudad era el 90–94 % y, dentro,
la capa de detalle (puertas, ventanas, persianas, postes): 35–70 mil triángulos por tesela, dibujada completa si
cualquier punto de la tesela de 256 m estaba a <150 m, aunque quedara detrás de la cámara. Ahora se parte en
16 celdas de 64 m y cada celda pasa por distancia y campo de visión (igual con los árboles).

| Pose | Triángulos antes | Después |
|---|---|---|
| Libertad | 365 mil | **173 mil** |
| Vigía | 213 mil | **111 mil** |
| Narváez | 304 mil | **136 mil** |
| Calixto García | 214 mil | **111 mil** |

En la vuelta completa (`t6` frente a `t5`): triángulos medios −50 %, fotograma p50 entre 0 y −17 % según tramo,
draw calls 45–88 → 53–87, buffers GL 1,7 mil → 3,3 mil (más pequeños; MB iguales). Capturas fijas: solo cambian
palmeras, nubes y gente que se mueven; edificios y detalle iguales.

## Cambios de Dot incorporados (rama `dot/artifice-rendimiento-suelo`, revisados a mano, sin fusionar)

| Cambio de Dot | Qué hace | Cómo entra aquí |
|---|---|---|
| P0-05 · `4d6eca3` | El suelo reutiliza sus buffers (`bufferSubData`) en vez de crear una malla nueva al moverse | Igual, pero la malla del suelo se crea **sin empaquetar** (medida 12): si no, las normales Int8 se corromperían al subir Float32 |
| P0-06 · `a36d56e` | Si la construcción de una tesela falla, se liberan sus mallas y cajas y no se reintenta cada fotograma | Igual, usando `mrLiberarMallas` (que ya libera también las celdas nuevas) |
| P0-07 · `e00b00c` | Prueba de visibilidad por planos precalculados (`mrPrepararVista`) | Igual; ahora pesa más porque se llama por celda. El tiempo de la fase «ciudad» ya era 0,1–0,8 ms y queda en 0,1–0,2 ms |

Vuelta con los tres (`t8`): sin cambios fuera del ruido en p50/p95, triángulos y colisiones. Apareció un pico de 1,1 s
en el primer tramo que **no venía de Dot**: un modelo de coche que el menú no había horneado. Ahora, en partida, si
el modelo elegido no está horneado se usa uno que sí lo esté (en el menú solo da tiempo a 6–7 de 10 en 12 s). `t9`:
**simulación máx. 41 ms en toda la vuelta, p99 peor 550 ms**.

## Memoria en sesión larga (medida 5, `t7`: dos vueltas seguidas)

| | Fin vuelta 1 | Fin vuelta 2 |
|---|---|---|
| Memoria GL | 61,9 MB | 63,5 MB |
| Heap JS | 70,3 MB (picos de 132 antes del recolector) | 79,6 MB (46–52 durante la vuelta) |
| Buffers GL | 3268 | 3588 |

La memoria se estabiliza. Los buffers suben ~320 por vuelta con los MB casi planos. `tools/qa/fugas.js` (buffers vivos
por lugar de creación) lo atribuye a horneados SDF de objetos (`ensureMeshes`/`drawItem`, ~120 por vuelta) que el
barrido aún no suelta, y a la malla de la gente de calle (`crearMallaUrbana`). Pendiente: comprobar si son objetos
que siguen vivos (gente nueva) o fuga real con una vuelta de 20 min.

## Lo que bloquea cerrar la fase

1. **Android real:** no hay teléfono en este entorno. El emulador de GitHub Actions se dispara al subir a la rama
   del APK, y eso publica una versión: no se hace sin permiso del dueño. **Ninguna medida está aprobada en Android.**
2. Medidas sin empezar: 7 (paso fijo), 9 (oclusión), 13 (texturas comprimidas), 16 (overdraw), 17 (blits).
   Parciales: 5 (LRU y vueltas de 20 min), 8, 10, 11, 15, 19, 20.
