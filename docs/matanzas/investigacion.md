# Matanzas tal como es hoy: investigación para el generador

Agente investigador, 6 dic 2026. No toqué el código del juego. Las fotos de referencia se descargaron solo a la carpeta temporal (`…/scratchpad/ref/`, ver el anexo). No se metieron en el repo porque tienen derechos de autor.

## 0. Método, fuentes y límites (léelo antes de usar los números)
- **Fotos que miré de verdad (Read):** 51, de Wikimedia Commons. Casi todas son de 2011, 2016 (Mapillary) y 2019. No encontré fotos libres de 2020 a 2026 para descargar: los artículos de 2026 de CiberCuba solo traen la imagen incrustada. La vida de 2025-2026 sale de **texto** periodístico, no de fotos.
- **OpenStreetMap** (`tools/osm/matanzas-centro.osm`): coordenadas, nombres, escaleras (`highway=steps`) y número de plantas (`building:levels`). Solo 68 de los 4927 edificios llevan el número de plantas, así que eso sirve para ubicar, no para contar.
- **EcuRed no respondió** (503, y el túnel se cerró por curl). Lo que cito de EcuRed viene de fragmentos de buscador. Commons limitó su API, así que trabajé con las páginas de categoría y `Special:FilePath`.
- **Los porcentajes de plantas son estimaciones mías**, hechas mirando unas 45 fotos de calle y las manzanas de OSM. No encontré ningún censo ni inventario publicado: busqué el de la Oficina del Conservador y no aparece. Trátalos como orden de magnitud.

### Conversión lat/lon → sector (i,j)
Reconstruí la transformación de `docs/matanzas/mapa.md` en un script, `…/scratchpad/py/conv.py`, que no está en el repo:
1. **Columna i.** Se interpola linealmente con la longitud media OSM de cada calle N-S de la tabla del cartógrafo:
   - Capricho −81,58867 → −9,5; San Gabriel −81,58759 → −8,5; D. Mujica −81,58649 → −7,5; Compostela −81,58439 → −5,5; América −81,58327 → −4,5; 2 de Mayo −81,58217 → −3,5.
   - Manzaneda −81,58105 → −2,5; Zaragoza −81,57983 → −1,5; Santa Teresa −81,57884 → −0,5; Ayuntamiento −81,57778 → 0,5; Jovellanos −81,57662 → 1,5; Matanzas −81,57554 → 2,5.
   - Vigía ≈ −81,5741 → 3,5; Ayllón −81,57321 → 4,5.
   - Fuera de la tabla, una manzana cada 113 m. Al este de i=6 se multiplica por 0,5, y al oeste de Capricho por 0,35.
2. **Fila j.** Cada calle E-O (de Jesús María, −7,5, a San Juan Bautista, 8,5) se ajusta como una recta lat = a·lon + b, que reproduce el abanico. Para cada punto se calcula la latitud de todas las calles en su longitud y se interpola. Fuera de la tabla, una manzana cada 77 m, con ×0,4 al norte de j=−8 y ×0,35 al sur de 8,5.
3. **Comprobación** contra la posición real que da `mapa.md`:

   | hito | este script | mapa.md |
   |---|---|---|
   | libertad | (−0,02; −0,07) | (−0,01; −0,04) |
   | catedral | (1,27; 1,00) | (1,27; 1,02) |
   | velasco | (0,20; −0,72) | (0,21; −0,70) |
   | san_pedro | (4,81; −8,15) | (4,80; −8,15) |
   | sauto | (3,66; 1,06) | (3,70; 1,04) |
   | estación | (3,29; −7,49) | (3,32; −7,49) |

   **El error es de ±0,2 sectores en el núcleo.** En las afueras comprimidas la precisión es peor, y lo que pasa de ±9,5 sale como «fuera» (el juego lo lleva al borde).

---

## 1. Tipología por barrio

