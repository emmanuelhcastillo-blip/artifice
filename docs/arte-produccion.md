# Arte de producción: cambio de dirección

El lote procedural anterior queda fuera de fuente/build.py por petición de dirección artística. No se altera html-artifice ni se afirma que el nuevo render ya esté dentro del juego.

Problema comprobado: tools/glb2mdl.js lee el factor de color y asigna hueso dominante; no conserva UV ni texturas ni deformación de cuatro pesos. El rig urbano actual usa 24 articulaciones y dos pesos. Asset Studio es un entorno aislado para inspección fiel de GLB originales, texturas PBR, alfa para hair cards, skinning, clips y límites, usando Three.js. No crea arte ni sustituye físicas. No incorpora modelos externos automáticamente. No admite KTX2 todavía.

Fuentes candidatas: https://makehumancommunity.org/ (base anatómica, morph targets, skins, revisar licencia por recurso); https://polyhaven.com/a/wine_barrel_01 ; https://polyhaven.com/a/modular_fort_01 ; https://polyhaven.com/a/modular_factory_facade ; https://polyhaven.com/models (CC0, revisar requisitos API). Para cabello, mallas de tarjetas alpha con texturas y normales; para criaturas, retopología y rig específico, no collares de primitivas. No introducir assets de juegos comerciales.

Presupuesto inicial orientativo y ajustable por medición: personajes LOD0 25–60k triángulos, LOD1 10–25k, LOD2 2–8k; armas hero 8–25k; props 1–12k; texturas 1–2K, 4K solo selectivo; esculturas de millones de polígonos fuera de APK. Crear hitboxes cápsula/convexos por hueso y malla física simplificada por edificio; validar contactos, animación y colisiones con el motor real antes del merge. No son límites garantizados ni rendimiento medido.

Ejecución: cd tools/asset-studio; npm install; npm test; mkdir -p public/draco; cp node_modules/three/examples/jsm/libs/draco/gltf/* public/draco/; npm run dev. El workflow genera dist para servir con un servidor HTTP. Próximo paso: implementar un adaptador de escenas que conserve materiales y skinning en el renderer de producción o migrar el render de forma incremental. No conectar el viewer al bucle principal hasta validar regresiones.
