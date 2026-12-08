// Prueba de jugabilidad en el Parque de la Libertad: subir escalinatas (Leda, Martí), chocar con banco, farola y pedestal.
// Chromium + SwiftShader: NO es Android. Uso: node tools/qa/colision_libertad.js
const { chromium } = require('playwright'); const path = require('path'); const { servir } = require('./servidor-estatico');
(async () => {
 const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function' && typeof MR !== 'undefined' && MR.ok, null, { timeout: 180000 });
 await p.evaluate(() => { startGame('open'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } });
 await p.waitForTimeout(6000);
 const D = await p.evaluate(() => { const d = MR.sectores.libertad; return { banco: d.bancos[0], farola: d.farolas[0], leda: d.estatuas.find(e => /Leda/.test(e.nombre)), marti: d.estatuas.find(e => /Mart/.test(e.nombre)) } });
 // camina de (x0,z0) hacia (x1,z1) durante ms con W pulsada; devuelve trayectoria
 const camina = async (x0, z0, x1, z1, ms) => { await p.evaluate(([x0, z0, x1, z1]) => { P.x = x0; P.z = z0; P.y = terrenoY(x0, z0) + .05; P.vy = 0; P.fly = false; P.vx = P.vz = 0; P.yaw = Math.atan2(-(x1 - x0), -(z1 - z0)); P.pitch = 0 }, [x0, z0, x1, z1]);
  await p.waitForTimeout(400); await p.keyboard.down('KeyW'); const tr = []; const t0 = Date.now(); while (Date.now() - t0 < ms) { tr.push(await p.evaluate(() => [+P.x.toFixed(2), +P.z.toFixed(2), +(P.y - terrenoY(P.x, P.z)).toFixed(2)])); await p.waitForTimeout(250) } await p.keyboard.up('KeyW'); return tr };
 const R = {};
 R.leda_escalinata_oeste = await camina(D.leda.x - 8.5, D.leda.z, D.leda.x, D.leda.z, 9000);         // sube 6 escalones y debe quedar a ~0,9 m
 R.leda_muro_diagonal = await camina(D.leda.x - 5, D.leda.z - 5, D.leda.x, D.leda.z, 5000);         // contra el muro (sin escalones): no debe subir
 R.marti_escalinata_norte = await camina(D.marti.x, D.marti.z - 11.5, D.marti.x, D.marti.z, 12000);    // sube a la plataforma y para en el pedestal
 R.farola = await camina(D.farola[0] - 4, D.farola[1], D.farola[0], D.farola[1], 7000);
 R.banco = await camina(D.banco[0] + .01, D.banco[1] + 4, D.banco[0], D.banco[1], 7000);
 for (const [k, v] of Object.entries(R)) console.log(k.padEnd(24), JSON.stringify(v.filter((_, i) => i % 2 === 0 || i === v.length - 1)));
 console.log('leda', D.leda.x, D.leda.z, 'marti', D.marti.x, D.marti.z, 'farola', D.farola, 'banco', D.banco, 'errores', errs.slice(0, 3));
 await b.close(); srv.cerrar(); process.exit(0) })().catch(e => { console.error(e); process.exit(1) });
