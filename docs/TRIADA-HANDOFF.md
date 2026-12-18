# Punto de reanudación

T02-06 verificada en [Artífice #18](https://github.com/emmanuelhcastillo-blip/artifice/pull/18). La matriz aceptó suelo válido y rechazó vacío, obstáculo, techo insuficiente y coordenadas no finitas con fallback comprobado. Consulta [la evidencia](evidence/T02-06.md) y [el punto de reanudación](../HANDOFF.md).

T02-07: inyecta fallos en `SaveStore` sobre un directorio aislado. Prueba cien ciclos por ruta y conserva la última generación válida ante escritura, transición o lectura interrumpida.



