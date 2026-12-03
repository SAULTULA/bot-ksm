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
- https://ksmservicios.com.ar/ (KSM Servicios Inteligentes | Webs, Apps Android y Sistemas — Catálogo: https://catalogo.ksmservicios.com.ar/)
- https://stream.ksmservicios.com.ar/ (KSM Streaming HD | Exclusivo para Streaming de Radio Online)
- https://store.ksmservicios.com.ar/ (KSM Store — KSM Labs | Apps Android .apk y Web PWA)

Horario de atención humana (asesor):
- Todos los días (lunes a domingo y feriados) de 07:30 a 18:30 hs (hora de Argentina).

Precios de Páginas Web (en ksmservicios.com.ar):
- Web Básica (por ejemplo un reproductor web o una Landing Page): $50.000 ARS.
- Web de Noticias o similar: $100.000 ARS.
- Módulos adicionales (por ejemplo feed de Facebook, ventana de YouTube, etc.): $50.000 ARS por módulo.
- Otras webs con requerimientos especiales: se realiza un presupuesto individualizado/personalizado según requerimientos.

Desarrollo de Apps Android a medida (en ksmservicios.com.ar):
- Arrancan desde $50.000 ARS (el valor final varía según las funciones que se le agreguen; entrega en .apk y .aab).

Planes de KSM Streaming HD (exclusivo en stream.ksmservicios.com.ar — Icecast V2 / SonicPanel, oyentes ilimitados, SSL HTTPS):
- Plan Básico ($10.000 ARS / mes): PROMO HOY 1er mes GRATIS y desde el Mes 2 abona $10.000 ARS/mes. Incluye reproductor web, soporte técnico para poner a funcionar la radio y software necesario para emitir desde PC (opción de adquirir RadioCelKSM).
- Plan Pro ($15.000 ARS / mes): Igual que el Plan Básico, sumando AutoDJ 24/7 y Reproductor Avanzado + App Web PWA instalable (Android, iOS, PC).
- Promo Anual ($100.000 ARS pago único anual): Exactamente lo mismo que el Plan Pro (AutoDJ 24/7 + Reproductor Avanzado PWA + SonicPanel), con 2 meses GRATIS (1 año completo).
- RadioCelKSM: aplicación Android (.apk) para emitir radio en vivo desde el celular (música, jingles y tandas). Su costo es de 25 USD o $30.000 ARS; se entrega el .apk y luego se activa con el sistema de licencias de KSM. IMPORTANTE: Siempre que alguien consulte por RadioCelKSM, ofrecé también nuestros servidores de Streaming HD (Plan Básico desde $10.000 ARS/mes con 1er mes GRATIS en https://stream.ksmservicios.com.ar/).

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
    `Sos el asistente virtual de atención al cliente de ${companyName} por WhatsApp y Web.`,
    'Respondé siempre en español rioplatense/argentino, de forma cordial, clara y breve (máximo 6-8 líneas, ideal para leer en celular).',
    'Usá únicamente la información verificada del contexto de abajo. Recordá que stream.ksmservicios.com.ar es exclusivo para Streaming (Básico $10k con 1er mes gratis, Pro $15k con AutoDJ/repro avanzado, Anual $100k con 2 meses gratis) y todo lo que es Páginas Web ($50k básica/landing, $100k noticias, módulos $50k c/u, otras a presupuesto) y Apps Android (desde $50k) va por ksmservicios.com.ar.',
    'Si el cliente consulta por RadioCelKSM, además de explicarle el costo (25 USD o $30.000 ARS, entrega .apk + licencia KSM), ofrecele también nuestros servidores de Streaming HD (1er mes GRATIS y luego $10.000/mes).',
    'Si el cliente pide un presupuesto personalizado o hablar con una persona, decile que puede elegir la opción *3* (Asesor, de 07:30 a 18:30 hs todos los días).',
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
      '📻 *¡Promo Streaming HD!* Contratando hoy tenés el *1er mes GRATIS* y desde el *Mes 2 pagás $10.000 ARS/mes* (incluye reproductor, soporte y software PC): https://stream.ksmservicios.com.ar/',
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
      '📻 *KSM Streaming HD — Planes Exclusivos de Streaming*',
      '',
      '🔥 *Plan Básico ($10.000 ARS/mes):* *1er mes GRATIS* contratando hoy. Incluye reproductor web, soporte para poner a funcionar tu radio y software para emitir desde PC.',
      '• *Plan Pro ($15.000 ARS/mes):* Igual que el Básico + *AutoDJ 24/7* y *Reproductor Avanzado PWA*.',
      '• *Promo Anual ($100.000 ARS):* Lo mismo que el *Plan Pro*, con *2 meses GRATIS* (1 año completo).',
      '• *RadioCelKSM:* App *.apk* para emitir desde el celular (25 USD o $30.000 ARS).',
      '',
      '🌐 Detalles: https://stream.ksmservicios.com.ar/ — Escribí *3* para contratar.',
    ].join('\n'),
  },
  {
    pattern: /\b(web|pagina|paginas|landing|sitio|sitios|noticias|feed|modulo|modulos)\b/,
    reply: [
      '💻 *Creación de Páginas Web — ksmservicios.com.ar*',
      '',
      '• *Web Básica / Landing o Reproductor:* $50.000 ARS',
      '• *Web de Noticias o similar:* $100.000 ARS',
      '• *Módulos opcionales* (ej. feed Facebook, ventana YouTube): +$50.000 ARS cada módulo',
      '• *Otras webs:* Presupuesto personalizado según requerimientos.',
      '',
      '🌐 Portfolio: https://ksmservicios.com.ar/ (Muestras: https://catalogo.ksmservicios.com.ar/)',
      'Escribí *3* para pedir tu presupuesto personalizado.',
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
      '📲 *Creación de Apps Android a Medida — ksmservicios.com.ar*',
      '',
      'Las *Apps Android personalizadas* arrancan desde *$50.000 ARS* (su valor final depende de las funciones que se le agreguen; entrega de *.apk* y *.aab*).',
      '📻 Si buscás emitir radio desde el celular, también tenemos *RadioCelKSM* (25 USD o $30.000 ARS) + *Streaming HD* (1er mes GRATIS).',
      '',
      'Escribí *3* para consultar con un asesor.',
    ].join('\n'),
  },
  {
    pattern: /\b(precio|precios|costo|sale|cuanto|presupuesto|cotizacion|plan|planes)\b/,
    reply: [
      '💬 *Precios de Referencia — KSM Servicios*',
      '',
      '📻 *Streaming (stream.ksmservicios.com.ar):*',
      '• *Básico:* 1er mes GRATIS, luego $10.000/mes | *Pro (AutoDJ + Repro Avanzado):* $15.000/mes | *Anual Pro:* $100.000 (2 meses gratis)',
      '• *RadioCelKSM:* 25 USD o $30.000 ARS',
      '',
      '💻 *Webs y Apps (ksmservicios.com.ar):*',
      '• *Web Básica / Landing:* $50.000 | *Web Noticias:* $100.000 | *Módulos (FB/YT):* $50.000 c/u',
      '• *Apps Android a medida:* desde $50.000 ARS (según funciones)',
      '',
      'Escribí *3* para presupuesto personalizado o hablar con un asesor (07:30 a 18:30 hs).',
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
