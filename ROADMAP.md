# Hoja de ruta

El [plan técnico](docs/TRIADA-INFINITY.md) define las autoridades entre motores, requisitos por hito y criterios de comparación. El [catálogo](planning/triad-infinity.json) es la fuente operativa.

| Orden actual | Tarea | Criterio de cierre |
| --- | --- | --- |
| 1 | T00-07, matriz de riesgo por rama | Cada PR abierto lleva SHA de cabeza/base, divergencia, suite reproducible y riesgo de apilamiento. |
| 2 | T01-05, compatibilidad de replay v1 | El mismo fixture se reproduce en Godot y Node. Un contrato desconocido falla de forma transaccional. |
| 3 | T03-03, perfil en Android | Tres repeticiones por perfil con el dispositivo y el APK identificados, tiempos de presentación, PSS y temperatura. |
| 4 | T02-01, regresión de interacción en Titan | Cien ciclos reproducibles de agarre y suelta con masas distintas y resultado estable. |

T00-06 quedó verificada en el [PR #7](https://github.com/emmanuelhcastillo-blip/artifice/pull/7). Palimpsesto sigue siendo el demostrador integrado permanente. La redistribución de Prism o Mythos como SDK queda bloqueada hasta añadir términos explícitos en sus repositorios; el uso interno empaquetado conserva el aviso propietario de Artífice.
