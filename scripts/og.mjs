// Genera public/og.jpg (1200×630) con REMM sobre el plano técnico.
// Ejecutar con el servidor de desarrollo en marcha (npm run dev) tras cambiar las letras.
import sharp from 'sharp';
import fs from 'node:fs';
const { letras, caja } = JSON.parse(fs.readFileSync('src/lib/remm-letras.json', 'utf8'));
const paths = letras.map((l) => `<path transform="translate(${l.x} 0)" d="${l.d}"/>`).join('');
const fondo = await (await fetch('http://127.0.0.1:4330/fondo/final.svg')).text();
const k = 980 / caja.w;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="v" cx="0.5" cy="0.45" r="0.7"><stop offset="0.35" stop-color="#06080C" stop-opacity="0"/><stop offset="1" stop-color="#06080C"/></radialGradient></defs>
<rect width="1200" height="630" fill="#06080C"/>
<image href="data:image/svg+xml;base64,${Buffer.from(fondo).toString('base64')}" width="1200" height="1500" y="-300" preserveAspectRatio="xMidYMid slice"/>
<rect width="1200" height="630" fill="url(#v)"/>
<g transform="translate(${110 - caja.x * k} 170) scale(${k})"><g fill="none" stroke="#22344A" stroke-width="18" stroke-linejoin="round">${paths}</g><g fill="#EEF3F9">${paths}</g></g>
<text x="110" y="520" font-family="Didot, Bodoni 72, Georgia, serif" font-weight="700" font-size="44" fill="#EEF3F9">TALLER MECÁNICO EN BADALONA</text>
</svg>`;
await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile('public/og.jpg');
console.log('public/og.jpg');
