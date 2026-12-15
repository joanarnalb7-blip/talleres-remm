// Textos en castellano. Para añadir catalán, crea `ca.ts` con la misma forma.
// [PENDIENTE] La lista de servicios es provisional hasta que el taller la confirme.

export type Zona = {
  id: string;
  grupo: string; // id del grupo SVG del coche
  nombre: string;
  frase: string;
  sintomas: [string, string];
  opciones: string[]; // síntomas para el formulario de cita
  urgentes?: string[]; // opciones que disparan el aviso de seguridad
};

export const zonas: Zona[] = [
  {
    id: 'motor', grupo: 'motor', nombre: 'Motor',
    frase: 'Escuchamos, conectamos la diagnosis y te explicamos qué vemos antes de tocar nada.',
    sintomas: ['Se enciende un testigo en el cuadro', 'Tirones o pérdida de fuerza'],
    opciones: ['Testigo de motor encendido', 'Testigo rojo en el cuadro', 'Tirones o pérdida de fuerza', 'Ruido raro', 'Humo por el capó', 'Se calienta (temperatura alta)', 'Le cuesta arrancar'],
    urgentes: ['Testigo rojo en el cuadro', 'Humo por el capó', 'Se calienta (temperatura alta)'],
  },
  {
    id: 'frenos', grupo: 'frenos', nombre: 'Frenos',
    frase: 'Pastillas, discos y líquido. Lo que hace que el coche pare cuando tú quieres.',
    sintomas: ['Chirrían o vibran al frenar', 'El pedal va blando o más hondo'],
    opciones: ['Chirrían al frenar', 'Vibra el volante al frenar', 'El pedal va blando o se hunde', 'Frena peor que antes', 'Testigo de frenos encendido'],
    urgentes: ['El pedal va blando o se hunde', 'Frena peor que antes', 'Testigo de frenos encendido'],
  },
  {
    id: 'suspension', grupo: 'suspension', nombre: 'Suspensión',
    frase: 'Amortiguadores, muelles y dirección: lo que mantiene las ruedas pegadas al suelo.',
    sintomas: ['Golpes secos en los baches', 'El coche se va hacia un lado'],
    opciones: ['Golpes en los baches', 'Se va hacia un lado', 'Rebota mucho', 'Ruido al girar el volante', 'Desgaste raro de neumáticos'],
  },
  {
    id: 'escape', grupo: 'escape', nombre: 'Escape',
    frase: 'Del motor a la cola: ruidos, fugas y lo que la ITV mira en los gases.',
    sintomas: ['Suena más fuerte de lo normal', 'Olor a gases dentro del coche'],
    opciones: ['Suena más fuerte', 'Olor a gases en el habitáculo', 'Humo por el escape', 'Algo cuelga por debajo', 'Testigo de motor encendido'],
    urgentes: ['Olor a gases en el habitáculo'],
  },
  {
    id: 'clima', grupo: 'clima', nombre: 'Aire acondicionado',
    frase: 'Revisamos el circuito para que vuelva a enfriar en verano y desempañar en invierno.',
    sintomas: ['No enfría o enfría poco', 'Huele mal al encenderlo'],
    opciones: ['No enfría o enfría poco', 'Mal olor', 'Ruido al encenderlo', 'No desempaña bien'],
  },
  {
    id: 'neumaticos', grupo: 'ruedas', nombre: 'Neumáticos',
    frase: 'Desgaste, presiones, pinchazos y equilibrado. Es lo único que toca el suelo.',
    sintomas: ['Desgaste desigual o dibujo justo', 'Vibra a cierta velocidad'],
    opciones: ['Dibujo gastado', 'Desgaste desigual', 'Vibra a cierta velocidad', 'Pierde aire', 'Pinchazo'],
  },
];

