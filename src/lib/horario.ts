import { taller, type Tramo } from '../data/taller';

/** Fecha y hora actuales en Europe/Madrid, como piezas sueltas. */
export function ahoraEnMadrid(d = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: taller.zonaHoraria,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23',
  });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  const dias: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    fecha: `${p.year}-${p.month}-${p.day}`,
    dia: dias[p.weekday as string],
    minutos: Number(p.hour) * 60 + Number(p.minute),
  };
}

const aMin = (h: string) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };

export function tramosDe(fecha: string, dia: number): Tramo[] {
  if ((taller.festivos as readonly string[]).includes(fecha)) return [];
  return taller.horario[dia] ?? [];
}

export type Estado = { abierto: boolean; texto: string };

/** "Abierto ahora" / "Cerrado ahora" con la próxima apertura o cierre. */
export function estadoAhora(d = new Date()): Estado {
  const { fecha, dia, minutos } = ahoraEnMadrid(d);
  const hoy = tramosDe(fecha, dia);
  const actual = hoy.find((t) => minutos >= aMin(t.abre) && minutos < aMin(t.cierra));
  if (actual) return { abierto: true, texto: `Abierto ahora · hasta las ${actual.cierra}` };
  const luego = hoy.find((t) => aMin(t.abre) > minutos);
  if (luego) return { abierto: false, texto: `Cerrado ahora · abrimos a las ${luego.abre}` };
  // Busca el siguiente día con horario
  const nombres = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
  for (let i = 1; i <= 14; i++) {
    const otro = new Date(d.getTime() + i * 86400000);
    const m = ahoraEnMadrid(otro);
    const t = tramosDe(m.fecha, m.dia);
    if (t.length) {
      const cuando = i === 1 ? 'mañana' : nombres[m.dia];
      return { abierto: false, texto: `Cerrado ahora · abrimos ${cuando} a las ${t[0].abre}` };
    }
  }
  return { abierto: false, texto: 'Cerrado ahora' };
}

export type DiaCita = { fecha: string; dia: number; etiqueta: string; franjas: { id: string; texto: string }[] };

/** Próximos días con horario, para que el cliente elija una preferencia (el taller la confirma). */
export function diasDisponibles(n = 12, d = new Date()): DiaCita[] {
  const out: DiaCita[] = [];
  const fmt = new Intl.DateTimeFormat('es-ES', { timeZone: taller.zonaHoraria, weekday: 'short', day: 'numeric', month: 'short' });
  for (let i = 1; out.length < n && i < 40; i++) {
    const dt = new Date(d.getTime() + i * 86400000);
    const m = ahoraEnMadrid(dt);
    const t = tramosDe(m.fecha, m.dia);
    if (!t.length) continue;
    out.push({
      fecha: m.fecha,
      dia: m.dia,
      etiqueta: fmt.format(dt).replace('.', ''),
      franjas: t.map((tr, k) => ({ id: k === 0 ? 'manana' : 'tarde', texto: `${k === 0 ? 'Mañana' : 'Tarde'} · ${tr.abre}–${tr.cierra}` })),
    });
  }
  return out;
}
