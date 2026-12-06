// Auditoría del multijugador con dos jugadores reales (Chromium) contra el servidor local.
// Mide: armas que el servidor reconoce, cadencia perdida, correcciones por velocidad/caída, vehículos remotos, mundos, avisos al tirador.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { spawn } = require('child_process');
const { ARMAS } = require('../../servidor/sim.js');
const out = path.resolve('docs/auditoria-2'); fs.mkdirSync(out, { recursive: true }); const R = { log: [] };
const espera = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = spawn('node', ['servidor/server.js'], { env: Object.assign({}, process.env, { PORT: '25778', QR: '0' }) }); await espera(1200);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const jugador = async (nombre, modo) => { const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true })).newPage();
    await p.addInitScript(([n, m]) => { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })); localStorage.setItem('art_net', JSON.stringify({ nombre: n, srv: 'localhost:25778', modo: m, aspecto: 'policia', red: 'servidor' }))
      // espía de mensajes recibidos
      const W = window.WebSocket; window.__rx = {}; window.WebSocket = function (u, p) { const w = new W(u, p); w.addEventListener('message', ev => { try { const m = JSON.parse(ev.data); window.__rx[m.t] = (window.__rx[m.t] || 0) + 1; if (m.t === 'ev') for (const e of m.e) window.__rx['ev.' + e.t] = (window.__rx['ev.' + e.t] || 0) + 1 } catch (e) { } }); return w }; window.WebSocket.prototype = W.prototype; window.WebSocket.OPEN = 1 }, [nombre, modo]);
    p.on('pageerror', e => R.log.push('[' + nombre + '] ' + e.message.slice(0, 160)));
    await p.goto('http://localhost:25778/'); await p.waitForFunction(() => typeof netPanel === 'function', null, { timeout: 120000 }); return p };
  const A = await jugador('Ana', 'muerte'), B = await jugador('Beto', 'muerte');
  // 1) Armas: cuántas reconoce el servidor y cuántos disparos por segundo se pierden por el antitrampas de cadencia
  R.armas = await A.evaluate(srvArmas => {
    const ids = Object.keys(BASES).filter(k => BASES[k].k === 'weapon'); const filas = [];
    for (const id of ids) { let it; try { it = makeItem(id, {}) } catch (e) { continue } const g = it.gun || {}; const base = it.id || id;
      const clave = g.proj === 'melee' ? 'melee' : srvArmas[base] ? base : 'creado';
      const cadLocal = g.rate ? g.rate : g.cd ? 1 / g.cd : null; filas.push({ id, nombre: BASES[id].n, proj: g.proj || '?', srv: clave, reconocida: !!srvArmas[base] || g.proj === 'melee', cadLocal, cadSrv: srvArmas[clave].cad, dmgSrv: srvArmas[clave].dmg }) }
    return filas }, Object.fromEntries(Object.entries(ARMAS).map(([k, v]) => [k, v])));
  // 2) sala: A crea, B se une
  await A.evaluate(() => netPanel()); await A.click('#nCrear'); await A.waitForFunction(() => NET.on && NET.sala, null, { timeout: 60000 });
  const sala = await A.evaluate(() => NET.sala); await B.evaluate(() => netPanel()); await B.fill('#nCod', sala); await B.click('#nUnir'); await B.waitForFunction(() => NET.on, null, { timeout: 60000 });
  await espera(2000);
  // 3) caída desde un techo: ¿el servidor corrige (tirón) a un jugador honesto?
  const c0 = await B.evaluate(() => window.__rx.corr || 0); await B.evaluate(() => { P.x = 22; P.z = 22; P.y = 60; P.vy = 0 }); await espera(5000);
  R.caida = { correcciones: (await B.evaluate(() => window.__rx.corr || 0)) - c0, yFinal: await B.evaluate(() => +P.y.toFixed(1)) };
  // 4) vehículo rápido: B sube a un vehículo y lo movemos a 90 m/s (un deportivo/avión del juego) durante 4 s
  const c1 = await B.evaluate(() => window.__rx.corr || 0);
  R.vehiculo = await B.evaluate(async () => { const v = vehs.find(v => v && !v.dead) || null; if (!v) return { sinVehiculo: true }; const it = v.it || {}; return { nombre: it.name, vmaxJuego: (it.st && (it.st.vmax || it.st.top || it.st.speed)) || null } });
  await B.evaluate(() => { const v = vehs.find(v => v && !v.dead); if (v) { P.veh = v } window.__mov = setInterval(() => { P.x += 90 * .05; }, 50) }); await espera(4000); await B.evaluate(() => clearInterval(window.__mov));
  R.vehiculo.correccionesA90 = (await B.evaluate(() => window.__rx.corr || 0)) - c1;
  R.vehiculo.anaVeABetoComo = await A.evaluate(() => { const e = [...NET.ents.values()][0]; return e ? { item: e.it && e.it.id, netVeh: e.netVeh || 0, dibujaVehiculo: !!e.netVeh } : null });
  await B.evaluate(() => { P.veh = null; P.x = 22; P.z = 14; P.y = 0 }); await espera(1500);
  // 5) disparo de Ana a Beto: ¿Ana recibe confirmación de impacto?
  await A.evaluate(() => { P.x = 22; P.z = 22; P.y = 0 }); await espera(800);
  const rxA0 = await A.evaluate(() => JSON.stringify(window.__rx)); const hp0 = await B.evaluate(() => P.hp);
  await A.evaluate(() => { const it = makeItem('francotirador', {}); giveItem(it); selectSlot(slots.indexOf(it)); const e = [...NET.ents.values()][0]; P.yaw = Math.atan2(-(e.x - P.x), -(e.z - P.z)); P.pitch = Math.atan2(e.y + 1 - (P.y + 1.6), Math.hypot(e.x - P.x, e.z - P.z)); const g = slots[sel].gun; shoot(g, slots[sel]) });
  await espera(1500); R.disparo = { vidaBetoAntes: hp0, vidaBetoDespues: await B.evaluate(() => P.hp), eventosQueRecibeAna: [JSON.parse(rxA0), await A.evaluate(() => window.__rx)] };
  await A.screenshot({ path: path.join(out, 'online-ana.jpg'), type: 'jpeg', quality: 75 }); await B.screenshot({ path: path.join(out, 'online-beto.jpg'), type: 'jpeg', quality: 75 });
  fs.writeFileSync(path.join(out, 'online.json'), JSON.stringify(R, null, 1));
  const rec = R.armas.filter(a => a.reconocida).length; console.log('armas', R.armas.length, 'reconocidas por el servidor', rec);
  console.log(JSON.stringify({ caida: R.caida, vehiculo: R.vehiculo, disparo: { antes: R.disparo.vidaBetoAntes, despues: R.disparo.vidaBetoDespues }, errores: R.log }, null, 1));
  await b.close(); srv.kill();
})().catch(e => { console.error(e); process.exit(1) });
