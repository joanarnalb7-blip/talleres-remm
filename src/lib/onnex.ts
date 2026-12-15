/**
 * Envío de citas a Onnex.
 *
 * No hay API de Onnex definida todavía: NO se inventan endpoints. Mientras tanto la web
 * funciona en modo demo (PUBLIC_ONNEX_DEMO=true): simula el envío y muestra "Modo demo".
 * Sin modo demo y sin integración, `crearOrden` falla de forma controlada y la web
 * conserva los datos y ofrece llamar.
 *
 * Cuando exista la API, la llamada debe ir a un endpoint PROPIO en servidor (por ejemplo
 * una función serverless) que guarde las claves privadas de Onnex. Nunca en el navegador.
 *
 * JSON que se envía (ver docs/onnex.md):
 * {
 *   "origen": "web",
 *   "zona": "frenos",                       // id de zona o trabajo
 *   "sintomas": ["Chirrían al frenar"],
 *   "descripcion": "texto libre opcional",
 *   "conducible": "si" | "no" | "no-se",
 *   "preferencia": { "fecha": "2026-12-18", "franja": "manana" | "tarde" },
 *   "cliente": { "nombre": "…", "movil": "6XXXXXXXX" },
 *   "vehiculo": { "matricula": "1234BCD", "marca": "…", "modelo": "…" },
 *   "privacidadAceptada": true,
 *   "creada": "2026-12-15T10:00:00.000Z"
 * }
 */

export type DatosCita = {
  zona: string;
  sintomas: string[];
  descripcion?: string;
  conducible: 'si' | 'no' | 'no-se';
  preferencia: { fecha: string; franja: string };
  cliente: { nombre: string; movil: string };
  vehiculo: { matricula: string; marca?: string; modelo?: string };
  privacidadAceptada: boolean;
};

export type Resultado = { ok: true; demo: boolean; referencia: string } | { ok: false; motivo: string };

export const MODO_DEMO = import.meta.env.PUBLIC_ONNEX_DEMO === 'true';

export async function crearOrden(datos: DatosCita): Promise<Resultado> {
  const cuerpo = { origen: 'web', ...datos, creada: new Date().toISOString() };
  if (MODO_DEMO) {
    await new Promise((r) => setTimeout(r, 900));
    // Para probar el fallo en demo: añade ?onnex=fallo a la URL.
    if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('onnex') === 'fallo') {
      return { ok: false, motivo: 'Fallo simulado (modo demo)' };
    }
    console.info('[Onnex demo] Orden que se enviaría:', cuerpo);
    return { ok: true, demo: true, referencia: 'DEMO-' + Date.now().toString(36).toUpperCase() };
  }
  // [PENDIENTE] Integración real con Onnex a través de un endpoint propio en servidor.
  return { ok: false, motivo: 'Integración con Onnex pendiente' };
}
