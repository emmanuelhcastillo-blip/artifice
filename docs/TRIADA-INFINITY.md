# TRÍADA INFINITY

Programa permanente de RCASTLE GAMES para construir un ecosistema de desarrollo de juegos especializado en Android. El objetivo comercial es que un estudio independiente pueda crear, perfilar, actualizar y distribuir un juego con arte original y narrativa persistente. La comparación con Godot, Unity y otras herramientas se decide por carga de trabajo reproducible y experiencia de autoría.

## Arquitectura

| Sistema | Autoridad | Interfaces |
| --- | --- | --- |
| Artífice | Simulación, entradas, físicas, combate, navegación, inventario y edición del mundo | Emite eventos confirmados. Mantiene los checkpoints de sus juegos y decide cambios de jugabilidad. |
| Prism | Presentación, arte 3D, animación, render y perfiles de hardware | Recibe cues opcionales. Importa recursos trazables y degrada efectos según capacidades medidas. |
| Mythos | Canon, creencias, culturas, diálogo, autoría y simulación social | Consume eventos validados. Entrega memoria por actor, resultados narrativos y cues de presentación. |
| Nexus | Contratos, compatibilidad, ensamblaje y evidencia | Versiona esquemas, replays y formatos de intercambio. Prueba escenas contra commits de los tres sistemas. |

El backend actual de la demo es Godot 4.6.3 Compatibility. La ruta nativa de Artífice, Titan, Prism Studio y el editor Mythos tienen ciclos propios. Sustituir piezas requiere una escena equivalente, una ventaja medida y una ruta de regreso. Un APK firmado prueba exportación. Las pruebas físicas, GPU y térmicas tienen evidencias independientes.

## Operación y prioridades

[216 submetas en 24 hitos](../planning/triad-infinity.json). El [selector](../tools/triad_plan.py) valida referencias, dependencias y estados. P0 cubre integridad, interoperabilidad y mediciones de base. P1 cubre la primera entrega reutilizable. P2 cubre capacidades de producción, edición y comparativas. P3 cubre distribución comercial y evolución a escala.

Cada ciclo toma una tarea elegible, registra su hipótesis y evidencia objetivo, investiga opciones pertinentes, implementa un cambio acotado y reproduce su resultado. Las tareas con un equipo, archivo, servicio o PR previo imprescindible pueden pasar a `blocked` con la causa exacta. Una tarea `verified` debe enlazar un resultado con SHA y entorno. Un hito se considera listo cuando se verifican sus tareas y su criterio de aceptación. Las dependencias del catálogo esperan esa evidencia. Si falla APK, compatibilidad, integridad de guardado o estabilidad sostenida, baja la prioridad numérica del hito afectado y deja la razón en el registro.

Metas experimentales iniciales para Android **físico**. Para 30 fps, P95 de intervalo presentado ≤40 ms. Para el perfil cuyo objetivo sea 60 fps, P95 ≤20 ms. Registra además P50, P99, pausas de más de 100 ms, PSS, temperatura y resolución real. Usa 2 minutos de calentamiento y 30 de carga sostenida. Realiza tres repeticiones por perfil con el mismo dispositivo, versión, calidad, iluminación, recorrido y condiciones térmicas. Define el presupuesto de memoria y el umbral de degradación al disponer de la línea base. Conserva entradas, datos crudos y resultado agregado. En comparación con Unity URP y Godot base informa cada diferencia de contenido o renderer. Para autoría, mide tiempo hasta la primera APK y tiempo para añadir una interacción y un personaje con requisitos equivalentes.

## Inventario inicial

Corte del 24 de noviembre de 2026 en Boa Vista. Se fijaron los 19 árboles remotos disponibles. El conteo incluye archivos versionados y workflows. La revisión de líneas, datos y derechos aún se realiza por rama y subsistema.

