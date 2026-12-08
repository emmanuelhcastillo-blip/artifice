// Convierte los GLB de @netforge/asset-library-files (CC0: Quaternius y Kenney) al formato M3D del juego.
// M3D: 'M3D1' + u32 jsonLen + JSON + datos binarios (vértices 32 B, índices, animación Float32).
// Uso: node convertir.js [carpeta_salida=../../www/modelos3d]
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { MeshoptDecoder } = require('meshoptimizer');
const LIB = path.join(path.dirname(require.resolve('@netforge/asset-library-files/package.json')), 'library');
let SAL = path.resolve((require.main === module && process.argv[2]) || path.join(__dirname, '..', '..', 'www', 'modelos3d'));
if (require.main === module) fs.mkdirSync(path.join(SAL, 't'), { recursive: true });
function fijarSalida(d) { SAL = path.resolve(d); fs.mkdirSync(path.join(SAL, 't'), { recursive: true }) }
const IDX = JSON.parse(fs.readFileSync(path.join(LIB, 'index.json'))).assets;

function leerGLB(f) { const b = fs.readFileSync(f); let o = 12, json, bin; while (o < b.length) { const L = b.readUInt32LE(o), t = b.readUInt32LE(o + 4), d = b.subarray(o + 8, o + 8 + L); if (t === 0x4e4f534a) json = JSON.parse(d.toString()); else if (t === 0x004e4942) bin = d; o += 8 + L } return { json, bin } }
function vista(g, i) { const bv = g.json.bufferViews[i], e = bv.extensions && bv.extensions.EXT_meshopt_compression;
  if (e) { const src = g.bin.subarray(e.byteOffset || 0, (e.byteOffset || 0) + e.byteLength), dst = new Uint8Array(e.count * e.byteStride); MeshoptDecoder.decodeGltfBuffer(dst, e.count, e.byteStride, src, e.mode, e.filter || 'NONE'); return { buf: Buffer.from(dst.buffer), stride: e.byteStride } }
  return { buf: g.bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength), stride: bv.byteStride || 0 } }
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function acc(g, i) { const a = g.json.accessors[i], v = vista(g, a.bufferView), n = NC[a.type], out = new Float64Array(a.count * n);
  const T = { 5126: [4, 'readFloatLE'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5121: [1, 'readUInt8'], 5122: [2, 'readInt16LE'], 5120: [1, 'readInt8'] }[a.componentType], st = v.stride || T[0] * n, base = a.byteOffset || 0;
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { let x = v.buf[T[1]](base + k * st + c * T[0]); if (a.normalized) x = a.componentType === 5121 ? x / 255 : a.componentType === 5123 ? x / 65535 : a.componentType === 5120 ? Math.max(x / 127, -1) : Math.max(x / 32767, -1); out[k * n + c] = x }
  return out }
const l2s = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
const mT = n => n.matrix ? n.matrix.slice() : trs(n.translation || [0, 0, 0], n.rotation || [0, 0, 0, 1], n.scale || [1, 1, 1]);
function trs([tx, ty, tz], [x, y, z, w], [sx, sy, sz]) { return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1] }
const mm = (a, b) => { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o };
const r4 = v => +v.toFixed(5);
function inv4(m) { const a = m, inv = new Array(16);
  inv[0] = a[5]*a[10]*a[15]-a[5]*a[11]*a[14]-a[9]*a[6]*a[15]+a[9]*a[7]*a[14]+a[13]*a[6]*a[11]-a[13]*a[7]*a[10];
  inv[4] = -a[4]*a[10]*a[15]+a[4]*a[11]*a[14]+a[8]*a[6]*a[15]-a[8]*a[7]*a[14]-a[12]*a[6]*a[11]+a[12]*a[7]*a[10];
  inv[8] = a[4]*a[9]*a[15]-a[4]*a[11]*a[13]-a[8]*a[5]*a[15]+a[8]*a[7]*a[13]+a[12]*a[5]*a[11]-a[12]*a[7]*a[9];
  inv[12] = -a[4]*a[9]*a[14]+a[4]*a[10]*a[13]+a[8]*a[5]*a[14]-a[8]*a[6]*a[13]-a[12]*a[5]*a[10]+a[12]*a[6]*a[9];
  inv[1] = -a[1]*a[10]*a[15]+a[1]*a[11]*a[14]+a[9]*a[2]*a[15]-a[9]*a[3]*a[14]-a[13]*a[2]*a[11]+a[13]*a[3]*a[10];
  inv[5] = a[0]*a[10]*a[15]-a[0]*a[11]*a[14]-a[8]*a[2]*a[15]+a[8]*a[3]*a[14]+a[12]*a[2]*a[11]-a[12]*a[3]*a[10];
  inv[9] = -a[0]*a[9]*a[15]+a[0]*a[11]*a[13]+a[8]*a[1]*a[15]-a[8]*a[3]*a[13]-a[12]*a[1]*a[11]+a[12]*a[3]*a[9];
  inv[13] = a[0]*a[9]*a[14]-a[0]*a[10]*a[13]-a[8]*a[1]*a[14]+a[8]*a[2]*a[13]+a[12]*a[1]*a[10]-a[12]*a[2]*a[9];
  inv[2] = a[1]*a[6]*a[15]-a[1]*a[7]*a[14]-a[5]*a[2]*a[15]+a[5]*a[3]*a[14]+a[13]*a[2]*a[7]-a[13]*a[3]*a[6];
  inv[6] = -a[0]*a[6]*a[15]+a[0]*a[7]*a[14]+a[4]*a[2]*a[15]-a[4]*a[3]*a[14]-a[12]*a[2]*a[7]+a[12]*a[3]*a[6];
  inv[10] = a[0]*a[5]*a[15]-a[0]*a[7]*a[13]-a[4]*a[1]*a[15]+a[4]*a[3]*a[13]+a[12]*a[1]*a[7]-a[12]*a[3]*a[5];
  inv[14] = -a[0]*a[5]*a[14]+a[0]*a[6]*a[13]+a[4]*a[1]*a[14]-a[4]*a[2]*a[13]-a[12]*a[1]*a[6]+a[12]*a[2]*a[5];
  inv[3] = -a[1]*a[6]*a[11]+a[1]*a[7]*a[10]+a[5]*a[2]*a[11]-a[5]*a[3]*a[10]-a[9]*a[2]*a[7]+a[9]*a[3]*a[6];
  inv[7] = a[0]*a[6]*a[11]-a[0]*a[7]*a[10]-a[4]*a[2]*a[11]+a[4]*a[3]*a[10]+a[8]*a[2]*a[7]-a[8]*a[3]*a[6];
  inv[11] = -a[0]*a[5]*a[11]+a[0]*a[7]*a[9]+a[4]*a[1]*a[11]-a[4]*a[3]*a[9]-a[8]*a[1]*a[7]+a[8]*a[3]*a[5];
  inv[15] = a[0]*a[5]*a[10]-a[0]*a[6]*a[9]-a[4]*a[1]*a[10]+a[4]*a[2]*a[9]+a[8]*a[1]*a[6]-a[8]*a[2]*a[5];
  let det = a[0]*inv[0]+a[1]*inv[4]+a[2]*inv[8]+a[3]*inv[12]; det = 1 / (det || 1e-12); return inv.map(v => v * det) }

