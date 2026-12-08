# Sector 1 · Parque de la Libertad y sus cuatro frentes: atlas de referencias

Coordenadas del juego en metros: x hacia el este, z hacia el sur. El origen es 23,04735 N, −81,57745 O (como en `mundo_real.js`).

**Regla:** las fotos sirven de referencia para modelar. Nunca se usan como textura y no se suben al repositorio. Las de prensa sin licencia son «solo consulta».

**Columna «Estado»:**
- **confirmado:** lo prueba la fuente citada.
- **aprox.:** la fuente lo sugiere, pero la medida o la forma son interpretación.
- **pendiente:** no hay evidencia y no se modela, o se deja genérico.

## 1. Datos geométricos: OpenStreetMap (ODbL)

- **Extracto:** `tools/osm/matanzas-centro.osm`, descargado el 6-dic-2026 con la API 0.6 (`tools/osm/descargar.py`).
- **Sector:** `www/mundo/sectores/libertad.json`, generado con `python3 tools/osm/sector_libertad.py`.

| Elemento | Id OSM | Última edición en OSM | Qué prueba | Estado |
|---|---|---|---|---|
| Plaza peatonal de hormigón con 6 canteros | relación 14496533 | 2024-04-08 | Contorno de la plaza y forma de los 6 canteros: 4 grandes y 2 semicírculos junto al monumento | confirmado |
| 70 bancos | nodos `amenity=bench` | 2022-08-11 a 2026-01-21 | Posición de cada banco | confirmado; el modelo del banco es aprox. |
| 35 farolas | nodos `highway=street_lamp` | 2022-08-07 a 2026-01-21 | Posición de cada farola | confirmado; el modelo es aprox. |
| Árboles del parque | nodos `natural=tree` | 2017-01-03 a 2026-10-15 | Posición de cada árbol. OSM no da la especie salvo las palmas | confirmado (posición) |
| José Martí | nodo 4311165481 | 2025-06-25 | Posición, 5,5 m de alto, escultor Salvatore Buemi | confirmado |
| Estatua de la Libertad | nodo 9937963609 | 2022-08-15 | Está 2,86 m al sur de Martí, así que el grupo mira al sur | confirmado |
| Leda y el cisne | nodo 9928527540 | 2026-07-29 | Posición, 2 m de alto, autor Juan López Conde | confirmado |
| Fuente de Leda | relación 16942396 | 2024-01-05 | Vaso de ≈0,9 m de radio y borde de ≈1,6 m | confirmado |
| Muro de piedra de la plataforma de Leda | vía 1087353333 | 2025-03-08 | Llega a un radio de ≈5,4 m | confirmado |
| Escalones de Leda | vías 1085478180/81/83/84 | 2025-03-08 | 4 tramos (O, E, N, S) de 6 escalones cada uno. Por la longitud, llegan hasta un radio de ≈6,9 m | confirmado |
| Verja conmemorativa del monumento | vía 1365555466 | 2025-03-08 | Anillo de 5,6 a 6,2 m de radio. Inscripción de 1909: «Por suscripción popular… Dr. Ramón L. Miranda» | confirmado |
| Escalinatas norte y sur del monumento | vías 1246949534/35 | 2024-02-06 | Tramos de ≈6 m de largo | confirmado (posición); el número de peldaños es aprox. |
| Palacio de Gobierno | relación 16657857 | 2024-04-08 | Planta del edificio, en el frente este | confirmado |
| Gener y del Monte, Empresa Eléctrica, Sala White, Hotel Velazco, Teatro Velazco | vías 423220840 a 423220844 | — | Planta y nombre del frente norte, en la calle Contreras | confirmado |
| Museo Farmacéutico | vía 135471607 | — | Planta del frente sur, en Milanés. OSM le da 4,6 m de alto, una cifra que no es fiable | confirmado (planta) |
| Hotel Louvre | relación 16657852 | 2023-11-05 | Planta del frente sur | confirmado (planta) |

## 2. Fuentes escritas

