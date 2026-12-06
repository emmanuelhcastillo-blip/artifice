/* ===== ARTÍFICE · servidor en Cloudflare (Workers + Durable Objects, plan gratis) =====
   Reutiliza la misma simulación y el mismo protocolo que servidor/ (Node): ../servidor/lobby.js y sim.js.
   - /ws?accion=crear|unir|buscar&sala=ABCD&modo=coop  → WebSocket
   - /estado → JSON de comprobación
   - cualquier otra ruta → el juego (carpeta www/) como archivos estáticos
   Una sala = un Durable Object con nombre = código de 4 letras (juegan en el mismo sitio, sin importar el país).
   La "partida rápida" usa un Durable Object por modo ("pub-<modo>") que aloja varias salas públicas. */
import { DurableObject } from 'cloudflare:workers';
import lobbyMod from '../servidor/lobby.js';
import simMod from '../servidor/sim.js';
const { crearLobby } = lobbyMod, { MODOS } = simMod;
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', TASA = 20;
const cabeceras = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/estado') return Response.json({ ok: true, version: 1, plataforma: 'cloudflare', hora: Date.now() }, { headers: cabeceras });
    if (u.pathname !== '/ws') return new Response('ARTÍFICE servidor activo', { status: 404, headers: cabeceras });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Se esperaba WebSocket', { status: 426, headers: cabeceras });
    const accion = u.searchParams.get('accion') || 'unir';
    const modo = MODOS[u.searchParams.get('modo')] ? u.searchParams.get('modo') : 'coop';
    let codigo = '', nombre;
    if (accion === 'buscar') nombre = 'pub-' + modo;
    else if (accion === 'volver') { // vuelve a la misma instancia: sala pública (pub-modo) o sala por código
      codigo = String(u.searchParams.get('sala') || '').toUpperCase().trim();
      if (!/^[A-Z2-9]{4}$/.test(codigo)) return new Response('Código no válido', { status: 400, headers: cabeceras });
      nombre = u.searchParams.get('pub') === '1' ? 'pub-' + modo : 'sala-' + codigo;
    } else {
      if (accion === 'crear') for (let i = 0; i < 4; i++) codigo += LETRAS[(Math.random() * LETRAS.length) | 0];
      else codigo = String(u.searchParams.get('sala') || '').toUpperCase().trim();
      if (!/^[A-Z2-9]{4}$/.test(codigo)) return new Response('Código no válido', { status: 400, headers: cabeceras });
      nombre = 'sala-' + codigo;
    }
    const h = new Headers(req.headers); h.set('X-Accion', accion); h.set('X-Codigo', codigo);
    return env.SALAS.getByName(nombre).fetch(new Request(req.url, { headers: h }));
  }
};

export class Salas extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.lobby = crearLobby({ maxSalas: 20, permitirCodigo: true });
    this.reloj = null; this.conex = 0;
  }
  async fetch(req) {
    const accion = req.headers.get('X-Accion') || 'unir', codigo = req.headers.get('X-Codigo') || '';
    const par = new WebSocketPair(), cli = par[0], srv = par[1];
    srv.accept(); this.conex++;
    const h = this.lobby.conectar(srv);
    let primero = true;
    srv.addEventListener('message', ev => {
      let raw = typeof ev.data === 'string' ? ev.data : '';
      if (primero) { // la acción y el código los decide el Worker, no el cliente
        primero = false;
        try { const m = JSON.parse(raw); if (m && m.t === 'hola') { m.accion = accion; if (codigo) m.sala = codigo; raw = JSON.stringify(m) } } catch (e) { }
      }
      h.mensaje(raw);
    });
    let cerrado = false;
    const cerrar = () => { if (cerrado) return; cerrado = true; h.cerrar(); if (--this.conex <= 0) { clearTimeout(this.espera); this.espera = setTimeout(() => { if (this.conex <= 0) this.parar() }, 40000) } };
    srv.addEventListener('close', cerrar); srv.addEventListener('error', cerrar);
    if (!this.reloj) this.reloj = setInterval(() => this.lobby.paso(), 1000 / TASA);
    return new Response(null, { status: 101, webSocket: cli });
  }
  parar() { if (this.reloj) { clearInterval(this.reloj); this.reloj = null } this.lobby.salas.clear(); this.conex = 0 }
}
