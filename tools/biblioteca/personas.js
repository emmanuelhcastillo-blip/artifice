// Personas realistas para el juego: cuerpo humano CC0 (Quaternius "Universal Base Characters") + animaciones CC0
// (Quaternius "Universal Animation Library", mismo esqueleto) -> formato M3D del juego (ver convertir.js y fuente/gltf3d.js).
// La ropa no viene en el modelo base: cada triángulo se asigna a una región (piel, camisa, pantalón, zapatos, pelo...) según el
// hueso que más lo mueve, y el juego pinta cada región con el color de esa persona (uMul), así 2 modelos dan cientos de vecinos distintos.
// Uso: node personas.js <carpeta UBC> <UAL1_Standard.glb> [salida=../../www/modelos3d]
const fs = require('fs'), path = require('path');
const UBC = process.argv[2], UALF = process.argv[3], SAL = path.resolve(process.argv[4] || path.join(__dirname, '..', '..', 'www', 'modelos3d'));
if (!UBC || !UALF) { console.error('uso: node personas.js <carpeta UBC> <UAL1_Standard.glb> [salida]'); process.exit(1) }
fs.mkdirSync(path.join(SAL, 't'), { recursive: true });
const { execFileSync } = require('child_process'); const { MeshoptSimplifier } = require('meshoptimizer'); let DEC = .6;

function leerGLTF(f) { const json = JSON.parse(fs.readFileSync(f)), dir = path.dirname(f); const bin = fs.readFileSync(path.join(dir, json.buffers[0].uri)); return { json, bin, dir } }
function leerGLB(f) { const b = fs.readFileSync(f); let o = 12, json, bin; while (o < b.length) { const L = b.readUInt32LE(o), t = b.readUInt32LE(o + 4), d = b.subarray(o + 8, o + 8 + L); if (t === 0x4e4f534a) json = JSON.parse(d.toString()); else if (t === 0x004e4942) bin = d; o += 8 + L } return { json, bin } }
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function acc(g, i) { const a = g.json.accessors[i], bv = g.json.bufferViews[a.bufferView], buf = g.bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength), n = NC[a.type], out = new Float64Array(a.count * n);
  const T = { 5126: [4, 'readFloatLE'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5121: [1, 'readUInt8'], 5122: [2, 'readInt16LE'], 5120: [1, 'readInt8'] }[a.componentType], st = bv.byteStride || T[0] * n, base = a.byteOffset || 0;
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { let x = buf[T[1]](base + k * st + c * T[0]); if (a.normalized) x = a.componentType === 5121 ? x / 255 : a.componentType === 5123 ? x / 65535 : x; out[k * n + c] = x }
  return out }
