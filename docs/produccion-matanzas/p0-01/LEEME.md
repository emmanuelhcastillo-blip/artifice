# P0-01 · Liberación de mallas por tesela

Base Claude `4561622423885dc67a8098b90191f83bf5e5d4ac`. Parche candidato, **no aplicado a ninguna rama de juego**. No altera render, apariencia, radios, assets ni hitboxes. La expulsión pasa a liberar todos los grupos de malla propios de una tesela: muros, superficies, detalle, árboles y luces. Mantiene intactos el registro de tráfico, el de colisión y los recursos compartidos de las vecinas. No incluye todavía LRU, carga incremental ni instrumentación de FPS.

## Reproducir en una copia

1. Partir del SHA base en un worktree descartable. Copiar el archivo original `fuente/mundo_real.js` a una ruta temporal.
2. Ejecutar `git apply --check <ruta-a-ARTIFICE-P0-01.patch>` y luego `git apply <ruta-a-ARTIFICE-P0-01.patch>` en la copia.
3. Ejecutar `node <ruta-a-prueba-expulsion.cjs> <fuente-original> fuente/mundo_real.js fuente/engine.js`.

Tres expulsiones sintéticas con mallas instrumentadas: original borra 6 VAO y 30 buffers; candidato borra 15 VAO y 75 buffers, sin borrar rutas/colisión vecinas ni llamar una segunda vez a la liberación. El test usa el código de borrado de Artífice con API GL simulada: no mide memoria residente, ganancias de FPS ni rendimiento de la APK. Evidencia en `resultados.json`.

Siguiente: obtener traza base de ruta, medir p95 por paso y acotar construcción/subida. Después trabajar el portal oriental del Parque de la Libertad en un cambio visual separado. Probar en Android físico antes de aceptar el candidato.
