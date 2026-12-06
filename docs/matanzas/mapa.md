# Mapa real de Matanzas en ARTÍFICE

Agente cartógrafo, 6 dic 2026. Genera `fuente/mtz_mapa.js` (constante `MTZ_MAPA`) a partir de OpenStreetMap.

![Comparación: OSM real (izquierda) y rejilla del juego (derecha)](comparacion.png)

`comparacion.png`: a la izquierda, OSM a escala lineal (calles, parques en verde, ríos y bahía en azul, puentes en amarillo, hitos en rojo). A la derecha, la rejilla del juego (19×19 sectores de 44 m) con las calles reales transformadas en gris, el cauce real en celeste y la costa real en blanco. Cada puente amarillo tiene una rayita hasta el punto donde cae el puente real. `mapa.png` es solo la mitad derecha.

## Datos
- **Trazado:** `tools/osm/matanzas-centro.osm`, recuadro lon −81.595..−81.560 y lat 23.030..23.062, con licencia ODbL. Se procesó con Python (`xml.etree`, numpy y PIL).
- **Alturas:** SRTM 30 m, consultado en `api.opentopodata.org/v1/srtm30m` (4 peticiones de 100 puntos). En cada sector se tomó el punto real que cae en su centro.
- Google Maps no se usó.

## Transformación real → juego
1. **Metros locales.** El origen es el centroide del Parque de la Libertad (OSM way 135471601, 23.04707 N, −81.57833 O). x = (lon−lon0)·102 474 m, hacia el este. z = −(lat−lat0)·110 574 m, hacia el sur.
2. **Rotación.** La retícula colonial casi no está girada:
   - Las calles N-S (Santa Teresa, Ayuntamiento, Jovellanos…) están a 89–91°, así que no se rota.
   - Las calles E-O se abren en abanico: 4,5–5,5° al norte (Daoiz, Velarde, Jáuregui) y 0,3–2° al sur (Medio, Río).
   - En vez de un único giro, cada calle E-O real se ajustó como una recta propia por mínimos cuadrados. Contreras y Milanés, que son curvas, se ajustaron solo en su tramo central.
3. **Escala: 1 manzana real = 1 sector.** Cada calle real cae exactamente en una calle del juego (las líneas i±0,5 y j±0,5), y entre dos calles se interpola linealmente. Así la secuencia y el número de manzanas entre hitos son los reales.
   - **Columnas (calles N-S):**

     | Calle | Capricho | San Gabriel | D. Mujica | Compostela | América | 2 de Mayo | Manzaneda | Zaragoza | **Santa Teresa** | **Ayuntamiento** | Jovellanos | Matanzas | Plaza de la Vigía | Ayllón |
     |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
     | i | −9,5 | −8,5 | −7,5 | −5,5 | −4,5 | −3,5 | −2,5 | −1,5 | **−0,5** | **0,5** | 1,5 | 2,5 | 3,5 | 4,5 |

     Más allá, una manzana cada 113 m. Entre Compostela y D. Mujica hay 214 m y se partieron en dos manzanas.
   - **Filas (calles E-O):**

     | Calle | Jesús María | Jáuregui | Salamanca | Velarde | Daoiz | Manzano | **Contreras** | **Milanés** | Medio (Independencia) | Río | orilla norte del San Juan (Paseo de Narváez) | orilla sur (Comercio) | Refugio | San Andrés | San Sebastián | San Juan Bautista |
     |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
     | j | −7,5 | −6,5 | −4,5 | −3,5 | −2,5 | −1,5 | **−0,5** | **0,5** | 1,5 | 2,5 | 3,5 | 4,5 | 5,5 | 6,5 | 7,5 | 8,5 |

     Entre Jáuregui y Salamanca hay 157 m y se partieron en dos manzanas. Las orillas del San Juan definen su propia fila (j=4), así que el río queda recto en el juego. Por eso la fila j=3 (entre Río y el Narváez) se estrecha mucho junto a la Vigía.
   - **Factor de escala.** Las manzanas de Matanzas son rectangulares: unos 113 m de paso E-O por unos 77 m N-S. Por eso el factor es 44/113 ≈ **0,39** en x y 44/77 ≈ **0,57** en z. Se eligió respetar el número de manzanas (lo que pidió el dueño) antes que la isotropía. Las distancias son proporcionales **por eje**, no en diagonal.
