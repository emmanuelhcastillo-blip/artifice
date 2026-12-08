# P0-02 · Carga escalonada: candidato no aprobado

Base: Claude `4561622423885dc67a8098b90191f83bf5e5d4ac`. Parche contra esa base; contiene P0-01. No se fusionó el parche ni se añadieron recursos. Se probó el HTML real del juego sobre cuatro paquetes de teselas del centro, con Chromium/WebGL2 SwiftShader. No es un APK ni el mapa completo.

## Implementado

- La entrada cede el hilo al navegador y busca un punto de llegada solo cuando las teselas del centro tienen colisión lista.
- Generación de calles, áreas, edificios y árboles por lotes; cada bombeo hace como máximo una subida de malla. Luces se construyen con el dueño correcto, no con un estado de generación global compartido.
- Por tesela se publica tráfico y colisión al completar. Al salir o fallar, limpia mallas parciales, colisión y tráfico, cancela el trabajo y hace una pausa antes de reintentar una zona fallida.
- Muestra circular de tiempo de pasos: telemetría parcial. No incluye residencia de textura, FPS, relojes GPU ni presentación Android.

## Resultados

La llamada síncrona de entrada bajó de **739 a 94 ms** en el A/B con recorrido. La ráfaga bajó de **5 mallas a 1** por paso. Las **8 teselas** inspeccionadas mantuvieron exactamente los hashes de geometría, los recuentos y la colisión; el punto de aparición fue el mismo y estuvo libre. Se capturaron Libertad, Vigía y Calixto con poses fijas; la prueba de salida y vuelta reconstruyó Libertad. El movimiento de comprobación fue por saltos controlados de cámara/jugador, no un playtest a pie o en auto.

**No aprobado**: el tiempo observado hasta que estuvo libre el control subió de **827 ms a 6.683 ms** en ese mismo entorno. No es una comparación de FPS ni permite extrapolar sobre un teléfono. El inicio deja de bloquear tanto, pero esperar cuatro teselas con todos sus adornos y subidas es demasiado costoso. Algunos pasos individuales aún tardan demasiado. La hipótesis siguiente es separar preparación mínima de colisión/entrada y carga visual; medir ambas. Probar primero que las colisiones del centro estén disponibles y que se pueda entrar sin esperar luces, árboles y detalles lejanos.

El ZIP incluye parche reversible, verificador de sintaxis, fuente del arnés y lecturas resumidas. Para reproducir sobre la copia de investigación, ejecutar `python preparar.py` y `node prueba.cjs base candidato --gate` con Playwright y Chromium. `--quick` omite capturas y recorrido; hay que servir las teselas de la base del juego. El parche requiere `git apply --check ARTIFICE-P0-02.patch` antes de usar en otra copia. No aplicar a la rama original, ni promover a APK hasta resolver la regresión y verificar la matriz completa.
