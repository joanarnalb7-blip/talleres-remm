/**
 * Plano técnico de taller, generado en tiempo de build: cuadrícula de delineante
 * (finas y gruesas cada 5) y piezas dibujadas a línea (disco de freno, engranajes, tuerca),
 * con ejes de trazo y punto y alguna cota. Sustituye al mosaico.
 *
 * Devuelve:
 *  - verts / aristas: el grafo de la cuadrícula (la entrada del hero corre por él)
 *  - finas / gruesas: la cuadrícula en líneas largas (HTML ligero)
 *  - piezas: contornos de las piezas (trazo continuo)
 *  - ejes: ejes de simetría (trazo y punto)
 *  - cotas: líneas de cota con flechas
 */
type P = [number, number];
export type Pieza = { d: string; c: P };

const f = (n: number) => (Math.round(n * 10) / 10).toString();
const circulo = (cx: number, cy: number, r: number) =>
  `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;

function engranaje(cx: number, cy: number, rPrim: number, dientes: number, giro = 0) {
  const m = (2 * rPrim) / dientes; // módulo
  const rCab = rPrim + m, rPie = rPrim - 1.25 * m;
  const paso = (Math.PI * 2) / dientes;
  let d = '';
  for (let i = 0; i < dientes; i++) {
    const a = giro + i * paso;
    // pie → flanco → cabeza → flanco
    const pts: [number, number][] = [
      [a - paso * 0.5, rPie], [a - paso * 0.26, rPie], [a - paso * 0.16, rCab], [a + paso * 0.16, rCab], [a + paso * 0.26, rPie],
    ];
    pts.forEach(([ang, r], j) => {
      const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
      d += `${i === 0 && j === 0 ? 'M' : 'L'}${f(x)} ${f(y)}`;
    });
  }
  d += 'Z';
  const cubo = rPrim * 0.34, eje = rPrim * 0.14;
  d += circulo(cx, cy, cubo) + circulo(cx, cy, eje);
  // chavetero
  d += `M${f(cx - eje * 0.32)} ${f(cy - eje * 0.95)}v${f(-eje * 0.4)}h${f(eje * 0.64)}v${f(eje * 0.4)}`;
  // aligeramientos
  const nAg = dientes > 20 ? 6 : 4;
  for (let i = 0; i < nAg; i++) {
    const a = giro + (i / nAg) * Math.PI * 2;
    d += circulo(cx + Math.cos(a) * rPrim * 0.62, cy + Math.sin(a) * rPrim * 0.62, rPrim * 0.12);
  }
  return { d, rCab, rPrim };
}

function discoFreno(cx: number, cy: number, r: number) {
  let d = circulo(cx, cy, r) + circulo(cx, cy, r * 0.9) + circulo(cx, cy, r * 0.46) + circulo(cx, cy, r * 0.17);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    d += circulo(cx + Math.cos(a) * r * 0.31, cy + Math.sin(a) * r * 0.31, r * 0.045);
  }
  // perforaciones de ventilación en espiral
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const rr = r * (0.6 + (i % 3) * 0.1);
    d += circulo(cx + Math.cos(a + (i % 3) * 0.06) * rr, cy + Math.sin(a + (i % 3) * 0.06) * rr, r * 0.018);
  }
  // pinza (vista frontal): arco exterior
  const a0 = -0.55, a1 = 0.55, ri = r * 0.78, re = r * 1.08;
  d += `M${f(cx + Math.cos(a0) * ri)} ${f(cy + Math.sin(a0) * ri)}A${f(ri)} ${f(ri)} 0 0 1 ${f(cx + Math.cos(a1) * ri)} ${f(cy + Math.sin(a1) * ri)}` +
    `L${f(cx + Math.cos(a1) * re)} ${f(cy + Math.sin(a1) * re)}A${f(re)} ${f(re)} 0 0 0 ${f(cx + Math.cos(a0) * re)} ${f(cy + Math.sin(a0) * re)}Z`;
  return d;
}

function tuerca(cx: number, cy: number, r: number) {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i / 6) * Math.PI * 2;
    d += `${i ? 'L' : 'M'}${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`;
  }
  return d + 'Z' + circulo(cx, cy, r * 0.86) + circulo(cx, cy, r * 0.5);
}

const flecha = (x: number, y: number, ang: number) => {
  const l = 14, w = 0.32;
  return `M${f(x + Math.cos(ang + w) * l)} ${f(y + Math.sin(ang + w) * l)}L${f(x)} ${f(y)}L${f(x + Math.cos(ang - w) * l)} ${f(y + Math.sin(ang - w) * l)}`;
};
function cota(x0: number, y0: number, x1: number, y1: number) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  return `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}` + flecha(x0, y0, ang) + flecha(x1, y1, ang + Math.PI);
}
const eje = (x0: number, y0: number, x1: number, y1: number) => `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`;

export function plano({ w, h, paso = 50, variante = 'hero' }: { w: number; h: number; paso?: number; variante?: 'hero' | 'franja' }) {
  // ---- Cuadrícula ----
  const nx = Math.ceil(w / paso), ny = Math.ceil(h / paso);
  const verts: P[] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) verts.push([i * paso, j * paso]);
  const id = (i: number, j: number) => j * (nx + 1) + i;
  const aristas: [number, number][] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    if (i < nx) aristas.push([id(i, j), id(i + 1, j)]);
    if (j < ny) aristas.push([id(i, j), id(i, j + 1)]);
  }
  let finas = '', gruesas = '';
  for (let i = 0; i <= nx; i++) { const s = `M${i * paso} 0V${ny * paso}`; if (i % 5 === 0) gruesas += s; else finas += s; }
  for (let j = 0; j <= ny; j++) { const s = `M0 ${j * paso}H${nx * paso}`; if (j % 5 === 0) gruesas += s; else finas += s; }

  // ---- Piezas ----
  const piezas: Pieza[] = [];
  let ejes = '', cotas = '';
  if (variante === 'hero') {
    // Engranajes engranados, arriba a la derecha
    const g1 = engranaje(1330, 250, 190, 30, 0.05);
    const g2r = 110, g2n = Math.round((30 * g2r) / 190);
    const ang = 2.35, dist = 190 + g2r;
    const c2: P = [1330 + Math.cos(ang) * dist, 250 + Math.sin(ang) * dist];
    const g2 = engranaje(c2[0], c2[1], g2r, g2n, 0.05 + Math.PI / g2n);
    piezas.push({ d: g1.d, c: [1330, 250] }, { d: g2.d, c: c2 });
    ejes += eje(1330 - 250, 250, 1330 + 250, 250) + eje(1330, 250 - 250, 1330, 250 + 250);
    ejes += eje(c2[0] - 150, c2[1], c2[0] + 150, c2[1]) + eje(c2[0], c2[1] - 150, c2[0], c2[1] + 150);
    cotas += cota(1330 - g1.rCab, 250 + g1.rCab + 50, 1330 + g1.rCab, 250 + g1.rCab + 50);
    cotas += eje(1330 - g1.rCab, 250 + 40, 1330 - g1.rCab, 250 + g1.rCab + 64) + eje(1330 + g1.rCab, 250 + 40, 1330 + g1.rCab, 250 + g1.rCab + 64);
    // Disco de freno, abajo a la izquierda
    const dc: P = [250, 760];
    piezas.push({ d: discoFreno(dc[0], dc[1], 200), c: dc });
    ejes += eje(dc[0] - 260, dc[1], dc[0] + 260, dc[1]) + eje(dc[0], dc[1] - 260, dc[0], dc[1] + 260);
    cotas += cota(dc[0] + 240, dc[1] - 200, dc[0] + 240, dc[1] + 200);
    // Tuerca, arriba a la izquierda
    piezas.push({ d: tuerca(170, 190, 58), c: [170, 190] });
    ejes += eje(90, 190, 250, 190) + eje(170, 110, 170, 270);
  } else {
    // Franja ancha (Dónde estamos + pie): piezas repartidas, muy sueltas
    const g1 = engranaje(w * 0.86, h * 0.3, 150, 26, 0.1);
    piezas.push({ d: g1.d, c: [w * 0.86, h * 0.3] });
    ejes += eje(w * 0.86 - 200, h * 0.3, w * 0.86 + 200, h * 0.3) + eje(w * 0.86, h * 0.3 - 200, w * 0.86, h * 0.3 + 200);
    const dc: P = [w * 0.1, h * 0.78];
    piezas.push({ d: discoFreno(dc[0], dc[1], 170), c: dc });
    ejes += eje(dc[0] - 220, dc[1], dc[0] + 220, dc[1]) + eje(dc[0], dc[1] - 220, dc[0], dc[1] + 220);
    piezas.push({ d: tuerca(w * 0.62, h * 0.86, 46), c: [w * 0.62, h * 0.86] });
    cotas += cota(w * 0.86 - g1.rCab, h * 0.3 + g1.rCab + 40, w * 0.86 + g1.rCab, h * 0.3 + g1.rCab + 40);
  }
  return { verts, aristas, finas, gruesas, piezas, ejes, cotas, ancho: nx * paso, alto: ny * paso };
}

/** SVG estático del plano (para fondos de sección servidos como archivo). */
export function planoSvg(w: number, h: number) {
  const p = plano({ w, h, variante: 'franja' });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">` +
    `<rect width="${w}" height="${h}" fill="#0B1522"/>` +
    `<path d="${p.finas}" fill="none" stroke="#16263A" stroke-width="1.2"/>` +
    `<path d="${p.gruesas}" fill="none" stroke="#1F3550" stroke-width="1.8"/>` +
    `<path d="${p.ejes}" fill="none" stroke="#2C4766" stroke-width="1.4" stroke-dasharray="26 7 4 7"/>` +
    `<path d="${p.cotas}" fill="none" stroke="#2C4766" stroke-width="1.4"/>` +
    `<path d="${p.piezas.map((x) => x.d).join('')}" fill="none" stroke="#35557A" stroke-width="2" stroke-linejoin="round"/>` +
    `</svg>`;
}
