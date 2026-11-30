# ARTÍFICE Online 1.4 · render urbano y combate

Los oficios urbanos conservan su propio modelo articulado al cargar los paquetes 3D. Las copas usan una malla simplificada a distancia. La hierba usa menos geometría y se dibuja cerca de la cámara. Las sombras de contacto se difuminan y desaparecen con la altura. El cielo se renderiza en los píxeles libres de geometría opaca y toma el color de la bruma cuando hay niebla.

El combate local calcula los impactos con volúmenes orientados al personaje. Cabeza, torso y piernas tienen límites independientes en los humanoides. La cámara actualiza la dirección del disparo con el movimiento del mismo fotograma. La ayuda táctil exige un blanco visible. Los muros y la diferencia de altura pueden impedir un golpe de espada.

## Medición

Misma cámara, personajes, vehículos y calidad alta en Chromium, con resolución interna al 65 %, renderizado por software y modelos cargados. Los valores incluyen el pase de sombras.

| Escena | Online 1.3 | Online 1.4 | Reducción de triángulos |
| --- | ---: | ---: | ---: |
| Plaza | 128.928 | 102.158 | 20,8 % |
| Avenida | 101.553 | 74.616 | 26,5 % |

`tools/qa/pulido.js` comprueba los impactos a distintas alturas, el espacio junto al personaje, la obstrucción de disparos y golpes, la ayuda táctil, la niebla y el terreno de dos planetas. Se ejecutaron las pruebas de ciudad, creación y monturas, las 23 comprobaciones generales del servidor y las tres de misiones cooperativas. Dos clientes completaron defensa y ruta en el servidor público.

La versión `1.4-online` conserva el identificador y el certificado de Online 1.3. Los recuentos de triángulos indican carga de geometría. La medición de FPS sostenidos, temperatura y tacto queda pendiente en teléfonos físicos.