export const trabajos = [
  { id: 'mantenimiento', nombre: 'Mantenimiento', frase: 'Aceite, filtros y revisiones según el plan de tu coche.', opciones: ['Toca revisión', 'Cambio de aceite y filtros', 'No sé qué le toca'] },
  { id: 'diagnosis', nombre: 'Diagnosis', frase: 'Leemos las averías del coche y te contamos qué significan.', opciones: ['Testigo encendido', 'Ruido o comportamiento raro', 'Otra cosa'] },
  { id: 'pre-itv', nombre: 'Pre-ITV', frase: 'Repasamos lo que se mira en la ITV antes de que vayas.', opciones: ['Tengo la ITV pronto', 'No la pasó a la primera'] },
  { id: 'precompra', nombre: 'Revisión antes de comprar', frase: '¿Vas a comprar un coche de segunda mano? Lo miramos antes de que firmes.', opciones: ['Coche de particular', 'Coche de compraventa'] },
] as const;

export const urgenciaGeneral = ['Humo', 'Testigo rojo en el cuadro'];

export const t = {
  meta: {
    titulo: 'Talleres Remm · Taller mecánico en Badalona',
    descripcion: 'Taller mecánico en Badalona. Mecánica, frenos, suspensión, pre-ITV y diagnosis. Abierto también los sábados por la mañana. Pide cita o llama al 933 99 55 04.',
  },
  nav: { servicios: 'Servicios', taller: 'El taller', opiniones: 'Opiniones', contacto: 'Contacto', cita: 'Pedir cita', llamar: 'Llamar', menu: 'Menú' },
  hero: {
    h1: 'Talleres Remm, taller mecánico en Badalona',
    titulo: 'Tu coche, en buenas manos',
    apoyo: 'Taller mecánico en Badalona. Abierto también los sábados por la mañana.',
  },
  elevador: {
    titulo: 'Lo que miramos',
    intro: 'Súbelo al elevador. Elige la zona que te preocupa y te contamos qué solemos revisar.',
    enlace: 'Me pasa esto',
    indice: 'Zonas del coche',
  },
  trabajos: { titulo: 'Otros trabajos', intro: 'Lo de siempre, bien hecho y explicado.' },
  cita: {
    titulo: '¿Qué le pasa a tu coche?',
    intro: 'Cuéntanoslo en cuatro pasos. Te llamamos para confirmar el día.',
    pasos: ['Zona', 'Síntomas', 'Día', 'Datos'],
    aviso: 'Es una orientación, no un diagnóstico. Lo confirmamos al ver el coche.',
    urgente: 'No sigas conduciendo. Llámanos y te decimos qué hacer.',
    ok: 'Cita pedida. Te llamaremos para confirmarla.',
    fallo: 'No hemos podido enviar la cita. Tus datos siguen aquí: vuelve a intentarlo o llámanos.',
  },
  taller: { titulo: 'El taller' },
  opiniones: { titulo: 'Lo que dicen' },
  faq: { titulo: 'Preguntas frecuentes' },
  donde: { titulo: 'Dónde estamos' },
};

export const faqs = [
  { p: '¿Abrís los sábados?', r: 'Sí. Los sábados abrimos de 10:00 a 14:00. Entre semana, de 9:00 a 14:00 y de 15:00 a 19:30.' },
  { p: '¿Hacéis pre-ITV?', r: 'Sí. Repasamos los puntos que se revisan en la ITV para que llegues sin sorpresas. Si algo no está bien, te lo decimos antes de ir.' },
  { p: '¿Podéis revisar un coche antes de comprarlo?', r: 'Sí. Tráelo antes de firmar y lo miramos con calma. Te contamos lo que vemos para que decidas con datos.' },
  { p: '¿Me dais presupuesto antes de reparar?', r: 'Antes de reparar te explicamos qué hay que hacer. No tocamos nada que no hayas aprobado.' },
  { p: '¿Pierdo la garantía del fabricante si no voy al concesionario?', r: 'La normativa europea permite hacer el mantenimiento en un taller independiente sin perder la garantía, siempre que se siga el plan del fabricante y se usen recambios de calidad equivalente. Guarda las facturas.' },
];
