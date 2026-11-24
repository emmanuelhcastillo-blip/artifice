# AUDITORÍA · ARTÍFICE (rama `html-artifice`)

Fecha: 24-nov-2026 · Base auditada: `www/index.html` (md5 `86642de1f738b8fc4f809a776e8ec0ed`, 7,96 MB), que es la versión de Emmanuel ("ARTÍFICE 20"). No existe `archive/ARTIFICE-20.html`.

**Cómo se probó.** Chromium (Playwright) con render por software (SwiftShader) en un contenedor Linux, pantalla 1280×720 táctil. Scripts: `tools/qa/smoke.js`, `tools/qa/smoke2.js`, `tools/qa/bench.js`, `tools/qa/motor/correr.js`. Capturas en `docs/capturas/fase0/`, datos en `docs/capturas/fase0/resultado*.json` y `docs/capturas/bench-*.json`.

**Límites honestos de esta auditoría.** El render por software no se parece a un teléfono: los fps medidos (0,6 fps) **no valen** para estimar el rendimiento en Android. Por eso se midió lo que no depende del hardware: llamadas de dibujo, triángulos, uniforms y CPU de JavaScript por frame. Los fps reales hay que medirlos en un teléfono (la Fase 1 añade una prueba en emulador Android que guarda memoria y log).

**Reconstrucción.** `python3 fuente/build.py` con `esbuild 0.28.2` regenera `www/index.html` **idéntico byte a byte** (mismo md5). Sin esbuild sale un archivo distinto (sin minificar, 7,99 MB) que también funciona.

---

## 1. Urgente (se rompe o miente)

| # | Problema | Evidencia | Estado |
|---|---|---|---|
| U1 | **El APK nunca se compila desde esta rama**: el workflow solo se dispara con `push` a `main`. | `.github/workflows/android.yml` (`branches: [main]`) | Corregido en Fase 1 |
| U2 | **README.md miente**: dice "Reconstrucción nativa en Godot 4.6.3" y que el original está en `archive/ARTIFICE-original.html`, que no existe. | `README.md` | Corregido |
| U3 | **LEEME.md miente**: dice que `build.py` genera `ARTIFICE.html`; en realidad escribe directamente `www/index.html`. | `fuente/build.py` línea final | Corregido |
| U4 | **Botón ATRÁS de Android cierra el juego**: no había manejo; Capacitor sin el plugin App deja el comportamiento por defecto (salir de la actividad). | `android-patch/MainActivity.java` original | Corregido en Fase 1 |
| U5 | **Los mundos son la misma ciudad recoloreada** (rompe la regla del dueño). Marte, Hielo y Caramelo tienen exactamente el mismo trazado de campos, árboles y la misma casa. | `10-mundo-2-Marte_xido.jpg`, `10-mundo-3-Mundo_de_Hielo.jpg`, `10-mundo-5-Mundo_Caramelo.jpg` | **Pendiente** |
| U6 | **La fusión de dos armas dibuja las dos armas superpuestas** en la mano (rompe "una sola cosa, sin duplicar"). | `08-interior-tienda.jpg` (antes) → `docs/capturas/fase5/02-fusion-una-sola-arma.jpg` (después: 1 pieza) | Corregido (`fuente/blender.js`, `tools/qa/fusion.js`) |
| U7 | **Texto del menú contradice la dirección artística**: "Un shooter en una ciudad de bloques". | `01-menu.jpg` | Corregido ("Un juego de disparos en mundo abierto…") |
| U8 | **Falta `CREDITOS.md`** aunque se usan texturas de Polyhaven y modelos de Quaternius (ambos CC0). | `AGENTS.md` lo exige | Corregido |
| U9 | **Voz en el APK**: el WebView de Android no trae `SpeechRecognition`. El juego lo dice con honestidad ("usa el micrófono de tu teclado"), pero "creación por voz" no funciona como tal dentro del APK. | `fuente/game2.js:297` | Pendiente (plugin nativo de voz sin API, ver plan) |
| U10 | **El modo online era imposible desde el APK** con la configuración por defecto: la página corre en `https://localhost` y bloquearía `ws://` hacia un servidor de la Wi-Fi (contenido mixto). | `capacitor.config.json` | Corregido (`androidScheme: http`, `cleartext`) |

