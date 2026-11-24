// Prueba enfocada: creación por texto (escribiendo en la caja), fusión, misiones con diálogo, espacio con nave y armas en mano.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = path.resolve(process.argv[2] || 'www/index.html'), out = path.resolve(process.argv[3] || 'docs/capturas/fase0');
fs.mkdirSync(out, { recursive: true }); const log = [], info = {};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true }); const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })) } catch (e) { } });
  p.on('pageerror', e => log.push('[pageerror] ' + e.message.slice(0, 200)));
  p.on('console', m => { if (m.type() === 'error' || /ARTÍFICE/.test(m.text())) log.push('[' + m.type() + '] ' + m.text().slice(0, 200)) });
  await p.goto('file://' + html); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
  const ev = async (n, f, a) => { try { return await p.evaluate(f, a) } catch (e) { log.push('[qa:' + n + '] ' + e.message.slice(0, 200)); return null } };
  const skip = () => p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } }).catch(() => { });
  const shot = async n => { await skip(); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 78, timeout: 90000 }).catch(e => log.push('captura ' + n + ': ' + e.message.slice(0, 80))); console.log('captura', n) };
  await ev('start', () => startGame('open')); await p.waitForTimeout(5000); await skip();
  // arma en mano: seleccionar ranura 1 (pistola inicial)
  await ev('sel', () => selectSlot(0)); await p.waitForTimeout(1500); await shot('12-arma-en-mano');
  // creación escribiendo como el jugador
  for (const [k, txt] of [['a', 'espada de hielo'], ['b', 'dragón de fuego'], ['c', 'auto volador']]) {
    await ev('energia', () => { G.energy = 100 });
    await ev('abrir', () => openMk()); await p.waitForTimeout(300);
    await p.fill('#ti', txt); await p.waitForTimeout(200); await p.press('#ti', 'Enter');
    const t0 = Date.now(); await p.waitForFunction(() => !creating, null, { timeout: 60000 }).catch(() => log.push('creación no terminó: ' + txt));
    info['crear_' + txt] = { ms: Date.now() - t0, slots: await ev('s', () => slots.map(s => s && s.name)), ents: await ev('e', () => ents.filter(e => e.team === 'ally').map(e => e.it.name)), vehs: await ev('v', () => vehs.map(v => v.it && v.it.name)) };
    await p.waitForTimeout(1500); await shot('13' + k + '-creado-' + txt.replace(/\s+/g, '_'));
  }
  // fusión: dos ranuras con objeto
  info.fusion = await ev('fus', () => { const idx = slots.map((s, i) => s ? i : -1).filter(i => i >= 0); const A = slots[idx[0]] && slots[idx[0]].name, B = slots[idx[idx.length - 1]] && slots[idx[idx.length - 1]].name; G.energy = 100; startFusion(idx[0], idx[idx.length - 1]); return [A, B] });
  await p.waitForFunction(() => !creating, null, { timeout: 60000 }).catch(() => log.push('fusión no terminó'));
  info.trasFusion = await ev('s', () => slots.map(s => s && s.name)); await p.waitForTimeout(1200); await shot('14-fusion');
  // misiones: hablar con un civil que da misión
  info.mision = await ev('mis', () => { let g = ents.find(e => e.giver) || ents.find(e => e.team === 'civil' && !e.animal); if (!g) return 'sin civiles'; P.x = g.x + 1.5; P.z = g.z; P.yaw = Math.PI / 2; nearTalk(); openDlg(g); return g.name + (g.giver ? ' (da misiones)' : '') });
  await p.waitForTimeout(1500); await shot('15-dialogo');
  info.misionTxt = await ev('dlg', () => document.querySelector('#dlg') && document.querySelector('#dlg').innerText.slice(0, 300));
  await ev('acepta', () => { const b = [...document.querySelectorAll('#dlg button')].find(b => /ACEPT|SÍ|VAMOS|OK/i.test(b.textContent)); if (b) b.click(); else closeDlg() });
  await p.waitForTimeout(1500); info.misActiva = await ev('m', () => G.mis && (G.mis.txt || G.mis.t || JSON.stringify(G.mis).slice(0, 120))); await shot('16-mision-activa');
  // espacio: subir con un cohete
  info.espacio = await ev('esp', () => { const it = makeItem('cohete', {}); const v = makeVeh(it, P.x + 3, P.z, 0, {}); vehs.push(v); mount(v); v.y = 340; P.y = 340; return !!P.veh });
  await p.waitForTimeout(9000); info.enEspacio = await ev('ie', () => !!G.inSpace); await shot('17-espacio');
  fs.writeFileSync(path.join(out, 'resultado2.json'), JSON.stringify({ info, log }, null, 1)); console.log(JSON.stringify({ info, log }, null, 1)); await b.close();
})();
