# Artífice · Control de las 20 medidas

**Puerta de arte cerrada.** Emmanuel pidió aplicar y verificar las 20 medidas antes de introducir modelos, texturas u otros recursos nuevos. No se sustituyen por simples cambios de calidad; mantener la rama de Claude y main sin cambios. Para aprobar el conjunto: controles A/B y en APK física, en horizontal, con mallas cercanas, sombras e iluminación preservadas. «Probado en Chromium» no equivale a «aprobado en Android».

| # | Medida | Estado en candidato | Prueba de aceptación pendiente |
|---|---|---|---|
| 1 | Instrumentación por fotograma y por pase | Parcial: tiempo de inicio y pasos, muestra circular de 256 | Trazas CPU/GPU, p95/p99, memoria y presentación en Android |
| 2 | Arranque por fases | Candidato con prueba de colisión y punto de llegada | Medir tiempo hasta control y primera imagen en APK; frío/caliente |
| 3 | Presupuesto de trabajo real | Candidato: construcción en pasos y una malla por bombeo | Poner límite también a mallas individuales y comprobar p95/p99 en ruta |
| 4 | Worker y transferibles | Pendiente | Generador/parseo fuera del hilo principal sin perder colocación |
| 5 | Liberación y presupuestos de caché | Parcial: cinco grupos, cancelación y limpieza ante fallo | LRU por bytes, meseta tras vueltas largas, frecuencia de recarga |
| 6 | Precarga direccional | Pendiente | Giro y desplazamiento a pie/vehículo sin agujeros |
| 7 | Cadencia y simulación | Pendiente | Paso fijo, latencia de toque y frames presentados |
| 8 | Frustum por cámara | Pendiente | Misma visibilidad en esquinas, aire y sombra; menos CPU |
| 9 | Oclusión conservadora | Pendiente | Nada desaparece en esquinas, azoteas o vuelo |
| 10 | LOD/HLOD por tamaño proyectado | Pendiente | Sin saltos de silueta; rango cercano intacto |
| 11 | Instancias y lotes por material | Pendiente | Menos draw calls con apariencia equivalente |
| 12 | Ancho de banda y geometría | Pendiente | Bytes y coste GPU reales; UI, colisión y silueta sin regresión |
| 13 | Streaming/compresión de materiales | Pendiente | Carga, coste y fallback en Adreno/Mali; sRGB y rugosidad |
| 14 | LOD de animación | Pendiente | Respuesta y movimiento natural; estado correcto al aproximarse |
| 15 | Sombras escalables | Pendiente | Sombras cercanas intactas; coste por pase |
| 16 | Overdraw | Pendiente | Follaje, humo, decals; GPU y comparativa visual |
| 17 | Composición y estados WebGL | Pendiente | Cómic, profundidad y nubes equivalentes; medir blits |
| 18 | Precalentamiento de shaders | Pendiente | Arranque y primer minuto sin bloqueo por compilación |
| 19 | Perfiles dinámicos y térmica | Pendiente | 20 min sostenidos, degradación lejana reversible |
| 20 | GC, HUD y reanudación | Pendiente | Traza de asignaciones, orientación y reinicio sin saltos |

Cuando una intervención no logre su objetivo no se acepta por cumplir la lista: registrar la regresión, corregir y volver a probar. Metas orientativas: 30 FPS estables en gama media y 60 en gama alta, con latencia, p95/p99 y temperatura, no solo un promedio.
