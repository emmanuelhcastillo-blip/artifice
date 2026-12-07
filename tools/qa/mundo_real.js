// Prueba del mundo real (OSM): arranca en modo abierto como teléfono, recorre puntos reales y guarda capturas + medidas.
// Uso: node tools/qa/mundo_real.js [carpeta]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const out = path.resolve(process.argv[2] || 'docs/mundo-real/capturas'); fs.mkdirSync(out, { recursive: true });
const VISTAS = JSON.parse(process.env.VISTAS || 'null') || [
 ['salida'], ['sauto', 372, 110, 1, 0], ['vigia', 318, 198, 1, 0], ['catedral', 49, 100, 1, 0], ['pueblonuevo', 87, 1050, 1, 0], ['versalles', 870, -776, 1, 0],
 ['monserrate', -1150, -1150, 1, .05], ['aereo-centro', 150, 250, 0, -.45, 90], ['noche', 200, 150, 1, 0, 0, 22]];
(async () => {
 const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const ctx = await b.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
 const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 300))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)) });
 await p.addInitScript(() => { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })) });
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function' && typeof MR !== 'undefined' && MR.ok, null, { timeout: 120000 });
 await p.evaluate(() => startGame('open')); await p.waitForTimeout(3000);
 await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } try { GFX.auto = false } catch (e) { } });
 const R = { activo: await p.evaluate(() => mrActivo()), vistas: {} };
 for (const [n, x, z, yaw, pitch, y, hora] of VISTAS) {
  const pon = (hora) => p.evaluate(([n, x, z, snap, pitch, y, hora]) => { if (n === 'salida') { mrSalida(); } else if (snap && !y) { let best = null, bd = 1e9; for (const m of MR.calles.values()) for (let i = 0; i < m.length; i += 6) { const d = (m[i] - x) ** 2 + (m[i + 1] - z) ** 2; if (d < bd) { bd = d; best = m.slice(i, i + 6) } }
   if (best) { const [sx, sz, tx, tz, w] = best; P.x = sx - tz * (w / 2 + 1); P.z = sz + tx * (w / 2 + 1); P.yaw = Math.atan2(-tx, -tz) } else { P.x = x; P.z = z } P.y = terrenoY(P.x, P.z) } else { P.x = x; P.z = z; P.y = (y || 0) + terrenoY(x, z); P.yaw = snap || 0 }
   P.vy = 0; P.pitch = pitch || 0; G.paused = false; P.fly = !!y; const h = hora || 11; G.time = ((((h - 6) / 24 - .28) % 1 + 1) % 1) * DAYLEN }, [n, x, z, yaw, pitch, y, hora]);
  await pon(hora); for (let k = 0; k < 10; k++) { await p.waitForTimeout(700); if (k < 3) await pon(hora) }
  R.vistas[n] = await p.evaluate(() => ({ zona: G.zoneN, gente: ents.filter(e => e.team === 'civil' && !e.dead).length, coches: vehs.filter(v => v.ambient).length, tes: MR.tes.size, listas: [...MR.tes.values()].filter(t => t.listo).length, triDib: MR.triDib, msBombeo: +MR.ms.toFixed(1), y: +P.y.toFixed(1), suelo: +terrenoY(P.x, P.z).toFixed(1) }));
  await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 82 });
 }
 R.errores = errs.slice(0, 20); fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1));
 await b.close(); srv.cerrar && srv.cerrar(); process.exit(0)
})().catch(e => { console.error(e); process.exit(1) });
