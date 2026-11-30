// Recorrido como en un teléfono Android: pantalla horizontal táctil, desde el MENÚ con el dedo, hasta jugar (mover, disparar, crear).
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const { servir } = require('./servidor-estatico');
const out = path.resolve(process.argv[2] || 'docs/capturas/movil'); fs.mkdirSync(out, { recursive: true });
(async () => { const srv = await servir(path.resolve('www')); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const ctx = await b.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36' });
 const p = await ctx.newPage(); const errs = [], pasos = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)) });
 await p.goto(srv.url); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
 const shot = async n => p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 80, timeout: 120000 });
 const botones = () => p.evaluate(() => [...document.querySelectorAll('#mm button, #mbtns button, .panel button')].filter(b => b.offsetParent).map(b => b.innerText.split('\n')[0].trim()));
 const tocar = async re => { const h = await p.evaluateHandle(re => [...document.querySelectorAll('button')].filter(b => b.offsetParent && re.test(b.innerText)).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0] || null, re); const el = h.asElement(); if (!el) return false; await el.scrollIntoViewIfNeeded().catch(() => { }); const r = await el.boundingBox(); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); return true };
 await p.waitForTimeout(6000); await shot('01-menu'); pasos.push(['menú', await botones()]);
 pasos.push(['EN LÍNEA visible en el menú', (await botones()).some(t => /EN L[ÍI]NEA/i.test(t))]);
 for (const re of [/NUEVA PARTIDA/i, /MUNDO ABIERTO/i, /RANURA|VAC[ÍI]A|SLOT|PARTIDA 1|1/i]) { const ok = await tocar(re); await p.waitForTimeout(1500); pasos.push(['toca ' + re, ok, await botones()]) }
 await p.waitForTimeout(5000); await shot('02-tras-tocar');
 for (let k = 0; k < 8; k++) { const cin = await p.evaluate(() => { const b = document.querySelector('#cin.on button'); if (b) { b.click(); return true } return false }); if (!cin) break; await p.waitForTimeout(800) }
 pasos.push(['estado', await p.evaluate(() => ({ state: G.state, mode: G.mode, hud: !!document.querySelector('#hud') && getComputedStyle(document.querySelector('#hud')).display, touch: getComputedStyle(document.querySelector('#touch')).display, isTouch }))]);
 await p.waitForTimeout(2500); await shot('03-jugando');
 // joystick con el dedo (CDP) y disparo
 const cdp = await ctx.newCDPSession(p); const rj = await p.evaluate(() => { const r = document.querySelector('#joy').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width] });
 const x0 = await p.evaluate(() => [P.x, P.z]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rj[0], y: rj[1], id: 1 }] });
 for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: rj[0], y: rj[1] - i * rj[2] / 24, id: 1 }] }); await p.waitForTimeout(150) }
 await p.waitForTimeout(1500); const x1 = await p.evaluate(() => [P.x, P.z]); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
 pasos.push(['joystick mueve al jugador', Math.hypot(x1[0] - x0[0], x1[1] - x0[1]) > .3, x0.map(v => +v.toFixed(1)), x1.map(v => +v.toFixed(1))]);
 const am0 = await p.evaluate(() => slots[sel] && slots[sel].ammo); const rf = await p.evaluate(() => { const r = document.querySelector('#tFire').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] });
 await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rf[0], y: rf[1], id: 2 }] }); await p.waitForTimeout(900); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(300);
 pasos.push(['FUEGO gasta munición', am0, await p.evaluate(() => slots[sel] && slots[sel].ammo)]);
 await shot('04-tras-mover-y-disparar'); for (const id of ['tMk', 'tUse', 'tMap']) { const ok = await p.evaluate(id => { const e = document.getElementById(id); if (!e) return 'no existe'; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }, id); pasos.push(['botón ' + id, ok]) }
 console.log(JSON.stringify({ pasos, errs: errs.slice(0, 6) }, null, 1)); fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ pasos, errs }, null, 1)); await b.close(); srv.cerrar() })();
