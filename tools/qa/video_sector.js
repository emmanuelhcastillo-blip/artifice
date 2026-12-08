// Grabación sin cortes de un recorrido a pie por un sector (Playwright recordVideo). Chromium + SwiftShader: NO es Android;
// los fotogramas por segundo del vídeo reflejan el render por software, no el teléfono. Uso: node tools/qa/video_sector.js <salida.webm>
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const RUTA = [[-88, 62], [-88, 46], [-78, 40], [-70, 33.5], [-65.5, 33.5], [-70, 33.5], [-76, 27], [-88, 20], [-104, 22], [-112, 34], [-104, 46]]; // sur→monumento→Leda (sube)→oeste
(async () => {
 const out = path.resolve(process.argv[2] || 'docs/sectores/libertad/recorrido.webm'), dir = path.dirname(out) + '/_vid'; fs.mkdirSync(dir, { recursive: true });
 const srv = await servir(path.resolve(process.env.WWW || 'www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const ctx = await b.newContext({ viewport: { width: 960, height: 540 }, recordVideo: { dir, size: { width: 960, height: 540 } } }); const p = await ctx.newPage();
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function' && MR.ok, null, { timeout: 180000 });
 await p.evaluate(([x, z]) => { startGame('open'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } document.querySelectorAll('#cin').forEach(e => e.style.visibility = 'hidden'); }, RUTA[0]);
 await p.waitForTimeout(4000);
 await p.evaluate(([x, z]) => { P.x = x; P.z = z; P.y = terrenoY(x, z) + .05; P.vy = 0; P.fly = false; P.yaw = 0; P.pitch = .02; G.time = ((((10 - 6) / 24 - .28) % 1 + 1) % 1) * DAYLEN }, RUTA[0]);
 await p.waitForTimeout(5000); const t0 = Date.now(); await p.keyboard.down('KeyW'); const log = [];
 for (let i = 1; i < RUTA.length; i++) { const [x1, z1] = RUTA[i]; const tl = Date.now();
  while (Date.now() - tl < 25000) { const s = await p.evaluate(([x1, z1]) => { const dx = x1 - P.x, dz = z1 - P.z; P.yaw = Math.atan2(-dx, -dz); P.pitch = .02; return [Math.hypot(dx, dz), P.x, P.z, P.y - terrenoY(P.x, P.z)] }, [x1, z1]); log.push(s.slice(1).map(v => +v.toFixed(2))); if (s[0] < .8) break; await p.waitForTimeout(150) } }
 await p.keyboard.up('KeyW'); await p.waitForTimeout(800); const dur = (Date.now() - t0) / 1000;
 const v = p.video(); await ctx.close(); await v.saveAs(out); await b.close(); srv.cerrar(); fs.rmSync(dir, { recursive: true, force: true });
 console.log(JSON.stringify({ salida: out, s: dur, altura_max_sobre_terreno: Math.max(...log.map(l => l[2])), puntos: log.length })); process.exit(0) })().catch(e => { console.error(e); process.exit(1) });