4. **Afueras comprimidas.** Fuera del núcleo, la escala se reduce para que quepan los hitos lejanos:
   - Al este de i=6: ×0,5.
   - Al oeste de i=−8: ×0,35.
   - Al norte de j=−8: ×0,4.
   - Al sur de j=7: ×0,35.
   - Lo que queda fuera por menos de un sector se lleva al borde: Parque René Fraga, Parque Recreativo Monserrate, Parque de Pueblo Nuevo.
   - **Monserrate** (real a (−8,6, −10,8)) y **San Severino** (real a (11,5, −10,2)) van a las esquinas (−9,−9) y (9,−9): **no están a escala**.
5. **Tamaño del mundo.** `half=10`, con i y j de −9 a 9. Se cambiaron `OPENHALF=10` (fuente/game5.js) y `MTZ.HALF=10` (fuente/matanzas.js). Con half=8 el Yumurí y Versalles quedaban fuera.
6. **Clasificación de cada sector.** Se rasterizó todo en coordenadas del juego a 2 px/m y se clasificó así:
   - `mar`: más del 45 % del sector dentro del polígono de la bahía. La bahía se cierra con las *coastline* reales.
   - `rio_ew`/`rio_ns`: cadena 4-conexa que sigue el eje OSM de cada río hasta el mar.
   - `hito`.
   - `parque`: más del 12 % de verde. Además, **toda** zona verde de OSM (park, garden, playground, pitch, stadium, grass, recreation_ground, zoo) de más de 150 m² convierte en `parque` la manzana donde cae su centro.
   - `loma`: altura SRTM de 62 m o más.
   - `campo`: matorral o humedal sin calles.
   - `malecon`: tierra con el mar a su lado +x.
   - `manzana`: el resto.

## Mapa ASCII
```
      -9 -8 -7 -6 -5 -4 -3 -2 -1  0  1  2  3  4  5  6  7  8  9
  -9   H  P  ^  #  #  .  .  =  =  %  #  #  P  #  #  #  P  H  H
  -8   ^  ^  ^  #  #  #  P  #  #  =  =  |  H  P  H  #  M  ~  ~
  -7   ^  ^  ^  #  #  P  #  #  P  #  #  =  |  P  #  #  M  ~  ~
  -6   ^  ^  #  #  #  #  #  #  #  #  #  #  |  #  #  P  M  ~  ~
  -5   ^  ^  P  #  #  #  #  #  #  #  #  #  |  #  #  #  M  ~  ~
  -4   ^  ^  #  #  #  #  #  #  #  #  #  #  =  %  P  M  ~  ~  ~
  -3   ^  #  #  #  #  #  #  #  #  #  #  #  #  +  %  ~  ~  ~  ~
  -2   ^  #  #  #  #  #  #  #  #  #  #  #  #  P  =  ~  ~  ~  ~
  -1   #  #  #  #  #  P  #  #  H  H  #  #  P  #  M  ~  ~  ~  ~
   0   P  #  #  #  #  P  #  #  #  H  H  #  H  #  Z  M  ~  ~  ~
   1   #  #  #  #  #  #  #  #  #  H  H  #  H  H  P  M  ~  ~  ~
   2   #  #  #  #  #  #  #  #  #  #  #  #  H  H  P  M  ~  ~  ~
   3   #  #  #  #  #  P  #  #  #  #  #  #  P  #  P  M  ~  ~  ~
   4   #  #  #  #  =  +  =  =  =  =  =  =  +  +  +  =  ~  ~  ~
   5   #  #  #  #  |  #  #  #  #  #  #  P  #  P  P  M  ~  ~  ~
   6   #  #  #  #  |  #  #  #  #  #  #  #  #  #  P  M  ~  ~  ~
   7   #  #  #  #  |  #  #  #  #  #  #  #  #  #  #  M  ~  ~  ~
   8   #  #  #  #  |  #  #  #  #  #  #  #  #  #  P  P  M  ~  ~
   9   P  P  .  .  |  #  #  #  #  #  P  #  P  P  P  #  P  M  ~
```
Leyenda:
- `#` manzana, `P` parque, `Z` plaza, `H` hito, `^` loma, `.` campo, `M` malecón, `~` mar.
- `=` río E-O, `|` río N-S. `+` es un río E-O con puente en su calle +x, y `%` un río N-S con puente en su calle +z.
- Ejes: +x es el este (bahía) y +z el sur. (0,0) es el Parque de la Libertad, donde aparece el jugador.

