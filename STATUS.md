# Estado técnico · 2 de diciembre de 2026

| Área | Resultado | Evidencia |
| --- | --- | --- |
| Replay Nexus v1 | Mythos [PR #6](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/6), `8b72b50`, incorpora exportación y restauración transaccional en Node y Godot. | 8/8 pruebas Node; fixture previo y replay nuevo aprobados en Godot 4.7.2. |
| Palimpsesto | Artífice [PR #10](https://github.com/emmanuelhcastillo-blip/artifice/pull/10), `01d6983`, ejecuta el mismo fixture con el adaptador integrado. | 3 actores, 2 eventos, 2 recibos y 2 rechazos transaccionales. |
| Paridad | El fixture tiene el mismo blob Git en ambos repositorios. | Blob `6af7b7c0665d67f463539a6bff82e32081662159`; SHA-256 de archivo `a5edc597acc75758eb98c8a76c6d41dd212fc13a30ebfb8b19d80e61c38ba9b3`. |
| Compatibilidad | Versiones desconocidas y fallos en eventos posteriores no cambian la sesión viva. | Estado comparado antes y después en Node, Mythos/Godot y Palimpsesto/Godot. |
| Android | No hubo compilación, emulador, dispositivo físico ni perfilado. | No se acredita compatibilidad ni rendimiento Android. |

TRÍADA XP queda en +130. La entrada de integración se registró una sola vez con los dos commits técnicos.

