// Banco A/B rápido: tiempo medio de fotograma en poses fijas con distintas configuraciones (Chromium + SwiftShader: NO es Android).
// Uso: node tools/qa/banco.js '<js config A>' '<js config B>' ...   (cada config es código que se evalúa antes de medir)
const { chromium } = require('playwright'); const path = require('path'); const { servir } = require('./servidor-estatico');
const POSES = [['libertad', -88, 52, 0], ['vigia', 330, 185, 0], ['narvaez', 120, 228, -1.57], ['calixto', 355, 240, 3.14]];
const cfgs = process.argv.slice(2).length ? process.argv.slice(2) : [''];
(async () => { const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const ctx = await b.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function' && typeof MR !== 'undefined' && MR.ok, null, { timeout: 180000 });
 await p.evaluate(() => { startGame('open'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } GFX.auto = false; G.noVeh = true });
 console.log(await p.evaluate(() => JSON.stringify({ canvas: [canvas.width, canvas.height], css: [innerWidth, innerHeight], q: GFX.q, estilo80: typeof ESTILO80 !== 'undefined' ? ESTILO80.on : null })));
 const res = {};
 for (const [n, x, z, yaw] of POSES) {
  await p.evaluate(([x, z, yaw]) => { P.x = x; P.z = z; P.y = terrenoY(x, z) + .05; P.yaw = yaw; P.pitch = 0; G.time = ((((11 - 6) / 24 - .28) % 1 + 1) % 1) * DAYLEN }, [x, z, yaw]); await p.waitForTimeout(6000);
  for (let r = 0; r < 2; r++) for (const c of cfgs) { await p.evaluate(c => { if (c) (0, eval)(c) }, c); await p.waitForTimeout(800);
   const ms = await p.evaluate(async () => { const f = []; let t0 = performance.now(); await new Promise(r => { const t = () => { const t1 = performance.now(); f.push(t1 - t0); t0 = t1; if (f.length >= 16) return r(); requestAnimationFrame(t) }; requestAnimationFrame(t) }); f.shift(); f.sort((a, b) => a - b); return f[f.length >> 1] });
   (res[c || 'base'] = res[c || 'base'] || []).push(ms) } }
 for (const [c, v] of Object.entries(res)) console.log(c.slice(0, 60).padEnd(60), 'mediana ms:', v.map(x => x.toFixed(0)).join(' '), ' media', (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1));
 console.log('errores', errs.slice(0, 3)); await b.close(); srv.cerrar(); process.exit(0) })().catch(e => { console.error(e); process.exit(1) });
