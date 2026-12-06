# AUDITORÍA 2 · ARTÍFICE (1–6 dic 2026, rama `html-artifice`)

> **Actualizada el 6-dic** con los 5 commits nuevos del dueño (`ca736ce`…`72672ff`: salas públicas, avatares, misiones cooperativas, ciudad pulida). Se repitieron todas las pruebas sobre esa versión.

Complementa `AUDITORIA.md` (29-nov). Aquí está lo nuevo y lo que más pesa para lograr un juego multijugador comercial.
El plan de trabajo con tareas concretas está en **`PLAN_MAESTRO.md`** (raíz del repositorio).

## Cómo se midió
- **Servidor en internet (Cloudflare):** `servidor/test/remoto.js https://artifice.emmanuelhcastillo.workers.dev` → **11/11 OK**: sala creada por código, otro jugador se une, chat, 20,0 instantáneas/s, ping 60 ms desde el contenedor, partida rápida.
- **Partida real con dos jugadores en Chromium** contra el servidor local: `node tools/qa/auditoria-online.js` → `docs/auditoria-2/online.json`.
- **Recorrido como teléfono** (915×412, táctil): `node tools/qa/movil.js docs/auditoria-2/movil` → capturas `movil/01..04.jpg`.
- Rendimiento: medidas del 29-nov (`AUDITORIA.md` §4). No hubo cambios de motor desde entonces.
- Todo con render por software: **sirve para errores, lógica, triángulos e imágenes; NO para FPS reales de un teléfono.**

---

## A. Multijugador (lo más grave)

> **Corregido el 6-dic (2.ª tanda), probado con `node tools/qa/online-e2e.js` → 15/15 y `servidor/test/prueba.js` → 23/23:**
> A1 (el servidor usa las estadísticas reales del arma, con tope de daño por segundo), A2 (cohetes, minas y agujeros negros explotan con daño de área: evento `boom`), A3 (cadencia por arma real), A6 (aviso de impacto también contra enemigos y a la cabeza), A7 (mundos separados y portales sin expulsión), A8 (reconexión 20–25 s con token, también en Cloudflare), A9 (ya no hay cadenas de tirones: las posiciones viejas se ignoran tras una corrección), A10 (interpolación con el reloj del servidor), A13 (enemigos respetan la altura), A14 (temporizador de carrera), A15 (límite de creaciones y `objQuita`), A5 (se dibuja el vehículo real si existe en el catálogo), disparo a la cabeza ×1,8.
> **Fallo grave nuevo encontrado y corregido:** la app usaba por defecto el servidor de Render (se duerme y tarda ~1 min en despertar); ahora usa Cloudflare. También el modo «con amigos» llevaba una copia vieja de la simulación (`lobby_navegador.js`), ya regenerada.
> **Sigue pendiente:** A4 (el servidor no conoce los edificios; el cliente sí recorta el alcance contra paredes), A11 (mundo local no compartido), A12 parcial, A16 (moderación del chat), A17 (anfitrión P2P en segundo plano).

