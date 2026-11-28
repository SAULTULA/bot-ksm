import { generateContextualReply } from './aiResponder.js';
import {
  MENU_FOOTER,
  OPTION_RESPONSES,
  PERSONAL_CHAT_MESSAGE,
} from './config.js';
import { matchKeywordFallback } from './knowledgeBase.js';

const MENU_RETURN_COMMANDS = new Set(['0', 'menu', 'volver', 'inicio', 'ayuda']);
const PERSONAL_CHAT_COMMANDS = new Set(['4', 'personal', 'chat personal']);
const GREETING_KEYWORDS = new Set([
  'hola',
  'buenas',
  'buenos dias',
  'buenas tardes',
  'buenas noches',
  'buen dia',
  'hi',
  'hello',
  'start',
]);

/**
 * Normaliza el texto entrante eliminando tildes, espacios extra y pasando a minúsculas.
 * @param {string} text
 * @returns {string}
 */
export function normalizeInput(text) {
  if (typeof text !== 'string') {
    return '';
  }

  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Indica si el usuario solicitó explícitamente volver al menú automático.
 * @param {string} incomingText
 * @returns {boolean}
 */
export function isMenuCommand(incomingText) {
  return MENU_RETURN_COMMANDS.has(normalizeInput(incomingText));
}

/**
 * Indica si el usuario eligió pasar a chat personal (pausar el bot).
 * @param {string} incomingText
 * @returns {boolean}
 */
export function isPersonalChatCommand(incomingText) {
  return PERSONAL_CHAT_COMMANDS.has(normalizeInput(incomingText));
}

/**
 * Construye el texto del menú principal numerado.
 * @param {string} companyName
 * @returns {string}
 */
export function buildMainMenu(companyName = 'KSM Servicios') {
  return [
    `👋 ¡Hola! Bienvenido/a a *${companyName}*.`,
    '¿En qué podemos ayudarte hoy? Respondé con el *número* de la opción que necesites:',
    '',
    '*1.* Información de servicios y planes',
    '*2.* Soporte técnico',
    '*3.* Hablar con un asesor',
    '*4.* Chat personal (pausar el bot y escribirme directo)',
  ].join('\n');
}

/**
 * Procesa el mensaje recibido de forma síncrona (menú, opciones y fallback por palabras clave).
 * @param {string} incomingText
 * @param {{ companyName?: string }} [options]
 * @returns {string}
 */
export function buildReply(incomingText, options = {}) {
  const companyName = options.companyName || 'KSM Servicios';
  const normalized = normalizeInput(incomingText);

  if (PERSONAL_CHAT_COMMANDS.has(normalized)) {
    return PERSONAL_CHAT_MESSAGE;
  }

  if (Object.hasOwn(OPTION_RESPONSES, normalized)) {
    return `${OPTION_RESPONSES[normalized]}${MENU_FOOTER}`;
  }

  if (
    !normalized ||
    MENU_RETURN_COMMANDS.has(normalized) ||
    GREETING_KEYWORDS.has(normalized)
  ) {
    return buildMainMenu(companyName);
  }

  const keywordMatch = matchKeywordFallback(normalized);
  if (keywordMatch) {
    return `${keywordMatch}${MENU_FOOTER}`;
  }

  return [
    '❓ No reconocí esa opción.',
    '',
    buildMainMenu(companyName),
  ].join('\n');
}

/**
 * Resuelve la respuesta final del bot combinando reglas exactas + Gemini AI (si está configurada)
 * + fallback por palabras clave de KSM Servicios.
 * @param {string} incomingText
 * @param {{
 *   companyName?: string,
 *   geminiApiKey?: string,
 *   geminiModel?: string,
 *   aiResponder?: typeof generateContextualReply
 * }} [options]
 * @returns {Promise<string>}
 */
export async function resolveReply(incomingText, options = {}) {
  const companyName = options.companyName || 'KSM Servicios';
  const normalized = normalizeInput(incomingText);

  if (
    !normalized ||
    PERSONAL_CHAT_COMMANDS.has(normalized) ||
    Object.hasOwn(OPTION_RESPONSES, normalized) ||
    MENU_RETURN_COMMANDS.has(normalized) ||
    GREETING_KEYWORDS.has(normalized)
  ) {
    return buildReply(incomingText, { companyName });
  }

  if (options.geminiApiKey) {
    const responder = options.aiResponder || generateContextualReply;
    const aiText = await responder({
      incomingText,
      companyName,
      apiKey: options.geminiApiKey,
      model: options.geminiModel,
    });
    if (aiText) {
      return aiText;
    }
  }

  return buildReply(incomingText, { companyName });
}
