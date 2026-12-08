// Desglose de triángulos y draw calls por capa en poses fijas (11:00). Chromium + SwiftShader: NO es Android.
// Uso: node tools/qa/desglose.js [salida.json]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const POSES = [['libertad', -88, 52, 0], ['vigia', 330, 185, 0], ['narvaez', 120, 228, -1.57], ['calixto', 355, 240, 3.14]];
(async () => {
 const srv = await servir(path.resolve(process.env.WWW || 'www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const ctx = await b.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
 const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
 await p.addInitScript(() => { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] }));
  const D = window.__D = { pila: ['otros'], t: {}, on: false }; const W = WebGL2RenderingContext.prototype;
  const cuenta = (n, inst) => { if (!D.on) return; const k = D.pila[D.pila.length - 1], o = D.t[k] || (D.t[k] = { tri: 0, dc: 0 }); o.tri += n / 3 * (inst || 1); o.dc++ };
  const de = W.drawElements; W.drawElements = function (m, n) { cuenta(n); return de.apply(this, arguments) };
  const da = W.drawArrays; W.drawArrays = function (m, f, n) { cuenta(n); return da.apply(this, arguments) };
  const di = W.drawElementsInstanced; W.drawElementsInstanced = function (m, n, t, o, c) { cuenta(n, c); return di.apply(this, arguments) };
  const dai = W.drawArraysInstanced; W.drawArraysInstanced = function (m, f, n, c) { cuenta(n, c); return dai.apply(this, arguments) } });
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function' && typeof MR !== 'undefined' && MR.ok, null, { timeout: 180000 });
 await p.evaluate(() => { startGame('open'); for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } GFX.auto = false;
  const D = __D, et = (nombre, obj, clave) => { const f = obj[clave]; if (typeof f !== 'function') return; obj[clave] = function () { D.pila.push(typeof nombre === 'function' ? nombre.apply(this, arguments) : nombre); try { return f.apply(this, arguments) } finally { D.pila.pop() } } };
  et('sombras', window, 'shadowPass'); et(s => s ? 'sombras' : 'ciudad_teselas', window, 'mrDibujar'); et('vegetacion_sector', window, 'dibujarVegetacion');
  et('cielo', window, 'drawSky'); et('particulas', window, 'drawParticles'); et('escombros', window, 'drawDebris'); et('sombra_contacto', window, 'sombraContacto');
  et('gente_m3d', window, 'g3Dibujar'); et('coches_m3d', window, 'g3DibujarVeh'); et('rig_urbano', window, 'dibujarRigUrbano');
  { const f = drawItem; drawItem = function (it) { D.pila.push('objeto:' + (it && (it.kind || '?'))); try { return f.apply(this, arguments) } finally { D.pila.pop() } } }
  { const f = render; render = function () { D.pila = ['suelo_sectores_otros']; return f.apply(this, arguments) } } });
 await p.waitForTimeout(8000); const R = { entorno: 'Chromium + SwiftShader, 915x412. NO es Android.', poses: {}, errores: errs };
 for (const [n, x, z, yaw] of POSES) {
  await p.evaluate(([x, z, yaw]) => { P.x = x; P.z = z; P.y = terrenoY(x, z) + .05; P.yaw = yaw; P.pitch = 0; G.time = ((((11 - 6) / 24 - .28) % 1 + 1) % 1) * DAYLEN }, [x, z, yaw]);
  await p.waitForTimeout(6000);
  R.poses[n] = await p.evaluate(async () => { const D = __D; D.t = {}; D.on = true; let f = 0; await new Promise(r => { const t = () => { if (++f >= 10) return r(); requestAnimationFrame(t) }; requestAnimationFrame(t) }); D.on = false;
   const S = MR.TES, cx = cam.x, cz = cam.z, tes = []; for (const T of MR.tes.values()) { if (!T.listo) continue; const dx = Math.max(0, Math.abs(T.kx * S + S / 2 - cx) - S / 2), dz = Math.max(0, Math.abs(T.kz * S + S / 2 - cz) - S / 2), dd = Math.hypot(dx, dz); if (dd > MR.RDIB) continue;
    tes.push({ k: T.k, d: Math.round(dd), vis: mrVisible(T.kx * S, T.y0 - 1, T.kz * S, T.kx * S + S, T.y1 + 8, T.kz * S + S), muros_y_suelo: Math.round(T.tri), detalle: dd < MR.RDET ? Math.round(T.triD || 0) : 0, arboles: dd < MR.RARB ? Math.round(T.triA || 0) : 0 }) }
   const o = { _teselas: tes }; let tt = 0; for (const k in D.t) { o[k] = { tri: Math.round(D.t[k].tri / 10), dc: Math.round(D.t[k].dc / 10) }; tt += D.t[k].tri / 10 } o.TOTAL = Math.round(tt); return o }) }
 const out = process.argv[2] || 'docs/rendimiento/desglose.json'; fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(R, null, 1));
 for (const [n, o] of Object.entries(R.poses)) { console.log('==', n, 'TOTAL', o.TOTAL); for (const t of o._teselas) console.log('    tesela', JSON.stringify(t)); for (const [k, v] of Object.entries(o).filter(e => e[0] !== 'TOTAL' && e[0] !== '_teselas').sort((a, b) => b[1].tri - a[1].tri)) console.log('  ', k.padEnd(24), v.tri, 'tri', v.dc, 'dc') }
 console.log('errores', errs.slice(0, 3)); await b.close(); srv.cerrar(); process.exit(0) })().catch(e => { console.error(e); process.exit(1) });
