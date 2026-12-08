# P0-03 · Entrada con colisión y ciudad por fases (candidato retenido)

Aplicado a una copia HTML de prueba de Claude `4561622423885dc67a8098b90191f83bf5e5d4ac`. Incluye P0-01/P0-02, no se suma encima de ambos. La rama de Claude y main siguen intactas. Ningún recurso de arte nuevo.

El origen (0,0) anterior se encontraba en una unión de cuatro teselas. Este candidato prioriza el Parque de la Libertad en su coordenada real (-90,3; 32,8), prepara y registra las colisiones y vías, presenta muros y superficies, y permite entrar sin bloquearse por las tres mallas secundarias (detalle, árbol y luz). El jugador espera solo la tesela inicial y su posición se comprueba contra colisión real. Las otras se siguen construyendo al desplazarse.

## Evidencia
- **Tres variantes, paquetes precargados:** tiempo observado hasta control en la base 2.129 ms, P0-02 10.232 ms y P0-03 2.246 ms. La llamada síncrona de P0-03 duró 25 ms frente a 1.357 ms de la base en esa prueba. No es promedio ni FPS.
- **Segundo recorrido, paquetes precargados:** base 817 ms, candidato 3.407 ms hasta control. Guardadas seis capturas de Libertad, Vigía y Calixto; se expulsó y regeneró la tesela de Libertad. Ruta de comprobación con saltos controlados, no recorrido a pie continuo.
- **Cold start candidato:** 6.340 ms observados hasta control (prueba de navegador concurrente, no comparable como A/B). Pulsando avanzar, el jugador recorrió 2,04 m sin entrar en un sólido.
- **Integridad:** las 8 teselas de prueba conservaron hashes de posiciones, normales, UV, colores, índices, recuentos y colisión frente a la base. El registro de arranque registró 0 teselas completamente acabadas y 3 mallas accesorias pendientes al desbloquear el control. No hubo excepciones de página.
- **Veredicto:** mejora clara sobre P0-02 en la prueba de tres variantes, pero no demuestra vencer consistentemente a la base. Retenido, no promover ni fusionar. Chromium/SwiftShader sobre cuatro paquetes, no APK ni Android físico. Los picos aislados son sensibles a la carga del host y al cálculo de huellas; no son una traza de perfilado.

Siguiente: medir por separado parseo, geometría principal y búferes GL de arranque; probar preconstrucción de los datos mínimos del parque o preparar sus mallas fuera del primer fotograma antes de aceptar la fase. Mantener cerrada la puerta de arte hasta aplicar y verificar las 20 medidas.

## Cómo reproducir
`git apply --check ARTIFICE-P0-03.patch` sobre la base exacta. El arnés `prueba.cjs` compara HTML y teselas de la copia de investigación; `prueba-fria.cjs` vuelve a pedir los paquetes y comprueba un movimiento por entrada. Necesita Chromium con WebGL2 y el fixture de la ciudad; no existe APK en este ZIP.
