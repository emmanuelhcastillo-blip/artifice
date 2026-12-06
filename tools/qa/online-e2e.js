// Prueba de extremo a extremo del multijugador: dos jugadores (Chromium) contra el servidor local.
// Comprueba los arreglos del 6-dic: daño con el arma real, explosiones, aviso de acierto al tirador,
// teletransportes sin expulsión, mundos separados, reconexión y cero errores de JavaScript.
// Uso: node tools/qa/online-e2e.js   (sale con código 1 si algo falla)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { spawn } = require('child_process');
const espera = ms => new Promise(r => setTimeout(r, ms));
const ok = [], mal = [], errores = []; const check = (c, n) => { (c ? ok : mal).push(n); console.log((c ? '  ✔ ' : '  ✘ ') + n) };
const PUERTO = 25779;
(async () => {
  const srv = spawn('node', ['servidor/server.js'], { env: Object.assign({}, process.env, { PORT: String(PUERTO), QR: '0' }) }); await espera(1200);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const jugador = async (nombre, modo) => {
    const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true })).newPage();
    await p.addInitScript(([n, m, port]) => {
      localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] }));
      localStorage.setItem('art_net', JSON.stringify({ nombre: n, srv: 'localhost:' + port, modo: m, aspecto: 'policia', red: 'servidor', servicio: 1 }));
      const W = window.WebSocket; window.__rx = {};
      window.WebSocket = function (u, pr) { const w = new W(u, pr); window.__ws = w; w.addEventListener('message', ev => { try { const m = JSON.parse(ev.data); window.__rx[m.t] = (window.__rx[m.t] || 0) + 1; if (m.t === 'ev') for (const e of m.e) window.__rx['ev.' + e.t] = (window.__rx['ev.' + e.t] || 0) + 1 } catch (e) { } }); return w };
      window.WebSocket.prototype = W.prototype; window.WebSocket.OPEN = 1;
    }, [nombre, modo, PUERTO]);
    p.on('pageerror', e => errores.push('[' + nombre + '] ' + (e.stack || e.message).slice(0, 400)));
    await p.goto('http://localhost:' + PUERTO + '/'); await p.waitForFunction(() => typeof netPanel === 'function', null, { timeout: 120000 }); return p;
  };
  const entrar = async (A, B) => {
    await A.evaluate(() => netPanel()); await A.click('#nCrear'); await A.waitForFunction(() => NET.on && NET.sala, null, { timeout: 60000 });
    const sala = await A.evaluate(() => NET.sala); await B.evaluate(() => netPanel()); await B.fill('#nCod', sala); await B.click('#nUnir');
    await B.waitForFunction(() => NET.on, null, { timeout: 60000 }); await espera(1500); return sala;
  };
  // Ana apunta a Beto y dispara el arma indicada (espera un frame para que la cámara siga a P)
  const disparar = async (A, arma) => {
    await A.evaluate(a => { const it = makeItem(a, {}); giveItem(it); selectSlot(slots.indexOf(it)); const e = [...NET.ents.values()][0]; P.yaw = Math.atan2(-(e.x - P.x), -(e.z - P.z)); P.pitch = Math.atan2(e.y + 1.1 - (P.y + 1.6), Math.hypot(e.x - P.x, e.z - P.z)) }, arma);
    await espera(450); await A.evaluate(() => shoot(slots[sel].gun, slots[sel])); await espera(900);
  };

  const A = await jugador('Ana', 'muerte'), B = await jugador('Beto', 'muerte');
  const sala = await entrar(A, B);
  check(/^[A-Z2-9]{4}$/.test(sala), 'sala creada y Beto unido (' + sala + ')');
  check(await A.evaluate(() => NET.token && NET.token.length > 10), 'la bienvenida trae token de reconexión');
  // 1) daño con el arma real (francotirador) y aviso de acierto al tirador
  await B.evaluate(() => { P.x = 22; P.z = 12; P.y = 0 }); await A.evaluate(() => { P.x = 22; P.z = 24; P.y = 0 }); await espera(1200);
  let hp0 = await B.evaluate(() => P.hp), golpeA0 = await A.evaluate(() => window.__rx['ev.golpe'] || 0);
  await disparar(A, 'francotirador'); let hp1 = await B.evaluate(() => P.hp);
  check(hp1 < hp0 - 50, 'francotirador hace daño de francotirador (' + hp0 + ' → ' + hp1 + ')');
  check((await A.evaluate(() => window.__rx['ev.golpe'] || 0)) > golpeA0, 'el tirador recibe el aviso de impacto');
  // 2) bazuca: explosión con daño de área (antes el servidor la trataba como pistola sin área)
  await espera(4500); hp0 = await B.evaluate(() => P.hp); const boom0 = await A.evaluate(() => window.__rx['ev.boom'] || 0);
  await disparar(A, 'bazuca'); hp1 = await B.evaluate(() => P.hp);
  check((await A.evaluate(() => window.__rx['ev.boom'] || 0)) > boom0, 'la bazuca explota en el servidor (evento boom)');
  check(hp1 < hp0, 'la explosión hiere a Beto (' + hp0 + ' → ' + hp1 + ')');
  // 3) teletransporte de 300 m en modo competitivo: se corrige, pero NO expulsa ni acumula avisos
  await espera(4500);
  const exp0 = await B.evaluate(() => window.__rx.expulsado || 0);
  for (let i = 0; i < 12; i++) { await B.evaluate(() => { P.x += 300 }); await espera(250) }
  await espera(800);
  check((await B.evaluate(() => window.__rx.expulsado || 0)) === exp0 && await B.evaluate(() => NET.on), '12 teletransportes no expulsan a un jugador honesto');
  // 4) mundos: si Beto está en otro mundo, Ana no lo ve
  await B.evaluate(() => enterWorld(3, true)); await espera(1500);
  check(await A.evaluate(() => [...NET.ents.values()][0]?.netVivo === 0), 'jugador en otro mundo queda oculto para los demás');
  await B.evaluate(() => enterWorld(0, true)); await espera(1500);
  check(await A.evaluate(() => [...NET.ents.values()][0]?.netVivo === 1), 'al volver a la Tierra se le ve otra vez');
  // 5) reconexión: se corta la conexión de Beto y vuelve a la misma sala con el mismo id
  const idB = await B.evaluate(() => NET.id);
  await B.evaluate(() => window.__ws.close()); await espera(300);
  check(await B.evaluate(() => NET.reconectando === true), 'al cortarse muestra «Reconectando…» en vez de salir');
  await B.waitForFunction(() => NET.on && !NET.reconectando, null, { timeout: 15000 }).catch(() => { });
  check(await B.evaluate(id => NET.on && NET.id === id && !NET.reconectando, idB), 'vuelve a la sala con el mismo jugador');
  await espera(1200);
  check(await A.evaluate(() => NET.tabla.length === 2), 'Ana sigue viendo a 2 jugadores');
  // 6) salir de verdad avisa al servidor al instante (no deja un fantasma 25 s)
  await B.evaluate(() => netSalir(true)); await espera(900);
  check(await A.evaluate(() => NET.tabla.length === 1), 'al pulsar SALIR el jugador desaparece al instante');
  // 7) modo cooperativo: teletransporte (portal) aceptado sin corrección
  const C = await jugador('Caro', 'coop'), D = await jugador('Dani', 'coop'); await entrar(C, D);
  const corr0 = await D.evaluate(() => window.__rx.corr || 0); await D.evaluate(() => { P.x += 400 }); await espera(1200);
  check((await D.evaluate(() => window.__rx.corr || 0)) === corr0, 'cooperativo: un portal de 400 m no provoca tirón');
  check(errores.length === 0, 'cero errores de JavaScript' + (errores.length ? ': ' + errores.slice(0, 3).join(' | ') : ''));
  fs.mkdirSync('docs/auditoria-2', { recursive: true });
  fs.writeFileSync('docs/auditoria-2/online-e2e.json', JSON.stringify({ fecha: new Date().toISOString(), ok, mal, errores }, null, 1));
  console.log('\nOK ' + ok.length + ' · FALLAN ' + mal.length);
  await b.close(); srv.kill(); process.exit(mal.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
