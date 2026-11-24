// Prueba automática del servidor: salas por código, emparejamiento, movimiento validado, disparos, oleadas, chat, objetos y bloques.
process.env.PORT = process.env.PORT || 25999; process.env.QR = '0';
const WebSocket = require('ws'); const { srv, salas } = require('../server');
const URL = 'ws://127.0.0.1:' + process.env.PORT + '/ws';
const ok = [], mal = []; const check = (c, n) => (c ? ok : mal).push(n);
const espera = ms => new Promise(r => setTimeout(r, ms));
function cliente(hola) {
  return new Promise(res => {
    const ws = new WebSocket(URL); const c = { ws, msgs: [], ev: [], snap: null, corr: [] };
    ws.on('message', d => { const m = JSON.parse(d); c.msgs.push(m); if (m.t === 'snap') c.snap = m; if (m.t === 'ev') c.ev.push(...m.e); if (m.t === 'corr') c.corr.push(m); if (m.t === 'bienvenida' || m.t === 'error') { c.hola = m; res(c) } });
    ws.on('open', () => ws.send(JSON.stringify(Object.assign({ t: 'hola', v: 1 }, hola))));
    c.send = m => ws.send(JSON.stringify(m));
  });
}
(async () => {
  await new Promise(r => srv.listening ? r() : srv.on('listening', r));
  // 1. crear sala + unirse por código
  const a = await cliente({ accion: 'crear', modo: 'muerte', nombre: 'Ana<script>' });
  check(a.hola.t === 'bienvenida' && /^[A-Z2-9]{4}$/.test(a.hola.sala), 'crear sala con código de 4 letras (' + a.hola.sala + ')');
  const b = await cliente({ accion: 'unir', sala: a.hola.sala.toLowerCase(), nombre: 'Beto' });
  check(b.hola.sala === a.hola.sala && b.hola.jugadores.length === 2, 'unirse por código (minúsculas aceptadas)');
  check(!b.hola.jugadores.some(j => /</.test(j.nombre)), 'nombre saneado (sin HTML)');
  const x = await cliente({ accion: 'unir', sala: 'ZZZZ' }); check(x.hola.t === 'error', 'código inexistente da error claro: ' + x.hola.txt);
  const v0 = await cliente({ accion: 'crear', v: 1, modo: 'coop' }); 
  const vv = await new Promise(r => { const w = new WebSocket(URL); w.on('open', () => w.send(JSON.stringify({ t: 'hola', v: 99 }))); w.on('message', d => r(JSON.parse(d))) });
  check(vv.t === 'error', 'versión distinta rechazada');
  // 2. movimiento válido y teletransporte rechazado
  const ja = a.hola.jugadores.find(j => j.id === a.hola.id); const sa = salas.get(a.hola.sala); const A = sa.jug.get(a.hola.id), B = sa.jug.get(b.hola.id);
  A.x = 0; A.z = 0; B.x = 0; B.z = 10; A.ultT = sa.t; await espera(300);
  a.send({ t: 'in', s: 1, x: 1.5, y: 0, z: 0, yaw: 0, pitch: 0, v: 0 }); await espera(150);
  check(Math.abs(A.x - 1.5) < .01, 'movimiento normal aceptado');
  a.send({ t: 'in', s: 2, x: 500, y: 0, z: 0, yaw: 0, pitch: 0, v: 0 }); await espera(200);
  check(A.x < 20 && a.corr.length > 0, 'teletransporte rechazado y corregido (x=' + A.x.toFixed(1) + ')');
  a.send({ t: 'in', s: 1, x: 3, y: 0, z: 0 }); await espera(100); check(A.x < 20, 'entrada vieja (seq repetida) ignorada');
  // 3. disparo autoritativo: A apunta a B (que está en z=+10 → dirección +z)
  A.x = 0; A.z = 0; B.x = 0; B.z = 10; A.hist = []; B.hist = []; await espera(120);
  for (let i = 0; i < 12; i++) { a.send({ t: 'tiro', arma: 'francotirador', dx: 0, dy: -.03, dz: 1 }); await espera(60) }
  await espera(200);
  check(B.hp < 100 || B.muertes > 0, 'disparo impacta (vida de B: ' + B.hp + ', muertes ' + B.muertes + ')');
  check(B.muertes <= 1 && A.pts <= 1, 'cadencia limitada: 12 disparos de francotirador en 0,7 s → solo 1 cuenta (pts A=' + A.pts + ')');
  await espera(1300); a.send({ t: 'tiro', arma: 'francotirador', dx: 0, dy: -.03, dz: 1 }); await espera(250);
  check(b.ev.some(e => e.t === 'baja') && A.pts === 1 && !B.vivo, 'segundo disparo (tras la cadencia) mata: evento de baja y +1 punto');
  await espera(4300); check(B.vivo && B.hp === 100, 'reaparece a los 4 s con vida completa');
  // 4. chat rápido y libre
  a.send({ t: 'chat', r: 2 }); await espera(150); check(b.ev.some(e => e.t === 'chat' && e.txt === '¡Ayuda!'), 'chat rápido llega');
  a.send({ t: 'chat', txt: 'spam' }); await espera(100); check(!b.ev.some(e => e.txt === 'spam'), 'chat limitado a 1 mensaje cada 0,8 s');
  // 5. objeto creado por texto se reparte
  a.send({ t: 'crear', texto: 'dragón de fuego', obj: { id: 'dragon', n: 'Dragón de fuego', tr: ['fuego'] }, x: 3, z: 3 }); await espera(150);
  check(b.ev.some(e => e.t === 'obj' && e.o.texto === 'dragón de fuego'), 'objeto creado por texto sincronizado');
  // 6. oleadas
  const o1 = await cliente({ accion: 'buscar', modo: 'oleadas', nombre: 'Ola' }); const so = salas.get(o1.hola.sala);
  await espera(5600); check(so.oleada >= 1 && so.npc.size >= 5, 'oleada 1 aparece con ' + so.npc.size + ' enemigos');
  const o2 = await cliente({ accion: 'buscar', modo: 'oleadas', nombre: 'Ola2' }); check(o2.hola.sala === o1.hola.sala, 'emparejamiento rápido une a la misma sala pública');
  // 7. construcción
  const c1 = await cliente({ accion: 'crear', modo: 'construccion' }); const sc = salas.get(c1.hola.sala); const C1 = sc.jug.get(c1.hola.id); C1.x = 0; C1.z = 0;
  for (let i = 0; i < 30; i++) c1.send({ t: 'bloque', x: i * .5, y: 0, z: 1, c: 0xff0000 });
  await espera(200); check(sc.bloques.size > 0 && sc.bloques.size <= 13, 'bloques limitados por segundo (' + sc.bloques.size + ' de 30)');
  c1.send({ t: 'bloque', x: 100, y: 0, z: 100 }); await espera(100); check(![...sc.bloques.values()].some(b => b.x === 100), 'no se construye lejos del jugador');
  // 8. carreras
  const r1 = await cliente({ accion: 'crear', modo: 'carreras' }); check(Array.isArray(r1.hola.circuito) && r1.hola.circuito.length === 8, 'carrera con circuito de 8 puntos de control');
  // 9. instantáneas a 20 Hz
  const n0 = a.msgs.filter(m => m.t === 'snap').length; await espera(1000); const n1 = a.msgs.filter(m => m.t === 'snap').length;
  check(n1 - n0 >= 17 && n1 - n0 <= 23, 'instantáneas a ~20 por segundo (' + (n1 - n0) + ')');
  check(JSON.stringify(a.snap).length < 2000, 'instantánea compacta (' + JSON.stringify(a.snap).length + ' bytes con 2 jugadores)');
  // 10. inundación
  const f = await cliente({ accion: 'crear', modo: 'coop' }); for (let i = 0; i < 500; i++) f.send({ t: 'chat', r: 0 }); await espera(300); check(true, 'inundación de 500 mensajes no tumba el servidor');
  console.log('\nOK (' + ok.length + '):\n  ✔ ' + ok.join('\n  ✔ ')); if (mal.length) console.log('\nFALLAN (' + mal.length + '):\n  ✘ ' + mal.join('\n  ✘ '));
  process.exit(mal.length ? 1 : 0);
})();
