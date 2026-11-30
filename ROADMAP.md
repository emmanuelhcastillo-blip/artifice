# Hoja de ruta

El [plan técnico](docs/TRIADA-INFINITY.md) define las autoridades entre motores, requisitos por hito y criterios de comparación. El [catálogo](planning/triad-infinity.json) es la fuente operativa.

| Orden actual | Tarea | Criterio de cierre |
| --- | --- | --- |
| 1 | T00-08, conflictos y apilamiento | Reproducir sobre árboles temporales los casos no combinables y las bases movidas, sin rebase ni force-push. |
| 2 | T01-05, compatibilidad de replay v1 | El mismo fixture se reproduce en Godot y Node. Un contrato desconocido falla de forma transaccional. |
| 3 | T03-03, perfil en Android | Tres repeticiones por perfil con dispositivo, APK, tiempos de presentación, PSS y temperatura identificados. |
| 4 | T02-01, regresión de interacción en Titan | Cien ciclos reproducibles de agarre y suelta con masas distintas y resultado estable. |

T00-07 quedó verificada en [Artífice PR #8](https://github.com/emmanuelhcastillo-blip/artifice/pull/8). La matriz usa el SHA vivo de cada base, separa estado de CI de defecto de código y no modifica ramas auditadas.
