// Fila de ciudadanos tal como salen en la ciudad, para revisar si comparten estilo. Uso: node tools/qa/estilo-gente.js [salida]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { spawn } = require('child_process');
const out = path.resolve(process.argv[2] || 'docs/auditoria-2/estilo'); fs.mkdirSync(out, { recursive: true });
(async () => {
 const srv = spawn('node', ['servidor/server.js'], { env: Object.assign({}, process.env, { PORT: '25781', QR: '0' }) }); await new Promise(r => setTimeout(r, 1200));
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto('http://localhost:25781/'); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('open')); await p.waitForTimeout(3000);
 const info = await p.evaluate(() => { G.paused = false; for (const e of ents) e.dead = true; ents.length = 0; HUD = 0;
  document.querySelectorAll('#hud,#touch,#slots,#mis,#toast,#cin').forEach(e => e.style.visibility = 'hidden');
  const ids = Object.keys(JOBS).slice(0, 14).concat(['soldado', 'zombi', 'robot', 'esqueleto'].filter(k => BASES[k]));
  P.x = 22; P.z = 22; P.y = 0; P.yaw = 0; P.pitch = .05;
  const r = []; ids.forEach((id, i) => { try { const e = spawnEnt(ensureMeshes(makeItem(id, {})), 'civil', P.x - 10 + (i % 9) * 2.5, P.z - 6 - ((i / 9) | 0) * 4, 1); e.pop = 1; e.stay = true; e.yaw = 0; e.idle = 999; e.name = null; e.spd = 0; r.push(id) } catch (x) { r.push(id + '!') } });
  return r });
 await p.waitForTimeout(6000);
 const modelo = await p.evaluate(() => ents.filter(e => !e.dead).map(e => (e.it && e.it.id) + '=' + (typeof g3Mapa === 'function' ? (g3Mapa(e) || 'rig') : '?')));
 await p.screenshot({ path: path.join(out, 'fila-gente.jpg'), type: 'jpeg', quality: 80 });
 console.log(info.join(' ')); console.log(modelo.join(' ')); console.log('errores', errs.slice(0, 3));
 await b.close(); srv.kill() })();
