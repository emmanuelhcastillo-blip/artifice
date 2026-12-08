# P0-01 · Candidato y evidencia

El original libera 2 de 5 grupos de malla al expulsar una tesela. El candidato libera los 5. Se comprobó en 3 expulsiones independientes en Chromium WebGL2 (SwiftShader): pasan de 10 a 25 buffers y de 2 a 5 VAO liberados por tesela; las mallas vecinas quedan válidas y WebGL devuelve cero errores. El test de Node comprueba además el registro de colisión, rutas y no duplicación de los borrados.

No es una medida de memoria residente ni FPS, no es prueba de la APK ni de todo el mapa. No hay cambio visual de esta etapa y el parche no está aplicado a Claude ni main.

- [Parche, prueba Node y resultados](p0-01/LEEME.md).
- [Evidencia WebGL2](p0-01/resultados-webgl2-chromium.json).
- [Generador del arnés reproducible](p0-01/preparar-arnez-webgl2.py). Ejecuta el Python con el módulo original, el candidato, engine.js y un directorio temporal. Abre los dos HTML en Chromium con WebGL2 y lee `data-resultado` del nodo raíz.
- [Copia de resguardo en Drive](https://drive.google.com/file/d/1Zvu-TGcj8L7qgWbOvjgNfYJa5ayL6IFr/view).

Próximo incremento: medir el presupuesto de construcción y subida, antes de cambiar la calidad. Trabajo de arte separado: Palacio de Gobierno desde el Parque de la Libertad, con evidencias y capturas comparables.
