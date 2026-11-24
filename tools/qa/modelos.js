// Comprueba en el juego los modelos de la fábrica de Blender: arma en mano, vehículos y personas.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = path.resolve(process.argv[2] || 'www/index.html'), out = path.resolve(process.argv[3] || 'docs/capturas/fase3');
fs.mkdirSync(out, { recursive: true }); const log = [];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true })).newPage();
  await p.addInitScript(() => { try { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })) } catch (e) { } });
  p.on('pageerror', e => log.push('[pageerror] ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error' || /ARTÍFICE/.test(m.text())) log.push(m.text().slice(0, 200)) });
  await p.goto('file://' + html); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
  const skip = () => p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } }).catch(() => { });
  const shot = async n => { await skip(); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 78, timeout: 120000 }); console.log('captura', n) };
  await p.evaluate(() => startGame('open')); await p.waitForTimeout(4000); await skip();
  const r = await p.evaluate(() => {
    const res = { mdl: Object.keys(MDLS_B) };
    // arma en mano con modelo nuevo
    const g = makeItem('rifle', {}); giveItem(g); selectSlot(slots.indexOf(g)); res.arma = g.name;
    // escena de vehículos con el modelo nuevo (p.m fijado para elegir la variante de Blender)
    P.x = 22; P.z = 22; P.yaw = 0; P.pitch = -.12; const vs = [['moto', 0x1a4ad8], ['auto', 0xc0281c], ['jeep', 0x2a6a2a]];
    vs.forEach(([id, col], i) => { const it = makeItem(id, { color: col }); const v = makeVeh(it, P.x - 5 + i * 5, P.z - 9 - i, .6, {}); vehs.push(v) });
    // personas con modelo nuevo
    let n = 0; for (let k = 0; k < 40 && n < 4; k++) { const e = spawnCiv('civil', P.x - 3 + n * 2, P.z - 4, {}); if (e.it.parts.some(q => q.boxes.some(b => b[7] === 9 && MDL_REG[b[8]] && MDL_REG[b[8]].p.length / 3 === MDLS_B.b_civil.parts.head.nv))) { e.stay = true; e.yaw = 0; n++ } else e.dead = true }
    res.personasNuevas = n; return res
  });
  console.log(JSON.stringify(r)); await p.waitForTimeout(2500); await shot('01-modelos-blender-en-juego');
  await p.evaluate(() => { P.yaw = Math.PI; P.pitch = -.05 }); await p.waitForTimeout(1500); await shot('02-arma-rifle-en-mano');
  fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ r, log }, null, 1)); console.log(log.join('\n')); await b.close();
})();
