# Sector 1: Parque de la Libertad. Informe del hito (8-dic-2026)

Rama `trabajo/fase1-rendimiento`. Solo se probó en el navegador (Chromium + SwiftShader, por CPU). **No se probó en un Android físico.**

## Qué cambió

### Interior del parque
Los datos salen de OSM con `tools/osm/sector_libertad.py`, que escribe `www/mundo/sectores/libertad.json`. Los ids y las fechas están en `ATLAS.md`.

- **Árboles:** ya no se siembran árboles al azar dentro del parque (`slSinSiembra`). Quedan los 32 árboles mapeados en OSM.
- **Bancos:** 70 bancos en su posición de OSM, cada uno mirando al cantero o al borde más cercano. Tienen colisión.
- **Farolas:** 35 farolas de globos en su posición de OSM. Tienen colisión. Los globos se dibujan de día y de noche.
- **Monumento a Martí:**
  - plataforma circular con reja de hierro y aberturas al norte y al sur;
  - pedestal y estatua (5,5 m según OSM; escultor Salvatore Buemi);
  - estatua de la Libertad al sur;
  - escalinatas con el número de peldaños de OSM, que se pueden subir.
- **Leda y el cisne** (Juan López Conde): plataforma del vaso, anillo de paso, muro y escalinatas que se pueden subir.

### Fachadas con ficha
Cada ficha está en `fuente/sector_libertad.js` (`SL_FICHAS`), con la evidencia comentada. Solo se aplica a la pared que da al parque.

| Edificio | Qué tiene la ficha |
|---|---|
| Biblioteca Gener y del Monte (frente norte) | 5 arcos abajo con balaustradas; arriba, 3 vanos arqueados y 2 rectos con persiana; balcón corrido y frontón |
| Museo Farmacéutico (frente sur) | Bajo almohadillado gris, con 1 puerta y 4 arcos con reja clara; balcón corrido y 4 ventanas arqueadas arriba |
| Palacio de Gobierno (frente este) | Zócalo rojo, vanos rectos (algunos de madera) y balcones sobre ménsulas |
| Hotel Velazco (frente norte) | Bandas, zócalo gris y puertas altas verdes; balcones arriba |
| Empresa Eléctrica | Solo el color |

### Arreglo de un fallo de color
Las puertas verde oscuro salían como paneles crema en columnas alternas. La causa es la regla de follaje del shader (`hoja`, en `engine.js`): cualquier superficie donde el verde domina recibe la textura de hojas proyectada desde arriba. Se resolvió eligiendo un verde con más azul (0x2e4a48), sin tocar el shader.

### Colisiones
Se añadieron:
- cajas giradas para bancos y farolas;
- cajas `piso`, que permiten subir escalones de hasta 0,6 m (`pushBoxes` las ignora y `groundH` las respeta según su polígono).

### Herramientas de prueba
- `tools/qa/sector.js`: poses fijas a las 10:00.
- `tools/qa/colision_libertad.js`
- `tools/qa/video_sector.js`
- `desglose.js` y `recorrido.js` aceptan ahora `WWW=` para medir otra build.

## Evidencia
- **Antes y después** desde la misma posición, hora y ángulo, en `antes/` y `despues/`. Son 8 poses: 4 a pie (norte, este, sur, oeste), Martí, Leda y 2 aéreas.
- **Frentes:** `antes_frentes/` y `despues_frentes/`. La comparación con las fotos de referencia se entregó aparte: esas fotos no se suben al repositorio porque son solo de consulta.
- **Recorrido sin cortes:** `recorrido.mp4` dura 4 min y pesa 1,9 MB. Atraviesa el parque y sube las escalinatas de Leda. La altura máxima sobre el terreno fue de 1,05 m, así que no hubo saltos raros.
  - Se grabó antes del arreglo del verde del Velazco.

## Rendimiento
Medido con Chromium + SwiftShader, en la misma ruta y en la misma máquina. No es Android.

| Métrica | Antes | Después |
|---|---|---|
| p50 de cuadro (mediana de los tramos) | 283 ms | 266,6 ms |
| p95 de cuadro (mediana) | 367 ms | 333 ms |
| Peor p95 | 583 ms | 567 ms |
| Tirones de más de 100 ms | 1090 | 1136 (+4 %) |
| Memoria GL | 65,3 MB | 64,9 MB |
| Tiempo desde «Jugar» hasta tener el control | 1214 ms | 1064 ms |
| Triángulos en la pose «libertad», total | 159 212 | 178 828 (+12 %) |
| Triángulos de las teselas de ciudad | 133 740 | 157 714 (+18 %) |

Lectura honesta:
- El tiempo de cuadro no empeora, y la memoria y el arranque tampoco.
- **Los triángulos sí suben un 12 % en el parque.** En SwiftShader eso no se nota porque el coste lo pone el rasterizado.
- En un teléfono con GPU podría notarse. Hay que medirlo en un Android físico antes de dar el sector por cerrado.

Coste en triángulos por pieza:

| Pieza | Triángulos |
|---|---|
| Banco | 130 |
| Farola | 120 |
| Globos de farola | 108 |
| Monumento | 4390 |
| Plataforma de Leda | 384 |
| Ficha Gener | 2674 |
| Ficha Museo | 1422 |
| Ficha Palacio | 1180 |
| Ficha Velazco | 1138 |

## Colisiones medidas (`colision_libertad.js`)

| Prueba | Resultado |
|---|---|
| Escalinata oeste de Leda | Se sube hasta 0,9 m |
| Muro de Leda, en diagonal | Bloquea a r ≈ 5,8 m |
| Escalinata norte de Martí | Se sube hasta 0,57 m y se detiene en el pedestal |
| Farola | Bloquea a 0,67 m |
| Banco | Bloquea a 0,75 m |

En todos los casos hubo 0 errores de página.

## Lo que no está verificado o queda pendiente
- **Android físico:** el rendimiento no se ha medido en un teléfono.
- **Fotos N02, E02 y E03:** faltan los enlaces de Drive y las fechas exactas. La foto N04 no está en disco.
- **Frente oeste y sur:** varios edificios siguen genéricos:
  - Sala White
  - Teatro Velazco
  - Louvre
  - San Severino
  - Salud
- **Palacio de Gobierno:** la galería de arcos que se ve en E02 no se modeló, porque no está confirmado que dé al parque.
- **Formas aproximadas:** el pedestal de Martí y los modelos de banco y farola son aproximados, no medidos.
- **Número de ejes y plantas del Velazco:** interpretado de fotos.
- **Regla de follaje del shader:** cualquier verde dominante en una pared vertical se ve como hojas. Afecta también a fachadas genéricas fuera de este sector y conviene corregirlo en el motor más adelante.
