# Fase 5 · Pulido y entrega — informe

## Qué cambió
- **Calidad gráfica automática por teléfono** (`fuente/dispositivo.js`): la primera vez mira la GPU (Adreno/Mali/PowerVR), la memoria y los núcleos y elige Bajo/Medio/Alto; el ajuste por FPS que ya existía sigue encima. No pisa una elección manual.
- **Guardado con versión y migraciones** (`fuente/guardado.js`, va primero en el paquete): `art_ver=3`, copia de seguridad completa en `art_respaldo_v2` antes de migrar, y los datos dañados se apartan en vez de romper la carga.
- **Pantalla de carga con el icono** del juego.
- **Textos**: el menú ya no dice "shooter" ni "ciudad de bloques". README corregido (no menciona Godot). `CREDITOS.md` nuevo.
- `LEEME.md` reescrito con el paso a paso desde el teléfono.

## Evidencia
`node tools/qa/fase5.js` → `docs/capturas/fase5/resultado.json`: versión 3, copia creada, `art_up` dañado apartado, dinero conservado (777 → 777 en el juego), calidad "bajo" elegida para la GPU por software, sin errores. Captura: `01-carga-con-icono.jpg`.

## 10 líneas
1. Cambió: calidad automática por dispositivo, guardado versionado con migración y copia, icono en la carga.
2. Probado: migración con datos viejos y uno dañado; el juego arranca y conserva el dinero.
3. Probado: detección de GPU (en software elige "bajo", como debe).
4. No probado en un teléfono real: la tabla Adreno/Mali se basa en conocimiento general, no en mediciones propias.
5. Textos del menú corregidos; el resto del juego ya estaba en español (no se hizo una revisión línea a línea de los ~1079 objetos).
6. Pendiente urgente: mundos distintos de verdad (hoy son la misma ciudad recoloreada).
7. Corregido: fusionar dos armas da UNA sola arma (`tools/qa/fusion.js`, captura `02-fusion-una-sola-arma.jpg`).
8. Pendiente: voz nativa sin API dentro del APK.
9. Pendiente: bajar triángulos por frame (rendimiento en gama media).
10. Pendiente: APK firmado para Google Play (hoy es APK de prueba firmado con clave de depuración).
