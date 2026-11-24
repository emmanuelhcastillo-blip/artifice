# Fase 3 · Blender como fábrica de arte — informe

## Cómo se usa
```
pip install bpy                     # Blender 5.3 como módulo de Python, sin ventana (headless)
bash tools/blender/fabricar.sh      # genera, comprime y mete los modelos en el juego
bash tools/blender/fabricar.sh --previa   # además renders de comprobación (Cycles CPU)
```
Nota: en este entorno `download.blender.org` estaba bloqueado; `pip install bpy` (PyPI) es el mismo Blender empaquetado como módulo y ejecuta los mismos scripts que `blender -b -P script.py`. Los scripts funcionan igual con `blender -b -P tools/blender/armas.py`.

## Tubería
1. `comun.py` — utilidades: perfiles extruidos y biselados, superficies de revolución, booleanas, UV automáticas (Smart Project), LODs por decimado, exportación GLB con texturas WebP y compresión **EXT_meshopt_compression** con `gltfpack`, render de comprobación.
2. `armas.py` — pistola, subfusil, rifle, escopeta, francotirador (genéricas, sin marcas).
3. `personaje.py` — 6 variantes (civil, policía, bombero, doctora, científica, músico): cuerpo con modificador Skin + subdivisión, **esqueleto de 17 huesos con pesado automático** y **7 animaciones**: reposo, caminar, correr, apuntar, recargar, conducir, morir.
4. `vehiculos.py` — auto, camioneta, autobús, moto, con ruedas separadas y LOD1.
5. `edificios.py` — **tienda con interior** (muros con huecos por booleana, vitrinas, mostrador, estantes con productos, lámparas, letrero), farola, banca, papelera y 2 árboles (tronco ramificado + hojas en tarjetas con textura alfa propia).
6. `../glb2mdl.js` — convierte los GLB al formato compacto del juego; el personaje se divide por hueso dominante en cuerpo/cabeza/brazos/piernas (las piezas que el sistema de animación del juego ya mueve) y añade la variante de brazos al frente para sostener armas.

Salida: `arte/modelos/*.glb` (25 archivos, 1,2 MB) → `fuente/modelos_blender.js` (1,2 MB) → `www/index.html`.

## Evidencia
- Renders: `docs/capturas/blender/` (personajes en pose de correr, armas, vehículos, tienda por fuera y por dentro, árboles).
- En el juego: `docs/capturas/fase3/01-modelos-blender-en-juego.jpg` (auto rojo, camioneta verde, moto azul, 4 personas con los modelos nuevos y ropa recoloreada) y `02-arma-rifle-en-mano.jpg`.

## Qué se integró en el juego
- Personajes: la mitad de los hombres usan los modelos nuevos (la ropa la sigue eligiendo el juego por ranuras de color).
- Vehículos: moto (siempre), camioneta (1 de cada 2 jeeps), auto (1 de cada 3), autobús (1 de cada 2).
- Armas: pistola, revólver, subfusil, rifle, ametralladora, escopeta y francotirador usan los modelos nuevos con materiales oscuros reales.

## Qué falta (honesto)
- Las animaciones esqueléticas viajan en los GLB, pero **el juego aún anima por piezas rígidas** (como antes); usar los huesos exige añadir skinning al shader. No hecho.
- Tienda, farola, banca, papelera y árboles están modelados y exportados, pero **todavía no reemplazan** a los de la ciudad (los árboles necesitan transparencia recortada en el shader).
- Criaturas, robots, esqueletos, mujeres y edificios altos siguen con el modelado anterior.
- KTX2 no se usó: las texturas van en WebP (gltfpack de npm no trae compresión Basis).

## 10 líneas
1. Cambió: tubería Blender headless reproducible en `tools/blender/` (5 scripts + conversor).
2. Generados 18 modelos (6 personajes riggeados con 7 animaciones, 5 armas, 4 vehículos, tienda con interior, 3 props) + 2 árboles.
3. Probado: renders de cada modelo y capturas dentro del juego.
4. Todo modelado propio; nada descargado; anotado en `CREDITOS.md`.
5. GLB comprimidos con meshopt: 4–126 KB cada uno.
6. Integración por el formato existente del motor, sin código de render nuevo.
7. Personajes con ropa variable, vehículos con ruedas que giran, armas oscuras (corrige "casi blancas").
8. Falta: skinning en el shader para usar las animaciones de hueso.
9. Falta: sustituir props y árboles de la ciudad; criaturas y edificios altos.
10. Meta "nada de cajas" cumplida solo para las categorías anteriores, no para todo el juego.
