const memoryFallback = new Map();
const memoryIgnored = new Set();
const memorySessions = new Map();

/**
 * Almacén de estado para recordar:
 * 1) Números en pausa temporal ("Chat personal" o auto-pausa por respuesta manual).
 * 2) Números apartados permanentemente por comandos de administrador.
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
  const pauseKey = (phone) => `ksm-bot:paused:${phone}`;
  const ignoredKey = (phone) => `ksm-bot:ignored:${phone}`;
  const ignoredSetKey = 'ksm-bot:ignored_set';
  const activeSessionsKey = 'ksm-bot:active_sessions';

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
        const data = await redisCommand(
          `/get/${encodeURIComponent(pauseKey(phone))}`
        );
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
          `/set/${encodeURIComponent(pauseKey(phone))}/1/EX/${pauseSeconds}`
        );
        return;
      }
      memoryFallback.set(phone, Date.now() + pauseSeconds * 1000);
    },

    async unpause(phone) {
      if (!phone) return;
      if (hasRedis) {
        await redisCommand(`/del/${encodeURIComponent(pauseKey(phone))}`);
        return;
      }
      memoryFallback.delete(phone);
    },

    async isIgnored(phone) {
      if (!phone) return false;
      if (hasRedis) {
        const data = await redisCommand(
          `/get/${encodeURIComponent(ignoredKey(phone))}`
        );
        return data?.result === '1';
      }
      return memoryIgnored.has(phone);
    },

    async ignore(phone) {
      if (!phone) return;
      if (hasRedis) {
        await Promise.all([
          redisCommand(`/set/${encodeURIComponent(ignoredKey(phone))}/1`),
          redisCommand(
            `/sadd/${encodeURIComponent(ignoredSetKey)}/${encodeURIComponent(phone)}`
          ),
        ]);
        return;
      }
      memoryIgnored.add(phone);
    },

    async unignore(phone) {
      if (!phone) return;
      if (hasRedis) {
        await Promise.all([
          redisCommand(`/del/${encodeURIComponent(ignoredKey(phone))}`),
          redisCommand(
            `/srem/${encodeURIComponent(ignoredSetKey)}/${encodeURIComponent(phone)}`
          ),
        ]);
        return;
      }
      memoryIgnored.delete(phone);
    },

    async listIgnored() {
      if (hasRedis) {
        const data = await redisCommand(
          `/smembers/${encodeURIComponent(ignoredSetKey)}`
        );
        return Array.isArray(data?.result) ? data.result : [];
      }
      return Array.from(memoryIgnored);
    },

    async touchSession(phone, nowMs = Date.now()) {
      if (!phone) return;
      if (hasRedis) {
        await redisCommand(
          `/zadd/${encodeURIComponent(activeSessionsKey)}/${nowMs}/${encodeURIComponent(phone)}`
        );
        return;
      }
      memorySessions.set(phone, nowMs);
    },

    async clearSession(phone) {
      if (!phone) return;
      if (hasRedis) {
        await redisCommand(
          `/zrem/${encodeURIComponent(activeSessionsKey)}/${encodeURIComponent(phone)}`
        );
        return;
      }
      memorySessions.delete(phone);
    },

    async getExpiredSessions(cutoffMs) {
      if (hasRedis) {
        const data = await redisCommand(
          `/zrangebyscore/${encodeURIComponent(activeSessionsKey)}/-inf/${cutoffMs}`
        );
        return Array.isArray(data?.result) ? data.result : [];
      }
      const expired = [];
      for (const [phone, lastSeen] of memorySessions.entries()) {
        if (lastSeen <= cutoffMs) {
          expired.push(phone);
        }
      }
      return expired;
    },
  };
}
