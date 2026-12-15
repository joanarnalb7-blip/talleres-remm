import type { APIRoute, GetStaticPaths } from 'astro';
import { planoSvg } from '../../lib/plano';

// Fondo de plano técnico como archivo SVG cacheable (no infla el HTML).
const tam: Record<string, { w: number; h: number }> = {
  final: { w: 1600, h: 2000 },
};

export const getStaticPaths: GetStaticPaths = () => Object.keys(tam).map((nombre) => ({ params: { nombre } }));

export const GET: APIRoute = ({ params }) => {
  const { w, h } = tam[params.nombre as string];
  return new Response(planoSvg(w, h), { headers: { 'Content-Type': 'image/svg+xml' } });
};
