# PLAN MAESTRO · ARTÍFICE → juego multijugador comercial

**Para:** Claude Code, Codex o cualquier agente que trabaje en este repositorio.
**Dueño:** Emmanuel H. Castillo. Todo el juego y los textos van en **español**.
**Base:** auditorías `AUDITORIA.md` (29-nov) y `docs/auditoria-2/AUDITORIA-2.md` (1-dic). Cada tarea cita el fallo que corrige (A1, B3, C…).

Lee también `AGENTS.md` (reglas de diseño del dueño). Si algo aquí contradice `AGENTS.md`, manda `AGENTS.md`.

---

## 0. Reglas de trabajo (obligatorias)

1. **Rama:** trabaja en `html-artifice`. **Cada push a `html-artifice` despliega solo en Cloudflare** (`https://artifice.emmanuelhcastillo.workers.dev`), que es el juego y el servidor que usan los jugadores. No subas nada sin pasar las pruebas de la sección 1.
2. **Una tarea = un commit** (o pocos), con el ID en el mensaje: `A1: tabla de armas del servidor generada desde el catálogo`.
3. **Nada de "listo" sin evidencia.** Cada tarea tiene un **criterio de aceptación** con un comando. Pega la salida en `docs/progreso.md` (tabla: ID · fecha · commit · evidencia · qué no se pudo comprobar).
4. **Prueba primero:** para lógica de servidor, escribe la prueba en `servidor/test/` antes del arreglo y comprueba que falla.
5. **No inventes datos.** El contenedor solo tiene render por software: **no** midas FPS ahí. Lo que necesita un teléfono real va a la lista "pendiente de teléfono" de `docs/progreso.md`.
6. **Licencias:** solo CC0/MIT/OFL o propios. Cada asset nuevo va en `CREDITOS.md` (autor, paquete, licencia, URL). Nada que imite personajes, marcas o armas con derechos.
7. **Reconstruir:** `python3 fuente/build.py` (concatena `fuente/*.js` en el orden de `build.py` → `www/index.html`). **Nunca** edites `www/index.html` a mano.
8. **Protocolo de red:** si cambias mensajes entre cliente y servidor, sube `v` (versión de protocolo) en `fuente/online.js` (`hola`) y en `servidor/lobby.js`, y anótalo en `docs/protocolo.md`.
9. **Rendimiento:** ninguna tarea puede subir los presupuestos de la sección 7. Si una mejora visual los supera, debe tener un ajuste de calidad que la apague en "Bajo".
10. **Orden:** haz las tareas en el orden de las secciones (P0 → P1 → …) salvo que el dueño diga otra cosa. Dentro de cada sección, por número.

---

## 1. Pruebas que deben pasar antes de cada push

```bash
python3 fuente/build.py                                  # genera www/index.html sin errores
(cd servidor && npm install && node test/prueba.js)      # lógica del servidor (todas ✔)
node tools/qa/smoke.js                                   # el juego arranca, 0 errores JS
node tools/qa/movil.js docs/capturas/movil               # recorrido táctil en horizontal
node tools/qa/auditoria-online.js                        # dos jugadores reales contra servidor local
(cd servidor-cf && npm install && npx wrangler dev --port 8787 &) ; sleep 20
(cd servidor && node test/remoto.js http://localhost:8787)   # el servidor de Cloudflare en local
```
Tras el despliegue (1–2 min después del push):
```bash
cd servidor && NODE_USE_ENV_PROXY=1 node test/remoto.js https://artifice.emmanuelhcastillo.workers.dev
```
(Detrás de un proxy, añade `PROXY_AGENT=/ruta/a/https-proxy-agent`.)

**Tarea P0.1 — un solo comando:** crea `tools/qa/todo.sh` que ejecute todo lo anterior y termine con código ≠ 0 si algo falla. Aceptación: `bash tools/qa/todo.sh` imprime un resumen con ✔/✖ por paso.

---

## P0 · Arreglos rápidos (1 día)

