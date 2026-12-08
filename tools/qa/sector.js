// Capturas fijas de un sector (misma posición, hora y ángulo) para el antes/después.
// Uso: SECTOR=libertad node tools/qa/sector.js <carpeta_salida>   Chromium + SwiftShader, 1280x720: NO es Android.
// Cada pose: [nombre, x, z, yaw, pitch, y(0 = a pie)]. Hora fija 10:00.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const SECTORES = {
 libertad: [
  ['pie_norte', -88, 58, 0, .04, 0],        // desde el sur del parque hacia Martí y el frente norte
  ['pie_este', -112, 34, -1.5708, .03, 0],   // hacia Leda y el Palacio de Gobierno
  ['pie_sur', -88, 8, 3.1416, .03, 0],      // hacia la Botica y el Louvre
  ['pie_oeste', -60, 22, 1.5708, .03, 0],   // hacia San Severino y Salud Pública
  ['marti', -88, 16, 3.1416, .14, 0],       // monumento de cerca
  ['leda', -65, 46, 0, .08, 0],             // fuente de Leda de cerca
  ['aereo', -88, 128, 0, -.55, 55],         // vista aérea desde el sur
  ['aereo_ne', -10, -40, 2.33, -.5, 50],   // vista aérea desde el noreste
 ],
 /* frentes con ficha, desde el mismo ángulo que su foto de referencia */
 libertad_frentes: [
  ['gener_N02', -126, 0, 0, .12, 0],              // Gener y del Monte desde la acera sur de Contreras
  ['museo_c51', -121, 66, 3.1416, .12, 0],        // Museo Farmacéutico desde el parque
  ['palacio_E02', -42, 30, -1.5708, .12, 0],      // Palacio de Gobierno desde el borde este del parque
  ['velazco', -66, 0, 0, .12, 0],                 // Hotel Velazco
 ],
 /* calles genéricas del centro (sin ficha): para medir mejoras que tocan toda la ciudad */
 ciudad: [
  ['medio', 100, 161, -1.5708, .04, 0],          // bulevar de Medio hacia el este
  ['milanes', 150, 88, -1.5708, .04, 0],         // Milanés hacia el este
  ['contreras', -300, -27, 1.5708, .04, 0],      // Contreras hacia el oeste
  ['narvaez', 150, 286, 1.5708, .04, 0],         // bulevar de Narváez hacia el oeste
  ['santa_teresa', -147, 120, 3.1416, .04, 0],   // Santa Teresa hacia el sur
  ['aereo_centro', 100, 330, 0, -.45, 60],       // centro desde el sur, en altura
 ],
 /* objetos de calle propios (lotes 08 y 09) */
 objetos: [
  ['catedral_bancos', 49, 100, 0, .1, 0],         // parque de la Catedral desde el sur
  ['narvaez_macetones', 268, 263, 1.5708, .06, 0], // bulevar de Narváez hacia el oeste
 ] };
(async () => {
 const poses = SECTORES[process.env.SECTOR || 'libertad'], out = path.resolve(process.argv[2] || 'docs/sectores/capturas'); fs.mkdirSync(out, { recursive: true });
 const srv = await servir(path.resolve(process.env.WWW || 'www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function' && typeof MR !== 'undefined' && MR.ok, null, { timeout: 180000 });
 await p.evaluate(() => { startGame('open'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } document.querySelectorAll('#cin').forEach(e => e.style.visibility = 'hidden') });
 await p.waitForTimeout(6000); const info = {};
 const fija = ([x, z, yaw, pitch, y]) => { try { GFX.auto = false } catch (e) { } P.x = x; P.z = z; P.y = y ? y : terrenoY(x, z) + .05; P.vy = 0; P.yaw = yaw; P.pitch = pitch; if (y) P.fly = true; else P.fly = false; G.paused = false; G.time = ((((10 - 6) / 24 - .28) % 1 + 1) % 1) * DAYLEN };
 for (const [n, ...pose] of poses) {
  await p.evaluate(fija, pose); await p.waitForFunction(() => { for (const T of MR.tes.values()) if (!T.listo && T.cola) return false; return true }, null, { timeout: 30000 }).catch(() => { });
  await p.waitForTimeout(+process.env.ESPERA || 5000); await p.evaluate(fija, pose); await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 85 });
  info[n] = await p.evaluate(() => ({ x: +P.x.toFixed(2), z: +P.z.toFixed(2), y: +P.y.toFixed(2), tri: window.RND && RND.tri || null }));
 }
 fs.writeFileSync(path.join(out, 'poses.json'), JSON.stringify({ entorno: 'Chromium + SwiftShader 1280x720, 10:00. NO es Android.', poses: Object.fromEntries(poses.map(p => [p[0], p.slice(1)])), real: info, errores: errs }, null, 1));
 console.log(JSON.stringify(info), 'errores', errs.slice(0, 4)); await b.close(); srv.cerrar(); process.exit(0) })().catch(e => { console.error(e); process.exit(1) });
