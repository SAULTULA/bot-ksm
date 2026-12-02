import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createWebhookHandler, extractIncomingMessage } from '../api/webhook.js';
import {
  createInactivityHandler,
  INACTIVITY_CLOSE_MESSAGE,
} from '../api/inactivity-check.js';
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

  it('permite al administrador usar /ignorar, /lista y /quitar por WhatsApp', async () => {
    const sentMessages = [];
    const pauseStore = createPauseStore();
    const adminPhone = '5491166508379';
    const personalContact = '5491177778888';

    const handler = createWebhookHandler({
      getConfig: () => ({
        ...baseConfig(),
        adminNumbers: new Set([adminPhone]),
      }),
      pauseStore,
      sendMessage: async (params) => {
        sentMessages.push(params);
        return { messages: [{ id: 'wamid.admin' }] };
      },
    });

    const sendFrom = async (from, bodyText) => {
      const res = createMockRes();
      await handler(
        {
          method: 'POST',
          body: {
            entry: [
              {
                changes: [
                  {
                    value: {
                      messages: [
                        { from, id: 'wamid.x', type: 'text', text: { body: bodyText } },
                      ],
                    },
                  },
                ],
              },
            ],
          },
        },
        res
      );
      return res;
    };

    const resIgnore = await sendFrom(adminPhone, `/ignorar ${personalContact}`);
    assert.equal(resIgnore.statusCode, 200);
    assert.deepEqual(resIgnore.body, { status: 'admin_ok' });
    assert.match(sentMessages.at(-1).body, /apartado permanentemente/);

    const resContactWhileIgnored = await sendFrom(personalContact, 'Hola');
    assert.deepEqual(resContactWhileIgnored.body, { status: 'ignored_number' });

    const resList = await sendFrom(adminPhone, '/lista');
    assert.deepEqual(resList.body, { status: 'admin_ok' });
    assert.match(sentMessages.at(-1).body, new RegExp(personalContact));

    const resUnignore = await sendFrom(adminPhone, `/quitar ${personalContact}`);
    assert.deepEqual(resUnignore.body, { status: 'admin_ok' });
    assert.match(sentMessages.at(-1).body, /quitado/);

    const resContactAfterUnignore = await sendFrom(personalContact, 'Hola');
    assert.deepEqual(resContactAfterUnignore.body, { status: 'ok' });
  });

  it('auto-pausa el bot cuando llega un eco smb_message_echoes desde el celular', async () => {
    const sentMessages = [];
    const pauseStore = createPauseStore();
    const customerPhone = '5491133332222';

    const handler = createWebhookHandler({
      getConfig: baseConfig,
      pauseStore,
      sendMessage: async (params) => {
        sentMessages.push(params);
      },
    });

    const echoRes = createMockRes();
    await handler(
      {
        method: 'POST',
        body: {
          entry: [
            {
              changes: [
                {
                  field: 'smb_message_echoes',
                  value: {
                    message_echoes: [
                      { to: customerPhone, id: 'wamid.echo', type: 'text' },
                    ],
                  },
                },
              ],
            },
          ],
        },
      },
      echoRes
    );

    assert.equal(echoRes.statusCode, 200);
    assert.deepEqual(echoRes.body, { status: 'echo_paused', count: 1 });

    const followUpRes = createMockRes();
    await handler(
      {
        method: 'POST',
        body: {
          entry: [
            {
              changes: [
                {
                  value: {
                    messages: [
                      {
                        from: customerPhone,
                        id: 'wamid.cust',
                        type: 'text',
                        text: { body: 'Gracias!' },
                      },
                    ],
                  },
                },
              ],
            },
          ],
        },
      },
      followUpRes
    );

    assert.equal(followUpRes.statusCode, 200);
    assert.deepEqual(followUpRes.body, { status: 'paused' });
    assert.equal(sentMessages.length, 0);
  });

  it('reenvía copia de control a ADMIN_NUMBERS cuando escribe un cliente', async () => {
    const sentMessages = [];
    const pauseStore = createPauseStore();
    const adminPhone = '5491166508379';
    const customerPhone = '5491144445555';

    const handler = createWebhookHandler({
      getConfig: () => ({
        ...baseConfig(),
        adminNumbers: new Set([adminPhone]),
        forwardToAdmin: true,
      }),
      pauseStore,
      sendMessage: async (params) => {
        sentMessages.push(params);
        return { messages: [{ id: 'wamid.ok' }] };
      },
    });

    const res = createMockRes();
    await handler(
      {
        method: 'POST',
        body: {
          entry: [
            {
              changes: [
                {
                  value: {
                    messages: [
                      {
                        from: customerPhone,
                        id: 'wamid.c1',
                        type: 'text',
                        text: { body: 'Quiero info de streaming para radio' },
                      },
                    ],
                  },
                },
              ],
            },
          ],
        },
      },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(sentMessages.length, 2);
    assert.equal(sentMessages[0].to, customerPhone);
    assert.match(sentMessages[0].body, /KSM Streaming HD/);
    assert.equal(sentMessages[1].to, adminPhone);
    assert.match(sentMessages[1].body, /Nuevo mensaje en KSM Bot/);
    assert.match(sentMessages[1].body, new RegExp(`https://wa\\.me/${customerPhone}`));
  });

  it('cierra sesiones inactivas de más de 5 minutos y avisa al cliente', async () => {
    const sentMessages = [];
    const pauseStore = createPauseStore();
    const customerPhone = '5491188889999';
    const baseTime = 1_700_000_000_000;

    await pauseStore.touchSession(customerPhone, baseTime);

    const inactivityHandler = createInactivityHandler({
      getConfig: () => ({
        ...baseConfig(),
        inactivitySeconds: 300,
      }),
      pauseStore,
      nowFn: () => baseTime + 301_000,
      sendMessage: async (params) => {
        sentMessages.push(params);
        return { messages: [{ id: 'wamid.inactive' }] };
      },
    });

    const res = createMockRes();
    await inactivityHandler(
      {
        method: 'GET',
        query: { token: 'mi-verify-token' },
      },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { status: 'ok', checked: 1, closed: 1 });
    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].to, customerPhone);
    assert.equal(sentMessages[0].body, INACTIVITY_CLOSE_MESSAGE);
  });
});

