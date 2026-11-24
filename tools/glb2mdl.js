// Convierte los GLB de la fábrica de Blender (arte/modelos/*.glb) al formato compacto MDLS del juego
// (posiciones Int16, normales Int8, color Uint8, ranura de color Uint8, índices Uint16, en base64)
// y genera fuente/modelos_blender.js. Uso: node tools/glb2mdl.js
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), DIR = path.join(RAIZ, 'arte', 'modelos');
let MeshoptDecoder = null;
try { MeshoptDecoder = require(path.join(RAIZ, 'tools', 'blender', 'node_modules', 'meshoptimizer')).MeshoptDecoder } catch (e) { try { MeshoptDecoder = require('meshoptimizer').MeshoptDecoder } catch (x) { } }

function leerGLB(f) {
  const b = fs.readFileSync(f); if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('no es GLB: ' + f);
  let o = 12, json = null, bin = null;
  while (o < b.length) { const len = b.readUInt32LE(o), tipo = b.readUInt32LE(o + 4); const d = b.subarray(o + 8, o + 8 + len); if (tipo === 0x4e4f534a) json = JSON.parse(d.toString('utf8')); else bin = d; o += 8 + len }
  return { json, bin };
}
function vista(g, i) {
  const bv = g.json.bufferViews[i]; const ext = bv.extensions && bv.extensions.EXT_meshopt_compression;
  if (ext) {
    if (!MeshoptDecoder) throw new Error('falta meshoptimizer para descomprimir');
    const src = g.bin.subarray(ext.byteOffset || 0, (ext.byteOffset || 0) + ext.byteLength); const dst = new Uint8Array(ext.count * ext.byteStride);
    MeshoptDecoder.decodeGltfBuffer(dst, ext.count, ext.byteStride, src, ext.mode, ext.filter || 'NONE');
    return { buf: Buffer.from(dst.buffer), stride: ext.byteStride };
  }
  return { buf: g.bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength), stride: bv.byteStride || 0 };
}
const COMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function accesor(g, i) {
  const a = g.json.accessors[i], v = vista(g, a.bufferView), n = COMP[a.type], out = new Float32Array(a.count * n);
  const T = { 5126: [4, 'readFloatLE'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5121: [1, 'readUInt8'], 5122: [2, 'readInt16LE'], 5120: [1, 'readInt8'] }[a.componentType];
  const stride = v.stride || T[0] * n, base = a.byteOffset || 0;
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) {
    let x = v.buf[T[1]](base + k * stride + c * T[0]);
    if (a.normalized) x = a.componentType === 5121 ? x / 255 : a.componentType === 5123 ? x / 65535 : a.componentType === 5120 ? Math.max(x / 127, -1) : Math.max(x / 32767, -1);
    out[k * n + c] = x;
  }
  return out;
}
// matrices de nodo (columna mayor)
function matNodo(n) {
  if (n.matrix) return n.matrix.slice();
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1], [tx, ty, tz] = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
}
const mul = (a, b) => { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o };
const lin2srgb = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;

