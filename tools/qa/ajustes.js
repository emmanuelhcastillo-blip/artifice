// Prueba del menú de gráficos (estilo cómic, calidad, FXAA) y ciclo de 24 h. Uso: node tools/qa/ajustes.js → docs/matanzas/final/*.jpg
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { spawn } = require('child_process');
const out = path.resolve('docs/matanzas/final'); fs.mkdirSync(out, { recursive: true }); const PUERTO = 26790 + Math.floor(Math.random() * 100);
(async () => {
 const srv = spawn('node', ['servidor/server.js'], { env: Object.assign({}, process.env, { PORT: String(PUERTO), QR: '0' }) }); await new Promise(r => setTimeout(r, 1200));
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.stack.slice(0, 300))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) });
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto('http://localhost:' + PUERTO + '/'); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('open')); await p.waitForTimeout(3500);
 await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } document.querySelectorAll('#cin').forEach(e => e.style.visibility = 'hidden') });
 const fija = h => p.evaluate(h => { P.x = 6; P.z = -22; P.y = 0; P.vy = 0; P.yaw = -1.57; P.pitch = .03; G.paused = false; G.time = ((((h - 6) / 24 - .28) % 1 + 1) % 1) * DAYLEN }, h);
 await fija(10); await p.waitForTimeout(3000);
 await p.evaluate(() => openCfg()); await p.waitForTimeout(400); await p.click('#cfg [data-tab="1"]'); await p.waitForTimeout(400);
 await p.screenshot({ path: path.join(out, 'menu_graficos.jpg'), type: 'jpeg', quality: 82 });
 const r = {};
 for (const [k, sel] of [['aa', '[data-t="aa"]'], ['comic', '[data-t="comic"]']]) { await p.click('#cfg ' + sel); await p.waitForTimeout(300); r[k + '_off'] = await p.evaluate(k => [GFX[k], ESTILO80.on !== undefined ? ESTILO80.on : null], k); await p.click('#cfg ' + sel); await p.waitForTimeout(300); r[k + '_on'] = await p.evaluate(k => GFX[k], k) }
 await p.click('#cfg [data-c="cq"][data-v="0"]'); await p.waitForTimeout(300); r.cq0 = await p.evaluate(() => GFX.cq); await p.click('#cfg [data-c="cq"][data-v="1"]'); r.cq1 = await p.evaluate(() => GFX.cq);
 for (const q of ['bajo', 'medio', 'alto', 'ultra', 'auto']) { await p.click(`#cfg [data-c="q"][data-v="${q}"]`); await p.waitForTimeout(500); r[q] = await p.evaluate(() => [GFX.aa, GFX.cq]) }
 await p.evaluate(() => closeCfg()); await p.evaluate(() => { GFX.cq = 1; GFX.aa = true; applyGfx() });
 const fps = await p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / 3) }; requestAnimationFrame(f) }));
 for (const h of [7, 12, 17.6, 19, 22, 3]) { await fija(h); await p.waitForTimeout(1500); await fija(h); await p.waitForTimeout(500); await p.screenshot({ path: path.join(out, 'hora_' + String(h).replace('.', '_') + '.jpg'), type: 'jpeg', quality: 82 }) }
 console.log(JSON.stringify(r)); console.log('fps (swiftshader, CPU):', fps.toFixed(1)); console.log('errores', errs.slice(0, 8)); await b.close(); srv.kill(); process.exit(0) })();
