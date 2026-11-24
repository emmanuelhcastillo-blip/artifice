# PROMPT PARA CODEX / CLAUDE CODE — ARTÍFICE (pégalo entero)

**Repo:** `emmanuelhcastillo-blip/artifice` · **Rama de trabajo:** `html-artifice` (ignora `main` y `development`). La versión base del juego es `www/index.html`, que es la última de Emmanuel (ARTÍFICE 20).

Eres el ingeniero jefe de ARTÍFICE. Lee `AGENTS.md` entero primero. Tu misión, por fases, entregando algo que funcione al final de cada una.
Todo lo que el jugador vea va en español. Android, horizontal, sin claves de API. Cero assets con derechos.

## Fase 0 · Auditoría (empieza aquí, no cambies código aún)
Analiza el juego entero (`www/index.html`, `fuente/*`, kit Android, workflow). Escribe `AUDITORIA.md` con: **Urgente** (se rompe o miente), **Importante**, **Mejoras**, **Plan por fases con estimación**.
Comprueba que `python3 fuente/build.py` regenera `www/index.html` idéntico. Ejecútalo en un navegador (Playwright/Chromium), toma capturas de cada sistema (ciudad, personajes, armas, vehículos, creación, fusión, mundos, interiores, misiones) y lista fallos con evidencia. Mide fps y memoria; propón presupuesto para un teléfono de 3 GB.

## Fase 1 · APK que funcione
Compila el APK real con Capacitor 8 + GitHub Actions (Node 22, JDK 21, targetSdk 36, minSdk 24). Arregla lo que falle. Horizontal, pantalla completa inmersiva, pantalla siempre encendida, botón atrás que abre el menú. Adjunta el APK como artefacto del workflow y verifica que arranca (emulador o prueba de humo).

## Fase 2 · Motor gráfico avanzado
Decide con argumentos y mediciones el motor: seguir con WebGL2 propio + glTF, pasar a Three.js/Babylon dentro del WebView (hay un borrador en `experimental/engine3`). Criterios: rendimiento en gama media, calidad PBR, sombras, cielo/atmósfera, vegetación con viento, agua, reflejos, ciclo día/noche, destrucción por fragmentos, carga rápida. Presupuesto: 30 fps estables en 3 GB de RAM, APK < 150 MB.
Implementa el motor elegido sin perder los sistemas de juego existentes (creación por texto/voz, fusión, mundos, misiones, tiendas, vehículos).

## Fase 3 · Blender como fábrica de arte
Usa **Blender en modo headless** (`blender -b -P script.py`, instálalo si hace falta) como tubería automática: modelar/limpiar personajes, armas, vehículos, edificios con interiores y props; UV, texturas (PBR 1k–2k, WebP/KTX2), rig y animaciones (caminar, correr, apuntar, recargar, conducir, morir), LODs y exportación a glTF/GLB comprimido (meshopt/Draco). Guarda los `.py` en `tools/blender/` para que se pueda repetir. Fuentes permitidas: modelado propio, y packs CC0 (Polyhaven, Quaternius, Kenney, ambientCG) anotados en `CREDITOS.md`.
Meta: cada categoría de objeto del juego tiene modelo real; nada de cajas/esferas.

## Fase 4 · Modo online
Diseña y programa un modo multijugador con **servidor autoritativo** (Node + WebSocket/Colyseus, tickrate 20–30, interpolación y predicción en el cliente, anti-trampas básico):
- **Servidor local:** el jugador puede crear una sala en su red (ejecutable/script para PC o Termux; en el teléfono muestra IP y código QR) y los demás se unen por código.
- **Servidor online:** despliegue listo para un hosting gratis/barato (Fly.io/Render/Railway) con salas por código y matchmaking simple. Documenta pasos y costos reales.
- Sé honesto sobre lo que un teléfono puede o no alojar; elige la arquitectura (relay + sala, o host P2P con WebRTC) y justifícala.
- **Personajes jugables** (selección, aspecto, nombre) y **modos**: cooperativo en mundo abierto, combate a muerte, por equipos, supervivencia por oleadas, carreras de vehículos, y creativo/construcción compartida. Chat rápido y lista de jugadores.
- La creación de objetos por texto debe seguir funcionando offline y sin API; en online sincroniza el resultado.

## Fase 5 · Pulido y entrega
Rendimiento, accesibilidad, ajustes gráficos automáticos por dispositivo, guardado con versión y migraciones, pantalla de carga con el icono, textos 100 % en español, créditos.
Entrega: APK firmado de prueba, `AUDITORIA.md`, `docs/` con un informe por fase, `LEEME.md` actualizado con el paso a paso para que Emmanuel suba y compile solo desde el teléfono.

## Reglas
1. Nada de "listo" sin evidencia (captura, log, prueba). Si no puedes verificarlo, dilo.
2. Cambios pequeños y commits claros; no borres sistemas existentes sin reemplazo.
3. Sin personajes/naves/armas con copyright reconocible; armas modernas genéricas.
4. Informa al final de cada fase en 10 líneas: qué cambió, qué probaste, qué falta.
