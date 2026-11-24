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
