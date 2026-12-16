/**
 * Genera las letras REMM (src/lib/remm-letras.json) a partir de Bodoni Moda, la misma
 * letra de los títulos (peso 800, tamaño óptico 18). Unidades: mayúscula 700, base en y = 700.
 * Uso: npm run letras
 */
import * as fontkit from 'fontkit';
import fs from 'node:fs';

const fuente = fontkit.openSync('node_modules/@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2');
const v = fuente.getVariation({ wght: 800, opsz: 18 });
const k = 700 / fuente.capHeight;
const HUECO = 110;
const r1 = (s) => s.replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10));

let x = 0;
const letras = [];
for (const [id, ch] of [['R', 'R'], ['E', 'E'], ['M1', 'M'], ['M2', 'M']]) {
  const g = v.glyphsForString(ch)[0];
  const { minX, maxX } = g.bbox;
  const d = r1(g.path.transform(k, 0, 0, -k, -minX * k, 700).toSVG());
  const w = Math.round((maxX - minX) * k);
  letras.push({ id, d, x, w });
  x += w + HUECO;
}
const ancho = x - HUECO;
const caja = { x: -60, y: -60, w: ancho + 120, h: 820 };
fs.writeFileSync('src/lib/remm-letras.json', JSON.stringify({ letras, caja }));
console.log('src/lib/remm-letras.json', letras.map((l) => `${l.id}:${l.w}`).join(' '), 'ancho', ancho);
