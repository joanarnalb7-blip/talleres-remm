// Variación de tono entre piezas del mosaico, alrededor de --mosaico (#1F4E8C).
// Como en un trencadís real: casi todas del mismo lote, alguna más oscura o más clara.
function hex(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const c = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, '0');
  return `#${c(0)}${c(8)}${c(4)}`;
}
export function tonoPieza(t: number) {
  const lote = Math.abs(t) > 0.44 ? (t > 0 ? 1 : -1) : 0;
  return hex(214 + t * 6 + lote * 3, 60 + t * 10, 32 + t * 8 + lote * 5);
}