| Repositorio | Rama | SHA | Archivos | Workflows |
| --- | --- | --- | ---: | ---: |
| artifice | assets/modelado-3d | [`5f07ce6`](https://github.com/emmanuelhcastillo-blip/artifice/tree/5f07ce651854745e6bc8e5e11ab6976bb2a78950) | 369 | 2 |
| artifice | demo/palimpsesto-vidrio | [`891e0e2`](https://github.com/emmanuelhcastillo-blip/artifice/tree/891e0e2d446c306fad46e2d452b6372ec7f2eb76) | 99 | 2 |
| artifice | development | [`ea80c85`](https://github.com/emmanuelhcastillo-blip/artifice/tree/ea80c85cb38479a0efbabc662d76a5fdd7ec0d90) | 12 | 0 |
| artifice | html-artifice | [`ab3661b`](https://github.com/emmanuelhcastillo-blip/artifice/tree/ab3661b826c839d88baadfa59bff1539afedc45a) | 253 | 1 |
| artifice | integration/halito-nexus | [`8556aff`](https://github.com/emmanuelhcastillo-blip/artifice/tree/8556aff90b669d20aad6279d5dee4adc2d2d34ee) | 52 | 1 |
| artifice | integration/prism-engine | [`8f5d64c`](https://github.com/emmanuelhcastillo-blip/artifice/tree/8f5d64c510464d4e8fe9211c83b1196a20004f60) | 46 | 1 |
| artifice | main | [`822e01d`](https://github.com/emmanuelhcastillo-blip/artifice/tree/822e01d96187cbc08b7ad4ae74da3c96138a2d99) | 1 | 0 |
| forja-prism-engine | main | [`e625924`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/e6259248ac5062b1e5215375788886af031119ce) | 93 | 5 |
| forja-prism-engine | prism/compute-integration | [`34731f7`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/34731f70220bf9ea650f17b771d8f8426c7831c3) | 111 | 8 |
| forja-prism-engine | prism/device-crowd-lab | [`0cd0471`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/0cd047192751dc6d10a0e7b69a6bb61d6449e82a) | 163 | 12 |
| forja-prism-engine | prism/engineering-program | [`c53df58`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/c53df58abbf57c67f52a143029b97868cfd8e8b1) | 96 | 5 |
| forja-prism-engine | prism/infinity-program | [`3b4ca00`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/3b4ca006394deb173e5c66c8bed9ed78375eca38) | 176 | 14 |
| forja-prism-engine | prism/native-secondary | [`9f1bbb6`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/9f1bbb6db7d2b4ad6b303650d99b811d13de249f) | 169 | 13 |
| forja-prism-engine | prism/nexus-presentation | [`79ac77f`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/79ac77fb0523702c57201f7cfcad5b18e053dc10) | 184 | 15 |
| forja-prism-engine | prism/secondary-session | [`f4dfee2`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/f4dfee2a8cf9ad17685ab18eab408932fc8efe1a) | 181 | 15 |
| forja-prism-engine | prism/studio-01 | [`38fce08`](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/38fce08183f589faef10415e1a4f565477b1f06d) | 188 | 13 |
| mythos-narrative-engine | main | [`382b34b`](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/tree/382b34b43c20e3148a3c47480f16ec69b5e92cbc) | 125 | 2 |
| mythos-narrative-engine | nexus/baseline-test-recovery | [`72140c6`](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/tree/72140c6380e13f16e25ef4035cff4b23433982db) | 125 | 2 |
| mythos-narrative-engine | nexus/portable-replay | [`cc7ee41`](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/tree/cc7ee4184c5db995ce4666531493649da034c9ee) | 126 | 2 |

- Artífice conserva tres familias de trabajo con APK y pruebas distintas. HTML tiene Capacitor. Titan contiene arte, física y la regresión de agarre. La línea nativa contiene Hálito y la demostración independiente Palimpsesto. [APK 0.1.0](https://github.com/emmanuelhcastillo-blip/artifice/releases/tag/palimpsesto-v0.1.0) · [Hálito](https://github.com/emmanuelhcastillo-blip/artifice/pull/1) · [CI del preview](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45526935887).
- Prism conserva ramas apiladas para extensión nativa, compute, Studio y simulación secundaria. El adaptador de gestos del piloto se validó por separado. [Infinity de Prism](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/8) · [Nativo](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/actions/runs/45526816241) · [Integración de gestos](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/11).
- Mythos ejecuta pruebas de narrativa en Node y conserva un adaptador nativo con fixtures de paridad. El catálogo de ediciones requiere una revisión comercial de cada traducción y territorio. [Suite completa](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/actions/runs/45526806094) · [Fixture Godot](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/actions/runs/45526805633).

## Dependencias y procedencia

| Sistema | Evidencia y punto pendiente |
| --- | --- |
| Artífice / Palimpsesto | El puerto documenta veinte módulos Prism y el piloto documenta los adaptadores vendorizados. Para distribución, verificar el inventario de componentes y avisos presentes dentro del APK, incluidos Godot y la plantilla de exportación. [Licencia del repo](https://github.com/emmanuelhcastillo-blip/artifice/blob/891e0e2d446c306fad46e2d452b6372ec7f2eb76/LICENSE) · [Importación Prism](https://github.com/emmanuelhcastillo-blip/artifice/blob/891e0e2d446c306fad46e2d452b6372ec7f2eb76/docs/PRISM_INTEGRATION.md). |
| Prism | El catálogo lista herramientas y candidatos. CesiumMan, Fox y Humanoid tienen procedencia documental por activo. El índice global no contiene esas fichas. Auditar por separado cada referencia cargada o empaquetada y los avisos de atribución. [Dependencias](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/blob/79ac77fb0523702c57201f7cfcad5b18e053dc10/docs/DEPENDENCIES.md) · [Activos de referencia](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/79ac77fb0523702c57201f7cfcad5b18e053dc10/assets/reference). |
| Mythos | `inkjs` figura con rango sin lockfile en el snapshot inventariado. El recorrido nativo utiliza la sesión GDScript. El corpus tiene avisos por directorio y dos discrepancias de huella que requieren aclaración. [Manifest](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/blob/cc7ee4184c5db995ce4666531493649da034c9ee/package.json) · [Licencia inkjs](https://github.com/y-lohse/inkjs/blob/master/LICENSE.md) · [Auditoría corpus](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/4). |

## Investigación inicial

| Fuente | Experimento propuesto |
| --- | --- |
| [Android ADPF](https://developer.android.com/games/optimize/adpf) y [herramientas de rendimiento Android](https://developer.android.com/games/tools) | Capturar Perfetto, PSS y estado térmico antes de elegir una política adaptativa. Medir pacing de presentación, separado del tiempo de render. |
| [Optimización 3D de Godot 4.6](https://docs.godotengine.org/en/4.6/tutorials/performance/optimizing_3d_performance.html) y [Unity Profiler](https://docs.unity.com/en-us/engine/6000.0/manual/analysis/profiler/profiling-applications) | Obtener líneas base con escena, trayectoria y presets equiparables. |
| [meshoptimizer](https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md) y [glTF Validator](https://github.com/KhronosGroup/glTF-Validator/blob/main/LICENSE) | Probar calidad y coste de LOD sobre mallas reales. Usar el validador en importación. Registrar las condiciones MIT y Apache-2.0 en el artefacto si se incorpora código. |
| [XPBD](https://doi.org/10.1145/2994258.2994272) | Ejecutar la misma tela y pinning con fallback, bridge y sesión persistente. Medir estabilidad, coste de puente y errores por paso. |
| [Generative Agents](https://arxiv.org/abs/2304.03442) | Comparar recuerdo, reflexión y agenda como componentes separables. La primera comparación usa diálogos escritos, eventos y testigos sin servicios externos. |

Los candidatos de investigación requieren procedencia, versión, licencia y pruebas antes de incorporarse. Conserva los planes propios del [puerto Artífice](https://github.com/emmanuelhcastillo-blip/artifice/tree/integration/prism-engine), [Prism Infinity](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/prism/infinity-program) y [Mythos Ascension](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/blob/main/docs/ROADMAP.md).