Lo común en las fotos de 2011-2019 (Commons, ver anexo):
- **Fachadas:** en hilera continua, sin separación entre casas. Pocas tienen portal, y en el centro eso tiene fuente: según una reseña académica de 2025, «Matanzas se caracteriza por su arquitectura sólida y su falta de portales» ([fragmento vía buscador de Entretextos 2025, DOAJ](https://doaj.org/article/1952b701bfa240b8a9425cdc798c03dc)).
- **Planta baja:** muy alta, de 5 a 6 m de puntal. Puertas y ventanas de madera altas, casi hasta el suelo, con barrotes o rejas de hierro, y pretil con cornisa arriba.
- **Aceras:** estrechas (≈1 m), con bordillo alto y cunetas.

### Centro histórico entre los ríos (sectores i −5..4, j −4..3)
- **Plantas, núcleo** (Parque de la Libertad, Contreras, Milanés, Medio y Plaza de la Vigía): ≈50 % de 1 planta (de puntal alto), ≈40 % de 2 y ≈8–10 % de 3.
- **Plantas, resto del centro** (Daoiz, Velarde, Salamanca, Jáuregui y lo que hay al oeste de Manzaneda): ≈80–85 % de 1 planta y 15 % de 2. Casi no hay de 3.
- **Las 3 plantas son edificios concretos, no tejido:**
  - El Teatro Sauto (3 cuerpos).
  - Las casas-almacén de la calle Río, que bajan por la pendiente hacia el San Juan: según la historiadora Alicia García Santana, citada por Cubanet, «los inmuebles tenían tres pisos, con el acceso residencial por la calle Río» ([búsqueda; Cubanet «Encanto matancero: el Paseo de Narváez»](https://www.cubanet.org/cultura/encanto-matancero-el-paseo-de-narvaez/), la página dio 403 y lo vi solo en el fragmento).
  - Algunos palacetes de la Vigía.
- **Edificios de 4 o más plantas en el centro: ninguno**, según OSM y las fotos.
- **Material:**
  - Mampostería y ladrillo repellados, a menudo descascarados con la piedra a la vista (fotos c08 y c25).
  - Planta baja de la casa noble con arcos de medio punto, lucetas en abanico y rejas de hierro. Planta alta con balcón corrido de hierro (Museo Farmacéutico, c51; calle 79/Contreras, c01).
- **Tejado:** sobre todo azotea plana con pretil. La teja criolla aparece en algunas casas de 1 planta, en torno a un 20–30 % de las de 1 planta según lo visto en c03, c08 y c28.
- **Colores:** pasteles muy gastados (azul celeste, verde agua, rosado, amarillo ocre, crema y lila) y mucho gris de repello viejo. Los edificios públicos van en crema y blanco.
- **Árboles:** **ninguno en las aceras del centro** (c04, c10, c31–c34). Solo hay árboles en los parques (Libertad, Catedral) y en los patios interiores.
- **Densidad real:** en las manzanas que OSM tiene mapeadas hay entre 15 y 46 edificios por manzana (unos 113×77 m). Eso da solares estrechos, de unos 7–10 m de frente.

### Versalles (al norte del Yumurí, sectores i 3..9, j −9..−4)
- **Origen:** trazado desde 1830, con la Iglesia de San Pedro como centro ([tripcuba](https://tripcuba.org/versailles-matanzas)). Lonely Planet lo llama barrio «scruffy» (descuidado) ([LP San Pedro](https://www.lonelyplanet.com/points-of-interest/iglesia-de-san-pedro-apostol/486332)).
- **Plantas:** ≈80–85 % de 1 planta. Hay quintas o casas neoclásicas de 1 planta con portal de columnas y azotea con balaustrada (c18: casa rosada con portal de columnas, balaustrada y un Chevrolet de los 50 delante). Las de 2 plantas están junto al Paseo Martí y la plaza.
- **Bloques modernos:**
  - En el borde NE, junto a los hospitales (Clínico Quirúrgico y Gineco-Obstétrico), OSM marca unos 10 bloques de apartamentos de 4–5 plantas y unos 8 de 3 plantas. Están en torno a 23,0540–23,0565 N y −81,5655..−81,5675 O, que en el juego cae en los sectores (8,−9) y (9,−9), en el borde.
  - Son los típicos bloques prefabricados o de microbrigada. Cubanet dice que estos edificios pueden tener «hasta seis pisos, pero no tienen elevador» ([Cubanet, vía búsqueda](https://www.cubanet.org/?p=68599)).
- **Árboles y verde:** más que en el centro. Hay parque infantil en (5,−4) y una franja verde en el malecón.
- **Relieve:** sube hacia La Cumbre, al norte y fuera del recuadro.

### Pueblo Nuevo (al sur del San Juan, j 5..9)
- Es «enclave industrial desde sus inicios ubicado en la única llanura que posee la ciudad»; hacia 1828 tenía unas 800 casas ([EcuRed Pueblo Nuevo, vía buscador](https://www.ecured.cu/Pueblo_Nuevo_(Matanzas))).
- **Plantas:** ≈90 % de 1 planta. Casas modestas de mampostería repellada (c28). La teja criolla es más frecuente que en el centro (el juego usa un 75 %, y me parece razonable). Las de 2 plantas están en la Calzada de Tirry (272), que es la arteria comercial.
- **Bloques de 4–5 plantas** solo en el sur, ya fuera del borde: OSM marca 7 de 4 plantas y 10 de 5 en 23,030–23,034 N, −81,576 O, por el Reparto Camilo Cienfuegos y la Escuela de Oficios.
- Deterioro visible: humedad, repello caído, aceras rotas.

### La Marina
- Es el barrio afrocubano y portuario: rumba, los Muñequitos de Matanzas y el Centro Cultural Comunitario Nelson Barrera ([Al Jazeera](https://www.aljazeera.com/program/my-cuba/2016/9/13/regla-gonzalez-miro-cubas-rumba-roots/); [UMN Contours](https://contours.lib.umn.edu/?p=567)). Una vecina lo llama «el peor barrio de la ciudad» por su historia de bares y muelle.
- **En 2026:** calles con aguas albañales y basureros sin control (búsqueda, informe 2026).
- **Tipología:** 1 planta, deterioro alto, murales.
- **Límites exactos: no los pude comprobar.** Se sitúa junto a la bahía, cerca de la desembocadura del San Juan y el muelle. Commons clasifica el Callejón de las Tradiciones (c30: callejón con murales de colores y arco de hierro) en «Pueblo Nuevo».

### Matanzas Oeste, Simpson, Los Mangos y Monserrate (lomas del O y NO, i −9..−5)
- **Casas:** de 1 planta, de bloque y placa (losa de hormigón), de los años 50–80 y de autoconstrucción. Tanques de agua en la azotea, más árboles y solares.
- **Repartos:** en las afueras hay obra inconclusa de ladrillo visto (c27, Reparto R. García / Mario Muñoz, edificios de 2–3 plantas a medio hacer).
- **Edificios grandes:** la Escuela Pedagógica René Fraga, de al menos 4 pisos. En el curso 2026-27 alberga también al IPI y al IPVCE Carlos Marx ([Directorio Cubano](https://www.directoriocubano.info/?p=155897)). También el Pediátrico, en la loma.
- **Altura** (SRTM del juego): 20–35 m en i −5..−8, 53 m en el Parque René Fraga y 60–80 m en Simpson.

### La Playa y Peñas Altas (SE, por la Vía Blanca hacia Varadero)
- **Las torres altas de verdad de Matanzas están aquí, fuera del recuadro.** Son láminas de 12–13 plantas:
  - El «Edificio 13 Plantas La Playa» (c14: lámina beige de unos 13 pisos con balcones corridos y ropa tendida).
  - Otras torres de unas 14 plantas, con bandas verticales rosadas (c15, c16), y varias más vistas desde la Vía Blanca (c11, c12, c13).
  - CiberCuba sitúa un «edificio de 13 plantas» en Peñas Altas, con desprendimientos de hormigón ([CiberCuba](https://en.cibercuba.com/node/302118)).
- En las fotos se cuentan al menos 4–5 torres de 10–14 plantas. No pude verificar el total.

### Reparto Naranjal (SO, fuera del recuadro: Parque Naranjal en 23,0389 N, −81,5951 O)
- Reparto de bloques y casas de placa. En 2026 se describe sin luz, con el kiosco «Evita» abandonado y basura ([CiberCuba 10-jun-2026](https://en.cibercuba.com/noticias/2026-06-10-u1-e42839-s27061-nid331804-nunca-habia-visto-matanzas-tan-sucia-apagada-cubana)).

### ¿Dónde hay edificios altos dentro del recuadro?
OSM no tiene **ningún** edificio de 6 o más plantas dentro del recuadro. Hay unos 40 de 4–5 plantas, todos en los bordes: el NE de Versalles junto a los hospitales y el sur de Pueblo Nuevo. Las torres de 12–13 plantas están en La Playa y Peñas Altas, al SE y fuera del mapa.

**Conclusión: en la zona jugable (i −8..7, j −8..8) no debería haber nada de más de 3 plantas, salvo los hitos.**

---

## 2. Relieve

| zona | forma | datos |
|---|---|---|
| **Centro** | Lomo suave E-O por Milanés y Medio que cae a los dos ríos | 17–19 m en (0..1, 0..2); 1 m en los ríos (MTZ_MAPA.alturas, SRTM) |
| **Ladera norte del centro hacia el Yumurí** | La pendiente más fuerte del mapa: de 44–50 m en Jáuregui y Jesús María × Compostela-2 de Mayo a 1 m en el Yumurí, en 4–5 manzanas | **Escalinata de la calle Jesús María** (OSM `highway=steps`, **129 m**, en 23,05247 N, −81,58042 O, **sector (−2,−8)**). Escaleras en Jáuregui (10 y 18 m) junto a Zaragoza, en (−1,−6) y (−2,−6) |
| **Oeste** (Matanzas Oeste, René Fraga) | Subida continua hacia el O | 12 m en i=−3, 34 m en i=−8 y 53 m en (−9,0). OSM tiene unas 20 escalinatas cortas (2–12 m) en torno al Parque René Fraga y la Pedagógica: el parque está en terrazas |
| **Simpson y Monserrate** | Meseta y loma al NO; la ermita en lo alto, con vista al valle del Yumurí | Ermita a 107 m (SRTM). Se sube por la **Calle 306** (Domingo Mujica), unos 1,5 km desde el centro ([Lonely Planet](https://www.lonelyplanet.com/points-of-interest/ermita-de-monserrate/486330); LP dice «al noreste», pero según OSM está al **noroeste**). Postales antiguas (c37, c38, c40) muestran un camino de tierra con árboles y roca caliza a la vista |
| **Versalles** | Llano junto a la bahía (3–13 m), que sube hacia el N, a La Cumbre | La subida fuerte queda fuera del recuadro. OSM tiene una escalinata llamada «Escalinata» de 17 m en 23,0567 N, −81,5652 O, y escaleras de 22 m junto a la escuela La Cumbre. En la foto c23, una calle en pendiente de Versalles o La Cumbre con un muro de contención alto a la derecha |
| **Pueblo Nuevo** | Llano («la única llanura») | 1–10 m |
| **Riberas** | El San Juan está encajado entre muros de piedra (el Malecón del Río San Juan en OSM, por las dos orillas). Las casas-almacén de Río y Narváez bajan con 3 niveles hasta el agua | Paseo de Narváez en la orilla norte (fila j=3/4) |

Muros de contención: además de la foto c23 y de las terrazas de René Fraga, no encontré ninguna fuente que los describa.

---

## 3–4. Lugares concretos (coordenadas OSM, salvo que se diga otra cosa, y sector del juego)

Clave: «borde» = cae fuera de ±9,5 y el juego lo llevaría a la esquina o al lado más cercano. «Desc.» = lo que vi en una foto (cito el fichero del anexo) o lo que dice la fuente citada.

### Preuniversitarios y centros de enseñanza
| lugar | lat, lon | sector | descripción y fuente |
|---|---|---|---|
| **IPU José Luis Dubrocq** («el Instituto», heredero del Instituto de Segunda Enseñanza de 1868) | 23,04739, −81,58282 ([OSM way 372887625](https://www.openstreetmap.org/way/372887625)) | **(−4,0)**; hoy es `parque` en MTZ_MAPA | OSM tiene ahí un edificio escolar de **3 plantas** (23,04727, −81,58251). Hay un segundo piso con aulas (escape de gas de enero de 2025, 35 alumnos atendidos; [Prensa Latina](https://www.prensa-latina.cu/?p=1507807), [Cuba Research Project](https://cubaresearchproject.com/?p=1389): «name changed to Instituto Preuniversitario José Luis Dubrocq»). Unos 926 alumnos. **No conseguí ninguna foto de la fachada.** Al lado, OSM tiene la «Cafetería El Instituto» (23,04789, −81,58208). En OSM hay tres nodos «Pre» alrededor (23,0467–23,0478 N, −81,5827 O): la escuela ocupa casi toda la manzana entre Contreras y Milanés, entre América y 2 de Mayo |
| **Antiguo Instituto de Segunda Enseñanza** (sede histórica) | esquina de Milanés y Santa Teresa, frente al Parque de la Libertad | ≈ (−1,0)/(0,0) | Según [cubamemorias](https://cubamemorias.com/?p=1717), el Colegio La Luz ocupó en 1921 «las dos plantas altas del edificio en que radicó durante mucho tiempo el Instituto de Segunda Enseñanza», en la esquina de Milanés y Blanchet (Santa Teresa). Un fragmento de EcuRed lo relaciona con el antiguo **Hotel La Diana** («el Instituto… se instala en el local en 1903»). Edificio de al menos **3 plantas**. No verificado con foto |
| **IPU Enrique Hart** | 23,03614, −81,56832 ([OSM way 1479467356](https://www.openstreetmap.org/way/1479467356)) | borde (7,9) | Preuniversitario urbano en la zona de La Playa y El Cocal ([UMCC](https://rein.umcc.cu/handle/123456789/550)). Aspecto no verificado |
| **IPVCE Carlos Marx** | fuera del recuadro (en Commons figura como edificio de Matanzas) | — | Foto c09: bloque modernista de 3 plantas, estructura de hormigón blanca con barandas azules y gran escalinata frontal. En 2026-27 da clase en el 4.º piso de la Pedagógica ([Directorio Cubano](https://www.directoriocubano.info/?p=155897)) |
| **Escuela Pedagógica René Fraga Moreno** | 23,04716, −81,5937 ([OSM](https://www.openstreetmap.org/way/372887687)) | borde (−9,0/1) | Edificio de al menos 4 pisos, junto al Parque René Fraga |
| **Escuela «La Cumbre»** (`amenity=school`) | 23,05955, −81,56754 | borde (8,−9) | Nivel educativo no verificado |
| **Escuela Normal** | **no localizada** | — | Según un fragmento de EcuRed, la Escuela de Artes Plásticas se trasladó en el curso 1969-70 «al antiguo edificio de la desaparecida Escuela Normal de Maestro», sin dirección. Desde 2005 la escuela de arte está en la calle Río, entre Matanzas y Jovellanos: OSM «Escuela Profesional de Artes», 23,045, −81,57585, 2 plantas, **sector (2,3)**. No se puede afirmar que sea el edificio de la Normal |
| UMCC (universidad) | fuera del recuadro (autopista a Varadero, por conocimiento general; no verificado) | — | — |

### Hospitales
| lugar | lat, lon | sector | descripción y fuente |
|---|---|---|---|
| **Pediátrico Eliseo Noel Caamaño** | 23,05167, −81,58387 ([OSM](https://www.openstreetmap.org/way/372887624)) | **(−5,−6)**, en la loma (47 m) | La prensa de 2026 habla de las «alturas cerca del Hospital Pediátrico» ([CiberCuba](https://en.cibercuba.com/noticias/2026-05-12-u1-e199894-s27061-nid329018-vecinos-denuncian-cuadras-repletas-basura-matanzas)). Aspecto no verificado con foto |
| **Faustino Pérez** (provincial clínico-quirúrgico) | Carretera Central km 97 o 101 (las fuentes no coinciden) | **fuera** (SO) | [Directorio Cubano](https://www.directoriocubano.info/?p=614); en 2016 se fusiona con el antiguo hospital |
| Clínico Quirúrgico José R. López Tabranes (antiguo provincial) | 23,05509, −81,56966 | borde (7,−9) | OSM: edificio de hospital de 3 plantas |
| Gineco-Obstétrico J. R. Alfonso Medina | 23,05398, −81,56795 | (8,−9) | — |
| Policlínico Reynol García (Versalles) / Policlínico José Luis Dubrocq (Contreras) | 23,05464, −81,56789 / 23,04763, −81,57751 | (8,−9) / (1,−1) | — |

### Monumentos e hitos
| lugar | lat, lon | sector | descripción visual (foto) y fuente |
|---|---|---|---|
| **Ermita de Monserrate y mirador** | 23,0583, −81,58884 | (−9,−9) (fuera de escala) | **c35 (2011):** <ul><li>Capilla pequeña de una nave, en crema y blanco.</li><li>Fachada con puerta de arco, una ventana encima y remate curvo con espadaña y campanario pequeño.</li><li>Delante, una plazoleta con muretes curvos, escalones y **estatuas blancas sobre pedestales**: dos grandes a los lados y otras menores.</li><li>Árboles grandes alrededor.</li></ul>**c39:** banco y pretil de piedra con vista a la bahía. Neoclásica con aire catalán, de 1871–1875 ([EcuRed vía buscador](https://www.ecured.cu/Ermita_de_Monserrate), [cubamemorias](https://cubamemorias.com/la-ermita-de-monserrat)). Al lado, el Parque Recreativo Monserrate (−8,−9) |
| **Castillo de San Severino** | 23,05588, −81,55938 | (9,−9) (fuera de escala) | Fortaleza abaluartada de 4 baluartes, iniciada en 1693. Hoy es el Museo de la Ruta del Esclavo ([EcuRed vía buscador](https://www.ecured.cu/Castillo_de_San_Severino)). No tengo foto propia |
| **Estación de Versalles (tren de Hershey)** | 23,05197, −81,5744 | (3,−8) (hito) | Estación modesta. **Un incendio en octubre de 2022 la dejó casi en ruinas**, y hay un plan de restauración ([Periódico Cubano](https://www.periodicocubano.com/incendio-en-matanzas-consume-la-estacion-de-del-tren-de-hershey/?amp=1), [Cubanet](https://www.cubanet.org/reportan-incendio-en-la-estacion-del-tren-de-hershey-en-matanzas/)). **Hoy debería verse quemada o en obras** |
| Antigua Estación de Sabanilla | 23,04195, −81,57338 | (4,7) | Edificio ferroviario antiguo (OSM) |
| Estación Central (Ferrocarril Central) | unos 2,4 km al S | fuera | — |
| **Iglesia de San Pedro Apóstol** (Versalles) | 23,05246, −81,57286 | (5,−8) | **c45:**<ul><li>Templo neoclásico blanco y crema.</li><li>**Torre campanario alta**, de 3 cuerpos con remate piramidal, a un lado de la fachada; otra torre menor.</li><li>**Cúpula** con linterna sobre el crucero.</li><li>Atrio cercado por pilares blancos bajos.</li></ul>Es de 1870, de Daniel Dall'Aglio ([Fodor's](https://fodors.fodors.com/world/caribbean/cuba/western-cuba/things-to-do/sights/reviews/iglesia-de-san-pedro-apostol-473696)), y se restauró a mediados de los 2010. También se ve al fondo de c21, desde el Puente de la Concordia |
| **Catedral San Carlos Borromeo** | 23,04623, −81,57689 | (1,1) | Parque propio delante (OSM «La Catedral», 1070 m²). No descargué foto |
| **Teatro Sauto** | 23,0461, −81,57396 | (4,1) | **c49:**<ul><li>Bloque neoclásico grande de 3 cuerpos, en **crema y amarillo pálido con molduras blancas**.</li><li>**Planta baja con arcada de medio punto** corrida, primer piso con balcón corrido y balaustrada, y frontón triangular en la fachada.</li><li>Azotea con pretil.</li></ul> |
| **Palacio de Junco** | 23,04658, −81,57418 | (3,0) | Museo Provincial. Que sea un palacete de 2 plantas azul es conocimiento general, **no verificado con foto** |
| **Plaza de la Vigía** | — | (3,1) (hito) | Rodeada por Junco (N), Sauto (E), los Bomberos (SE) y Ediciones Vigía (S) |
| Palacio de Justicia | probablemente en la Vigía; posición OSM no encontrada | ≈ (3,1) | **c52:** blanco, de 2 plantas, con un pórtico central de 5 arcos sobre columnas, una escalinata, azotea con balaustrada y frontones sobre las ventanas |
| **Parque de la Libertad** | 23,04707, −81,57833 | (0,0) | Estatua de la Libertad y de Martí en el centro (OSM). **c02:** losas mojadas, bancos, árboles frondosos y buganvilias; taxis amarillos aparcados |
| Hotel Velasco y Teatro (cine) Velasco | 23,04757, −81,5781 / 23,04762, −81,57791 | (0,−1) | En Contreras, lado norte del parque (OSM) |
| **Biblioteca Gener y del Monte** (antiguo Casino Español) | 23,0476, −81,57867 | (0,−1); el juego la pone en (−1,−1) | **c50:**<ul><li>Edificio ecléctico de 2 plantas, en piedra gris.</li><li>Remate con escudo y molduras, balcón corrido de hierro.</li><li>Huecos de arco y gran bandera cubana colgada.</li></ul> |
| **Hotel Louvre** | 23,04643, −81,57849 | (0,1) | En Milanés, lado sur del parque, con una ampliación (OSM). Que tenga patio interior es conocimiento general |
| **Museo Farmacéutico** | 23,04658, −81,57865 | (0,1) | **c51:**<ul><li>2 plantas; la baja de piedra gris con 5 arcos de medio punto, rejas y lucetas en abanico.</li><li>La alta en crema y amarillo, con 5 vanos y balcón corrido de hierro forjado.</li><li>Farola de hierro delante y el vecino azul.</li></ul> |
| Palacio de Gobierno | 23,04704, −81,57759 | (1,0) | Lado E del parque |
| **Parque René Fraga** | 23,04756, −81,59142 | borde (−9,0) | 27 829 m². Entrada desde La Habana por la Carretera Central, de 1929 (nota de Cubanet en la búsqueda). Escalinatas en terraza (OSM) |
| **Paseo de Martí** | 23,0533–23,0551, −81,5667..−81,5625 | (8,−9) | Paseo marítimo de Versalles, junto a la bahía. José Martí también tiene un monumento en 23,05221, −81,56901 |
| Malecón | OSM «Malecón Bahía Matancera» de (5,−1) hacia el sur; hay malecones de río en el Yumurí y el San Juan | columna `malecon` | **c05:** vallas políticas en serie a lo largo del malecón («VIVA CUBA», «LIBRE», «SOCIALISTA», «INDEPENDIENTE», «SOBERANA», «INVENCIBLE»), entre palmas, césped y la bahía |
| Plaza Bonifacio Byrne | 23,04664, −81,57292 | (5,0) | — |
| Parque Watkin | 23,05187, −81,57934 | (−1,−7) | En la ladera norte |
| Cine-Teatro Atenas (Versalles) | 23,05084, −81,56987 | (7,−6) | — |
| **La Plaza** (zona del mercado; el nombre exacto de «plaza del mercado» no está verificado) | 23,04414, −81,58274 | (−4,3) | Verde de 4576 m² y «El Rápido (La Plaza)» |
| Mercado agropecuario | Feria «Plaza 14 Festival» 23,03915, −81,58678; Agromercado El Bosque 23,03449, −81,57789 | borde (−8,9) / fuera | — |
| Coppelia | 23,0366, −81,57459 | borde (3,9) | Pueblo Nuevo |
| Estadio Victoria de Girón / Palmar de Junco | 23,0381, −81,58822 / 23,0343, −81,58043 | borde (−9,9) / fuera | El Palmar de Junco es el estadio histórico del béisbol |
| Terminal de ómnibus | 23,03621, −81,5737 | borde (4,9) | 1 planta (OSM) |
| Cementerio de San Carlos | 23,0325, −81,6031 ([Wikipedia](https://en.wikipedia.org/wiki/Necropolis_de_San_Carlos_Borromeo)) | **fuera** (O) | 13,5 ha, de 1872 |
| Cuevas de Bellamar | unos 3 km al SE | fuera | Solo nota |

### Puentes (posición real en sectores según `mapa.md`; aspecto según las fotos)
| puente | sector | aspecto real |
|---|---|---|
| **Concordia** (Yumurí; el «Lacret» del encargo; no verifiqué ese nombre alternativo) | (4,−3) | **c41 y c42:** tablero de **arco metálico rebajado** con barandas de hierro de dibujo geométrico (c24), y **4 columnas monumentales de piedra**, dos en cada extremo, con capitel y remate o farol. **c21:** las columnas vistas desde el centro, con San Pedro al fondo |
| **Calixto García** (San Juan; el «Tirry», porque sale de la Calzada de Tirry) | (3,4) | **c47 y c48:** **celosía de acero** entre **pilonas de piedra** con remates altos de hierro en forma de aguja con travesaños. Es de 1897, mide 73 m y está en 23,044789 N, −81,573953 O ([Commons](https://commons.wikimedia.org/wiki/Category:Puente_Calixto_Garc%C3%ADa)) |
| **Giratorio** (ferrocarril, San Juan) | (4,4) | **c43 y c44:** puente giratorio de celosía de acero sobre un pilar central, con la bahía detrás |
| Dubrocq (ferrocarril, Yumurí) | (5,−3) | Hierro (OSM `railway=rail`, `bridge`) |
| **Sánchez Figueras / San Luis** | (−4,4) | **No verificado.** c46 («Bridge in Matanzas», sin identificar) muestra un **puente de arco de hormigón tipo bowstring** sobre un río ancho, con un edificio amarillo de 2–3 plantas en la orilla. Podría ser este o otro; **el juego lo pone de `hierro`**: hay que comprobarlo |

---

## 5. Vida actual (fotos de 2011-2019, prensa de 2025-2026)
Visto en las fotos (anexo):
- **Vehículos:** almendrones de los años 50 (Ford y Chevrolet, a menudo bicolores; c07, c18, c25), muchos **Lada y Moskvich** (c19, c21, c31–c34) y **taxis amarillos** modernos (c02, c33). También camiones viejos (c03), motos y **bicicletas** (c21, c26, c31).
- **Venta ambulante:** carretilla de refrescos y fritas hecha con una bicicleta (c26).
- **Vallas y murales:** vallas políticas en el malecón (c05); mural «TODOS SOMOS IMPORTANTES ¡Únete y participa!» en un muro (c16); banderas de Cuba y del 26 de Julio en edificios públicos (c09, c50).
- **Azoteas:** **tanques de agua plásticos negros o grises** sobre casi todas las azoteas de placa (c23).
- **Cableado:** postes de madera y hormigón inclinados, con marañas de cables aéreos cruzando las calles (c03, c08, c10, c19).
- **Fachadas:** repello caído con la piedra o el ladrillo a la vista y pintura gastada. Algunas casas se repintan a mano (c10: pintores en escalera, en pleno 2016).
- **Calles:** cunetas con agua estancada (c10, c31) y aceras partidas.
- **Bloques:** celosías de hormigón en los muros de los bloques modernos (c19); ropa tendida en los balcones de las torres (c14).
- **Obra inconclusa:** de ladrillo, en los repartos (c27).
- **Árboles:** flamboyanes en flor y almendros en las lomas (c23).

En la prensa de 2026:
- **Basura:** cuadras enteras llenas, con contenedores bloqueando los cruces y quema de basura. Se nombran Embarcadero, Mujica, Levante y Solís, Salamanca con San Carlos, la Vía Blanca, el Paseo de Martí y las alturas junto al Pediátrico. El alcalde admite que solo hay 918 de las 1525 plazas de recogida cubiertas ([CiberCuba 12-may](https://en.cibercuba.com/noticias/2026-05-12-u1-e199894-s27061-nid329018-vecinos-denuncian-cuadras-repletas-basura-matanzas), [CiberCuba 17-may](https://en.cibercuba.com/noticias/2026-05-17-u1-e208933-s27061-nid329547-nos-queda-deuda-ciudad-autoridades-admiten-colapso)).
- **Apagones:** muy largos («2 horas de luz en 72»), así que las calles quedan **oscuras de noche** ([CiberCuba 17-jun](https://en.cibercuba.com/noticias/2026-06-17-u1-e199894-s27061-nid332500-solo-dos-horas-luz-72-apagones-denuncian-cubanos)).
- **Agua:** falta, y hubo alerta de hepatitis A en Matanzas y Versalles ([CiberCuba 11-abr](https://en.cibercuba.com/noticias/2026-04-11-u1-e209363-s27061-nid325593-matanzas-enfrenta-escasez-agua-apagones-mientras)).
- **Coches de caballo** como transporte habitual, con estiércol en la calle ([Cubanet vía buscador](https://www.cubanet.org/?p=95807)).
- **Parques:** el parque infantil Armando Carnot tiene los aparatos rotos y se ha convertido en punto de abasto de agua ([CiberCuba 10-jun](https://en.cibercuba.com/noticias/2026-06-10-u1-e42839-s27061-nid331804-nunca-habia-visto-matanzas-tan-sucia-apagada-cubana)).
- **No verificado:** **bicitaxis** (no salen en mis fotos ni en las fuentes de Matanzas que encontré; son comunes en Cuba, pero sin dato local) y **colas** (sin foto ni cita).

---

## 6. Cambios priorizados para el generador (`fuente/matanzas.js`, `mtzManzana` → `op`)
Hoy `op()` da al estilo `centro` un 68 % de 2 plantas, un 16 % de 3 y solo un 16 % de 1. Es justo lo que se queja el dueño.

1. **Centro, núcleo** (|i|≤2 y −1≤j≤2, más la Vigía en i 3–4, j 0–2): 1 planta 50 %, 2 plantas 42 %, 3 plantas 8 %. **Centro, resto:** 1 planta 82 %, 2 plantas 16 %, 3 plantas 2 %. **Ninguna de 4 o más** salvo los hitos. La planta baja debe ser de puntal alto (5–5,5 m), no una casita baja.
2. **Portales en el centro:** pasar de 18 % a ≤3 %. Hileras continuas con ventanas altas enrejadas hasta el suelo y balcón corrido de hierro solo en las de 2 plantas.
3. **Árboles en la acera:** ninguno en el centro. Ponerlos en los parques, en los patios y en las lomas (flamboyán, almendro, palma). En Versalles y las lomas, árboles sueltos en las aceras y los solares.
4. **Relieve real** (los datos ya están en `MTZ_MAPA.alturas`): la ladera norte del centro (i −5..0, j −5..−8) es la pendiente más brava. **Escalinata de Jesús María, de unos 129 m, en (−2,−8)**, y escaleras cortas en Jáuregui (−1,−6) y (−2,−6). Calles en pendiente con muros de contención en el O y el NO. René Fraga en terrazas con escalinatas.
5. **Preuniversitario:** convertir **(−4,0)** (hoy `parque`) en el **IPU José Luis Dubrocq**: un edificio escolar de 3 plantas que ocupa casi la manzana, con patio o terreno deportivo; la parte verde puede quedarse como patio. Añadir el hito **Hospital Pediátrico en (−5,−6)**, sobre la loma.
6. **Versalles:** 80–85 % de 1 planta, algunas quintas de 1 planta con portal de columnas y balaustrada, sin edificios de 2 o más salvo San Pedro, la estación, el Paseo Martí y los bloques del borde NE. **Bloques prefabricados de 4–5 plantas solo en (8,−9) y (9,−9)**, junto a los hospitales. **La estación de Hershey en ruinas por el incendio de 2022.**
7. **Pueblo Nuevo** (j 5..9): 90 % de 1 planta y teja criolla en un 60–75 %. Las de 2 plantas solo en la Calzada de Tirry, columna i≈4. Bloques de 4–5 plantas solo en la fila 9, en el borde S.
8. **Torres de 12–13 plantas:** **no** van dentro del mapa. Como mucho, 4–5 láminas en el horizonte del SE (La Playa y Peñas Altas), al otro lado del agua.
9. **Azoteas:** placa plana con pretil en ~70 % de las casas y teja en ~30 % de las de 1 planta en el centro. **Tanque de agua negro en el 60–70 % de las azoteas.** Postes inclinados con cables entre ellos en cada calle.
10. **Deterioro y vida:** repello caído con la piedra a la vista en ~30 % de las fachadas y algún solar yermo con hierba o casa derrumbada en las afueras (orientativo; no hay cifra fiable). Basura con contenedores en las esquinas, charcos en las cunetas, vallas políticas en el malecón y murales. Tráfico: Ladas, almendrones, taxis amarillos, bicicletas y coches de caballo. De noche, **barrios a oscuras** por los apagones.
11. **Hitos visuales a corregir o añadir:**
    - Concordia, con 4 columnas de piedra y arco metálico.
    - Calixto García, con celosía de acero entre pilonas de piedra y agujas de hierro.
    - Comprobar el tipo del puente Sánchez Figueras: la foto c46 sugiere arco de hormigón.
    - Ermita de Monserrate: capilla pequeña con espadaña y estatuas blancas en la explanada.
    - Sauto: crema, con arcada.
    - Palacio de Justicia: blanco, con pórtico de 5 arcos (probablemente en la Vigía).
    - Escuela de Artes en (2,3), Antigua Estación de Sabanilla en (4,7) y Cine Atenas en (7,−6).
12. **Sin verificar (no inventarlo como hecho):** la fachada del IPU Dubrocq, la ubicación de la antigua Escuela Normal, los límites de La Marina, el color del Palacio de Junco, las colas y los bicitaxis.

---

## Anexo: fotos descargadas (solo en el scratchpad; **no** van al repo)
Carpeta: `/tmp/claude-0/-home-user-artifice/571ba681-41be-52e4-8734-158211c8c1d9/scratchpad/ref/`. Los ficheros `grid*.jpg` son hojas de contacto. Todas vienen de Wikimedia Commons (`https://commons.wikimedia.org/wiki/File:<nombre>`), y cada una tiene la licencia que indica su página.

| fichero | archivo en Commons | lo que muestra |
|---|---|---|
| c01 | Matanzas - calle 79.jpg | Contreras: casonas de 2 plantas con ventanas de arco, de noche y con lluvia |
| c02 | Matanzas, Calle 290.jpg | Junto al Parque de la Libertad: taxis amarillos, árboles |
| c03 | Matanzas street.JPG | Calle de 1 planta, postes y cables, camión viejo; la calle baja hacia la bahía |
| c04 | Matanzas street scene 2011-07-21 Flickr.jpg | Calle peatonal del centro, fachadas de colores de 1 y 2 plantas |
| c05 | Propaganda Matanzas.jpg | Vallas políticas en el malecón |
| c06 | House in Matanzas (5978361867).jpg | Casa rosada de 1 planta con pretil curvo |
| c07 | 2 Old Cars and a blue building… | Edificio azul de 2 plantas con arcadas, almendrón |
| c08 | Calle 57, Matanzas | Casas de 1 planta con repello caído y poste inclinado |
| c09 | Fachada ipvce carlos marx.jpg | IPVCE de 3 plantas, modernista |
| c10 | Matanzas, Cuba.jpg | Calle de 1 planta, cuneta con agua, pintores |
| c11–c16 | Weidmann 190, 192, 368; Edificio 13 Plantas La Playa; K5 02419; SAM 0504 | Torres de 12–14 plantas en La Playa y la Vía Blanca |
| c17–c20 | Weidmann 202, 206, 211, 216 | Casas con portal (c18), bloques con celosía (c19), calle de 1–2 plantas (c20) |
| c21 | Weidmann 378 | Puente de la Concordia y sus columnas, San Pedro al fondo |
| c22 | Weidmann 385 | Plaza con monumento y edificio azul de 2 plantas (sin identificar) |
| c23 | K5 02474 | Vista desde una loma: azoteas con tanques, tejas, flamboyán, muro de contención |
| c24 | K5 02495 | Baranda de la Concordia y el Yumurí |
| c25 | K5 02549 | Fachada amarilla de 2 plantas en el centro, almendrones |
| c26 | K5 02557 | Carretilla de vendedor y bicicleta |
| c27 | SAM 0509 | Reparto R. García y Mario Muñoz: obra de ladrillo inconclusa |
| c28 | Streets of Pueblo Nuevo, Matanzas.jpg | Pueblo Nuevo: 1 planta, teja, repello gastado |
| c30 | Callejón de las Tradiciones Matanzas.jpg | Callejón con murales |
| c31–c34 | Mapillary davidcalas 2016-08-24 (4) | Calles del centro de 1 y 2 plantas, Ladas, taxi amarillo, bicicletas |
| c35–c40 | Ermita de Monserrate (2011 y postales) | Ermita, explanada, subida, vista |
| c41, c42 | Puente de la Concordia (2019 y postal) | Columnas y arco |
| c43, c44 | Puente giratorio 01; 2019 moving bridge… | Puente giratorio |
| c45 | Iglesia de San Pedro Apostol | San Pedro, Versalles |
| c46 | Bridge in Matanzas.jpg | Puente de arco de hormigón (sin identificar) |
| c47, c48 | Calixto García Bridge entrance 2019; Side View… | Calixto García |
| c49 | Sauto Theater in the Matanzas City.jpg | Teatro Sauto |
| c50 | Casino Español, Matanzas Cuba.jpg | Biblioteca Gener y del Monte |
| c51 | Museo Farmaceutico… | Museo Farmacéutico |
| c52 | Palacio de Justicia… | Palacio de Justicia |

Scripts auxiliares (fuera del repo), en `/tmp/claude-0/-home-user-artifice/571ba681-41be-52e4-8734-158211c8c1d9/scratchpad/py/`:
- `conv.py`: lat/lon → sector.
- `osmpts.py`: lugares con nombre.
- `lv.py`: edificios con número de plantas.
- `st.py`: escaleras y barrios.
- `dens.py`: edificios por sector.

---

## 7. Aplicado en el juego (6 dic 2026, `fuente/mtz_barrios.js`)
- `mtzBarrio(i,j)` decide el barrio: núcleo, resto del centro, Versalles (al norte del Yumurí, leído del mapa), Pueblo Nuevo (j ≥ 5) y lomas del oeste (i ≤ −5).
- Plantas por barrio, según la §6:
  - Núcleo: 50 % de 1 planta, 42 % de 2 y 8 % de 3.
  - Resto del centro: 82 % de 1, 16 % de 2 y 2 % de 3.
  - Versalles: 84 % de 1, con quintas de portal y balaustrada.
  - Pueblo Nuevo: 94 % de 1 y teja en el 68 %; 60/40 en la Calzada de Tirry.
  - Lomas: casas de placa en el 60 %.
- Portales en el centro: bajan del 18 % al 3 %.
- Solares yermos: 4 % en el centro, 7–8 % en Versalles y Pueblo Nuevo, 14 % en las lomas. Llevan cerca de zinc o muro roto, mango, matas de plátano y escombros.
- Sitios añadidos:
  - **IPU José Luis Dubrocq** en (−4,0): escuela de 3 plantas en L con letrero, marquesina, patio con cancha, busto de Martí, bandera y la consigna «ESTUDIO TRABAJO FUSIL». La fachada exacta sigue sin verificar.
  - **Hospital Pediátrico** en (−5,−6), sobre la loma.
  - **Escalinata** en (−2,−8): escalera a la altura real del terreno, con descansos, farolas y buganvillas, que baja hacia el Yumurí.
  - **Bloques prefabricados** de 4–5 plantas en la fila 9 (Pueblo Nuevo sur), con balcones, ropa tendida y tanques.
- Capturas en `docs/matanzas/barrios/` y `docs/matanzas/barrios2/`.
