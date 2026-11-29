// Pone criaturas y vehículos de muestra DENTRO del juego, con el dibujo normal, para ver su aspecto real.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = path.resolve(process.argv[2] || 'www/index.html'), out = path.resolve(process.argv[3] || 'docs/capturas/auditoria'); fs.mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto('file://' + html); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('train')); await p.waitForTimeout(3000);
 const shot = async n => { await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } }); await p.waitForTimeout(2500); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 80, timeout: 120000 }) };
 const filas = await p.evaluate(() => { G.paused = false; for (const e of ents) e.dead = true; ents.length = 0; vehs.length = 0; HUD = 0;
  document.querySelectorAll('#hud,#touch,#slots,#mis,#toast').forEach(e => e.style.visibility = 'hidden');
  const ids = Object.keys(BASES).filter(k => BASES[k].k === 'creature'), pick = []; for (let i = 0; i < 12; i++) pick.push(ids[Math.floor(i * ids.length / 12) + 3]);
  P.x = 22; P.z = 22; P.y = 0; P.yaw = 0; P.pitch = .02; pick.forEach((id, i) => { try { const e = spawnEnt(ensureMeshes(makeItem(id, {})), 'ally', P.x - 11 + (i % 6) * 4.4, P.z - 9 - ((i / 6) | 0) * 7, 1); e.pop = 1; e.stay = true; e.yaw = 0; e.name = null; e.idle = 999 } catch (x) { } });
  return pick.map(id => BASES[id].n) });
 await shot('desfile-criaturas'); console.log('criaturas:', filas.join(', '));
 const vs = await p.evaluate(() => { for (const e of ents) e.dead = true; ents.length = 0; const ids = Object.keys(BASES).filter(k => BASES[k].k === 'vehicle'), pick = []; for (let i = 0; i < 8; i++) pick.push(ids[Math.floor(i * ids.length / 8) + 1]);
  pick.forEach((id, i) => { try { const v = makeVeh(ensureMeshes(makeItem(id, {})), P.x - 12 + (i % 4) * 8, P.z - 12 - ((i / 4) | 0) * 10, Math.PI, { pop: 1 }); vehs.push(v) } catch (x) { } }); P.pitch = -.05; return pick.map(id => BASES[id].n) });
 await shot('desfile-vehiculos'); console.log('vehiculos:', vs.join(', ')); console.log('errores', errs); await b.close() })();
