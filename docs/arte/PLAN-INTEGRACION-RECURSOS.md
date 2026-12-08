# Recursos que dejó Codex/ChatGPT y plan para meterlos en el mundo

Revisado el 8-dic-2026 desde la rama `docs/artifice-produccion` (guía `ARTIFICE-PARA-CLAUDE.md`, inventarios,
índice de 135 GLB) y el Drive privado «ARTÍFICE · Fototeca de Matanzas actual» (inventarios de los lotes 08 y 09).
**Nada de esto está todavía en el juego.** Los binarios (GLB, texturas, ZIP) están solo en Drive.

## 1 · Qué hay

| Carpeta (Drive) | Contenido | Uso en el juego |
|---|---|---|
| 08 · Objetos de calle 01 (`ARTIFICE-OBJETOS-CALLE-01.zip`, 3,4 MB) | 7 estudios propios MTZ-OBJ-001…007: banco y reja de la Catedral, timbiriche de la Sacristía, papelera, taburete, pizarra y mesa de Narváez | **Prioridad 1**: son de lugar real, con foto |
| 09 · Objetos de calle 02 (3 ZIP, 58 MB) | 30 objetos propios MTZ-OBJ-008…037: puestos, mercado, comida, mesas de bar, basura de ribera | **Prioridad 1**: 13 de foto local, 6 de tipo descrito, 11 interpretaciones |
| 06 · Libertad 2026 | Guía de los cuatro frentes, 32 fichas de evidencia, 135 GLB genéricos (65 Poly Haven con LOD, 70 Kenney) | Prioridad 2: bancos, farolas, estatuas genéricas solo donde la foto lo apoye |
| 05 · Atlas y modelos | 124 GLB genéricos (calidad + ligera), 174 materiales a 256 px, 30 a 512 px, 3 HDRI, atlas de 68 puntos | Biblioteca: no es cuota; texturas para fachadas y suelos por manzana |
| 07 · Matanzas original | 120 fichas y 3 estudios | Referencia, no cuenta como objeto |
| En el repo (`arte/modelos/`) | 24 GLB de la fábrica de Blender (armas, personajes, vehículos, tienda, banco, farola, papelera, árboles) | Ya integrados vía `fuente/modelos_blender.js` |

Meta del dueño: **120 objetos pequeños distintos**. Con los lotes 08 y 09 hay **37**. Faltan 83.

## 2 · Las 37 piezas propias frente al presupuesto de Android

Presupuesto de cerca por tamaño: ≥1 m → 3000 triángulos; 0,3–1 m → 1200; objeto de mano (<0,3 m) → 400 (solo se
ve a menos de 3 m, sobre mostradores y mesas). Máximo 4 grupos de dibujo (cada grupo es una llamada de dibujo y
una textura). Datos de los inventarios del Drive; el tamaño de 001–007 aún no consta.

