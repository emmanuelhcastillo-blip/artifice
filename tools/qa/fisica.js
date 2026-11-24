// Mide hitboxes (aciertos/fallos esperados al disparar a un zombi) y colisiones (el jugador termina dentro de un edificio).
// Uso: node tools/qa/fisica.js [html]
const { chromium } = require('playwright'); const path = require('path');
const html = path.resolve(process.argv[2] || 'www/index.html');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 640, height: 360 }, hasTouch: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => localStorage.setItem('art_lore', JSON.stringify({ intro: 1, got: [] })));
  await p.goto('file://' + html); await p.waitForFunction(() => typeof startGame === 'function', null, { timeout: 120000 });
  await p.evaluate(() => startGame('surv')); await p.waitForTimeout(3000);
  await p.evaluate(() => { for (let k = 0; k < 6; k++) { const b = document.querySelector('#cin.on button'); if (b) b.click() } });
  // ---- hitboxes ----
  const hit = await p.evaluate(() => {
    G.paused = true; for (const e of ents) e.dead = true; ents.length = 0;
    const casos = []; const it = makeItem('zombi', {}); const z = spawnEnt(it, 'enemy', 0, 0, 50); z.idle = 999; z.stay = true;
    const R = z.r, H = z.h; let golpe = false; const f0 = dmgEnt; dmgEnt = function (e, ...a) { if (e === z) golpe = true; return f0(e, ...a) };
    const g = { ...GUNS.pistola, ammoMax: 999 }; const holder = { ammo: 999, gun: g };
    const prueba = (nombre, lat, alto, debe) => {
      // jugador a 10 m mirando a +x; el disparo sale de la cámara
      P.x = -10; P.z = lat; P.y = 0; P.veh = null; z.x = 0; z.z = 0; z.y = 0; z.hp = z.max; golpe = false;
      cam.x = P.x; cam.z = P.z; cam.y = alto; P.yaw = -Math.PI / 2; P.pitch = 0; cam.yaw = P.yaw; cam.pitch = 0; updateCam();
      const fw = fwdV(); try { fireCd = 0; shoot(g, holder) } catch (e) { }
      casos.push({ nombre, debe, golpe, ok: golpe === debe });
    };
    prueba('pecho al centro', 0, H * .6, true); prueba('cabeza', 0, H * .93, true); prueba('pies', 0, .15, true);
    prueba('20 cm por encima de la cabeza', 0, H + .2, false);
    prueba('borde del cuerpo (0,8×radio)', R * .8, H * .6, true);
    prueba('al aire, 1,6×radio al lado', R * 1.6, H * .6, false); prueba('al aire, 2×radio al lado', R * 2, H * .6, false);
    dmgEnt = f0; G.paused = false; return { R: +R.toFixed(2), H: +H.toFixed(2), casos };
  });
  // ---- colisiones: caminar contra edificios y embestir con dash ----
  const col = await p.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms)); const res = []; streamChunks(true);
    const cajas = []; for (const c of chunks.values()) for (const bx of c.boxes) if (bx.h > 3 && bx.x1 - bx.x0 > 2) cajas.push(bx);
    for (let i = 0; i < Math.min(8, cajas.length); i++) {
      const bx = cajas[(i * 7) % cajas.length], cz = (bx.z0 + bx.z1) / 2;
      P.x = bx.x0 - 3; P.z = cz; P.y = 0; P.vx = P.vz = 0; P.yaw = -Math.PI / 2; P.pitch = 0; P.veh = null;
      keys.KeyW = true; G.paused = false; for (let k = 0; k < 240; k++) { try { updPlayer(1 / 60) } catch (e) { res.err = String(e) } } keys.KeyW = false;
      const dentro = P.x > bx.x0 + .05 && P.x < bx.x1 - .05 && P.z > bx.z0 + .05 && P.z < bx.z1 - .05 && P.y < bx.h - .1;
      res.push({ caja: i, dentro, x: +P.x.toFixed(2), borde: +bx.x0.toFixed(2) });
    }
    for (let i = 0; i < Math.min(8, cajas.length); i++) {
      const bx = cajas[(i * 7) % cajas.length], cz = (bx.z0 + bx.z1) / 2;
      P.x = bx.x0 - 3; P.z = cz; P.y = 0; P.vy = 0; P.veh = null; P.yaw = -Math.PI / 2;
      for (let k = 0; k < 30; k++) { P.vx = 40; P.vz = 0; try { updPlayer(1 / 30) } catch (e) { } }
      const dentro = P.x > bx.x0 + .05 && P.x < bx.x1 - .05 && P.z > bx.z0 + .05 && P.z < bx.z1 - .05 && P.y < bx.h - .1;
      res.push({ caja: 'rápido ' + i, dentro, atraveso: P.x > bx.x1, x: +P.x.toFixed(2), borde: +bx.x0.toFixed(2) });
    }
    return res;
  });
  const fallosHit = hit.casos.filter(c => !c.ok).length, dentro = col.filter(c => c.dentro || c.atraveso).length;
  console.log(JSON.stringify({ hitbox: hit, fallosHitbox: fallosHit + '/' + hit.casos.length, colisiones: col, atravesoParedes: dentro + '/' + col.length, errs }, null, 1)); await b.close();
})();
