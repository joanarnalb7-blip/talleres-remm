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
- Tipografía: Bodoni Moda (títulos, tamaño óptico fijo en 18 para que los trazos finos aguanten sobre fondo oscuro) y Nunito (texto).
- Letras REMM: Fraunces "soft" (serifa redondeada), generadas con `npm run letras` → `src/lib/remm-letras.json`.
- Fondo de plano técnico (cuadrícula, engranajes, disco de freno): `src/lib/plano.ts`. Imagen para redes: `node scripts/og.mjs` con `npm run dev` en marcha.
- Citas: `src/lib/onnex.ts` + `docs/onnex.md`. Modo demo con `PUBLIC_ONNEX_DEMO=true` en `.env`.
- Publicar: subir el contenido de `dist/` (incluye `.htaccess` para Hostinger/Apache).
- Pendientes: `PENDIENTE.md`.