## Puentes (solo los reales de OSM)
Un sector de río sin entrada en `puentes` deja su calle cortada por el agua, como en la realidad. Entre Sánchez Figueras y Calixto García hay 7 calles cortadas por el San Juan.

| Puente real (OSM) | Río | Sector | Calle | `nombre` | tipo | posición real en sectores |
|---|---|---|---|---|---|---|
| Puente de la Concordia | Río Yumurí | (4,-3) | calle +x (N-S) | `puente_concordia` | piedra | (4.73, -2.93) |
| pasarela peatonal junto a la Concordia (OSM sin nombre) | Río Yumurí | (4,-4) | calle +z (E-O) | `pasarela_yumuri` | moderno | (4.45, -3.38) |
| Puente Dubrocq (ferrocarril, Ramal Dubrocq) | Río Yumurí | (5,-3) | calle +z (E-O) | `puente_dubrocq` | hierro | (5.08, -2.40) |
| pasarela peatonal del Yumurí alto (OSM sin nombre) | Río Yumurí | (0,-9) | calle +z (E-O) | `pasarela_alto_yumuri` | moderno | (0.23, -8.26) |
| Puente Sánchez Figueras | Río San Juan | (-4,4) | calle +x (N-S) | `puente_sanchez_figueras` | hierro | (-3.47, 4.10) |
| Puente Calixto García | Río San Juan | (3,4) | calle +x (N-S) | `puente_calixto_garcia` | hierro | (3.70, 3.99) |
| Puente Giratorio (ferrocarril) | Río San Juan | (4,4) | calle +x (N-S) | `puente_giratorio` | hierro | (4.92, 3.91) |
| Viaducto Matanzas-Varadero | Río San Juan | (5,4) | calle +x (N-S) | `viaducto_varadero` | moderno | (5.90, 4.04) |

No se incluyen tres puentes del extracto que quedan fuera del mapa o no cruzan estos ríos: Ferrocarril Central, Vía Blanca y Carretera de Cumbre (estos dos sobre un desagüe, fuera de la rejilla).

## Distancias: real frente a juego
| tramo | real (m) | real Δx / Δz | juego (m) | juego Δx / Δz | Δx juego/real | Δz juego/real |
|---|---|---|---|---|---|---|
| pasarela_alto_yumuri → pasarela_yumuri | 676 | 496 / 460 | 282 | 176 / 220 | 0.36 | 0.48 |
| pasarela_yumuri → puente_concordia | 41 | 31 / 28 | 31 | 22 / 22 | — | — |
| puente_concordia → puente_dubrocq | 52 | 40 / 34 | 31 | 22 / 22 | — | — |
| puente_sanchez_figueras → puente_calixto_garcia | 852 | 839 / 147 | 308 | 308 / 0 | 0.37 | 0.00 |
| puente_calixto_garcia → puente_giratorio | 129 | 125 / 31 | 44 | 44 / 0 | 0.35 | — |
| puente_giratorio → viaducto_varadero | 112 | 111 / 11 | 44 | 44 / 0 | 0.40 | — |
| libertad → catedral | 175 | 148 / 93 | 62 | 44 / 44 | 0.30 | 0.47 |
| libertad → vigia_plaza | 449 | 430 / 130 | 139 | 132 / 44 | 0.31 | 0.34 |
| libertad → sauto | 460 | 448 / 107 | 181 | 176 / 44 | 0.39 | 0.41 |
| vigia_plaza → sauto | 29 | 18 / 23 | 44 | 44 / 0 | — | — |
| libertad → estacion_tren | 674 | 402 / 541 | 376 | 132 / 352 | 0.33 | 0.65 |
| libertad → san_pedro | 818 | 560 / 596 | 415 | 220 / 352 | 0.39 | 0.59 |
| puente_calixto_garcia → puente_concordia | 446 | 104 / 433 | 311 | 44 / 308 | 0.42 | 0.71 |
| puente_sanchez_figueras → puente_calixto_garcia | 852 | 839 / 147 | 308 | 308 / 0 | 0.37 | 0.00 |

Con 1 manzana = 1 sector, la razón esperada es **≈0,39 en E-O** y **≈0,57 en N-S** (manzanas reales de 113×77 m). Los tramos dentro del núcleo la cumplen con un margen de ±0,1. Las excepciones son dos:
- Los tramos de menos de una manzana (Concordia, pasarela y Dubrocq, o la Vigía y el Sauto) se redondean a la calle más cercana.
- El San Juan, que en el juego se hizo recto (Δz = 0).

