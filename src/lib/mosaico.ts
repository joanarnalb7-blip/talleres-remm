/**
 * Mosaico de piezas irregulares (tipo trencadís) generado en tiempo de build.
 * Voronoi sobre puntos con densidad variable → piezas grandes y pequeñas.
 * Cada pieza se encoge un poco y sus lados se curvan levemente: las juntas
 * quedan finas e irregulares. Devuelve piezas, juntas (aristas únicas) y vértices.
 */
type P = [number, number];

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clip(poly: P[], a: P, b: P): P[] {
  // Conserva el semiplano más cercano a `a` que a `b`
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const nx = b[0] - a[0], ny = b[1] - a[1];
  const side = (p: P) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const sp = side(p), sq = side(q);
    if (sp <= 0) out.push(p);
    if ((sp < 0 && sq > 0) || (sp > 0 && sq < 0)) {
      const t = sp / (sp - sq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  }
  return out;
}

export type Pieza = { d: string; tono: number; v: number[]; c: P };
export type Junta = { a: number; b: number; d: string };

export function mosaico({ w, h, seed = 7, min = 34, max = 120 }: { w: number; h: number; seed?: number; min?: number; max?: number }) {
  const r = rng(seed);
  // Muestreo por "dart throwing" con radio variable: piezas grandes y pequeñas mezcladas
  const pts: { p: P; rad: number }[] = [];
  let intentos = 0;
  while (intentos < 30000) {
    intentos++;
    const p: P = [r() * (w + 160) - 80, r() * (h + 160) - 80];
    const rad = r() < 0.12 ? min * (0.55 + r() * 0.3) : min + Math.pow(r(), 1.7) * (max - min);
    if (pts.every((o) => Math.hypot(o.p[0] - p[0], o.p[1] - p[1]) > (o.rad + rad) * 0.5)) pts.push({ p, rad });
  }
  const verts: P[] = [];
  const rejilla = new Map<string, number[]>();
  const exactos: P[] = [];
  // Une vértices casi iguales (cada celda calcula los suyos por separado)
  const vid = (p: P) => {
    const gx = Math.floor(p[0] / 4), gy = Math.floor(p[1] / 4);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const i of rejilla.get(`${gx + dx}:${gy + dy}`) ?? []) {
        if (Math.hypot(exactos[i][0] - p[0], exactos[i][1] - p[1]) < 1.5) return i;
      }
    }
    const i = verts.length;
    exactos.push(p); verts.push([Math.round(p[0]), Math.round(p[1])]);
    const k = `${gx}:${gy}`; (rejilla.get(k) ?? rejilla.set(k, []).get(k)!).push(i);
    return i;
  };
  const piezas: Pieza[] = [];
  const juntasMap = new Map<string, Junta>();
  const f = (n: number) => Math.round(n);
  for (const { p, rad } of pts) {
    let poly: P[] = [[-120, -120], [w + 120, -120], [w + 120, h + 120], [-120, h + 120]];
    for (const o of pts) {
      if (o.p === p) continue;
      if (Math.hypot(o.p[0] - p[0], o.p[1] - p[1]) > rad * 2 + max * 2) continue;
      poly = clip(poly, p, o.p);
      if (poly.length < 3) break;
    }
    if (poly.length < 3) continue;
    // Fuera del lienzo: descartar
    const cx = poly.reduce((s, q) => s + q[0], 0) / poly.length;
    const cy = poly.reduce((s, q) => s + q[1], 0) / poly.length;
    if (cx < -60 || cy < -60 || cx > w + 60 || cy > h + 60) continue;
    const ids = poly.map(vid);
    // Juntas únicas
    for (let i = 0; i < ids.length; i++) {
      const a = ids[i], b = ids[(i + 1) % ids.length];
      if (a === b) continue;
      const k = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!juntasMap.has(k)) juntasMap.set(k, { a, b, d: '' });
    }
    // Pieza encogida hacia el centro, con lados levemente curvos
    // Cada esquina se encoge una cantidad distinta: juntas finas pero irregulares
    const sh = poly.map(([x, y]) => {
      const enc = 1.3 + r() * 2.6;
      const dx = cx - x, dy = cy - y, L = Math.hypot(dx, dy) || 1;
      return [x + (dx / L) * enc, y + (dy / L) * enc] as P;
    });
    // Trazado con coordenadas relativas (más ligero en el HTML)
    let px = f(sh[0][0]), py = f(sh[0][1]);
    let d = `M${px} ${py}`;
    for (let i = 0; i < sh.length; i++) {
      const a = sh[i], b = sh[(i + 1) % sh.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const bulge = (r() - 0.4) * Math.min(9, len * 0.11);
      const nx = -(b[1] - a[1]) / (len || 1), ny = (b[0] - a[0]) / (len || 1);
      const mx = f((a[0] + b[0]) / 2 + nx * bulge), my = f((a[1] + b[1]) / 2 + ny * bulge);
      const bx = f(b[0]), by = f(b[1]);
      d += i === sh.length - 1 ? `q${mx - px} ${my - py} ${bx - px} ${by - py}` : `q${mx - px} ${my - py} ${bx - px} ${by - py}`;
      px = bx; py = by;
    }
    piezas.push({ d: d + 'Z', tono: Math.round((r() - 0.5) * 100) / 100, v: [...new Set(ids)], c: [f(cx), f(cy)] });
  }
  const juntas = [...juntasMap.values()].map((j) => ({ ...j, d: `M${verts[j.a][0]} ${verts[j.a][1]}L${verts[j.b][0]} ${verts[j.b][1]}` }));
  return { piezas, juntas, verts };
}
