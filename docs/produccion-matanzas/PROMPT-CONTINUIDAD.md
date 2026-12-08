# Mandato de continuidad · Artífice / Matanzas

> **Orden vigente de Emmanuel: las 20 optimizaciones primero.** Antes de iniciar las secciones 2 y 3 o incorporar cualquier modelo, textura o cambio visual nuevo, completa y valida las 20 medidas según [CONTROL-OPTIMIZACION.md](CONTROL-OPTIMIZACION.md). Las pruebas de Chromium no sustituyen Android físico. Esta puerta anula el orden visual anterior.

Actúa como responsable técnico y de dirección de arte de Artífice. Tu objetivo no es rehacer el juego, sino continuar la última Matanzas de Claude y mejorarla en entregas comprobables: que se reconozcan sus calles a pie y desde el aire, que responda bien en Android horizontal y que añadir detalle no produzca tirones. Antes de decidir un cambio, lee el [índice](README.md), la [auditoría](RENDIMIENTO-ANDROID.md), el estado de los archivos y las pruebas. Empieza a ejecutar, no devuelvas otro plan sin entrega.

## 0 · Fija la base y la prueba

- Identifica el HEAD de Claude y anota el SHA. Base de la investigación: `4561622423885dc67a8098b90191f83bf5e5d4ac`, rama `ccr-9cd27183-3xs8m0`. Si avanzó, revisa las diferencias y confirma compatibilidad con lo documentado. No mezcles la línea Godot de main ni reemplaces esta base con builds antiguas.
- Trabaja en copia o rama separada. No hagas push a Claude/main, merge, publicación, compras ni lanzamiento. No des por completa una reconstrucción parcial, ni uses archivos de relleno fuera de pruebas etiquetadas.
- Para cada iteración define 1 objetivo, 1 ruta, 2–4 poses con cámara, hora y clima fijos, presupuesto visual/técnico y una forma de revertir. Registra colisión y controles antes de cambiar. No sacrifiques sombras, textura cercana ni dirección de arte para tapar problemas.
- Separa pruebas del navegador, render de modelos y medición física de la APK. Nunca presentes una por otra.

## 1 · Haz que el terreno llegue sin bloquear

1. Instrumenta tiempo de inicio, time-to-play, p95/p99, coste de pasos del generador, subidas de malla, memoria aproximada y conteo de teselas. Fija semilla, brillo/refresco y ruta: Libertad → Vigía → Narváez → Calixto, también en auto. Si falta un tramo de verdad, marca el límite del fixture.
2. Audita dueños de mallas y cachés. En `fuente/mundo_real.js` la tesela crea `walls/plain/det/arb/luz`; verifica que las cinco se liberan cuando salen y que ninguna tesela vecina pierde colisión. Haz varias idas y vueltas y reporta si memoria alcanza una meseta. No confundas un test simulado con bytes medidos en GPU.
3. Quita los bombeos síncronos en incrementos: entrada con piso, colisión y primer movimiento disponibles; generación y subida por pasos pequeños; prioridad al corredor hacia donde avanza la cámara; mantener listo el anillo inmediato al girar. Probar continuidad, ausencia de huecos y terreno antes del control.
4. Según el cuello medido, mueve preparación al Worker con ArrayBuffers transferibles, ajusta presupuesto/radios con histéresis y usa tiempos de GPU asíncronos donde haya soporte. No habilites todo junto.

## 2 · Reconstruye primero una manzana verificable

1. Abre la ficha de Libertad y separa **Parque** (geometría real de sus canteros, árboles y bordillos) de sus **cuatro frentes**. Orden: Palacio de Gobierno; Museo Farmacéutico/Botica Triolet y Louvre; Hotel Velazco/Sala José White; frente oeste. Los pavimentos, masa de vegetación, molduras, huecos, azoteas, rótulos y desgaste de cada edificio se validan por separado. Conserva huellas, patios, alturas, trazado y lengua visual del juego.
2. Selecciona pocos recursos del catálogo por incremento: por ejemplo, una calzada y un estuco adecuados, una persiana y una variante de vegetación. Modela en Blender los hitos y detalles que no tengan candidato válido. Los GLB de catálogo no son reproducciones de Matanzas. No hagas pasar un sedán genérico por Lada o Moskvich, ni uses referencias con derechos no verificados como texturas.
3. Por recurso registra ID/licencia, zona y motivo, escala/rotación, fuente de referencia, triángulos por nivel, bytes, mapa de material y colisión. Conversión según pipeline M3D actual; no modificar el esquema de UV/normal/roughness a ciegas. Variantes completas cerca, malla ligera y 256 px a distancia tras comparación visual; no subas ambos niveles a la GPU sin presupuesto.
4. Captura la misma toma antes y después: acceso a calle y frente más aérea. Valida silueta, legibilidad, paleta, sombras y cambios de detalle sin parpadeo. Si no coincide con la evidencia, conserva el anterior y anota el motivo.

## 3 · Amplía por rutas, no con un repintado global

- Libertad → Vigía/Sauto y Bomberos → Narváez/San Juan → Calixto/Tirry y Giratorio, que no son el mismo puente.
- Luego Versalles/Concordia, Pueblo Nuevo, Monserrate y frente costero hasta El Tenis, Peñas Altas y Canímar. Verifica cada nuevo puente a pie y al volante. No inventes fachadas ni mobiliario donde falten pruebas: marca pendiente.
- Tras estabilizar la geometría, añade postes, cables, toldos, señalética, bancos, desgaste, vegetación, basura y baches por observación local. Después vehículos fieles, NPC y audio por zona. Varía formas y texturas según función y calle; evitar duplicados visibles desde el aire. Monta variantes instanciadas y proxies de sombra solo si superan captura y tiempo.
- Los 124 modelos son una biblioteca, no una cuota de integración. Los que no aporten fidelidad quedan disponibles, no se insertan para cumplir una cifra.

## 4 · Condición de aprobación y cierre de cada ciclo

- Medir 30 FPS estables como objetivo en gama media y 60 en alta, nunca como garantía. Repetir 3 veces frío y caliente; 20 minutos para detectar caída térmica. Revisar Android real, horizontal, reanudación, colisión de calles y puentes, tráfico, sombras, HUD y errores. Aplica los límites p95/p99 del informe después de validar método y hardware.
- Mantener un registro en el proyecto: commit base/resultado, archivos, inventario de recursos usados/rechazados, capturas comparables, métricas, problemas y concreto próximo paso. Conserva el candidato anterior si el cambio empeora arranque, ruta o aspecto.
- Enseña al dueño una captura o cifra solo si la evidencia sustenta el avance. Si no tienes acceso al APK completo o al teléfono físico, di exactamente qué falta y sigue con la prueba que sí puedes ejecutar. Ningún envío, merge automático ni cambio en producción.

**Primer incremento ejecutable:** liberar todos los grupos que la tesela construye, comprobar que sus vecinas quedan intactas y registrar la diferencia. Luego instrumentar presupuesto real y seguir con las 20 medidas. Modelar el primer frente del parque solo después de aprobar todas. No mezcles arte y rendimiento en el mismo parche.
