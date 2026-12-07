# Motor gráfico: decisión (7-dic-2026)

## Requisitos
- Android en horizontal y como APK, sin instalar nada aparte.
- Una ciudad real enorme: el municipio de Matanzas, unos 35 × 22 km, a escala real.
- Estilo cómic suave: tinta fina, colores sin saturar, sombras y luz que fluyen.
- 30 FPS en un teléfono de gama media.

## Opciones
| Motor | A favor | En contra | Veredicto |
|---|---|---|---|
| **WebGL2 propio** (el actual, `engine.js`) | Ya funciona dentro de la APK (Capacitor). Medido: **6–10× menos CPU por frame que Three.js** con el patrón del juego (`docs/fase2-motor.md`). Control total para el pase cómic, el FXAA y la resolución. Nada que descargar. | Hay que escribir uno mismo el instancing, los LOD y el streaming. | **Elegido** |
| Three.js | Muchas herramientas y glTF directo. | 6–10× más CPU con este patrón medido aquí, +650 KB, y reescribir unos 300 KB de código. | Descartado |
| Babylon.js | Completo, con editor. | Más pesado que Three (~2 MB) y la misma reescritura. | Descartado |
| Godot / Unity (nativo) | Rendimiento nativo y editor. | Godot ya se probó y el dueño lo descartó. Unity pide reescribir todo, una licencia, y la compilación no se puede hacer aquí. | Descartado |

## Cómo se usa el motor propio para la Matanzas real
1. **Datos reales precocinados.**
   - `tools/osm/procesar.py` lee OpenStreetMap y el relieve SRTM y genera `www/mundo/`: teselas de 256 m con calles, edificios, áreas, agua, árboles y lugares.
   - El juego carga solo las teselas cercanas, con `fetch` de archivos locales, también dentro de la APK.
2. **Geometría por tesela, unida en pocas mallas:**
   - suelo con relieve;
   - calles con bordillo y acera;
   - edificios extruidos desde su huella real, con fachada por tipo y barrio.

   Cada tesela se dibuja en 2–3 llamadas de dibujo.
3. **LOD en tres anillos:**
   - **Cerca (< 300 m):** fachadas con detalle (puertas, ventanas, cornisas, rejas).
   - **Media (300–900 m):** cajas con tejado y color.
   - **Lejos:** solo el relieve y las siluetas.
4. **Generación en trozos:** cada frame construye solo una parte de una tesela (≤ 4 ms) para que no haya tirones al caminar.
5. **Luz:**
   - sol con una sombra suave (PCF) en el anillo cercano;
   - cielo hemisférico como luz de relleno;
   - oclusión horneada en los colores de los vértices (esquinas y bajo los aleros).

   Así las sombras «fluyen» sin cálculo extra.
6. **Cómic suave:**
   - tinta de 1 px a resolución de pantalla, que se desvanece con la distancia;
   - 3 bandas de luz mezcladas al 35 % (no planas);
   - saturación 1,0;
   - FXAA siempre activo.
7. **Resolución:** nunca por debajo del 90 % de la pantalla. Si va lento, primero se reduce la distancia de detalle, luego las sombras y luego la tinta.

## Presupuestos (teléfono de gama media)
- ≤ 250 mil triángulos y ≤ 150 llamadas de dibujo por frame.
- ≤ 4 ms de generación por frame.
- ≤ 150 MB de memoria JS.
