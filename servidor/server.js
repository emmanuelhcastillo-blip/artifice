'use strict';
/* ===== ARTÍFICE · servidor de salas =====
   node server.js            → puerto 2567 (o $PORT)
   Funciona igual en una PC, en Termux (Android) o en Fly.io / Render / Railway.
   - WebSocket en /ws  ·  estado en /estado  ·  QR para unirse en /qr.svg
   - Si existe ../www, también sirve el juego por HTTP (otros en tu Wi-Fi pueden jugar desde el navegador). */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { WebSocketServer } = require('ws');
const { crearLobby } = require('./lobby');

const PORT = +process.env.PORT || 2567, TASA = 20, MAX_SALAS = +process.env.MAX_SALAS || 50;
const WWW = process.env.WWW || path.join(__dirname, '..', 'www');

function ipsLocales() { const r = []; for (const l of Object.values(os.networkInterfaces())) for (const a of l || []) if (a.family === 'IPv4' && !a.internal) r.push(a.address); return r }

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (u.pathname === '/estado') {
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ ok: true, version: 1, revision: process.env.RENDER_GIT_COMMIT || undefined, salas: [...salas.values()].map(s => ({ codigo: s.publica ? s.codigo : '????', modo: s.modo, jugadores: s.jug.size, max: s.max })), ips: ipsLocales(), puerto: PORT }));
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

const lobby = crearLobby({ maxSalas: MAX_SALAS });
const salas = lobby.salas;
const wss = new WebSocketServer({ server: srv, path: '/ws', maxPayload: 64 * 1024 });
wss.on('connection', ws => {
  const h = lobby.conectar(ws);
  ws.on('message', raw => h.mensaje(raw));
  ws.on('close', () => h.cerrar());
  ws.on('error', () => { });
});
setInterval(() => lobby.paso(), 1000 / TASA);

srv.listen(PORT, '0.0.0.0', () => {
  const ips = ipsLocales();
  console.log('ARTÍFICE · servidor listo en el puerto ' + PORT + ' (' + TASA + ' ticks/s)');
  for (const ip of ips) console.log('  En tu Wi-Fi: escribe en el juego  ' + ip + ':' + PORT);
  if (process.env.QR !== '0' && ips[0]) try { require('qrcode').toString(ips[0] + ':' + PORT, { type: 'terminal', small: true }, (e, s) => !e && console.log(s)) } catch (e) { }
});
module.exports = { srv, salas };
