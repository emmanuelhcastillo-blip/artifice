// Captura de depuración: arranca el mundo, ejecuta un fragmento (archivo en ESCENA) y hace capturas.
// Uso: ESCENA=frag.js node tools/qa/escena.js <salida_dir>. El fragmento define window.__pasos = [[nombre, fn_texto, espera_ms], ...]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
(async () => {
 const out = path.resolve(process.argv[2] || '/tmp/escena'); fs.mkdirSync(out, { recursive: true });
 const pasos = require(path.resolve(process.env.ESCENA));
 const srv = await servir(path.resolve(process.env.WWW || 'www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 600 }, deviceScaleFactor: 1 })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function' && typeof MR !== 'undefined' && MR.ok, null, { timeout: 180000 });
 await p.evaluate(() => { startGame('open'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } document.querySelectorAll('#cin').forEach(e => e.style.visibility = 'hidden') });
 await p.waitForTimeout(6000);
 for (const [n, fn, espera] of pasos) {
  const r = await p.evaluate(fn).catch(e => 'ERR ' + e.message);
  await p.waitForTimeout(espera || 3000);
  if (n) { await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 80 }); }
  if (r !== undefined) console.log(n, JSON.stringify(r).slice(0, 1500));
 }
 console.log('errores', errs.slice(0, 6)); await b.close(); srv.cerrar(); process.exit(0) })().catch(e => { console.error(e); process.exit(1) });