| ID | Tarea | Archivos | Aceptación |
|---|---|---|---|
| P0.2 (B8) | Quitar "Sensibilidad de cámara" suelto bajo el título del menú en teléfono: en el CSS compacto del menú (`@media` en `fuente/template.html`), ocultar `.sensw` entero o mostrar también el deslizador. | `fuente/template.html` | Captura `01-menu.jpg` de `movil.js` sin ese texto. |
| P0.3 (A14) | Carreras: guardar el `setTimeout` en `this.tFinCarrera`, cancelarlo en `reiniciar()` y en `terminar()`; mejor: sustituirlo por una marca `this.finEn = this.t + 20` comprobada en `paso()`. | `servidor/sim.js` | Prueba nueva en `prueba.js`: un jugador termina, se reinicia la ronda y la ronda nueva **no** termina a los 20 s. |
| P0.4 (A13) | NPC del servidor: usar distancia 3D para atacar (`|dy| < 1.6`), y no atacar a quien está a más de 2 m de altura. | `servidor/sim.js` (`pasoNpc`) | Prueba: jugador a y=10 sobre un zombi no recibe daño en 5 s. |
| P0.5 (A15) | Límites de `crear`: 1 objeto cada 3 s por jugador, máximo 30 por jugador, 20 KB por objeto; bienvenida sin objetos (se envían después en lotes de 10 por tick). Cliente: aplicar `objQuita`. | `servidor/sim.js`, `fuente/online.js` | Prueba: 50 `crear` seguidos → se aceptan ≤ 1/3 s; bienvenida < 64 KB con 200 objetos en sala. |
| P0.6 (A8 parcial) | Cuando se corta el WebSocket, mostrar "Reconectando…" en vez de salir de golpe (la reconexión real está en P1.8). | `fuente/online.js` | Visual en captura. |

---

## P1 · Multijugador correcto y justo (la prioridad del dueño)

### P1.1 (A1, A3) Tabla de armas única, generada del catálogo
- Crea `tools/gen-armas.js` que cargue el catálogo del juego (por Playwright como `tools/qa/galeria.js`, o extrayendo `BASES`) y escriba **`servidor/armas.json`** con, para cada arma: `id`, `proj` (hit/rocket/flame/melee/portal/blackhole/teleport/mine/build), `dmg`, `cad` (disparos/s), `alc` (m), `perdigones`, `radio` (daño de área, m), `vel` (m/s si es proyectil), `dps` si es llama.
- Valores tomados del `gun` de cada arma en el juego (mismo daño y cadencia que en un jugador), con límites de equilibrio (daño máx. por tiro 120, cadencia máx. 20/s).
- **Cliente:** enviar `arma: it.id` completo (no `split('_')[0]`). Para armas **creadas o fusionadas**, enviar sus estadísticas (`gun`) y que el servidor las **limite** con la misma tabla de límites.
- `sim.js`: `ARMAS = require('./armas.json')`; si no existe el id → usa las estadísticas enviadas, limitadas.
- Estado 6-dic: el cliente ya envía `it.id` completo; el servidor reconoce 26/61.
- **Aceptación:** `auditoria-online.js` informa **61/61 reconocidas**; prueba nueva: una minigun que dispara a su cadencia real pierde < 5 % de los tiros en el servidor.

### P1.2 (A2) Proyectiles y daño de área en el servidor
- `sim.js`: lista `this.proy`. Al disparar un arma `rocket`/`mine`/`blackhole`, crear un proyectil con posición, velocidad, gravedad (granadas/mortero), vida máx. y radio de explosión. Avanzarlo en `paso()`; explotar al chocar con jugador, NPC, bloque, suelo (y=0) o edificio (cuando exista P1.5).
- Explosión: daño decreciente con la distancia (`dmg * (1 - d/radio)`), empuje, evento `{t:'boom', x,y,z, radio, tipo}`.
- `flame`: cono de 25° y 8 m, daño por segundo mientras se dispara. `blackhole`: atrae y daña en radio 6 m durante 3 s. `teleport`/`portal`: sin daño (el cliente informa la nueva posición, ver P1.6). `build`: bloques (ya existe).
- Cliente: dibujar el proyectil del servidor (evento `proy` con id, tipo, posición y velocidad) en vez de uno local, y la explosión con el efecto del arma.
- **Aceptación:** pruebas en `prueba.js`: (a) cohete a 20 m que cae a 3 m de un jugador le quita daño; (b) a 7 m con radio 5 no; (c) granada describe parábola; (d) llama a 6 m daña, a 10 m no.