## Hitos
| hito | sector | posición real en sectores | fuente |
|---|---|---|---|
| `sauto` | (4,1) | (3.70, 1.04) | OSM «Teatro Sauto» |
| `san_severino` | (9,-9) | (11.51, -10.17) | OSM «Castillo de San Severino» (fuera de escala: lleva a la esquina NE) |
| `libertad` | (0,0) | (-0.01, -0.04) | OSM leisure=park «Parque de la Libertad» |
| `palacio_gobierno` | (1,0) | (0.66, -0.11) | OSM multipolígono «Palacio de Gobierno» |
| `hotel_velasco` | (0,-1) | (0.21, -0.70) | OSM «Hotel Velazco» (Contreras) |
| `farmacia_triolet` | (0,1) | (-0.32, 0.60) | OSM «Museo Farmacéutico» |
| `casino_espanol` | (-1,-1) | (-0.34, -0.69) | OSM biblioteca «Gener y del Monte» (antiguo Casino Español) |
| `vigia_plaza` | (3,1) | (3.52, 1.40) | centro de Junco, Sauto, Bomberos y Ediciones Vigía (OSM) |
| `junco` | (3,0) | (3.48, 0.29) | OSM «Palacio de Junco» |
| `bomberos` | (4,2) | (3.88, 2.12) | OSM «Estación de Bomberos Enrique Estrada» / Museo de los Bomberos |
| `ediciones_vigia` | (3,2) | (3.33, 2.21) | OSM «Ediciones Vigía» |
| `catedral` | (1,1) | (1.27, 1.02) | OSM «Catedral de Matanzas» |
| `san_pedro` | (5,-8) | (4.80, -8.15) | OSM «Iglesia San Pedro» (Versalles) |
| `estacion_tren` | (3,-8) | (3.32, -7.49) | OSM railway=station «Matanzas (Versalles)», terminal del tren de Hershey |
| `paseo_marti` | (8,-9) | (7.66, -8.44) | OSM «Paseo Martí» (punto medio, Versalles junto a la bahía) |
| `monserrate` | (-9,-9) | (-8.58, -10.77) | OSM «Ermita de Monserrate» (fuera de escala: lleva a la esquina NO) |

Notas:
- El Casino Español (hoy Biblioteca Gener y Del Monte) y el Hotel Velasco están los dos en el lado norte del parque, en Contreras. Como cada hito necesita su propio sector, el Velasco ocupa (0,−1) y el Casino la esquina NO (−1,−1), que está junto a su posición real, en la esquina de Contreras y Santa Teresa.
- Museo Farmacéutico en el lado sur (Milanés) y Palacio de Gobierno en el lado este (Ayuntamiento), como en OSM.
- La Plaza de la Vigía cae en el cruce de 4 sectores y se fijó en (3,1). Así queda Junco al N, Sauto al E, Bomberos al SE y Ediciones Vigía al S, igual que sus posiciones OSM. El Puente Calixto García sale de la calle 3,5, la de la plaza.
- `estacion_tren` es la estación de Versalles, terminal del tren eléctrico de Hershey. La Estación Central está 2,4 km al sur, fuera del mapa.
- **Respecto al respaldo de API.md cambia esto:** el San Juan va por la fila j=4 (no la 2) y el Yumurí baja en diagonal de (−2,−9) a (5,−2) (no la fila −4). La Calle del Medio está entre las filas 1 y 2. La catedral está en (1,1).

