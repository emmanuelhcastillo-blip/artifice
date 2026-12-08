// Buffers GL vivos por lugar de creación tras varias vueltas rápidas (teletransporte por la ruta). Chromium + SwiftShader.
// Uso: VUELTAS=3 node tools/qa/fugas.js
const { chromium } = require('playwright'); const path = require('path'); const { servir } = require('./servidor-estatico');
const RUTA = [[-88, 52], [-40, 75], [60, 70], [180, 80], [300, 120], [330, 170], [300, 225], [200, 232], [120, 232], [250, 240], [353, 246], [362, 330], [353, 246], [300, 225], [330, 170], [180, 80], [-40, 75], [-88, 52]];
(async () => { const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const ctx = await b.newContext({ viewport: { width: 915, height: 412 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
 await p.addInitScript(() => { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })); const W = WebGL2RenderingContext.prototype, M = window.__F = new Map();
  const cb = W.createBuffer; W.createBuffer = function () { const x = cb.call(this); const s = (new Error().stack || '').split('\n').slice(4, 11).map(l => l.trim().replace(/^at /, '').replace(/\(.*?:(\d+):\d+\)/, ':$1').replace(/http\S*?:(\d+):\d+/, ':$1')).join(' < '); M.set(x, s); return x };
  const db = W.deleteBuffer; W.deleteBuffer = function (x) { M.delete(x); return db.call(this, x) } });
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function' && typeof MR !== 'undefined' && MR.ok, null, { timeout: 180000 });
 await p.evaluate(() => { startGame('open'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } GFX.auto = false });
 const foto = () => p.evaluate(() => { const c = {}; for (const s of __F.values()) c[s] = (c[s] || 0) + 1; return c });
 const N = +(process.env.VUELTAS || 3), fotos = [];
 for (let v = 0; v < N; v++) { for (const [x, z] of RUTA) { await p.evaluate(([x, z]) => { P.x = x; P.z = z; P.y = terrenoY(x, z) + .05 }, [x, z]); await p.waitForTimeout(3000) } fotos.push(await foto()); console.log('vuelta', v + 1, 'buffers', Object.values(fotos[v]).reduce((a, b) => a + b, 0)) }
 const a = fotos[0], z = fotos[N - 1], d = Object.keys({ ...a, ...z }).map(k => [k, (z[k] || 0) - (a[k] || 0), z[k] || 0]).filter(e => e[1]).sort((x, y) => y[1] - x[1]);
 console.log('Crecimiento entre la vuelta 1 y la', N, ':'); for (const [k, dd, t] of d.slice(0, 15)) console.log(String(dd).padStart(5), String(t).padStart(6), k.slice(0, 230));
 await b.close(); srv.cerrar(); process.exit(0) })().catch(e => { console.error(e); process.exit(1) });
