// Desfile de criaturas y gente con modelos 3D reales animados, dentro del juego.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const out = path.resolve(process.argv[2] || 'docs/capturas/modelos-reales'); fs.mkdirSync(out, { recursive: true });
(async () => { const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) });
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('train')); await p.waitForTimeout(3000);
 const info = await p.evaluate(() => { for (const e of ents) e.dead = true; ents.length = 0; document.querySelectorAll('#hud,#touch,#slots,#mis,#toast').forEach(e => e.style.visibility = 'hidden'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() }
  P.x = 22; P.z = 22; P.y = 0; P.yaw = 0; P.pitch = .02; const ids = ['zombi', 'esqueleto', 'robot', 'perro', 'lobo', 'dragon', 'civil', 'doctor', 'policia', 'gato', 'slime', 'soldado'].filter(i => BASES[i]); const r = [];
  ids.forEach((id, i) => { try { const e = spawnEnt(ensureMeshes(makeItem(id, {})), JOBS[id] ? 'civil' : 'ally', P.x - 11 + (i % 6) * 4.4, P.z - 9 - ((i / 6) | 0) * 6, 1); e.pop = 1; e.stay = true; e.idle = 999; e.name = null; r.push(id + '→' + g3Mapa(e)) } catch (x) { r.push(id + '!') } }); return r });
 console.log(info.join(' ')); await p.waitForTimeout(6000);
 await p.screenshot({ path: path.join(out, 'desfile.jpg'), type: 'jpeg', quality: 82, timeout: 120000 });
 console.log('modelos cargados:', await p.evaluate(() => [...G3.m.entries()].map(([k, v]) => k + (v.ready ? '✓' : '✗')).join(' ')), 'errores', errs.slice(0, 5)); await b.close(); srv.cerrar() })();
