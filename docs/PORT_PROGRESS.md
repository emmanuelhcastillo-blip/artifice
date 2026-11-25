# Artífice · Hálito y el runtime Android

## Piloto Hálito

El puerto nativo `8f5d64c` referenciaba `session.gd` en la escena principal y `rig.gd` en el controlador. Recuperamos el arranque con un patio, un controlador con colisión y salto, cámara táctil en el lado derecho y un recorrido de recogida y entrega. Si se sale del patio la sesión recupera al jugador en el punto inicial y conserva la entrega. En escritorio se usa WASD y se arrastra con el botón derecho para mirar. El avatar geométrico es provisional y permite sustituir su script de rig por uno que implemente `configure` y `animate`. La creación y fusión semánticas conservan sus pruebas existentes. El fragmento del patio es un objeto de prueba de interacción por proximidad.

Artífice confirma una interacción antes de emitir `nexus.event`. Mythos reconstruye memoria y recibos de los testigos. Prism convierte un gesto autorizado en un clip del actor registrado. La escena funciona sin módulos instalados. Al instalarlos, el guardián que recibe el fragmento recuerda el evento y responde con un gesto. La otra figura del patio sirve de testigo ausente. El motor aún no persiste la partida de Hálito junto al replay y sus modelos son de laboratorio.

Verificación local con Godot 4.7.2, Linux, render headless:

```bash
godot --headless --fixed-fps 60 --path . --script game/tests/halito_boot_test.gd
bash tools/check-nexus.sh ../mythos-narrative-engine ../forja-prism-engine
```

`check-nexus.sh` compone una copia temporal con el adaptador Nexus de Mythos y el adaptador de gesto de Prism. Prueba arranque, suelo, salto, desplazamiento, una entrega, aislamiento de testigos, movimiento del guardián y restauración del replay. No requiere Node, inferencia ni red. Usar los commits de los PR vinculados para reproducir el resultado.

## Secuencia del producto

1. Consolidar Artífice como anfitrión reutilizable. Llevar los resultados de Titan de agarre y colisión al puerto mediante casos de prueba comunes. Integrar checkpoints de inventario, progreso y replay Mythos en una sola transacción de guardado.
2. Cerrar el primer proyecto de referencia, Palimpsesto. Escena con personaje y gestos de producción de Prism, creación y combate táctil de Artífice, diálogo y consecuencias de Mythos. Probar que se puede crear otro proyecto desde el mismo núcleo con contenido distinto.
3. Construir el flujo completo de producción Android. Formato de proyecto versionado, importación de escenas y rigs, editor, perfilador, exportación ARM64 y migraciones verificables. Comparar Vulkan Mobile y Compatibility en Android físico, con la misma escena, resolución y calidad, midiendo tiempo de cuadro, memoria y temperatura.

El puerto adopta el reparto Artífice para simulación y autoridad de juego, Prism para presentación y Mythos para estado narrativo. Titan e Infinity conservan sus investigaciones de runtimes y backends. La compatibilidad futura entre ellos se decide por contratos probados y benchmarks equivalentes.
