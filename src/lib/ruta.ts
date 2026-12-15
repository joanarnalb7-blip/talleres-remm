/**
 * Prefija una ruta interna con la base del sitio (p. ej. `/talleres-remm` en GitHub Pages).
 * En local la base es `/` y la ruta queda igual.
 */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const ruta = (p: string) => `${base}${p}`;
