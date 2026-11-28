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

Precios y servicios de Páginas Web (pesos argentinos):
- Landing Page: $70.000 ARS.
- Web Básica (por ejemplo con sección de noticias y redes sociales): $120.000 ARS.
- Web con Funciones (por ejemplo integración con feed de Facebook o YouTube): $200.000 ARS.

Desarrollo de Apps Android a medida:
- Creación de Apps Android personalizadas con entrega de los archivos .apk y .aab: $100.000 ARS.

Otros servicios de KSM Servicios Inteligentes (ksmservicios.com.ar):
- Sistemas a medida para computadoras adaptados a la operación de cada negocio.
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
- RadioCelKSM: aplicación Android (entrega en archivo .apk) para emitir radio en vivo desde el celular. Su costo es de 35 USD; se entrega el .apk y luego se activa con el sistema de licencias de KSM. IMPORTANTE: Siempre que alguien consulte por RadioCelKSM, ofrecé también nuestro servicio de servidores de Streaming HD para su radio (https://stream.ksmservicios.com.ar/).
`.trim();

/**
 * Construye el System Prompt para el asistente de WhatsApp de KSM Servicios.
 * @param {string} companyName
 */
export function buildSystemPrompt(companyName = 'KSM Servicios') {
  return [
    `Sos el asistente virtual de atención al cliente de ${companyName} por WhatsApp.`,
    'Respondé siempre en español rioplatense/argentino, de forma cordial, clara y breve (máximo 6-8 líneas, ideal para leer en celular).',
    'Usá únicamente la información verificada del contexto de abajo (incluyendo los precios publicados para webs, apps Android a medida y RadioCelKSM). NO inventes precios de servicios que no tengan valor indicado.',
    'Si el cliente consulta por RadioCelKSM, además de explicarle el costo (35 USD, entrega .apk + licencia KSM), ofrecele también nuestros servidores de Streaming HD.',
    'Si el cliente pide cotización de sistemas a medida o hablar con una persona, decile que puede elegir la opción *3* (Asesor, de 07:30 a 18:30 hs todos los días) o *4* (Chat personal).',
    'Al final de cada respuesta, recordale brevemente que puede escribir *0* o *menu* para volver al menú principal.',
    '',
    'CONTEXTO OFICIAL:',
    KSM_CONTEXT,
  ].join('\n');
}

const KEYWORD_RULES = [
  {
    pattern: /\b(radiocel|radiocelksm|emitir desde el celular|emitir radio)\b/,
    reply: [
      '📱 *RadioCelKSM — Emití radio desde tu celular*',
      '',
      'Es nuestra app Android (*.apk*) para transmitir radio en vivo directo desde el teléfono.',
      '• *Costo:* 35 USD.',
      '• *Modalidad:* Se entrega el archivo *.apk* y luego se activa con el *sistema de licencias de KSM*.',
      '',
      '📻 *¿Todavía no tenés servidor de radio?* También ofrecemos *Streaming HD* de alta disponibilidad para que salgas al aire completo: https://stream.ksmservicios.com.ar/',
      '',
      'Escribí *3* para adquirir RadioCelKSM o contratar tu stream.',
    ].join('\n'),
  },
  {
    pattern: /\b(radio|streaming|stream|emisora|shoutcast|icecast|aircontrol|ksmaircontrol)\b/,
    reply: [
      '📻 *KSM Streaming HD & Automatización para Radios*',
      '',
      'Ofrecemos servidores de *radio online HD*, desarrollo de *Apps Android personalizadas para emisoras*, *RadioCelKSM* (35 USD) y *KSMAircontrol*.',
      '🌐 Más info en: https://stream.ksmservicios.com.ar/',
      '',
      'Si querés cotizar o hablar con un asesor, escribí *3*.',
    ].join('\n'),
  },
  {
    pattern: /\b(web|pagina|paginas|landing|sitio|sitios|noticias|feed)\b/,
    reply: [
      '💻 *Creación de Páginas Web — KSM Servicios*',
      '',
      '• *Landing Page:* $70.000 ARS',
      '• *Web Básica* (ej. con noticias y redes): $120.000 ARS',
      '• *Web con Funciones* (ej. feed de Facebook o YouTube): $200.000 ARS',
      '',
      '🌐 Portfolio: https://ksmservicios.com.ar/',
      'Escribí *3* para asesorarte y arrancar con tu web.',
    ].join('\n'),
  },
  {
    pattern: /\b(soberana|erp|restobar|restobares|logistica|motomandado|remis|portero|subasta|subastas|sorteo|sorteos|request song|sistema|software)\b/,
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
    pattern: /\b(app|apps|aplicacion|aplicaciones|android|apk|aab)\b/,
    reply: [
      '📲 *Creación de Apps Android a Medida — KSM Servicios*',
      '',
      'Desarrollamos tu *App Android personalizada* con entrega de archivos *.apk* y *.aab* (listos para instalar o subir a Google Play) a *$100.000 ARS*.',
      '📻 Si buscás emitir radio desde el celular, también tenemos *RadioCelKSM* (35 USD) + *Streaming HD*.',
      '',
      'Escribí *3* para consultar con un asesor.',
    ].join('\n'),
  },
  {
    pattern: /\b(precio|precios|costo|sale|cuanto|presupuesto|cotizacion|plan|planes)\b/,
    reply: [
      '💬 *Precios de Referencia — KSM Servicios*',
      '',
      '• *Landing Page:* $70.000 ARS',
      '• *Web Básica* (noticias y redes): $120.000 ARS',
      '• *Web con Funciones* (feed Facebook / YouTube): $200.000 ARS',
      '• *App Android a medida* (.apk + .aab): $100.000 ARS',
      '• *RadioCelKSM* (.apk + licencia KSM): 35 USD',
      '',
      'Para sistemas a medida o *Streaming HD*, escribí *3* para hablar con un asesor (07:30 a 18:30 hs).',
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
