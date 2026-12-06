'use strict';
/* Prueba de caja negra contra un servidor ya encendido (Node local, wrangler dev o Cloudflare real):
   node test/remoto.js https://tu-juego.workers.dev   (o http://localhost:8787) */
const WebSocket = require('ws');
// detrás de un proxy (contenedores, oficinas): usa HTTPS_PROXY si existe
let agente; try { const px = process.env.HTTPS_PROXY || process.env.https_proxy; if (px) { const { HttpsProxyAgent } = require(process.env.PROXY_AGENT || 'https-proxy-agent'); agente = new HttpsProxyAgent(px) } } catch (e) { }
const base = (process.argv[2] || 'http://localhost:8787').replace(/\/$/, '');
const wsb = base.replace(/^http/, 'ws');
let fallos = 0; const ok = (c, t) => { console.log((c ? '  OK  ' : ' FALLA ') + t); if (!c) fallos++ };
function cli(acc, sala, modo = 'coop') {
  return new Promise((res, rej) => {
    const ws = new WebSocket(wsb + '/ws?accion=' + acc + '&sala=' + (sala || '') + '&modo=' + modo, agente ? { agent: agente } : undefined), c = { ws, msgs: [], t0: Date.now() };
    ws.on('open', () => ws.send(JSON.stringify({ t: 'hola', v: 1, accion: acc, sala: sala || '', modo, nombre: 'T' + acc })));
    ws.on('message', d => { const m = JSON.parse(d); c.msgs.push(m); if (m.t === 'bienvenida' && !c.bien) { c.bien = m; res(c) } if (m.t === 'error' && !c.bien) res(c) });
    ws.on('error', rej); setTimeout(() => res(c), 8000);
  });
}
const esp = (c, f, ms = 4000) => new Promise(r => { const t0 = Date.now(), i = setInterval(() => { const m = c.msgs.find(f); if (m || Date.now() - t0 > ms) { clearInterval(i); r(m) } }, 30) });
(async () => {
  const e = await (await fetch(base + '/estado')).json(); ok(e.ok === true, '/estado responde');
  const a = await cli('crear'); ok(a.bien, 'A crea sala'); const cod = a.bien && (a.bien.sala || a.bien.codigo); ok(/^[A-Z2-9]{4}$/.test(cod || ''), 'código de 4 letras: ' + cod);
  const b = await cli('unir', cod); ok(b.bien, 'B se une con el código'); 
  const x = await cli('unir', 'ZZZZ'); ok(!x.bien && x.msgs.some(m => m.t === 'error'), 'sala inexistente da error claro');
  a.ws.send(JSON.stringify({ t: 'chat', txt: 'hola desde A' }));
  const ch = await esp(b, m => m.t === 'chat' || (m.t === 'ev' && /hola desde A/.test(JSON.stringify(m)))); ok(!!ch, 'B recibe el chat de A');
  let t0 = Date.now(); const st = await esp(b, m => m.t === 'estado' || m.t === 's' || m.t === 'snap'); ok(!!st, 'B recibe estado del servidor (tipo ' + (st && st.t) + ')');
  const n0 = b.msgs.length; await new Promise(r => setTimeout(r, 2000)); const hz = (b.msgs.length - n0) / 2; ok(hz > 8, 'tasa de mensajes ' + hz.toFixed(1) + '/s (esperado ~20)');
  const p = Date.now(); b.ws.send(JSON.stringify({ t: 'ping', c: 7, rtt: 0 })); const pg = await esp(b, m => m.t === 'pong' && m.c === 7); ok(!!pg, 'ping/pong ' + (Date.now() - p) + ' ms');
  const r = await cli('buscar', '', 'muerte'); ok(r.bien, 'partida rápida entra en sala pública');
  const r2 = await cli('buscar', '', 'muerte'); ok(r2.bien && r.bien && (r2.bien.sala || r2.bien.codigo) === (r.bien.sala || r.bien.codigo), 'segunda búsqueda cae en la misma sala');
  for (const c of [a, b, r, r2]) try { c.ws.close() } catch (e) { }
  console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTODO OK'); process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2) });
