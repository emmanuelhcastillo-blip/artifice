# ARTÍFICE Online 1.3 · ciudad, creación y transporte

En Mundo Abierto, un civil agredido huye y los testigos cercanos se apartan. La primera agresión activa la búsqueda. La policía llega tras una demora y necesita línea de visión para disparar. Los enemigos armados de misiones y eventos conservan su papel. La población ambiental pasa de 16 a 11 peatones de día y de 7 a 5 de noche. Los peatones conservan su rumbo en la acera y se apartan entre sí.

Al reaparecer se cierra la búsqueda, se retiran los policías y los proyectiles hostiles, y se desactiva la persecución anterior. El jugador reaparece con la salud completa y seis segundos de protección. Una nueva agresión vuelve a activar la respuesta correspondiente.

**CREAR** envía el texto con un toque. «Soldado sin rifle» elimina el arma asignada por defecto. Las frases con puntuación únicamente dejan el inventario intacto y «sorpresa» sigue generando una creación al azar. Una misma palabra inventada conserva la forma que le asigna el motor.

**MONTAR** usa el animal o vehículo seleccionado. También permite subir a uno cercano cuando el espacio está despejado y el vehículo va despacio. Si la colocación falla por falta de espacio, se conserva la creación. Las colisiones cuentan la longitud del transporte. Frena para salir y usa **SUBIR** y **BAJAR** para controlar el vuelo. En la superficie hay que aterrizar antes de desmontar.

## Verificación

La prueba `tools/qa/ciudad-monturas.js` comprueba en Chromium la huida, la respuesta policial, el disparo bloqueado por un muro, el fin de la persecución tras reaparecer, la interpretación de frases, el choque de un autobús y los controles táctiles de moto y vuelo. Dos clientes completaron **Palabras a la defensa** y **Ruta del Verbo** en una sala local. Pasaron las 23 pruebas generales del servidor y las tres pruebas de misiones cooperativas.

El APK `1.3-online` usa el identificador y el certificado de Online 1.2. Las pruebas de juego se hicieron con controles táctiles simulados. Queda pendiente medir la fluidez y probar los controles en teléfonos físicos.
