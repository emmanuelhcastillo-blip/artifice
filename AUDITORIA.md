# AUDITORÍA COMPLETA · ARTÍFICE (rama `html-artifice`)

Auditoría del 29-nov-2026. Versión auditada: commit `ab3661b` (incluye los cambios de esta sesión y los dos commits "Mejora gráfica para Android" y "Aplica el esqueleto nuevo a las 24 variantes civiles"), reconstruida con `python3 fuente/build.py`.
La auditoría anterior (24-nov, sobre la base original) queda en `docs/auditoria-1-inicial.md`.

**Cómo se midió.** Todo corre en Chromium con render por software (SwiftShader) dentro de un contenedor. Eso sirve para contar errores, triángulos, llamadas de dibujo y ver imágenes, pero **no sirve para medir FPS ni calor de un teléfono**. Los FPS reales siguen sin medirse en un Android físico.
Scripts reutilizables en `tools/qa/` (`bench.js`, `planetas.js`, `gente.js`, `desfile.js`, `galeria.js`, `fisica.js`, `online.js`, `fusion.js`, `modelos.js`); datos en `docs/capturas/*.json`; imágenes en `docs/capturas/auditoria/`.

---

## 1. Veredicto sobre lo que reportaste

| Queja | Veredicto | Evidencia |
|---|---|---|
| **Optimización mala** | **Cierta y medida; mejorada pero sin cerrar.** | Calidad alta, ciudad: original 507 mil triángulos/frame → ahora 226 mil. Sombras: 285 mil → 36 mil. No sé los FPS reales. |
| **Gráficos "altos" que no se ven altos** | **Cierta.** Las texturas se ven borrosas y estiradas a distancia; el terreno de los planetas está vacío. | `planeta-2.jpg`, `planeta-3.jpg`, `planeta-4.jpg` |
| **Modelos repetidos, todos iguales** | **Cierta, sobre todo en gente y criaturas.** | 842 criaturas: 578 son solo primitivas; las 264 con cuerpo real usan **10 cuerpos distintos**, y 3 cuerpos cubren 168 de ellas. Personas: casi el mismo cuerpo con distinto color (`gente.jpg`). |
| **Pocas armas / apariencia reducida** | **Fue cierta por culpa mía y ya está corregida.** | Yo había reemplazado armas por modelos grises repetidos. Revertido. Hoy hay 61 armas: 54 con diseño propio y 7 de fuego realistas (`docs/capturas/armeria/`). |
| **Hitboxes mal** | **Parcialmente cierta, por confirmar.** | La esfera de impacto mide 0,8 m para un cuerpo de 0,38 m de radio: aciertan tiros que pasan a 0,61 m. 6 de 7 casos pasan; una corrida anterior falló en otro caso que no logré reproducir. |
| **Errores de colisión** | **No reproducido.** | 0 de 16 intentos atravesaron un edificio (caminando y a 40 m/s). Si lo ves en un sitio concreto, dime dónde. |
| **Bugs visuales** | **Sí, varios** (sección 3). | |
| **Jugabilidad / mecánicas sin sentido** | **No verificable con pruebas automáticas.** Necesita que lo juegues y me cuentes qué sientes mal. | |

## 2. Lo que sí funciona (con evidencia)

- **APK:** compila en ~2,5 min en GitHub y **arranca en un Android 11 de prueba**: instalación `Success`, arranque en frío 1,3 s, ventana en `MainActivity`, horizontal (`ROTATION_90`), el proceso sigue vivo 45 s después **y tras pulsar ATRÁS** (ejecución 45472183949). *No vi la imagen que dibuja ni la memoria usada* (no pude bajar el artefacto), así que "abre y no se cae" está probado; "se ve bien en el teléfono" no.
- **Catálogo completo:** 1081 objetos (842 criaturas, 61 armas, 49 vehículos, 73 objetos, 31 estructuras, 25 consumibles). Crearlos y hornear sus mallas: **0 errores, 0 sin malla** (`auditoria-catalogo.json`).
- **Planetas distintos (antes era el fallo U5):** Marte con mesetas, Hielo con picos, Infierno con lava y torres, Caramelo con otro trazado (`planeta-0..5.jpg`). Ya no es la ciudad recoloreada.
- **Creación por texto sin API, fusión, misiones, tiendas con interior, espacio, guardado versionado:** verificados en la primera auditoría y sin errores nuevos.
- **Online:** servidor 23/23 pruebas; partida real con dos navegadores (sala por código, disparo con daño del servidor, chat, objeto creado compartido).
- **Cero errores de JavaScript** en todas las pruebas de esta auditoría.

