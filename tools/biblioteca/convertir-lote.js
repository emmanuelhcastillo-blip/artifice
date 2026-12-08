// Convierte un lote de objetos de calle (GLB con texturas embebidas, lotes 08/09 del Drive) al formato M3D del juego,
// FUERA de www/ (no entra al juego hasta cerrar la Fase 1). Genera además un nivel lejano «_l» simplificado con
// meshoptimizer y un informe por pieza: triángulos, grupos de dibujo, texturas y su tamaño, bytes y escala frente al inventario.
// Uso: node tools/biblioteca/convertir-lote.js <carpeta_con_glb> [salida=arte/lotes/m3d/<nombre_carpeta>] [inventario.json]
const fs = require('fs'), path = require('path');
const { convertir, fijarSalida, listo } = require('./convertir');
const { MeshoptSimplifier } = require('meshoptimizer');

const ORIGEN = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(ORIGEN)) { console.error('uso: node convertir-lote.js <carpeta_con_glb> [salida] [inventario.json]'); process.exit(1) }
const SALIDA = path.resolve(process.argv[3] || path.join(__dirname, '..', '..', 'arte', 'lotes', 'm3d', path.basename(ORIGEN)));
const INV = process.argv[4] ? JSON.parse(fs.readFileSync(process.argv[4], 'utf8')) : [];
// Presupuestos de objeto pequeño a nivel de calle (Android gama media): cerca hasta 3000 triángulos, lejos ~25 %.
const TRI_CERCA = 3000, LOD_RATIO = 0.25, LOD_DIST_M = 12, MAX_GRUPOS = 4, MAX_TEX_PX = 512;

