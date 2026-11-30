# ARTÍFICE Online para Android

La compilación de prueba usa el servicio de Render configurado por defecto. En **En línea**, el anfitrión elige personaje y modo, toca **Crear sala** y copia el código. El invitado elige su personaje y entra con ese código. El código corresponde al servidor seleccionado por ambos.

Cada jugador lleva su aspecto y color. La vista en tercera persona permite ver el cuerpo propio. El botón **VISTA** alterna a primera persona. El nombre identifica al jugador remoto. Cuando conduce, el cliente remoto dibuja un vehículo genérico terrestre o aéreo según los datos que transmite el protocolo.

## Reglas de la partida

| Modo | Daño entre jugadores |
| --- | --- |
| Combate a muerte | Cualquier rival puede eliminarte. Una baja otorga un punto. La reaparición es a los cuatro segundos. La ronda termina al llegar a 20 bajas o al vencer el tiempo. |
| Por equipos | Puedes dañar al equipo contrario. La ronda termina cuando un equipo llega a 30 bajas o vence el tiempo. |
| Cooperativo y Supervivencia | Los humanos se enfrentan a los enemigos controlados por el juego. En Supervivencia, un eliminado vuelve en la siguiente oleada si queda alguien vivo. |
| Construcción y Carreras | La partida no aplica daño entre jugadores. |

El cliente comprueba que el disparo consumió munición antes de enviarlo. El servidor resuelve la vida, las bajas y los puntos. Los bloques colocados y borrados se replican en la sala. Se incorporó la conducción analógica, el freno de mano y el deslizamiento de la fase anterior sobre el tráfico actual.

## Verificación

La prueba ejecutó dos clientes en Chromium, con los trajes Policía y Bombero. Verificó la creación y entrada por código, el dibujo WebGL de ambos cuerpos, la ausencia de daño con cargador vacío, la eliminación con munición, el punto concedido, la reaparición, la construcción compartida y la ausencia de fuego amigo en Cooperativo. Pasaron las 23 pruebas de servidor. Las comprobaciones adicionales del servidor confirmaron el límite de alcance comunicado por el cliente y el borrado de bloques por su propietario.

Quedan por medir el rendimiento sostenido en un teléfono físico, el comportamiento entre Wi-Fi y datos móviles y la reconexión a una sala tras perder la red.

La misma prueba de dos clientes volvió a pasar contra el servidor público de Render en Combate a muerte, Construcción y Cooperativo. El APK de depuración se compiló con versión 1.1-online y paquete `com.matan2media.artifice.online`. Se verificaron su firma y la coincidencia de HTML, configuración del servidor y modelos empaquetados. El paquete separado permite conservar un APK anterior y sus partidas. No se instaló en un teléfono físico.
