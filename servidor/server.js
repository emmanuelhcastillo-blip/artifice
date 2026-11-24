'use strict';
/* ===== ARTÍFICE · servidor de salas =====
   node server.js            → puerto 2567 (o $PORT)
   Funciona igual en una PC, en Termux (Android) o en Fly.io / Render / Railway.
   - WebSocket en /ws  ·  estado en /estado  ·  QR para unirse en /qr.svg
   - Si existe ../www, también sirve el juego por HTTP (otros en tu Wi-Fi pueden jugar desde el navegador). */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { WebSocketServer } = require('ws');
const { Sala, MODOS } = require('./sim');

const PORT = +process.env.PORT || 2567, TASA = 20, MAX_SALAS = +process.env.MAX_SALAS || 50;
const WWW = process.env.WWW || path.join(__dirname, '..', 'www');
const salas = new Map();
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function codigoNuevo() { let c; do { c = ''; for (let i = 0; i < 4; i++) c += LETRAS[(Math.random() * LETRAS.length) | 0] } while (salas.has(c)); return c }
function ipsLocales() { const r = []; for (const l of Object.values(os.networkInterfaces())) for (const a of l || []) if (a.family === 'IPv4' && !a.internal) r.push(a.address); return r }

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (u.pathname === '/estado') {
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ ok: true, version: 1, salas: [...salas.values()].map(s => ({ codigo: s.publica ? s.codigo : '????', modo: s.modo, jugadores: s.jug.size, max: s.max })), ips: ipsLocales(), puerto: PORT }));
  }
  if (u.pathname === '/qr.svg') {
    try {
      const QR = require('qrcode'); const ip = u.searchParams.get('ip') || ipsLocales()[0] || 'localhost';
      const txt = 'artifice://' + ip + ':' + PORT + '/' + (u.searchParams.get('sala') || '');
      res.setHeader('Content-Type', 'image/svg+xml'); return res.end(await QR.toString(txt, { type: 'svg', margin: 1 }));
    } catch (e) { res.statusCode = 500; return res.end('sin qrcode') }
  }
  // juego estático (opcional)
  let f = path.normalize(path.join(WWW, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
  if (!f.startsWith(path.normalize(WWW))) { res.statusCode = 403; return res.end() }
  fs.readFile(f, (err, buf) => { if (err) { res.statusCode = 404; return res.end('ARTÍFICE servidor activo') } res.setHeader('Content-Type', TIPOS[path.extname(f)] || 'application/octet-stream'); res.end(buf) });
});

const wss = new WebSocketServer({ server: srv, path: '/ws', maxPayload: 64 * 1024 });
wss.on('connection', (ws, req) => {
  let sala = null, j = null, cuenta = 0, ventana = Date.now();
  const enviar = m => { try { ws.send(JSON.stringify(m)) } catch (e) { } };
  ws.on('message', raw => {
    // anti-inundación: máx. 60 mensajes/segundo por conexión
    const now = Date.now(); if (now - ventana > 1000) { ventana = now; cuenta = 0 } if (++cuenta > 60) return;
    let m; try { m = JSON.parse(raw) } catch (e) { return }
    if (!m || typeof m.t !== 'string') return;
    if (!j) {
      if (m.t !== 'hola') return;
      if (m.v !== 1) return enviar({ t: 'error', txt: 'Versión distinta: actualiza el juego' });
      const modo = MODOS[m.modo] ? m.modo : 'coop';
      if (m.accion === 'unir') {
        sala = salas.get(String(m.sala || '').toUpperCase().trim());
        if (!sala) return enviar({ t: 'error', txt: 'No existe la sala ' + String(m.sala || '').slice(0, 6) });
      } else if (m.accion === 'buscar') {
        sala = [...salas.values()].find(s => s.publica && s.modo === modo && !s.lleno() && !s.fin) || null;
      }
      if (!sala) {
        if (salas.size >= MAX_SALAS) return enviar({ t: 'error', txt: 'Servidor lleno, prueba más tarde' });
        sala = new Sala(codigoNuevo(), modo, { publica: m.privada !== true, max: Math.min(16, Math.max(2, m.max | 0 || 8)) }); salas.set(sala.codigo, sala);
      }
      if (sala.lleno()) return enviar({ t: 'error', txt: 'La sala está llena' });
      j = sala.unir(ws, m); enviar(sala.bienvenida(j)); return;
    }
    switch (m.t) {
      case 'in': sala.entrada(j, m); break;
      case 'tiro': sala.disparo(j, m); break;
      case 'crear': sala.crear(j, m); break;
      case 'bloque': sala.bloque(j, m); break;
      case 'chat': sala.chat(j, m); break;
      case 'ping': enviar({ t: 'pong', c: m.c }); if (+m.rtt >= 0) j.ping = Math.min(1000, +m.rtt); break;
    }
  });
  ws.on('close', () => { if (sala && j) sala.salir(j) });
  ws.on('error', () => { });
});

let ult = Date.now();
setInterval(() => {
  const now = Date.now(), dt = Math.min(.2, (now - ult) / 1000); ult = now;
  for (const s of salas.values()) { if (s.jug.size) s.paso(dt); else if (s.vacioDesde && now - s.vacioDesde > 60000) salas.delete(s.codigo) }
}, 1000 / TASA);

srv.listen(PORT, '0.0.0.0', () => {
  const ips = ipsLocales();
  console.log('ARTÍFICE · servidor listo en el puerto ' + PORT + ' (' + TASA + ' ticks/s)');
  for (const ip of ips) console.log('  En tu Wi-Fi: escribe en el juego  ' + ip + ':' + PORT);
  if (process.env.QR !== '0' && ips[0]) try { require('qrcode').toString(ips[0] + ':' + PORT, { type: 'terminal', small: true }, (e, s) => !e && console.log(s)) } catch (e) { }
});
module.exports = { srv, salas };
