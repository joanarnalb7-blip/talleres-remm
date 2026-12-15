/**
 * Hero REMM: entrada con el arco por la cuadrícula del plano, soplete con el cursor y chispas.
 * Se carga después del contenido. Sin JS, el SVG ya se ve terminado.
 */
import { Chispero, reducido, esMovil } from './chispas';

const CURVA = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
type P = [number, number];

export function iniciarHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero || hero.dataset.listo) return;
  hero.dataset.listo = '1';
  const raiz = document.documentElement;
  const plano = hero.querySelector<SVGSVGElement>('[data-plano]')!; 
  const remm = hero.querySelector<SVGSVGElement>('[data-remm]')!;
  const lienzo = hero.querySelector<HTMLCanvasElement>('[data-lienzo]')!;
  const texto = hero.querySelector<HTMLElement>('[data-hero-texto]')!;

  if (reducido()) {
    raiz.classList.remove('intro-pendiente');
    return; // REMM ya terminado, sin chispas ni arco
  }

  const movil = esMovil();
  const chispero = new Chispero(lienzo, movil ? 60 : 180);
  const luzLetras = remm.querySelector<SVGFEPointLightElement>('[data-luz-letras]')!;
  const luzMask = plano.querySelector<SVGCircleElement>('[data-luz-mask]')!;
  const ondaMask = plano.querySelector<SVGCircleElement>('[data-onda-mask]')!;
  const onda = plano.querySelector<SVGPathElement>('[data-onda]')!;
  const filos = [...remm.querySelectorAll<SVGPathElement>('[data-filo]')];
  const trazas = [...remm.querySelectorAll<SVGPathElement>('[data-traza]')];
  const letras = [...remm.querySelectorAll<SVGPathElement>('[data-letra]')];

  // ---- Coordenadas: pantalla ↔ SVG ↔ lienzo ----
  const aSvg = (svg: SVGSVGElement, x: number, y: number): P => {
    const m = svg.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(x, y).matrixTransform(m.inverse());
    return [p.x, p.y];
  };
  const desdeSvg = (el: SVGGraphicsElement, x: number, y: number): P => {
    const m = el.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(x, y).matrixTransform(m);
    return [p.x, p.y];
  };
  let rectHero = hero.getBoundingClientRect();
  const aLienzo = (x: number, y: number): P => [x - rectHero.left, y - rectHero.top];

  // ---- Estado de la luz ----
  const luz = { x: -9999, y: -9999, on: false, fuerza: 0 };
  let ultimo = { x: 0, y: 0, t: 0 };
  let flash = 0; // 0..1 destello suave sobre las letras (una sola vez)

  let cuentaLuz = 0;
  const moverLuz = (cx: number, cy: number) => {
    luz.x = cx; luz.y = cy;
    if (movil && cuentaLuz++ % 4 !== 0) return; // el bisel se recalcula a 15 fps en móvil
    const [mx, my] = aSvg(plano, cx, cy);
    luzMask.setAttribute('cx', String(mx));
    luzMask.setAttribute('cy', String(my));
    const [lx, ly] = aSvg(remm, cx, cy);
    luzLetras.setAttribute('x', String(lx));
    luzLetras.setAttribute('y', String(ly));
  };

  // ---- Bucle de dibujo (pausado si el hero no se ve o la pestaña está oculta) ----
  let visible = true;
  let raf = 0;
  let t0 = performance.now();
  let lentos = 0, muestras = 0;
  const bucle = (t: number) => {
    raf = 0;
    const dt = Math.min(0.033, (t - t0) / 1000);
    t0 = t;
    // Vigilancia de rendimiento: si baja de 45 fps, menos partículas
    muestras++;
    if (dt > 1 / 45) lentos++;
    if (muestras >= 90) {
      if (lentos > 45 && chispero.limite > 40) chispero.limite = Math.round(chispero.limite / 2);
      muestras = 0; lentos = 0;
    }
    const ctx = chispero.ctx;
    ctx.clearRect(0, 0, chispero.w, chispero.h);
    luz.fuerza += ((luz.on ? 1 : 0) - luz.fuerza) * Math.min(1, dt * 8);
    if (luz.fuerza > 0.01) {
      const [x, y] = aLienzo(luz.x, luz.y);
      const r = movil ? 150 : 230;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${0.5 * luz.fuerza})`);
      g.addColorStop(0.06, `rgba(191,230,255,${0.32 * luz.fuerza})`);
      g.addColorStop(0.35, `rgba(107,164,255,${0.1 * luz.fuerza})`);
      g.addColorStop(1, 'rgba(20,99,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    if (flash > 0) {
      const b = remm.getBoundingClientRect();
      const [x, y] = aLienzo(b.left + b.width / 2, b.top + b.height / 2);
      const g = ctx.createRadialGradient(x, y, 0, x, y, b.width * 0.55);
      g.addColorStop(0, `rgba(191,230,255,${0.32 * flash})`);
      g.addColorStop(1, 'rgba(191,230,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - b.width * 0.6, y - b.width * 0.6, b.width * 1.2, b.width * 1.2);
      flash = Math.max(0, flash - dt * 3.2);
    }
    if (paso) paso(t);
    chispero.paso(dt);
    if (visible && !document.hidden) raf = requestAnimationFrame(bucle);
  };
  const arrancar = () => { if (!raf && visible && !document.hidden) { t0 = performance.now(); raf = requestAnimationFrame(bucle); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }).observe(hero);
  document.addEventListener('visibilitychange', arrancar);
  const remedir = () => { rectHero = hero.getBoundingClientRect(); chispero.medir(); };
  addEventListener('resize', remedir);
  addEventListener('scroll', () => { rectHero = hero.getBoundingClientRect(); }, { passive: true });

  // ---- Entrada (2,2 s máx., una vez por sesión) ----
  let paso: ((t: number) => void) | null = null;
  let animaciones: Animation[] = [];
  let introViva = false;
  let limpiarJuntas = () => {};
  const terminar = () => {
    if (!introViva) return;
    introViva = false;
    animaciones.forEach((a) => { try { a.finish(); } catch {} });
    animaciones.forEach((a) => a.cancel());
    animaciones = [];
    paso = null;
    quitarSaltos();
    limpiarJuntas();
  };
  const saltos = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
  const quitarSaltos = () => {
    saltos.forEach((ev) => removeEventListener(ev, terminar));
    removeEventListener('scroll', alScroll);
  };
  const alScroll = () => { if (scrollY > 8) terminar(); };

  let yaVista = false;
  try { yaVista = sessionStorage.getItem('remm-intro') === '1'; } catch {}

  if (!yaVista && raiz.classList.contains('intro-pendiente')) {
    try { sessionStorage.setItem('remm-intro', '1'); } catch {}
    introViva = true;
    entrada();
    raiz.classList.remove('intro-pendiente');
    saltos.forEach((ev) => addEventListener(ev, terminar, { passive: true }));
    addEventListener('scroll', alScroll, { passive: true });
  } else {
    raiz.classList.remove('intro-pendiente');
  }

  function entrada() {
    const verts: P[] = JSON.parse(plano.dataset.verts || '[]');
    const grupoJ = plano.querySelector<SVGGElement>('[data-juntas]')!;
    const base = grupoJ.querySelector<SVGGElement>('[data-juntas-base]')!;
    const piezas = [...plano.querySelectorAll<SVGPathElement>('[data-dibujo] .hero__pieza')];
    const trazosDibujo = plano.querySelectorAll('.hero__ejes, .hero__cotas');
    // Líneas sueltas solo para la entrada; al terminar vuelve el trazado único
    const NS = 'http://www.w3.org/2000/svg';
    const frag = document.createDocumentFragment();
    const juntas = (grupoJ.dataset.aristas || '').split(';').map((par) => {
      const [a, b] = par.split(',').map(Number);
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${verts[a][0]} ${verts[a][1]}L${verts[b][0]} ${verts[b][1]}`);
      p.setAttribute('pathLength', '1');
      p.dataset.a = String(a); p.dataset.b = String(b);
      frag.appendChild(p);
      return p;
    });
    grupoJ.appendChild(frag);
    base.style.display = 'none';
    limpiarJuntas = () => { juntas.forEach((p) => p.remove()); base.style.display = ''; };
    // Esquina visible superior izquierda del plano (depende del recorte en móvil)
    const r = plano.getBoundingClientRect();
    const [ex, ey] = aSvg(plano, r.left + r.width * 0.12, r.top + r.height * 0.16);
    // Grafo de juntas y distancias (Dijkstra simple; ~1.000 vértices)
    const ady: [number, number][][] = verts.map(() => []);
    const datosJ = juntas.map((p) => {
      const a = Number(p.dataset.a), b = Number(p.dataset.b);
      const l = Math.hypot(verts[a][0] - verts[b][0], verts[a][1] - verts[b][1]);
      ady[a].push([b, l]); ady[b].push([a, l]);
      return { p, a, b, l };
    });
    let inicio = 0, mejor = Infinity;
    verts.forEach((v, i) => { const d = Math.hypot(v[0] - ex, v[1] - ey); if (d < mejor && ady[i].length) { mejor = d; inicio = i; } });
    const dist = new Float64Array(verts.length).fill(Infinity);
    dist[inicio] = 0;
    const hecho = new Uint8Array(verts.length);
    for (let k = 0; k < verts.length; k++) {
      let u = -1, du = Infinity;
      for (let i = 0; i < verts.length; i++) if (!hecho[i] && dist[i] < du) { du = dist[i]; u = i; }
      if (u < 0) break;
      hecho[u] = 1;
      for (const [w, l] of ady[u]) if (du + l < dist[w]) dist[w] = du + l;
    }
    // Normaliza a la zona visible: el punto visible más lejano llega en ~0,95 s
    const [vx0, vy0] = aSvg(plano, r.left, r.top);
    const [vx1, vy1] = aSvg(plano, r.right, r.bottom);
    let maxVis = 1;
    verts.forEach((v, i) => { if (v[0] >= vx0 && v[0] <= vx1 && v[1] >= vy0 && v[1] <= vy1 && isFinite(dist[i])) maxVis = Math.max(maxVis, dist[i]); });
    const T0 = 150, TJ = 950;
    const ms = (d: number) => T0 + Math.min(1.15, d / maxVis) * TJ;
    const vel = maxVis / TJ; // unidades por ms

    const dentro = (i: number) => { const v = verts[i]; return v[0] >= vx0 - 40 && v[0] <= vx1 + 40 && v[1] >= vy0 - 40 && v[1] <= vy1 + 40; };
    // Juntas: la luz corre desde el extremo más cercano, después se enfrían (solo las visibles)
    for (const j of datosJ) {
      const da = dist[j.a], db = dist[j.b];
      if (!isFinite(da) && !isFinite(db)) continue;
      if (!dentro(j.a) && !dentro(j.b)) { j.p.remove(); continue; }
      const desde = Math.min(da, db);
      if (db < da) j.p.setAttribute('d', `M${verts[j.b][0]} ${verts[j.b][1]}L${verts[j.a][0]} ${verts[j.a][1]}`);
      const dur = Math.max(60, j.l / vel);
      const ret = ms(desde);
      animaciones.push(j.p.animate([
        { strokeDasharray: '1 1', strokeDashoffset: 1, stroke: '#ffffff', strokeOpacity: 1 },
        { strokeDasharray: '1 1', strokeDashoffset: 0, stroke: '#BFE6FF', strokeOpacity: 1, offset: 0.35 },
        { strokeDasharray: '1 1', strokeDashoffset: 0, stroke: '#1A2C42', strokeOpacity: 1 },
      ], { duration: dur + 520, delay: ret, easing: 'linear', fill: 'both' }));
    }
    // Piezas del plano: se dibujan a línea cuando la luz llega a su centro
    const [ix, iy] = verts[inicio];
    for (const p of piezas) {
      const [cx, cy] = (p.dataset.c || '0,0').split(',').map(Number);
      const ret = ms((Math.abs(cx - ix) + Math.abs(cy - iy)) * 0.9);
      animaciones.push(p.animate([
        { strokeDasharray: '1 1', strokeDashoffset: 1, stroke: '#BFE6FF' },
        { strokeDasharray: '1 1', strokeDashoffset: 0, stroke: '#BFE6FF', offset: 0.7 },
        { strokeDasharray: '1 1', strokeDashoffset: 0, stroke: '#34557D' },
      ], { duration: 900, delay: ret, easing: CURVA, fill: 'both' }));
    }
    trazosDibujo.forEach((e) => animaciones.push(e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: T0 + TJ * 0.7, easing: CURVA, fill: 'both' })));
    // Letras: la luz recorre su contorno, una tras otra, y se encienden al cerrarse
    const LT0 = 1000, LDUR = 300, LGAP = 170;
    const lechos = [...remm.querySelectorAll<SVGPathElement>('[data-lecho]')];
    trazas.forEach((tr, i) => {
      const ini = LT0 + i * LGAP;
      animaciones.push(tr.animate([
        { opacity: 1, strokeDasharray: '1 1', strokeDashoffset: 1 },
        { opacity: 1, strokeDasharray: '1 1', strokeDashoffset: 0, offset: 0.8 },
        { opacity: 0, strokeDasharray: '1 1', strokeDashoffset: 0 },
      ], { duration: LDUR + 120, delay: ini, easing: 'linear', fill: 'both' }));
      animaciones.push(letras[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: ini + LDUR - 20, easing: CURVA, fill: 'both' }));
      animaciones.push(lechos[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: ini - 80, easing: CURVA, fill: 'both' }));
    });
    // Texto y botones al final (los botones funcionan desde el primer instante)
    animaciones.push(texto.animate([{ opacity: 0.01, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 1820, easing: CURVA, fill: 'both' }));

    // Chispas y punto de arco ligados al reloj de la entrada
    const inicioT = performance.now();
    const [sx, sy] = desdeSvg(plano, verts[inicio][0], verts[inicio][1]);
    const largos = trazas.map((tr) => tr.getTotalLength());
    let flashHecho = false;
    const cerradas = new Set<number>();
    paso = (t) => {
      const e = t - inicioT;
      // 1. Punto de arco en la esquina
      if (e < T0 + 260) {
        const [x, y] = aLienzo(sx, sy);
        const parpadeo = 0.75 + Math.random() * 0.25;
        const ctx = chispero.ctx;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 60);
        g.addColorStop(0, `rgba(255,255,255,${parpadeo})`);
        g.addColorStop(0.2, `rgba(191,230,255,${0.5 * parpadeo})`);
        g.addColorStop(1, 'rgba(20,99,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 60, y - 60, 120, 120);
        if (Math.random() < 0.5) chispero.lanzar(x, y, 2, -Math.PI / 2, Math.PI * 1.4, 0.7);
      }
      // 3. Cabeza de la traza en cada letra: chispas que caen
      trazas.forEach((tr, i) => {
        const ini = LT0 + i * LGAP;
        const k = (e - ini) / (LDUR * 0.8);
        if (k > 0 && k < 1) {
          const pt = tr.getPointAtLength(k * largos[i]);
          const m = tr.getScreenCTM();
          if (!m) return;
          const s = new DOMPoint(pt.x, pt.y).matrixTransform(m);
          const [x, y] = aLienzo(s.x, s.y);
          chispero.lanzar(x, y, movil ? 1 : 3, -Math.PI / 2, Math.PI * 1.1, 0.75);
        } else if (k >= 1 && !cerradas.has(i)) {
          cerradas.add(i);
        }
      });
      // 4. Destello corto y suave (uno solo)
      if (!flashHecho && e > LT0 + 3 * LGAP + LDUR) { flashHecho = true; flash = 1; }
      if (e > 2300) { paso = null; introViva = false; quitarSaltos(); animaciones.forEach((a) => a.cancel()); animaciones = []; limpiarJuntas(); }
    };
    arrancar();
  }

  // ---- Soplete (ratón) ----
  const enFilo = (cx: number, cy: number) => {
    const [x, y] = aSvg(remm, cx, cy);
    for (const f of filos) {
      const m = f.transform.baseVal.consolidate()?.matrix;
      const p = new DOMPoint(x - (m?.e ?? 0), y - (m?.f ?? 0));
      if (f.isPointInStroke(p)) return true;
    }
    return false;
  };

  if (!movil) {
    hero.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      // Sin efectos sobre textos y botones del hero
      const sobreTexto = (ev.target as Element).closest('[data-hero-texto]');
      luz.on = !sobreTexto;
      moverLuz(ev.clientX, ev.clientY);
      arrancar();
      const ahora = performance.now();
      const dt = Math.max(8, ahora - ultimo.t);
      const dx = ev.clientX - ultimo.x, dy = ev.clientY - ultimo.y;
      const v = Math.hypot(dx, dy) / dt; // px/ms
      ultimo = { x: ev.clientX, y: ev.clientY, t: ahora };
      if (!sobreTexto && v > 0.05 && enFilo(ev.clientX, ev.clientY)) {
        const n = Math.min(14, Math.round(2 + v * 6));
        const ang = Math.atan2(-dy, -dx); // contraria al movimiento
        const [x, y] = aLienzo(ev.clientX, ev.clientY);
        chispero.lanzar(x, y, n, ang, Math.PI * 0.7, Math.min(1.5, 0.6 + v * 0.5));
      }
    });
    hero.addEventListener('pointerleave', () => { luz.on = false; });
    // Clic en el plano: la luz se extiende por la cuadrícula y se apaga en 1,5 s
    hero.addEventListener('click', (ev) => {
      if ((ev.target as Element).closest('a, button, [data-hero-texto]')) return;
      const [mx, my] = aSvg(plano, ev.clientX, ev.clientY);
      ondaMask.setAttribute('cx', String(mx));
      ondaMask.setAttribute('cy', String(my));
      onda.getAnimations().forEach((a) => a.cancel());
      onda.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1500, easing: 'ease-out', fill: 'forwards' });
      const t1 = performance.now();
      const crece = () => {
        const k = (performance.now() - t1) / 1500;
        ondaMask.setAttribute('r', String(40 + k * 900));
        if (k < 1) requestAnimationFrame(crece);
      };
      crece();
      const [x, y] = aLienzo(ev.clientX, ev.clientY);
      chispero.lanzar(x, y, 10, -Math.PI / 2, Math.PI * 1.3, 0.8);
      arrancar();
    });
  } else {
    // ---- Móvil: la luz recorre sola las letras, despacio; al tocarlas saltan chispas ----
    const largos = trazas.map((tr) => tr.getTotalLength());
    const total = largos.reduce((a, b) => a + b, 0);
    const recorrido = (t: number) => {
      let d = ((t / 1000) * 260) % total;
      let i = 0;
      while (d > largos[i]) { d -= largos[i]; i++; }
      const pt = trazas[i].getPointAtLength(d);
      const m = trazas[i].getScreenCTM();
      if (!m) return;
      const s = new DOMPoint(pt.x, pt.y).matrixTransform(m);
      moverLuz(s.x, s.y);
      luz.on = true;
    };
    const previo = paso as ((t: number) => void) | null;
    const autoLuz = (t: number) => { if (!introViva) recorrido(t); };
    paso = previo ? (t: number) => { previo(t); autoLuz(t); } : autoLuz;
    // Tras la entrada, `paso` queda en null: reengancha el recorrido automático
    const vigilante = setInterval(() => { if (!introViva && paso === null) { paso = autoLuz; arrancar(); clearInterval(vigilante); } }, 300);
    hero.addEventListener('pointerdown', (ev) => {
      if ((ev.target as Element).closest('a, button')) return;
      const [x, y] = aLienzo(ev.clientX, ev.clientY);
      const sobre = remm.getBoundingClientRect();
      if (ev.clientY >= sobre.top - 20 && ev.clientY <= sobre.bottom + 20) {
        chispero.lanzar(x, y, 16, -Math.PI / 2, Math.PI * 1.2, 0.8);
        arrancar();
      }
    }, { passive: true });
  }
  arrancar();
}
