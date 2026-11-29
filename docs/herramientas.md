# Skills y conectores: qué uso en ARTÍFICE y qué no (29-nov-2026)

Criterio: ARTÍFICE es un **FPS 3D en HTML (WebGL2 propio)** que debe salir como **APK de Android, web instalable en iPhone y HTML**, con **multijugador real**. Solo uso lo que acerca a eso. Todo lo demás queda fuera para no gastar crédito.

## 1. Tus skills (`anthropic-skills:*-ehc`)

| Skill | Decisión | Por qué |
|---|---|---|
| `router-herramientas-ehc` | **Uso** | Manda cargar solo lo de la fila "Juego HTML para Android" y cerrar con verificación. |
| `juegos-html-android-ehc` (madre) | **Uso** | Reglas de game feel, controles táctiles, guardado con versión, pruebas, "entrega algo jugable". |
| `rpg-motor-online-ehc` | **Uso (principios)** | Servidor con autoridad, 20 ticks, predicción, límites por cliente, reconexión, hosting `wss://`. |
| `rpg-online-avanzado-ehc` | **Uso (principios)** | Predicción y reconciliación, versión de protocolo, anti-trampas, chat con reportar/bloquear (Google Play). |
| `rpg-android-apk-ehc` | **Uso** | Capacitor 8, JDK 21, target 36, firma, AAB, Google Play (prueba cerrada de 12 testers), `wss://`. |
| `verificar-antes-de-entregar-ehc` | **Uso siempre** | Es la regla "nada de listo sin evidencia". |
| `modo-ahorro-tokens-ehc` | **Uso** | Estamos cortos de crédito. |
| `texturas-procedurales-ehc`, `rpg-sonido-ehc` | **Uso puntual** | Texturas de planetas y audio cuando toque. |
| `rpg-director/mapas/mecanicas/combate/sprites/entornos-tiles/progresion/arte-ds/color-paleta/vfx-ui/arquitectura-codigo/mundo-misiones` | **No** | Son para RPG 2D de criaturas por casillas estilo DS. ARTÍFICE es 3D en primera persona. |
| Reels, video, libros, Cuba, flyers, miniaturas, web/landing, trading, etc. | **No** | No tienen relación con el juego. |

**Dos desviaciones respecto a tu skill madre, que quiero que decidas tú:**
1. **No uso Phaser 4.** Tu skill dice "solo se sale de Phaser con razón: 3D real". ARTÍFICE es 3D y ya tiene su motor WebGL2; en la auditoría medí que Three.js cuesta 6–10 veces más CPU con el mismo patrón de dibujo.
2. **No uso Colyseus 0.17 todavía.** El servidor actual usa `ws` + una simulación propia (`servidor/sim.js`). Esa simulación no depende del framework y se puede envolver en una sala de Colyseus si lo quieres (daría reconexión automática, matchmaking y `StateView`). Hoy no es lo que impide que el multijugador funcione.

## 2. Conectores

| Conector | Estado en esta sesión | Decisión |
|---|---|---|
| **GitHub** (repositorio `artifice`) | Funciona | **Uso**: código, y ver el resultado de las compilaciones. |
| **Vercel** | Conectado (cuenta Hobby, gratis) | **Uso para la versión web** (HTML). Crear el proyecto enlazado al repositorio fue **denegado por el permiso del sistema**; queda a tu decisión (sección 4). |
| **Cloudflare** | Pide que lo autorices tú en los ajustes de conectores de claude.ai | **Recomendado para el servidor de producción** (Workers + Durable Objects, plan gratis, sin dormirse). No puedo iniciar yo ese acceso. |
| Supabase | Sin conexión estable | Solo si quieres cuentas y guardado en la nube más adelante. |
| Figma, Adobe, Canva | Figma pide autorización; los otros sin conexión | Opcional, solo para gráficos de la ficha de Google Play. |
| Skills de Cloudflare (`durable-objects`, `workers-best-practices`, `wrangler`) | Disponibles | **Uso** cuando se porte el servidor a Cloudflare. |
| Skills de Vercel (`deploy`, `deployments-cicd`) | Disponibles | **Uso** para la web, con tu permiso. |
| `superpowers:systematic-debugging` y `verification-before-completion` | Disponibles | **Uso**: coinciden con tu regla de verificar. |
| Unity, Unreal | Disponibles | **No**: obligaría a reescribir el juego entero. |
| Meshy (3D con IA), Hugging Face | Meshy necesita clave de pago; Hugging Face pide autorización y la red lo bloquea | **No por ahora**; podría servir para modelos de héroe sueltos. |
| QuickBooks, Elastic, Shopify, Webflow, Lovable, Base44, Floot, Windsor, Semrush, vidIQ, OpusClip, Runway, Higgsfield, Spotify, Gmail, Drive, Slack, Notion, Linear, Asana, Datadog, PagerDuty | — | **No**: no tienen relación con construir el juego. |

## 3. Plataformas

| Destino | Camino | Estado |
|---|---|---|
| **Android (APK)** | Capacitor 8 + GitHub Actions | Compila y arranca en un Android 11 de prueba. **La última compilación falló en 2 s por un posible límite de la cuenta de GitHub** (sin confirmar). |
| **HTML / web** | Carpeta `www/` en un alojamiento estático (Vercel, Cloudflare Pages o GitHub Pages) | Archivos listos (`manifest.webmanifest`, `sw.js`, iconos). **Falta publicarla**. |
| **iPhone** | Esa misma web como app instalable: Safari → Compartir → **Añadir a pantalla de inicio** (pantalla completa, sin cuenta de Apple) | Preparada, **sin probar en un iPhone real**. |
| iPhone (App Store / TestFlight) | Capacitor iOS: necesita un Mac en la nube (macOS en Actions, ~10 veces más minutos) y **cuenta de Apple Developer (99 USD/año)** para firmar | No hecho. No se puede instalar un IPA sin firmar en un iPhone. |

## 4. Multijugador: por qué no te funciona (diagnóstico)

1. **No hay ningún servidor encendido.** Hasta hoy el servidor solo existía como código y en pruebas locales. El campo "Servidor" quedaba vacío y el juego usaba `localhost:2567`, que en un teléfono es **el propio teléfono**: nunca conecta.
2. **La versión web con `https` no puede conectar a servidores `ws://`** (los bloquea el navegador). Solo funcionan `wss://`.
3. **Probado solo con dos navegadores de escritorio**, nunca con teléfonos reales ni por internet.
4. Los avisos de error eran poco claros. **Ya corregido**: ahora el juego dice exactamente qué falta, y lee la dirección del servidor desde `www/servidor.json` para no tener que escribirla.

**Cómo dejarlo funcionando de verdad (elige uno):**

| Opción | Pasos tuyos | Costo | Límites |
|---|---|---|---|
| **A. Render (la más rápida)** | render.com → entrar con GitHub → *New → Blueprint* → elegir el repositorio (usa `render.yaml`) → copiar la dirección `https://….onrender.com` y pegarla en `www/servidor.json` | Gratis | Se duerme a los 15 min sin uso y tarda ~1 min en despertar. Sirve para probar con amigos. |
| **B. Cloudflare (la mejor)** | Autorizar el conector de Cloudflare en claude.ai; yo porto el servidor a Durable Objects y lo despliego | Gratis | No se duerme. Requiere trabajo mío (portar y probar) y tu autorización. |
| **C. Tu PC o Termux** | `cd servidor && npm install && npm start`; escribir la IP que aparece | Gratis | Solo en tu Wi-Fi, y solo desde la app de Android (la web `https` no puede usar `ws://`). |
