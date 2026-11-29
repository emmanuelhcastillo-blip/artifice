// Coches de la biblioteca dentro del juego (a través de makeVeh, como los verá el jugador).
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const out = path.resolve(process.argv[2] || 'docs/capturas/modelos-reales/vehiculos.jpg'); fs.mkdirSync(path.dirname(out), { recursive: true });
(async () => { const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] }))); await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('train')); await p.waitForTimeout(3000);
 const r = await p.evaluate(() => { for (const e of ents) e.dead = true; ents.length = 0; vehs.length = 0; document.querySelectorAll('#hud,#touch,#slots,#mis,#toast').forEach(e => e.style.visibility = 'hidden'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() }
  P.x = 22; P.z = 30; P.y = 0; P.yaw = 0; P.pitch = .06; const ids = ['patrulla', 'taxi', 'ambulancia', 'auto', 'jeep', 'camion'].filter(i => BASES[i]), res = [];
  ids.forEach((id, i) => { const it = ensureMeshes(makeItem(id, {})); const v = makeVeh(it, P.x - 11 + (i % 3) * 7.5, P.z - 12 - ((i / 3) | 0) * 9, Math.PI, { pop: 1 }); v.pop = 1; vehs.push(v); res.push(id + '→' + g3MapaVeh(it)) }); return res });
 console.log(r.join(' ')); await p.waitForTimeout(6000); await p.screenshot({ path: out, type: 'jpeg', quality: 84, timeout: 120000 }); console.log('errores', errs.slice(0, 4)); await b.close(); srv.cerrar() })();
