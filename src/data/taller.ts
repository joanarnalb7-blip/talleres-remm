// Datos del negocio. `confirmado: false` = viene de fuentes públicas y hay que validarlo con el taller.
// Ver PENDIENTE.md antes de publicar.

export type Tramo = { abre: string; cierra: string };

export const taller = {
  nombre: 'Talleres Remm', // confirmado
  telefono: '933 99 55 04', // confirmado
  telefonoHref: 'tel:+34933995504',
  // Horario confirmado. 0 = domingo … 6 = sábado
  horario: {
    1: [{ abre: '09:00', cierra: '14:00' }, { abre: '15:00', cierra: '19:30' }],
    2: [{ abre: '09:00', cierra: '14:00' }, { abre: '15:00', cierra: '19:30' }],
    3: [{ abre: '09:00', cierra: '14:00' }, { abre: '15:00', cierra: '19:30' }],
    4: [{ abre: '09:00', cierra: '14:00' }, { abre: '15:00', cierra: '19:30' }],
    5: [{ abre: '09:00', cierra: '14:00' }, { abre: '15:00', cierra: '19:30' }],
    6: [{ abre: '10:00', cierra: '14:00' }],
    0: [],
  } as Record<number, Tramo[]>,
  zonaHoraria: 'Europe/Madrid',
  // [PENDIENTE] Festivos en los que cierra el taller, en formato AAAA-MM-DD. El estado
  // "Abierto/Cerrado ahora" y el calendario de la cita los respetan.
  festivos: [] as string[],

  // --- Fuentes públicas: confirmar antes de publicar ---
  direccion: {
    calle: 'Av. de Sant Salvador, 62',
    cp: '08913',
    ciudad: 'Badalona',
    confirmado: false,
  },
  coordenadas: { lat: 41.4352372, lng: 2.2178378, confirmado: false },
  google: {
    nota: 4.7,
    opiniones: 99,
    consultado: 'diciembre de 2026', // fecha de consulta de la nota
    // [PENDIENTE] Enlace exacto a la ficha de Google. Mientras, búsqueda en Google Maps.
    perfil: 'https://www.google.com/maps/search/?api=1&query=Talleres+Remm+Badalona',
  },
  razonSocial: { texto: 'Talleres Remm, S.Coop. Catalana Limitada', constituida: '1985-11-04', confirmado: false },
  servicios: {
    sillaDeRuedas: true,
    aseo: true,
    pagoTarjeta: true,
    pagoMovil: true,
    confirmado: false,
  },
  // [PENDIENTE] Email, WhatsApp, redes, CIF y domicilio social.
  email: null as string | null,
  whatsapp: null as string | null,
  cif: null as string | null,
  // [PENDIENTE] Dominio definitivo (para canonical, Open Graph y sitemap).
  sitio: 'https://talleresremm.example',
} as const;

export const direccionCompleta = `${taller.direccion.calle}, ${taller.direccion.cp} ${taller.direccion.ciudad}`;
export const comoLlegar = `https://www.google.com/maps/dir/?api=1&destination=${taller.coordenadas.lat},${taller.coordenadas.lng}`;
export const mapaEmbed = `https://www.google.com/maps?q=${taller.coordenadas.lat},${taller.coordenadas.lng}&z=17&output=embed`;
