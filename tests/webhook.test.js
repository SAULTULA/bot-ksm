import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createWebhookHandler, extractIncomingMessage } from '../api/webhook.js';

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(payload) {
      this.body = payload;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

const baseConfig = () => ({
  accessToken: 'test-access-token',
  phoneNumberId: '1234567890',
  verifyToken: 'mi-verify-token',
  apiVersion: 'v21.0',
  companyName: 'KSM',
});

describe('webhook handler', () => {
  it('valida correctamente el webhook GET cuando el verify_token coincide', async () => {
    const handler = createWebhookHandler({ getConfig: baseConfig });
    const req = {
      method: 'GET',
      query: {
        'hub.mode': 'subscribe',
        'hub.verify_token': 'mi-verify-token',
        'hub.challenge': 'challenge_12345',
      },
    };
    const res = createMockRes();

    await handler(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body, 'challenge_12345');
  });

  it('rechaza con 403 el webhook GET cuando el verify_token es incorrecto', async () => {
    const handler = createWebhookHandler({ getConfig: baseConfig });
    const req = {
      method: 'GET',
      query: {
        'hub.mode': 'subscribe',
        'hub.verify_token': 'token-invalido',
        'hub.challenge': 'challenge_12345',
      },
    };
    const res = createMockRes();

    await handler(req, res);

    assert.equal(res.statusCode, 403);
  });

  it('procesa un mensaje POST entrante y envía la respuesta por WhatsApp', async () => {
    const sentMessages = [];
    const handler = createWebhookHandler({
      getConfig: baseConfig,
      sendMessage: async (params) => {
        sentMessages.push(params);
        return { messages: [{ id: 'wamid.test' }] };
      },
    });

    const req = {
      method: 'POST',
      body: {
        object: 'whatsapp_business_account',
        entry: [
          {
            changes: [
              {
                value: {
                  messages: [
                    {
                      from: '5491112345678',
                      id: 'wamid.incoming',
                      type: 'text',
                      text: { body: '1' },
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    };
    const res = createMockRes();

    await handler(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { status: 'ok' });
    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].to, '5491112345678');
    assert.match(sentMessages[0].body, /Servicios y Planes/);
  });

  it('ignora notificaciones de estado (statuses) sin enviar mensajes', async () => {
    const sentMessages = [];
    const handler = createWebhookHandler({
      getConfig: baseConfig,
      sendMessage: async (params) => {
        sentMessages.push(params);
      },
    });

    const req = {
      method: 'POST',
      body: {
        object: 'whatsapp_business_account',
        entry: [
          {
            changes: [
              {
                value: {
                  statuses: [{ id: 'wamid.123', status: 'read' }],
                },
              },
            ],
          },
        ],
      },
    };
    const res = createMockRes();

    await handler(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { status: 'ignored' });
    assert.equal(sentMessages.length, 0);
  });

  it('extractIncomingMessage devuelve null si el payload no contiene mensajes', () => {
    assert.equal(extractIncomingMessage({}), null);
    assert.equal(extractIncomingMessage(null), null);
  });
});