### P1.3 (A6, B1, B2) Impactos iguales en un jugador y en línea + confirmación al tirador
- Crea **`fuente/impacto.js`** (sin dependencias, válido en navegador y Node, como `servidor/lobby.js`): `rayoCuerpo(origen, dir, cuerpo)` = cilindro (radio 0,38 m persona, ajustado por tamaño de criatura) **con tapa superior e inferior** + **zona de cabeza** (último 0,3 m) → devuelve `{t, cabeza}`. Corrige el caso del origen dentro del cilindro (cuerpo a cuerpo).
- Úsalo en `fuente/game2.js` (sustituye `raySphere` para personas/criaturas) **y** en `servidor/sim.js`. Cabeza = ×2 daño (×1,5 escopeta).
- Servidor → tirador: `{t:'acierto', id, dmg, cabeza, mata}`. Cliente: marcador en la mira (blanco; rojo si mata), sonido de acierto, número de daño flotante, feed de bajas arriba a la derecha.
- Origen del disparo: el cliente envía `ox,oy,oz` (cámara); el servidor lo acepta si está a ≤ 1,5 m de su posición compensada; si no, usa la suya.
- **Aceptación:** prueba de servidor: disparo a la cabeza = doble daño; disparo desde dentro del radio (cuchillo) acierta; `auditoria-online.js` muestra que **Ana recibe `acierto`** y la vida de Beto baja (arreglar la prueba para colocar a ambos jugadores en posiciones que el servidor acepte, moviéndolos paso a paso, no teletransportando).

### P1.4 (A5, A12) Los demás jugadores se ven bien
- Mensaje `in`: añadir `vid` (id del vehículo o `0`) y `arma` (id del arma en la mano). Para vehículos creados, el servidor ya tiene el objeto (`crear`); referenciar su id.
- Instantánea: añadir `vid` y `arma` a cada jugador (o enviarlos solo cuando cambian, como evento).
- Estado 6-dic: ya se oculta el cuerpo y se dibuja un auto/helicóptero **genérico** (`netDibujarVehiculo`). Falta el vehículo **real**.
- Cliente: si un jugador remoto va en vehículo → ocultar su cuerpo y dibujar **una copia del vehículo real** (sin física, interpolada, con ruedas girando). Si va a pie → cuerpo con su **aspecto y color**, **arma visible en la mano**, **etiqueta con nombre** (se desvanece a > 60 m) y **color de equipo** (contorno o brazalete rojo/azul) en "Por equipos".
- Animaciones según velocidad interpolada: quieto/caminar/correr/saltar; al morir: animación de caída (o ragdoll simple) 2 s y desaparece; al reaparecer: efecto.
- **Aceptación:** `auditoria-online.js` → `anaVeABetoComo.esVehiculo === true`; capturas `online-ana.jpg` con Beto en coche y luego a pie con nombre y arma.

### P1.5 (A4) El servidor conoce la ciudad (paredes)
- La ciudad es **determinista**: `genChunk(i,j)` en `fuente/game2.js` usa `mul32(hstr(i+','+j)+11)`; depende de `G.open` y `G.world`.
- Crea `tools/exportar-mapa.js` (Playwright): `startGame('open')`, genera los chunks del mundo 0 dentro del radio de juego en línea (p. ej. ±8 chunks), y exporta **las cajas de colisión** (`boxes`/`dyn`) a `servidor/mapa-tierra.json` (x0,z0,x1,z1,h). Comprímelo (enteros en decímetros).
- `servidor/mapa.js`: rejilla espacial de cajas (celdas de 16 m), `rayoBloqueado(o,d,tmax)` y `dentroDeEdificio(x,z)`.
- Usarlo en: disparos (la bala se para en la pared), proyectiles (explotan en la pared), NPC (no atraviesan: dirección de huida/rodeo con 8 rayos o A* en rejilla de 2 m), puntos de reaparición (buscar uno libre), circuito de carreras (P1.10).
- Si en el futuro cambia la generación de la ciudad, **regenerar el mapa** (añadir a `tools/qa/todo.sh` una comprobación de hash).
- **Aceptación:** pruebas: disparo a través de un edificio no hace daño; zombi detrás de un edificio lo rodea y llega en < 20 s; 100 reapariciones caen fuera de edificios.

