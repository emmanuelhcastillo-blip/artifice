// Calle de prueba: misma escena con el estilo actual y con el estilo caricatura 80s. Uso: node tools/qa/estilo80.js [salida]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { spawn } = require('child_process');
const out = path.resolve(process.argv[2] || 'docs/estilo80'); fs.mkdirSync(out, { recursive: true });
(async () => {
 const srv = spawn('node', ['servidor/server.js'], { env: Object.assign({}, process.env, { PORT: '25782', QR: '0' }) }); await new Promise(r => setTimeout(r, 1200));
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) });
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto('http://localhost:25782/'); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('open')); await p.waitForTimeout(3500);
 await p.evaluate(() => { document.querySelectorAll('#cin').forEach(e => e.style.visibility = 'hidden'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } });
 const vistas = [['calle', 22, 40, 0, .02], ['plaza', 30, 30, .8, -.05], ['avenida', 22, 70, 0, .12]];
 for (const [n, x, z, yaw, pitch] of vistas) {
  for (const on of [false, true]) {
   await p.evaluate(([x, z, yaw, pitch, on]) => { ESTILO80.activar(on); P.x = x; P.z = z; P.y = 0; P.yaw = yaw; P.pitch = pitch; G.paused = false }, [x, z, yaw, pitch, on]);
   await p.waitForTimeout(2500);
   await p.screenshot({ path: path.join(out, n + (on ? '-80s' : '-antes') + '.jpg'), type: 'jpeg', quality: 82 });
  }
 }
 console.log('errores', errs.slice(0, 5)); await b.close(); srv.kill() })();
