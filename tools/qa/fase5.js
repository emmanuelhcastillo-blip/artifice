// Fase 5: migración del guardado con datos viejos y uno dañado, calidad automática por dispositivo, icono en la carga.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const out = path.resolve('docs/capturas/fase5'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); const errs = [], cons = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => /ARTÍFICE/.test(m.text()) && cons.push(m.text()));
  await p.addInitScript(() => { if (sessionStorage.getItem('hecho')) return; sessionStorage.setItem('hecho', 1);
    localStorage.clear(); localStorage.setItem('art_open', JSON.stringify({ money: 777, done: 3 })); localStorage.setItem('art_up', '{roto'); localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [1, 2] })) });
  await p.goto('file://' + path.resolve('www/index.html'));
  await p.waitForSelector('#licon', { timeout: 60000 }); await p.screenshot({ path: path.join(out, '01-carga-con-icono.jpg'), type: 'jpeg', quality: 78 });
  await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
  const r = await p.evaluate(() => ({ ver: localStorage.getItem('art_ver'), respaldo: !!localStorage.getItem('art_respaldo_v2'), rotoApartado: localStorage.getItem('art_up') === null || localStorage.getItem('art_up') !== '{roto',
    dinero: JSON.parse(localStorage.getItem('art_open')).money, dispositivo: JSON.parse(localStorage.getItem('art_gfx_dev') || 'null'), calidad: GFX.q, auto: GFX.auto }));
  await p.evaluate(() => startGame('open')); await p.waitForTimeout(3000); r.dineroEnJuego = await p.evaluate(() => G.money);
  console.log(JSON.stringify({ r, errs, cons }, null, 1)); fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ r, errs, cons }, null, 1)); await b.close();
})();
