# Modo EN LÍNEA

## Con amigos (sin servidor) — la opción por defecto
Un teléfono hace de **anfitrión**: corre dentro del juego la misma simulación autoritativa del servidor (`servidor/lobby.js` + `sim.js`, empaquetada en `fuente/lobby_navegador.js`), y los demás se conectan directo a él con WebRTC (PeerJS). No hay que alquilar ni encender nada.
1. **Anfitrión:** menú → **EN LÍNEA** → *Con amigos (sin servidor)* → **CREAR SALA**. Aparece un código de 4 letras (arriba, "SALA XXXX").
2. **Amigos:** menú → **EN LÍNEA** → *Con amigos* → escriben el código → **UNIRSE**.
3. El anfitrión **debe mantener el juego abierto y en primer plano**; si se va, la sala termina.

Límites reales: el anfitrión juega con ventaja de latencia y podría hacer trampa (es para jugar con amigos, no para competir con desconocidos); el servicio de encuentro público de PeerJS es gratuito y sin garantías; en algunas redes (CGNAT estricto, wifi de empresa) la conexión directa no es posible y habrá que usar un servidor propio. «Partida rápida» y las salas públicas requieren servidor.
La prueba automática (`node tools/qa/p2p.js`) usa un servicio de encuentro local; **no se pudo probar contra el servicio público de PeerJS ni con teléfonos reales desde el entorno de desarrollo.**

## Con un servidor propio (PC, Termux o internet)
Elige *Con un servidor propio* y escribe su dirección. Lo de abajo explica cómo crearlo.

---

# (Servidor propio) cómo crear un servidor

En el juego: **menú principal → EN LÍNEA** → nombre, personaje, color, modo y servidor → **CREAR SALA** (te da un código de 4 letras), **UNIRSE** (escribes el código) o **PARTIDA RÁPIDA** (te une a una sala pública del mismo modo).

Modos: Cooperativo (mundo abierto contra patrullas), Combate a muerte (20 bajas), Por equipos (Rojo/Azul, 30 bajas), Supervivencia por oleadas, Carreras (8 puntos de control, 2 vueltas) y Construcción compartida. Botones en partida: **JUGADORES** (lista con puntos y vida), **CHAT** (12 frases rápidas) y **SALIR**.

## Arquitectura elegida y por qué

**Servidor autoritativo de salas (relay + sala) en Node con WebSocket, 20 ticks/s.** No P2P con un teléfono como anfitrión, por estas razones:
- **Anti-trampas:** el servidor decide daño, vida, puntos, cadencia de disparo (con compensación de latencia de hasta 250 ms), y rechaza teletransportes y velocidades imposibles. Con P2P el anfitrión podría hacer trampa y nadie lo sabría.
- **Redes reales:** casi todos los teléfonos con datos móviles están detrás de CGNAT; WebRTC necesitaría servidores TURN (que cuestan dinero igual) y el anfitrión que se va rompe la partida.
- **Android duerme apps en segundo plano** y limita la batería: un teléfono-anfitrión es frágil.

Se eligió `ws` en lugar de Colyseus: una sola dependencia, funciona en Termux sin compilar nada, y el protocolo es pequeño (instantánea de 94 bytes con 2 jugadores).

**Cliente:** predice su propio movimiento (se siente inmediato), lo envía 20 veces/s; si el servidor lo corrige, se recoloca (reconciliación). A los demás los dibuja con 100 ms de retraso e interpolación. La **creación por texto sigue siendo local y sin API**: el objeto se arma en tu teléfono y se envía ya construido; los demás lo reciben (vehículo en la calle, criatura aliada o arma en el inventario).

**Lo que el servidor NO sabe:** la forma de la ciudad. Por eso los enemigos del servidor caminan en línea recta (pueden atravesar edificios) y la validación de movimiento es por velocidad, no por paredes.

## Opción 1 · Servidor en tu Wi-Fi (gratis)

**En una PC** (Windows/Mac/Linux): instala Node.js 18 o más nuevo. En la carpeta del repositorio:
```
cd servidor
npm install
npm start
```
Aparece `En tu Wi-Fi: escribe en el juego 192.168.1.20:2567` y un código QR. Todos en la misma Wi-Fi escriben esa IP en **Servidor**. Si no conecta: permite Node en el cortafuegos de Windows.

**En un teléfono Android con Termux** (instala Termux desde F-Droid):
```
pkg install git nodejs-lts
git clone <tu repositorio>   (o copia la carpeta)
bash artifice/servidor/termux.sh
```
Muestra la IP y un QR en la terminal. Deja Termux abierto (el script activa `termux-wake-lock`). Funciona también si ese teléfono comparte su **punto de acceso** y los demás se conectan a él.

**Lo que un teléfono puede y no puede alojar (honesto):** una sala de 8 jugadores a 20 ticks/s usa muy poca CPU (el servidor de pruebas maneja 6 salas a la vez sin carga notable en una PC), así que un teléfono de gama media puede alojar 1–2 salas en su Wi-Fi. **No** puede alojar para gente por internet con datos móviles (CGNAT, sin IP pública) y Android puede cerrarlo si cambias de app sin el wake-lock. Para internet, usa la opción 2.

También puedes abrir `http://IP:2567` en el navegador de otro aparato de la Wi-Fi: el servidor sirve el juego si encuentra la carpeta `www`.

## Opción 2 · Servidor en internet

En el juego escribe la dirección sin `http` (por ejemplo `artifice-salas.fly.dev`); el juego usa `wss://` cifrado automáticamente.

| Servicio | Cómo | Costo (según mi información a 2025; **compruébalo**, cambian seguido) |
|---|---|---|
| **Fly.io** | Instala `flyctl`, en la raíz: `fly launch --copy-config --config servidor/fly.toml` y `fly deploy --config servidor/fly.toml` | Sin plan gratis para cuentas nuevas; una máquina `shared-cpu-1x` de 256 MB ronda **2 USD/mes** encendida todo el tiempo, menos si se apaga sola sin jugadores (ya configurado). |
| **Render** | Conecta el repositorio en render.com → *New Blueprint* → usa `render.yaml` | Plan **gratis**: se duerme tras 15 min sin uso y tarda ~1 min en despertar (la primera conexión puede fallar; reintenta). Plan de pago desde ~7 USD/mes. |
| **Railway** | *New project → Deploy from GitHub*; usa `servidor/railway.json` | Plan Hobby ~**5 USD/mes** con 5 USD de consumo incluidos (suficiente para unas salas). |

Tráfico estimado: 8 jugadores ≈ 60 KB/s de salida por sala (≈ 0,5 Mbit/s). 100 horas de juego al mes ≈ 20 GB.

**Estado de verificación:** el servidor y el cliente se probaron en local (`servidor/test/prueba.js`: 23 pruebas; `tools/qa/online.js`: dos navegadores reales en la misma sala). El `Dockerfile` y las configuraciones de Fly/Render/Railway **no se pudieron probar** en este entorno (sin Docker ni acceso a esos servicios).
