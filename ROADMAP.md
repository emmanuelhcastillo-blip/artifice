# Hoja de ruta

El [plan técnico](docs/TRIADA-INFINITY.md) define las autoridades entre motores, requisitos por hito y criterios de comparación. El [catálogo](planning/triad-infinity.json) es la fuente operativa.

| Orden actual | Tarea | Criterio de cierre |
| --- | --- | --- |
| 1 | T02-07, fallos de persistencia | Inyectar fallos de escritura, transición y lectura sin perder la última generación válida. |
| 2 | T02-01, regresión de interacción en Titan | Bloqueada hasta localizar una revisión real de Titan con agarre y objetos de varias masas. |
| 3 | T00-09, presupuesto de CI | Obtener minutos facturables y gasto, después verificar carga condicional y retención cuando la cuota deje de bloquear. |
| 4 | T03-03, perfil Android | Requiere dispositivo físico, APK identificado y trazas de presentación, PSS y temperatura. |

T01-06 quedó verificada con [Mythos PR #7](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/7) y [Artífice PR #11](https://github.com/emmanuelhcastillo-blip/artifice/pull/11). Palimpsesto continúa como demostrador integrado.

T01-08 quedó verificada. [Artífice #12](https://github.com/emmanuelhcastillo-blip/artifice/pull/12) · [Prism #13](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/13) · [Mythos #8](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/8). La cuota de artefactos tiene un [fallo reproducido por GitHub](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/actions/runs/47218619150/job/144654609847).

T01-09 quedó verificada con [Artífice #13](https://github.com/emmanuelhcastillo-blip/artifice/pull/13). Los cuatro resultados de autoridad se probaron en el recorrido real y las divergencias de Prism no alteraron canon ni simulación.

T02-02 quedó verificada con [Artífice #14](https://github.com/emmanuelhcastillo-blip/artifice/pull/14). Seis rutas repetidas cien veces cruzaron juntas y esquina sin caída o bloqueo.

T02-03 quedó verificada con [Artífice #15](https://github.com/emmanuelhcastillo-blip/artifice/pull/15). La matriz fijó el umbral observado y comprobó 60 Hz discreto, 240 Hz y CCD sin convertir la prueba headless en una recomendación Android.

T02-04 quedó verificada con [Artífice #16](https://github.com/emmanuelhcastillo-blip/artifice/pull/16). El escalón de 0,18 m pasó de 0/100 a 100/100; la rampa de 30°, la rampa prohibida de 55° y el escalón de 0,50 m conservaron sus resultados esperados, con recuperación completa.

T02-05 quedó verificada con [Artífice #17](https://github.com/emmanuelhcastillo-blip/artifice/pull/17). Cien cápsulas por ruta recuperaron suelo después de caída, salto, impulso externo y sustitución del nodo de escena; el ensayo no se presenta como mecánica de agarre ni como ejecución Android.

T02-06 quedó verificada con [Artífice #18](https://github.com/emmanuelhcastillo-blip/artifice/pull/18). La reaparición valida coordenadas, volumen de cápsula, soporte y ángulo de suelo, y conserva el punto inicial como fallback sin cambiar partidas.



