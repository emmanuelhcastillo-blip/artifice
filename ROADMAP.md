# Hoja de ruta

El [plan técnico](docs/TRIADA-INFINITY.md) define las autoridades entre motores, requisitos por hito y criterios de comparación. El [catálogo](planning/triad-infinity.json) es la fuente operativa.

| Orden actual | Tarea | Criterio de cierre |
| --- | --- | --- |
| 1 | T02-01, regresión de interacción en Titan | Cien ciclos reproducibles de agarre y suelta con masas distintas y resultado estable. |
| 2 | T00-09, presupuesto de CI | Obtener minutos facturables y gasto, después verificar carga condicional y retención cuando la cuota deje de bloquear. |
| 3 | T03-03, perfil Android | Requiere dispositivo físico, APK identificado y trazas de presentación, PSS y temperatura. |

T01-06 quedó verificada con [Mythos PR #7](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/7) y [Artífice PR #11](https://github.com/emmanuelhcastillo-blip/artifice/pull/11). Palimpsesto continúa como demostrador integrado.

T01-08 quedó verificada. [Artífice #12](https://github.com/emmanuelhcastillo-blip/artifice/pull/12) · [Prism #13](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/13) · [Mythos #8](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/8). La cuota de artefactos tiene un [fallo reproducido por GitHub](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/actions/runs/47218619150/job/144654609847).

T01-09 quedó verificada con [Artífice #13](https://github.com/emmanuelhcastillo-blip/artifice/pull/13). Los cuatro resultados de autoridad se probaron en el recorrido real y las divergencias de Prism no alteraron canon ni simulación.