### P1.6 (A7) Mundos, planetas y portales en línea
- `in` lleva `mundo` (número de `G.world`) y `esp` (espacio sí/no). El servidor guarda `j.mundo`.
- Solo se ven, disparan y chocan los jugadores **del mismo mundo**. Los NPC nacen en el mundo de los jugadores vivos de ese mundo. Mapa de paredes por mundo (P1.5) o sin paredes en planetas sin edificios.
- Teletransportes legítimos (portal, teletransportador, cambio de mundo, reaparecer): el cliente envía `{t:'tp', motivo, x,y,z, mundo}`; el servidor lo acepta si el motivo es válido y no hubo otro tp en 2 s; **no suma avisos de trampa**.
- HUD: en la lista de jugadores, "Ana · en Marte".
- **Aceptación:** prueba: dos jugadores en mundos distintos no se dañan; un portal no genera `corr` ni avisos.

### P1.7 (A9, A10) Movimiento suave
- Cliente: guarda las últimas 60 entradas con su `s`. Al recibir `corr` con `s`: si el error < 1,5 m → corrige **suavemente** en 150 ms; si es mayor → coloca y vuelve a aplicar las entradas posteriores a `s`.
- No pongas a cero la velocidad salvo en `revive`.
- Interpolación por **tick del servidor**: calcula el desfase reloj-servidor con `k*50 ms` y un filtro; búfer adaptativo 100–200 ms según la variación del ping; extrapolación hasta 250 ms si faltan paquetes.
- Velocidad máxima por vehículo: el servidor lee la del vehículo (tabla generada como P1.1: `servidor/vehiculos.json`) en vez de 75/120 fijo; caída libre con la gravedad del juego.
- **Aceptación:** con `tc netem` o un retraso simulado en la prueba (latencia 150 ms ± 60 ms y 3 % de pérdida), en 60 s de movimiento: 0 expulsiones, < 3 correcciones; captura en vídeo/serie de capturas sin saltos visibles de los remotos.

### P1.8 (A8) Reconexión
- El servidor da `token` en `bienvenida`. Si se cierra el socket, el jugador queda "desconectado" 45 s (no se borra, invulnerable, se ve semitransparente).
- Cliente: reintenta a los 1, 2, 4, 8 y 15 s con `{t:'hola', accion:'volver', sala, token}`; al volver, recupera posición, vida, puntos y equipo.
- En Cloudflare: la acción `volver` va al Durable Object de la sala (igual que `unir`).
- Capacitor: al pasar la app a segundo plano (`App.addListener('appStateChange')`) enviar `{t:'pausa'}`; al volver, reconectar si hace falta.
- **Aceptación:** prueba: cerrar el socket de B a mitad de partida y reconectar en 3 s → B conserva puntos y equipo; los demás nunca ven "salió".

### P1.9 (A11) Mundo compartido
- **Tráfico y peatones**: generados con semilla de la sala (`bienvenida.semilla`) para que todos vean lo mismo al empezar; en línea, **daño a civiles desactivado** (no se puede sincronizar barato) y tráfico solo decorativo.
- **Destrucción de edificios/objetos**: evento de servidor `{t:'rompe', idChunk, idPieza, semilla}`; todos generan los mismos fragmentos.
- **Criaturas creadas** por un jugador: pasan a ser **NPC del servidor** (tipo `creado`, con vida/velocidad/daño de su ficha, limitados) en vez de copias con IA local.
- **Vehículos creados**: el servidor registra `vid` y quién lo conduce; uno a la vez.
- **Aceptación:** dos clientes muestran el mismo número de vehículos/criaturas compartidos en la misma posición (± 0,5 m) tras 30 s.

### P1.10 (A14) Carreras de verdad
- Puntos de control sobre las calles (del mapa P1.5), dibujados como **arcos/anillos**, flecha al siguiente, cuenta atrás 3-2-1 con todos parados, vehículo dado al empezar, posiciones en vivo, vuelta y tiempo.
- **Aceptación:** prueba de servidor con dos "jugadores" que recorren los puntos: orden de llegada correcto y fin de carrera; captura del HUD de carrera.

### P1.11 (A16) Chat seguro (requisito de Google Play)
- Chat libre (máx. 80 caracteres) con **filtro de palabras** (`servidor/filtro.json`, español), **silenciar**, **bloquear** y **reportar** jugador (el reporte se guarda en el Durable Object con SQLite: sala, quién, a quién, texto, hora).
- **Aceptación:** prueba: insulto de la lista → llega censurado; jugador bloqueado no se ve en el chat del que bloquea.

