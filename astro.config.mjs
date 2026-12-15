import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// [PENDIENTE] Dominio definitivo: cámbialo aquí y en src/data/taller.ts (sitio).
// En la demo de GitHub Pages, el workflow pasa SITE y BASE_PATH (ver .github/workflows/pages.yml).
export default defineConfig({
  site: process.env.SITE ?? 'https://talleresremm.example',
  base: process.env.BASE_PATH ?? '/',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});
