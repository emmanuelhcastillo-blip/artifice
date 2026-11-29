// Captura cada planeta (y la Tierra) en el juego para comprobar que se ven distintos y no vacíos.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = path.resolve(process.argv[2] || 'www/index.html'), out = path.resolve(process.argv[3] || 'docs/capturas/auditoria'); fs.mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto('file://' + html); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('open')); await p.waitForTimeout(4000); const res = [];
 for (let w = 0; w < 6; w++) { await p.evaluate(w => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } enterWorld(w); P.yaw = .6; P.pitch = -.08 }, w); await p.waitForTimeout(4500);
  const info = await p.evaluate(() => ({ mundo: WORLD.n, chunks: chunks.size, tri: [...chunks.values()].reduce((s, c) => s + (c.walls ? c.walls.count / 3 : 0) + (c.plain ? c.plain.count / 3 : 0), 0) | 0, boxes: [...chunks.values()].reduce((s, c) => s + c.boxes.length, 0) }));
  res.push(info); await p.screenshot({ path: path.join(out, 'planeta-' + w + '.jpg'), type: 'jpeg', quality: 78, timeout: 120000 }); console.log(JSON.stringify(info)) }
 console.log('errores', errs); fs.writeFileSync(path.join(out, 'planetas.json'), JSON.stringify({ res, errs }, null, 1)); await b.close() })();
