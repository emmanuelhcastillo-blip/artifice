# Servidor gratis y estable para jugar entre países (30-nov-2026)

## Lo que investigué (resumen honesto)
| Opción | ¿Gratis de verdad? | ¿Estable? | Veredicto |
|---|---|---|---|
| **Cloudflare Workers + Durable Objects** | Sí (plan Free: 100 mil peticiones/día, 13 000 GB‑s/día, solo Durable Objects con SQLite). Sin tarjeta. | **No se duerme**; corre en la red de Cloudflare (300+ ciudades). | **Elegida.** Una sala = un objeto; el jugador conecta al punto más cercano. |
| Render (Web Service gratis) | Sí | Se duerme a los 15 min; tarda ~1 min en despertar | Sirve para probar, no para jugar en serio |
| Fly.io | No hay plan gratis para cuentas nuevas | — | Descartada |
| Railway | 1 USD de crédito, luego de pago | — | Descartada |
| Koyeb | 1 servicio gratis, escala a cero | Arranque lento | Alternativa |
| Oracle Cloud "Always Free" | Sí, pero pide tarjeta y la oferta se redujo | Una VM tuya, tú la mantienes | Para quien sepa administrar Linux |
| Vercel | — | No admite WebSockets persistentes | Solo para la web estática |

**Límites reales del plan gratis de Cloudflare** (cálculo, no medición en producción):
- Los mensajes que **llegan** al servidor se cobran 20 a 1. El juego envía ~20 entradas/s por jugador → ~72 000 mensajes/hora → unas **28 horas de jugador al día** dentro de los 2 M de mensajes/día. Con 4 amigos jugando 2 h = 8 horas de jugador: sobra.
- Duración: una sala activa consume 0,125 GB × segundos. 13 000 GB‑s/día ≈ **29 horas de sala al día**.
- Si se pasan, Cloudflare pausa hasta el día siguiente (no cobra, no hay tarjeta).

**Latencia entre países:** el servidor corre en **un** sitio (el más cercano a quien crea la sala). Quien esté lejos paga la distancia: ~30–60 ms mismo continente, ~120–250 ms entre continentes. Es jugable para cooperativo, construcción, carreras y supervivencia; para duelos exigentes se nota. Esto no se puede eliminar con ningún servidor gratis.

## Lo que construí
`servidor-cf/` = el **mismo** servidor del juego (`servidor/lobby.js` + `sim.js`) envuelto en un Worker + Durable Object. El Worker también **sirve el juego** (carpeta `www/`) en la misma dirección, así que con un solo despliegue tienes web + servidor.
- `/ws?accion=crear|unir|buscar&sala=ABCD&modo=coop` → WebSocket. `crear` genera el código; `unir` va al objeto de ese código; `buscar` (partida rápida) va a un objeto por modo.
- La partida rápida solo junta gente de **partida rápida** (esas salas no se pueden unir por código).
- El cliente, si la web se abrió desde el propio servidor, lo usa solo: no hay que escribir ninguna dirección.

## Verificado
- `servidor/test/remoto.js` (caja negra, 11 comprobaciones) **pasa contra `wrangler dev`** (motor `workerd` real, en local): crear sala, unirse con código, sala inexistente da error, chat entre dos clientes, estado a 19,5/s, ping, partida rápida.
- `servidor/test/prueba.js` (Node) sigue pasando.
- **NO verificado:** el despliegue real en tu cuenta de Cloudflare, la latencia entre países, ni dos teléfonos reales. Corre `node servidor/test/remoto.js https://TU-URL` cuando lo despliegues.

## Cómo desplegarlo (desde el teléfono, sin tarjeta)
1. Crea cuenta gratis en https://dash.cloudflare.com/sign-up
2. **Workers & Pages → Create → Import a repository** (Workers Builds) → conecta GitHub → elige `artifice`.
3. Ajustes de compilación: **Rama** `html-artifice` · **Directorio raíz** `servidor-cf` · **Comando de compilación** `npm install` · **Comando de despliegue** `npx wrangler deploy`.
4. Al terminar te da una dirección `https://artifice.TU-USUARIO.workers.dev`. Ábrela en el teléfono: ahí está el juego. Menú → EN LÍNEA → "Con un servidor propio" ya trae esa dirección.
5. Compruébalo: `https://artifice.TU-USUARIO.workers.dev/estado` debe mostrar `{"ok":true,...}`.
Alternativa en PC: `cd servidor-cf && npx wrangler login && npx wrangler deploy`.

Nunca me pegues tokens ni claves en el chat. Si algún día hace falta un token, va como secreto de GitHub.

> Despliegue: Cloudflare compila la rama `html-artifice` con `wrangler.jsonc` (raíz).
