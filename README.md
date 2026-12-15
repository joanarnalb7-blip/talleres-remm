# Talleres Remm · web

Astro + TypeScript + CSS propio. GSAP (ScrollTrigger) para el elevador.

```bash
export PATH=~/.local/node/bin:$PATH
npm install
npm run dev       # http://127.0.0.1:4330
npm run build     # astro check + build → dist/
npm run preview   # http://127.0.0.1:4331 (sirve dist/)
npm run fotos     # fotos-originales/*.png → public/img/*.avif y *.webp
```

- Datos del negocio: `src/data/taller.ts`. Textos: `src/data/es.ts` (preparado para `ca.ts`).
- Opiniones aprobadas: `src/data/opiniones.ts`.
- Letras REMM: `src/lib/remm.ts`. Mosaico: `src/lib/mosaico.ts`.
- Citas: `src/lib/onnex.ts` + `docs/onnex.md`. Modo demo con `PUBLIC_ONNEX_DEMO=true` en `.env`.
- Publicar: subir el contenido de `dist/` (incluye `.htaccess` para Hostinger/Apache).
- Pendientes: `PENDIENTE.md`.