## 2. Importante

| # | Problema | Evidencia |
|---|---|---|
| I1 | **Demasiados triángulos por frame**: 450 000 – 620 000 en la ciudad y en otros mundos (mallas SDF muy densas). Un teléfono de gama media (Adreno 610 / Mali-G52) aguanta ~150–300 mil a 30 fps. Es el principal riesgo de rendimiento. | `docs/capturas/bench-base.json` |
| I2 | 220–290 llamadas de dibujo y ~700 cambios de uniform por frame (dibujo inmediato, sin instancias para farolas, árboles, bancas). Aceptable, pero sin margen. | `bench-base.json` |
| I3 | **Arranque lento**: 7 s solo en analizar el HTML de 8 MB en una CPU de escritorio; en un teléfono se espera 3–5× más. Las texturas van en base64 dentro del JS (`matpack.js`, 4,4 MB) y los modelos (`modelos.js`, 3 MB). | `bench-base.json` (`tParseMs`), tamaños de `fuente/` |
| I4 | Armas en primera persona casi blancas / con textura triplanar de pared encima. | `04b-disparo.jpg`, `08-interior-tienda.jpg` |
| I5 | Árboles y criaturas creadas siguen en estilo "bloques/voxel" (el dueño ya no lo quiere). El dragón creado por texto es de bloques. | `02-ciudad.jpg`, `13b-creado-dragón_de_fuego.jpg` |
| I6 | Interior de tienda pobre: paredes desnudas y productos flotando sin estante creíble. | `08-interior-tienda.jpg` |
| I7 | El suelo de los otros mundos se ve "granulado" (ruido de textura sin filtrar a distancia). | `10-mundo-3-Mundo_de_Hielo.jpg` |
| I8 | Guardado en 6 claves sueltas sin versión global ni migraciones; un JSON dañado podía romper la carga. | `fuente/mejoras.js:12`, `juego3.js:4` |
| I9 | `experimental/engine3/engine3.js` nunca se ejecutó. | `experimental/engine3/LEEME.md` |
| I10 | Esqueletos, robots y criaturas con el modelado viejo (chibi). | `AGENTS.md` |
| I11 | Primera persona dentro del auto: solo se ve el capó plano y las ruedas (sin cabina ni tablero). | `05b-conduciendo.jpg` |

## 3. Lo que SÍ funciona (con evidencia)

- Menú, ciudad por chunks con 9 tiendas cerca, HUD, minimapa, botones táctiles: `01-menu.jpg`, `02-ciudad.jpg`.
- Armas: compra/entrega, cambio de ranura, disparo: `04-armas.jpg`, `04b-disparo.jpg`.
- Vehículos: aparecer, montar y conducir: `05-vehiculo.jpg`, `05b-conduciendo.jpg`.
- **Creación por texto sin API** escribiendo en la caja CREAR: "espada de hielo" → ranura 2; "dragón de fuego" se monta en ~7 s: `13a/13b`, `resultado2.json`.
- **Fusión**: "Auto + Pistola" sale como un solo objeto: `14-fusion.jpg`, `resultado2.json`.
- **Misiones**: Marta ofrece "Visita la tienda" ($70), se acepta y queda activa: `15-dialogo.jpg`, `16-mision-activa.jpg`.
- **Tiendas con interior** y menú de compra: `08-interior-tienda.jpg`, `08b-menu-tienda.jpg`.
- **Mundos**: Tierra Espejo, Marte Óxido, Mundo de Hielo, Infierno Volcánico, Mundo Caramelo, Selva Jurásica cargan sin errores: `10-mundo-*.jpg`.
- **Espacio**: subir en cohete y entrar al espacio: `17-espacio.jpg` (`enEspacio: true`).
- Sin errores de JavaScript en consola durante todo el recorrido (solo avisos de rendimiento del driver por las capturas).

