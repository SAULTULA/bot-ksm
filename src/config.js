/**
 * Lee y normaliza las variables de entorno necesarias para la Cloud API de WhatsApp.
 * @param {NodeJS.ProcessEnv} env
 */
export function getEnvConfig(env = process.env) {
  return {
    accessToken: env.WHATSAPP_ACCESS_TOKEN?.trim() || '',
    phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID?.trim() || '',
    verifyToken: env.WHATSAPP_VERIFY_TOKEN?.trim() || '',
    apiVersion: env.WHATSAPP_API_VERSION?.trim() || 'v21.0',
    companyName: env.COMPANY_NAME?.trim() || 'KSM Servicios',
  };
}

export const MENU_FOOTER =
  '\n\n↩️ Escribí *0* o *menu* en cualquier momento para volver al menú principal.';

export const OPTION_RESPONSES = {
  '1': [
    '📋 *Servicios y Planes — KSM Servicios*',
    '',
    '💻 *KSM Servicios Inteligentes* (ksmservicios.com.ar)',
    '• Desarrollo de sitios web y landing pages.',
    '• Sistemas a medida, software de gestión (ERP, Restobares, Logística) y apps móviles.',
    '• Automatización, plataformas interactivas y soluciones tecnológicas para empresas.',
    '',
    '📻 *KSM Streaming HD* (stream.ksmservicios.com.ar)',
    '• Servidores de radio online HD de alta disponibilidad.',
    '• Desarrollo de apps Android personalizadas para emisoras.',
    '• Reproductores web y automatización para radios.',
    '',
    '🌐 Más info en:',
    '• https://ksmservicios.com.ar/',
    '• https://stream.ksmservicios.com.ar/',
  ].join('\n'),
  '2': [
    '🛠️ *Soporte Técnico — KSM Servicios*',
    '',
    'Para ayudarte más rápido, envianos por este medio:',
    '1. Tu *nombre o empresa*.',
    '2. Qué servicio utilizás (*Radio Streaming / App Android*, *Sitio Web* o *Sistema de Gestión*).',
    '3. Una breve descripción del inconveniente (y captura de pantalla si corresponde).',
    '',
    'Nuestro equipo técnico revisará tu caso a la brevedad.',
  ].join('\n'),
  '3': [
    '👤 *Hablar con un Asesor*',
    '',
    '¡Perfecto! En breve un asesor de *KSM Servicios* te responderá por este mismo chat.',
    '🕒 Horario de atención humana: *todos los días (lunes a domingo y feriados) de 07:30 a 18:30 hs (Argentina)*.',
  ].join('\n'),
};