### P1.12 (A17) Anfitrión en el teléfono (modo "con amigos")
- Por defecto, **usar el servidor de Cloudflare** (ya lo hace si la web se abre desde él; en el APK, poner la URL en `www/servidor.json`: `{"url":"https://artifice.emmanuelhcastillo.workers.dev"}`).
- Dejar P2P solo como alternativa sin internet, con aviso claro: "si sales de la app, la partida se congela".
- **Aceptación:** en el APK, CREAR SALA sin escribir nada conecta a Cloudflare (verificable en `/estado` o en el registro del Worker).

### P1.13 Salas y menú en línea con calidad comercial
- Enlace de invitación `https://…workers.dev/?sala=ABCD` que abre el juego y entra solo; botón "Compartir" (Web Share API / Capacitor Share).
- Lista de salas públicas (endpoint `/salas` + Durable Object "directorio" que las salas actualizan al cambiar de jugadores).
- Antes de la partida: sala de espera con jugadores, listo/no listo, el anfitrión elige modo, cuenta atrás.
- Fin de ronda: tabla con puntos, bajas, precisión, MVP; "siguiente ronda" y votación de modo.
- **Aceptación:** capturas de cada pantalla en `docs/capturas/online/`; prueba de que el enlace con `?sala=` entra en la sala.

### P1.14 Red eficiente (límites del plan gratis)
- Entradas del cliente a **15 por segundo** empaquetadas; instantáneas solo con lo que cambió (delta) y solo de jugadores/NPC a < 300 m y del mismo mundo.
- **Aceptación:** con 8 jugadores simulados, bytes enviados por jugador y segundo < 6 KB; mensajes entrantes por jugador ≤ 15/s (medido en la prueba).

### P1.15 Operación del servidor
- `/estado` devuelve versión de protocolo y commit (`env` o constante generada en el build).
- Activar observabilidad en `wrangler.jsonc` (`"observability": {"enabled": true}`) y registrar errores del Durable Object.
- Documentar en `docs/servidor-gratis.md` cómo ver uso y límites en el panel.

---

## P2 · Jugabilidad, lógica y mecánicas

