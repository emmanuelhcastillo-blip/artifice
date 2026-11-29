// Fila de personas de todos los oficios dentro del juego, para ver variedad, proporciones y postura reales.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = path.resolve(process.argv[2] || 'www/index.html'), out = path.resolve(process.argv[3] || 'docs/capturas/auditoria'); fs.mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto('file://' + html); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('train')); await p.waitForTimeout(3000);
 const r = await p.evaluate(() => { for (const e of ents) e.dead = true; ents.length = 0; document.querySelectorAll('#hud,#touch,#slots,#mis,#toast').forEach(e => e.style.visibility = 'hidden');
  for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() }
  P.x = 22; P.z = 22; P.y = 0; P.yaw = 0; P.pitch = .03; const ids = Object.keys(JOBS), n = []; let q = 0;
  for (let row = 0; row < 2; row++) for (let c = 0; c < 6; c++) { const id = ids[q++ % ids.length]; try { const e = spawnCiv(id, P.x - 7.5 + c * 3, P.z - 6 - row * 4.5, {}); e.stay = true; e.yaw = 0; e.tx = e.x; e.tz = e.z; e.spd = 0; e.wait = 999; n.push(id) } catch (x) { n.push(id + '!') } } return n });
 await p.waitForTimeout(2500); await p.screenshot({ path: path.join(out, 'gente.jpg'), type: 'jpeg', quality: 82, timeout: 120000 }); console.log(r.join(','), 'errores', errs); await b.close() })();
