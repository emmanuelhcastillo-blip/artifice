// Mide coste de render independiente del hardware: llamadas de dibujo, triángulos, cambios de uniform y tiempo de CPU (JS) por frame.
// Uso: node tools/qa/bench.js [html] [salida.json]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = path.resolve(process.argv[2] || 'www/index.html'); const outf = process.argv[3] || 'docs/capturas/bench.json';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true })).newPage();
  await p.addInitScript(() => {
    try { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })); const q = new URLSearchParams(location.search).get('q') || window.__Q; if (q) { localStorage.setItem('art_gfx_dev', '{}'); localStorage.setItem('art_gfx', JSON.stringify(q === 'alto' ? { q: 'alto', pr: 1, sh: true, shr: 2048, det: 1.35, auto: false } : q === 'medio' ? { q: 'medio', pr: .85, sh: true, shr: 1024, det: 1, auto: false } : { q: 'bajo', pr: .65, sh: false, shr: 1024, det: .7, auto: false })) } } catch (e) { }
    const C = window.__C = { dc: 0, tri: 0, uni: 0, prog: 0, tex: 0, triSombra: 0, dcSombra: 0 }; let fb = null;
    const P = WebGL2RenderingContext.prototype;
    const wrap = (n, f) => { const o = P[n]; P[n] = function () { f(arguments); return o.apply(this, arguments) } };
    wrap('bindFramebuffer', a => { fb = a[1] });
    wrap('drawElements', a => { C.dc++; C.tri += a[1] / 3; if (fb) { C.dcSombra++; C.triSombra += a[1] / 3 } }); wrap('drawArrays', a => { C.dc++; C.tri += a[2] / 3 });
    wrap('drawElementsInstanced', a => { C.dc++; C.tri += a[1] / 3 * a[4] }); wrap('drawArraysInstanced', a => { C.dc++; C.tri += a[2] / 3 * a[3] });
    for (const n of ['uniform1f', 'uniform1i', 'uniform3f', 'uniform3fv', 'uniform4fv', 'uniformMatrix4fv', 'uniform2f', 'uniform4f']) wrap(n, () => C.uni++);
    wrap('useProgram', () => C.prog++); wrap('bindTexture', () => C.tex++);
    const raf = window.requestAnimationFrame.bind(window); window.__cpu = [];
    window.requestAnimationFrame = cb => raf(t => { const s = performance.now(); cb(t); window.__cpu.push(performance.now() - s) });
  });
  const t0 = Date.now(); await p.goto('file://' + html + (process.env.Q ? '?q=' + process.env.Q : ''));
  await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
  const tParse = Date.now() - t0;
  await p.evaluate(() => startGame('open')); await p.waitForTimeout(8000);
  await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } });
  const sample = async label => p.evaluate(label => new Promise(res => {
    const C = window.__C; for (const k in C) C[k] = 0; window.__cpu.length = 0; let n = 0; const t = performance.now();
    (function f() { n++; if (n < 40) requestAnimationFrame(f); else { const c = window.__cpu.slice().sort((a, b) => a - b); res({ label, frames: n, dcPorFrame: C.dc / n, triPorFrame: Math.round(C.tri / n), triSombraPorFrame: Math.round(C.triSombra / n), dcSombraPorFrame: Math.round(C.dcSombra / n), calidad: GFX.q, resolucion: canvas.width + 'x' + canvas.height, uniformsPorFrame: Math.round(C.uni / n), cambiosTexturaPorFrame: Math.round(C.tex / n), cpuMsMediana: +c[c.length >> 1].toFixed(2), cpuMsP95: +c[Math.floor(c.length * .95)].toFixed(2), fpsSoftware: +(n / ((performance.now() - t) / 1000)).toFixed(1), heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, ents: ents.length, chunks: chunks.size }) } })();
  }), label);
  const r = { tParseMs: tParse, muestras: [] };
  r.muestras.push(await sample('ciudad'));
  await p.evaluate(() => { P.pitch = 0; P.yaw = 0.8 }); r.muestras.push(await sample('ciudad-giro'));
  await p.evaluate(() => { enterWorld(2) }); await p.waitForTimeout(4000); r.muestras.push(await sample('mundo-2'));
  await p.evaluate(() => { enterWorld(0) }); await p.waitForTimeout(3000);
  fs.mkdirSync(path.dirname(outf), { recursive: true }); fs.writeFileSync(outf, JSON.stringify(r, null, 1)); console.log(JSON.stringify(r, null, 1)); await b.close();
})();
