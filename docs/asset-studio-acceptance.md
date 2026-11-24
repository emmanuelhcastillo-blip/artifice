# Gate de aceptación antes de integrar en ARTÍFICE
No confundir npm build con verificación de gráficos. El workflow debe pasar el navegador Chromium WebGL2 en perfil táctil, con modelos oficiales glTF de Khronos fijados a un commit. Modelos usados exclusivamente como fixtures de prueba, no empaquetados como arte de juego.
- Fox y CesiumMan: texturas, animaciones, malla esquelética y desplazamiento real de vértices.
- DamagedHelmet: mapas PBR base, normal y roughness/metalness.
- AlphaBlendModeTest: material texturizado alfa (prerrequisito para cabello, no cabello final).
- Controles táctiles: cambio de posición de cámara por gesto. Ajustes de calidad, esqueleto visible, topología, envolvente.
- Capturas de los cuatro recursos y JSON con resultados, errores de GL y draw calls.
- Pendiente, incluso si todo pasa: Android físico, FPS/temperatura en juego, cabello humano final, física/hitboxes, integración con jugabilidad y materiales de producción. La GPU de CI es software; no usar sus FPS para estimar rendimiento móvil.
