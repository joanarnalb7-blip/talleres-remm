/**
 * Motor de chispas en canvas 2D con reserva fija de partículas.
 * Las chispas caen con gravedad, rebotan en el borde inferior y se apagan.
 */
export type Opciones = { max: number; suelo?: () => number };

type Chispa = { x: number; y: number; vx: number; vy: number; vida: number; dur: number; grosor: number; activa: boolean; rebotes: number };

export const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esMovil = () => matchMedia('(hover: none), (pointer: coarse)').matches;

export class Chispero {
  ctx: CanvasRenderingContext2D;
  pool: Chispa[];
  limite: number;
  w = 0;
  h = 0;
  dpr = 1;
  vivas = 0;

  constructor(public lienzo: HTMLCanvasElement, max: number) {
    this.ctx = lienzo.getContext('2d', { alpha: true })!;
    this.pool = Array.from({ length: max }, () => ({ x: 0, y: 0, vx: 0, vy: 0, vida: 0, dur: 1, grosor: 1, activa: false, rebotes: 0 }));
    this.limite = max;
    this.medir();
  }

  medir() {
    const r = this.lienzo.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = r.width;
    this.h = r.height;
    this.lienzo.width = Math.max(1, Math.round(r.width * this.dpr));
    this.lienzo.height = Math.max(1, Math.round(r.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /** Lanza `n` chispas desde (x,y) en dirección `ang` (radianes) con apertura `abre`. */
  lanzar(x: number, y: number, n: number, ang = -Math.PI / 2, abre = Math.PI * 0.9, fuerza = 1) {
    let lanzadas = 0;
    for (let i = 0; i < this.limite && lanzadas < n; i++) {
      const c = this.pool[i];
      if (c.activa) continue;
      const a = ang + (Math.random() - 0.5) * abre;
      const v = (140 + Math.random() * 320) * fuerza;
      c.x = x; c.y = y;
      c.vx = Math.cos(a) * v;
      c.vy = Math.sin(a) * v;
      c.dur = 0.45 + Math.random() * 0.75;
      c.vida = c.dur;
      c.grosor = 0.8 + Math.random() * 1.3;
      c.rebotes = 0;
      c.activa = true;
      lanzadas++;
    }
    return lanzadas;
  }

  /** Avanza y dibuja. No limpia el lienzo: lo hace quien llama. */
  paso(dt: number) {
    const g = 980;
    const suelo = this.h - 2;
    const ctx = this.ctx;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    // Tres tandas por temperatura: un solo trazo por tanda (mucho más barato que uno por chispa)
    const tandas = [new Path2D(), new Path2D(), new Path2D()];
    let vivas = 0;
    for (const c of this.pool) {
      if (!c.activa) continue;
      c.vida -= dt;
      if (c.vida <= 0) { c.activa = false; continue; }
      vivas++;
      const px = c.x, py = c.y;
      c.vy += g * dt;
      c.vx *= 1 - 0.9 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.y > suelo && c.vy > 0) {
        c.y = suelo;
        c.vy *= -0.32;
        c.vx *= 0.6;
        c.rebotes++;
        if (c.rebotes > 2) c.vida = Math.min(c.vida, 0.12);
      }
      const k = c.vida / c.dur; // 1 → 0
      const t = tandas[k > 0.6 ? 0 : k > 0.3 ? 1 : 2];
      t.moveTo(px - (c.x - px) * 1.4, py - (c.y - py) * 1.4);
      t.lineTo(c.x, c.y);
    }
    // Blanco caliente → arco → azul al enfriarse
    const estilos: [string, number][] = [['rgba(255,255,255,0.95)', 1.7], ['rgba(191,230,255,0.75)', 1.3], ['rgba(107,164,255,0.5)', 1]];
    tandas.forEach((t, i) => { ctx.strokeStyle = estilos[i][0]; ctx.lineWidth = estilos[i][1]; ctx.stroke(t); });
    ctx.globalCompositeOperation = 'source-over';
    this.vivas = vivas;
    return vivas;
  }
}

/**
 * Lienzo fijo a pantalla completa para golpes puntuales de chispas fuera del hero
 * (botón principal, confirmación de cita). Solo anima mientras hay chispas vivas.
 */
let global: Chispero | null = null;
let corriendo = false;
export function golpeDeChispas(x: number, y: number, n = 18, ang = -Math.PI / 2, abre = Math.PI * 1.2) {
  if (reducido()) return;
  if (!global) {
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '60', mixBlendMode: 'screen' });
    document.body.appendChild(c);
    global = new Chispero(c, esMovil() ? 60 : 120);
    addEventListener('resize', () => global?.medir());
  }
  global.lanzar(x, y, n, ang, abre, 0.8);
  if (corriendo) return;
  corriendo = true;
  let t0 = performance.now();
  const bucle = (t: number) => {
    const dt = Math.min(0.033, (t - t0) / 1000);
    t0 = t;
    global!.ctx.clearRect(0, 0, global!.w, global!.h);
    if (global!.paso(dt) > 0) requestAnimationFrame(bucle);
    else corriendo = false;
  };
  requestAnimationFrame(bucle);
}
