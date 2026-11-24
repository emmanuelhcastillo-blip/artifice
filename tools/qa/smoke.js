// Prueba de humo de ARTÍFICE en Chromium (Playwright). Uso: node tools/qa/smoke.js [html] [carpeta_salida]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const html = path.resolve(process.argv[2] || 'www/index.html');
const out = path.resolve(process.argv[3] || 'docs/capturas/fase0');
fs.mkdirSync(out, { recursive: true });
const log = [];
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true, isMobile: false });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { if (!localStorage.getItem('art_lore')) localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })) } catch (e) {} });
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) log.push('[' + m.type() + '] ' + m.text().slice(0, 300)); });
  p.on('pageerror', e => log.push('[pageerror] ' + String(e.message).slice(0, 300)));
  const t0 = Date.now();
  await p.goto('file://' + html);
  const skipCin = async () => { await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click(); else break } }).catch(() => {}) };
  const shot = async n => { await skipCin(); const t = Date.now(); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 78, timeout: 90000 }).catch(e => log.push('[qa] captura ' + n + ' falló: ' + e.message.slice(0, 120))); console.log('captura', n, Date.now() - t, 'ms'); };
  // esperar a que el menú aparezca
  await p.waitForFunction(() => { const l = document.getElementById('loading'); return !l || getComputedStyle(l).display === 'none' || l.style.opacity === '0'; }, null, { timeout: 120000 }).catch(() => log.push('[qa] la pantalla de carga no terminó en 120 s'));
  const tLoad = Date.now() - t0;
  await wait(1500); await shot('01-menu');
  const info = { tLoad };
  info.gl = await p.evaluate(() => { try { const g = document.getElementById('c').getContext('webgl2'); const d = g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER) } catch (e) { return 'sin webgl2: ' + e } });
  const ev = async (name, fn, arg) => { try { return await p.evaluate(fn, arg) } catch (e) { log.push('[qa:' + name + '] ' + String(e.message).slice(0, 300)); return null } };
  await ev('start', () => startGame('open'));
  await wait(3000); await skipCin(); await wait(3000); await shot('02-ciudad');
  // fps y memoria (en Chromium de escritorio con render por software)
  const perf = async label => {
    const r = await ev('fps', () => new Promise(res => { let n = 0; const t = performance.now(); function f() { n++; if (performance.now() - t < 5000) requestAnimationFrame(f); else res({ fps: n / ((performance.now() - t) / 1000), heap: performance.memory ? performance.memory.usedJSHeapSize : null, ents: ents.length, chunks: chunks.size }) } requestAnimationFrame(f) }));
    const m = await (await ctx.newCDPSession(p)).send('Performance.getMetrics').catch(() => null);
    info['perf_' + label] = Object.assign(r || {}, m ? { JSHeapUsed: (m.metrics.find(x => x.name === 'JSHeapUsedSize') || {}).value, Nodes: (m.metrics.find(x => x.name === 'Nodes') || {}).value } : {});
  };
  await perf('ciudad');
  // personajes: mirar a la gente cercana
  await ev('gente', () => { const c = ents.filter(e => e.team !== 'enemy').sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (c) { P.yaw = Math.atan2(-(c.x - P.x), -(c.z - P.z)); P.pitch = -.1 } return ents.length });
  await wait(1500); await shot('03-personajes');
  // armas: dar y seleccionar varias
  for (const id of ['pistola', 'rifle', 'escopeta', 'francotirador']) {
    await ev('arma ' + id, i => { const it = makeItem(i, {}); giveItem(it); selectSlot(slots.indexOf(slots.find(s => s && s.it ? s.it === it : s === it)) >= 0 ? slots.length - 1 : 0) }, id);
  }
  await wait(1500); await shot('04-armas');
  await ev('disparo', () => { firing = true; setTimeout(() => firing = false, 800) }); await wait(400); await shot('04b-disparo');
  // vehículos
  await ev('veh', () => { const it = makeItem('auto', {}); const v = makeVeh(it, P.x + 4, P.z - 6, 0, {}); vehs.push(v); P.pitch = -.2; return vehs.length });
  await wait(1500); await shot('05-vehiculo');
  await ev('montar', () => { const v = vehs[vehs.length - 1]; mount(v) }); await wait(2000); await shot('05b-conduciendo');
  await ev('bajar', () => dismount());
  // creación por texto
  for (const [i, txt] of [['a', 'dragón de fuego'], ['b', 'espada de hielo'], ['c', 'camión volador']].entries()) {
    const t1 = Date.now();
    await ev('crear', t => requestCreate(t), txt);
    await p.waitForFunction(() => !creating, null, { timeout: 30000 }).catch(() => log.push('[qa] creación no terminó: ' + txt));
    info['crear_ms_' + txt] = Date.now() - t1; await wait(1200); await shot('06' + i + '-crear');
  }
  // fusión de dos ranuras
  const fz = await ev('fusion', () => { const idx = slots.map((s, i) => s ? i : -1).filter(i => i >= 0); if (idx.length < 2) return 'pocas ranuras'; startFusion(idx[idx.length - 1], idx[idx.length - 2]); return idx.length });
  info.fusion = fz;
  await p.waitForFunction(() => !creating, null, { timeout: 30000 }).catch(() => log.push('[qa] fusión no terminó'));
  await wait(1500); await shot('07-fusion');
  info.slots = await ev('slots', () => slots.map(s => s ? (s.name || (s.it && s.it.name) || '?') : null));
  // tiendas e interiores
  const shopTo = await ev('tienda', () => { streamChunks(true); const it = [...SHOPS.values()][0]; if (!it) return 'sin tiendas'; P.x = (it.x0 + it.x1) / 2; P.z = (it.z0 + it.z1) / 2; P.y = .2; P.yaw = it.yaw + Math.PI; P.pitch = 0; return SHOPS.size });
  info.tiendas = shopTo; await wait(2500); await shot('08-interior-tienda');
  await ev('comprar', () => { G.money = 9999; buyShop() }); await wait(800); await shot('08b-menu-tienda');
  await ev('cerrar', () => { const x = document.querySelector('#mdl .x,#mdlX,[data-close]'); if (x) x.click(); else if (typeof mdlClose === 'function') mdlClose() });
  // misiones
  info.mision = await ev('mision', () => { return JSON.stringify(G.mis ? { n: G.mis.n || G.mis.t } : (typeof MISIONES !== 'undefined' ? 'hay lista' : 'sin misión activa')) });
  await shot('09-mision-hud');
  // mundos
  for (let w = 1; w < Math.min(WORLDS_N = 8, 8); w++) {
    const n = await ev('mundo', i => { if (i >= WORLDS.length) return null; enterWorld(i); return WORLDS[i].n }, w);
    if (!n) break; await wait(3500); await shot('10-mundo-' + w + '-' + n.replace(/[^a-zA-Z0-9]+/g, '_')); info['mundo_' + w] = n;
    if (w === 1) await perf('mundo1');
  }
  await ev('tierra', () => enterWorld(0)); await wait(2500);
  // espacio
  await ev('espacio', () => spaceInit(0)); await wait(3000); await shot('11-espacio');
  await perf('espacio');
  info.errors = await ev('errs', () => (typeof ERRS !== 'undefined' ? ERRS : null));
  fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ info, log }, null, 1));
  console.log(JSON.stringify(info, null, 1)); console.log(log.slice(0, 80).join('\n'));
  await b.close();
})();