| Fuente | Fecha | Qué dice | Uso |
|---|---|---|---|
| [EcuRed, «Parque de La Libertad»](https://www.ecured.cu/Parque_de_La_Libertad) | Sin fecha. El 8-dic-2026 respondió HTTP 503; se cita lo que recoge `fuente/mtz_libertad.js` | Grupo escultórico de Buemi, inaugurado el 24-feb-1909. La Libertad es una mujer con cadenas rotas y Martí, de más de 4 m, la corona | Composición del monumento |
| [Lonely Planet, «Parque Libertad»](https://www.lonelyplanet.com/cuba/matanzas/attractions/parque-libertad/a/poi-sig/486346/358018) | Sin fecha | Martí de bronce de 1909. La Libertad tiene los brazos abiertos y cadenas rotas en las muñecas | Material de Martí |
| [TripCuba, «La Libertad park»](https://tripcuba.org/la-libertad-park-matanzas) | Sin fecha, leída el 8-dic-2026 | Antigua Plaza de Armas. Nombra los edificios que lo rodean, sin describirlos | Lista de edificios |

## 3. Fotografías: referencia de modelado, no textura

| Clave | Qué muestra | Origen | Fecha de captura | Ángulo | Qué prueba | Estado |
|---|---|---|---|---|---|---|
| N02 | Biblioteca Gener y del Monte, fachada a Contreras | Fototeca del dueño (Drive), copiada en la sesión anterior. **El enlace exacto y la fecha no se pudieron recuperar en esta sesión** | Sin EXIF | Frontal, desde la acera de enfrente | 2 plantas de piedra gris. Abajo, 5 vanos de medio punto con antepecho de balaustres (el último es puerta). Arriba, 3 vanos de medio punto y 2 rectos con persiana clara, balcón corrido de hierro, cornisa y remate curvo con escudo. El vecino del este es azul | confirmado (composición); alturas aprox. |
| c50 | La misma fachada, con la bandera colgada | Wikimedia Commons, «Casino Español, Matanzas Cuba.jpg» | Sin EXIF | Oblicuo, desde el suroeste | Confirma lo de N02 y el vecino azul | confirmado |
| E02 | Palacio de Gobierno, fachada lateral y esquina | Fototeca del dueño (Drive). Enlace y fecha pendientes | Sin EXIF | Oblicuo, desde la acera | Revoque gris claro, zócalo rojo, vanos rectos altos, balcones individuales de hierro sobre ménsulas arriba, cornisa y gran portal de arco | confirmado en esa cara; que la cara del parque sea igual es aprox. |
| E03 | Soportal interior del Palacio | Fototeca del dueño (Drive). Enlace y fecha pendientes | Sin EXIF | Bajo el soportal | Pared amarilla, vanos con marco blanco y techo de vigas de madera | **no se modela**: no se sabe en qué cara está |
| c51 | Museo Farmacéutico, fachada a Milanés | Flickr/Commons, «Museo Farmaceutico, Matanzas, Cuba (5978561242).jpg», autor E. Huybrechts | 2011 (serie de Flickr) | Frontal | Planta baja de piedra gris con 1 puerta recta y 4 vanos de medio punto con reja y luceta en abanico. Planta alta crema y amarilla con pilastras blancas, 4 vanos con montante y balcón corrido. Farola de hierro delante | confirmado (composición); por la fecha puede haber cambios de color |
| c02 | Calle 290 junto al parque | Wikimedia Commons, «Matanzas, Calle 290.jpg» | Sin EXIF | Desde la calle | Losas mojadas, bancos, árboles frondosos y buganvillas | confirmado (ambiente) |
| N04 | Hotel Velazco | Fototeca del dueño (Drive), revisada en la sesión anterior. **No está en este equipo** | — | — | Crema con bandas, zócalo gris y puertas altas verde oscuro | aprox. (de nota, no de foto a la vista) |

## 4. Qué se modeló y con qué evidencia

### Interior del parque

| Elemento | Evidencia | Estado |
|---|---|---|
| Árboles | Solo los 32 de OSM. Se quitaron los 18 «sembrados» al azar | confirmado |
| Bancos y farolas | Los 70 bancos y las 35 farolas están en su posición de OSM. Cada banco mira al paseo, de espaldas al cantero más cercano | posición confirmada; modelos aprox. |
| Monumento | Martí de bronce arriba y la Libertad 2,86 m al sur, más baja, sobre una plataforma circular con la verja de hierro de OSM (aberturas al N y al S) y escalinatas N y S | forma del pedestal aprox. |
| Plataforma de Leda | Muro de piedra de r = 5,4 m y 0,9 m de alto, con 4 tramos de 6 escalones. La fuente y la escultura están encima | altura aprox.: 6 escalones de 0,15 m |

### Fachadas por ficha

La ficha solo se aplica en la cara que mira al parque (`fuente/sector_libertad.js`, `SL_FICHAS`).

| Edificio | Evidencia | Qué se modeló |
|---|---|---|
| Gener y del Monte | N02, c50 | La composición completa |
| Museo Farmacéutico | c51 | La composición. La altura pasa de 4,6 m (OSM) a 11 m (foto) |
| Palacio de Gobierno | E02 | Zócalo rojo, vanos rectos, balcones sobre ménsulas y cornisa. La galería porticada no se modela |
| Hotel Velazco | N04, de nota | Colores, bandas y puertas verdes. El número de ejes es aprox. |
| Empresa Eléctrica | Vecino azul en N02 y c50 | Solo el color |

**Pendiente**, por falta de foto actual de la fachada: Sala White, Teatro Velazco, Hotel Louvre, San Severino, Salud Pública y el resto de los frentes oeste y sur. Siguen con la fachada genérica y no se les inventó ningún detalle.
