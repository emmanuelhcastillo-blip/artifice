// Galería de armas (o criaturas/vehículos): las dibuja en filas dentro del motor del juego y saca capturas.
// Uso: node tools/qa/galeria.js [html] [tipo=weapon|creature|vehicle] [salida]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = path.resolve(process.argv[2] || 'www/index.html'), tipo = process.argv[3] || 'weapon', out = path.resolve(process.argv[4] || 'docs/capturas/galeria');
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
  await p.goto('file://' + html); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
  await p.evaluate(() => startGame('train')); await p.waitForTimeout(2500); await p.evaluate(n => { window.PASO = n }, +(process.env.PASO || 1));
  const ids = await p.evaluate(t => {
    for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() }
    const ids = Object.keys(BASES).filter(k => BASES[k].k === t).filter((_, i) => i % (window.PASO || 1) === 0); window.__gal = { t, ids, its: {}, pag: 0 };
    document.querySelectorAll('#hud,#touch,#slots,#mis,#toast').forEach(e => e.style.visibility = 'hidden');
    const f = drawSpecial; drawSpecial = function () { f(); const g = window.__gal, por = t === 'vehicle' ? 6 : t === 'weapon' ? 8 : 12, cols = t === 'vehicle' ? 3 : 4;
      const lista = g.ids.slice(g.pag * por, g.pag * por + por);
      lista.forEach((id, i) => { let it = g.its[id]; if (!it) { try { it = g.its[id] = ensureMeshes(makeItem(id, {})) } catch (e) { g.its[id] = null; (g.fallos = g.fallos || []).push(id + ': ' + e.message); return } } if (!it) return;
        const ex = it.ext || { w: 1, h: 1, d: 1 }, tam = t === 'vehicle' ? 4.6 : t === 'creature' ? 2.0 : 1.55, s = tam / Math.max(ex.w || 1, ex.h || 1, ex.d || 1, .3);
        const c = i % cols, r = (i / cols) | 0, sx = t === 'vehicle' ? 7 : t === 'creature' ? 2.6 : 1.75, sy = t === 'vehicle' ? 4.5 : t === 'creature' ? 2.5 : 1.55;
        const x = P.x + (c - (cols - 1) / 2) * sx, y = P.y + (t === 'weapon' ? 2.75 : 3.6) - r * sy, z = P.z - (t === 'vehicle' ? 14 : t === 'creature' ? 7 : 4.2);
        try { trs(Mt, x, y, z, t === 'weapon' ? Math.PI / 2 : .5, 0, s, s, s); drawItem(it, Mt) } catch (e) { (g.fallos = g.fallos || []).push('dibujo ' + id + ': ' + e.message); g.its[id] = null } }) };
    P.pitch = .05; P.yaw = 0; document.querySelector('#vm') && 0; slots[sel] = null; refreshVM(); return ids }, tipo);
  const por = tipo === 'vehicle' ? 6 : tipo === 'weapon' ? 8 : 12, pags = Math.ceil(ids.length / por); console.log(tipo, ids.length, 'páginas', pags);
  const nombres = [];
  for (let pg = 0; pg < pags; pg++) {
    const lst = await p.evaluate(pg => { window.__gal.pag = pg; const g = window.__gal; return g.ids.slice(pg * (g.t === 'vehicle' ? 6 : g.t === 'weapon' ? 8 : 12), (pg + 1) * (g.t === 'vehicle' ? 6 : g.t === 'weapon' ? 8 : 12)).map(i => BASES[i].n) }, pg);
    nombres.push(lst); await p.evaluate(pg => { const g = window.__gal, por = g.t === 'vehicle' ? 6 : g.t === 'weapon' ? 8 : 12; for (const id of g.ids.slice(pg * por, pg * por + por)) { try { g.its[id] = g.its[id] || ensureMeshes(makeItem(id, {})) } catch (e) { g.its[id] = null } } }, pg); await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(out, tipo + '-' + String(pg + 1).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 80, timeout: 120000 }); console.log('página', pg + 1, lst.join(', '));
  }
  const fallos = await p.evaluate(() => window.__gal.fallos || []); console.log('fallos', fallos); fs.writeFileSync(path.join(out, tipo + '.json'), JSON.stringify({ ids, nombres, fallos, errs }, null, 1)); await b.close();
})();
