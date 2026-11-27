import {
  buildReply,
  isMenuCommand,
  isPersonalChatCommand,
} from '../src/botLogic.js';
import { getEnvConfig, normalizePhone } from '../src/config.js';
import { createPauseStore } from '../src/pauseStore.js';
import { sendWhatsAppTextMessage } from '../src/whatsappClient.js';

/**
 * Extrae los parámetros de verificación GET enviados por Meta.
 * @param {import('http').IncomingMessage & { query?: Record<string, string | string[]> }} req
 */
function getVerificationParams(req) {
  if (req.query && Object.keys(req.query).length > 0) {
    return {
      mode: req.query['hub.mode'],
      token: req.query['hub.verify_token'],
      challenge: req.query['hub.challenge'],
    };
  }

  const url = new URL(req.url || '/', 'http://localhost');
  return {
    mode: url.searchParams.get('hub.mode'),
    token: url.searchParams.get('hub.verify_token'),
    challenge: url.searchParams.get('hub.challenge'),
  };
}

/**
 * Extrae el primer mensaje entrante del payload de webhook de WhatsApp Cloud API.
 * Devuelve null para eventos de estado (delivered, read, sent) u otros eventos sin mensaje.
 * @param {unknown} payload
 */
export function extractIncomingMessage(payload) {
  const value = payload?.entry?.[0]?.changes?.[0]?.value;
  const message = value?.messages?.[0];

  if (!message?.from) {
    return null;
  }

  const text =
    message.type === 'text' ? message.text?.body ?? '' : '';

  return {
    from: message.from,
    text,
    messageId: message.id || '',
    type: message.type || 'unknown',
  };
}

/**
 * Crea el handler HTTP compatible con Vercel Serverless Functions.
 * @param {{
 *   sendMessage?: typeof sendWhatsAppTextMessage,
 *   getConfig?: typeof getEnvConfig,
 *   pauseStore?: ReturnType<typeof createPauseStore>
 * }} [deps]
 */
export function createWebhookHandler({
  sendMessage = sendWhatsAppTextMessage,
  getConfig = getEnvConfig,
  pauseStore,
} = {}) {
  return async function handler(req, res) {
    const config = getConfig();

    if (req.method === 'GET') {
      const { mode, token, challenge } = getVerificationParams(req);

      if (
        mode === 'subscribe' &&
        Boolean(config.verifyToken) &&
        token === config.verifyToken
      ) {
        return res.status(200).send(challenge || '');
      }

      return res.status(403).json({
        error: 'Error de verificación del webhook: token inválido o faltante.',
      });
    }

    if (req.method === 'POST') {
      try {
        const incoming = extractIncomingMessage(req.body);

        if (!incoming) {
          return res.status(200).json({ status: 'ignored' });
        }

        const normalizedFrom = normalizePhone(incoming.from);

        if (config.ignoredNumbers?.has(normalizedFrom)) {
          return res.status(200).json({ status: 'ignored_number' });
        }

        const store =
          pauseStore ||
          createPauseStore({
            redisUrl: config.redisUrl,
            redisToken: config.redisToken,
            pauseSeconds: config.pauseSeconds,
          });

        if (await store.isPaused(normalizedFrom)) {
          if (isMenuCommand(incoming.text)) {
            await store.unpause(normalizedFrom);
          } else {
            return res.status(200).json({ status: 'paused' });
          }
        }

        if (isPersonalChatCommand(incoming.text)) {
          await store.pause(normalizedFrom);
        }

        const replyText = buildReply(incoming.text, {
          companyName: config.companyName,
        });

        await sendMessage({
          to: incoming.from,
          body: replyText,
          config,
        });

        return res.status(200).json({ status: 'ok' });
      } catch (error) {
        console.error(
          'Error procesando el webhook de WhatsApp:',
          error?.message || error
        );
        return res.status(500).json({
          error: 'Error interno al procesar el mensaje de WhatsApp.',
        });
      }
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: `Método ${req.method} no permitido.` });
  };
}

export default createWebhookHandler();
