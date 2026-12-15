/** Pedir cita: pasos, validación, aviso de seguridad, resumen y envío a Onnex. */
import { diasDisponibles } from '../lib/horario';
import { crearOrden, type DatosCita } from '../lib/onnex';
import { zonas, trabajos, urgenciaGeneral } from '../data/es';
import { golpeDeChispas, reducido } from './chispas';

const CLAVE = 'remm-cita';
const nombres: Record<string, string> = Object.fromEntries([...zonas.map((z) => [z.id, z.nombre]), ...trabajos.map((w) => [w.id, w.nombre]), ['otro', 'Otra cosa']]);
const urgentes = new Set([...zonas.flatMap((z) => z.urgentes ?? []), ...urgenciaGeneral, 'Humo', 'Se calienta (temperatura alta)']);

export const movilValido = (v: string) => /^(\+?34)?[67]\d{8}$/.test(v.replace(/[\s.-]/g, ''));
export function matriculaValida(v: string) {
  const m = v.toUpperCase().replace(/[\s-]/g, '');
  return (
    /^\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/.test(m) || // actual (desde 2000)
    /^[A-Z]{1,2}\d{4}[A-Z]{1,2}$/.test(m) || // provincial con letras (1971-2000)
    /^[A-Z]{1,2}\d{1,6}$/.test(m) // provincial numérica (antes de 1971)
  );
}

