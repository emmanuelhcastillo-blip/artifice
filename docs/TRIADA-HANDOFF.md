# Punto de reanudación

## Evidencia

| Sistema | Revisión | Verificación |
| --- | --- | --- |
| Artífice y Nexus | [d173e20](https://github.com/emmanuelhcastillo-blip/artifice/pull/2) | El recorrido completa combate, tres ecos, ambos finales y recupera el checkpoint tras un archivo truncado. Un intento de escritura fallido conserva el primary. [Godot 4.6.3, firma y exportación](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45526935887). |
| Prism | [f181d3a](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/11) | Gesto registrado, aislamiento de actor y rechazo del actor marcado para salir pasaron localmente. [CI fuente](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/actions/runs/45526816178). |
| Mythos | [d4a3bc2](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/3) | Consulta directa de memoria y rechazo de IDs con saltos de línea. [CI Node](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/actions/runs/45526806094) · [CI Godot](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/actions/runs/45526805633). |

Las copias Prism y Mythos en Artífice tienen los mismos Git blob SHA que sus versiones upstream. [APK ARM64 preview (ZIP)](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45526935887/artifacts/14982866576). Tiene paquete Android independiente frente a la 0.1.0, de forma que ambas pueden instalarse en paralelo. Hardware físico, estabilidad térmica y evaluación visual sostenida quedan pendientes.

## Siguiente tarea ejecutable

T03-01. Añadir un recorrido repetible para Palimpsesto, con un segmento de costa, una pelea, el faro y dos personajes visibles. Partir de `triad-infinity/palimpsesto-stability` y trabajar en una rama propia. Registrar qué tramo se ejecutó, versión, renderer y número de muestras. En Linux headless, el nuevo test debe verificar que la misma semilla y las mismas entradas producen los mismos checkpoints y que el recorrido no reescribe una partida real. En Android físico se medirán tiempos de presentación, PSS y calentamiento.

```sh
git fetch origin triad-infinity/palimpsesto-stability
git switch -c triad-infinity/palimpsesto-android-profile FETCH_HEAD
godot --headless --path palimpsesto --editor --import
godot --headless --path palimpsesto --fixed-fps 60 --script res://tests/playthrough.gd -- --qa --touch
```

Quedan también la repetición de agarre en Titan (T02-01) y la auditoría de ediciones Mythos (T08-01). El primer Android físico disponible desbloquea T00-04.