## Zonas verdes de OSM de más de 800 m² y su sector
| zona | sector | m² reales | tipo en el juego |
|---|---|---|---|
| Parque de la Libertad | (0,0) | 5879 | hito |
| park | (4,1) | 1091 | hito |
| park | (-4,3) | 818 | parque |
| Parque Infantil | (5,-4) | 1704 | parque |
| park | (4,-8) | 4212 | parque |
| Jardín Che | (2,5) | 1284 | parque |
| park | (4,-2) | 1434 | parque |
| park | (4,5) | 1093 | parque |
| grass | (6,0) | 12409 | malecon |
| park | (8,9) | 2519 | malecon |
| park | (7,8) | 869 | malecon |
| grass | (6,7) | 973 | malecon |
| park | (8,9) | 1068 | malecon |
| Beisbolito | (9,9) | 4324 | mar |
| Parque Los Pinos | (9,9) | 1298 | mar |
| grass | (9,-9) | 7262 | hito |
| Parque René Fraga Moreno | (-9,0) | 27829 | parque |
| Parque Watkin | (-1,-7) | 7569 | parque |
| grass | (9,-9) | 11057 | hito |
| La Plaza | (-4,3) | 4576 | parque |
| grass | (-5,7) | 821 | rio_ns |
| Parque Infantil XIV Festival de la Juventud | (-8,9) | 16572 | parque |
| La Catedral | (1,1) | 1070 | hito |
| grass | (5,-8) | 2285 | hito |
| grass | (9,9) | 40361 | mar |
| park | (5,9) | 2337 | parque |
| park | (4,9) | 956 | parque |
| Parque de Pueblo Nuevo | (1,9) | 2897 | parque |
| park | (7,8) | 2613 | malecon |
| pitch | (3,-9) | 4503 | parque |
| Parque Recreativo Montserratte | (-8,-9) | 28047 | parque |
| park | (5,-3) | 863 | rio_ns |
| park | (7,-4) | 2045 | mar |
| Estadio Victoria de Girón | (-8,9) | 20459 | parque |
| grass | (-8,9) | 2600 | parque |
| grass | (-8,9) | 1403 | parque |
| grass | (-8,9) | 1184 | parque |
| grass | (-8,9) | 880 | parque |
| grass | (-8,9) | 1081 | parque |
| pitch | (-4,-7) | 1208 | parque |
| grass | (-4,-7) | 961 | parque |
| grass | (8,-9) | 851 | hito |
| pitch | (-8,9) | 11172 | parque |
| grass | (6,8) | 21192 | parque |
| grass | (5,8) | 2025 | parque |
| grass | (-9,9) | 970 | parque |
| pitch | (-9,0) | 1940 | parque |
| pitch | (-9,0) | 1282 | parque |
| Béisbol Infantil | (9,9) | 2808 | mar |

Las zonas verdes que caen en un sector de malecón, río o hito no lo cambian: son la orilla verde del malecón o el propio parque del hito.

## Ríos y continuidad
- **Yumurí.** Entra por el norte en (−2,−9) y baja hacia el SE hasta (5,−2), donde desemboca en el mar (6,−2). Todos sus pasos van al este o al sur, así que el agua es continua con el dibujo actual.
- **San Juan.** Entra por el sur en (−5,9), sube por la columna −5 hasta (−5,4) y va recto por la fila 4 hasta (6,4), que desemboca en el mar (7,4).
- El escalón NE real se cambió por una L, a un sector como máximo del cauce real, para que haya un solo giro.
- **Límite del dibujo actual (mtzRio):** cada sector de río solo pinta agua en su calle +x (E-O) o +z (N-S). En un giro de norte a este (`giros: [[-5,4]]`), la calle entre (−5,4) y (−5,5) queda sin agua y deja un hueco de unos 19 m.
- `MTZ_MAPA.conexiones` da, por cada sector de río, los lados por donde sigue el cauce (`n`, `s`, `e`, `o`). Con ese dato, mtz_puentes.js o el núcleo pueden rellenar el hueco y dibujar los codos.

## Alturas
- Se usó SRTM 30 m. Es un modelo de superficie: incluye en parte los edificios y los árboles, y tiene un error típico de ±5–10 m.
- El centro está entre 5 y 19 m. Sube hacia el NO: 40–83 m en las lomas de Simpson, Monserrate y La Cumbre (`loma`).
- La Ermita de Monserrate se fijó en 107 m, el valor SRTM en la ermita.
- Ríos a 1 m, mar a 0 m y malecón entre 1 y 3 m.

## Qué es aproximado
- La anisotropía (0,39 frente a 0,57) y la compresión de las afueras: Versalles al este de i=6, el NO, Pueblo Nuevo al sur de j=7 y las esquinas de Monserrate y San Severino.
- El trazado diagonal de la retícula de Versalles (girada unos −17°) y de Pueblo Nuevo se aproxima con la rejilla.
- Los edificios en OSM están incompletos, así que se usa `manzana` donde hay calles.
- Los tipos de puente (`hierro`, `piedra`, `moderno`) se asignaron por conocimiento general, no vienen de OSM. Concordia figura como piedra, por sus pilonas.
