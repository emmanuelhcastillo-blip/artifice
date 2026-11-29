// "Plató": modelos 3D reales en fila, cerca de la cámara, para juzgar su calidad. Uso: node plato.js "id1,id2,..." salida.jpg
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const ids = (process.argv[2] || 'zombie,skeleton,mini_male_a,worker,wolf,dragon,trex,robot_gunner,soldier,cat,slime_green,goblin').split(','), out = path.resolve(process.argv[3] || 'docs/capturas/modelos-reales/plato.jpg'); fs.mkdirSync(path.dirname(out), { recursive: true });
(async () => { const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] }))); await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 await p.evaluate(() => startGame('train')); await p.waitForTimeout(3000);
 await p.evaluate(ids => { for (const e of ents) e.dead = true; ents.length = 0; document.querySelectorAll('#hud,#touch,#slots,#mis,#toast').forEach(e => e.style.visibility = 'hidden'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() }
  P.x = 22; P.z = 24; P.y = 0; P.yaw = 0; P.pitch = .03; const n = ids.length, cols = Math.min(n, 6), filas = Math.ceil(n / cols);
  ids.forEach((id, i) => { const e = spawnEnt(ensureMeshes(makeItem('zombi', {})), 'ally', P.x - (cols - 1) * 1.25 + (i % cols) * 2.5, P.z - 6.5 - ((i / cols) | 0) * 4, 1); e.pop = 1; e.stay = true; e.idle = 999; e.name = null; e.g3m = id; e.h = (M3D_IDX[id] ? Math.min(M3D_IDX[id][0], 3.2) : 1.8) }) }, ids);
 await p.waitForTimeout(7000); await p.screenshot({ path: out, type: 'jpeg', quality: 84, timeout: 120000 }); console.log('errores', errs.slice(0, 4)); await b.close(); srv.cerrar() })();
