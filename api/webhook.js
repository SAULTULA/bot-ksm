import {
  isMenuCommand,
  isPersonalChatCommand,
  resolveReply,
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
 * Extrae los números destinatarios cuando el dueño responde manualmente desde
 * WhatsApp Business App (evento smb_message_echoes en modo Coexistence).
 * @param {unknown} payload
 * @returns {string[]}
 */
export function extractEchoRecipients(payload) {
  const change = payload?.entry?.[0]?.changes?.[0];
  const echoes = change?.value?.message_echoes;

  if (!Array.isArray(echoes)) {
    return [];
  }

  return echoes
    .map((item) => normalizePhone(item?.to || ''))
    .filter(Boolean);
}

/**
 * Procesa comandos de administración enviados por WhatsApp desde un número autorizado.
 * @param {string} text
 * @param {ReturnType<typeof createPauseStore>} store
 * @param {Set<string>} envIgnoredNumbers
 * @returns {Promise<string | null>}
 */
async function handleAdminCommand(text, store, envIgnoredNumbers) {
  const trimmed = (text || '').trim();
  if (!trimmed.startsWith('/')) {
    return null;
  }

  const [rawCommand, ...rest] = trimmed.split(/\s+/);
  const command = rawCommand.toLowerCase();
  const targetPhone = normalizePhone(rest.join(''));

  if (command === '/ignorar') {
    if (!targetPhone) {
      return '⚠️ Indicá el número con código de país. Ejemplo: `/ignorar 5491166508379`';
    }
    await store.ignore(targetPhone);
    return `✅ Número *${targetPhone}* apartado permanentemente. El bot no le responderá.`;
  }

  if (command === '/quitar') {
    if (!targetPhone) {
      return '⚠️ Indicá el número a quitar. Ejemplo: `/quitar 5491166508379`';
    }
    await store.unignore(targetPhone);
    return `✅ Número *${targetPhone}* quitado de la lista de apartados.`;
  }

  if (command === '/lista') {
    const redisList = await store.listIgnored();
    const combined = Array.from(
      new Set([...(envIgnoredNumbers || []), ...redisList])
    );

    if (combined.length === 0) {
      return '📋 No hay números apartados todavía.\nUsá `/ignorar 54911...` para agregar uno.';
    }

    return [
      '📋 *Números apartados (el bot los ignora):*',
      ...combined.map((num) => `• ${num}`),
    ].join('\n');
  }

  return [
    '⚙️ *Comandos de administrador:*',
    '• `/ignorar 54911...` — Aparta un número para siempre.',
    '• `/quitar 54911...` — Vuelve a habilitar un número.',
    '• `/lista` — Muestra los números apartados.',
  ].join('\n');
}

/**
 * Reenvía una copia de control del mensaje del cliente a los números de administrador.
 * No interrumpe el flujo del cliente si falla el envío de la notificación.
 */
async function notifyAdmins({
  from,
  text,
  paused,
  config,
  sendMessage,
}) {
  if (!config.forwardToAdmin || !config.adminNumbers?.size) {
    return;
  }

  const normalizedFrom = normalizePhone(from);
  if (config.adminNumbers.has(normalizedFrom)) {
    return;
  }

  const preview = (text || '').trim() || '[Mensaje sin texto / multimedia]';
  const modeLabel = paused ? '⏸️ Chat personal (bot pausado)' : '🤖 Atendido por bot';
  const body = [
    '📩 *Nuevo mensaje en KSM Bot*',
    `• *Cliente:* +${normalizedFrom}`,
    `• *Estado:* ${modeLabel}`,
    `• *Mensaje:* ${preview}`,
    `• *Responder directo:* https://wa.me/${normalizedFrom}`,
  ].join('\n');

  await Promise.allSettled(
    Array.from(config.adminNumbers).map((adminPhone) =>
      sendMessage({ to: adminPhone, body, config }).catch((err) => {
        console.warn('No se pudo notificar al admin:', err?.message || err);
      })
    )
  );
}

/**
 * Crea el handler HTTP compatible con Vercel Serverless Functions.
 * @param {{
 *   sendMessage?: typeof sendWhatsAppTextMessage,
 *   getConfig?: typeof getEnvConfig,
 *   pauseStore?: ReturnType<typeof createPauseStore>,
 *   aiResponder?: Function
 * }} [deps]
 */
export function createWebhookHandler({
  sendMessage = sendWhatsAppTextMessage,
  getConfig = getEnvConfig,
  pauseStore,
  aiResponder,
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
        const store =
          pauseStore ||
          createPauseStore({
            redisUrl: config.redisUrl,
            redisToken: config.redisToken,
            pauseSeconds: config.pauseSeconds,
          });

        const echoRecipients = extractEchoRecipients(req.body);
        if (echoRecipients.length > 0) {
          await Promise.all(echoRecipients.map((phone) => store.pause(phone)));
          return res.status(200).json({
            status: 'echo_paused',
            count: echoRecipients.length,
          });
        }

        const incoming = extractIncomingMessage(req.body);

        if (!incoming) {
          return res.status(200).json({ status: 'ignored' });
        }

        const normalizedFrom = normalizePhone(incoming.from);

        if (config.adminNumbers?.has(normalizedFrom)) {
          const adminReply = await handleAdminCommand(
            incoming.text,
            store,
            config.ignoredNumbers
          );
          if (adminReply) {
            await sendMessage({
              to: incoming.from,
              body: adminReply,
              config,
            });
            return res.status(200).json({ status: 'admin_ok' });
          }
        }

        if (
          config.ignoredNumbers?.has(normalizedFrom) ||
          (await store.isIgnored(normalizedFrom))
        ) {
          return res.status(200).json({ status: 'ignored_number' });
        }

        if (await store.isPaused(normalizedFrom)) {
          if (isMenuCommand(incoming.text)) {
            await store.unpause(normalizedFrom);
          } else {
            await notifyAdmins({
              from: incoming.from,
              text: incoming.text,
              paused: true,
              config,
              sendMessage,
            });
            return res.status(200).json({ status: 'paused' });
          }
        }

        if (isPersonalChatCommand(incoming.text)) {
          await store.pause(normalizedFrom);
          await store.clearSession(normalizedFrom);
        } else {
          await store.touchSession(normalizedFrom);
        }

        const replyText = await resolveReply(incoming.text, {
          companyName: config.companyName,
          geminiApiKey: config.geminiApiKey,
          geminiModel: config.geminiModel,
          aiResponder,
        });

        await sendMessage({
          to: incoming.from,
          body: replyText,
          config,
        });

        await notifyAdmins({
          from: incoming.from,
          text: incoming.text,
          paused: isPersonalChatCommand(incoming.text),
          config,
          sendMessage,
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
