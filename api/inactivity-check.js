import { getEnvConfig } from '../src/config.js';
import { createPauseStore } from '../src/pauseStore.js';
import { sendWhatsAppTextMessage } from '../src/whatsappClient.js';

export const INACTIVITY_CLOSE_MESSAGE =
  '⏱️ Se cierra la comunicación por inactividad (5 minutos). Si querés retomar, consultá nuevamente cuando necesites.';

/**
 * Endpoint para cerrar sesiones inactivas tras 5 minutos sin respuesta.
 * Protegido con ?token=<WHATSAPP_VERIFY_TOKEN> o header Authorization: Bearer <token>.
 */
export function createInactivityHandler({
  sendMessage = sendWhatsAppTextMessage,
  getConfig = getEnvConfig,
  pauseStore,
  nowFn = () => Date.now(),
} = {}) {
  return async function handler(req, res) {
    if (req.method !== 'GET' && req.method !== 'POST') {
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ error: `Método ${req.method} no permitido.` });
    }

    const config = getConfig();
    const url = new URL(req.url || '/', 'http://localhost');
    const queryToken = req.query?.token || url.searchParams.get('token') || '';
    const authHeader = req.headers?.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';

    const providedToken = queryToken || bearerToken;
    if (!config.verifyToken || providedToken !== config.verifyToken) {
      return res.status(401).json({ error: 'No autorizado.' });
    }

    try {
      const store =
        pauseStore ||
        createPauseStore({
          redisUrl: config.redisUrl,
          redisToken: config.redisToken,
          pauseSeconds: config.pauseSeconds,
        });

      const cutoffMs = nowFn() - config.inactivitySeconds * 1000;
      const expiredPhones = await store.getExpiredSessions(cutoffMs);

      let closed = 0;
      for (const phone of expiredPhones) {
        try {
          await sendMessage({
            to: phone,
            body: INACTIVITY_CLOSE_MESSAGE,
            config,
          });
          closed += 1;
        } catch (err) {
          console.warn(
            `No se pudo enviar aviso de inactividad a ${phone}:`,
            err?.message || err
          );
        } finally {
          await store.clearSession(phone);
        }
      }

      return res.status(200).json({
        status: 'ok',
        checked: expiredPhones.length,
        closed,
      });
    } catch (error) {
      console.error('Error en inactivity-check:', error?.message || error);
      return res.status(500).json({ error: 'Error interno.' });
    }
  };
}

export default createInactivityHandler();
