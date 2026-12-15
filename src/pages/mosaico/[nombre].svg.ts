import type { APIRoute, GetStaticPaths } from 'astro';
import { mosaico } from '../../lib/mosaico';
import { tonoPieza } from '../../lib/color';

// Mosaicos estáticos (Dónde estamos y pie): archivos SVG cacheables, no inflan el HTML.
const tam: Record<string, { w: number; h: number; seed: number }> = {
  donde: { w: 1600, h: 1000, seed: 62 },
  pie: { w: 1600, h: 260, seed: 8913 },
};

export const getStaticPaths: GetStaticPaths = () => Object.keys(tam).map((nombre) => ({ params: { nombre } }));

export const GET: APIRoute = ({ params }) => {
  const { w, h, seed } = tam[params.nombre as string];
  const { piezas } = mosaico({ w, h, seed, min: 30, max: 150 });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><rect width="${w}" height="${h}" fill="#7F93A8"/>${piezas.map((p) => `<path d="${p.d}" fill="${tonoPieza(p.tono)}"/>`).join('')}</svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
