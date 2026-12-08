# P0-06 · Libera recursos de sectores al alejarnos

En la rama separada `dot/artifice-rendimiento-suelo`, encima de P0-05. Se migró el candidato P0-01 a la base de Claude y se amplió a cancelaciones y fallos de carga. Se liberan las cinco mallas que pertenecen a cada tesela (muros, suelo, detalle, árboles y luces), no la cuadrícula P0-05 ni las plantillas compartidas. Al descartar una carga parcial también se retiran su colisión y sus vías y se libera el generador auxiliar de luces. Ante un error conserva un marcador hasta que el sector sale del radio, para no repetir el mismo fallo cada fotograma.

## Pruebas

- **Módulo real WebGL2, Chrome 131 / SwiftShader.** Después de expulsar 48 teselas que tienen los cinco grupos, la base conservaba 720 búferes y 144 objetos VAO activos; el candidato deja cero de ambos. Fallo inyectado después de crear tres mallas: 15 → 0 búferes residuales. El vecino sigue con sus 25 búferes, colisión y red de calles. Sin errores WebGL. Estos son conteos de recursos sin liberar explícitamente, no una medición de memoria residente.
- **Juego en navegador horizontal con fixture de Matanzas.** Se abrió partida, se cargó la tesela real 0_0, se forzó la salida del radio desplazando al jugador en el arnés, y se regeneró al volver. Base: quedaban activos 15 de 25 búferes. Candidato: cero; recuperó 25 al regresar, con los mismos recuentos de triángulos (9.018 / 50.388 / 13.128) y 221 volúmenes de colisión. Sin excepciones de página. No se midieron FPS ni se probó la APK en Android físico.

## Repetir

Candidato de código: `a36d56eb2846ed47c42f2dc8aee3728132933512`. El ZIP contiene el parche, las dos pruebas y su salida. `preparar.py` recibe el HTML base sin minificar de la copia de prueba. Para la prueba jugable, usa Node con `playwright-core`, `CHROME` apuntando a Chromium y `ART_WORLD` al directorio que contiene `mundo/`. Los fixtures de relieve y paquetes de mundo no se duplican en el ZIP. No aplicar encima de la rama activa de Claude sin revisar solapamientos y repetir la prueba. Sin arte nuevo ni merge.