function trs([tx, ty, tz], [x, y, z, w], [sx, sy, sz]) { return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1] }
const mT = n => n.matrix ? n.matrix.slice() : trs(n.translation || [0, 0, 0], n.rotation || [0, 0, 0, 1], n.scale || [1, 1, 1]);
const mm = (a, b) => { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o };
const tp = (W, x, y, z, w) => [W[0] * x + W[4] * y + W[8] * z + W[12] * w, W[1] * x + W[5] * y + W[9] * z + W[13] * w, W[2] * x + W[6] * y + W[10] * z + W[14] * w];
function inv4(a) { const i = new Array(16);
  i[0]=a[5]*a[10]*a[15]-a[5]*a[11]*a[14]-a[9]*a[6]*a[15]+a[9]*a[7]*a[14]+a[13]*a[6]*a[11]-a[13]*a[7]*a[10];i[4]=-a[4]*a[10]*a[15]+a[4]*a[11]*a[14]+a[8]*a[6]*a[15]-a[8]*a[7]*a[14]-a[12]*a[6]*a[11]+a[12]*a[7]*a[10];
  i[8]=a[4]*a[9]*a[15]-a[4]*a[11]*a[13]-a[8]*a[5]*a[15]+a[8]*a[7]*a[13]+a[12]*a[5]*a[11]-a[12]*a[7]*a[9];i[12]=-a[4]*a[9]*a[14]+a[4]*a[10]*a[13]+a[8]*a[5]*a[14]-a[8]*a[6]*a[13]-a[12]*a[5]*a[10]+a[12]*a[6]*a[9];
  i[1]=-a[1]*a[10]*a[15]+a[1]*a[11]*a[14]+a[9]*a[2]*a[15]-a[9]*a[3]*a[14]-a[13]*a[2]*a[11]+a[13]*a[3]*a[10];i[5]=a[0]*a[10]*a[15]-a[0]*a[11]*a[14]-a[8]*a[2]*a[15]+a[8]*a[3]*a[14]+a[12]*a[2]*a[11]-a[12]*a[3]*a[10];
  i[9]=-a[0]*a[9]*a[15]+a[0]*a[11]*a[13]+a[8]*a[1]*a[15]-a[8]*a[3]*a[13]-a[12]*a[1]*a[11]+a[12]*a[3]*a[9];i[13]=a[0]*a[9]*a[14]-a[0]*a[10]*a[13]-a[8]*a[1]*a[14]+a[8]*a[2]*a[13]+a[12]*a[1]*a[10]-a[12]*a[2]*a[9];
  i[2]=a[1]*a[6]*a[15]-a[1]*a[7]*a[14]-a[5]*a[2]*a[15]+a[5]*a[3]*a[14]+a[13]*a[2]*a[7]-a[13]*a[3]*a[6];i[6]=-a[0]*a[6]*a[15]+a[0]*a[7]*a[14]+a[4]*a[2]*a[15]-a[4]*a[3]*a[14]-a[12]*a[2]*a[7]+a[12]*a[3]*a[6];
  i[10]=a[0]*a[5]*a[15]-a[0]*a[7]*a[13]-a[4]*a[1]*a[15]+a[4]*a[3]*a[13]+a[12]*a[1]*a[7]-a[12]*a[3]*a[5];i[14]=-a[0]*a[5]*a[14]+a[0]*a[6]*a[13]+a[4]*a[1]*a[14]-a[4]*a[2]*a[13]-a[12]*a[1]*a[6]+a[12]*a[2]*a[5];
  i[3]=-a[1]*a[6]*a[11]+a[1]*a[7]*a[10]+a[5]*a[2]*a[11]-a[5]*a[3]*a[10]-a[9]*a[2]*a[7]+a[9]*a[3]*a[6];i[7]=a[0]*a[6]*a[11]-a[0]*a[7]*a[10]-a[4]*a[2]*a[11]+a[4]*a[3]*a[10]+a[8]*a[2]*a[7]-a[8]*a[3]*a[6];
  i[11]=-a[0]*a[5]*a[11]+a[0]*a[7]*a[9]+a[4]*a[1]*a[11]-a[4]*a[3]*a[9]-a[8]*a[1]*a[7]+a[8]*a[3]*a[5];i[15]=a[0]*a[5]*a[10]-a[0]*a[6]*a[9]-a[4]*a[1]*a[10]+a[4]*a[2]*a[9]+a[8]*a[1]*a[6]-a[8]*a[2]*a[5];
  let d = a[0]*i[0]+a[1]*i[4]+a[2]*i[8]+a[3]*i[12]; d = 1 / (d || 1e-12); return i.map(v => v * d) }
const r4 = v => +(+v).toFixed(5);
function mundoDe(J) { const P = new Array(J.nodes.length).fill(-1); J.nodes.forEach((n, i) => (n.children || []).forEach(c => P[c] = i)); const cache = new Map();
  const f = i => { if (cache.has(i)) return cache.get(i); const m = P[i] < 0 ? mT(J.nodes[i]) : mm(f(P[i]), mT(J.nodes[i])); cache.set(i, m); return m }; return { P, f } }

/* región de ropa según el hueso dominante */
const FINGER = /index|middle|pinky|ring|thumb/;
function region(nombre) { if (/^(Head|neck_01)$/.test(nombre) || /hand|lowerarm/.test(nombre) || FINGER.test(nombre)) return 'piel';
  if (/spine|clavicle|upperarm/.test(nombre)) return 'camisa'; if (/foot|ball/.test(nombre)) return 'zapatos'; if (/pelvis|thigh|calf|root/.test(nombre)) return 'pantalon'; return 'piel' }

