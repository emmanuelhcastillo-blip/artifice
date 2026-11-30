// Sala "con amigos" (sin servidor): Ana es anfitriona, Beto entra con el código. Conexión directa WebRTC; solo el servicio de encuentro de PeerJS es local.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const { PeerServer } = require(path.join(__dirname, 'p2p', 'node_modules', 'peer'));
const out = path.resolve('docs/capturas/p2p'); fs.mkdirSync(out, { recursive: true }); const info = {}, log = [];
(async () => { const ps = PeerServer({ port: 9100, path: '/', host: '0.0.0.0' }); const srv = await servir(path.resolve('www'));
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
 const jug = async nombre => { const ctx = await b.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.addInitScript(n => { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })); localStorage.setItem('art_net', JSON.stringify({ nombre: n, red: 'amigos', modo: 'muerte', aspecto: 'policia' })); window.__evs = []; window.PEER_CFG = { host: '127.0.0.1', port: 9100, path: '/', secure: false, config: { iceServers: [] } } }, nombre);
  p.on('pageerror', e => log.push('[' + nombre + ' pageerror] ' + e.message.slice(0, 200))); await p.goto(srv.url); await p.waitForFunction(() => document.querySelectorAll('#mm button').length > 0, null, { timeout: 240000 }); return p };
 const [A, B] = [await jug('Ana'), await jug('Beto')];
 await A.evaluate(() => netPanel()); await A.waitForTimeout(400); info.panelAmigos = await A.evaluate(() => ({ red: document.querySelector('#nRed').value, servidorOculto: document.querySelector('#nSrvL').style.display === 'none', rapidaOculta: document.querySelector('#nRap').style.display === 'none' }));
 await A.screenshot({ path: path.join(out, '01-panel-con-amigos.jpg'), type: 'jpeg', quality: 80 });
 await A.click('#nCrear'); await A.waitForFunction(() => NET.on && NET.sala, null, { timeout: 90000 }); const sala = await A.evaluate(() => NET.sala); info.sala = sala; info.transporteAna = await A.evaluate(() => NET.url);
 await B.evaluate(() => netPanel()); await B.fill('#nCod', sala); await B.click('#nUnir'); await B.waitForFunction(() => NET.on, null, { timeout: 90000 }).catch(async () => { info.betoEstado = await B.evaluate(() => document.querySelector('#nEst') && document.querySelector('#nEst').textContent) });
 info.betoEntro = await B.evaluate(() => !!NET.on);
 if (info.betoEntro) {
  await B.evaluate(() => { P.x = 22; P.z = 14; P.y = 0 }); await A.evaluate(() => { P.x = 22; P.z = 22; P.yaw = 0 }); await A.waitForTimeout(3500);
  info.anaVe = await A.evaluate(() => ({ jugadores: NET.tabla.length, remotos: [...NET.ents.values()].map(e => ({ n: e.name, x: +e.x.toFixed(1), z: +e.z.toFixed(1) })) }));
  info.betoVe = await B.evaluate(() => ({ jugadores: NET.tabla.length, remotos: [...NET.ents.values()].map(e => e.name) }));
  const hp0 = await B.evaluate(() => P.hp); await A.evaluate(() => { const it = makeItem('francotirador', {}); giveItem(it); selectSlot(slots.indexOf(it)); const e = [...NET.ents.values()][0]; P.yaw = Math.atan2(-(e.x - P.x), -(e.z - P.z)); P.pitch = Math.atan2(e.y + 1 - (P.y + 1.6), Math.hypot(e.x - P.x, e.z - P.z)) });
  await A.evaluate(() => shoot(slots[sel].gun, slots[sel])); await B.waitForTimeout(2000); info.vidaBeto = { antes: hp0, despues: await B.evaluate(() => P.hp) };
  await B.evaluate(() => { const f = netEv; netEv = function (e) { window.__evs.push(e.t); return f(e) } }); await A.evaluate(() => { window.__envio = performance.now(); NET.ws.send(JSON.stringify({ t: 'chat', r: 0 })) });
  for (let k = 0; k < 20 && !(await B.evaluate(() => NET.chat.length)); k++) await B.waitForTimeout(500); info.chatBeto = await B.evaluate(() => NET.chat.map(c => c.t)); info.eventosBeto = await B.evaluate(() => window.__evs.slice(-12)); info.chatAnfitrion = await A.evaluate(() => NET.chat.map(c => c.t));
  await A.screenshot({ path: path.join(out, '02-ana-anfitriona.jpg'), type: 'jpeg', quality: 80 }); await B.screenshot({ path: path.join(out, '03-beto-invitado.jpg'), type: 'jpeg', quality: 80 }) }
 // un tercero con un código que no existe
 const C = await jug('Carla'); await C.evaluate(() => netPanel()); await C.fill('#nCod', 'ZZZZ'); await C.click('#nUnir'); await C.waitForTimeout(18000); info.salaInexistente = await C.evaluate(() => document.querySelector('#nEst').textContent);
 console.log(JSON.stringify({ info, log }, null, 1)); fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ info, log }, null, 1)); await b.close(); srv.cerrar(); ps.close && ps.close(); process.exit(0) })();