## 3. Problemas encontrados

### Urgente
| # | Problema | Detalle y evidencia |
|---|---|---|
| U1 | **`www/index.html` estaba desactualizado respecto a `fuente/`** | Los commits nuevos cambiaron `fuente/` pero no `www/`. El APK de GitHub sí lo regenera (paso "Generar el juego desde fuente"), pero quien abra `www/index.html` o suba el archivo a mano (como dice el `LEEME.md`) obtiene una versión vieja. Se regenera y sube con esta auditoría. |
| U2 | **Gente y criaturas casi iguales** | Ver sección 1 y `gente.jpg`: brazos en T, cuerpos parecidos, oficios difíciles de distinguir (chef, doctor y bombero). Es la mayor distancia hasta "juego de alto nivel". |
| U3 | **Criaturas hechas de primitivas redondeadas** | `desfile-criaturas.jpg`: estilo blando, poco detalle, partes sueltas (columnas amarillas junto al pulpo y al mamut que no sé si son colmillos o un error). Ya no es "voxel" pero tampoco "modelo real". |
| U4 | **Hitbox generosa** | Esfera de 0,8 m sobre un cuerpo de 0,38 m: se siente "me dio sin tocarme" y no hay zona de cabeza. Código: `fuente/game2.js` línea del disparo (`raySphere(... Math.max(e.r*.9, e.h*.45))`). |

### Importante
| # | Problema | Detalle |
|---|---|---|
| I1 | **Texturas borrosas / estiradas** | Mapeo triplanar con ruido a distancia; suelo de Hielo y Marte se ven pixelados y "estirados" (`planeta-3.jpg`). |
| I2 | **Planetas vacíos y con pocos objetos** | 7–19 mil triángulos por mundo frente a 251 mil en la Tierra: sin árboles, rocas pequeñas, estructuras ni vida. Ahorra rendimiento pero se siente desierto. |
| I3 | **Arranque lento** | 8,8 s solo en analizar el HTML en escritorio (el archivo pesa 8,9 MB, con texturas y modelos en base64 dentro del JS). En un teléfono será 3–5 veces más. |
| I4 | **Horneado lento de 38 objetos** | Más de 400 ms cada uno en escritorio: camión de bomberos 777 ms, camión 758, excavadora 701, kaijus 590–670, granero 580. En el teléfono serán segundos y se notan como tirón al crearlos. |
| I5 | **Vehículos con ruedas flotando en la galería** | Puede ser un error mío de la galería (no aplica la pose); no lo he comprobado conduciendo todos. |
| I6 | **Pistola constructora no se dibuja en la galería** | Error `Cannot read properties of undefined (reading 'length')` solo en esa arma. Puede venir de mi `armeria.js`; pendiente de investigar si también falla en la mano. |
| I7 | **Fusión de armas mezcla color y efectos pero no formas** | Da una sola arma, no dos encimadas, pero no combina visualmente partes de las dos como pides. |
| I8 | **Efectos de disparo casi iguales entre armas** | 25 tipos de efecto de juego, pero la mayoría reutiliza las mismas chispas y trazadoras. |
| I9 | **Voz en el APK** | El WebView de Android no trae reconocimiento de voz; el juego lo avisa. "Crear por voz" no funciona como tal dentro del APK. |
| I10 | **Enemigos del modo online no ven edificios** | Atraviesan paredes (el servidor no conoce la ciudad). |