| ID | Tarea | Detalle | Aceptación |
|---|---|---|---|
| P2.1 (B3) | **Sensación de cada arma** | Para cada uno de los 9 `proj` y para cada familia (pistola, subfusil, rifle, escopeta, francotirador, pesada, energía, cuerpo a cuerpo, arrojadiza): retroceso de cámara, dispersión (crece al disparar seguido, baja agachado/apuntando), destello de boca con luz, trazadora propia (color/grosor/velocidad), sonido propio, casquillos, impacto por superficie (chispas en metal, polvo en concreto, sangre estilizada en criaturas) y marca en la pared (decal que se borra a los 20 s). Tabla de efectos en `fuente/efectos_armas.js`. | Galería en vídeo/capturas de las 61 armas disparando contra una pared y un muñeco (`tools/qa/galeria-disparos.js`); ninguna pareja de familias con el mismo efecto. |
| P2.2 | **Apuntar en el teléfono** | Botón APUNTAR (zoom 1,5×–4× según arma, menor dispersión), ayuda de apuntado suave en táctil (imán 6° hacia el objetivo más cercano, desactivable), opción de disparo automático al mirar a un enemigo. | Prueba: con ayuda activada, el porcentaje de acierto contra un objetivo móvil sube (medido con un bot de prueba). |
| P2.3 (B9) | **HUD del teléfono** | Ranuras de arma compactas (3 visibles + flechas, o rueda), nada tapa SALTO/FUEGO; botones agrupados (CREAR, FUSIÓN, MAPA en un menú "+"); respetar márgenes de muesca (`env(safe-area-inset-*)`); tamaño mínimo 48 dp; distribución editable y guardada. | `movil.js`: ningún botón se superpone a otro (comprobación de rectángulos); captura limpia. |
| P2.4 | **IA de enemigos** | Estados patrulla/alerta/persecución/ataque/huida; visión con línea de vista (no ven a través de paredes); avisan antes de atacar (animación/sonido); no se atascan (rodeo); distintos por familia (rápidos, tanques, a distancia). Misma lógica en servidor (P1.5) y en un jugador. | Prueba en un jugador: enemigo detrás de un muro no dispara; 20 enemigos no quedan atascados > 5 s. |
| P2.5 (B6) | **Vehículos** | Manejo (aceleración, frenado, derrape suave), cámara en 3.ª persona y cabina opcional, entrar/salir con animación, daño y humo, choques con edificios sin atravesarlos, ruedas sobre el suelo. | `plato-veh.js` sin ruedas flotando en los 49 vehículos; prueba de choque a 40 m/s sin atravesar. |
| P2.6 | **Misiones claras** | Marcador en pantalla y en minimapa, flecha de dirección, distancia, recompensa y fallo explicados, diario de misiones. | Capturas de una misión de principio a fin. |
| P2.7 (B10) | **Bucle de progreso** | Dinero que sirve: tiendas venden armas/vehículos/ropa; misiones y bajas pagan; energía para crear/fusionar; desbloqueos por nivel; guardado versionado (`fuente/guardado.js`). | Recorrido automático: misión → dinero → compra → nuevo objeto en inventario. |
| P2.8 (B4) | **Fusión que mezcla formas** | La fusión de armas combina **partes** (cañón de una, cuerpo de otra, accesorio de la tercera) con reglas por familia, y efectos de ambas sin duplicar. Igual para criaturas (cabeza/cuerpo/alas/cola) y vehículos (chasis/ruedas/alas). | Galería de 20 fusiones al azar: ninguna es "una encima de otra"; cada fusión tiene partes visibles de las dos. |
| P2.9 (B5) | Pistola constructora | Corregir el error `reading 'length'` al dibujarla. | `galeria.js` sin fallos. |
| P2.10 (B7) | **Voz en el APK** | Plugin nativo de reconocimiento de voz de Android (sin claves de API), p. ej. `@capacitor-community/speech-recognition` (MIT); en la web usar `webkitSpeechRecognition`. | En el APK, CREAR por voz crea un objeto (prueba en teléfono real, anotada en `progreso.md`). |
| P2.11 | **Tutorial de 2 minutos** | Mover, mirar, disparar, crear algo, fusionar, montar un vehículo; saltable. | Captura de cada paso. |
| P2.12 | **Sonido** | Sonido 3D para disparos de otros jugadores (volumen y paneo por distancia/dirección), pasos por superficie, música por zona/mundo con transición. | Prueba: el volumen de un disparo remoto a 50 m es menor que a 5 m. |
| P2.13 | **Ajustes** | Calidad (Bajo/Medio/Alto/Auto), resolución interna, FPS 30/60, sensibilidad, invertir eje, vibración, ayudas de apuntado, volumen por canal. | Cada ajuste se guarda y se aplica sin reiniciar. |

---

## P3 · Visuales de nivel comercial

Estilo pedido por el dueño: **mundo y texturas realistas + personajes estilizados bien animados**. No "voxel", no cajas.

