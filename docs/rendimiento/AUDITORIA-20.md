# Fase 1 · Auditoría de las 20 medidas (rama `trabajo/fase1-rendimiento`)

Base de partida: commit `4561622`. Prueba: `tools/qa/recorrido.js` (arranque en frío, primera aparición,
controles, colisión, Libertad → Vigía → Narváez → puente Calixto García → regreso), 915×412 horizontal.

**Todas las mediciones son en Chromium headless + SwiftShader (render por CPU). No es Android ni GPU real.
Ninguna medida cuenta como aprobada en Android.** El hilo principal va saturado (~1,05) en este entorno,
así que los milisegundos absolutos no sirven para el teléfono; sí sirven las comparaciones A/B y la memoria.

Estados: **Aplicada+medida** (código y A/B en navegador) · **Parcial** · **Pendiente** · **Ya existía**.

| # | Medida | Estado | Evidencia / qué falta |
|---|---|---|---|
| 1 | Instrumentación por fotograma y pase | Parcial | Recorrido mide p50/p95/p99, tareas largas, heap, buffers/VAO/bytes GL, draw calls, triángulos, pasos de tesela. Falta: tiempos GPU (no hay `EXT_disjoint_timer_query` en SwiftShader) y traza en APK. |
| 2 | Arranque por fases | Parcial | Se mide tiempo hasta control (4,0–5,7 s desde «Jugar»). La aparición sigue en (0,0) «Matanzas Este», no en el parque. Falta medir en APK frío/caliente. |
| 3 | Presupuesto de trabajo real | **Aplicada+medida** (navegador) | Cada paso de `mrConstruir` se mide (`MR.pasos`); árboles y subida de cada malla van en pasos separados. Dos pasadas (`m3-pasos/`): 279 pasos, máximo 43 y 37 ms, ninguno >50 ms. Barrido de mallas ≤0,5 ms; horneado tardío ≤36 ms. |
| 4 | Worker y transferibles | Pendiente | No hay ningún Worker en el código. |
| 5 | Liberación y cachés | **Aplicada+medida** | Teselas: libera los 5 grupos. Objetos: barrido de mallas SDF sin dueño + horneado perezoso de vecinos M3D. A/B abajo. Falta LRU por bytes y vueltas largas (20 min). |
| 6 | Precarga direccional | Pendiente | `mrBombear` elige la tesela más cercana, sin mirar dirección. |
| 7 | Cadencia y simulación | Pendiente | Paso variable con tope 0,05 s (`game3.js:97`), sin paso fijo. |
| 8 | Frustum por cámara | Ya existía (parcial) | `visibilidad.js` (sectores, coches, gente) y `mrVisible` por tesela. Falta en objetos sueltos y medir ahorro. |
| 9 | Oclusión conservadora | Pendiente | — |
| 10 | LOD/HLOD | Parcial | Personas tienen LOD `_l` a >14 m; teselas tienen radios por capa (det 150 m, árboles 280 m). Sin HLOD de edificios. |
| 11 | Instancias y lotes | Parcial | Instancing existe en `engine.js:303` solo para un sistema. Ciudad: ~50–60 draw calls por fotograma (ya bajo). |
| 12 | Ancho de banda y geometría | Pendiente | 280–300 mil triángulos en Libertad (presupuesto 250 mil). |
| 13 | Compresión de texturas | Pendiente | No hay texturas comprimidas (KTX2/ETC2/ASTC). |
| 14 | LOD de animación | Parcial | Personas lejanas usan modelo `_l`; no hay reducción de frecuencia de animación. |
| 15 | Sombras escalables | Parcial | Sombra limitada a SHE+40 m y proxy de sectores; sin cascadas ni coste por pase medido. |
| 16 | Overdraw | Pendiente | — |
| 17 | Composición y estados WebGL | Pendiente | Tinta del cómic retirada (parpadeaba); falta medir blits. |
| 18 | Precalentamiento de shaders | Pendiente | No usa `KHR_parallel_shader_compile`. |
| 19 | Perfiles dinámicos y térmica | Parcial | `GFX.auto` baja calidad según FPS (`game3.js:98`). Sin prueba de 20 min ni térmica (requiere teléfono). |
| 20 | GC, HUD y reanudación | Parcial | Pausa y guardado en `visibilitychange`/`pagehide`. HUD dentro de pantalla en horizontal (verificado). Falta traza de asignaciones y reorientación. |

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

## Hallazgo: los picos de 1,1–1,7 s no vienen del mundo

Con la medida 3 instrumentada, ningún paso de tesela pasa de 43 ms y el barrido de mallas no pasa de 0,5 ms,
pero siguen apareciendo tareas de 1,2–1,4 s (también en la base). Su origen está fuera del streaming de
teselas: siguiente paso, perfil de CPU (CDP) de esos fotogramas concretos.

## Lo que bloquea cerrar la fase

1. **Android real:** no hay teléfono en este entorno. El emulador de GitHub Actions se dispara al subir a la rama
   del APK, y eso publica una versión: no se hace sin permiso del dueño.
2. Medidas 4, 6, 7, 9, 12, 13, 16, 18 sin empezar.
