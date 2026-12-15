# Talleres Remm · Datos pendientes

Nada de esta lista se ha inventado en la web: o falta, o está marcado para confirmar.

## Falta (lo tiene que dar el taller)
- [ ] **Fotos del propio taller** (fachada, interior, equipo). Ahora "Otros trabajos" y "El taller"
      usan 4 fotos de ambiente que dio el cliente (2026-12-15). Si no son del taller, confirmar que
      se pueden usar (licencia) y cambiarlas por fotos propias cuando las haya: copiarlas a
      `fotos-originales/` con el mismo nombre y ejecutar `npm run fotos`.
- [ ] **Foto grande y de frente del rótulo**, para afinar las letras REMM. ⚠️ La foto de referencia
      `remm-rotulo.png` **no estaba en el ordenador**: las letras se han dibujado a partir de la
      descripción (serifa gruesa, mayúsculas, R con pierna recta, E de brazo corto, M de asta
      izquierda fina) y de Playfair Display 900. Hay que compararlas con el rótulo real.
- [ ] **Lista confirmada de servicios** (las 6 zonas y los 4 "otros trabajos" son provisionales).
- [ ] **Email, WhatsApp y redes.**
- [ ] **Historia y equipo**, y si se puede decir "desde 1985".
- [ ] **CIF y domicilio social** para aviso legal y privacidad (y plazo de conservación de datos).
- [ ] **Opiniones autorizadas** → `src/data/opiniones.ts` (vacío: solo se muestra la nota y el enlace).
- [ ] **Enlace exacto a la ficha de Google** (ahora es una búsqueda en Google Maps).
- [ ] **Festivos** en los que cierra → `festivos` en `src/data/taller.ts`.
- [ ] **Dominio definitivo** → `astro.config.mjs` (`site`) y `src/data/taller.ts` (`sitio`).
- [ ] **Integración con Onnex** (API y endpoint en servidor). Ver `docs/onnex.md`. Ahora en modo demo.

## Confirmar (viene de fuentes públicas)
- [ ] Dirección: Av. de Sant Salvador, 62, 08913 Badalona.
- [ ] Coordenadas: 41.4352372, 2.2178378 (enlace "Cómo llegar" y mapa).
- [ ] Nota de Google: 4,7 sobre 5 con 99 opiniones (consultado en diciembre de 2026).
- [ ] Razón social: Talleres Remm, S.Coop. Catalana Limitada, constituida el 4/11/1985.
- [ ] Acceso para silla de ruedas, aseo, pago con tarjeta y móvil (se muestran en "El taller").

## Textos a validar con el taller
- [ ] "El taller": "te explicamos lo que vemos… No tocamos nada que no hayas aprobado".
- [ ] Preguntas frecuentes: respuestas sobre pre-ITV, revisión antes de comprar y presupuesto previo.
- [ ] Síntomas de cada zona (orientación, no diagnóstico).
- [ ] Privacidad: que Onnex actúa como encargado del tratamiento.

Ya confirmados: nombre, teléfono (933 99 55 04) y horario.