| ID | Tarea | Detalle | Aceptación |
|---|---|---|---|
| P3.1 (C) | **Nitidez** | Resolución interna mínima 0,75× de los píxeles del teléfono en Medio/Alto (hoy se ve borroso); FXAA; afilado suave; resolución dinámica que baja solo si caen los FPS. | Capturas `movil.js` comparadas antes/después (bordes nítidos). |
| P3.2 (C) | **Texturas** | Corregir el césped con dibujo de "letras/laberinto" (`docs/auditoria-2/movil/03-jugando.jpg`). Mipmaps y filtrado anisotrópico (`EXT_texture_filter_anisotropic`) en todas; corregir la escala del triplanar (hoy pixelado/"puntitos"); texturas comprimidas para Android (KTX2/Basis → ASTC/ETC2) para bajar memoria. | Captura de suelo a 2 m y a 40 m sin pixelado ni moiré; memoria de texturas medida antes/después. |
| P3.3 (C) | **Luz** | Sol + cielo físico, sombras visibles en todo lo que está cerca (cascadas: 2), oclusión ambiental horneada en Blender para edificios/props, mapeo de tonos ACES, corrección de color por mundo, niebla con el color del cielo, ciclo día-noche con farolas encendidas. | Capturas mañana/mediodía/atardecer/noche. |
| P3.4 (C) | **Ciudad** | Sustituir edificios-caja por **kit modular** CC0 (Kenney City Kit Commercial/Suburban/Roads, Quaternius Modular Buildings): fachadas con ventanas en relieve, portales, tejados, aire acondicionado, letreros inventados, aceras con bordillo, mobiliario (bancos, papeleras, hidrantes, paradas), coches aparcados, calcomanías (grietas, charcos). Variación por barrio. Instancing obligatorio. | Captura de 4 calles distintas sin repetición evidente; triángulos dentro del presupuesto. |
| P3.5 (C) | **Vegetación** | Árboles y arbustos CC0 realistas-estilizados (Quaternius Ultimate Nature/Stylized Nature, Kenney Nature Kit) con 2 niveles de detalle e impostores lejanos; césped por instancias cerca. Quitar los árboles en espiral. | Captura de parque; árboles = < 10 % de triángulos. |
| P3.6 (U2) | **Personas** | Base CC0 riggeada (Quaternius Ultimate Modular Men/Women + Universal Animation Library) con skinning en GPU (`uSkin==2` ya existe): ≥ 6 cuerpos, tonos de piel, peinados, uniformes por oficio reconocibles (policía, bombero, médico, chef…), animaciones idle/caminar/correr/disparar/morir/sentarse/hablar. **Nada en pose T.** | `gente.js`: 24 personas distintas en una captura; ninguna en T. |
| P3.7 (U3) | **Criaturas** | Agrupar las 842 en ~40 familias con modelo base CC0 animado (Quaternius Ultimate Monsters/Animals/Dinosaurs, Kenney) + variación de color, tamaño y accesorios (cuernos, alas, armadura); las procedurales con mejor sombreado. | `desfile.js`: silueta reconocible por familia; 0 "blobs" sin partes. |
| P3.8 (C) | **Armas en primera persona** | Modelos detallados CC0 (Quaternius Ultimate Guns, Kenney Blaster Kit) para las armas modernas genéricas; materiales PBR (metal/polímero); **manos y antebrazos** (con color de piel/guantes); balanceo al caminar, animación de recarga y de apuntar; posición que no queda tapada por el HUD. Las 54 armas únicas conservan su diseño propio (`fuente/armeria.js`) pero con materiales y detalle nuevos. | Captura de las 61 armas en la mano (`galeria.js` en modo mano). |
| P3.9 (B3) | **Efectos** | Partículas en GPU (instancing), luces breves por disparo/explosión, distorsión de calor, humo con iluminación; explosiones con onda, escombros y marca. | Vídeo/capturas por tipo de efecto. |
| P3.10 | **Planetas** | Cada mundo con terreno propio (sombreador + texturas), props propios (rocas, cristales, plantas alienígenas, ruinas), cielo, niebla y luz distintos, y algo de vida. | `planetas.js`: 6 capturas que no parecen recoloreos. |
| P3.11 | **Interfaz** | HUD y menús con iconos SVG coherentes, tipografía y paleta únicas, animaciones cortas, fondo de menú 3D, pantalla de carga con progreso real. | Capturas de todas las pantallas en `docs/capturas/ui/`. |
| P3.12 | **Tubería Blender** | Usar `tools/blender/` para: hornear AO, generar LOD (diezmado 50 % y 20 %), atlas de texturas, exportar glTF → `tools/biblioteca/convertir.js` → M3D. Renders promocionales para la tienda. | Script `tools/blender/fabricar.sh` documentado y ejecutado en CI o local. |

---

## P4 · Optimización (Android 3 GB como mínimo)

| ID | Tarea | Detalle | Aceptación |
|---|---|---|---|
| P4.1 (I3) | **Arranque rápido** | Sacar texturas y modelos en base64 de `index.html` a archivos en `www/assets/` con carga perezosa por zona; el HTML debe quedar < 1,5 MB; service worker que los guarda; barra de progreso real. | `index.html` < 1,5 MB; menú en < 4 s en escritorio por software (medido con `bench.js`). |
| P4.2 | **Instancing y lotes** | Árboles, farolas, bancos, ventanas, coches aparcados → instancing; geometría estática por chunk fusionada; LOD por distancia; ocultación por manzanas (rejilla). | ≤ 150 llamadas de dibujo y ≤ 250 mil triángulos en la escena de ciudad (calidad Alta). |
| P4.3 (I4) | **Horneado** | Precalcular en el build las mallas de los 38 objetos pesados (caché binaria) y hornear el resto en un Web Worker. | Ningún objeto del catálogo > 100 ms en el hilo principal (medido). |
| P4.4 | **Memoria** | Texturas comprimidas, liberar mallas de chunks lejanos, límites por calidad. | Montón JS < 150 MB; memoria total del APK < 450 MB (en teléfono real). |
| P4.5 | **Calidad automática** | Detectar GPU (`WEBGL_debug_renderer_info`) y elegir preset; resolución dinámica para mantener 30 (o 60) FPS. | Registro del preset elegido en 3 teléfonos. |
| P4.6 | **Medición real** | El APK guarda FPS medio/mín., ms por frame, memoria y preset en un archivo que el dueño puede compartir (botón "Exportar rendimiento"). | CSV de 3 teléfonos (gama baja/media/alta) en `docs/rendimiento/`. **Esto lo hace el dueño con su teléfono.** |

