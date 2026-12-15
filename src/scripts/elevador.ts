/**
 * El elevador: en escritorio, escena fijada ~3 pantallas con avance ligado al scroll
 * (en ambos sentidos). En móvil y con movimiento reducido: coche arriba (sticky) y textos debajo.
 */
import { reducido } from './chispas';

const ESCRITORIO = '(min-width: 1024px) and (min-height: 600px)';

export async function iniciarElevador() {
  const sec = document.querySelector<HTMLElement>('[data-elevador]');
  if (!sec || sec.dataset.listo) return;
  sec.dataset.listo = '1';
  const svg = sec.querySelector<SVGSVGElement>('[data-coche]')!;
  const textos = [...sec.querySelectorAll<HTMLElement>('[data-zona-texto]')];
  const botones = [...sec.querySelectorAll<HTMLButtonElement>('[data-ir]')];
  const cordon = svg.querySelector<SVGPathElement>('[data-cordon]')!;
  const ids = textos.map((t) => t.dataset.zonaTexto!);

  // Punto de cada zona (coche elevado) para el cordón de luz
  const anclas: Record<string, [number, number]> = {
    motor: [650, 365], frenos: [619, 395], suspension: [614, 353], escape: [470, 408], clima: [702, 365], neumaticos: [365, 395],
  };

  let activa = '';
  const activar = (id: string, fijo: boolean) => {
    if (id === activa) return;
    activa = id;
    svg.classList.toggle('tiene-activa', !!id);
    svg.querySelectorAll<SVGGElement>('.zona').forEach((g) => g.classList.toggle('is-activa', g.dataset.zona === id));
    textos.forEach((t) => t.classList.toggle('is-activa', t.dataset.zonaTexto === id));
    botones.forEach((b) => b.setAttribute('aria-current', String(b.dataset.ir === id)));
    if (!id) return;
    // Cordón de luz: de la zona hacia su texto (borde derecho de la figura) en escritorio, hacia abajo en móvil
    const [ax, ay] = anclas[id] ?? [500, 380];
    const vb = svg.viewBox.baseVal;
    let d: string;
    if (fijo) {
      const r = svg.getBoundingClientRect();
      const texto = textos.find((t) => t.dataset.zonaTexto === id)!.querySelector('h3')!.getBoundingClientRect();
      const esc = vb.width / r.width;
      const yTexto = vb.y + (texto.top + texto.height / 2 - r.top) * esc;
      const xFin = vb.x + vb.width + 30;
      const xMedio = Math.max(ax + 40, 800);
      d = `M${ax} ${ay}L${xMedio} ${ay}L${xMedio + 20} ${yTexto}L${xFin} ${yTexto}`;
    } else {
      d = `M${ax} ${ay}L${ax} ${vb.y + vb.height - 4}`;
    }
    cordon.setAttribute('d', d);
    if (!reducido()) {
      const largo = cordon.getTotalLength();
      cordon.animate([{ strokeDasharray: `${largo} ${largo}`, strokeDashoffset: largo }, { strokeDasharray: `${largo} ${largo}`, strokeDashoffset: 0 }], { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    }
  };

  const mq = matchMedia(ESCRITORIO);
  if (reducido() || !mq.matches) {
    modoLista();
    mq.addEventListener('change', () => location.reload(), { once: true });
    return;
  }
  mq.addEventListener('change', () => location.reload(), { once: true });

  // ---- Escritorio: escena fijada con GSAP + ScrollTrigger ----
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  gsap.registerPlugin(ScrollTrigger);
  sec.classList.add('elevador--fijo');
  svg.setAttribute('viewBox', '185 36 630 584'); // deja sitio arriba para las letras de la transición
  svg.classList.remove('coche--elevado', 'is-rayos');

  const cuerpo = svg.querySelector('[data-cuerpo]')!;
  const ruedas = svg.querySelectorAll('[data-rueda]');
  const letrasT = svg.querySelector('[data-letras-trans]')!;
  const piezasT = svg.querySelectorAll<SVGPathElement>('.transicion__pieza');
  const travesano = svg.querySelector('[data-travesano]')!;
  const columnas = svg.querySelectorAll('#columnas > rect:not([data-travesano]), #columnas > path');
  const brazoIzq = svg.querySelector('[data-brazo-izq]')!;
  const brazoDer = svg.querySelector('[data-brazo-der]')!;
  const escaner = svg.querySelector('[data-escaner]')!;
  const resplandor = svg.querySelector('[data-resplandor]')!;

  const N = ids.length;
  const ZONA0 = 0.46; // a partir de aquí, una zona cada vez
  const tramo = (1 - ZONA0) / N;

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  // 1. Las letras bajan, las piezas se separan, las serifas se estiran en travesaño y brazos
  tl.fromTo(letrasT, { y: 0, opacity: 1 }, { y: 470, opacity: 0, duration: 0.16, ease: 'power1.in' }, 0);
  piezasT.forEach((p) => tl.fromTo(p, { x: 0, y: 0, opacity: 1 }, { x: Number(p.dataset.dx), y: Number(p.dataset.dy), opacity: 0, duration: 0.12, ease: 'power2.out' }, 0));
  tl.fromTo(travesano, { scaleX: 0.06, transformOrigin: '50% 50%', fill: '#EEF3F9' }, { scaleX: 1, fill: '#1C2530', duration: 0.1 }, 0.02);
  tl.fromTo(columnas, { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: 0.1 }, 0.06);
  tl.fromTo(brazoIzq, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.06 }, 0.12);
  tl.fromTo(brazoDer, { scaleX: 0, transformOrigin: '100% 50%' }, { scaleX: 1, duration: 0.06 }, 0.12);
  // 2. El coche sube; las ruedas cuelgan unos píxeles al despegar
  tl.fromTo(ruedas, { y: 0 }, { y: 6, duration: 0.03, ease: 'power2.out' }, 0.18);
  tl.fromTo(cuerpo, { y: 0 }, { y: -180, duration: 0.17, ease: 'power1.inOut' }, 0.19);
  tl.fromTo(resplandor, { opacity: 1 }, { opacity: 0.45, duration: 0.17 }, 0.19);
  // 3. Una línea de luz recorre el coche y la carrocería pasa a radiografía
  tl.fromTo(escaner, { x: 270, opacity: 0 }, { x: 740, opacity: 1, duration: 0.09 }, 0.37);
  tl.to(escaner, { opacity: 0, duration: 0.01 }, 0.46);
  tl.call(() => svg.classList.remove('is-rayos'), [], 0.415);
  tl.call(() => svg.classList.add('is-rayos'), [], 0.416);
  tl.to({}, { duration: 1 - tl.duration() }); // completa hasta 1

  const st = ScrollTrigger.create({
    trigger: sec,
    start: 'top top',
    end: '+=300%',
    pin: true,
    scrub: 0.4,
    animation: tl,
    anticipatePin: 1,
    onUpdate: (self) => {
      const p = self.progress;
      if (p >= 0.416) svg.classList.add('is-rayos'); else svg.classList.remove('is-rayos');
      const i = p < ZONA0 ? -1 : Math.min(N - 1, Math.floor((p - ZONA0) / tramo));
      activar(i < 0 ? '' : ids[i], true);
    },
  });

  // Índice lateral: saltar con clic o teclado
  const irA = (id: string) => {
    const i = ids.indexOf(id);
    const p = ZONA0 + tramo * (i + 0.5);
    window.scrollTo({ top: st.start + (st.end - st.start) * p, behavior: reducido() ? 'auto' : 'smooth' });
  };
  botones.forEach((b) => b.addEventListener('click', () => irA(b.dataset.ir!)));
  sec.querySelector('[data-indice]')!.addEventListener('keydown', (e) => {
    const ev = e as KeyboardEvent;
    const i = botones.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0 || !['ArrowDown', 'ArrowUp'].includes(ev.key)) return;
    ev.preventDefault();
    const j = (i + (ev.key === 'ArrowDown' ? 1 : -1) + N) % N;
    botones[j].focus();
    irA(ids[j]);
  });
  // Foco de teclado en un enlace "Me pasa esto" oculto: lleva a su zona
  textos.forEach((t) => t.addEventListener('focusin', () => { if (t.dataset.zonaTexto !== activa) irA(t.dataset.zonaTexto!); }));
  addEventListener('load', () => ScrollTrigger.refresh());


  // ---- Lista (móvil / reducido) ----
  function modoLista() {
    svg.classList.add('coche--elevado', 'is-rayos');
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) activar((vis[0].target as HTMLElement).dataset.zonaTexto!, false);
    }, { rootMargin: '-58% 0px -32% 0px' });
    textos.forEach((t) => io.observe(t));
  }
}
