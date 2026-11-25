# Palimpsesto · La Marea de Vidrio

Una aventura original de RCASTLE GAMES. Neria recorre una isla donde un faro conserva las voces perdidas en el mar. Derrota a tres vigías, recupera sus ecos y enciende el faro. Veda quiere usar su memoria para guiar barcos. Taro quiere devolver los nombres a la orilla.

Incluye movimiento en tercera persona, cámara táctil, salto, esquiva, combate con aviso de ataque, dos finales y guardado automático de los ecos y de la misión. Usa el mapa circular. En Android se mueve con el joystick izquierdo, se gira arrastrando a la derecha y se actúa con los cuatro botones. En escritorio se usan WASD, arrastre del ratón, E, F, Espacio y Mayús.

## Integración

| Motor | Código ejecutado |
| --- | --- |
| Artífice | Controlador Traveler, cámara, cápsula, resolución de combate e interacción del anfitrión, emisión de eventos Nexus y composición con NexusHost. Base de integración Hálito `8556aff90b669d20aad6279d5dee4adc2d2d34ee`. |
| Forja Prism | Adaptador de gestos `f181d3a72e8d5218acfd3cfec8886ab6b60465ed`, perfil adaptativo, shaders de tejidos, cabello y agua de la importación Prism en el puerto Artífice. El personaje original combina piezas unidas a un esqueleto de 19 huesos con una bufanda deformada por pesos. |
| Mythos | Sesión portable de Nexus `d4a3bc271b67192c9beff8ed3939278837411871`, memoria de testigos y reconstrucción del guardado desde su replay. El diálogo original usa el conocimiento de cada testigo. Funciona sin servicios externos. |

Godot 4.6.3 aporta el backend de render y física en perfil Compatibility. El arte se genera en el proyecto. La integración usa los scripts y shaders indicados y no requiere GDExtension.

## Compilar

Con Godot 4.6.3, su plantilla Android, Java y Android SDK Build Tools 36 configurados:

```sh
bash tools/build_android.sh
```

La prueba recorre entrada táctil, cámara, aterrizaje, combate, restauración de replay, gesto y las dos ramas finales. El APK de prueba está firmado con una clave de desarrollo y no requiere permisos de red. El rendimiento sostenido requiere medición en un Android físico.

La prueba de guardado usa el sistema de archivos y la misma ruta de carga que el juego. Verifica la selección de una copia anterior cuando el archivo principal está truncado y el rechazo de misiones imposibles. Los checkpoints v1 siguen siendo legibles. La compilación de la rama de estabilidad usa un identificador Android de vista previa para poder coexistir con la versión 0.1.0 instalada.
