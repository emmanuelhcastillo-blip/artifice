// U6: fusionar dos armas debe dar UNA sola arma (un cuerpo) con los efectos de ambas.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const out = path.resolve('docs/capturas/fase5'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
  await p.goto('file://' + path.resolve('www/index.html')); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
  await p.evaluate(() => startGame('open')); await p.waitForTimeout(4000);
  await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } });
  const r = await p.evaluate(() => { const a = makeItem('francotirador', {}), c = makeItem('escopeta', {}); const f = fuse(a, c); return { nombre: f.name, kind: f.kind, piezas: f.parts.length, cajas: f.parts.reduce((s, q) => s + q.boxes.length, 0), dmg: f.gun && f.gun.dmg, efecto: f.gun && f.gun.proj, perdigones: f.gun && f.gun.pel } });
  await p.evaluate(() => { const a = makeItem('francotirador', {}), c = makeItem('escopeta', {}); const f = fuse(a, c); giveItem(f); selectSlot(slots.indexOf(f)) });
  await p.waitForTimeout(2500); await p.screenshot({ path: path.join(out, '02-fusion-una-sola-arma.jpg'), type: 'jpeg', quality: 78 });
  console.log(JSON.stringify({ r, errs }, null, 1)); await b.close();
})();
