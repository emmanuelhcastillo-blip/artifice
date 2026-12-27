# Créditos de ARTÍFICE (versión Godot)

Todo lo de abajo tiene licencia CC0 (dominio público) salvo que se diga otra cosa.

| Recurso | Autor / fuente | Licencia |
| --- | --- | --- |
| Texturas: cobblestone_floor_08, blue_plaster_weathered, clay_plaster, clay_roof_tiles_02, concrete_floor_worn_001, damaged_plaster | Poly Haven (polyhaven.com) | CC0 |
| Cielo: kloofendal_48d_partly_cloudy_puresky | Poly Haven | CC0 |
| Modelos: painted_wooden_bench, plastic_monobloc_chair_01, Barrel_01, potted_plant_01, planter_pot_clay, metal_trash_can, rollershutter_door | Poly Haven | CC0 |
| Fuente Barlow Condensed | Jeremy Tribby (Google Fonts) | SIL Open Font License 1.1 (`recursos/fuentes/OFL.txt`) |
| Motor | Godot Engine | MIT |

## Matanzas real (24-dic-2026)
- Calles, edificios, áreas, ríos, árboles y lugares: **© colaboradores de OpenStreetMap**, licencia **ODbL 1.0** (https://www.openstreetmap.org/copyright). Copiados de `www/mundo` con `tools/mundo/a_godot.py`.
- Relieve: **NASA SRTM** (dominio público).
- Texturas nuevas de **Poly Haven** (CC0 1.0): asphalt_02, sparse_grass, coast_sand_01, wood_shutter, white_plaster_02, concrete_floor_02, dirt.
- Fachadas, agua, palmas reales, laureles, flamboyanes, postes, faroles y tanques: hechos por código para ARTÍFICE (`shaders/`, `scripts/matanzas/`).
- Bosquejo y mapa del juego dibujados con `tools/mundo/bosquejo.py` desde los mismos datos (OSM ODbL).

## Relieve y edificios reales (25-dic-2026)
- Relieve: **Copernicus DEM GLO-30** (sustituye al SRTM). © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, distribuido por el programa Copernicus de la Unión Europea y la ESA. En la ciudad se aplana el bulto de los techos (`tools/mundo/reconstruir.py`).
- Edificios: **Overture Maps Foundation**, versión 2026-12-16 (licencia ODbL). Huellas de © colaboradores de OpenStreetMap (ODbL), Microsoft Global ML Building Footprints (ODbL) y Google Open Buildings (CC BY 4.0). Se quitaron las 34.866 casas que el juego viejo inventaba a lo largo de las calles.
- Altura de los edificios: la de OSM cuando existe (altura o pisos); si no, una planta (4,6 m) o dos (7,5 m) según la superficie. Es una estimación y se cambiará por datos reales cuando existan.

## Parque de la Libertad (diciembre de 2026)

- Estatuas de Martí y la Libertad: maniquíes de **Quaternius** (Universal Animation Library, CC0 1.0), posados y vestidos en Godot para este juego. https://quaternius.com
- Referencias usadas solo para modelar (no van dentro del juego): fotos de Wikimedia Commons de **Emmanuel Huybrechts** (2011, CC BY 2.0), **David Calas** vía Mapillary (2016, CC BY-SA 4.0) y la estereoscopia «Governor's Palace, Matanzas» de Strohmeyer & Wyman (1899, dominio público).

## Fachadas variadas y reja del monumento (diciembre de 2026)

- Texturas nuevas de **Poly Haven** (CC0 1.0): coral_fort_wall_02 (piedra coralina) y castle_brick_02_red (ladrillo a la vista), juntas en recursos/texturas/piedra_ladrillo. Las puertas de tablones y los paneles prefabricados se dibujan en el shader, sin textura.
- Reja blanca del monumento a Martí modelada a partir de la foto y la nota de *Girón* «Parque de La Libertad: Una transformación necesaria en Matanzas» (4 de septiembre de 2018), usada solo como referencia, sin copiar la imagen al juego.

## Palacio de Gobierno (fachada al Parque de la Libertad)

- Modelado a mano en código (`scripts/matanzas/fachadas.gd`), sin texturas de fotos.
- Referencia de modelado únicamente: fotos de @vladimirmf en Hive, «Matanzas en 100 miradas #27»,
  publicadas el 28 de noviembre de 2026. No se copia ninguna foto dentro del juego.
- Catálogo de fuentes de Emmanuel en su Drive («ARTÍFICE · Fototeca de Matanzas actual» y la carpeta
  con la lista de 136 videos y sus miniaturas), usado solo para ver colores y proporciones.

## Estilo cómic

- Luz en dos tonos con sombra fría (`shaders/comic.gdshaderinc`), escrita para este juego siguiendo la
  idea de luz por bandas en `light()` de la plantilla `toon.gdshader` de haxqer/godot-skill (licencia MIT).
- Filetes de tinta de puertas, ventanas, cornisas y arcos dibujados en el propio sombreador de fachadas.

## Personas del parque

- Maniquí y animaciones: «Universal Animation Library» (versión gratuita) de Quaternius, licencia CC0 1.0,
  tomada del espejo en GitHub J-Ponzo/gltf-universal-animation-library. Archivo en
  `recursos/modelos/personas/` con su licencia al lado.
- La ropa, la piel y el pelo se pintan por partes del cuerpo en `shaders/persona.gdshader`; las partes se
  marcaron en el modelo con un script propio (color de vértice según el hueso principal).