| Pieza | Nombre | Sector | Evidencia | Triángulos | Grupos | Qué hace falta |
|---|---|---|---|---|---|---|
| MTZ-OBJ-001 | Banco de hierro y tablillas | Parque de la Catedral | foto 2026 | 15.042 | 3 | reducir a ≤3000 (19 %) |
| MTZ-OBJ-002 | Módulo de reja con lanzas | Parque de la Catedral | foto 2026 | 35.272 | 1 | reducir a ≤3000 (8 %) |
| MTZ-OBJ-003 | Timbiriche PAN CON MINUTA | Callejón de la Sacristía | foto 2026 | 6.096 | 9 | reducir a ≤3000 (49 %); atlas 9→1–2 grupos |
| MTZ-OBJ-004 | Papelera cónica de malla | Narváez (ribera) | foto 2025 | 14.256 | 2 | reducir a ≤3000 (21 %) |
| MTZ-OBJ-005 | Taburete alto de madera | Narváez. terraza azul | foto 2025 | 2.184 | 4 | cabe |
| MTZ-OBJ-006 | Pizarra de tiza de pie | Narváez. terraza azul | foto 2025 | 2.246 | 3 | cabe |
| MTZ-OBJ-007 | Mesa alta cuadrada | Narváez. terraza azul | foto 2025 | 1.944 | 4 | cabe |
| MTZ-OBJ-008 | Puesto de chapa con celosía | Sacristía | foto | 4.744 | 7 | reducir a ≤3000 (63 %); atlas 7→1–2 grupos |
| MTZ-OBJ-009 | Quiosco azul y blanco, visera verde | Sacristía | foto | 2.200 | 5 | atlas 5→1–2 grupos |
| MTZ-OBJ-010 | Caja ranurada azul de bicicleta | Sacristía | foto | 6.372 | 1 | reducir a ≤1200 (18 %) |
| MTZ-OBJ-011 | Bicicleta de mandado | Sacristía | foto | 4.736 | 3 | reducir a ≤3000 (63 %) |
| MTZ-OBJ-012 | Sombrilla a bandas amarillas y verdes | Narváez | foto 2025 | 860 | 4 | cabe |
| MTZ-OBJ-013 | Macetón gris con palmera joven | Narváez | foto 2025 | 12.960 | 4 | reducir a ≤3000 (23 %) |
| MTZ-OBJ-014 | Punto de cobro con QR de muestra | Mercado El Rincón | foto 2026 | 1.016 | 4 | reducir a ≤400 (39 %) |
| MTZ-OBJ-015 | Mostrador de azulejo marmoleado | Mercado El Rincón | foto 2026 | 1.944 | 4 | cabe |
| MTZ-OBJ-016 | Báscula de mostrador | Mercado El Rincón | foto 2026 | 1.636 | 5 | reducir a ≤1200 (73 %); atlas 5→1–2 grupos |
| MTZ-OBJ-017 | Paquete de espaguetis | Santa Teresa | tipo descrito | 2.848 | 4 | reducir a ≤400 (14 %) |
| MTZ-OBJ-018 | Bolsa de frijoles | Santa Teresa | tipo descrito | 13.000 | 5 | reducir a ≤400 (3 %); atlas 5→1–2 grupos |
| MTZ-OBJ-019 | Jabón envuelto | Santa Teresa | tipo descrito | 752 | 3 | reducir a ≤400 (53 %) |
| MTZ-OBJ-020 | Cucurucho de maní | Comida callejera | interpretación | 7.136 | 3 | reducir a ≤400 (5 %) |
| MTZ-OBJ-021 | Guayabitas, faja rosada | Confituras | interpretación | 5.176 | 5 | reducir a ≤400 (7 %); atlas 5→1–2 grupos |
| MTZ-OBJ-022 | Rositas de maíz | Confituras | interpretación | 8.708 | 5 | reducir a ≤400 (4 %); atlas 5→1–2 grupos |
| MTZ-OBJ-023 | Galleta rellena | Confituras | interpretación | 2.300 | 4 | reducir a ≤400 (17 %) |
| MTZ-OBJ-024 | Pan con minuta | Sacristía | tipo descrito | 5.808 | 4 | reducir a ≤400 (6 %) |
| MTZ-OBJ-025 | Hamburguesa de timbiriche | Sacristía | tipo descrito | 17.656 | 6 | reducir a ≤400 (2 %); atlas 6→1–2 grupos |
| MTZ-OBJ-026 | Helado de chocolate con bizcocho | Coppelia | foto 2026 | 13.616 | 7 | reducir a ≤400 (2 %); atlas 7→1–2 grupos |
| MTZ-OBJ-027 | Botellín de refresco | Bares | interpretación | 2.060 | 4 | reducir a ≤400 (19 %) |
| MTZ-OBJ-028 | Vaso con hielo y hierbabuena | Bares de Narváez | interpretación | 1.532 | 5 | reducir a ≤400 (26 %); atlas 5→1–2 grupos |
| MTZ-OBJ-029 | Aceitera | Mesas y bares | interpretación | 2.036 | 2 | reducir a ≤400 (19 %) |
| MTZ-OBJ-030 | Servilletero de aluminio | Mesas y bares | interpretación | 1.171 | 3 | reducir a ≤400 (34 %) |
| MTZ-OBJ-031 | Menú de mesa grapado | Mesas y bares | interpretación | 9.470 | 3 | reducir a ≤1200 (12 %) |
| MTZ-OBJ-032 | Bombillo con pantalla esmaltada | Puesto de comida | interpretación | 1.668 | 3 | reducir a ≤400 (23 %) |
| MTZ-OBJ-033 | Saco húmedo atado | Ribera urbana | foto 2026 | 4.868 | 2 | reducir a ≤1200 (24 %) |
| MTZ-OBJ-034 | Botella PET aplastada | Ribera urbana | foto 2026 | 1.682 | 3 | reducir a ≤400 (23 %) |
| MTZ-OBJ-035 | Caja de cartón abierta | Ribera urbana | foto 2026 | 1.080 | 2 | cabe |
| MTZ-OBJ-036 | Lata abollada | Ribera urbana | interpretación | 2.960 | 3 | reducir a ≤400 (13 %) |
| MTZ-OBJ-037 | Botella de vinagre | Mercado de barrio | tipo descrito | 1.496 | 4 | reducir a ≤400 (26 %) |

**Total: 220.531 triángulos para 37 piezas; 31 fuera de presupuesto.** Una sola reja (35 mil) o hamburguesa
(17 mil) cuesta lo que una manzana entera de la ciudad. Por eso el conversor genera dos niveles y avisa de lo
que hay que reducir antes de colocar nada; las piezas de mano se agrupan en «bodegones» (un mostrador con su
mercancía como una sola malla instanciable).

