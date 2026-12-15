/**
 * Letras REMM: Fraunces "soft" (900, suavidad 100), serifa redondeada en la línea del rótulo.
 * Se generan con `npm run letras` (scripts/letras.mjs → remm-letras.json).
 * Unidades: altura de mayúscula 700, línea base en y = 700.
 */
import datos from './remm-letras.json';

export const letras: { id: string; d: string; x: number; w: number }[] = datos.letras;
export const caja = datos.caja;
export const viewBox = `${caja.x} ${caja.y} ${caja.w} ${caja.h}`;
