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

## Siguiente tarea ejecutable

T03-02. Fijar dos perfiles de resolución y frecuencia para el mismo recorrido. Partir de `triad-infinity/palimpsesto-android-profile` y trabajar en una rama propia. Registrar resolución interna, resolución de salida y frecuencia objetivo en JSONL. Probar dos vueltas por perfil sin escribir partidas. En Android físico se medirán tiempos de presentación, PSS y calentamiento con el APK de perfil.

```sh
git fetch origin triad-infinity/palimpsesto-android-profile
git switch -c triad-infinity/palimpsesto-profile-presets FETCH_HEAD
godot --headless --path palimpsesto --editor --import
bash palimpsesto/tools/check_profile.sh
```

Quedan también la repetición de agarre en Titan (T02-01) y la auditoría de ediciones Mythos (T08-01). El primer Android físico disponible desbloquea T00-04.
