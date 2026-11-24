// Prueba online de punta a punta: arranca el servidor local y dos jugadores en Chromium (crear sala + unirse por código).
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { spawn } = require('child_process');
const out = path.resolve('docs/capturas/fase4'); fs.mkdirSync(out, { recursive: true }); const log = [], info = {};
(async () => {
  const srv = spawn('node', ['servidor/server.js'], { env: Object.assign({}, process.env, { PORT: '25777', QR: '0' }) }); srv.stdout.on('data', d => log.push('[srv] ' + String(d).trim()));
  await new Promise(r => setTimeout(r, 1200));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const jugador = async (nombre) => { const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true })).newPage();
    await p.addInitScript(n => { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })); localStorage.setItem('art_net', JSON.stringify({ nombre: n, srv: 'localhost:25777', modo: 'muerte', aspecto: 'policia' })) }, nombre);
    p.on('pageerror', e => log.push('[' + nombre + ' pageerror] ' + e.message.slice(0, 200)));
    await p.goto('http://localhost:25777/'); await p.waitForFunction(() => typeof netPanel === 'function', null, { timeout: 120000 }); return p };
  const A = await jugador('Ana'), B = await jugador('Beto');
  await A.evaluate(() => netPanel()); await A.waitForTimeout(500); await A.screenshot({ path: path.join(out, '01-panel-en-linea.jpg'), type: 'jpeg', quality: 78 });
  await A.click('#nCrear'); await A.waitForFunction(() => NET.on && NET.sala, null, { timeout: 60000 }); const sala = await A.evaluate(() => NET.sala); info.sala = sala;
  await B.evaluate(() => netPanel()); await B.fill('#nCod', sala); await B.click('#nUnir'); await B.waitForFunction(() => NET.on, null, { timeout: 60000 });
  // colocar a Beto delante de Ana para la captura
  await B.evaluate(() => { P.x = 22; P.z = 14; P.y = 0 }); await A.evaluate(() => { P.x = 22; P.z = 22; P.yaw = 0; P.pitch = -.05 });
  await A.waitForTimeout(4000);
  info.anaVe = await A.evaluate(() => ({ jugadores: NET.tabla.length, remotos: [...NET.ents.values()].map(e => ({ n: e.name, x: +e.x.toFixed(1), z: +e.z.toFixed(1) })), rtt: NET.rtt | 0 }));
  await A.screenshot({ path: path.join(out, '02-ana-ve-a-beto.jpg'), type: 'jpeg', quality: 78 });
  // Ana dispara a Beto: el daño lo decide el servidor
  const hp0 = await B.evaluate(() => P.hp);
  await A.evaluate(() => { const it = makeItem('francotirador', {}); giveItem(it); selectSlot(slots.indexOf(it)); const e = [...NET.ents.values()][0]; P.yaw = Math.atan2(-(e.x - P.x), -(e.z - P.z)); P.pitch = Math.atan2(e.y + 1 - (P.y + 1.6), Math.hypot(e.x - P.x, e.z - P.z)); });
  await A.evaluate(() => { const g = slots[sel].gun; shoot(g, slots[sel]) }); await B.waitForTimeout(1500);
  info.vidaBeto = { antes: hp0, despues: await B.evaluate(() => P.hp) };
  // chat rápido y objeto creado por texto que se reparte
  await A.evaluate(() => NET.ws.send(JSON.stringify({ t: 'chat', r: 0 }))); await A.evaluate(() => { G.energy = 100; requestCreate('espada de fuego') });
  await A.waitForFunction(() => !creating, null, { timeout: 90000 }).catch(() => log.push('creación lenta'));
  await B.waitForTimeout(2500); info.betoRecibe = await B.evaluate(() => ({ chat: NET.chat.map(c => c.t), slots: slots.map(s => s && s.name) }));
  await B.evaluate(() => netTabla()); await B.waitForTimeout(500); await B.screenshot({ path: path.join(out, '03-beto-lista-y-chat.jpg'), type: 'jpeg', quality: 78 });
  fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ info, log }, null, 1)); console.log(JSON.stringify({ info, log }, null, 1));
  await b.close(); srv.kill();
})();