| # | Fallo | Evidencia | Archivo |
|---|---|---|---|
| A1 | **35 de 61 armas no existen para el servidor** (6-dic: el cliente ahora envía el id completo, y las que tienen id compuesto también dejaron de coincidir). Bazuca, lanzallamas, minigun, arco, ballesta, granada, mortero, railgun, tesla, agujero negro, minas, etc. se tratan como "arma creada" genérica (20 de daño, 4 tiros/s, disparo instantáneo). | `online.json` → `armas`: 26 reconocidas de 61 (antes 29) | `servidor/sim.js` (`ARMAS`), `fuente/online.js` (envío `tiro`: `it.id.split('_')[0]`) |
| A2 | **Cohetes, granadas, minas, llamas y agujeros negros no hacen daño de área en línea.** El servidor solo calcula un rayo instantáneo. | Código: `Sala.disparo` no tiene proyectiles ni explosiones | `servidor/sim.js` |
| A3 | **Disparos de cadencia alta se pierden.** El antitrampas descarta tiros más rápidos que la tabla del servidor (p. ej. minigun → tratada como 4/s). | Código + tabla de A1 | `Sala.disparo` (`ultDisparo`) |
| A4 | **El servidor no conoce la ciudad:** las balas atraviesan edificios, los enemigos caminan a través de paredes, los jugadores reaparecen dentro de edificios. | `sim.js` no recibe ningún mapa | `servidor/sim.js` |
| A5 | **Vehículos de otros jugadores: corregido a medias.** Ahora se dibuja un vehículo, pero siempre un auto o helicóptero genérico, no el vehículo real (ni los creados por texto). | `online.json` → `netVeh:1, dibujaVehiculo:true`; código `netDibujarVehiculo` (`id = netVeh===2 ? 'helicoptero' : 'auto'`) | `fuente/online.js` |
| A6 | **El que dispara no recibe confirmación de impacto** (sin marcador, sin sonido de acierto, sin número de daño). Solo la víctima recibe `golpe`. | Código `netEv` | `servidor/sim.js` + `fuente/online.js` |
| A7 | **Los mundos/planetas no se sincronizan.** Si un jugador viaja a Marte, los demás lo siguen viendo en la Tierra en las mismas coordenadas y pueden dispararle. Los portales/teletransportes cuentan como "movimiento imposible" y pueden **expulsar a un jugador honesto** (40 avisos). | Código: el mensaje `in` no lleva mundo | `fuente/online.js` (`netEnviar`), `Sala.entrada` |
| A8 | **No hay reconexión.** En un teléfono que cambia de Wi-Fi a datos se pierde la partida, los puntos y la sala. | Código: `ws.onclose` → `netSalir` | `fuente/online.js`, `servidor/lobby.js` |
| A9 | **Correcciones bruscas (tirones):** cuando el servidor corrige, el cliente salta de golpe a la posición (`P.x=m.x`) y pierde la velocidad. No hay reconciliación. | Código `netMsg` `corr` | `fuente/online.js` |
| A10 | **Interpolación con la hora de llegada**, no con el tick del servidor: con 4G irregular, los demás jugadores tiemblan. | Código `netSnap` (`now=performance.now()`) | `fuente/online.js` |
| A11 | **El mundo local no es compartido:** peatones, tráfico, destrucción de edificios, criaturas y vehículos creados por otros corren por separado en cada teléfono (cada uno ve cosas distintas). | Código `netObj` (crea copias locales con IA local) | `fuente/online.js` |
| A12 | **Jugadores remotos sin identidad visual:** se ignora su color, no hay color de equipo, no llevan arma visible, al morir se esconden bajo el suelo (`y=-4`). | Código `netEnt`/`updEnt` | `fuente/online.js` |
| A13 | **Enemigos en línea ignoran la altura:** un zombi debajo de un tejado hiere al jugador que está arriba. | `pasoNpc` usa solo distancia horizontal | `servidor/sim.js` |
| A14 | **Carreras: un temporizador viejo termina la ronda siguiente** (`setTimeout` de 20 s que no se cancela al reiniciar). El circuito es un círculo fijo que cruza edificios. | Código `pasoCarrera` | `servidor/sim.js` |
| A15 | **Objetos creados: sin límite de frecuencia** (hasta 60 KB × 60 mensajes/s) y la bienvenida puede llegar a ~12 MB (200 objetos). Riesgo de caída. `objQuita` no se aplica en el cliente. | Código `Sala.crear`, `netEv` | ambos |
| A16 | **Chat sin moderación** (no hay reportar/bloquear ni filtro). Google Play lo exige para contenido de usuarios. | Código | `Sala.chat` |
| A17 | **Modo "con amigos" (P2P):** si el anfitrión minimiza la app, Android congela su JavaScript y **la sala entera se congela.** | Comportamiento conocido de WebView | `fuente/p2p.js` |
| A18 | ~~Disparo sin daño~~ **Resuelto el 6-dic: el daño en línea sí funciona.** Con prueba limpia (apuntar, esperar un frame, disparar): **4 de 4 impactos** (1.ª persona y 3.ª persona, 6–19 m). El fallo anterior venía de mi prueba (disparaba en el mismo frame en que movía la cámara). Texto original: (el servidor recibió el tiro). Probable causa: mis teletransportes previos en la prueba dejaron a Beto en otra posición en el servidor. **No concluyente**; el 29-nov el daño sí funcionó. Queda como caso a cubrir con prueba automática limpia. | `online.json` → `disparo` | — |

**Lo que sí funciona en línea:** servidor en internet estable (Cloudflare, gratis), salas por código, partida rápida, chat rápido, 20 instantáneas/s, objetos creados compartidos, 6 modos, antitrampas básico.