## 4. Mejoras

- Instancias (`drawElementsInstanced`) para props repetidos; LOD por distancia más agresivo para chunks.
- Texturas a KTX2/WebP en archivos aparte (no base64 dentro del JS) para arrancar antes y gastar menos RAM.
- Cada mundo con su propio generador de trazado (dunas y cráteres en Marte, glaciares en Hielo, ríos de lava…).
- Voz nativa sin API: plugin de reconocimiento de voz de Android (funciona sin conexión si el teléfono tiene el paquete de idioma).
- Cabina en primera persona para vehículos.

## 5. Presupuesto para un teléfono de 3 GB de RAM

Android deja a una app en primer plano unos 500–800 MB antes de empezar a matar procesos en un teléfono de 3 GB. Presupuesto propuesto (proceso del WebView + app):

| Recurso | Presupuesto | Medido hoy |
|---|---|---|
| Memoria total del proceso (PSS) | ≤ 450 MB | Se mide en la prueba de emulador (`qa-out/memoria.txt`) |
| Montón de JavaScript | ≤ 150 MB | 51–93 MB (`bench-*.json`) ✅ |
| Texturas en GPU | ≤ 128 MB | 16 materiales PBR en array de texturas (pendiente medir) |
| Triángulos por frame | ≤ 250 000 | 450 000 – 620 000 ❌ |
| Llamadas de dibujo por frame | ≤ 250 | 80 – 290 ⚠️ |
| CPU de JS por frame | ≤ 8 ms en el teléfono | ~1 ms en escritorio (≈4–6 ms estimado en teléfono) ✅ |
| Arranque hasta el menú | ≤ 10 s | 7 s solo de análisis en escritorio ❌ |
| APK | ≤ 150 MB | ~12–15 MB esperado (8–9 MB de juego) ✅ |

## 6. Decisión de motor (resumen; detalle en `docs/fase2-motor.md`)

Micro-benchmark con el mismo patrón de dibujo del juego (`tools/qa/motor/`, `docs/capturas/bench-motor.json`):

| Objetos por frame | WebGL2 propio (CPU ms, mediana / p95) | Three.js r170 (CPU ms, mediana / p95) |
|---|---|---|
| 300 | 0,2 / 0,5 | 1,2 / 3,6 |
| 1000 | 0,3 / 1,8 | 3,2 / 8,4 |

**Se sigue con el motor WebGL2 propio** + modelos glTF de Blender convertidos al formato compacto del juego. Three.js cuesta 6–10× más CPU por frame con este patrón, añade ~650 KB y obligaría a reescribir ~300 KB de juego. El cuello de botella real son los triángulos (I1), que se arreglan con LOD y modelos limpios, no cambiando de motor.

## 7. Plan por fases con estimación

| Fase | Contenido | Estimación | Estado en esta entrega |
|---|---|---|---|
| 0 | Auditoría, capturas, mediciones | 0,5 día | Hecha |
| 1 | APK con Capacitor 8 en GitHub Actions + prueba en emulador | 0,5–1 día | Hecha (ver `docs/fase1-apk.md`) |
| 2 | Motor: decisión medida; LOD, instancias, cielo/agua/día-noche ya existentes; reducir triángulos | 4–6 días | Decisión + integración glTF hecha; reducción de triángulos **pendiente** |
| 3 | Blender headless: personajes con esqueleto y 7 animaciones, armas, vehículos, tienda con interior, props | 5–8 días | Tubería y 18 modelos hechos; criaturas, edificios de ciudad y mundos **pendientes** |
| 4 | Online: servidor autoritativo, salas por código, 6 modos, cliente | 4–6 días | Servidor + cliente hechos y probados en local; despliegue en la nube **sin probar** |
| 5 | Pulido: calidad automática, guardado versionado, carga con icono, créditos, LEEME | 2–3 días | Hecho lo básico y la fusión de armas (U6); mundos distintos (U5) **pendiente** |
