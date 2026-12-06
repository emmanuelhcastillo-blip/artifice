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
 const pedidas = (process.env.MTZ_VISTAS ? process.env.MTZ_VISTAS.split('|') : (process.argv[2] || Object.keys(TODAS).join(',')).split(',')).map(n => TODAS[n] || JSON.parse(n));
 const srv = spawn('node', ['servidor/server.js'], { env: Object.assign({}, process.env, { PORT: String(PUERTO), QR: '0' }) }); await new Promise(r => setTimeout(r, 1200));
 const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.stack.slice(0, 300))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)) });
 await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
 await p.goto('http://localhost:' + PUERTO + '/'); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 if (process.env.MTZ_HORA) await p.evaluate(h => { window.__hora = +h }, process.env.MTZ_HORA);
 await p.evaluate(() => startGame('open')); await p.waitForTimeout(3500);
 await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } document.querySelectorAll('#cin').forEach(e => e.style.visibility = 'hidden') });
 for (const [n, x, z, yaw, pitch, y] of pedidas) {
  await p.evaluate(([x, z, yaw, pitch, y]) => { ESTILO80.activar(true);if(window.__hora!==undefined){G.time=((((window.__hora-6)/24-.28)%1+1)%1)*DAYLEN} P.x = x; P.z = z; P.y = y || 0; P.vy = 0; P.yaw = yaw; P.pitch = pitch; G.paused = false; if (y) { P.fly = true } }, [x, z, yaw, pitch, y]);
  await p.waitForTimeout(6000);
  await p.evaluate(([x, z, yaw, pitch, y]) => { P.x = x; P.z = z; P.y = y || 0; P.vy = 0; P.yaw = yaw; P.pitch = pitch; if(window.__hora!==undefined){G.time=((((window.__hora-6)/24-.28)%1+1)%1)*DAYLEN} }, [x, z, yaw, pitch, y]); await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 82, timeout: 240000 });
 }
 const tri = await p.evaluate(() => { let t = 0, n = 0, mx = 0; for (const c of chunks.values()) { let s = 0; for (const k of ['walls', 'plain', 'arboles']) if (c[k]) s += (c[k].n || c[k].count || 0) / 3; t += s; n++; if(['0,0','1,0','0,-1','0,1','-1,-1'].includes(c.i+','+c.j)||s>24000)(globalThis.__L=globalThis.__L||[]).push((c.i+','+c.j)+':'+Math.round(s)); mx = Math.max(mx, s) } return { mios: globalThis.__L, sectores: n, triangulos: Math.round(t), maxSector: Math.round(mx), HALF } });
 console.log(JSON.stringify(tri)); console.log('errores', errs.slice(0, 6)); await b.close(); srv.kill(); process.exit(0) })();
