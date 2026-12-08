# Artífice · Archivo de producción de Matanzas

**Para retomar en Claude:** [guía de entrega con nombres exactos de Drive](../../ARTIFICE-PARA-CLAUDE.md) · [inventario enlazado](ARTIFICE-DRIVE-INVENTARIO.json). **Rendimiento antes de arte:** [control de las 20 medidas](CONTROL-OPTIMIZACION.md).

**Base auditada:** rama de Claude `ccr-9cd27183-3xs8m0`, commit `4561622423885dc67a8098b90191f83bf5e5d4ac`. Esta es la versión JavaScript/WebGL2 con Matanzas a partir de OpenStreetMap. La rama principal conserva otra línea de trabajo. Ningún ZIP de producción pertenece al paquete de la APK.

- **Continuar el juego:** [PROMPT-CONTINUIDAD.md](PROMPT-CONTINUIDAD.md).
- **Medir y optimizar Android:** [RENDIMIENTO-ANDROID.md](RENDIMIENTO-ANDROID.md).
- **Elegir recursos:** [catálogo de 669 elementos en formato HTML](https://drive.google.com/file/d/1oJqiT6s5BLpHZ1CbFoBRjhKk21NAG_Wv/view) o [CSV maestro](https://drive.google.com/file/d/1e3V6dCMmWRcorXq0A0W-f9R1Ykb7ASdJ/view).
- **Ubicar trabajos:** [atlas de 68 puntos](https://drive.google.com/file/d/14BB9B8zdd1WGCDq4xzXCVifovHEVSiZL/view) y [GeoJSON](https://drive.google.com/file/d/1lWmE-6XTzd2CgFRlYqNIcDdHjQXpBKnb/view). Cada pin ubica un hito, no la cámara. La fecha de publicación no certifica la fecha de toma.
- **Modelos:** [124 GLB con mallas de distancia, manifiestos y licencias](https://drive.google.com/drive/folders/1xeHV9w-n6YOpKWU0K5yp4uUbr7XY59l-).
- **Texturas:** [174 juegos a 256 px](https://drive.google.com/file/d/1D_cthUTJe_ZndEVBERcJ3w3P8tXbw-iK/view) y [30 nuevos a 512 px](https://drive.google.com/file/d/1cMsACmmbiOBk-seyQ7kpS8SLGMW-q0lK/view). Son muestras genéricas: valida contra una referencia, no asignes la misma superficie a toda una calle.
- **Biblioteca completa de proyecto:** [Drive de Artífice · Fototeca](https://drive.google.com/drive/folders/13w-GqubNZebTmQsAqIVa85yiP4EjR2oY) · [carpeta de producción](https://drive.google.com/drive/folders/1mOgVTLLYDj5JJCxLTtVbHkH4RIadC-BQ).

## Herramientas por etapa

| Etapa | Herramienta | Prueba antes de entregar |
|---|---|---|
| Referencia | Atlas y fotos fechadas; OpenStreetMap para planta | Distinguir evidencia visual actual, archivo histórico y punto aproximado. |
| Modelado | Blender; glTF/GLB de intercambio; Meshoptimizer para distancia | Escala, ejes, UV, normales, silueta y niveles de detalle con el mismo encuadre. |
| Integración | Pipeline M3D de Artífice y `fuente/gltf3d.js`; `fuente/mats.js` y `matpack.js` | El archivo abre y pinta en el motor, no solo en Blender. Registrar material, dependencia, licencia y bytes. |
| Prueba de navegador | Chromium/DevTools; captura comparable | Libre de errores en consola; UI horizontal, colisión, ruta y aspecto de cerca. |
| Prueba APK | ADB/logcat, Perfetto, Android real; AGI si compatible | Separar el tiempo JS/GPU de la cadencia presentada y verificar comportamiento térmico. |

Conservar fuentes originales, variantes derivadas y attributions en los manifiestos. No usar imágenes editoriales, marcas ni modelos extraídos de otros juegos como recursos del producto. Datos cartográficos © colaboradores de OpenStreetMap, ODbL. Los recursos de catálogo no están integrados en el juego ni certificados en hardware.
