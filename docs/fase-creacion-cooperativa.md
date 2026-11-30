# ARTÍFICE Online 1.2 · creación cooperativa

En una sala **Cooperativo**, el botón **MISIÓN** abre el objetivo y las palabras de cada jugador. Cada persona escribe o edita su propio aporte. **CREAR JUNTOS** se habilita al reunir dos aportes de personas distintas. El servidor entrega la frase completa al motor de palabras del jugador que forja. Cuando termina el montaje, la sala registra una sola creación y entrega una copia a cada jugador. La forja de misión no consume energía individual.

| Misión | Creación y objetivo colectivo |
| --- | --- |
| Palabras a la defensa | Creen un arma, por ejemplo «rifle» + «de fuego», y derroten a tres patrulleros con esa creación. Las bajas con otras armas dejan el objetivo pendiente. |
| Ruta del Verbo | Creen un vehículo, por ejemplo «auto» + «de hielo». Todos deben llegar al punto marcado y al menos uno debe conducir el vehículo de la misión. |

El equipo ve el mismo progreso y recibe 100 puntos por jugador al completar el objetivo. **SIGUIENTE MISIÓN** continúa la secuencia. **RECUPERAR CREACIÓN** devuelve el resultado al jugador si lo descartó durante el objetivo.

El servidor conserva el borrador y el avance de la sala mientras la partida está activa. También valida el tipo de la creación y comparte su modelo y propiedades. Cada jugador puede seguir usando **CREAR** para creaciones individuales.

## Verificación

Las pruebas del servidor cubren mínimo de dos aportes, resultado único, manejo de un tipo de objeto incorrecto, recuperación tras una interrupción, bajas con el arma de misión y llegada de dos jugadores con el vehículo. Los dos clientes de Chromium probaron la interfaz de aportes, la creación desde la frase, la recepción de la misma creación y el recorrido de ambos objetivos.

El APK 1.2 conserva el identificador y el certificado de ARTÍFICE Online 1.1. Se comprobó la firma y la igualdad del HTML y la configuración de servidor dentro del paquete. Las pruebas de juego se ejecutaron en Chromium con dos clientes. Queda pendiente verificar la instalación y el tacto en teléfonos físicos.
