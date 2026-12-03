import {
  isPersonalChatCommand,
  normalizeInput,
  resolveReply,
} from '../src/botLogic.js';
import { getEnvConfig, normalizePhone } from '../src/config.js';

const DEFAULT_WHATSAPP_NUMBER = '5491166508379';

function getAllowedOrigin(origin = '') {
  if (!origin) return '*';
  if (
    /^https:\/\/([a-z0-9-]+\.)*ksmservicios\.com\.ar$/i.test(origin) ||
    /^https:\/\/bot-ksm\.vercel\.app$/i.test(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  ) {
    return origin;
  }
  return 'https://ksmservicios.com.ar';
}

function setCorsHeaders(req, res) {
  const origin = req.headers?.origin || '';
  res.setHeader('Access-Control-Allow-Origin', getAllowedOrigin(origin));
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
}

function getWhatsAppContactPhone(config) {
  const firstAdmin = config.adminNumbers
    ? Array.from(config.adminNumbers)[0]
    : '';
  return normalizePhone(firstAdmin) || DEFAULT_WHATSAPP_NUMBER;
}

/**
 * Endpoint público para el widget web de KSM-Bot.
 * Responde consultas usando el mismo motor de menú, IA y base de conocimiento.
 */
export function createChatHandler({
  getConfig = getEnvConfig,
  aiResponder,
} = {}) {
  return async function handler(req, res) {
    setCorsHeaders(req, res);

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST', 'OPTIONS']);
      return res.status(405).json({ error: `Método ${req.method} no permitido.` });
    }

    try {
      const config = getConfig();
      const rawMessage =
        typeof req.body?.message === 'string' ? req.body.message.trim() : '';

      if (rawMessage.length > 1000) {
        return res
          .status(400)
          .json({ error: 'El mensaje es demasiado largo (máx. 1000 caracteres).' });
      }

      const reply = await resolveReply(rawMessage || 'hola', {
        companyName: config.companyName,
        geminiApiKey: config.geminiApiKey,
        geminiModel: config.geminiModel,
        aiResponder,
      });

      const normalized = normalizeInput(rawMessage);
      const showWhatsAppCta =
        normalized === '2' ||
        normalized === '3' ||
        isPersonalChatCommand(rawMessage) ||
        /\b(asesor|whatsapp|contratar|comprar|cotizar|presupuesto|soporte)\b/.test(
          normalized
        );

      const waPhone = getWhatsAppContactPhone(config);
      const waText = encodeURIComponent(
        rawMessage
          ? `Hola KSM Servicios! Vengo del asistente web por: ${rawMessage}`
          : 'Hola KSM Servicios! Quiero hacer una consulta.'
      );

      return res.status(200).json({
        reply,
        showWhatsAppCta,
        whatsappUrl: `https://wa.me/${waPhone}?text=${waText}`,
      });
    } catch (error) {
      console.error('Error en /api/chat:', error?.message || error);
      return res.status(500).json({
        error: 'No se pudo procesar la consulta en este momento.',
      });
    }
  };
}

export default createChatHandler();
