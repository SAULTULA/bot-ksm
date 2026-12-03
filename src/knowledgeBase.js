/**
 * Base de conocimiento oficial de KSM Servicios extraída de:
 * - E:\ksmservicios (https://ksmservicios.com.ar/ y https://catalogo.ksmservicios.com.ar/)
 * - E:\ksmstreaming (https://stream.ksmservicios.com.ar/)
 * - E:\ksmstore (https://store.ksmservicios.com.ar/)
 */
export const KSM_CONTEXT = `
Empresa: KSM Servicios (Rosario del Tala, Entre Ríos, Argentina — Titular: Saúl Tula).
Email: ksmserviciosoliciones@gmail.com
Webs oficiales:
- https://ksmservicios.com.ar/ (KSM Servicios Inteligentes | Catálogo de muestras: https://catalogo.ksmservicios.com.ar/)
- https://stream.ksmservicios.com.ar/ (KSM Streaming HD | Servidores de Radio Online & Apps Android)
- https://store.ksmservicios.com.ar/ (KSM Store — KSM Labs | Apps Android .apk y Web PWA)

Horario de atención humana (asesor):
- Todos los días (lunes a domingo y feriados) de 07:30 a 18:30 hs (hora de Argentina).

Precios y servicios de Páginas Web (pesos argentinos):
- Landing Page: $70.000 ARS.
- Web Básica (por ejemplo con sección de noticias y redes sociales): $120.000 ARS.
- Web con Funciones (por ejemplo integración con feed de Facebook o YouTube): $200.000 ARS.

Desarrollo de Apps Android a medida:
- Creación de Apps Android personalizadas con entrega de los archivos .apk y .aab (listos para Google Play) en 3 días hábiles, sin costos mensuales de mantenimiento: $100.000 ARS.

Planes y Promociones de KSM Streaming HD (stream.ksmservicios.com.ar — Icecast V2 / SonicPanel, oyentes ilimitados, SSL HTTPS, AutoDJ 24/7, reproductor HTML5):
- PROMO LANZAMIENTO ACTUAL (stream.ksmservicios.com.ar): El que contrate hoy tiene el 1er mes GRATIS, y a partir del Mes 2 abona $10.000 ARS / mes. Incluye reproductor web, soporte técnico para poner a funcionar la radio y el software necesario para emitir desde PC (y si no tienen PC o quieren emitir desde el celular, pueden adquirir RadioCelKSM).
- Plan Mensual PWA: $15.000 ARS / mes (sin permanencia; incluye streaming HD con SonicPanel + App Web PWA instalable en Android, iOS y PC).
- Promo 1 (Web Modular Personalizada + 1 Año Stream, 10 meses pagados + 2 gratis): $200.000 ARS (70% al iniciar / resto al entregar). Módulos opcionales: Contador visitas +$50.000, Publicidad/Banners +$50.000, Feeds Facebook/YouTube +$150.000.
- Promo 2 (Web Básico + PWA + 1 Año Stream): $170.000 ARS (pago único contado).
- Promo 3 (Web Modular Financiada + 1 Año Stream): 12 cuotas fijas de $50.000 ARS / mes (módulos opcionales en 1 pago al iniciar: +$80.000 / +$80.000 / +$180.000).
- RadioCelKSM: aplicación Android (entrega en archivo .apk) para emitir radio en vivo desde el celular (música, jingles y tandas). Su costo es de 25 USD o $30.000 ARS; se entrega el .apk y luego se activa con el sistema de licencias de KSM. IMPORTANTE: Siempre que alguien consulte por RadioCelKSM, ofrecé también nuestros servidores de Streaming HD (desde $15.000 ARS/mes en https://stream.ksmservicios.com.ar/).

Sistemas y Casos de Éxito de KSM Servicios Inteligentes (ksmservicios.com.ar):
- Sistemas a medida para computadoras y soporte técnico informático continuo.
- Plataformas llave en mano: ERP (App Soberana), Sistema de Restobares, KSM Logística (motomandados/remises), Portero QR Intercom, KSMAircontrol (automatización de radios), Request Song, Plataforma de Subastas y Sistema de Sorteos.

Catálogo de KSM Store (store.ksmservicios.com.ar — KSM Labs, versiones Android .apk y Web PWA):
- Radio y Audio: RadioCelKSM, KSM RadioBOSS Remote (Android/Web) + KSM RadioBOSS Receptor (Windows P2P para controlar RadioBOSS sin abrir puertos ni IP fija), KSM SoundBoard (botonera de jingles/efectos), KSM RadioStream (reproductor FM/AM), KSM Handie y KSM Handie Sala (Walkie-Talkie PTT/Full-Duplex), KSM Afinador Pro.
- Productividad, TV y Utilidades: KSM TV Live (TV HLS/M3U), KSM DirectChat (WhatsApp sin agendar), KSM Presupuestos, KSM QR Scanner, KSM StickerLab, KSM StatusPro, KSM Focus (Pomodoro).
- Juegos: KSM Simon Pulse, KSM 2048 Cyber, KSM Neon Brick.
`.trim();

/**
 * Construye el System Prompt para el asistente de WhatsApp de KSM Servicios.
 * @param {string} companyName
 */
