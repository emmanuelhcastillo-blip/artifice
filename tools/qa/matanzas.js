// Capturas del centro de Matanzas en estilo cómic. Uso: node tools/qa/matanzas.js [vista1,vista2...]  → docs/matanzas/*.jpg
// Cada vista: [nombre, x, z, yaw, pitch, y]. Imprime errores y triángulos por sector.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { spawn } = require('child_process');
const out = path.resolve(process.env.MTZ_OUT || 'docs/matanzas'); fs.mkdirSync(out, { recursive: true });
const PUERTO = 25790 + Math.floor(Math.random() * 100);
const TODAS = {
 calle: ['calle', 6, -22, -1.57, .02, 0], libertad: ['libertad', 0, 22, 0, .05, 0], vigia: ['vigia', 132, 70, 0, .05, 0],
 rio: ['rio', 40, 100, 1.2, .0, 0], malecon: ['malecon', 228, 10, 0, .02, 0], alto: ['alto', 60, 140, .4, -.55, 40], catedral: ['catedral', 44, 66, 0, .1, 0],
};
(async () => {
 const pedidas = (process.env.MTZ_VISTAS ? process.env.MTZ_VISTAS.split('|') : (process.argv[2] || Object.keys(TODAS).join(',')).split(',')).map(n => TODAS[n] || (/^(derr|valla|basura)/.test(n) ? [n, 0, 0, 0, 0, 0] : JSON.parse(n)));
 const srv = spawn('node', ['servidor/server.js'], { env: Object.assign({}, process.env, { PORT: String(PUERTO), QR: '0' }) }); await new Promise(r => setTimeout(r, 1200));
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.stack.slice(0, 300))); p.on('console', m => { const t = m.text(); if (m.type() === 'error' || (m.type() === 'warning' && /ARTÍFICE|mtz/i.test(t) && !/calidad/i.test(t))) errs.push(t.slice(0, 200)) });
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto('http://localhost:' + PUERTO + '/'); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 if (process.env.MTZ_HORA) await p.evaluate(h => { window.__hora = +h }, process.env.MTZ_HORA);
 await p.evaluate(() => startGame('open')); await p.waitForTimeout(3500);
 await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } document.querySelectorAll('#cin').forEach(e => e.style.visibility = 'hidden') });
 for (let [n, x, z, yaw, pitch, y] of pedidas) {
  if (/^valla/.test(n)) { const d = await p.evaluate(() => (window.MTZ_VALLA || []).slice().sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0]); if (d) { x = d[0] + 7; z = d[1] - 7; yaw = Math.PI * .75 + Math.PI; yaw = -Math.PI / 4 + Math.PI; pitch = .25; y = 0; console.log(n, d) } }
  if (/^basura/.test(n)) { const d = await p.evaluate(() => (window.MTZ_BAS || []).filter(a => a[2] === 'e').sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]))[0]); if (d) { x = d[0] + 4.5; z = d[1] + 6; yaw = Math.atan2(4.5, 6); pitch = -.15; y = 0; console.log(n, d) } }
  if (/^derr/.test(n)) { const k = +(n.slice(4) || 0); const d = await p.evaluate(k => { const L = (window.MTZ_DERR || []).slice().sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])); return L[k] }, k);
   if (d) { const N = { s: [0, 1, 0], n: [0, -1, Math.PI], e: [1, 0, Math.PI / 2], o: [-1, 0, -Math.PI / 2] }[d[2]]; x = d[0] + N[0] * 11.5; z = d[1] + N[1] * 11.5; yaw = N[2]; pitch = .12; y = 0; console.log(n, d) } }
  await p.evaluate(([x, z, yaw, pitch, y]) => { ESTILO80.activar(true);if(window.__hora!==undefined){G.time=((((window.__hora-6)/24-.28)%1+1)%1)*DAYLEN} P.x = x; P.z = z; P.y = y || 0; P.vy = 0; P.yaw = yaw; P.pitch = pitch; G.paused = false; if (y) { P.fly = true } }, [x, z, yaw, pitch, y]);
  await p.waitForTimeout(3000);
  await p.evaluate(([x, z, yaw, pitch, y]) => { try{GFX.auto=false;PR=PRmax=1;resize(1)}catch(e){} P.x = x; P.z = z; P.y = y || 0; P.vy = 0; P.yaw = yaw; P.pitch = pitch; if(window.__hora!==undefined){G.time=((((window.__hora-6)/24-.28)%1+1)%1)*DAYLEN} }, [x, z, yaw, pitch, y]); await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 82 });
 }
 const tri = await p.evaluate(() => { let t = 0, n = 0, mx = 0; for (const c of chunks.values()) { let s = 0; for (const k of ['walls', 'plain', 'arboles']) if (c[k]) s += (c[k].n || c[k].count || 0) / 3; t += s; n++; mx = Math.max(mx, s); (window.__top=window.__top||[]).push([c.i+','+c.j,Math.round(s)]) } return { sectores: n, triangulos: Math.round(t), maxSector: Math.round(mx), HALF, top: (window.__top||[]).sort((a,b)=>b[1]-a[1]).slice(0,5) } });
 console.log(JSON.stringify(tri)); console.log('errores', errs.slice(0, 6)); await b.close(); srv.kill(); process.exit(0) })();