function buscarGLB(d) { let r = []; for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) r = r.concat(buscarGLB(p)); else if (/\.glb$/i.test(f.name)) r.push(p) } return r }
function leerM3D(f) { const b = fs.readFileSync(f), L = b.readUInt32LE(4), meta = JSON.parse(b.subarray(8, 8 + L).toString()); return { b, L, meta } }
function tamImagen(f) { // ancho×alto de PNG/JPEG/WebP sin dependencias
  const b = fs.readFileSync(f);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) { let o = 2; while (o < b.length) { if (b[o] !== 0xff) { o++; continue } const m = b[o + 1], l = b.readUInt16BE(o + 2); if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(o + 7), b.readUInt16BE(o + 5)]; o += 2 + l } }
  if (b.toString('ascii', 8, 12) === 'WEBP') { const t = b.toString('ascii', 12, 16); if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]; if (t === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)] } return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff] }
  return [0, 0];
}
// Nivel lejano: mismos vértices, índices simplificados por grupo (cada grupo conserva su textura).
function hacerLOD(src, dst, ratio = LOD_RATIO, errMax = 0.02) {
  const { b, L, meta } = leerM3D(src), vo = 8 + L, io = vo + meta.nv * 32, ib = meta.ib;
  const pos = new Float32Array(meta.nv * 3); for (let i = 0; i < meta.nv; i++) for (let a = 0; a < 3; a++) pos[i * 3 + a] = meta.c[a] + b.readInt16LE(vo + i * 32 + a * 2) / 32767 * meta.h[a];
  const idx = ib === 2 ? new Uint32Array(Uint16Array.from({ length: meta.ni }, (_, k) => b.readUInt16LE(io + k * 2))) : new Uint32Array(b.buffer.slice(b.byteOffset + io, b.byteOffset + io + meta.ni * 4));
  const nuevos = [], prims = []; let s = 0;
  for (const p of meta.prims) { const sub = idx.slice(p.s, p.s + p.n), obj = Math.max(3, Math.floor(p.n * ratio / 3) * 3);
    // meshoptimizer no simplifica si el búfer trae vértices de otros grupos: se compacta el grupo y se vuelve a mapear
    const mapa = new Map(), glob = []; const loc = sub.map(v => { let k = mapa.get(v); if (k === undefined) { k = glob.length; mapa.set(v, k); glob.push(v) } return k });
    const pl = new Float32Array(glob.length * 3); glob.forEach((v, k) => pl.set(pos.subarray(v * 3, v * 3 + 3), k * 3));
    // 1) conserva bordes (costuras de UV); 2) si casi no baja (piezas sueltas: mallas, rejas), sin bloquear bordes
    let r = MeshoptSimplifier.simplify(loc, pl, 3, obj, errMax, ['LockBorder'])[0];
    if (r.length > obj * 2) { const r2 = MeshoptSimplifier.simplify(loc, pl, 3, obj, errMax, [])[0]; if (r2.length >= 3 && r2.length < r.length) r = r2 }
    r = r.length < 3 ? sub : r.map(k => glob[k]); // pieza diminuta: se conserva
    prims.push({ ...p, s, n: r.length }); s += r.length; nuevos.push(r) }
  const todos = new Uint32Array(s); let o = 0; for (const r of nuevos) { todos.set(r, o); o += r.length }
  const m2 = { ...meta, ni: s, prims }; let js = Buffer.from(JSON.stringify(m2)); while (js.length % 4) js = Buffer.concat([js, Buffer.from(' ')]);
  const head = Buffer.alloc(8); head.write('M3D1', 0); head.writeUInt32LE(js.length, 4);
  const ibuf = Buffer.alloc(s * ib); todos.forEach((x, k) => ib === 2 ? ibuf.writeUInt16LE(x, k * 2) : ibuf.writeUInt32LE(x, k * 4));
  const pad = ibuf.length % 4 ? Buffer.alloc(4 - ibuf.length % 4) : Buffer.alloc(0);
  let ao = io + meta.ni * ib; ao = (ao + 3) & ~3; const anim = b.subarray(ao, ao + meta.na * 4);
  const out = Buffer.concat([head, js, b.subarray(vo, io), ibuf, pad, anim]); fs.writeFileSync(dst, out); return { tri: s / 3, bytes: out.length };
}
(async () => {
  await listo; await MeshoptSimplifier.ready; fijarSalida(SALIDA);
  const glbs = buscarGLB(ORIGEN).filter(f => !/_lod\d|_l\.glb$/i.test(f)).sort(), informe = [];
  for (const f of glbs) {
    const id = path.basename(f, '.glb').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_|_$/g, '');
    const ref = INV.find(x => x.id && id.includes(x.id.toLowerCase().replace(/-/g, '_')) || x.glb && path.basename(f) === x.glb);
    try {
      const r = convertir(id, f), { meta } = leerM3D(path.join(SALIDA, id + '.m3d')), tri = meta.ni / 3;
      const texPx = meta.tex.map(t => { const d = tamImagen(path.join(SALIDA, 't', t)); return Math.max(d[0], d[1]) });
      // Cerca: se reduce al presupuesto por tamaño con error máximo 1 % de la pieza (no se deforma para cumplir cifra)
      const tamMax = Math.max(r.w, r.d, r.h), presu = tamMax >= 1 ? TRI_CERCA : tamMax >= 0.3 ? 1200 : 400;
      let cerca = { tri, bytes: r.bytes };
      if (tri > presu) cerca = hacerLOD(path.join(SALIDA, id + '.m3d'), path.join(SALIDA, id + '_c.m3d'), presu / tri, 0.01);
      const lod = hacerLOD(path.join(SALIDA, cerca.tri < tri ? id + '_c.m3d' : id + '.m3d'), path.join(SALIDA, id + '_l.m3d'));
      const dim = [r.w, r.d, r.h], esperado = ref && (ref.tamano_aproximado_m || null);
      const escala = esperado ? +(Math.max(...dim) / Math.max(...esperado)).toFixed(2) : null;
      const avisos = [];
      if (cerca.tri > presu * 1.1) avisos.push(`cerca ${Math.round(cerca.tri)} tri > ${presu} sin deformar: retocar en Blender`);
      if (meta.prims.length > MAX_GRUPOS) avisos.push(`${meta.prims.length} grupos de dibujo > ${MAX_GRUPOS}: atlas de texturas`);
      if (Math.max(0, ...texPx) > MAX_TEX_PX) avisos.push(`textura de ${Math.max(...texPx)} px > ${MAX_TEX_PX}`);
      if (escala && (escala < 0.8 || escala > 1.25)) avisos.push(`escala ${escala}× frente al inventario: revisar unidades/ejes`);
      informe.push({ id, ref: ref ? ref.id : null, nombre: ref ? ref.nombre || ref.observado : null, sector: ref ? ref.sector : null,
        tri_original: Math.round(tri), presupuesto: presu, tri_cerca: Math.round(cerca.tri), tri_lejos: Math.round(lod.tri), grupos: meta.prims.length, texturas: meta.tex.length, tex_px_max: Math.max(0, ...texPx),
        bytes_m3d: r.bytes, bytes_m3d_lejos: lod.bytes, medida_m: dim, medida_inventario_m: esperado, escala, avisos });
    } catch (e) { informe.push({ id, error: String(e.message || e) }) }
  }
  fs.writeFileSync(path.join(SALIDA, 'informe.json'), JSON.stringify(informe, null, 1));
  const fila = x => x.error ? `| ${x.id} | — | — | — | — | — | — | error: ${x.error} |` : `| ${x.ref || x.id} | ${x.sector || '?'} | ${x.tri_original} → ${x.tri_cerca} / ${x.tri_lejos} (${x.presupuesto}) | ${x.grupos} | ${x.texturas} (${x.tex_px_max} px) | ${(x.bytes_m3d / 1024).toFixed(0)} KB | ${x.escala ?? '?'} | ${x.avisos.join('; ') || 'ok'} |`;
  fs.writeFileSync(path.join(SALIDA, 'INFORME.md'), `# Lote ${path.basename(ORIGEN)} · conversión a M3D (sin integrar)\n\nLejos = «_l» a ${LOD_DIST_M} m, ${LOD_RATIO * 100} % de índices con meshoptimizer. Presupuesto de cerca por tamaño: ≥1 m ${TRI_CERCA}, 0,3–1 m 1200, <0,3 m 400 tri (error máx. 1 %), ${MAX_GRUPOS} grupos, ${MAX_TEX_PX} px.\n\n| Pieza | Sector | Tri original → cerca / lejos (presupuesto) | Grupos | Texturas | M3D | Escala | Avisos |\n|---|---|---|---|---|---|---|---|\n${informe.map(fila).join('\n')}\n`);
  console.log('convertidos', informe.filter(x => !x.error).length, 'de', informe.length, '→', SALIDA, '| con avisos', informe.filter(x => x.avisos && x.avisos.length).length);
})();
