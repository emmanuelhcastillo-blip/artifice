// Servidor estático mínimo para las pruebas (los modelos se cargan con fetch, que no funciona desde file://).
const http = require('http'), fs = require('fs'), path = require('path');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.m3d': 'application/octet-stream' };
function servir(raiz, puerto = 0) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(raiz, u === '/' ? 'index.html' : u); if (!f.startsWith(raiz)) { r.statusCode = 403; return r.end() }
  fs.readFile(f, (e, b) => { if (e) { r.statusCode = 404; return r.end() } r.setHeader('Content-Type', T[path.extname(f)] || 'application/octet-stream'); r.end(b) }) }); s.listen(puerto, '127.0.0.1', () => res({ url: 'http://127.0.0.1:' + s.address().port + '/', cerrar: () => s.close() })) }) }
module.exports = { servir };