## 3 · Dónde va cada cosa (coordenadas del juego: x este, z sur, metros)

| Escena | Lugar | Piezas | Reglas del dueño |
|---|---|---|---|
| Parque de la Catedral | parque OSM en (49, 93); Catedral (48, 120); Milanés (52, 92) | 001 bancos, 002 reja perimetral (módulo instanciado a lo largo del borde) | Bancos dañados según foto de nov. 2026 |
| Callejón de la Sacristía | detrás de la Catedral, ≈ (48, 135–150) **a confirmar en OSM** | 003 timbiriche, 008, 009 puestos, 010–011 bicicleta, 024–025 comida, 032 bombillo | El timbiriche **no** se lleva a Narváez |
| Paseo Narváez (calle 97) | ribera norte del San Juan, de (478, 217) a (-468, 404); tramo del bulevar ≈ x 100–370, z 225–270 | 004 papeleras, 012 sombrillas, 013 macetones con palmera; terraza azul: 005–007, 027–031 | Terraza documentada en 2025: no se presenta como negocio actual; sin rótulo «Vice» |
| Ribera del San Juan y bahía | bajo Narváez y junto a los puentes | 033–036 basura de ribera (dispersión por semilla, poca densidad) | Foto de agosto 2026 |
| Mercado El Rincón / de barrio | **ubicación pendiente** (no está en los datos OSM del juego) | 014–016, 037 | No inventar dónde está: preguntar o buscar referencia |
| Santa Teresa | calle Santa Teresa (farmacia en (-129, -287)) | 017–019 mercancía en un mostrador | Tipo descrito, sin marcas |
| Coppelia | (292, 1186) | 026 en mesas del interior | Solo si se modela el interior |

## 4 · Trabajo de motor necesario (orden)

1. **Conversor de lotes** — hecho: `tools/biblioteca/convertir-lote.js` (sale a `arte/lotes/m3d/`, fuera de `www`).
   Probado con un GLB de muestra de dos materiales y dos texturas: 792 → 216 triángulos en el nivel lejano y
   escala correcta frente al inventario. `convertir.js` refactorizado sin cambios: los 222 modelos de la
   biblioteca salen idénticos byte a byte.
2. **Reducción de cerca** con el mismo simplificador (objetivo de la tabla) + atlas de texturas para piezas con >4 grupos.
3. **Dibujo de objetos estáticos M3D** por tesela con instancias (medida 11): hoy el motor solo dibuja M3D como
   personajes y vehículos. Lista de instancias por tesela, una llamada por pieza y nivel, cambio de nivel a 12 m,
   proxy de sombra en caja, colisión en caja para puestos, bancos, mesas y macetones.
4. **Colocación por sector** desde un archivo de datos (`www/mundo/objetos.json`: id, x, z, giro, variante), no a mano en código.
5. Captura antes/después desde las mismas poses del recorrido (Libertad, Vigía, Narváez, Calixto) y recorrido completo
   de rendimiento; si empeora p95 o memoria, se revierte.

## 5 · Resultado real de la conversión (8-dic-2026)

Los 4 ZIP se descargaron completos (tamaños idénticos a Drive) y las 37 piezas se convirtieron sin errores:
[informe por pieza](INFORME-OBJETOS-CALLE.md) · [lámina original / cerca / lejos](lamina-objetos-calle.jpg).

- Triángulos de las 37 piezas: **220,531 originales → 80,268 de cerca → 56,653 de lejos** (con error máximo del 1 % de la pieza en la versión de cerca).
- Lote 01 (7 piezas) usa colores de material sin textura; lote 02 (30 piezas) trae texturas de 192 px.
- **Para rehacer en Blender** (no bajan sin deformarse): 004 papelera de malla (11.976 tri, mejor como tarjeta con transparencia),
  010 caja ranurada (5.086), 003 timbiriche (4.670 y 9 grupos de dibujo).
- **Atlas de texturas** pendiente en 003, 008, 009, 016, 018, 021, 022, 025, 026, 028 (5–9 grupos).
- 008 puesto de chapa: el nivel lejano deforma el techo; usar como lejano la versión de cerca o un proxy de caja.
- 031 menú grapado mide 0,27 m de alto frente a 0,34 m del inventario: probablemente el inventario mide la hoja abierta; revisar.
- Los binarios M3D salen en `arte/lotes/m3d/` (ignorado en git, 16 MB) y se regeneran con el conversor desde los ZIP.

## 6 · Acceso
Los ZIP se bajaron con la carpeta compartida por enlace. Conviene volver a dejar la carpeta en «Restringido».