// Recorre la escena y junta los triángulos en coordenadas del juego.
// orient: 'frente-x' (vehículos/armas modelados mirando a +X en Blender) o 'frente-y' (personajes mirando a -Y).
function triangulos(g, orient, slotDe) {
  const J = g.json, out = []; const mundo = new Map();
  const visitar = (i, M) => { const n = J.nodes[i], W = mul(M, matNodo(n)); mundo.set(i, W); for (const c of n.children || []) visitar(c, W) };
  for (const r of J.scenes[J.scene || 0].nodes) visitar(r, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  for (const [ni, W] of mundo) {
    const n = J.nodes[ni]; if (n.mesh == null) continue;
    const skin = n.skin != null ? J.skins[n.skin] : null, jn = skin ? skin.joints.map(j => J.nodes[j].name) : null;
    for (const pr of J.meshes[n.mesh].primitives) {
      const P = accesor(g, pr.attributes.POSITION), N = accesor(g, pr.attributes.NORMAL), I = pr.indices != null ? accesor(g, pr.indices) : Float32Array.from({ length: P.length / 3 }, (_, k) => k);
      const JO = skin && pr.attributes.JOINTS_0 != null ? accesor(g, pr.attributes.JOINTS_0) : null, WE = JO ? accesor(g, pr.attributes.WEIGHTS_0) : null;
      const mat = pr.material != null ? J.materials[pr.material] : {}; const bc = (mat.pbrMetallicRoughness && mat.pbrMetallicRoughness.baseColorFactor) || [.8, .8, .8, 1];
      const col = [lin2srgb(bc[0]), lin2srgb(bc[1]), lin2srgb(bc[2])], slot = slotDe(mat.name || '');
      const Wm = skin ? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] : W; // la malla con piel ya está en pose de reposo
      const tr = (x, y, z, w) => [Wm[0] * x + Wm[4] * y + Wm[8] * z + Wm[12] * w, Wm[1] * x + Wm[5] * y + Wm[9] * z + Wm[13] * w, Wm[2] * x + Wm[6] * y + Wm[10] * z + Wm[14] * w];
      const conv = ([x, y, z]) => orient === 'frente-x' ? [z, y, -x] : [-x, y, -z];
      const vs = []; for (let k = 0; k < P.length / 3; k++) {
        const p = conv(tr(P[k * 3], P[k * 3 + 1], P[k * 3 + 2], 1)); let nn = conv(tr(N[k * 3], N[k * 3 + 1], N[k * 3 + 2], 0)); const l = Math.hypot(...nn) || 1; nn = nn.map(v => v / l);
        let hueso = null; if (JO) { let bw = -1; for (let c = 0; c < 4; c++) if (WE[k * 4 + c] > bw) { bw = WE[k * 4 + c]; hueso = jn[JO[k * 4 + c]] } }
        vs.push({ p, n: nn, c: col, s: slot, hueso, mn: mat.name || '' });
      }
      for (let k = 0; k < I.length; k += 3) out.push([vs[I[k]], vs[I[k + 1]], vs[I[k + 2]]]);
    }
  }
  return out;
}
function empaquetar(tris, pv) {
  const mapa = new Map(), V = [], I = [];
  for (const t of tris) for (const v of t) { let i = mapa.get(v); if (i == null) { i = V.length; mapa.set(v, i); V.push(v) } I.push(i) }
  if (V.length > 65535) throw new Error('demasiados vértices en una pieza');
  const nv = V.length, ni = I.length, buf = Buffer.alloc(nv * 6 + nv * 3 + nv * 3 + nv + ni * 2); let o = 0;
  for (const v of V) for (let k = 0; k < 3; k++) { buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round((v.p[k] - pv[k]) * 2000))), o); o += 2 }
  for (const v of V) for (let k = 0; k < 3; k++) { buf.writeInt8(Math.round(v.n[k] * 127), o); o += 1 }
  for (const v of V) for (let k = 0; k < 3; k++) { buf.writeUInt8(Math.round(Math.max(0, Math.min(1, v.c[k])) * 255), o); o += 1 }
  for (const v of V) { buf.writeUInt8(v.s, o); o += 1 }
  for (const i of I) { buf.writeUInt16LE(i, o); o += 2 }
  return { nv, ni, b: buf.toString('base64'), pv: pv.map(v => +v.toFixed(4)) };
}
function extension(tris) { const e = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const t of tris) for (const v of t) for (let k = 0; k < 3; k++) { e[k] = Math.min(e[k], v.p[k]); e[k + 3] = Math.max(e[k + 3], v.p[k]) } return e.map(v => +v.toFixed(3)) }

// ---- reglas de ranuras de color (las mismas que usa juego9: 1 piel, 2 pelo, 3 camisa, 4 pantalón, 5 zapatos, 7 pintura) ----
const slotPersona = m => /^piel/.test(m) ? 1 : /^pelo/.test(m) ? 2 : /^camisa/.test(m) ? 3 : /^pantalon/.test(m) ? 4 : /^zapatos/.test(m) ? 5 : 0;
const slotVehiculo = m => /^pintura/.test(m) ? 7 : 0;
const slotArma = m => /acento/.test(m) ? 7 : 0;
const PARTE = h => !h ? 'body' : /cabeza|cuello/.test(h) ? 'head' : /\.R$/.test(h) && /brazo|mano/.test(h) ? 'armR' : /\.L$/.test(h) && /brazo|mano/.test(h) ? 'armL' : /\.R$/.test(h) && /muslo|pierna|pie/.test(h) ? 'legR' : /\.L$/.test(h) && /muslo|pierna|pie/.test(h) ? 'legL' : 'body';

