// Recorrido reproducible de rendimiento (Fase 1 · 20 medidas).
// Arranque en frío, primera aparición, prueba de controles y colisión, cruce de sectores
// (Libertad → Vigía → Narváez → puente Calixto García → regreso a Libertad, dos vueltas) en horizontal móvil.
// Uso: node tools/qa/recorrido.js <salida> [etiqueta]   (sirve www/ local; Chromium + SwiftShader: NO es Android)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const out = path.resolve(process.argv[2] || 'docs/rendimiento/base'); const etiqueta = process.argv[3] || 'base'; fs.mkdirSync(out, { recursive: true });
const VEL = +(process.env.VEL || 12); // m/s (vehículo urbano); 1,5 a pie
const RUTA = [[-88, 52, 'libertad'], [-40, 75], [60, 70], [180, 80], [300, 120], [330, 170, 'vigia'], [300, 225], [200, 232], [120, 232, 'narvaez'], [250, 240], [353, 246], [362, 330, 'calixto-sur'], [353, 246], [300, 225], [330, 170], [180, 80], [-40, 75], [-88, 52, 'libertad-regreso']];
const POSES = [['libertad', -88, 52, 0], ['vigia', 330, 185, 0], ['narvaez', 120, 228, -1.57], ['calixto', 355, 240, 3.14]];
(async () => {
 const srv = await servir(path.resolve(process.env.WWW || 'www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'] });
 const ctx = await b.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
 const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 300))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)) });
 const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); const met = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
 await p.addInitScript(() => {
  localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] }));
  /* contadores de GL: buffers/VAO vivos, bytes subidos vivos, draw calls y triángulos por fotograma */
  const Q = window.__Q = { buf: 0, vao: 0, bytes: 0, tam: new WeakMap(), dc: 0, tri: 0, fr: [], dcs: [], tris: [], lt: [] };
  const W = WebGL2RenderingContext.prototype; let ligado = null;
  const cb = W.createBuffer; W.createBuffer = function () { Q.buf++; return cb.call(this) };
  const db = W.deleteBuffer; W.deleteBuffer = function (x) { if (x) { Q.buf--; Q.bytes -= Q.tam.get(x) || 0; Q.tam.delete(x) } return db.call(this, x) };
  const bb = W.bindBuffer; W.bindBuffer = function (t, x) { if (t === this.ARRAY_BUFFER || t === this.ELEMENT_ARRAY_BUFFER) ligado = x; return bb.call(this, t, x) };
  const bd = W.bufferData; W.bufferData = function (t, d, u) { if (ligado && d && d.byteLength !== undefined) { Q.bytes += d.byteLength - (Q.tam.get(ligado) || 0); Q.tam.set(ligado, d.byteLength) } return bd.apply(this, arguments) };
  const cv = W.createVertexArray; W.createVertexArray = function () { Q.vao++; return cv.call(this) };
  const dv = W.deleteVertexArray; W.deleteVertexArray = function (x) { if (x) Q.vao--; return dv.call(this, x) };
  const de = W.drawElements; W.drawElements = function (m, n) { Q.dc++; Q.tri += n / 3; return de.apply(this, arguments) };
  const da = W.drawArrays; W.drawArrays = function (m, f, n) { Q.dc++; Q.tri += n / 3; return da.apply(this, arguments) };
  let t0 = performance.now(); const tick = t => { Q.fr.push(t - t0); Q.dcs.push(Q.dc); Q.tris.push(Q.tri); Q.dc = 0; Q.tri = 0; t0 = t; requestAnimationFrame(tick) }; requestAnimationFrame(tick);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) Q.lt.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true }) } catch (e) { }
 });
 const R = { etiqueta, fecha: new Date().toISOString(), entorno: 'Chromium headless + SwiftShader (CPU), 915x412 móvil horizontal. NO es Android ni GPU real.', velocidad_m_s: VEL, hitos: {}, tramos: [], controles: {}, errores: errs };
 const T0 = Date.now(); await p.goto(srv.url);
 await p.waitForFunction(() => typeof startGame === 'function' && typeof MR !== 'undefined' && MR.ok, null, { timeout: 180000 });
 R.hitos.listo_menu_ms = await p.evaluate(() => Math.round(performance.now()));
 /* «toca Jugar»: arranque + primera aparición; tiempo hasta control = suelo con colisión bajo el jugador y el bucle corriendo */
 if (process.env.ESPERA_MENU) { await p.waitForTimeout(+process.env.ESPERA_MENU); R.hitos.prehorneo_menu = await p.evaluate(() => ({ ms: Math.round(RND.msPre || 0), modelos: RND_TRAF.size })) }
 const st = await p.evaluate(() => { const t = performance.now(); startGame('open'); return { sync: Math.round(performance.now() - t), t: Math.round(t) } });
 R.hitos.startGame_sincrono_ms = st.sync;
 await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } try { GFX.auto = false } catch (e) { } });
 const tc = await p.waitForFunction(() => { const k = Math.floor(P.x / MR.TES) + '_' + Math.floor(P.z / MR.TES), T = MR.tes.get(k); return T && T.listo && G.state === 'play' ? Math.round(performance.now()) : false }, null, { timeout: 180000, polling: 50 });
 R.hitos.tiempo_hasta_control_ms = await tc.jsonValue(); R.hitos.tiempo_hasta_control_desde_jugar_ms = R.hitos.tiempo_hasta_control_ms - st.t;
 R.hitos.shaders_ms = await p.evaluate(() => ({ principal_y_sombra: typeof SHADER_MS === 'number' ? +SHADER_MS.toFixed(1) : null, estilo80: window.SHADER80_MS != null ? +window.SHADER80_MS.toFixed(1) : null }));
 R.hitos.aparicion = await p.evaluate(() => ({ x: +P.x.toFixed(1), z: +P.z.toFixed(1), zona: G.zoneN, dentro_de_solido: !!solidAt(P.x, P.y + 1, P.z) }));
 await p.waitForTimeout(1500); await p.screenshot({ path: path.join(out, 'primera-aparicion.jpg'), type: 'jpeg', quality: 80 });
 /* controles: avanzar 1,5 s con W y girar; colisión: caminar 4 s contra el edificio más cercano */
 const c0 = await p.evaluate(() => ({ x: P.x, z: P.z }));
 await p.keyboard.down('KeyW'); await p.waitForTimeout(1500); await p.keyboard.up('KeyW');
 const c1 = await p.evaluate(() => ({ x: P.x, z: P.z })); R.controles.avance_W_m = +Math.hypot(c1.x - c0.x, c1.z - c0.z).toFixed(2);
 R.controles.colision = await p.evaluate(async () => { let best = null, bd = 1e9; for (let a = 0; a < 32; a++) { const yw = a / 32 * 6.283, dx = -Math.sin(yw), dz = -Math.cos(yw); for (let d = 2; d < 30; d += .5) { if (solidAt(P.x + dx * d, terrenoY(P.x + dx * d, P.z + dz * d) + 1.2, P.z + dz * d)) { if (d < bd) { bd = d; best = yw } break } } }
  if (best === null) return { prueba: 'sin pared a 30 m' }; P.yaw = best; P.pitch = 0; return { pared_a_m: bd } });
 if (R.controles.colision.pared_a_m) { await p.keyboard.down('KeyW'); await p.waitForTimeout(4000); await p.keyboard.up('KeyW');
  Object.assign(R.controles.colision, await p.evaluate(() => ({ dentro_de_solido_tras_empujar: !!solidAt(P.x, P.y + 1, P.z), y: +P.y.toFixed(2), suelo: +terrenoY(P.x, P.z).toFixed(2) }))) }
 R.controles.hud_horizontal = await p.evaluate(() => { const v = [innerWidth, innerHeight], fuera = []; for (const el of document.querySelectorAll('button, #hud *, .btn')) { const r = el.getBoundingClientRect(); if (r.width && el.offsetParent && (r.right > v[0] + 1 || r.bottom > v[1] + 1 || r.left < -1 || r.top < -1)) fuera.push((el.id || el.className || el.tagName) + '') } return { viewport: v, apaisado: v[0] > v[1], elementos_fuera: fuera.slice(0, 10) } });
 /* recorrido: el jugador se desplaza por la ruta a velocidad fija; se miden fotogramas, tareas largas, memoria y GL por tramo */
 const vuelta = async (n) => { for (let i = 1; i < RUTA.length; i++) {
  const a = RUTA[i - 1], c = RUTA[i], m0 = await met();
  await p.evaluate(() => { __Q.fr.length = 0; __Q.dcs.length = 0; __Q.tris.length = 0; __Q.lt.length = 0 });
  const t0 = Date.now(); await p.evaluate(([a, c, v]) => new Promise(res => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), dur = L / v * 1000, t0 = performance.now(), yaw = Math.atan2(-(c[0] - a[0]), -(c[1] - a[1]));
   const paso = () => { const f = Math.min(1, (performance.now() - t0) / dur); P.x = a[0] + (c[0] - a[0]) * f; P.z = a[1] + (c[1] - a[1]) * f; P.y = terrenoY(P.x, P.z) + .05; P.vx = P.vz = P.vy = 0; P.yaw = yaw; P.pitch = 0; G.paused = false; if (f < 1) requestAnimationFrame(paso); else res() }; requestAnimationFrame(paso) }), [a, c, VEL]);
  const m1 = await met(), seg = (Date.now() - t0) / 1000;
  const q = await p.evaluate(() => { const f = __Q.fr.slice().sort((x, y) => x - y), pc = k => f.length ? +f[Math.min(f.length - 1, Math.floor(f.length * k))].toFixed(1) : null;
   return { fotogramas: f.length, ms_p50: pc(.5), ms_p95: pc(.95), ms_p99: pc(.99), ms_max: f.length ? +f[f.length - 1].toFixed(1) : null, tirones_50ms: __Q.fr.filter(x => x > 50).length, tirones_100ms: __Q.fr.filter(x => x > 100).length, tareas_largas: __Q.lt.length, tarea_larga_max_ms: Math.max(0, ...__Q.lt.map(x => x[1])),
    dc_med: __Q.dcs.length ? Math.round(__Q.dcs.reduce((a, b) => a + b, 0) / __Q.dcs.length) : 0, tri_med: __Q.tris.length ? Math.round(__Q.tris.reduce((a, b) => a + b, 0) / __Q.tris.length) : 0,
    heap_mb: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, gl_buffers_vivos: __Q.buf, gl_vao_vivos: __Q.vao, gl_mb_vivos: +(__Q.bytes / 1048576).toFixed(1), teselas: MR.tes.size, teselas_listas: [...MR.tes.values()].filter(t => t.listo).length, rnd: typeof RND !== "undefined" ? { horneados: RND.horneados, liberados: RND.liberados, saltados: RND.saltados, vivos: RND.vivos.size, ms_barrido_max: RND.msBmax != null ? +RND.msBmax.toFixed(1) : null, ms_horneo_tardio_max: RND.msLmax != null ? +RND.msLmax.toFixed(1) : null, trafico_reusos: RND.trafReuso || 0, trafico_sustituidos: RND.trafSust || 0, trafico_cache: typeof RND_TRAF !== "undefined" ? RND_TRAF.size : 0, ms_prehorneo_menu: +(RND.msPre || 0).toFixed(0) } : null, fases_cpu_ms: typeof RND !== 'undefined' && RND.pases ? RND.pases() : null, pasos_tesela: MR.pasos ? { n: MR.pasos.n, max_ms: +MR.pasos.max.toFixed(1), mas16: MR.pasos.g16, mas50: MR.pasos.g50, mas100: MR.pasos.g100 } : null } });
  R.tramos.push(Object.assign({ vuelta: n, de: a[2] || a.slice(0, 2).join(','), a: c[2] || c.slice(0, 2).join(','), s: +seg.toFixed(1), cpu_hilo_principal: +(((m1.TaskDuration - m0.TaskDuration) / seg)).toFixed(2), script_s: +(m1.ScriptDuration - m0.ScriptDuration).toFixed(2) }, q));
  if (c[2] && n === 1) await p.screenshot({ path: path.join(out, 'ruta-' + c[2] + '.jpg'), type: 'jpeg', quality: 80 }) } };
 if (process.env.PERFIL) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start') }
 await vuelta(1); if ((process.env.VUELTAS || "2") !== "1") await vuelta(2);
 if (process.env.PERFIL) { const { profile } = await cdp.send('Profiler.stop'); fs.writeFileSync(path.join(out, 'perfil.cpuprofile'), JSON.stringify(profile)) }
 /* poses fijas (misma cámara para comparar antes/después), 11:00, sin gente moviéndose cerca */
 for (const [n, x, z, yaw] of POSES) { await p.evaluate(([x, z, yaw]) => { P.x = x; P.z = z; P.y = terrenoY(x, z) + .05; P.yaw = yaw; P.pitch = 0; G.time = ((((11 - 6) / 24 - .28) % 1 + 1) % 1) * DAYLEN }, [x, z, yaw]); await p.waitForTimeout(5000); await p.screenshot({ path: path.join(out, 'pose-' + n + '.jpg'), type: 'jpeg', quality: 82 }) }
 const all = R.tramos, P2 = k => all.map(t => t[k]); R.resumen = { ms_p95_peor: Math.max(...P2('ms_p95')), ms_p99_peor: Math.max(...P2('ms_p99')), tirones_100ms_total: P2('tirones_100ms').reduce((a, b) => a + b, 0), heap_mb_fin_v1: all.filter(t => t.vuelta === 1).pop().heap_mb, heap_mb_fin_v2: all[all.length - 1].heap_mb,
  gl_mb_fin_v1: R.tramos.filter(t => t.vuelta === 1).pop().gl_mb_vivos, gl_mb_fin_v2: R.tramos[R.tramos.length - 1].gl_mb_vivos, gl_buffers_fin_v1: R.tramos.filter(t => t.vuelta === 1).pop().gl_buffers_vivos, gl_buffers_fin_v2: R.tramos[R.tramos.length - 1].gl_buffers_vivos, total_s: Math.round((Date.now() - T0) / 1000) };
 fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify(R, null, 1)); console.log(JSON.stringify({ hitos: R.hitos, controles: R.controles, resumen: R.resumen, errores: errs.slice(0, 5) }, null, 1));
 await b.close(); srv.cerrar(); process.exit(0)
})().catch(e => { console.error(e); process.exit(1) });
