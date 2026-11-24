# ARTÍFICE · mejora gráfica para Android

La rama conserva el shooter horizontal y su motor WebGL2. El APK se genera a partir de los módulos en `fuente/`.

- Personajes urbanos originales con esqueleto jerárquico de 24 articulaciones, dos pesos por vértice, variaciones de cuerpo, cara y pelo, y uniformes por oficio. El movimiento de apoyo y elevación de los pies se calcula con cinemática inversa.
- La ciudad conserva tiendas, misiones y sus colisiones. Los coches ambientales circulan, alternan prioridad en los cruces y frenan ante personas y vehículos.
- Los seis planetas tienen trazados, materiales y siluetas distintos. El canal volcánico causa daño al cruzarlo a pie. Cada sector conserva físicos y visuales coherentes con las dimensiones de sus obstáculos.
- El motor descarta sectores fuera de cámara y usa geometría simplificada para proyectar sombras en Android. Cada personaje cambia a una malla reducida a distancia.
- Las pruebas cubren carga, renderizado urbano, personajes, seis planetas, instalación y arranque del APK en emulador. Los FPS y la temperatura necesitan medirse en dispositivos físicos.

Los modelos, el terreno y los patrones de ropa nuevos son originales del proyecto. Los materiales de terreno reutilizan la colección CC0 ya acreditada en `CREDITOS.md`.
