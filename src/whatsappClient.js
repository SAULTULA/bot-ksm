/**
 * Envía un mensaje de texto a través de la Cloud API oficial de WhatsApp Business (Meta).
 * @param {{
 *   to: string,
 *   body: string,
 *   config: { accessToken: string, phoneNumberId: string, apiVersion?: string },
 *   fetchImpl?: typeof fetch
 * }} params
 */
export async function sendWhatsAppTextMessage({
  to,
  body,
  config,
  fetchImpl = fetch,
}) {
  if (!config?.accessToken) {
    throw new Error('Falta la variable de entorno WHATSAPP_ACCESS_TOKEN.');
  }
  if (!config?.phoneNumberId) {
    throw new Error('Falta la variable de entorno WHATSAPP_PHONE_NUMBER_ID.');
  }
  if (!to) {
    throw new Error('El número de destino (to) es obligatorio.');
  }

  const apiVersion = config.apiVersion || 'v21.0';
  const endpoint = `https://graph.facebook.com/${apiVersion}/${config.phoneNumberId}/messages`;

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: {
        preview_url: false,
        body,
      },
    }),
  });

  if (!response.ok) {
    const errorPayload = (await response.text()).replace(/\s+/g, ' ').trim();

    // En números de prueba de Meta para Buenos Aires (Argentina), la lista blanca
    // suele registrar 541115XXXXXXXX mientras el webhook entrante llega como 54911XXXXXXXX.
    if (
      response.status === 400 &&
      errorPayload.includes('131030') &&
      /^54911\d{8}$/.test(to)
    ) {
      const arTestTo = `541115${to.slice(5)}`;
      return sendWhatsAppTextMessage({
        to: arTestTo,
        body,
        config,
        fetchImpl,
      });
    }

    throw new Error(
      `Error de WhatsApp API (${response.status}): ${errorPayload || response.statusText}`
    );
  }

  return response.json();
}

