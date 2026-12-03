# Estado técnico · 3 de diciembre de 2026

| Área | Resultado | Evidencia |
| --- | --- | --- |
| Namespaces Nexus | Mythos [PR #7](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/7), `14dcbb3`, añade reservas versionadas para mundos, actores, eventos y esquemas. | 4 aceptadas, 4 duplicadas idempotentes y 9 rechazadas por runtime. |
| Palimpsesto | Artífice [PR #11](https://github.com/emmanuelhcastillo-blip/artifice/pull/11), `c98d38d`, ejecuta el mismo registro dentro del demostrador. | Dos restauraciones inválidas rechazadas sin cambiar estado. |
| Paridad | Adaptador y fixture tienen los mismos blobs en Mythos y Artífice. | Adaptador `7f111105361f7a32b63861854df13d5c2ebc8fac`; fixture `b65ee2358ff396133eb82e2bef36465da2f720ef`. |
| Regresión | Replay v1 previo continúa pasando en Mythos y Palimpsesto. | 10/10 pruebas Node y cuatro ejecuciones Godot aprobadas en la batería final. |
| Android | No hubo compilación, emulador, dispositivo físico ni perfilado. | No se acredita compatibilidad ni rendimiento Android. |

TRÍADA XP queda en +230. El fallo de tipado detectado en la primera ejecución Godot se corrigió antes de publicar; la integración se registró una sola vez.