## B. Jugabilidad, lógica y mecánicas

| # | Fallo | Evidencia |
|---|---|---|
| B1 | **Hitbox generosa en un jugador:** esfera de 0,81 m de radio para un cuerpo de 0,38 m; no hay daño a la cabeza. | `fuente/game2.js:261` (`raySphere(... Math.max(e.r*.9,e.h*.45))`) |
| B2 | **Un jugador y en línea usan reglas de impacto distintas** (esfera en local, cilindro en servidor). Lo que el jugador ve no coincide con lo que cuenta. | `game2.js` vs `sim.js` |
| B3 | **Efectos de disparo casi iguales entre armas** (25 tipos de efecto, mismas chispas y trazadoras). | `AUDITORIA.md` I8 |
| B4 | **Fusión de armas mezcla color/efectos pero no formas.** | `AUDITORIA.md` I7 |
| B5 | **Pistola constructora falla al dibujarse** en la galería (`reading 'length'`). | `AUDITORIA.md` I6 |
| B6 | **Ruedas flotando** en algunos vehículos (por confirmar conduciendo). | `AUDITORIA.md` I5 |
| B7 | **La voz no funciona dentro del APK** (WebView sin reconocimiento). | `AUDITORIA.md` I9 |
| B8 | **Menú del teléfono: bajo el título aparece "Sensibilidad de cámara"** suelto (el control quedó oculto por el CSS compacto y su texto no). | `movil/01-menu.jpg`; `fuente/template.html:90` (`.sensw`) |
| B9 | **HUD de juego en teléfono saturado:** 6 ranuras grandes ocupan el tercio inferior y tapan el botón SALTO y el arma; 6 botones redondos a la derecha. | `movil/03-jugando.jpg` |
| B10 | **Dinero y progreso sin bucle claro** ($0 visible, sin qué comprar ni objetivo en pantalla). | `movil/03-jugando.jpg` |
| B11 | **No se puede medir "sensación" automáticamente.** Hace falta que el dueño juegue y anote. | — |

## C. Visuales

Lo que se ve en `movil/03-jugando.jpg` y `04-tras-mover-y-disparar.jpg` (teléfono horizontal):
- **Imagen 3D borrosa** frente a un HUD nítido: el juego dibuja a baja resolución interna y estira, sin antialiasing.
- **Texturas pixeladas y con "puntitos"** en césped, ladrillo y asfalto: falta filtrado (mipmaps/anisotrópico) o la escala de la textura es incorrecta.
- **Edificios = cajas con la misma textura de ventanas repetida**; sin relieve, sin tejados, sin letreros, sin vida en la calle.
- **Árboles en espiral/blob de estilo infantil** que chocan con la dirección "realista" pedida.
- **Luz plana**, sin sombras visibles en árboles ni edificios en esas capturas, sin oclusión ambiental.
- **Arma en primera persona gris, pequeña, sin manos**, tapada por las ranuras.
- **Calles vacías:** no se ve gente ni tráfico en el recorrido.
- **Césped con un dibujo de "letras/laberinto"** amarillo verdoso (franja izquierda de `03-jugando.jpg`, 6-dic): textura equivocada o coordenadas rotas. Se ve en todas las partidas.
- Gente y criaturas: ver `AUDITORIA.md` U2/U3 (cuerpos casi iguales, criaturas de primitivas).

## D. Optimización (medido el 29-nov, sigue igual)
- Ciudad en calidad alta: **226 mil triángulos, 99 llamadas de dibujo** (dentro del presupuesto).
- **Arranque: el HTML pesa 8,9 MB** con texturas y modelos en base64; ~9 s solo en analizar en escritorio → en teléfono 25–45 s estimado. **Es el peor problema de rendimiento que se nota.**
- 38 objetos tardan >400 ms en hornear su malla (tirón al crear).
- **FPS reales en un teléfono: sin medir.**
- Red: cada jugador envía 20 mensajes/s; en Cloudflare gratis eso da ~28 horas de jugador al día (ver `docs/servidor-gratis.md`).

## E. Lo que NO pude comprobar
FPS, calor y batería en teléfonos reales; sensación de control; partida entre dos teléfonos reales por internet; el APK actual (la compilación de GitHub Actions falló el 29-nov, posible límite de la cuenta).
