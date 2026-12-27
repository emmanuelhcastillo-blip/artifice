# Créditos · ARTÍFICE

Juego original de **Emmanuel H. Castillo**. Diseño, historia, mundo y dirección: Emmanuel H. Castillo.

## Código
- Motor WebGL2, sistemas de juego, creación por texto, fusión, misiones, mundos: código propio del proyecto.
- Servidor online (`servidor/`): código propio. Dependencias: [`ws`](https://github.com/websockets/ws) (MIT), [`qrcode`](https://github.com/soldair/node-qrcode) (MIT).
- App Android: [Capacitor](https://capacitorjs.com) (MIT).
- Herramientas: [`gltfpack` / `meshoptimizer`](https://github.com/zeux/meshoptimizer) (MIT), [Blender](https://www.blender.org) como módulo `bpy` (GPL; solo se usa para fabricar los modelos, no va dentro del juego), [esbuild](https://esbuild.github.io) (MIT), [Playwright](https://playwright.dev) (Apache-2.0, solo pruebas). Three.js (MIT) se usó **solo** en el banco de pruebas del motor, no va en el juego.

## Arte 3D
- **Modelos hechos en Blender para ARTÍFICE** (`tools/blender/`, modelado procedural propio): 6 personajes con esqueleto y 7 animaciones, 5 armas genéricas, auto, camioneta, autobús, moto, tienda con interior, farola, banca, papelera y 2 árboles. Licencia: del proyecto.
- **Quaternius** — personajes, autos, autobuses y armas convertidos desde FBX (`fuente/modelos.js`). Licencia **CC0 1.0** (dominio público). https://quaternius.com
- Textura de hojas de los árboles: generada por código (`tools/blender/edificios.py`).

## Texturas
- **Poly Haven** — 16 materiales PBR (`fuente/matpack.js`). Licencia **CC0 1.0**. https://polyhaven.com

## Sonido y música
- Efectos y música sintetizados por código en el juego (`fuente/music.js`, `fuente/game2.js`). Sin grabaciones de terceros.

## Tipografía
- Fuentes del sistema del teléfono (no se incluye ninguna fuente con derechos).

Ningún personaje, nave o arma reproduce diseños con derechos de autor reconocibles. Las armas son modelos genéricos modernos.

## Modelos 3D de la biblioteca CC0 (29-nov-2026)
222 modelos estilizados con esqueleto, animaciones y texturas, en `www/modelos3d/`, convertidos con `tools/biblioteca/convertir.js` desde el paquete
[`@netforge/asset-library-files`](https://www.npmjs.com/package/@netforge/asset-library-files) (MIT, por NetNet Capital Management: selección, optimización e índice).
El arte es de terceros bajo **CC0 1.0** (dominio público); el paquete verificó la licencia de cada pack y no se usaron modelos CC-BY:
- **Quaternius** (https://quaternius.com): personajes animados, monstruos, animales, dinosaurios, robots, tanques, armas y props.
- **Kenney** (https://www.kenney.nl): Mini Characters, Blocky Characters, Car Kit, Blaster Kit, Nature Kit, Space Kit, Food Kit y City Kit.
No se exige atribución; se acredita igualmente. El texto legal CC0 está en el paquete original (`CC0-1.0.txt`).

## Multijugador "con amigos"
- [PeerJS](https://peerjs.com) 1.5.5 (MIT, Michelle Bu y Eric Zhang) en `www/lib/peerjs.min.js`: conexión directa WebRTC entre teléfonos. Su servicio de encuentro público gratuito (`0.peerjs.com`) pone en contacto a los jugadores; no recibe datos de la partida salvo cuando la red exige un relevo.

## Mapa de Matanzas
- Trazado del mundo basado en datos de OpenStreetMap © colaboradores de OpenStreetMap, licencia ODbL (https://www.openstreetmap.org/copyright). Extracto en `tools/osm/matanzas-centro.osm`; mapa derivado en `fuente/mtz_mapa.js`.
- Alturas: modelo de elevación SRTM 30 m (NASA/USGS, dominio público), consultado con la API pública de OpenTopoData.

## Mapa real de Matanzas (dic-2026)
- Calles, edificios, áreas, ríos, árboles y lugares: **© colaboradores de OpenStreetMap**, licencia **ODbL 1.0** (https://www.openstreetmap.org/copyright). Datos procesados en `www/mundo/` con `tools/osm/procesar.py`.
- Relieve: **NASA SRTM** (dominio público), teselas N22W082 y N23W082.
- Las casas marcadas `g=1` en `www/mundo` son generadas por el juego a lo largo de calles reales (no son datos de OSM).
- Triangulación de polígonos: **earcut 2.2.4** (Mapbox), licencia **ISC** (`fuente/earcut.js`).

## Personas realistas (dic-2026)
- Cuerpos, ojos, cejas y peinados: **Quaternius — Universal Base Characters** (CC0 1.0), https://quaternius.itch.io/universal-base-characters
- Animaciones (caminar, trotar, hablar, sentarse, conducir, disparar…): **Quaternius — Universal Animation Library** (CC0 1.0), https://quaternius.itch.io/universal-animation-library
- Convertidos y simplificados con `tools/biblioteca/personas.js` (meshoptimizer, MIT) a `www/modelos3d/persona_h.m3d` y `persona_m.m3d`. La ropa se pinta por regiones del cuerpo en el juego.

## Alrededores del Parque de la Libertad (referencias de modelado, no se usan como textura)
- Biblioteca Gener y del Monte: foto de @vladimirmf en Hive, «Matanzas en 100 miradas #26», 21 nov. 2026.
- Sala José White: foto de San Carlos de Matanzas publicada por CiberCuba, 18 abr. 2026.
- Hotel Velasco: foto de Julio César Contreras en 14ymedio, 16 sep. 2026.
- Hotel Louvre: foto de CubaMemorias, ago. 2019.
- Empresa Eléctrica: borde de la foto de Gener (2026) y foto de E. Huybrechts, 2011 (CC BY 2.0).
- Las caras, los bancos y las sombras de contacto son dibujo propio por código.

- Botica francesa Triolet (Museo Farmacéutico): foto de Radio 26 (radio26.cu), marzo de 2025. Solo referencia de modelado, no se usa como textura.
- Esquina de Milanés y Santa Teresa (sede del Partido, casa amarilla, edificio blanco de ventanas rojas) y canteros del Parque de la Libertad con su baranda baja: video «Cuba en 360 · Parque de la Libertad, Matanzas» que nos mandó Emmanuel el 27 dic. 2026. Solo referencia de modelado; no se usa ninguna imagen del video en el juego.
- Almendrón (recursos/modelos/carros/): modelado desde cero con Blender 5.3 (bpy) en herramientas/blender/almendron.py. Referencia de forma únicamente, nunca como textura: foto «Classic cars are always available for rent outside the Selectum Family Resort in Varadero, Cuba» de Alex Mak Enemy en Flickr (feb. 2025, todos los derechos reservados).

## Cuerpos de la gente
- Malla base y proporciones de MakeHuman (makehumancommunity, datos CC0), generadas con MPFB2 (la herramienta es GPL y no va dentro del juego). Ropa, pelo y pesos de las piezas hechos con herramientas/blender/humanos.py.
