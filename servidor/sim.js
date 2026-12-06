'use strict';
const { MisionCoop } = require('./coop');
/* ===== ARTÍFICE · simulación autoritativa de una sala =====
   El servidor decide: posición válida, vida, daño, puntos, enemigos, rondas, carreras y bloques.
   El cliente predice su propio movimiento y reporta posición; el servidor la acepta solo si es físicamente posible. */

const MODOS = {
  coop:         { n: 'Cooperativo (mundo abierto)', fuegoAmigo: false, equipos: false, npc: 'patrullas' },
  muerte:       { n: 'Combate a muerte',            fuegoAmigo: true,  equipos: false, meta: 20, minutos: 10 },
  equipos:      { n: 'Por equipos',                 fuegoAmigo: false, equipos: true,  meta: 30, minutos: 12 },
  oleadas:      { n: 'Supervivencia por oleadas',   fuegoAmigo: false, equipos: false, npc: 'oleadas' },
  carreras:     { n: 'Carreras',                    fuegoAmigo: false, equipos: false, vueltas: 2 },
  construccion: { n: 'Construcción compartida',     fuegoAmigo: false, equipos: false, maxBloques: 3000 },
};

// Armas genéricas que el servidor conoce (daño por impacto, disparos por segundo, alcance en metros).
const ARMAS = {
  pistola:       { dmg: 18, cad: 4,   alc: 60 },
  revolver:      { dmg: 34, cad: 1.6, alc: 70 },
  subfusil:      { dmg: 10, cad: 11,  alc: 45 },
  rifle:         { dmg: 16, cad: 8,   alc: 110 },
  ametralladora: { dmg: 12, cad: 12,  alc: 90 },
  escopeta:      { dmg: 9,  cad: 1.2, alc: 25, perdigones: 8 },
  francotirador: { dmg: 90, cad: .8,  alc: 300 },
  laser:         { dmg: 14, cad: 9,   alc: 120 },
  plasma:        { dmg: 26, cad: 3,   alc: 90 },
  melee:         { dmg: 30, cad: 2,   alc: 2.6 },
  creado:        { dmg: 20, cad: 4,   alc: 80 }, // armas creadas por texto: daño normalizado para que sea justo
};

const EXPLOSIVOS = new Set(['rocket', 'mine', 'blackhole', 'grenade']);
const DPS_MAX = 170; // tope de daño por segundo para que ninguna arma creada sea injusta
// Convierte las estadísticas que usa el juego (g.dmg, g.rate…) a la escala del servidor (vida 100).
function armaDeStats(st, base) {
  const proj = limpia(st.proj, 12);
  const A = { dmg: acotar(+st.dmg * 2.5, 3, 120, base.dmg), cad: acotar(+st.rate, .3, 14, base.cad), alc: acotar(+st.range, 1.5, 300, base.alc),
    perdigones: Math.round(acotar(+st.pellets, 1, 12, 1)), splash: EXPLOSIVOS.has(proj) ? acotar(+st.splash, 1, 8, 4) : 0, proj };
  const dps = A.dmg * A.cad * A.perdigones; if (dps > DPS_MAX) A.dmg = Math.max(2, A.dmg * DPS_MAX / dps);
  return A;
}
const TOKEN = () => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
const VEL_PIE = 11, VEL_VEH = 75, VEL_VUELO = 120; // m/s máximos (con margen)
const R_JUG = .55, ALTO_JUG = 1.8;
const CHAT_RAPIDO = ['¡Hola!', '¡Gracias!', '¡Ayuda!', '¡Sígueme!', '¡Cuidado!', '¡Bien jugado!', '¡Vamos!', 'Espera', 'Sí', 'No', '¡Reagrúpense!', 'Necesito munición'];

