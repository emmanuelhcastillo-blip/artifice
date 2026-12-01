# Reproducción de conflictos de PR abiertos

T00-08 compara el head observado de cada PR con el SHA vivo de su rama base. Para cada caso se obtiene el ancestro común y se ejecuta un merge de tres vías sobre cada ruta modificada por ambos lados con 'git merge-file -p --marker-size=7 HEAD MERGE_BASE LIVE_BASE'.

El snapshot verificable está en 'planning/pr-merge-conflicts.json'. No se hizo merge, rebase, force-push ni cambio sobre las ramas auditadas.

| PR | Divergencia | Solapamiento | Resultado reproducido |
| --- | ---: | ---: | --- |
| Artífice #2 | +1/-1 | 4 rutas | 4 regiones en 3 rutas |
| Prism #8 | +1/-2 | 0 rutas | limpio a nivel de contenido |
| Prism #10 | +1/-1 | 0 rutas | limpio a nivel de contenido |
| Mythos #1 | +1/-3 | 1 ruta | 2 regiones en 1 ruta |
| Mythos #5 | +1/-2 | 0 rutas | limpio a nivel de contenido |

## Resolución acotada

- Artífice #2 necesita reconciliar la descripción de integración, la restauración transaccional de 'shore.gd' y los dos bloques incompatibles del playthrough. Su workflow se fusiona sin conflicto.
- Mythos #1 necesita conservar la reparación sintáctica del proveedor local y el formato actualizado que ya existe en 'main'.
- Los tres casos limpios siguen requiriendo sus suites indicadas tras integrar: ausencia de conflicto textual no acredita compatibilidad de ejecución.

La reproducción es de contenido. No evalúa modos de archivo ni metadatos del árbol; los cambios comparados no contienen renombres. Android físico no fue usado y no se acredita rendimiento ni ejecución Android.
