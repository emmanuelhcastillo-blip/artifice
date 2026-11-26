# Punto de reanudación

## Evidencia

| Sistema | Revisión | Verificación |
| --- | --- | --- |
| Artífice y Nexus | [d173e20](https://github.com/emmanuelhcastillo-blip/artifice/pull/2) | El recorrido completa combate, tres ecos, ambos finales y recupera el checkpoint tras un archivo truncado. Un intento de escritura fallido conserva el guardado principal. [Godot 4.6.3, firma y exportación](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45526935887). |
| Prism | [f181d3a](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/11) | Gesto registrado, aislamiento de actor y rechazo del actor marcado para salir pasaron localmente. [CI fuente](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/actions/runs/45526816178). |
| Mythos | [d4a3bc2](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/3) | Consulta directa de memoria y rechazo de IDs con saltos de línea. [CI Node](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/actions/runs/45526806094) · [CI Godot](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/actions/runs/45526805633). |
| Perfil Android | [fe46409](https://github.com/emmanuelhcastillo-blip/artifice/pull/4) | Dos vueltas reproducibles con costa, combate, faro y campamento. Mismos checkpoints y partida intacta. [CI Godot 4.6.3 y APK](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45527677331) · [Descarga](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45527677331/artifacts/14983980529). |
| Corpus Mythos | [1d3367e](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/4) | CI confirmó 27 pruebas Node aprobadas y auditó 21 ediciones. Quedan dos discrepancias de huella (Barrett y Kafka), con revisión de derechos y transformaciones abierta. [CI del corpus](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/actions/runs/45527949172). |

Las copias Prism y Mythos en Artífice tienen los mismos Git blob SHA que sus versiones upstream. [APK ARM64 preview (ZIP)](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45526935887/artifacts/14982866576). Tiene paquete Android independiente frente a la 0.1.0, de forma que ambas pueden instalarse en paralelo. Hardware físico, estabilidad térmica y evaluación visual sostenida quedan pendientes.

## Ciclo T03-02 — perfiles fijos

| Cambio | Evidencia |
| --- | --- |
| `balanced_30` | Salida lógica 1280×720, búfer 3D 960×540, escala bilineal 0,75 y objetivo 30 FPS. |
| `quality_60` | Salida y búfer 3D 1280×720, escala 1,00 y objetivo 60 FPS. |
| Repetibilidad | Godot 4.7.2 headless completó 2 vueltas por perfil con los mismos checkpoints y combate. El archivo de partida de control quedó intacto. |
| Código | [commit cdac30e](https://github.com/emmanuelhcastillo-blip/artifice/commit/cdac30e5ca9e07572019143c63fc66b98d57ae70) · [PR borrador #5](https://github.com/emmanuelhcastillo-blip/artifice/pull/5). |
| CI / APK | [Actions 45619628945](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45619628945) terminó en 3 segundos sin ejecutar pasos, logs ni artefactos. No hay APK nuevo verificable. La exportación local está bloqueada por ausencia de SDK, plantillas Android y adb. |

El JSONL distingue resolución configurada, salida lógica, superficie del sistema, búfer 3D, escala y frecuencia objetivo. No confunde el tope configurado con frames presentados. No se añadieron dependencias ni activos de terceros.

## Siguiente tarea ejecutable

1. Si Actions vuelve a iniciar jobs, reejecutar el workflow de `cdac30e`, confirmar Godot 4.6.3, prueba de cuatro vueltas, APK ARM64 y SHA-256; después marcar T03-02 como `verified`.
2. Si el runner continúa terminando sin pasos, ejecutar T00-06: inventariar en la rama de perfiles cada activo como propio, derivado, tercero permitido o laboratorio, con ruta, procedencia, licencia y decisión de producción. Es una tarea documental verificable que no requiere créditos de Actions.

No hacer mediciones de rendimiento en headless. T03-03, PSS, temperatura y frames presentados continúan bloqueados hasta disponer de Android físico.

```sh
git fetch origin triad-infinity/palimpsesto-profile-presets
git switch --detach FETCH_HEAD
godot --headless --path palimpsesto --editor --import
bash palimpsesto/tools/check_profile.sh
```

## Actualización del 26 de noviembre de 2026

La continuación más reciente está en [HANDOFF.md](../HANDOFF.md). El gate de exportación ARM64 de T03-02 se cerró localmente. Los resultados, hashes, correcciones y límites de la verificación están en [la evidencia del ciclo](evidence/2026-11-26.md).
