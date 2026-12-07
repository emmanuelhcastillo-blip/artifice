# AUDITORÍA 3 · ARTÍFICE (7 dic 2026)

**Cómo se midió**
- Recorrido completo simulando un teléfono: pantalla horizontal de 915×412, táctil, Android. Script: `node tools/qa/auditoria3.js` (capturas y `resultado.json` en `docs/auditoria-3/capturas/`).
- Se recorrieron 12 zonas de Matanzas y los 6 planetas. También se probó gente de cerca, vehículos, disparo, crear por texto y el mapa.
- Las sondas extra (resolución, aparición de gente) se lanzaron con el mismo teléfono simulado.
- El render es por software, así que **no** mide FPS reales. Sí sirve para errores, lógica, triángulos e imagen.

## A. Lo que hace que se vea feo (urgente)

| # | Fallo | Evidencia | Dónde |
|---|---|---|---|
| A1 | **En el teléfono el juego se dibuja a muy baja resolución.** En el preajuste "Bajo" se dibuja al 65 % de la pantalla y el ajuste automático lo baja al 55 %, sin suavizado de bordes. La tinta del estilo cómic sale en escalones y todo se ve pixelado. En un teléfono con pantalla densa (densidad 2,5–3) es aún peor: se dibuja a ~¼ de la resolución real. | Sonda: lienzo de 594 px para una pantalla de 915; `PR` 0,55; `aa:false`. Capturas `v-*.jpg`. | `settings.js` (PRESETS, DEFPR), `game3.js` (ajuste por FPS), `dispositivo.js` |
| A2 | El automático baja la **resolución** cuando va lento, en vez de bajar la geometría o los efectos. Es lo que más se nota y lo primero que sacrifica. | `game3.js:98-99` | `game3.js` |
| A3 | **Personas:** cuerpos finos y de poco detalle, caras oscuras, todas con la misma silueta. | `g-gente.jpg` | `rig-urbano.js`, `modelos*.js` |
| A4 | **Vegetación primitiva:** los flamboyanes son bolas apiladas, los troncos son cajas, los bancos son tablones sueltos y las astas de bandera son líneas. | `v-malecon.jpg` | `matanzas.js`, `mtz_barrios.js` |
| A5 | Las casas repiten el mismo perfil calle tras calle. Las aceras y el asfalto son planos y no hay nada en la calle: coches aparcados, gente, carteles, basura, sombras de árboles. | `v-pueblonuevo.jpg`, `v-lomas.jpg` | `matanzas.js` |
| A6 | **El fondo del menú es la ciudad vieja inventada** (rascacielos pixelados), no Matanzas. | `00-menu.jpg` | `game3.js:95` (`menuCam`) |
| A7 | **El rótulo de zona sale repetido y demasiado largo** y tapa "MUNDO ABIERTO". Ej.: «PLAZA BONIFACIO BYRNE · PLAZA BONIFACIO BYRNE · MATANZAS ESTE». | `v-malecon.jpg`, `v-ipu.jpg` | HUD de zona |
| A8 | Vista desde arriba: solo cargan ~25–35 sectores cercanos, así que hay huecos y objetos sueltos flotando. | `v-alto.jpg` | carga de chunks |

## B. Errores de juego

| # | Fallo | Evidencia | Dónde |
|---|---|---|---|
| B1 | **La ciudad está vacía: 0 peatones y 0 coches en Matanzas.** La gente y el tráfico se colocan con la rejilla de calles de la ciudad vieja (`laneOf`). En Matanzas esos puntos caen dentro de los edificios y `freeSpot` los rechaza siempre. Por eso tampoco hay vehículos que montar. | Sonda: 0 de 20 intentos de aparición; 15 s sin peatones ni coches; «montar» falla por falta de vehículos. | `game5.js:175-184` |
| B2 | **El mapa es el «MAPA DE HÁLITO»** de la ciudad vieja (una cuadrícula de colores), no Matanzas. Además sigue abierto al viajar a otro mundo. | `g-mapa.jpg`, `w-*.jpg` | `juego5.js:44` (`openMapa`) |
| B3 | La historia y los textos todavía hablan de Hálito («Plaza de Hálito, Marta te espera junto a la fuente»). No encaja con Matanzas. | Código | `juego3.js:42`, `juego4.js`, `lore.js` |
| B4 | **APK: «conflicto con un paquete».** Cada compilación se firma con una clave distinta, así que no se puede instalar encima de la versión anterior. | Captura del dueño | `.github/workflows/android.yml` |
| B5 | La cuota de artefactos de GitHub Actions está llena (545 artefactos, 2 GB). La prueba en emulador ya no se puede ejecutar. | Registro de Actions del 6-dic | GitHub |

En consola: ningún error de JavaScript en todo el recorrido. Solo un aviso del navegador por el toque táctil, que es inofensivo.

## C. Rendimiento

| # | Medida | Valor | Presupuesto |
|---|---|---|---|
| C1 | Triángulos por frame en el centro | **260–333 mil** (calle 311k, catedral 333k, río 329k) | ≤ 250 mil |
| C2 | Llamadas de dibujo | 36–51 | ≤ 150 ✔ |
| C3 | Generar un sector nuevo (`genChunk`) | media 9 ms, **máx. 59 ms** en el procesador del PC. En un teléfono, de 4 a 8 veces más: **tirones de 0,25–0,5 s al caminar**. | < 8 ms por frame |
| C4 | Tamaño de `index.html` | **9,5 MB** (arranque lento, sobre todo en la APK) | ≤ 1,5 MB |
| C5 | Memoria JS | 109 MB | ≤ 150 MB ✔ |
| C6 | Planetas | 20–29 mil triángulos (ligeros) | ✔ |

## D. Código

- Hay capas de parches que envuelven funciones: `genChunk` está envuelta 10 veces, `render` y `update` 4 cada una. Un cambio en una capa rompe otra sin avisar, y explica varios fallos de arriba (B1, B2, A6: cosas pensadas para la ciudad vieja que nadie adaptó).
- Pendiente de comprobar a fondo: la imagen de los planetas (en el recorrido los tapó el mapa abierto, B2).

## E. Plan de arreglo, por orden

1. **Fase 1 · Que no se vea feo ni vacío (lo primero):**
   - Resolución mínima de 0,9 respecto a la pantalla y FXAA siempre activo. La tinta se dibuja a buena resolución.
   - El automático baja primero la distancia de dibujo, las sombras y los efectos, y nunca la resolución por debajo de ese mínimo.
   - Peatones y tráfico sobre las calles reales de Matanzas.
   - Mapa de Matanzas; el mapa se cierra al viajar.
   - Rótulo de zona sin repeticiones.
   - Menú con fondo de Matanzas.
   - Firma fija de la APK.
2. **Fase 2 · Optimización:**
   - Bajar el centro a ≤ 250 mil triángulos: menos detalle a distancia y elementos repetidos (farolas, rejas, ventanas) dibujados juntos.
   - Generar los sectores en trozos repartidos entre frames.
   - Sacar texturas y modelos del HTML a archivos aparte.
3. **Fase 3 · Detalle visual:**
   - Personas nuevas: proporciones, caras y ropa variada.
   - Árboles, palmas y flamboyanes modelados de verdad.
   - Fachadas variadas, aceras con bordillo y desgaste, coches cubanos aparcados, agua de la bahía.
   - Textos de la historia adaptados a Matanzas.
