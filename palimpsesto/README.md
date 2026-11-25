# Palimpsesto · La Marea de Vidrio

Una aventura corta de RCASTLE GAMES en tercera persona. Neria recorre la isla del Faro de Vidrio. El archivo hundido guarda un sello tras una cerradura de resonancia. Sobre las terrazas del este se alinean unas agujas que pueden darle al faro una señal. El custodio puede conceder su permiso o disputarlo en duelo. Veda y Taro recuerdan información diferente y la memoria del faro tiene dos destinos posibles.

Toca el joystick izquierdo para moverte y arrastra a la derecha para mirar. Usa **Acción** para recoger piezas, activar un mecanismo o conversar. En diálogo, los botones **Acción** y **Golpe** eligen las opciones señaladas en pantalla. En escritorio se usan WASD, arrastre de ratón, E, F, Espacio y Mayús.

## Integración ejecutada

| Motor | Implementación |
| --- | --- |
| Artífice | Traveler, movimiento y colisiones de mundo, combates, función nativa de fusión `FusionStats`, inventario de piezas, desbloqueos y eventos Nexus. La fusión crea un resonador que abre el archivo. Parte del trabajo de arte de Titan se incorpora desde sus compilaciones verificadas. |
| Forja Prism | Controlador de locomoción para reposo, paso y carrera, mezcla de clips, morfos sobre mallas importadas, presupuesto de actualización visual de PNJ, calidad adaptativa y recepción del gesto Nexus. |
| Mythos | Grafo de diálogos con opciones ejecutadas por `MythosBridge`, sesión Nexus con memoria por testigo, replay y deduplicación de eventos. El recuerdo de Veda puede activar un gesto en Prism. |

El cuerpo, la ropa, los ojos y el pelo usan mallas UV con pesos y 53 huesos. La base trae 12 morfos y se ajusta por personaje. La demo usa un mismo esqueleto con variaciones de materiales, accesorios y morfos. Los movimientos de la demo se animan sobre ese rig mediante clips propios. Godot 4.6.3 y Compatibility son el backend. La integración ejecuta GDScript y shaders. La compilación protege el progreso previo con otro identificador Android para que las dos APK firmadas para pruebas puedan coexistir.

## Compilar

Descarga `Palimpsesto-Medios-0.2.0.zip` de la release del proyecto y extrae `media/` dentro de `palimpsesto/`. El proceso reproducible de preparación de medios está definido en `tools/prepare_media.py`. Para volver a producir el ZIP desde las compilaciones previas, consulta el workflow `palimpsesto-android.yml`.

Con Godot 4.6.3, su plantilla Android, Java y Android SDK Build Tools 36 configurados:

```sh
bash tools/build_android.sh
```

La prueba recorre esqueleto, pesos, morfos, entrada táctil, movimiento, aterrizaje, fusión, puzle, cadena de combate, tregua, restauración de replay, gesto y dos finales. La APK se firma para instalación de prueba. Falta medir el rendimiento en teléfonos físicos.

## Créditos y procedencia

- Anatomía, ropa, pelo y ojos derivados de MPFB y MakeHuman System Assets CC0, importados desde [el artefacto de personaje de Titan](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45521218114/artifacts/14981586569). La adaptación de esta demo ajusta el encaje de pelo, elimina piel debajo de ropa y le asigna materiales al calzado sin desligarlo del esqueleto. [MakeHuman System Assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html)
- Arquitectura, caja, arbusto y terreno CC0 procedentes de Poly Haven, reutilizados de [las pruebas de mundo de Titan](https://github.com/emmanuelhcastillo-blip/artifice/actions/runs/45521218114/artifacts/14979749796). [Fortaleza](https://polyhaven.com/a/modular_fort_01) · [Cajas](https://polyhaven.com/a/wooden_crate_01) · [Arbusto](https://polyhaven.com/a/shrub_02) · [Hierba y roca](https://polyhaven.com/a/aerial_grass_rock) · [Sendero](https://polyhaven.com/a/rock_path) · [Grava](https://polyhaven.com/a/gravel)
- Locomoción, morfos y planificación de animaciones de [Forja Prism](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/tree/f4dfee2a8cf9ad17685ab18eab408932fc8efe1a/addons/prism). Puente de diálogos y replay de [Mythos](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/tree/cc7ee4184c5db995ce4666531493649da034c9ee/integrations/godot).
