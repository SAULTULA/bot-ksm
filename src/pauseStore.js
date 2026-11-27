const memoryFallback = new Map();

/**
 * Almacén de estado para recordar qué números eligieron "Chat personal".
 * Usa Upstash Redis / Vercel KV por REST si está configurado, con respaldo en memoria.
 */
export function createPauseStore({
  redisUrl = '',
  redisToken = '',
  pauseSeconds = 86400,
  fetchImpl = fetch,
} = {}) {
  const hasRedis = Boolean(redisUrl && redisToken);
  const baseUrl = redisUrl.replace(/\/+$/, '');
  const keyFor = (phone) => `ksm-bot:paused:${phone}`;

  async function redisCommand(path) {
    const response = await fetchImpl(`${baseUrl}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Redis REST error (${response.status})`);
    }
    return response.json();
  }

  return {
    async isPaused(phone) {
      if (!phone) return false;
      if (hasRedis) {
        const data = await redisCommand(`/get/${encodeURIComponent(keyFor(phone))}`);
        return data?.result === '1';
      }
      const expiresAt = memoryFallback.get(phone);
      if (!expiresAt) return false;
      if (Date.now() > expiresAt) {
        memoryFallback.delete(phone);
        return false;
      }
      return true;
    },

    async pause(phone) {
      if (!phone) return;
      if (hasRedis) {
        await redisCommand(
          `/set/${encodeURIComponent(keyFor(phone))}/1/EX/${pauseSeconds}`
        );
        return;
      }
      memoryFallback.set(phone, Date.now() + pauseSeconds * 1000);
    },

    async unpause(phone) {
      if (!phone) return;
      if (hasRedis) {
        await redisCommand(`/del/${encodeURIComponent(keyFor(phone))}`);
        return;
      }
      memoryFallback.delete(phone);
    },
  };
}