function persona(f) {
  const g = leerGLB(f), tris = triangulos(g, 'frente-y', slotPersona); const piezas = {};
  for (const t of tris) { const cnt = {}; for (const v of t) { const p = PARTE(v.hueso); cnt[p] = (cnt[p] || 0) + 1 } const p = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0]; (piezas[p] = piezas[p] || []).push(t) }
  // pivotes en las articulaciones (en coordenadas del juego: X = -x de Blender)
  const PV = { body: [0, 0, 0], head: [0, 1.53, 0], armR: [.2, 1.45, 0], armL: [-.2, 1.45, 0], legR: [.1, .92, 0], legL: [-.1, .92, 0] };
  const parts = {}; for (const [nm, ts] of Object.entries(piezas)) parts[nm] = Object.assign(empaquetar(ts, PV[nm]), { r: nm });
  // variante con brazos al frente (para sostener armas): gira los brazos 80° alrededor del hombro
  for (const nm of ['armR', 'armL']) {
    if (!piezas[nm]) continue; const pv = PV[nm], a = 80 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), memo = new Map();
    const rot = v => { if (memo.has(v)) return memo.get(v); const y = v.p[1] - pv[1], z = v.p[2] - pv[2], ny = v.n[1], nz = v.n[2];
      const r = Object.assign({}, v, { p: [v.p[0], pv[1] + y * c - z * s, pv[2] + y * s + z * c], n: [v.n[0], ny * c - nz * s, ny * s + nz * c] }); memo.set(v, r); return r };
    parts[nm + 'f'] = Object.assign(empaquetar(piezas[nm].map(t => t.map(rot)), pv), { r: nm + 'f' });
  }
  return { parts, H: 1.86, ext: extension(tris) };
}
function rigido(f, slot, separarRuedas) {
  const g = leerGLB(f), tris = triangulos(g, 'frente-x', slot), ext = extension(tris);
  if (!separarRuedas) return { parts: { body: Object.assign(empaquetar(tris, [0, 0, 0]), { r: 'body' }) }, ext };
  // ruedas: triángulos negros (goma) o metálicos claros por debajo de 0,8 m, agrupados por cuadrante
  const body = [], ruedas = {};
  for (const t of tris) { const cy = (t[0].p[1] + t[1].p[1] + t[2].p[1]) / 3, cx = (t[0].p[0] + t[1].p[0] + t[2].p[0]) / 3, cz = (t[0].p[2] + t[1].p[2] + t[2].p[2]) / 3;
    const esRueda = /^(goma|llanta)/.test(t[0].mn) && cy < 1.2;
    if (esRueda) { const k = (Math.abs(cx) < .2 ? 'c' : cx > 0 ? 'd' : 'i') + (cz > 0 ? 't' : 'f'); (ruedas[k] = ruedas[k] || []).push(t) } else body.push(t) }
  const parts = { body: Object.assign(empaquetar(body, [0, 0, 0]), { r: 'body' }) }; let i = 0;
  for (const ts of Object.values(ruedas)) { const e = extension(ts), pv = [(e[0] + e[3]) / 2, (e[1] + e[4]) / 2, (e[2] + e[5]) / 2]; parts['wheel' + i++] = Object.assign(empaquetar(ts, pv), { r: 'wheel' }) }
  return { parts, ext };
}

(async () => {
if (MeshoptDecoder && MeshoptDecoder.ready) await MeshoptDecoder.ready;
const MD = {}, info = [];
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.glb') && !f.includes('_lod') && !f.includes('.crudo'))) {
  const id = f.replace('.glb', ''), p = path.join(DIR, f);
  try {
    if (id.startsWith('personaje_')) MD['b_' + id.slice(10)] = persona(p);
    else if (id.startsWith('vehiculo_')) MD['b_' + id.slice(9)] = rigido(p, slotVehiculo, true);
    else if (id.startsWith('arma_')) MD['b_' + id.slice(5)] = rigido(p, slotArma, false);
    else if (id.startsWith('prop_') && !id.startsWith('prop_arbol')) MD['b_' + id.slice(5)] = rigido(p, () => 0, false);
    else continue;
    const m = MD[Object.keys(MD).pop()]; info.push(id + ': ' + Object.entries(m.parts).map(([k, v]) => k + '(' + v.nv + 'v)').join(' '));
  } catch (e) { info.push(id + ': ERROR ' + e.message) }
}
const js = '/* ===== Modelos de la fábrica de Blender (tools/blender) convertidos por tools/glb2mdl.js — NO editar a mano ===== */\nconst MDLS_B=' + JSON.stringify(MD) + ';\n';
fs.writeFileSync(path.join(RAIZ, 'fuente', 'modelos_blender.js'), js);
console.log(info.join('\n')); console.log('modelos_blender.js', (js.length / 1024).toFixed(0), 'KB');
})();