function textura(src, lado, nombre) { const out = path.join(SAL, 't', nombre); execFileSync('python3', ['-I', '-c', `import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB');im=im.resize((int(sys.argv[2]),int(sys.argv[2])),Image.LANCZOS);im.save(sys.argv[3],quality=82,optimize=True)`, src, String(lado), out]); return nombre }

function construir(id, cuerpo, pelos, tex) {
  const g = leerGLTF(cuerpo), J = g.json, { P: padre, f: mundo } = mundoDe(J); const piel = J.skins[0], juntas0 = piel.joints, ibm0 = acc(g, piel.inverseBindMatrices);
  // sin huesos hoja (no pesan) para quedar por debajo de 64
  const nom = i => J.nodes[i].name || ''; const juntas = juntas0.filter(n => !/_leaf/.test(nom(n))); const jNuevo = juntas0.map(n => { let c = n; while (/_leaf/.test(nom(c))) c = padre[c]; return juntas.indexOf(c) });
  const B = juntas0.map((n, j) => mm(mundo(n), Array.from(ibm0.slice(j * 16, j * 16 + 16))));
  const V = [], grupos = new Map(); let bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  const grupo = (g2, t) => { let r = grupos.get(g2); if (!r) grupos.set(g2, r = { g: g2, t, idx: [] }); return r };
  for (const [ni, n] of J.nodes.entries()) { if (n.mesh == null) continue; const esCuerpo = /SuperHero/i.test(n.name || ''), esOjo = /^Eyes/.test(n.name || '');
    for (const pr of J.meshes[n.mesh].primitives) { const Pp = acc(g, pr.attributes.POSITION), N = acc(g, pr.attributes.NORMAL), UV = acc(g, pr.attributes.TEXCOORD_0), JO = acc(g, pr.attributes.JOINTS_0), WE = acc(g, pr.attributes.WEIGHTS_0), IX = acc(g, pr.indices);
      const base = V.length, reg = [];
      for (let k = 0; k < Pp.length / 3; k++) { let p = [0, 0, 0], nn = [0, 0, 0]; const jj = [], ww = []; let best = -1, bw = -1;
        for (let a = 0; a < 4; a++) { const w = WE[k * 4 + a]; const jo = JO[k * 4 + a]; jj.push(Math.max(0, jNuevo[jo])); ww.push(w); if (!w) continue; const b = B[jo];
          const q = tp(b, Pp[k * 3], Pp[k * 3 + 1], Pp[k * 3 + 2], 1), r = tp(b, N[k * 3], N[k * 3 + 1], N[k * 3 + 2], 0); for (let c = 0; c < 3; c++) { p[c] += w * q[c]; nn[c] += w * r[c] } if (w > bw) { bw = w; best = jo } }
        const s = ww.reduce((x, y) => x + y, 0) || 1; const l = Math.hypot(...nn) || 1; nn = nn.map(v => v / l);
        for (let a = 0; a < 3; a++) { bb[a] = Math.min(bb[a], p[a]); bb[a + 3] = Math.max(bb[a + 3], p[a]) }
        V.push({ p, n: nn, u: [UV[k * 2], UV[k * 2 + 1]], j: jj, w: ww.map(v => v / s) }); reg.push(esCuerpo ? region(nom(juntas0[best])) : esOjo ? 'ojos' : 'cejas') }
      for (let k = 0; k < IX.length; k += 3) { const a = IX[k], b = IX[k + 1], c = IX[k + 2], ra = reg[a], rb = reg[b], rc = reg[c];
        // la piel gana en los bordes (cuello, muñecas) para que la ropa no "muerda" la cara o las manos
        let r = ra === rb || ra === rc ? ra : rb === rc ? rb : ra; if (esCuerpo && (ra === 'piel' || rb === 'piel' || rc === 'piel') && r !== 'piel' && [ra, rb, rc].filter(x => x === 'piel').length >= 2) r = 'piel';
        grupo(r, r === 'piel' ? 0 : r === 'ojos' ? 1 : -1).idx.push(base + a, base + b, base + c) } } }
  // peinados: mallas fijas a la cabeza
  const jHead = juntas.findIndex(n => nom(n) === 'Head');
  for (const [nombreG, fpelo] of pelos) { const h = leerGLTF(fpelo), HJ = h.json, { f: mh } = mundoDe(HJ);
    for (const [ni, n] of HJ.nodes.entries()) { if (n.mesh == null) continue; const W = mh(ni);
      for (const pr of HJ.meshes[n.mesh].primitives) { const Pp = acc(h, pr.attributes.POSITION), N = acc(h, pr.attributes.NORMAL), IX = acc(h, pr.indices), base = V.length;
        for (let k = 0; k < Pp.length / 3; k++) { const p = tp(W, Pp[k * 3], Pp[k * 3 + 1], Pp[k * 3 + 2], 1); let nn = tp(W, N[k * 3], N[k * 3 + 1], N[k * 3 + 2], 0); const l = Math.hypot(...nn) || 1; nn = nn.map(v => v / l);
          V.push({ p, n: nn, u: [0, 0], j: [jHead, 0, 0, 0], w: [1, 0, 0, 0] }) }
        const gr = grupo(nombreG, -1); for (const x of IX) gr.idx.push(base + x) } } }
  // esqueleto (antecesores de las juntas, orden padre->hijo) e inversas de reposo
  const set = new Set(); juntas.forEach(n => { let c = n; while (c >= 0 && !set.has(c)) { set.add(c); c = padre[c] } }); const orden = []; const dfs = i => { if (set.has(i)) orden.push(i); (J.nodes[i].children || []).forEach(dfs) }; J.scenes[0].nodes.forEach(dfs);
  const map = new Map(orden.map((n, i) => [n, i])); const nodos = orden.map(n => ({ n: nom(n), p: padre[n] >= 0 && map.has(padre[n]) ? map.get(padre[n]) : -1, t: (J.nodes[n].translation || [0, 0, 0]).map(r4), r: (J.nodes[n].rotation || [0, 0, 0, 1]).map(r4), s: (J.nodes[n].scale || [1, 1, 1]).map(r4) }));
  const ibm = []; juntas.forEach(n => ibm.push(...inv4(mundo(n)))); const jOut = juntas.map(n => map.get(n));
  // animaciones: rotaciones de la biblioteca sobre las longitudes de hueso de este cuerpo (retarget directo: mismo esqueleto)
  const A = leerGLB(UALF), AJ = A.json; const byName = new Map(orden.map((n, i) => [nom(n), i]));
  const pelA = AJ.nodes.find(n => n.name === 'pelvis'), escP = (J.nodes.find(n => n.name === 'pelvis').translation[2] || 1) / ((pelA.translation || [0, 0, 1])[2] || 1);
  const QUIERO = { idle: 'Idle_Loop', walk: 'Walk_Loop', run: 'Jog_Fwd_Loop', sprint: 'Sprint_Loop', talk: 'Idle_Talking_Loop', sit: 'Sitting_Idle_Loop', death: 'Death01', hitreact: 'Hit_Chest', attack: 'Punch_Jab',
    pistol_idle: 'Pistol_Idle_Loop', shoot: 'Pistol_Shoot', drive: 'Driving_Loop', dance: 'Dance_Loop', walk_formal: 'Walk_Formal_Loop', crouch: 'Crouch_Idle_Loop', interact: 'Interact' };
  const animF = [], clips = {};
  for (const [mio, suyo] of Object.entries(QUIERO)) { const an = AJ.animations.find(a => a.name === suyo); if (!an) { console.warn('falta', suyo); continue } const ch = []; let dur = 0;
    for (const c of an.channels) { const tn = AJ.nodes[c.target.node].name, pth = c.target.path; if (!byName.has(tn)) continue; const ni = byName.get(tn);
      if (pth === 'scale') continue; if (pth === 'translation' && tn !== 'pelvis') continue; if (tn === 'root' || tn === 'Armature') continue;
      const s = an.samplers[c.sampler], T = acc(A, s.input), Vv = acc(A, s.output), nc = pth === 'rotation' ? 4 : 3; dur = Math.max(dur, T[T.length - 1]);
      // remuestreo: 20 fps (dedos 6 fps)
      const fps = FINGER.test(tn) ? 6 : 20, nk = Math.max(2, Math.round(T[T.length - 1] * fps) + 1), tt = [], vv = [];
      for (let k = 0; k < nk; k++) { const t = T[0] + (T[T.length - 1] - T[0]) * k / (nk - 1); let a = 0; while (a + 1 < T.length && T[a + 1] <= t) a++; const b = Math.min(a + 1, T.length - 1), f = b > a ? (t - T[a]) / (T[b] - T[a]) : 0; tt.push(t);
        const va = [...Vv.slice(a * nc, a * nc + nc)], vb2 = [...Vv.slice(b * nc, b * nc + nc)]; if (nc === 4 && va[0] * vb2[0] + va[1] * vb2[1] + va[2] * vb2[2] + va[3] * vb2[3] < 0) for (let q = 0; q < 4; q++) vb2[q] = -vb2[q];
        let v = va.map((x, q) => x + (vb2[q] - x) * f); if (nc === 4) { const l = Math.hypot(...v) || 1; v = v.map(x => x / l) } else v = v.map(x => x * escP); vv.push(...v) }
      // pistas constantes: una sola clave
      let cte = true; for (let k = 1; k < nk && cte; k++) for (let q = 0; q < nc; q++) if (Math.abs(vv[k * nc + q] - vv[q]) > 2e-4) { cte = false; break }
      const ot = animF.length; if (cte) { animF.push(Math.fround(tt[0])); const ov = animF.length; for (let q = 0; q < nc; q++) animF.push(Math.fround(vv[q])); ch.push([ni, pth === 'translation' ? 0 : 1, 1, ot, ov, 0]) }
      else { for (const x of tt) animF.push(Math.fround(x)); const ov = animF.length; for (const x of vv) animF.push(Math.fround(+x.toFixed(5))); ch.push([ni, pth === 'translation' ? 0 : 1, nk, ot, ov, 0]) } }
    clips[mio] = { d: +dur.toFixed(4), ch } }
  // simplificación por región (bordes bloqueados: sin grietas entre ropa y piel) y compactado de vértices
  { const pos = new Float32Array(V.length * 3); V.forEach((v, i) => pos.set(v.p, i * 3)); const RAT = { ojos: .6, cejas: .35 };
    for (const gr of grupos.values()) { const ix = Uint32Array.from(gr.idx), objetivo = Math.max(36, Math.floor(ix.length * (RAT[gr.g] || DEC) / 3) * 3);
      const [res] = MeshoptSimplifier.simplify(ix, pos, 3, objetivo, .012, ['LockBorder']); gr.idx = Array.from(res) }
    const usado = new Int32Array(V.length).fill(-1), V2 = []; for (const gr of grupos.values()) gr.idx = gr.idx.map(i => { if (usado[i] < 0) { usado[i] = V2.length; V2.push(V[i]) } return usado[i] }); V.length = 0; V.push(...V2) }
  // salida M3D
  const I = [], prims = [], texs = [tex.cuerpo, tex.ojo]; for (const gr of grupos.values()) { prims.push({ s: I.length, n: gr.idx.length, c: [1, 1, 1], t: gr.t, g: gr.g }); for (const x of gr.idx) I.push(x) }
  const ctr = [0, 1, 2].map(a => (bb[a] + bb[a + 3]) / 2), half = [0, 1, 2].map(a => Math.max((bb[a + 3] - bb[a]) / 2, 1e-4)); bb = bb.map(r4);
  for (const v of V) for (let a = 0; a < 3; a++) { bb[a] = Math.min(bb[a], v.p[a]); bb[a + 3] = Math.max(bb[a + 3], v.p[a]) }
  const ctr2 = [0, 1, 2].map(a => (bb[a] + bb[a + 3]) / 2), half2 = [0, 1, 2].map(a => Math.max((bb[a + 3] - bb[a]) / 2, 1e-4));
  const vb = Buffer.alloc(V.length * 32);
  V.forEach((v, i) => { const o = i * 32; for (let a = 0; a < 3; a++) vb.writeInt16LE(Math.round(Math.max(-1, Math.min(1, (v.p[a] - ctr2[a]) / half2[a])) * 32767), o + a * 2); for (let a = 0; a < 3; a++) vb.writeInt8(Math.round(Math.max(-1, Math.min(1, v.n[a])) * 127), o + 8 + a);
    vb.writeFloatLE(v.u[0], o + 12); vb.writeFloatLE(v.u[1], o + 16); for (let a = 0; a < 3; a++) vb.writeUInt8(255, o + 20 + a); vb.writeUInt8(255, o + 23); for (let a = 0; a < 4; a++) { vb.writeUInt8(v.j[a], o + 24 + a); vb.writeUInt8(Math.round(v.w[a] * 255), o + 28 + a) } });
  const ib = V.length > 65535 ? 4 : 2, ibuf = Buffer.alloc(I.length * ib); I.forEach((x, i) => ib === 2 ? ibuf.writeUInt16LE(x, i * 2) : ibuf.writeUInt32LE(x, i * 4));
  const abuf = Buffer.alloc(animF.length * 4); animF.forEach((x, i) => abuf.writeFloatLE(x, i * 4));
  const meta = { nv: V.length, ni: I.length, ib, c: ctr2.map(r4), h: half2.map(r4), bb: bb.map(r4), prims, tex: texs, sk: 1, nodes: nodos, joints: jOut, ibm: ibm.map(r4), clips, na: animF.length, ropa: 1 };
  let js = Buffer.from(JSON.stringify(meta)); while (js.length % 4) js = Buffer.concat([js, Buffer.from(' ')]);
  const head = Buffer.alloc(8); head.write('M3D1', 0); head.writeUInt32LE(js.length, 4); const ipad = ibuf.length % 4 ? Buffer.alloc(4 - ibuf.length % 4) : Buffer.alloc(0);
  const out = Buffer.concat([head, js, vb, ibuf, ipad, abuf]); fs.writeFileSync(path.join(SAL, id + '.m3d'), out);
  console.log(id, 'KB', (out.length / 1024).toFixed(0), 'vert', V.length, 'tri', I.length / 3, 'juntas', juntas.length, 'alto', (bb[4] - bb[1]).toFixed(2), 'regiones', prims.map(p => p.g + ':' + p.n / 3).join(' '), 'clips', Object.keys(clips).length);
  return { h: +(bb[4] - bb[1]).toFixed(3), w: +(bb[3] - bb[0]).toFixed(3), d: +(bb[5] - bb[2]).toFixed(3), clips: Object.keys(clips) }
}
(async () => { await MeshoptSimplifier.ready;
const BC = path.join(UBC, 'Base Characters', 'Godot - UE'), HS = path.join(UBC, 'Hairstyles', 'Origin at 0', 'glTF (Godot)');
const ojo = textura(path.join(BC, 'T_Eye_Brown.png'), 64, 'persona_ojo.jpg');
const r = {};
for (const [suf, dec, lado] of [['', .62, 1024], ['_l', .16, 256]]) { DEC = dec;
r['persona_h' + suf] = construir('persona_h' + suf, path.join(BC, 'Superhero_Male_FullBody.gltf'), [['pelo_corto', path.join(HS, 'Hair_SimpleParted.gltf')], ['pelo_rapado', path.join(HS, 'Hair_Buzzed.gltf')], ['barba', path.join(HS, 'Hair_Beard.gltf')]],
  { cuerpo: textura(path.join(UBC, 'Base Characters', 'Textures', 'T_Superhero_Male_Ligh.png'), lado, 'persona_h' + suf + '.jpg'), ojo });
r['persona_m' + suf] = construir('persona_m' + suf, path.join(BC, 'Superhero_Female_FullBody.gltf'), [['pelo_mono', path.join(HS, 'Hair_Buns.gltf')], ['pelo_largo', path.join(HS, 'Hair_Long.gltf')], ['pelo_rapado', path.join(HS, 'Hair_BuzzedFemale.gltf')]],
  { cuerpo: textura(path.join(UBC, 'Base Characters', 'Textures', 'T_Superhero_Female_Light_BaseColor.png'), lado, 'persona_m' + suf + '.jpg'), ojo }) }
// índice del juego: se añaden a M3D_IDX sin tocar el resto
const fIdx = path.join(__dirname, '..', '..', 'fuente', 'modelos3d_indice.js'); let s = fs.readFileSync(fIdx, 'utf8'); const m = s.match(/const M3D_IDX=(\{.*\});/s); const IDX = JSON.parse(m[1]);
for (const [k, v] of Object.entries(r)) IDX[k] = [v.h, v.w, v.d, 1, v.clips];
fs.writeFileSync(fIdx, s.replace(m[0], 'const M3D_IDX=' + JSON.stringify(IDX) + ';'));
})();
