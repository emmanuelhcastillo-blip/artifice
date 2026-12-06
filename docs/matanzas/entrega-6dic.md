# Entrega 6-dic-2026 — gráficos cómic optimizados

**Qué cambió**
- Estilo cómic limpio (tinta + color plano en 4 bandas), con interruptor en Ajustes → Gráficos → "Estilo y bordes".
- Suavizado de bordes FXAA (interruptor) y "Calidad del estilo" (Rápido / Completo). Los preajustes los ajustan solos (Bajo: sin FXAA, Medio: FXAA, Alto/Ultra: FXAA + relleno limpio y sombras de contacto).
- Ciclo de 24 h: hora dorada cálida, anochecer violeta, noche azul con ventanas y faroles cálidos y halo.
- Modelado: cornisas, impostas y dinteles con perfil moldurado; lucetas de abanico en las puertas; tejas onduladas; farolas nuevas; flamboyanes más llenos; barrios distintos (núcleo, centro, Versalles, Pueblo Nuevo, Lomas), IPU, pediátrico, bloques prefabricados y escalinata.
- Optimización: el sector de los bloques bajó de 80.654 a 20.668 triángulos. El sector más pesado ahora tiene unos 20 mil triángulos.

**Comprobado (tools/qa/ajustes.js, tools/qa/mtz-aislado.sh)**
- Ningún error en consola. Los interruptores y los preajustes cambian los valores que deben: FXAA, estilo cómic, calidad y Bajo/Medio/Alto/Ultra/Auto.
- Capturas: `docs/matanzas/final/` (menú y horas 3, 7, 12, 17:36, 19 y 22).
- Servidor online: 23/23 pruebas OK.

**Sin comprobar**
- Los FPS en un teléfono real. Aquí el render es por software (1,7 fps), así que no sirve como medida.