### Mejoras
- Árboles son hoy la mitad del peso que queda: versión simple a distancia y una sola copia compartida.
- Corrección de color tipo cine, cielo con degradado real y niebla fundida con el cielo: casi gratis y cambia mucho la impresión.
- Textura de suelo propia (más nítida, con variación) en vez de la triplanar actual.
- Skinning por hardware para usar las animaciones de hueso de Blender (hoy se anima por piezas).
- Plugin nativo de voz de Android sin API.
- Cabina en primera persona al conducir.
- Detección de FPS reales en el teléfono con envío a un registro local, para dejar de depender de estimaciones.

## 4. Rendimiento

Escena de ciudad, calidad **alta**, 960×540, render por software:

| Versión | Triángulos / frame | Llamadas de dibujo | De sombras | CPU de JS / frame |
|---|---|---|---|---|
| Original (15-nov) | 507 mil | 237 | 285 mil | 1,2 ms |
| + sombras ajustadas (esta sesión) | 360 mil | 172 | 138 mil | — |
| + césped cercano (esta sesión) | 347 mil | 175 | 125 mil | — |
| **Actual (con los commits nuevos)** | **226 mil** | **99** | **36 mil** | **0,9 ms** |

Otro mundo (Mundo de Hielo / Marte): 8–12 mil triángulos. Montón de JavaScript: 73 MB.

**Presupuesto para un teléfono de 3 GB** (Android deja ~500–800 MB a una app en primer plano):

| Recurso | Presupuesto | Hoy |
|---|---|---|
| Triángulos por frame | ≤ 250 mil | 226 mil ✅ (ciudad), muy por debajo en planetas |
| Llamadas de dibujo | ≤ 250 | 99 ✅ |
| Montón de JavaScript | ≤ 150 MB | 73 MB ✅ |
| CPU de JS por frame | ≤ 8 ms en el teléfono | ~1 ms en escritorio ✅ (estimación) |
| Arranque | ≤ 10 s | ~9 s en escritorio ❌ en el teléfono |
| APK | ≤ 150 MB | 14,6 MB ✅ |
| **FPS reales** | 30 estables | **sin medir** ⚠️ |

Resumen honesto: la carga de dibujo ya está dentro del presupuesto en la escena medida. Lo que falta es medirla en un teléfono real y atacar el arranque.

## 5. Plan priorizado

| Prioridad | Tarea | Qué la hace valer |
|---|---|---|
| 1 | **Medir FPS reales** y guardar un registro en el teléfono (ya hay "Mostrar FPS") | Dejar de adivinar. Bajas tú los datos y yo corrijo con números. |
| 2 | **Personas con variedad real**: cuerpos distintos (alto, bajo, grueso, delgado), poses de reposo naturales (no en T), uniformes que se reconozcan por oficio | Cierra tu queja principal en NPC. |
| 3 | **Criaturas**: familias con silueta propia y partes reconocibles (alas, colas, cuernos) y menos blobs | Cierra "todos iguales". |
| 4 | **Hitbox por cilindro con zona de cabeza** y daño de cabeza | Los disparos se sienten justos. |
| 5 | **Efectos de disparo y de impacto por tipo de arma**; fusión que mezcle formas | Lo visual que pediste. |
| 6 | **Mundos con vida**: vegetación, rocas y estructuras propias de cada planeta, y texturas nítidas | Que los planetas no se sientan vacíos. |
| 7 | **Arranque más rápido** (texturas y modelos en archivos aparte, carga por etapas) | Entrar al menú en menos de 10 s en el teléfono. |
| 8 | **Horneado de los 38 objetos pesados** (precalcular o simplificar) | Sin tirones al crear un camión o un kaiju. |

## 6. Lo que NO pude comprobar

- FPS, calor y batería en un teléfono real.
- Qué dibuja el APK en pantalla dentro del emulador y cuánta memoria usa (el artefacto no se puede bajar desde aquí).
- La sensación de jugabilidad, mecánicas, dificultad y control táctil.
- Colisiones dentro de interiores y con vehículos al conducir en todos los casos.
- Despliegue del servidor en Fly.io, Render o Railway.
- Que los efectos de los commits nuevos (tráfico que frena ante peatones, daño del canal volcánico, cinemática inversa de pies) funcionen como describen: los vi existir en el código y no dieron errores, pero no los probé uno por uno.
