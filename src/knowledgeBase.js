/**
 * Base de conocimiento oficial de KSM Servicios basada en:
 * - https://ksmservicios.com.ar/
 * - https://stream.ksmservicios.com.ar/
 */
export const KSM_CONTEXT = `
Empresa: KSM Servicios (Rosario del Tala, Entre Ríos, Argentina).
Webs oficiales:
- https://ksmservicios.com.ar/ (KSM Servicios Inteligentes | Soluciones Tecnológicas)
- https://stream.ksmservicios.com.ar/ (KSM Streaming HD | Servidores de Radio Online & Apps Android en Argentina)

Horario de atención humana (asesor):
- Todos los días (lunes a domingo y feriados) de 07:30 a 18:30 hs (hora de Argentina).

Servicios de KSM Servicios Inteligentes (ksmservicios.com.ar):
- Landing Pages y Sitios Web orientados a convertir visitas en consultas.
- Sistemas a medida para computadoras adaptados a la operación de cada negocio.
- Aplicaciones móviles (nativas o híbridas).
- Soporte técnico informático continuo.
- Productos / plataformas llave en mano:
  1. ERP (App Soberana): control y administración integral de negocios.
  2. Sistema de Restobares: control de mesas, toma de pedidos y facturación.
  3. KSM Logística: plataforma para motomandados o remises.
  4. Portero QR Intercom: control de acceso con códigos QR e intercomunicador.
  5. KSMAircontrol: gestión y automatización avanzada para emisoras de radio y streaming.
  6. Request Song: plataforma interactiva para pedir canciones y conectar con DJs.
  7. Plataforma de Subastas: pujas y remates virtuales en tiempo real.
  8. Sistema de Sorteos: gestión y control de planillas de sorteos.

Servicios de KSM Streaming HD (stream.ksmservicios.com.ar):
- Servidores de streaming de radio online en calidad HD.
- Desarrollo de aplicaciones Android personalizadas para emisoras de radio en Argentina.
- RadioCelKSM: aplicación Android (entrega en archivo .apk) para emitir radio en vivo desde el celular. Su costo es de 35 USD; se entrega el .apk y luego se activa con el sistema de licencias de KSM.
`.trim();

/**
 * Construye el System Prompt para el asistente de WhatsApp de KSM Servicios.
 * @param {string} companyName
 */
export function buildSystemPrompt(companyName = 'KSM Servicios') {
  return [
    `Sos el asistente virtual de atención al cliente de ${companyName} por WhatsApp.`,
    'Respondé siempre en español rioplatense/argentino, de forma cordial, clara y breve (máximo 6-8 líneas, ideal para leer en celular).',
    'Usá únicamente la información verificada del contexto de abajo. NO inventes precios, promociones ni características que no estén en el contexto.',
    'Si el cliente pide precios exactos, cotización o hablar con una persona, decile que puede elegir la opción *3* (Asesor, de 07:30 a 18:30 hs todos los días) o *4* (Chat personal).',
    'Al final de cada respuesta, recordale brevemente que puede escribir *0* o *menu* para volver al menú principal.',
    '',
    'CONTEXTO OFICIAL:',
    KSM_CONTEXT,
  ].join('\n');
}

const KEYWORD_RULES = [
  {
    pattern: /\b(radiocel|radiocelksm|emitir desde el celular|emitir radio|apk)\b/,
    reply: [
      '📱 *RadioCelKSM — Emití radio desde tu celular*',
      '',
      'Es nuestra app Android (*.apk*) para transmitir radio en vivo directo desde el teléfono.',
      '• *Costo:* 35 USD.',
      '• *Modalidad:* Se entrega el archivo *.apk* y luego se activa mediante el *sistema de licencias de KSM*.',
      '',
      'Si querés adquirirla o pedir más detalles, escribí *3* para hablar con un asesor.',
    ].join('\n'),
  },
  {
    pattern: /\b(radio|streaming|stream|emisora|shoutcast|icecast|aircontrol|ksmaircontrol)\b/,
    reply: [
      '📻 *KSM Streaming HD & Automatización para Radios*',
      '',
      'Ofrecemos servidores de *radio online HD*, desarrollo de *Apps Android personalizadas para emisoras* y *KSMAircontrol* para gestión y automatización.',
      '🌐 Más info en: https://stream.ksmservicios.com.ar/',
      '',
      'Si querés cotizar o hablar con un asesor, escribí *3*.',
    ].join('\n'),
  },
  {
    pattern: /\b(soberana|erp|restobar|restobares|logistica|motomandado|remis|portero|subasta|subastas|sorteo|sorteos|request song)\b/,
    reply: [
      '🧩 *Plataformas y Sistemas de KSM Servicios*',
      '',
      'Contamos con soluciones llave en mano y a medida: *ERP (App Soberana)*, *Sistema de Restobares*, *KSM Logística*, *Portero QR Intercom*, *Request Song*, *Plataforma de Subastas* y *Sistema de Sorteos*.',
      '🌐 Conocé más en: https://ksmservicios.com.ar/',
      '',
      'Si querés asesoramiento o demo, escribí *3*.',
    ].join('\n'),
  },
  {
    pattern: /\b(web|pagina|landing|sistema|software|app|aplicacion|android)\b/,
    reply: [
      '💻 *Desarrollo Web, Sistemas y Apps — KSM Servicios*',
      '',
      'Desarrollamos *sitios web y landing pages*, *sistemas a medida para PC* y *apps móviles / Android*.',
      '🌐 Portfolio y servicios: https://ksmservicios.com.ar/',
      '',
      'Escribí *3* para pedir una cotización con un asesor.',
    ].join('\n'),
  },
  {
    pattern: /\b(precio|precios|costo|sale|cuanto|presupuesto|cotizacion|plan|planes)\b/,
    reply: [
      '💬 *Cotizaciones y Planes — KSM Servicios*',
      '',
      'Los valores dependen del servicio que necesites (*Streaming HD / App Android*, *Sitio Web* o *Sistema a medida*).',
      'Escribí *3* para hablar con un asesor (todos los días de 07:30 a 18:30 hs) y te pasamos el presupuesto exacto.',
    ].join('\n'),
  },
  {
    pattern: /\b(horario|horarios|atienden|abierto|atencion)\b/,
    reply: [
      '🕒 *Horario de Atención Humana — KSM Servicios*',
      '',
      'Atendemos *todos los días (lunes a domingo y feriados) de 07:30 a 18:30 hs (Argentina)*.',
      'Escribí *3* si querés comunicarte con un asesor.',
    ].join('\n'),
  },
];

/**
 * Busca una respuesta contextual rápida por palabras clave cuando no hay IA configurada.
 * @param {string} normalizedText
 * @returns {string | null}
 */
export function matchKeywordFallback(normalizedText) {
  if (!normalizedText) {
    return null;
  }

  for (const rule of KEYWORD_RULES) {
    if (rule.pattern.test(normalizedText)) {
      return rule.reply;
    }
  }

  return null;
}