function convertir(id, ruta) {
  const g = leerGLB(ruta), J = g.json; const nodos = J.nodes || [], padre = new Array(nodos.length).fill(-1);
  nodos.forEach((n, i) => (n.children || []).forEach(c => padre[c] = i));
  const mundo = i => padre[i] < 0 ? mT(nodos[i]) : mm(mundo(padre[i]), mT(nodos[i]));
  // piel (se usa la primera con joints; Quaternius repite la misma piel por malla)
  const piel = (J.skins || [])[0]; const juntas = piel ? piel.joints : [];
  const ibmPorPiel = (J.skins || []).map(sk => sk.inverseBindMatrices != null ? Array.from(acc(g, sk.inverseBindMatrices)) : []); let ibm = ibmPorPiel[0] || [];
  const ARMA = /revolver|sniper|smg|pistol|grenade|cannon|shotgun|rocket|^ak$|shovel|knife|sword|axe|weapon|bow|staff|wand/i;
  const jIdx = new Map(juntas.map((n, i) => [n, i]));
  const V = [], I = [], prims = [], texs = []; let bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  const escena = J.scenes[J.scene || 0].nodes; const visit = [];
  const rec = i => { visit.push(i); (nodos[i].children || []).forEach(rec) }; escena.forEach(rec);
  const grupos = new Map(); // textura|color -> {indices}
  for (const ni of visit) { const n = nodos[ni]; if (n.mesh == null) continue; if (juntas.length && n.skin == null && ARMA.test(n.name || '')) continue; const sk = n.skin != null; let ja = 0; if (!sk && juntas.length) { let c = ni; while (c >= 0 && !jIdx.has(c)) c = padre[c]; ja = c >= 0 ? jIdx.get(c) : 0 } const W = sk ? null : mundo(ni);
    for (const pr of J.meshes[n.mesh].primitives) { if (pr.mode != null && pr.mode !== 4) continue;
      const P = acc(g, pr.attributes.POSITION), N = pr.attributes.NORMAL != null ? acc(g, pr.attributes.NORMAL) : null, UV = pr.attributes.TEXCOORD_0 != null ? acc(g, pr.attributes.TEXCOORD_0) : null;
      const CO = pr.attributes.COLOR_0 != null ? acc(g, pr.attributes.COLOR_0) : null, cn = CO ? CO.length / (P.length / 3) : 0;
      const JO = sk && pr.attributes.JOINTS_0 != null ? acc(g, pr.attributes.JOINTS_0) : null, WE = JO ? acc(g, pr.attributes.WEIGHTS_0) : null;
      const IDXA = pr.indices != null ? acc(g, pr.indices) : Float64Array.from({ length: P.length / 3 }, (_, k) => k);
      const mat = pr.material != null ? J.materials[pr.material] : {}, pbr = mat.pbrMetallicRoughness || {}, bc = pbr.baseColorFactor || [1, 1, 1, 1];
      let ti = -1, uvT = null; if (pbr.baseColorTexture) { const tex = J.textures[pbr.baseColorTexture.index], im = J.images[tex.source]; const ext = pbr.baseColorTexture.extensions && pbr.baseColorTexture.extensions.KHR_texture_transform; if (ext) uvT = ext;
        const bytes = im.bufferView != null ? vista(g, im.bufferView).buf : null; if (bytes) { const h = crypto.createHash('sha1').update(bytes).digest('hex').slice(0, 10), ex = /webp/.test(im.mimeType || '') ? 'webp' : /jpe?g/.test(im.mimeType || '') ? 'jpg' : 'png', nm = h + '.' + ex; fs.writeFileSync(path.join(SAL, 't', nm), bytes); ti = texs.indexOf(nm); if (ti < 0) { texs.push(nm); ti = texs.length - 1 } } }
      const col = [l2s(bc[0]), l2s(bc[1]), l2s(bc[2])], key = ti + '|' + (ti >= 0 ? '' : col.map(r4).join(','));
      const base = V.length; const nv = P.length / 3;
      for (let k = 0; k < nv; k++) { let p = [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]], nn = N ? [N[k * 3], N[k * 3 + 1], N[k * 3 + 2]] : [0, 1, 0];
        if (W) { const tp = (x, y, z, w) => [W[0] * x + W[4] * y + W[8] * z + W[12] * w, W[1] * x + W[5] * y + W[9] * z + W[13] * w, W[2] * x + W[6] * y + W[10] * z + W[14] * w]; p = tp(...p, 1); nn = tp(...nn, 0); const l = Math.hypot(...nn) || 1; nn = nn.map(v => v / l) }
        for (let a = 0; a < 3; a++) { bb[a] = Math.min(bb[a], p[a]); bb[a + 3] = Math.max(bb[a + 3], p[a]) }
        let u = UV ? [UV[k * 2], UV[k * 2 + 1]] : [0, 0]; if (uvT) { const o = uvT.offset || [0, 0], s = uvT.scale || [1, 1], r = uvT.rotation || 0, c = Math.cos(r), sn = Math.sin(r); const x = u[0] * s[0], y = u[1] * s[1]; u = [c * x + sn * y + o[0], -sn * x + c * y + o[1]] }
        let vc = [1, 1, 1]; if (CO) vc = [l2s(CO[k * cn]), l2s(CO[k * cn + 1]), l2s(CO[k * cn + 2])];
        const cc = ti >= 0 ? vc : [col[0] * vc[0], col[1] * vc[1], col[2] * vc[2]];
        let jj = [0, 0, 0, 0], ww = [1, 0, 0, 0]; if (JO) { jj = [JO[k * 4], JO[k * 4 + 1], JO[k * 4 + 2], JO[k * 4 + 3]]; ww = [WE[k * 4], WE[k * 4 + 1], WE[k * 4 + 2], WE[k * 4 + 3]]; const s = ww[0] + ww[1] + ww[2] + ww[3] || 1; ww = ww.map(v => v / s) }
        if (!sk && juntas.length) { jj = [ja, 0, 0, 0]; ww = [1, 0, 0, 0] } V.push({ p, n: nn, u, c: cc, j: jj, w: ww, st: !sk, ps: sk ? n.skin : -1 }) }
      let gr = grupos.get(key); if (!gr) { gr = { t: ti, c: ti >= 0 ? [1, 1, 1] : col, idx: [] }; grupos.set(key, gr) } for (let k = 0; k < IDXA.length; k++) gr.idx.push(base + IDXA[k]) } }
  if (!V.length) throw new Error('sin geometría');
  // Piel: las posiciones vienen cuantizadas y la escala real vive en las matrices de los huesos. Se hornea la pose de reposo en
  // metros reales y las matrices inversas pasan a ser inv(mundo de reposo): así las normales y el tamaño salen bien.
  if (juntas.length) {
    const Bs = (J.skins || []).map((sk, si) => sk.joints.map((n, j) => mm(mundo(n), ibmPorPiel[si].slice(j * 16, j * 16 + 16))));
    const NBs = Bs.map(B => B.map(b => { const m3 = [b[0], b[1], b[2], b[4], b[5], b[6], b[8], b[9], b[10]]; const det = m3[0]*(m3[4]*m3[8]-m3[5]*m3[7])-m3[3]*(m3[1]*m3[8]-m3[2]*m3[7])+m3[6]*(m3[1]*m3[5]-m3[2]*m3[4]) || 1e-12;
      const c = (a, b2, c2, d, e2, f2, g, h2, i2) => 0; // cofactores de la inversa transpuesta
      const [a0, a1, a2, a3, a4, a5, a6, a7, a8] = m3; return [ (a4*a8-a5*a7)/det, -(a3*a8-a5*a6)/det, (a3*a7-a4*a6)/det, -(a1*a8-a2*a7)/det, (a0*a8-a2*a6)/det, -(a0*a7-a1*a6)/det, (a1*a5-a2*a4)/det, -(a0*a5-a2*a3)/det, (a0*a4-a1*a3)/det ] }));
    bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (const v of V) { if (!v.st) { let p = [0, 0, 0], n = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = v.w[k]; if (!w) continue; const b = Bs[v.ps][v.j[k]], q = NBs[v.ps][v.j[k]]; if (!b) continue;
          p[0] += w * (b[0]*v.p[0]+b[4]*v.p[1]+b[8]*v.p[2]+b[12]); p[1] += w * (b[1]*v.p[0]+b[5]*v.p[1]+b[9]*v.p[2]+b[13]); p[2] += w * (b[2]*v.p[0]+b[6]*v.p[1]+b[10]*v.p[2]+b[14]);
          n[0] += w * (q[0]*v.n[0]+q[3]*v.n[1]+q[6]*v.n[2]); n[1] += w * (q[1]*v.n[0]+q[4]*v.n[1]+q[7]*v.n[2]); n[2] += w * (q[2]*v.n[0]+q[5]*v.n[1]+q[8]*v.n[2]) }
        const l = Math.hypot(...n) || 1; v.p = p; v.n = n.map(x => x / l) }
      for (let a = 0; a < 3; a++) { bb[a] = Math.min(bb[a], v.p[a]); bb[a + 3] = Math.max(bb[a + 3], v.p[a]) } }
    ibm.length = 0; juntas.forEach(n => ibm.push(...inv4(mundo(n))));
  }
  const ib = V.length > 65535 ? 4 : 2; let off = 0; for (const gr of grupos.values()) { prims.push({ s: I.length, n: gr.idx.length, c: gr.c.map(r4), t: gr.t }); for (const x of gr.idx) I.push(x) }
  // cuantización de posiciones a int16 dentro de la caja
  const ctr = [0, 1, 2].map(a => (bb[a] + bb[a + 3]) / 2), half = [0, 1, 2].map(a => Math.max((bb[a + 3] - bb[a]) / 2, 1e-4));
  const vb = Buffer.alloc(V.length * 32);
  V.forEach((v, i) => { const o = i * 32; for (let a = 0; a < 3; a++) vb.writeInt16LE(Math.round(Math.max(-1, Math.min(1, (v.p[a] - ctr[a]) / half[a])) * 32767), o + a * 2); for (let a = 0; a < 3; a++) vb.writeInt8(Math.round(Math.max(-1, Math.min(1, v.n[a])) * 127), o + 8 + a); vb.writeFloatLE(v.u[0], o + 12); vb.writeFloatLE(v.u[1], o + 16); for (let a = 0; a < 3; a++) vb.writeUInt8(Math.round(Math.max(0, Math.min(1, v.c[a])) * 255), o + 20 + a); vb.writeUInt8(255, o + 23); for (let a = 0; a < 4; a++) { vb.writeUInt8(v.j[a], o + 24 + a); vb.writeUInt8(Math.round(v.w[a] * 255), o + 28 + a) } });
  const ibuf = Buffer.alloc(I.length * ib); I.forEach((x, i) => ib === 2 ? ibuf.writeUInt16LE(x, i * 2) : ibuf.writeUInt32LE(x, i * 4));
  // esqueleto: nodos antecesores de las articulaciones, en orden padre→hijo
  let nodosOut = [], clipsOut = {}, animF = [];
  if (juntas.length) { const set = new Set(); juntas.forEach(n => { let c = n; while (c >= 0 && !set.has(c)) { set.add(c); c = padre[c] } }); const orden = []; const dfs = i => { if (set.has(i)) orden.push(i); (nodos[i].children || []).forEach(dfs) }; escena.forEach(dfs); const map = new Map(orden.map((n, i) => [n, i]));
    nodosOut = orden.map(n => ({ n: nodos[n].name || '', p: padre[n] >= 0 && map.has(padre[n]) ? map.get(padre[n]) : -1, t: (nodos[n].translation || [0, 0, 0]).map(r4), r: (nodos[n].rotation || [0, 0, 0, 1]).map(r4), s: (nodos[n].scale || [1, 1, 1]).map(r4) }));
    // si un nodo trae matriz, se descompone sin cizalla
    orden.forEach((n, i) => { if (nodos[n].matrix) { const m = nodos[n].matrix, sx = Math.hypot(m[0], m[1], m[2]), sy = Math.hypot(m[4], m[5], m[6]), sz = Math.hypot(m[8], m[9], m[10]); const r = [m[0] / sx, m[1] / sx, m[2] / sx, m[4] / sy, m[5] / sy, m[6] / sy, m[8] / sz, m[9] / sz, m[10] / sz]; const tr = r[0] + r[4] + r[8]; let q; if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(r[5] - r[7]) / s, (r[6] - r[2]) / s, (r[1] - r[3]) / s, s / 4] } else q = [0, 0, 0, 1]; nodosOut[i].t = [m[12], m[13], m[14]].map(r4); nodosOut[i].r = q.map(r4); nodosOut[i].s = [sx, sy, sz].map(r4) } });
    const jOut = juntas.map(n => map.get(n));
    for (const an of J.animations || []) { let nm = an.name || 'anim'; const sp = nm.split('|'); nm = sp[sp.length - 1].toLowerCase(); if (clipsOut[nm]) continue; const ch = []; let dur = 0;
      for (const c of an.channels) { const tn = c.target.node, path = c.target.path; if (!map.has(tn) || !['translation', 'rotation', 'scale'].includes(path)) continue; const s = an.samplers[c.sampler], T = acc(g, s.input); let Vv = acc(g, s.output); const cub = s.interpolation === 'CUBICSPLINE'; const nc = path === 'rotation' ? 4 : 3; if (cub) { const O = new Float64Array(T.length * nc); for (let k = 0; k < T.length; k++) for (let a = 0; a < nc; a++) O[k * nc + a] = Vv[(k * 3 + 1) * nc + a]; Vv = O }
        dur = Math.max(dur, T[T.length - 1]); const ot = animF.length; for (const x of T) animF.push(Math.fround(x)); const ov = animF.length; for (const x of Vv) animF.push(Math.fround(x)); ch.push([map.get(tn), path === 'translation' ? 0 : path === 'rotation' ? 1 : 2, T.length, ot, ov, s.interpolation === 'STEP' ? 1 : 0]) }
      clipsOut[nm] = { d: +dur.toFixed(4), ch } }
    var jsonJ = jOut }
  const abuf = Buffer.alloc(animF.length * 4); animF.forEach((x, i) => abuf.writeFloatLE(x, i * 4));
  const meta = { nv: V.length, ni: I.length, ib, c: ctr.map(r4), h: half.map(r4), bb: bb.map(r4), prims, tex: texs, sk: juntas.length ? 1 : 0, nodes: nodosOut, joints: jsonJ || [], ibm: ibm.map(r4), clips: clipsOut, na: animF.length };
  let js = Buffer.from(JSON.stringify(meta)); while (js.length % 4) js = Buffer.concat([js, Buffer.from(' ')]);
  const head = Buffer.alloc(8); head.write('M3D1', 0); head.writeUInt32LE(js.length, 4);
  let ipad = ibuf.length % 4 ? Buffer.alloc(4 - ibuf.length % 4) : Buffer.alloc(0);
  const out = Buffer.concat([head, js, vb, ibuf, ipad, abuf]); fs.writeFileSync(path.join(SAL, id + '.m3d'), out);
  return { bytes: out.length, h: +(bb[4] - bb[1]).toFixed(3), w: +(bb[3] - bb[0]).toFixed(3), d: +(bb[5] - bb[2]).toFixed(3), sk: meta.sk, joints: juntas.length, clips: Object.keys(clipsOut), nv: V.length, tex: texs.length }
}
module.exports = { convertir, fijarSalida, listo: MeshoptDecoder.ready };
if (require.main === module) (async () => { await MeshoptDecoder.ready; const indice = {}; let tot = 0, fallos = [];
  for (const k of Object.keys(IDX).filter(k => k.startsWith('style.lowpoly.'))) { const id = k.slice(14); try { const r = convertir(id, path.join(LIB, IDX[k].path)); indice[id] = { h: r.h, w: r.w, d: r.d, sk: r.sk, nj: r.joints, clips: r.clips, nv: r.nv }; tot += r.bytes } catch (e) { fallos.push(id + ': ' + e.message) } }
  fs.writeFileSync(path.join(SAL, 'indice.json'), JSON.stringify(indice));
  const js = '/* generado por tools/biblioteca/convertir.js — NO editar a mano */\nconst M3D_IDX=' + JSON.stringify(Object.fromEntries(Object.entries(indice).map(([k, v]) => [k, [v.h, v.w, v.d, v.sk, v.clips]]))) + ';\n';
  fs.writeFileSync(path.join(__dirname, '..', '..', 'fuente', 'modelos3d_indice.js'), js);
  console.log('modelos', Object.keys(indice).length, 'MB', (tot / 1e6).toFixed(1), 'fallos', fallos.length, fallos.slice(0, 10)); })();
