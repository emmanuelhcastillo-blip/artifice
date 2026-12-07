
## 7-dic-2026 (tarde): gente real, árboles, LOD
- **Personas:** cuerpos humanos CC0 (Quaternius UBC) + 16 animaciones reales de la Universal Animation Library (caminar, trotar, hablar con gestos, sentarse, conducir, pistola, muerte…). Ropa por regiones del cuerpo con colores por vecino (7 tonos de piel, 15 camisas, 10 pantalones, peinados, barba, canas). ~4 000 triángulos por persona tras simplificar con meshoptimizer. Captura: `capturas/persona-cerca.jpg`.
- **Fallo arreglado:** `freeSpot` miraba a y=0,5 absoluto; en Matanzas el suelo está a 10–30 m, así que nunca aparecía nadie. Ahora la prueba mide 5–10 personas y 1–5 coches por vista (antes 1 y 0).
- **Árboles nuevos:** copas de varios bultos con textura de follaje y ramas (almendro por pisos, flamboyán ancho —en flor solo a veces—, ceiba, mango).
- **Edificios:** tanques de agua en azoteas, balcones con baranda de hierro, azoteas grises gastadas y algunas de teja.
- **Rendimiento:** nivel de detalle (fachadas, postes, cables y tanques < 150 m; árboles < 280 m) y suelo más grueso: 132–211 mil triángulos por vista (antes 273–363 mil).
- **Aspecto:** menos tinta y sin bandas de luz; saturación natural; niebla más lejana.
- Sin probar aún en teléfono real.
