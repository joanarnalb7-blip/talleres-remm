/** Comportamiento común: cabecera, menú móvil, botones, fotos, halo y mapa. */
import { golpeDeChispas, reducido, esMovil } from './chispas';

const seguro = (fn: () => void, nombre: string) => { try { fn(); } catch (e) { console.warn(`[remm] ${nombre}`, e); } };

seguro(() => {
  const cab = document.querySelector<HTMLElement>('[data-cabecera]');
  if (!cab) return;
  const pinta = () => cab.classList.toggle('is-solida', scrollY > 24 || !document.body.classList.contains('pagina-inicio'));
  pinta();
  addEventListener('scroll', pinta, { passive: true });
  const boton = cab.querySelector<HTMLButtonElement>('[data-menu]');
  const cerrar = () => { cab.classList.remove('is-abierta'); boton?.setAttribute('aria-expanded', 'false'); };
  boton?.addEventListener('click', () => {
    const abierta = cab.classList.toggle('is-abierta');
    boton.setAttribute('aria-expanded', String(abierta));
    if (abierta) cab.querySelector<HTMLAnchorElement>('nav a')?.focus();
  });
  cab.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', cerrar));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && cab.classList.contains('is-abierta')) { cerrar(); boton?.focus(); } });
}, 'cabecera');

// Botones: el relleno azul nace donde entra el cursor
seguro(() => {
  document.addEventListener('pointerover', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('.boton');
    if (!b || (e.relatedTarget && b.contains(e.relatedTarget as Node))) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', `${e.clientX - r.left}px`);
    b.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
  // Chispas puntuales al pulsar el botón principal
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-chispas]');
    if (!b || esMovil()) return;
    const r = b.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2;
    const y = e.clientY || r.top + r.height / 2;
    golpeDeChispas(x, y, 14);
  });
}, 'botones');

// Fotos: de penumbra azul a color real al entrar en pantalla, una vez
seguro(() => {
  const fotos = document.querySelectorAll<HTMLElement>('.foto');
  if (!fotos.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-vista'); io.unobserve(e.target); } }), { threshold: 0.05, rootMargin: '0px 0px -12% 0px' });
  fotos.forEach((f) => io.observe(f));
  setTimeout(() => fotos.forEach((f) => f.classList.add('is-vista')), 15000);
}, 'fotos');

// Halo muy tenue del soplete fuera del hero, solo con ratón y sobre fondos negros
seguro(() => {
  if (reducido() || esMovil()) return;
  const halo = document.createElement('div');
  halo.className = 'halo-soplete';
  halo.setAttribute('aria-hidden', 'true');
  document.body.appendChild(halo);
  let x = 0, y = 0, pendiente = false;
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    const t = e.target as Element;
    const apagado = !!t.closest('[data-hero], [data-sin-halo], input, textarea, select, label, a, button, p, li, h2, h3, dd, dt, summary');
    halo.classList.toggle('is-on', !apagado);
    if (!pendiente) { pendiente = true; requestAnimationFrame(() => { halo.style.transform = `translate(${x}px, ${y}px)`; pendiente = false; }); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => halo.classList.remove('is-on'));
}, 'halo');

// Mapa: se carga solo al pulsar
seguro(() => {
  document.querySelectorAll<HTMLButtonElement>('[data-cargar-mapa]').forEach((b) => b.addEventListener('click', () => {
    const caja = b.closest<HTMLElement>('[data-mapa]');
    if (!caja) return;
    const f = document.createElement('iframe');
    f.src = b.dataset.cargarMapa!;
    f.title = 'Mapa: ubicación de Talleres Remm';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    caja.replaceChildren(f);
    f.focus();
  }));
}, 'mapa');
