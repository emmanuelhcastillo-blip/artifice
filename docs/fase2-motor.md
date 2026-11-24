# Fase 2 · Motor gráfico — informe

## Decisión: seguir con el motor WebGL2 propio (con modelos glTF de Blender)

**Mediciones** (Chromium + SwiftShader; lo que importa es la comparación, no los números absolutos):

1. Coste del juego hoy (`tools/qa/bench.js` → `docs/capturas/bench-base.json`, `bench-nuevo.json`):
   ciudad = 220–290 llamadas de dibujo, 450–540 mil triángulos, ~700 uniforms y ~1 ms de CPU JS por frame; otros mundos = 80–94 llamadas y ~620 mil triángulos. Montón JS 51–93 MB.
2. Mismo patrón de dibujo en WebGL2 propio vs Three.js r170 (`tools/qa/motor/` → `docs/capturas/bench-motor.json`):

| Objetos | WebGL2 propio (mediana / p95) | Three.js r170 (mediana / p95) |
|---|---|---|
| 300 | 0,2 / 0,5 ms | 1,2 / 3,6 ms |
| 1000 | 0,3 / 1,8 ms | 3,2 / 8,4 ms |

**Por qué:** Three.js gasta 6–10× más CPU por frame con el patrón del juego (en un teléfono, con CPU 4–6× más lenta, 1000 objetos serían ~15–20 ms solo de motor, la mitad del presupuesto de 33 ms). Además añade ~650 KB y obligaría a reescribir ~300 KB de juego (el borrador `experimental/engine3` imitaba la API inmediata creando objetos por frame; nunca se ejecutó y no se adoptó). El problema real medido son los **triángulos** (450–620 mil por frame), que dependen de las mallas, no del motor.

## Qué tiene ya el motor propio (verificado en capturas)
Texturas PBR reales con mapeo triplanar (16 materiales Polyhaven), sombras con mapa de sombras, cielo con nubes y niebla por mundo, viento en la vegetación (vertex shader), reloj de día/noche (HUD "DÍA 07:55"), destrucción en fragmentos (`debris.js`), LOD a más de 30 m para objetos.

## Qué se cambió en esta fase
- Los modelos de Blender (Fase 3) entran por el formato compacto que el motor ya usa (`MDLS`, cajas tipo 9): **cero código nuevo en el render**, cero dependencias. Conversor: `tools/glb2mdl.js`.
- Calidad gráfica inicial según la GPU del teléfono (`fuente/dispositivo.js`, Fase 5).

## Qué falta (honesto)
- **Bajar triángulos a ≤ 250 mil por frame**: LOD por chunk y menor resolución de horneado SDF a distancia. No hecho.
- Agua con reflejos y cielo físico (dispersión atmosférica): el cielo actual es pintado + niebla; no se cambió.
- Instancias para props repetidos: no hecho.
- Medición de fps reales en teléfono: depende de la prueba en emulador/teléfono (Fase 1).

## 10 líneas
1. Cambió: decisión de motor tomada con mediciones; integración glTF→MDLS sin tocar el render.
2. Probado: banco de render del juego (base y nuevo) y micro-benchmark WebGL2 vs Three.js.
3. Resultado: WebGL2 propio 6–10× más barato en CPU que Three.js con este patrón.
4. Cuello de botella real: 450–620 mil triángulos por frame (presupuesto 250 mil).
5. Montón JS 51–93 MB: dentro del presupuesto de 150 MB.
6. Modelos nuevos visibles en el juego: `docs/capturas/fase3/01-modelos-blender-en-juego.jpg`.
7. No hubo errores de JavaScript en las pruebas.
8. Falta: LOD de chunks, instancias, agua con reflejos, cielo físico.
9. Falta: fps reales en teléfono (no se pueden medir con render por software).
10. `experimental/engine3` queda como referencia, descartado con datos.
