# P0-07 · Visibilidad de teselas sin pérdida gráfica

- Base: `582ce2866845963d98645b7102fa37e898f8ebd8`. Implementación: `e00b00c0f787482f9e0877265dda300c17c6902c`.
- No cambia el radio de dibujo, LOD, geometría, colisiones, texturas ni sombras. Solo cambia cómo se decide si una caja queda fuera de la vista.
- Antes: se proyectaban ocho esquinas y se creaba un array por tesela. Ahora: se preparan los cinco planos originales una vez por pasada visual y se evalúa el extremo de la caja más favorable para cada plano. Cerca de un límite numérico se ejecuta la operación anterior, manteniendo el comportamiento al girar la cámara. No se tocó la pasada de sombras.
- Comparación: misma escena de Matanzas en Chromium horizontal, juego en estado `play`, WebGL2 (SwiftShader), cuatro paquetes del mapa cargados, 16 orientaciones dibujadas por ambos caminos en el mismo estado. En las 16 hubo píxeles de ciudad dibujados; mismos píxeles, llamadas de dibujo y recuentos de triángulos. 135.025 decisiones iguales (25 casos de borde), sin errores de página ni de GL.
- Microbenchmark: 7 rondas alternando el orden, 345.600 pruebas por ronda, preparación de planos incluida. Mediana **29,4 → 12,2 ms por ronda**; aproximadamente **59 % menos tiempo de CPU en esta operación**. No equivale a una mejora del 59 % del juego ni a FPS en Android.
- Pendiente: perfil del juego en recorrido continuo, tiempos p95/p99 en Android físico y prueba térmica. No se integra arte nuevo ni se compila un APK con esta prueba.

## Registro bruto

```json
{
  "layout": {
    "state": "play",
    "real": true,
    "canvas": [
      768,
      351
    ]
  },
  "regression": {
    "checked": 135025,
    "visibles": 22361,
    "ocultas": 112664,
    "bordes": 25,
    "frames": 16,
    "seen": 16,
    "zero": 0,
    "pixConCambio": 16,
    "pruebasPorRonda": 345600,
    "tiempos": [
      {
        "base": 29.599999999976717,
        "candidato": 12,
        "visibles": 188700
      },
      {
        "base": 29.5,
        "candidato": 12.099999999976717,
        "visibles": 188700
      },
      {
        "base": 29.400000000023283,
        "candidato": 12.300000000046566,
        "visibles": 188700
      },
      {
        "base": 29,
        "candidato": 12.300000000046566,
        "visibles": 188700
      },
      {
        "base": 29.400000000023283,
        "candidato": 13.699999999953434,
        "visibles": 188700
      },
      {
        "base": 29,
        "candidato": 12.199999999953434,
        "visibles": 188700
      },
      {
        "base": 31,
        "candidato": 12.20000000006985,
        "visibles": 188700
      }
    ]
  },
  "faults": []
}
```