const rnd = Math.random;
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
const acotar = (n, minimo, maximo, fallback) => Number.isFinite(n) ? Math.min(maximo, Math.max(minimo, n)) : fallback;
const limpia = (s, n) => String(s == null ? '' : s).replace(/[<>&"'`\\\u0000-\u001f]/g, '').trim().slice(0, n);

// rayo contra cilindro vertical (aproxima el cuerpo): devuelve distancia o -1
function rayoCilindro(o, d, c, r, h) {
  const ox = o.x - c.x, oz = o.z - c.z, a = d.x * d.x + d.z * d.z;
  if (a < 1e-6) return -1;
  const b = 2 * (ox * d.x + oz * d.z), cc = ox * ox + oz * oz - r * r, disc = b * b - 4 * a * cc;
  if (disc < 0) return -1;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  if (t < 0) return -1;
  const y = o.y + d.y * t;
  return y >= c.y && y <= c.y + h ? t : -1;
}

class Sala {
  constructor(codigo, modo, opciones = {}) {
    this.codigo = codigo; this.modo = MODOS[modo] ? modo : 'coop'; this.M = MODOS[this.modo];
    this.publica = opciones.publica !== false; this.max = opciones.max || 8;
    this.semilla = (Math.random() * 1e9) | 0; this.tick = 0; this.t = 0;
    this.jug = new Map(); this.npc = new Map(); this.obj = new Map(); this.bloques = new Map();
    this.sigId = 1; this.eventos = []; this.vacioDesde = Date.now(); this.fin = null;
    this.oleada = 0; this.esperaOleada = 5; this.tPatrulla = 20;
    this.ronda = { inicio: 0, fin: (this.M.minutos || 0) * 60 };
    this.circuito = this.modo === 'carreras' ? this.crearCircuito() : null;
    this.coop = this.modo === 'coop' ? new MisionCoop(this, limpia) : null;
  }
  crearCircuito() { const n = 8, R = 140, out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push({ x: Math.cos(a) * R * (1 + .25 * Math.sin(a * 3)), z: Math.sin(a) * R }) } return out }
  id() { return this.sigId++ }
  ev(e) { this.eventos.push(e) }
  lleno() { return this.jug.size >= this.max }

  unir(sock, datos) {
    const id = this.id();
    const j = { id, sock, nombre: limpia(datos.nombre, 16) || 'Artífice ' + id, aspecto: limpia(datos.aspecto, 24) || 'civil',
      color: /^#[0-9a-f]{6}$/i.test(datos.color || '') ? datos.color : '#4aa8ff',
      x: 22 + (rnd() - .5) * 8, y: 0, z: 22 + (rnd() - .5) * 8, yaw: 0, pitch: 0, veh: 0, hp: 100, vivo: true, muerto: 0,
      pts: 0, muertes: 0, equipo: 0, ack: 0, ultT: this.t, hist: [], strikes: 0, ultDisparo: {}, msgs: 0, ultChat: -9,
      cp: 0, vuelta: 0, llegada: 0, ping: 0, w: 0, gen: 0, vid: '', token: TOKEN(), desc: 0, ultCrear: -9, ultTp: -9 };
    if (this.M.equipos) { let a = 0, b = 0; for (const o of this.jug.values()) o.equipo === 1 ? a++ : b++; j.equipo = a <= b ? 1 : 2 }
    if (this.circuito) { const c = this.circuito[0]; j.x = c.x + (rnd() - .5) * 6; j.z = c.z + 6 + (rnd() - .5) * 6 }
    this.jug.set(id, j); this.vacioDesde = 0;
    this.ev({ t: 'entra', id, nombre: j.nombre, aspecto: j.aspecto, color: j.color, equipo: j.equipo });
    this.coop?.publicar();
    return j;
  }
  salir(j) { if (!this.jug.has(j.id)) return; this.jug.delete(j.id); this.coop?.salir(j); this.ev({ t: 'sale', id: j.id, nombre: j.nombre }); if (!this.jug.size) this.vacioDesde = Date.now() }

  // ---- reconexión: el jugador se queda 25 s esperando a que vuelva (cambio de Wi-Fi a datos, app en segundo plano) ----
  desconectar(j) { if (!this.jug.has(j.id)) return; j.desc = this.t || .001; j.sock = null; this.ev({ t: 'aviso', txt: j.nombre + ' perdió la conexión…' }) }
  volver(sock, token) {
    for (const j of this.jug.values()) if (token && j.token === token) { j.sock = sock; j.desc = 0; j.gen++; j.ultT = this.t; this.ev({ t: 'aviso', txt: j.nombre + ' volvió' }); return j }
    return null;
  }
  bienvenida(j) {
    return { t: 'bienvenida', id: j.id, sala: this.codigo, modo: this.modo, modoNombre: this.M.n, semilla: this.semilla, tick: this.tick, tasa: 20, token: j.token, gen: j.gen,
      equipo: j.equipo, posicion:{x:j.x,y:j.y,z:j.z}, circuito: this.circuito, chatRapido: CHAT_RAPIDO,
      misionCoop: this.coop?.estado(), jugadores: [...this.jug.values()].map(o => this.pub(o)), objetos: [...this.obj.values()], bloques: [...this.bloques.values()] };
  }
  pub(o) { return { id: o.id, nombre: o.nombre, aspecto: o.aspecto, color: o.color, equipo: o.equipo, pts: o.pts, muertes: o.muertes } }

  // ---- entrada del cliente: posición predicha. El servidor la valida (anti-teletransporte / anti-velocidad) ----
  entrada(j, m) {
    if (!j.vivo) return;
    const s = m.s | 0; if (s <= j.ack) return; j.ack = s;
    if ((m.g | 0) !== j.gen) return; // posición enviada antes de una corrección o reaparición: se ignora
    const x = +m.x, y = +m.y, z = +m.z;
    if (![x, y, z].every(Number.isFinite)) return;
    const dt = Math.max(.05, this.t - j.ultT); j.ultT = this.t;
    const w = Math.max(0, Math.min(64, m.w | 0));
    j.vid = j.veh ? limpia(m.vid, 24) : '';
    // cambio de mundo o teletransporte del juego (portal, interior, viaje): permitido en modos sin competición, 1 cada 2 s
    const libre = !['muerte', 'equipos', 'carreras'].includes(this.modo);
    if (w !== j.w || (m.tp && libre && this.t - j.ultTp > 2)) {
      if (y >= -5 && y <= 600) { j.ultTp = this.t; j.w = w; j.x = x; j.y = y; j.z = z; j.yaw = +m.yaw || 0; j.veh = m.v | 0; return }
    }
    const vmax = m.v === 2 ? VEL_VUELO : m.v === 1 ? VEL_VEH : VEL_PIE;
    const dx = x - j.x, dz = z - j.z, dh = Math.hypot(dx, dz), lim = vmax * dt * 1.35 + 1.2;
    const dy = y - j.y, limY = (m.v === 2 ? VEL_VUELO : 30) * dt + 2;
    if (dh > lim || Math.abs(dy) > limY || y < -5 || y > 600) {
      if (!m.tp) j.strikes++; j.gen++;
      const k = Math.min(1, lim / Math.max(dh, 1e-6));
      j.x += dx * k; j.z += dz * k; j.y = Math.max(0, Math.min(600, j.y + Math.sign(dy) * Math.min(Math.abs(dy), limY)));
      this.enviar(j, { t: 'corr', x: j.x, y: j.y, z: j.z, s, g: j.gen });
      if (j.strikes > 40) { this.enviar(j, { t: 'expulsado', motivo: 'Movimiento imposible (posible trampa)' }); try { j.sock.close() } catch (e) { } }
    } else { j.x = x; j.y = y; j.z = z; j.strikes = Math.max(0, j.strikes - .2) }
    j.yaw = +m.yaw || 0; j.pitch = Math.max(-1.6, Math.min(1.6, +m.pitch || 0)); j.veh = Math.max(0, Math.min(2, m.v | 0)); j.vid = j.veh ? limpia(m.vid, 24) : ''; j.vehCoop = j.veh ? m.vehCoop | 0 : 0;
  }

  // ---- disparo: el servidor calcula el impacto con compensación de latencia (máx. 250 ms) ----
  disparo(j, m) {
    if (!j.vivo || this.fin) return;
    const id = m.arma === 'melee' ? 'melee' : ARMAS[m.arma] ? m.arma : (m.creada ? 'creado' : 'pistola');
    const st = id !== 'melee' && m.st && typeof m.st === 'object' ? m.st : null;
    const compartida = this.coop && Number.isInteger(m.armaCoop) ? this.obj.get(m.armaCoop) : null;
    const gun = compartida?.misionCoop && compartida.obj.kind === 'weapon' ? compartida.obj.gun : null;
    const base = ARMAS[id];
    const A = gun ? {
      dmg: acotar(gun.dmg, 4, 120, base.dmg), cad: acotar(gun.rate, .4, 14, base.cad),
      alc: acotar(gun.range, .8, 200, base.alc), perdigones: Math.round(acotar(gun.pellets, 1, 8, base.perdigones || 1)),
    } : st ? armaDeStats(st, base) : base;
    const clave = limpia(m.arma, 40) || id;
    const last = j.ultDisparo[clave] || -9; if (this.t - last < (1 / A.cad) * .75) return; // anti-cadencia (con margen por la red)
    j.ultDisparo[clave] = this.t;
    const o = { x: j.x, y: j.y + 1.6, z: j.z };
    let d = { x: +m.dx, y: +m.dy, z: +m.dz }; const l = Math.hypot(d.x, d.y, d.z); if (!(l > .1)) return; d = { x: d.x / l, y: d.y / l, z: d.z / l };
    const atras = Math.min(.25, (j.ping || 0) / 2000 + .1);
    const alcance = Number.isFinite(m.alcance) ? Math.max(0, Math.min(A.alc, m.alcance)) : A.alc;
    const nPerd = A.perdigones || 1; const golpes = [];
    const coopId = gun ? compartida.id : null;
    for (let k = 0; k < nPerd; k++) {
      const dd = nPerd > 1 ? { x: d.x + (rnd() - .5) * .08, y: d.y + (rnd() - .5) * .08, z: d.z + (rnd() - .5) * .08 } : d;
      let mejor = null, tm = alcance, cabeza = false;
      for (const v of this.jug.values()) {
        if (!this.puedeHerir(j, v)) continue;
        const p = this.posAtras(v, atras); const t = rayoCilindro(o, dd, p, R_JUG, ALTO_JUG);
        if (t >= 0 && t < tm) { tm = t; mejor = v; cabeza = o.y + dd.y * t - p.y > 1.45 }
      }
      if (j.w === 0) for (const n of this.npc.values()) { const t = rayoCilindro(o, dd, n, .7, n.h); if (t >= 0 && t < tm) { tm = t; mejor = n; cabeza = o.y + dd.y * t - n.y > n.h * .8 } }
      if (A.splash) { this.explosion(j, { x: o.x + dd.x * tm, y: o.y + dd.y * tm, z: o.z + dd.z * tm }, A.splash, A.dmg, coopId); break }
      if (mejor) golpes.push([mejor, cabeza]);
    }
    for (const [v, cab] of golpes) this.danar(v, A.dmg * (cab ? 1.8 : 1), j, coopId, cab);
    this.ev({ t: 'tiro', id: j.id, arma: id, x: o.x, y: o.y, z: o.z, dx: d.x, dy: d.y, dz: d.z });
  }
  puedeHerir(j, v) {
    if (v === j || !v.vivo || v.desc || v.w !== j.w) return false;
    if (this.modo === 'muerte') return true;
    return this.M.equipos ? v.equipo !== j.equipo : !!this.M.fuegoAmigo;
  }
  explosion(j, c, r, dmg, coopId) {
    for (const v of this.jug.values()) { if (!this.puedeHerir(j, v)) continue; const d = Math.hypot(v.x - c.x, v.y + .9 - c.y, v.z - c.z); if (d < r) this.danar(v, dmg * (1 - d / r * .7), j, coopId) }
    if (j.w === 0) for (const n of [...this.npc.values()]) { const d = Math.hypot(n.x - c.x, n.y + n.h / 2 - c.y, n.z - c.z); if (d < r + .5) this.danar(n, dmg * (1 - Math.min(1, d / r) * .7), j, coopId) }
    this.ev({ t: 'boom', x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), r });
  }
  posAtras(v, s) { const tt = this.t - s; for (let i = v.hist.length - 1; i >= 0; i--) if (v.hist[i].t <= tt) return v.hist[i]; return v }

  danar(v, dmg, src, armaCoop, cabeza) {
    if (v.npc) { if (!this.npc.has(v.id)) return; v.hp -= dmg; if (src && src.id && !src.npc) this.ev({ t: 'golpe', npc: 1, id: v.id, por: src.id, cab: cabeza ? 1 : 0 }); if (v.hp <= 0) { this.npc.delete(v.id); this.coop?.baja(v, armaCoop); this.ev({ t: 'npcMuere', id: v.id, por: src.id }); if (src.pts != null) src.pts += 1 } return }
    if (!v.vivo) return; v.hp -= dmg; this.ev({ t: 'golpe', id: v.id, por: src.id || 0, hp: Math.max(0, Math.round(v.hp)), cab: cabeza ? 1 : 0 });
    if (v.hp <= 0) {
      v.vivo = false; v.hp = 0; v.muerto = this.t; v.muertes++;
      if (src && src.id && !src.npc && src !== v) { src.pts++; }
      this.ev({ t: 'baja', id: v.id, por: src && src.id || 0, nombrePor: src && src.nombre || 'una criatura', nombre: v.nombre });
      this.comprobarMeta();
    }
  }
  comprobarMeta() {
    if (this.fin) return;
    if (this.modo === 'muerte') { for (const j of this.jug.values()) if (j.pts >= this.M.meta) return this.terminar(j.nombre + ' gana la partida') }
    if (this.modo === 'equipos') { const s = [0, 0, 0]; for (const j of this.jug.values()) s[j.equipo] += j.pts; if (s[1] >= this.M.meta) return this.terminar('Gana el equipo ROJO'); if (s[2] >= this.M.meta) return this.terminar('Gana el equipo AZUL') }
    if (this.modo === 'oleadas') { const vivos = [...this.jug.values()].filter(j => j.vivo); if (this.jug.size && !vivos.length) return this.terminar('Cayeron todos en la oleada ' + this.oleada) }
  }
  terminar(txt) { this.fin = { txt, t: this.t }; this.ev({ t: 'fin', txt, tabla: this.tabla() }) }
  reiniciar() {
    this.fin = null; this.finCarrera = 0; this.oleada = 0; this.esperaOleada = 5; this.npc.clear(); this.ronda.inicio = this.t;
    for (const j of this.jug.values()) { j.pts = 0; j.muertes = 0; j.cp = 0; j.vuelta = 0; j.llegada = 0; this.revivir(j) }
    this.ev({ t: 'ronda', txt: 'Nueva ronda: ' + this.M.n });
  }
  revivir(j) { j.vivo = true; j.hp = 100; j.w = 0; j.gen++; const a = rnd() * 6.28, r = this.modo === 'coop' ? 8 : 40 + rnd() * 40; j.x = 22 + Math.cos(a) * r; j.z = 22 + Math.sin(a) * r; j.y = 0; j.strikes = 0; j.ultT = this.t; this.enviar(j, { t: 'corr', x: j.x, y: j.y, z: j.z, revive: 1, g: j.gen }) }
  tabla() { return [...this.jug.values()].map(j => ({ id: j.id, nombre: j.nombre, pts: j.pts, muertes: j.muertes, equipo: j.equipo, vuelta: j.vuelta, llegada: j.llegada })).sort((a, b) => b.pts - a.pts) }

  // ---- objetos creados por texto: el cliente los genera offline; el servidor solo guarda y reparte el resultado ----
  crear(j, m) {
    if (m.forja !== undefined) return this.coop?.recibir(j, m);
    if (this.t - j.ultCrear < 2) return this.enviar(j, { t: 'aviso', txt: 'Espera un momento antes de compartir otra creación' });
    j.ultCrear = this.t;
    const o = m.obj || {}; const txt = JSON.stringify(o); if (txt.length > 60000) return this.enviar(j, { t: 'aviso', txt: 'Ese objeto es demasiado grande para compartirlo' });
    this.guardarCreacion(j, { ...m, obj: o });
  }
  guardarCreacion(j, m, misionCoop) {
    if (this.obj.size >= 200) { const k = [...this.obj.keys()].find(id => id !== this.coop?.objeto); this.obj.delete(k); this.ev({ t: 'objQuita', id: k }) }
    const id = this.id(); const reg = { id, de: j.id, texto: limpia(m.texto, 70), obj: m.obj, misionCoop, x: +m.x || j.x, z: +m.z || j.z, y: +m.y || 0 };
    this.obj.set(id, reg); this.ev({ t: 'obj', o: reg }); return reg;
  }
  bloque(j, m) {
    if (this.modo !== 'construccion' && this.modo !== 'coop') return;
    j.bloquesSeg = (j.bloquesSeg || 0) + 1; if (j.bloquesSeg > 12) return; // máx. 12 por segundo
    if (m.quitar) { if (this.bloques.get(m.quitar)?.de === j.id && this.bloques.delete(m.quitar)) this.ev({ t: 'bloqueQuita', id: m.quitar }); return }
    if (this.bloques.size >= (this.M.maxBloques || 800)) return;
    const dim = v => Math.min(6, Math.max(.2, +v || 1.5)); const b = { id: this.id(), x: +(+m.x).toFixed(2), y: Math.max(0, +(+m.y).toFixed(2)), z: +(+m.z).toFixed(2), w: dim(m.w), h: dim(m.h), d: dim(m.d), c: (m.c | 0) & 0xffffff, de: j.id };
    if (![b.x, b.y, b.z].every(Number.isFinite) || Math.hypot(b.x - j.x, b.z - j.z) > 12) return;
    this.bloques.set(b.id, b); this.ev({ t: 'bloque', b });
  }
  chat(j, m) {
    if (this.t - j.ultChat < .8) return; j.ultChat = this.t;
    const txt = m.r != null ? CHAT_RAPIDO[m.r | 0] : limpia(m.txt, 80); if (!txt) return;
    this.ev({ t: 'chat', id: j.id, nombre: j.nombre, txt, equipo: this.M.equipos ? j.equipo : 0 });
  }

  // ---- NPC: oleadas y patrullas (persiguen al jugador más cercano; sin colisión con la ciudad, ver informe) ----
  npcNuevo(cerca, tipo) {
    const a = rnd() * 6.28, r = 45 + rnd() * 25, id = this.id();
    const T = { zombi: { hp: 60, vel: 3.2, dmg: 12, h: 1.8 }, rata: { hp: 25, vel: 5.5, dmg: 6, h: .6 }, robot: { hp: 140, vel: 2.6, dmg: 20, h: 2.2 } }[tipo] || { hp: 60, vel: 3, dmg: 10, h: 1.8 };
    const n = Object.assign({ id, npc: 1, tipo, x: cerca.x + Math.cos(a) * r, y: 0, z: cerca.z + Math.sin(a) * r, yaw: 0, cd: 0 }, T, { max: T.hp });
    this.npc.set(id, n); return n;
  }
  pasoNpc(dt) {
    const vivos = [...this.jug.values()].filter(j => j.vivo && !j.desc && j.w === 0);
    if (this.M.npc === 'oleadas' && !this.fin && vivos.length) {
      if (!this.npc.size) { this.esperaOleada -= dt; if (this.esperaOleada <= 0) { this.oleada++; const n = 3 + this.oleada * 2; for (let i = 0; i < n; i++) this.npcNuevo(vivos[i % vivos.length], this.oleada > 3 && i % 4 === 0 ? 'robot' : i % 3 === 0 ? 'rata' : 'zombi'); for (const j of this.jug.values()) if (!j.vivo) this.revivir(j); this.esperaOleada = 6; this.ev({ t: 'oleada', n: this.oleada, enemigos: n }) } }
    }
    if (this.M.npc === 'patrullas' && vivos.length) { this.tPatrulla -= dt; if (this.tPatrulla <= 0 && this.npc.size < 6 + vivos.length * 2) { this.tPatrulla = 25; for (let i = 0; i < 3; i++) this.npcNuevo(vivos[(rnd() * vivos.length) | 0], 'zombi') } }
    for (const n of this.npc.values()) {
      let b = null, bd = 1e9; for (const j of vivos) { const d = dist2(n, j); if (d < bd) { bd = d; b = j } }
      if (!b) continue; const d = Math.sqrt(bd); n.yaw = Math.atan2(-(b.x - n.x), -(b.z - n.z)); n.cd -= dt;
      if (d > 1.4) { n.x += (b.x - n.x) / d * n.vel * dt; n.z += (b.z - n.z) / d * n.vel * dt }
      else if (n.cd <= 0 && Math.abs(b.y - n.y) < 2.2) { n.cd = 1; this.danar(b, n.dmg, n) }
      if (d > 220) this.npc.delete(n.id);
    }
  }
  pasoCarrera() {
    if (!this.circuito || this.fin) return; const C = this.circuito;
    for (const j of this.jug.values()) {
      if (j.llegada) continue; const c = C[j.cp % C.length];
      if (Math.hypot(j.x - c.x, j.z - c.z) < 12) { j.cp++; if (j.cp % C.length === 0) { j.vuelta++; this.enviar(j, { t: 'aviso', txt: 'Vuelta ' + j.vuelta + ' / ' + this.M.vueltas }) }
        if (j.vuelta >= this.M.vueltas) { const pos = [...this.jug.values()].filter(o => o.llegada).length + 1; j.llegada = pos; j.pts = 10 - pos; this.ev({ t: 'meta', id: j.id, nombre: j.nombre, pos }); if (pos === 1) { this.ganadorCarrera = j.nombre; this.finCarrera = this.t + 20 } } }
    }
    if (this.finCarrera && this.t >= this.finCarrera) { this.finCarrera = 0; return this.terminar(this.ganadorCarrera + ' gana la carrera') }
    if ([...this.jug.values()].every(j => j.llegada) && this.jug.size) { this.finCarrera = 0; this.terminar('Carrera terminada') }
  }

  paso(dt) {
    this.t += dt; this.tick++;
    for (const j of [...this.jug.values()]) if (j.desc && this.t - j.desc > 25) this.salir(j);
    for (const j of this.jug.values()) {
      j.hist.push({ t: this.t, x: j.x, y: j.y, z: j.z }); if (j.hist.length > 30) j.hist.shift();
      if (!j.vivo && this.t - j.muerto > 4 && this.modo !== 'oleadas') this.revivir(j);
      j.bloquesSeg = Math.max(0, (j.bloquesSeg || 0) - 12 * dt);
    }
    this.pasoNpc(dt); this.pasoCarrera(); this.coop?.paso();
    if (this.ronda.fin && !this.fin && this.t - this.ronda.inicio > this.ronda.fin) this.terminar('Se acabó el tiempo');
    if (this.fin && this.t - this.fin.t > 12) this.reiniciar();
    // instantánea compacta para todos
    const snap = { t: 'snap', k: this.tick,
      j: [...this.jug.values()].map(j => [j.id, +j.x.toFixed(2), +j.y.toFixed(2), +j.z.toFixed(2), +j.yaw.toFixed(3), j.hp | 0, j.vivo ? 1 : 0, j.veh, j.pts, j.equipo, j.w, j.vid]),
      n: [...this.npc.values()].map(n => [n.id, n.tipo, +n.x.toFixed(2), +n.z.toFixed(2), +n.yaw.toFixed(2), Math.round(n.hp / n.max * 100)]) };
    const evs = this.eventos; this.eventos = [];
    for (const j of this.jug.values()) { snap.a = j.ack; this.enviar(j, snap); if (evs.length) this.enviar(j, { t: 'ev', e: evs }) }
  }
  enviar(j, m) { try { if (j.sock && j.sock.readyState === 1) j.sock.send(JSON.stringify(m)) } catch (e) { } }
}

module.exports = { Sala, MODOS, ARMAS, CHAT_RAPIDO, limpia, rayoCilindro };
