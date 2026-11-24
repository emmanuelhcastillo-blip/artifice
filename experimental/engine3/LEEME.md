# engine3.js — borrador de motor con Three.js (SIN PROBAR)

Reemplazo parcial de `fuente/engine.js`. Mantiene la misma interfaz que usa el juego (`gl`, `U`, `setU`, `GB`, `Mesh`, `trs`, `partM`, `cam`...)
y dibuja con Three.js r170 (PBR, sombras PCF, luz de cielo con PMREM, el mismo cielo pintado).
Estado: escrito pero NUNCA compilado ni ejecutado. Falta: ajustar `render()` de `game3.js` para llamar a `frameBegin()` y `frameEnd()`,
quitar `shadow.js` y `mats.js` de la lista de módulos, llamar a `loadMats()` al arrancar, y empaquetar Three (`three@0.170.0`, bundle IIFE con `window.THREE`).
Úsalo como punto de partida o descártalo si eliges otro motor.
