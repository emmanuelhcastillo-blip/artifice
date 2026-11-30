// ¿Se ve EN LÍNEA en el menú de teléfonos horizontales de varios tamaños?
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const out = path.resolve('docs/capturas/movil'); fs.mkdirSync(out, { recursive: true });
(async () => { const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const res = [];
 for (const [w, h] of [[915, 412], [740, 360], [844, 390]]) { const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] }))); await p.goto(srv.url); await p.waitForFunction(() => document.querySelectorAll('#mm button').length > 0, null, { timeout: 180000 }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const b = [...document.querySelectorAll('#mm button')].find(x => /EN L[ÍI]NEA/i.test(x.innerText)); if (!b) return 'no existe'; const q = b.getBoundingClientRect(); return { visible: q.top >= 0 && q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth, top: Math.round(q.top), bottom: Math.round(q.bottom), alto: innerHeight } });
  res.push({ pantalla: w + 'x' + h, r }); await p.screenshot({ path: path.join(out, 'menu-' + w + 'x' + h + '.jpg'), type: 'jpeg', quality: 80 }); await ctx.close() }
 console.log(JSON.stringify(res, null, 1)); await b.close(); srv.cerrar() })();
