/**
 * Prepara las fotos de ambiente: tratamiento de color común y exportación a AVIF y WebP.
 *  - Sombras hacia --noche (#06080C), luces frías, rojos muy desaturados (los elevadores
 *    rojos no compiten con el azul) y piel natural (los tonos piel se respetan).
 *  - trabajos-bajos: se recorta la parte derecha para que no salga el bote de marca.
 *  - Nunca se amplía por encima del tamaño original.
 *
 * Uso: deja las fotos originales (PNG, JPG o WebP) en `fotos-originales/` y ejecuta `npm run fotos`.
 * Las originales NO se publican (están fuera de `public/`). El rótulo es solo referencia.
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ORIGEN = 'fotos-originales';
const DESTINO = 'public/img';
const fotos = [
  // Otros trabajos (fondo de apertura). Recorte por la derecha para que no salga el bote de marca.
  { archivo: 'trabajos-bajos.webp', recorte: { derecha: 0.09 } },
  // El taller
  { archivo: 'taller-elevador.webp', recorte: null },
  { archivo: 'taller-rueda.webp', recorte: null },
  { archivo: 'taller-herramientas.webp', recorte: null },
];

function rgb2hsl(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

function tratar(px) {
  for (let i = 0; i < px.length; i += 3) {
    let r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
    let [h, s, l] = rgb2hsl(r, g, b);
    const piel = h >= 12 && h <= 45 && s > 0.15 && s < 0.65 && l > 0.25 && l < 0.85;
    const rojo = (h < 12 || h > 340) || (h >= 12 && h < 25 && s > 0.6);
    if (rojo && !piel) s *= 0.18; // rojos muy desaturados
    else if (!piel) s *= 0.82;
    [r, g, b] = hsl2rgb(h, s, l);
    // Sombras hacia --noche, luces frías
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sombra = Math.max(0, 1 - lum * 2.2);
    r = r * (1 - sombra * 0.35) + (6 / 255) * sombra * 0.35;
    g = g * (1 - sombra * 0.35) + (8 / 255) * sombra * 0.35;
    b = b * (1 - sombra * 0.35) + (12 / 255) * sombra * 0.35;
    const luz = Math.max(0, lum - 0.55) / 0.45;
    if (!piel) { r -= luz * 0.03; b += luz * 0.04; }
    px[i] = Math.max(0, Math.min(255, Math.round(r * 255)));
    px[i + 1] = Math.max(0, Math.min(255, Math.round(g * 255)));
    px[i + 2] = Math.max(0, Math.min(255, Math.round(b * 255)));
  }
}

fs.mkdirSync(DESTINO, { recursive: true });
for (const f of fotos) {
  const ruta = path.join(ORIGEN, f.archivo);
  if (!fs.existsSync(ruta)) { console.warn(`Falta ${ruta}: se mantiene el espacio "Foto pendiente".`); continue; }
  let img = sharp(ruta).removeAlpha();
  const meta = await img.metadata();
  if (f.recorte) img = img.extract({ left: 0, top: 0, width: Math.round(meta.width * (1 - f.recorte.derecha)), height: meta.height });
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  tratar(data);
  const base = sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } });
  const nombre = path.basename(f.archivo, path.extname(f.archivo));
  await base.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(DESTINO, `${nombre}.avif`));
  await base.clone().webp({ quality: 78 }).toFile(path.join(DESTINO, `${nombre}.webp`));
  console.log(`${nombre}: ${info.width}×${info.height} → AVIF y WebP`);
}