---

## P5 · Listo para publicar

| ID | Tarea | Detalle |
|---|---|---|
| P5.1 | APK/AAB firmado | GitHub Actions (`.github/workflows/android.yml`) produce AAB firmado (secretos `KEYSTORE_*` en GitHub, **nunca** en el repo), `targetSdk` 36, iconos y splash. Revisar por qué falló la compilación del 29-nov (posible límite de la cuenta: https://github.com/settings/billing). |
| P5.2 | Google Play | Política de privacidad (página en el propio Worker: `/privacidad`), formulario de seguridad de datos, clasificación de contenido, **prueba cerrada de 12 testers durante 14 días** (requisito para cuentas personales nuevas). |
| P5.3 | iPhone | La web es PWA instalable (Safari → Compartir → Añadir a inicio). App Store necesita Mac y cuenta de Apple (99 USD/año): fuera de alcance hasta que el dueño lo decida. |
| P5.4 | Tienda | 8 capturas en horizontal, vídeo de 30 s, icono 512, gráfico de 1024×500 (renders de Blender + capturas reales). |
| P5.5 | Créditos y licencias | `CREDITOS.md` completo; pantalla de créditos en el juego. |
| P5.6 | Monetización (opcional, más adelante) | Solo cosméticos; nada que dé ventaja en línea. Decisión del dueño. |

---

## 7. Presupuestos (no se pueden superar)

| Recurso | Límite |
|---|---|
| Triángulos por frame (ciudad, Alta) | ≤ 250 mil |
| Llamadas de dibujo | ≤ 150 |
| Montón JS | ≤ 150 MB |
| `index.html` | ≤ 1,5 MB (tras P4.1) |
| APK | ≤ 150 MB |
| Red por jugador | ≤ 15 mensajes/s de subida, ≤ 6 KB/s de bajada |
| FPS en teléfono de gama media | 30 estables (medidos por el dueño) |

## 8. Mapa del código (para orientarse rápido)

| Qué | Dónde |
|---|---|
| Motor WebGL2, sombreadores | `fuente/engine.js`, `fuente/shadow.js`, `fuente/optimiza.js` |
| Ciudad por chunks (determinista) | `fuente/game2.js` (`genChunk`), `fuente/ciudad.js`, `fuente/transito.js` |
| Disparo e impactos en un jugador | `fuente/game2.js` (`raySphere`, línea ~261), `shoot`, `buildShot` |
| Catálogo de objetos (`BASES`), creación por texto | `fuente/lex*.js`, `fuente/game1.js`… |
| Fusión | `fuente/fusion.js` |
| Armas con diseño propio | `fuente/armeria.js` |
| Modelos 3D reales (M3D) | `fuente/gltf3d.js`, `www/modelos3d/`, `tools/biblioteca/convertir.js` |
| Cliente en línea | `fuente/online.js`, `fuente/p2p.js`, `fuente/lobby_navegador.js` |
| Servidor (simulación, salas) | `servidor/sim.js`, `servidor/lobby.js`, `servidor/server.js` (Node) |
| Servidor en Cloudflare | `servidor-cf/worker.js`, `wrangler.jsonc` (raíz) |
| Pruebas | `servidor/test/prueba.js`, `servidor/test/remoto.js`, `tools/qa/*.js` |
| Guardado | `fuente/guardado.js` |
| Android | `.github/workflows/android.yml`, `capacitor.config.*`, `fuente/android.js` |

## 9. Cómo informar al dueño
Al terminar cada sección (P0, P1…): un informe de 10 líneas en `docs/` con qué se hizo, evidencia (capturas/salidas), qué falta y qué tiene que probar él en su teléfono. Sin tecnicismos innecesarios, en español.