export function buildSystemPrompt(companyName = 'KSM Servicios') {
  return [
    `Sos el asistente virtual de atención al cliente de ${companyName} por WhatsApp.`,
    'Respondé siempre en español rioplatense/argentino, de forma cordial, clara y breve (máximo 6-8 líneas, ideal para leer en celular).',
    'Usá únicamente la información verificada del contexto de abajo (incluyendo precios de webs, apps Android, Streaming HD, promos anuales y RadioCelKSM). NO inventes precios de productos que no tengan valor indicado.',
    'Si el cliente consulta por RadioCelKSM, además de explicarle el costo (25 USD o $30.000 ARS, entrega .apk + licencia KSM), ofrecele también nuestros servidores de Streaming HD (destacando la promo actual: 1er mes GRATIS y desde el mes 2 a $10.000 ARS/mes con repro, soporte y software de PC).',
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
      'Es nuestra app Android (*.apk*) para transmitir radio en vivo directo desde el teléfono (música, jingles y tandas).',
      '• *Costo:* 25 USD o $30.000 ARS.',
      '• *Modalidad:* Se entrega el archivo *.apk* y luego se activa con el *sistema de licencias de KSM*.',
      '',
      '📻 *¡Promo Lanzamiento Streaming HD!* Si todavía no tenés servidor, contratando hoy tenés el *1er mes GRATIS* y desde el *Mes 2 pagás $10.000 ARS/mes* (incluye reproductor, soporte para dejar la radio al aire y software para emitir desde PC): https://stream.ksmservicios.com.ar/',
      '',
      'Escribí *3* para adquirir RadioCelKSM o contratar tu stream.',
    ].join('\n'),
  },
  {
    pattern: /\b(radioboss|soundboard|handie|radiostream|afinador|directchat|presupuestos|scanner|stickerlab|statuspro|focus|tv live|store|tienda|catalogo)\b/,
    reply: [
      '🛒 *KSM Store (KSM Labs) — Apps Android & Web PWA*',
      '',
      'Tenemos herramientas para radios (*RadioCelKSM*, *KSM RadioBOSS Remote + Receptor P2P*, *SoundBoard*, *RadioStream*, *Handie*), utilidades (*KSM TV Live*, *DirectChat*, *Presupuestos*, *QR Scanner*, *StickerLab*, *StatusPro*, *Focus*) y juegos.',
      '🌐 Explorá y descargá todo en: https://store.ksmservicios.com.ar/',
      '',
      'Si necesitás ayuda o querés licenciar *RadioCelKSM* (25 USD / $30.000 ARS), escribí *3*.',
    ].join('\n'),
  },
  {
    pattern: /\b(radio|streaming|stream|emisora|shoutcast|icecast|sonicpanel|pwa|aircontrol|ksmaircontrol|promo|mes gratis)\b/,
    reply: [
      '📻 *KSM Streaming HD — Promo y Planes para Radios Online*',
      '',
      '🔥 *PROMO HOY:* *1er mes GRATIS* y a partir del *Mes 2 pagás $10.000 ARS/mes*. Incluye reproductor web, soporte para poner a funcionar tu radio y software necesario para emitir desde PC (si no tenés PC, podés sumar *RadioCelKSM* para emitir desde el celular).',
      '• *Plan Mensual PWA:* $15.000 ARS/mes (SonicPanel HD / Icecast V2, oyentes ilimitados, SSL, AutoDJ 24/7 y App Web PWA).',
      '• *Promos Web + 1 Año Stream:* $170.000 ARS (Web Básica), $200.000 ARS (Web Modular) o 12 cuotas de $50.000 ARS.',
      '• *RadioCelKSM:* App *.apk* para emitir desde el celular (25 USD o $30.000 ARS).',
      '',
      '🌐 Detalles: https://stream.ksmservicios.com.ar/ — Escribí *3* para aprovechar la promo.',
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
      '🌐 Portfolio: https://ksmservicios.com.ar/ (Muestras: https://catalogo.ksmservicios.com.ar/)',
      'Escribí *3* para asesorarte y arrancar con tu web.',
    ].join('\n'),
  },
  {
    pattern: /\b(soberana|erp|restobar|restobares|logistica|motomandado|remis|portero|subasta|subastas|sorteo|sorteos|request song|sistema|software)\b/,
    reply: [
      '🧩 *Plataformas y Sistemas de KSM Servicios*',
      '',
      'Contamos con soluciones llave en mano y a medida: *ERP (App Soberana)*, *Sistema de Restobares*, *KSM Logística*, *Portero QR Intercom*, *KSMAircontrol*, *Request Song*, *Subastas* y *Sistema de Sorteos*.',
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
      'Desarrollamos tu *App Android personalizada* con entrega de archivos *.apk* y *.aab* (listos para Google Play) en 3 días hábiles a *$100.000 ARS* (sin mantenimiento mensual).',
      '📻 Si buscás emitir radio desde el celular, también tenemos *RadioCelKSM* (25 USD o $30.000 ARS) + *Streaming HD* desde $15.000/mes.',
      '',
      'Escribí *3* para consultar con un asesor.',
    ].join('\n'),
  },
  {
    pattern: /\b(precio|precios|costo|sale|cuanto|presupuesto|cotizacion|plan|planes)\b/,
    reply: [
      '💬 *Precios de Referencia — KSM Servicios*',
      '',
      '• *PROMO Streaming HD:* 1er mes GRATIS y desde el Mes 2 a $10.000 ARS/mes (con repro, soporte y software PC)',
      '• *Streaming HD (Plan Mensual PWA):* $15.000 ARS/mes',
      '• *Promos Web + 1 Año Stream:* desde $170.000 ARS (o 12 cuotas de $50.000)',
      '• *RadioCelKSM* (.apk + licencia KSM): 25 USD o $30.000 ARS',
      '• *Landing Page:* $70.000 ARS | *Web Básica:* $120.000 ARS | *Web con Funciones:* $200.000 ARS',
      '• *App Android a medida* (.apk + .aab): $100.000 ARS',
      '',
      'Escribí *3* para hablar con un asesor (07:30 a 18:30 hs).',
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
