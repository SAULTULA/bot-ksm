import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createChatHandler } from '../api/chat.js';

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    ended: false,
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    end() {
      this.ended = true;
      return this;
    },
  };
}

const baseConfig = () => ({
  companyName: 'KSM Servicios',
  adminNumbers: new Set(['5491166508379']),
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
});

describe('chat widget API', () => {
  it('responde preflight OPTIONS con CORS para dominios de KSM', async () => {
    const handler = createChatHandler({ getConfig: baseConfig });
    const req = {
      method: 'OPTIONS',
      headers: { origin: 'https://stream.ksmservicios.com.ar' },
    };
    const res = createMockRes();

    await handler(req, res);

    assert.equal(res.statusCode, 204);
    assert.equal(
      res.headers['Access-Control-Allow-Origin'],
      'https://stream.ksmservicios.com.ar'
    );
    assert.equal(res.ended, true);
  });

  it('responde consultas sobre RadioCelKSM y precios web', async () => {
    const handler = createChatHandler({ getConfig: baseConfig });
    const req = {
      method: 'POST',
      headers: { origin: 'https://ksmservicios.com.ar' },
      body: { message: 'Cuanto sale RadioCelKSM?' },
    };
    const res = createMockRes();

    await handler(req, res);

    assert.equal(res.statusCode, 200);
    assert.match(res.body.reply, /25 USD/);
    assert.match(res.body.reply, /Streaming HD/);
  });

  it('habilita el botón de WhatsApp personal cuando el usuario pide asesor (opción 3)', async () => {
    const handler = createChatHandler({ getConfig: baseConfig });
    const req = {
      method: 'POST',
      headers: { origin: 'https://store.ksmservicios.com.ar' },
      body: { message: '3' },
    };
    const res = createMockRes();

    await handler(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.showWhatsAppCta, true);
    assert.match(res.body.whatsappUrl, /^https:\/\/wa\.me\/5491166508379\?/);
  });
});