export function iniciarCita() {
  const sec = document.querySelector<HTMLElement>('[data-cita]');
  const form = sec?.querySelector<HTMLFormElement>('[data-form]');
  if (!sec || !form || form.dataset.listo) return;
  form.dataset.listo = '1';
  const pasos = [...form.querySelectorAll<HTMLElement>('[data-paso]')];
  const inds = [...form.querySelectorAll<HTMLElement>('[data-paso-ind]')];
  const atras = form.querySelector<HTMLButtonElement>('[data-atras]')!;
  const siguiente = form.querySelector<HTMLButtonElement>('[data-siguiente]')!;
  const nav = form.querySelector<HTMLElement>('[data-nav]')!;
  const cordon = form.querySelector<SVGPathElement>('[data-cordon-hecho]')!;
  const anuncio = form.querySelector<HTMLElement>('[data-anuncio]')!;
  const urgente = form.querySelector<HTMLElement>('[data-urgente]')!;
  const fallo = form.querySelector<HTMLElement>('[data-fallo]')!;
  const diasEl = form.querySelector<HTMLElement>('[data-dias]')!;
  const franjasEl = form.querySelector<HTMLElement>('[data-franjas]')!;
  const coche = form.querySelector<SVGSVGElement>('[data-coche]');
  let actual = 0;
  let enviando = false;

  // ---- Días según el horario real ----
  const dias = diasDisponibles(12);
  diasEl.innerHTML = dias.map((d) => `<label class="opcion opcion--dia"><input type="radio" name="fecha" value="${d.fecha}" aria-describedby="err-fecha" /><span>${d.etiqueta}</span></label>`).join('');
  // Copia el atributo de estilo con ámbito de Astro a lo generado
  const cid = [...diasEl.attributes].find((a) => a.name.startsWith('data-astro-cid'))?.name;
  const pintaFranjas = () => {
    const f = (form.elements.namedItem('fecha') as RadioNodeList).value;
    const dia = dias.find((d) => d.fecha === f);
    const previa = (form.elements.namedItem('franja') as RadioNodeList | null)?.value;
    franjasEl.innerHTML = (dia?.franjas ?? []).map((fr) => `<label class="opcion"><input type="radio" name="franja" value="${fr.id}" aria-describedby="err-franja" ${fr.id === previa ? 'checked' : ''}/><span>${fr.texto}</span></label>`).join('') || '<p class="apoyo">Elige antes un día.</p>';
    if (dia && dia.franjas.length === 1) (franjasEl.querySelector('input') as HTMLInputElement).checked = true;
    marcaCid();
  };
  const marcaCid = () => { if (cid) sec.querySelectorAll('[data-dias] *, [data-franjas] *').forEach((el) => el.setAttribute(cid, '')); };
  marcaCid();
  pintaFranjas();

  // ---- Valores ----
  const val = (n: string) => {
    const el = form.elements.namedItem(n) as HTMLInputElement | RadioNodeList | null;
    return el ? (el as HTMLInputElement).value?.trim?.() ?? '' : '';
  };
  const sintomasMarcados = () => [...form.querySelectorAll<HTMLInputElement>('input[name="sintomas"]:checked')].filter((i) => !i.closest<HTMLElement>('[data-sintomas]')?.hidden).map((i) => i.value);

  const muestraSintomas = () => {
    const z = val('zona');
    form.querySelectorAll<HTMLElement>('[data-sintomas]').forEach((g) => { g.hidden = g.dataset.sintomas !== z; });
    coche?.classList.toggle('tiene-activa', !!z && z !== 'otro');
    coche?.querySelectorAll<SVGGElement>('.zona').forEach((g) => g.classList.toggle('is-activa', g.dataset.zona === z));
  };
  const revisaUrgente = () => {
    const hay = sintomasMarcados().some((s) => urgentes.has(s));
    if (hay && urgente.hidden) { urgente.hidden = false; } else if (!hay) urgente.hidden = true;
  };

  // ---- Resumen ----
  const resumen = () => {
    const r = (k: string, v: string) => { const el = sec.querySelector(`[data-r="${k}"]`); if (el) el.textContent = v || '—'; };
    r('zona', nombres[val('zona')] ?? '');
    r('sintomas', sintomasMarcados().join(', '));
    const d = dias.find((x) => x.fecha === val('fecha'));
    const fr = val('franja');
    r('fecha', d ? `${d.etiqueta}${fr ? ` · ${fr === 'manana' ? 'mañana' : 'tarde'}` : ''}` : '');
    r('datos', [val('nombre'), val('matricula').toUpperCase()].filter(Boolean).join(' · '));
    try { sessionStorage.setItem(CLAVE, JSON.stringify(Object.fromEntries([...new FormData(form).entries()].filter(([k]) => k !== 'sintomas')))); } catch {}
  };

  // ---- Errores junto al campo ----
  const error = (campo: string, msg: string) => {
    const e = form.querySelector<HTMLElement>(`[data-error="${campo}"]`);
    if (e) { e.textContent = msg; e.hidden = !msg; }
    form.querySelectorAll<HTMLInputElement>(`[name="${campo}"]`).forEach((i) => i.setAttribute('aria-invalid', String(!!msg)));
  };
  const valida = (paso: number) => {
    const fallos: string[] = [];
    const comprueba = (campo: string, ok: boolean, msg: string) => { error(campo, ok ? '' : msg); if (!ok) fallos.push(campo); };
    if (paso === 0) comprueba('zona', !!val('zona'), 'Elige una zona o un trabajo.');
    if (paso === 1) comprueba('conducible', !!val('conducible'), 'Dinos si puedes traerlo conduciendo.');
    if (paso === 2) { comprueba('fecha', !!val('fecha'), 'Elige un día.'); comprueba('franja', !!val('franja'), 'Elige una franja.'); }
    if (paso === 3) {
      comprueba('nombre', val('nombre').length >= 2, 'Escribe tu nombre.');
      comprueba('movil', movilValido(val('movil')), 'Escribe un móvil de 9 cifras que empiece por 6 o 7.');
      comprueba('matricula', matriculaValida(val('matricula')), 'Revisa la matrícula: por ejemplo 1234 BCD o B 1234 AB.');
      const priv = (form.elements.namedItem('privacidad') as HTMLInputElement).checked;
      comprueba('privacidad', priv, 'Para enviar la cita tienes que aceptar la política de privacidad.');
    }
    if (fallos.length) {
      const el = form.querySelector<HTMLElement>(`[name="${fallos[0]}"]`);
      el?.focus();
    }
    return !fallos.length;
  };

  // ---- Navegación entre pasos (280 ms, hacia delante o atrás) ----
  const pinta = () => {
    inds.forEach((li, i) => { li.classList.toggle('is-actual', i === actual); li.classList.toggle('is-hecho', i < actual); });
    cordon.style.strokeDashoffset = String(1 - Math.min(1, actual / 4));
    atras.hidden = actual === 0 || actual === 4;
    nav.hidden = actual === 4;
    siguiente.innerHTML = actual === 3 ? 'Pedir cita' : 'Siguiente<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  };
  const ir = (n: number, foco = true) => {
    if (n === actual) return;
    const dir = n > actual ? 1 : -1;
    const de = pasos[actual], a = pasos[n];
    actual = n;
    pinta();
    const cambia = () => {
      de.hidden = true;
      a.hidden = false;
      if (!reducido()) a.animate([{ opacity: 0, transform: `translateX(${dir * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
      if (foco) a.querySelector<HTMLElement>('.paso__titulo')?.focus({ preventScroll: true });
      const titulo = a.querySelector('.paso__titulo')?.textContent ?? '';
      anuncio.textContent = n < 4 ? `Paso ${n + 1} de 4: ${titulo}` : titulo;
      const r = form.getBoundingClientRect();
      if (r.top < 0) form.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth', block: 'start' });
    };
    if (reducido()) cambia();
    else {
      de.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 24}px)` }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
      setTimeout(() => { de.getAnimations().forEach((x) => x.cancel()); cambia(); }, 140);
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (enviando || actual === 4) return;
    if (!valida(actual)) return;
    if (actual < 3) { ir(actual + 1); return; }
    // Envío
    enviando = true;
    fallo.hidden = true;
    siguiente.setAttribute('aria-busy', 'true');
    siguiente.textContent = 'Enviando…';
    const datos: DatosCita = {
      zona: val('zona'),
      sintomas: sintomasMarcados(),
      descripcion: val('descripcion') || undefined,
      conducible: val('conducible') as DatosCita['conducible'],
      preferencia: { fecha: val('fecha'), franja: val('franja') },
      cliente: { nombre: val('nombre'), movil: val('movil').replace(/[\s.-]/g, '') },
      vehiculo: { matricula: val('matricula').toUpperCase().replace(/[\s-]/g, ''), marca: val('marca') || undefined, modelo: val('modelo') || undefined },
      privacidadAceptada: true,
    };
    let res;
    try { res = await crearOrden(datos); } catch (err) { res = { ok: false as const, motivo: String(err) }; }
    enviando = false;
    siguiente.removeAttribute('aria-busy');
    if (!res.ok) {
      // Se conservan los datos y se ofrece llamar
      fallo.hidden = false;
      pinta();
      siguiente.textContent = 'Reintentar';
      fallo.querySelector('a')?.focus();
      return;
    }
    try { sessionStorage.removeItem(CLAVE); } catch {}
    const ref = form.querySelector<HTMLElement>('[data-ref]');
    if (ref) ref.textContent = res.demo ? `Modo demo · referencia ${res.referencia}. No se ha enviado nada al taller.` : `Referencia ${res.referencia}.`;
    ir(4);
    // El cordón se cierra y suelta un único golpe de chispas
    const r = cordon.getBoundingClientRect();
    setTimeout(() => golpeDeChispas(r.right, r.top + r.height / 2, 26, -Math.PI / 2, Math.PI * 1.4), 380);
  });
  atras.addEventListener('click', () => { if (actual > 0) ir(actual - 1); });

  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'zona') { muestraSintomas(); error('zona', ''); }
    if (t.name === 'sintomas') revisaUrgente();
    if (t.name === 'fecha') { pintaFranjas(); error('fecha', ''); }
    if (t.name === 'franja') error('franja', '');
    if (t.name === 'conducible') error('conducible', '');
    if (t.name === 'privacidad' && t.checked) error('privacidad', '');
    resumen();
  });
  form.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.getAttribute('aria-invalid') === 'true') {
      if ((t.name === 'nombre' && t.value.trim().length >= 2) || (t.name === 'movil' && movilValido(t.value)) || (t.name === 'matricula' && matriculaValida(t.value))) error(t.name, '');
    }
    resumen();
  });

  // Zonas pulsables en el coche de la cita
  coche?.querySelectorAll<SVGGElement>('.zona').forEach((g) => {
    g.addEventListener('click', () => {
      const radio = form.querySelector<HTMLInputElement>(`input[name="zona"][value="${g.dataset.zona}"]`);
      if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true })); radio.focus(); }
    });
  });

  // "Me pasa esto": abre la cita con la zona elegida
  const elegir = (id: string, saltar: boolean) => {
    const radio = form.querySelector<HTMLInputElement>(`input[name="zona"][value="${id}"]`);
    if (!radio) return;
    radio.checked = true;
    muestraSintomas();
    resumen();
    if (saltar && actual === 0) ir(1, false);
  };
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('[data-elegir-zona]');
    if (!a) return;
    e.preventDefault();
    elegir(a.dataset.elegirZona!, true);
    sec.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => form.querySelector<HTMLElement>('[data-paso]:not([hidden]) .paso__titulo')?.focus({ preventScroll: true }), reducido() ? 0 : 700);
    history.replaceState(null, '', `#cita`);
  });
  const qp = new URLSearchParams(location.search).get('zona');
  if (qp) elegir(qp, true);

  // Recupera datos de un intento anterior en esta sesión
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE) || 'null');
    if (guardado && !qp) {
      for (const [k, v] of Object.entries(guardado)) {
        const el = form.elements.namedItem(k);
        if (el instanceof RadioNodeList) { const r = [...el].find((x) => (x as HTMLInputElement).value === v) as HTMLInputElement | undefined; if (r) r.checked = true; }
        else if (el instanceof HTMLInputElement && el.type !== 'checkbox') el.value = String(v);
        else if (el instanceof HTMLTextAreaElement) el.value = String(v);
      }
      muestraSintomas();
      pintaFranjas();
    }
  } catch {}
  pinta();
  resumen();
}
