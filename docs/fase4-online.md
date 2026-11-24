# Fase 4 · Modo online — informe

## Qué hay
- `servidor/server.js` + `servidor/sim.js`: salas por código de 4 letras, emparejamiento rápido por modo, 20 ticks/s, 6 modos, chat rápido, objetos creados sincronizados, bloques compartidos, IPs locales y QR (`/qr.svg`), estado en `/estado`.
- Anti-trampas: validación de velocidad/teletransporte con corrección y expulsión tras 40 avisos, cadencia por arma, daño calculado en el servidor con compensación de latencia (≤ 250 ms), límite de 60 mensajes/s, 12 bloques/s, construir solo cerca de ti, nombres y chat saneados, mensajes de 64 KB máx.
- `fuente/online.js`: panel EN LÍNEA (nombre, personaje, color, modo, servidor), predicción + reconciliación, interpolación de 100 ms, HUD de sala, lista de jugadores, chat rápido, pantalla de fin de ronda, puntos de control visibles en carreras.
- Despliegue: `servidor/Dockerfile`, `servidor/fly.toml`, `render.yaml`, `servidor/railway.json`, `servidor/termux.sh`. Guía: `docs/online.md`.

## Evidencia
- `cd servidor && npm test` → **23/23 pruebas OK** (crear/unirse, código inexistente, versión distinta, movimiento válido, teletransporte rechazado, disparo que impacta, cadencia, baja + punto, reaparición a 4 s, chat, objeto sincronizado, oleada 1 con 5 enemigos, emparejamiento, límite de bloques, carreras, 19–20 instantáneas/s, 94 bytes por instantánea, inundación).
- `node tools/qa/online.js` → dos navegadores: Ana crea la sala V2R3, Beto entra por código; Ana ve a Beto en su posición; Ana dispara y la vida de Beto baja de 100 a 10 por decisión del servidor; Beto recibe "Ana: ¡Hola!" y la "Espada de fuego" creada por Ana. Capturas en `docs/capturas/fase4/`.

## 10 líneas
1. Cambió: servidor autoritativo nuevo y cliente online integrado en el menú.
2. Probado: 23 pruebas automáticas del servidor + partida real con 2 navegadores.
3. Arquitectura: sala en servidor (no P2P) por anti-trampas, CGNAT y Android durmiendo apps.
4. Teléfono como servidor: sí en Wi-Fi/punto de acceso (Termux); no para internet.
5. Creación por texto: sigue offline y sin API; se comparte el resultado.
6. El APK permite `ws://` solo por la configuración de Wi-Fi local; internet va por `wss://`.
7. No probado: despliegue en Fly/Render/Railway y Dockerfile (sin Docker ni acceso aquí).
8. No probado: partida entre teléfonos reales y latencia de datos móviles.
9. Limitación: los enemigos del servidor no conocen los edificios.
10. Falta: nombres sobre la cabeza, selección de equipo manual, colores de jugador en el modelo.
