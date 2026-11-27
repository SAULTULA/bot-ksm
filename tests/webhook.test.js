import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createWebhookHandler, extractIncomingMessage } from '../api/webhook.js';
import { createPauseStore } from '../src/pauseStore.js';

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

  it('ignora mensajes de números incluidos en IGNORED_NUMBERS', async () => {
    const sentMessages = [];
    const handler = createWebhookHandler({
      getConfig: () => ({
        ...baseConfig(),
        ignoredNumbers: new Set(['5491199998888']),
      }),
      sendMessage: async (params) => {
        sentMessages.push(params);
      },
    });

    const req = {
      method: 'POST',
      body: {
        entry: [
          {
            changes: [
              {
                value: {
                  messages: [
                    {
                      from: '5491199998888',
                      id: 'wamid.ignored',
                      type: 'text',
                      text: { body: 'Hola' },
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
    assert.deepEqual(res.body, { status: 'ignored_number' });
    assert.equal(sentMessages.length, 0);
  });

  it('pausa el bot cuando el usuario elige 4 (Chat personal) y lo reactiva al escribir menu', async () => {
    const sentMessages = [];
    const pauseStore = createPauseStore();
    const handler = createWebhookHandler({
      getConfig: baseConfig,
      pauseStore,
      sendMessage: async (params) => {
        sentMessages.push(params);
        return { messages: [{ id: 'wamid.ok' }] };
      },
    });

    const makeReq = (bodyText) => ({
      method: 'POST',
      body: {
        entry: [
          {
            changes: [
              {
                value: {
                  messages: [
                    {
                      from: '5491155554444',
                      id: 'wamid.1',
                      type: 'text',
                      text: { body: bodyText },
                    },
                  ],
                },
              },
            ],
          },
        ],
      },
    });

    const res1 = createMockRes();
    await handler(makeReq('4'), res1);
    assert.equal(res1.statusCode, 200);
    assert.equal(sentMessages.length, 1);
    assert.match(sentMessages[0].body, /Chat personal activado/);

    const res2 = createMockRes();
    await handler(makeReq('Hola, te queria consultar algo personal'), res2);
    assert.equal(res2.statusCode, 200);
    assert.deepEqual(res2.body, { status: 'paused' });
    assert.equal(sentMessages.length, 1);

    const res3 = createMockRes();
    await handler(makeReq('menu'), res3);
    assert.equal(res3.statusCode, 200);
    assert.deepEqual(res3.body, { status: 'ok' });
    assert.equal(sentMessages.length, 2);
    assert.match(sentMessages[1].body, /\*1\.\* Información de servicios/);
  });
});

