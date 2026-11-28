import { buildSystemPrompt } from './knowledgeBase.js';

/**
 * Genera una respuesta usando Gemini API con el contexto de KSM Servicios.
 * Devuelve null si no hay API key o si falla/expira el timeout, para caer al fallback local.
 * @param {{
 *   incomingText: string,
 *   companyName?: string,
 *   apiKey?: string,
 *   model?: string,
 *   fetchImpl?: typeof fetch,
 *   timeoutMs?: number
 * }} params
 * @returns {Promise<string | null>}
 */
export async function generateContextualReply({
  incomingText,
  companyName = 'KSM Servicios',
  apiKey = '',
  model = 'gemini-2.5-flash',
  fetchImpl = fetch,
  timeoutMs = 6000,
}) {
  if (!apiKey || !incomingText?.trim()) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: buildSystemPrompt(companyName) }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: incomingText.trim() }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 350,
        },
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((part) => part?.text || '')
        .join('')
        .trim() || '';

    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
