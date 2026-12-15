// Genera public/og.jpg (1200×630) con REMM sobre el mosaico. Ejecutar tras cambiar las letras.
import sharp from 'sharp';
import fs from 'node:fs';
const src = fs.readFileSync('src/lib/remm.ts', 'utf8');
const get = (n) => src.match(new RegExp(`const ${n} =\\s*([\\s\\S]*?);\\n`))[1].split('+').map((s) => s.trim().slice(1, -1)).join('');
const L = [['R', 0], ['E', 880], ['M', 1640], ['M', 2690]];
const letras = L.map(([n, x]) => `<path transform="translate(${x} 0)" d="${get(n)}" fill-rule="evenodd"/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="v" cx="0.5" cy="0.45" r="0.7"><stop offset="0.35" stop-color="#06080C" stop-opacity="0"/><stop offset="1" stop-color="#06080C"/></radialGradient></defs>
<rect width="1200" height="630" fill="#06080C"/>
<image href="data:image/svg+xml;base64,${Buffer.from(await (await fetch('http://127.0.0.1:4330/mosaico/donde.svg')).text()).toString('base64')}" width="1200" height="750" y="-60" preserveAspectRatio="xMidYMid slice"/>
<rect width="1200" height="630" fill="url(#v)"/>
<g transform="translate(110 200) scale(0.272)"><g fill="none" stroke="#C9DCEB" stroke-width="22" stroke-linejoin="round">${letras}</g><g fill="#EEF3F9">${letras}</g></g>
<text x="110" y="520" font-family="Georgia, serif" font-weight="900" font-size="44" fill="#EEF3F9">TALLER MECÁNICO EN BADALONA</text>
</svg>`;
await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile('public/og.jpg');
console.log('public/og.jpg');
