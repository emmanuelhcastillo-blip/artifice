// Auditoría 3: recorrido completo como teléfono (915×412 táctil). Capturas, errores, triángulos, llamadas de dibujo y tiempo de CPU por vista.
// Uso: node tools/qa/auditoria3.js [carpeta]   → capturas + resultado.json
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const out = path.resolve(process.argv[2] || 'docs/auditoria-3/capturas'); fs.mkdirSync(out, { recursive: true });
const VISTAS = [
 ['calle', 6, -22, -1.57, .02], ['libertad', 0, 22, 0, .05], ['catedral', 44, 66, 0, .1], ['rio', 40, 100, 1.2, 0], ['malecon', 228, 10, 0, .02],
 ['vigia', 132, 70, 0, .05], ['ipu', -150, 30, -2.4, .05], ['escalinata', -88, -330, 0, .15], ['pueblonuevo', 110, 330, 1.57, .05], ['versalles', 150, -150, .8, .05],
 ['lomas', -260, 60, 1.2, .05], ['alto', 60, 140, .4, -.55, 40],
];
(async () => {
 const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const ctx = await b.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36' });
 const p = await ctx.newPage(); const errs = [], avisos = []; p.on('pageerror', e => errs.push(e.message.slice(0, 220)));
 p.on('console', m => { const t = m.text().slice(0, 220); if (m.type() === 'error') errs.push(t); else if (m.type() === 'warning') avisos.push(t) });
 await p.addInitScript(() => {
  localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] }));
  const W = WebGL2RenderingContext.prototype, de = W.drawElements, da = W.drawArrays, dei = W.drawElementsInstanced;
  window.__d = { calls: 0, tri: 0 }; W.drawElements = function (t, n) { __d.calls++; __d.tri += n / 3; return de.apply(this, arguments) };
  W.drawArrays = function (t, f, n) { __d.calls++; __d.tri += n / 3; return da.apply(this, arguments) };
  if (dei) W.drawElementsInstanced = function (t, n, ty, o, k) { __d.calls++; __d.tri += n / 3 * k; return dei.apply(this, arguments) };
 });
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 }); await p.waitForTimeout(4000);
 const shot = n => p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 80, timeout: 120000 });
 await shot('00-menu');
 const inst = await p.evaluate(() => { const r = {}; for (const f of ['update', 'render', 'genChunk']) { try { const o = window[f]; if (typeof o !== 'function') { r[f] = 'no global'; continue } window['__t_' + f] = { n: 0, t: 0, max: 0 }; window[f] = function () { const t0 = performance.now(); try { return o.apply(this, arguments) } finally { const d = performance.now() - t0, s = window['__t_' + f]; s.n++; s.t += d; s.max = Math.max(s.max, d) } }; r[f] = 'ok' } catch (e) { r[f] = String(e) } } return r });
 await p.evaluate(() => startGame('open')); await p.waitForTimeout(3500);
 await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } try { GFX.auto = false } catch (e) { } });
 const medir = () => p.evaluate(() => new Promise(res => { for (const f of ['update', 'render']) if (window['__t_' + f]) Object.assign(window['__t_' + f], { n: 0, t: 0, max: 0 }); __d.calls = __d.tri = 0; let n = 0; const t0 = performance.now();
  const f = () => { if (++n < 6) requestAnimationFrame(f); else { const U = window.__t_update || {}, R = window.__t_render || {}; res({ frames: n, tri: Math.round(__d.tri / n), calls: Math.round(__d.calls / n), updMs: U.n ? +(U.t / U.n).toFixed(1) : null, renMs: R.n ? +(R.t / R.n).toFixed(1) : null, ents: typeof ents !== 'undefined' ? ents.length : null, vehs: typeof vehs !== 'undefined' ? vehs.length : null, chunks: typeof chunks !== 'undefined' ? chunks.size : null, heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null }) } }; requestAnimationFrame(f) }));
 const R = { instrumentos: inst, vistas: {}, juego: {} };
 for (const [n, x, z, yaw, pitch, y] of VISTAS) {
  await p.evaluate(([x, z, yaw, pitch, y]) => { P.x = x; P.z = z; P.y = y || 0; P.vy = 0; P.yaw = yaw; P.pitch = pitch; G.paused = false; P.fly = !!y; G.time = ((((11 - 6) / 24 - .28) % 1 + 1) % 1) * DAYLEN }, [x, z, yaw, pitch, y]);
  await p.waitForTimeout(3500); await p.evaluate(([x, z, yaw, pitch, y]) => { P.x = x; P.z = z; P.y = y || 0; P.yaw = yaw; P.pitch = pitch }, [x, z, yaw, pitch, y]); await p.waitForTimeout(400);
  R.vistas[n] = await medir(); await shot('v-' + n);
 }
 const gc = await p.evaluate(() => window.__t_genChunk ? { n: __t_genChunk.n, mediaMs: +(__t_genChunk.t / Math.max(1, __t_genChunk.n)).toFixed(1), maxMs: +__t_genChunk.max.toFixed(1) } : null); R.genChunk = gc;
 // Gente de cerca
 R.juego.gente = await p.evaluate(() => { try { P.x = 6; P.z = -22; P.yaw = 0; P.pitch = 0; const out = []; ['civil', 'policia', 'doctor', 'rockero'].forEach((id, i) => { const e = spawnCiv(id, 4.5 + i * 1.2, -26, { name: 'A' + i }); e.yaw = 0; e.mv = 0; out.push(e.it && e.it.id) }); return out } catch (e) { return 'error ' + e.message } });
 await p.waitForTimeout(2500); await shot('g-gente');
 // Vehículo de cerca y montar
 R.juego.vehiculo = await p.evaluate(() => { try { const v = vehs.filter(v => !v.dead).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (!v) return 'sin vehículos'; v.speed = 0; P.x = v.x + 4; P.z = v.z + 4; P.yaw = Math.atan2(4, 4); P.pitch = -.12; return v.it && v.it.id } catch (e) { return 'error ' + e.message } });
 await p.waitForTimeout(2000); await shot('g-vehiculo');
 R.juego.montar = await p.evaluate(() => { try { const v = vehs.filter(v => !v.dead).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; P.x = v.x + 1.5; P.z = v.z; useVehicle(); return !!P.veh } catch (e) { return 'error ' + e.message } });
 await p.waitForTimeout(1500); await shot('g-conduciendo'); await p.evaluate(() => { try { if (P.veh) useVehicle() } catch (e) { } });
 // Disparar con el botón táctil
 const cdp = await ctx.newCDPSession(p); await p.evaluate(() => { P.x = 6; P.z = -22; P.yaw = -1.57; P.pitch = 0 });
 const am0 = await p.evaluate(() => slots[sel] && slots[sel].ammo); const rf = await p.evaluate(() => { const r = document.querySelector('#tFire').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] });
 await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rf[0], y: rf[1], id: 2 }] }); await p.waitForTimeout(250); await shot('g-disparo'); await p.waitForTimeout(600); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
 R.juego.disparo = [am0, await p.evaluate(() => slots[sel] && slots[sel].ammo)];
 // Crear por texto
 R.juego.crear = await p.evaluate(async () => { try { await requestCreate('una bicicleta roja'); return 'pedido' } catch (e) { return 'error ' + e.message } });
 await p.waitForTimeout(9000); R.juego.crearRes = await p.evaluate(() => slots.map(s => s && (s.name || s.id)).filter(Boolean)); await shot('g-creado');
 // Mapa y otros mundos
 R.juego.mapa = await p.evaluate(() => { try { openMapa(); return 'ok' } catch (e) { return 'error ' + e.message } }); await p.waitForTimeout(1200); await shot('g-mapa');
 await p.keyboard.press('Escape'); await p.evaluate(() => { document.querySelectorAll('.panel,.cerrar,#mapa').forEach(() => { }); try { closeMapa && closeMapa() } catch (e) { } });
 for (const w of [1, 2, 3, 4, 5, 6]) { R.juego['mundo' + w] = await p.evaluate(w => { try { enterWorld(w, true); G.paused = false; return G.world } catch (e) { return 'error ' + e.message } }, w); await p.waitForTimeout(4000); R.vistas['mundo' + w] = await medir(); await shot('w-' + w) }
 R.errores = errs; R.avisos = [...new Set(avisos)].slice(0, 30);
 fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); await b.close(); srv.cerrar(); process.exit(0) })();
