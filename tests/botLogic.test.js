import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMainMenu,
  buildReply,
  normalizeInput,
  resolveReply,
} from '../src/botLogic.js';

describe('botLogic', () => {
  it('normaliza texto quitando tildes, espacios y mayúsculas', () => {
    assert.equal(normalizeInput('  Menú  '), 'menu');
    assert.equal(normalizeInput('HOLA'), 'hola');
    assert.equal(normalizeInput(null), '');
  });

  it('muestra el menú principal ante un saludo incluyendo la opción 4 de Chat personal', () => {
    const reply = buildReply('Hola', { companyName: 'KSM Tech' });
    assert.match(reply, /KSM Tech/);
    assert.match(reply, /\*1\.\* Información de servicios y planes/);
    assert.match(reply, /\*2\.\* Soporte técnico/);
    assert.match(reply, /\*3\.\* Hablar con un asesor/);
    assert.match(reply, /\*4\.\* Chat personal/);
  });

  it('responde con confirmación de pausa cuando el usuario elige 4 (Chat personal)', () => {
    const reply4 = buildReply('4');
    assert.match(reply4, /Chat personal activado/);
    assert.match(reply4, /escribí \*menu\*/);
  });

  it('responde correctamente a las opciones 1, 2 y 3 incluyendo la opción de volver al menú', () => {
    const reply1 = buildReply('1');
    assert.match(reply1, /Servicios y Planes/);
    assert.match(reply1, /ksmservicios\.com\.ar/);
    assert.match(reply1, /stream\.ksmservicios\.com\.ar/);
    assert.match(reply1, /volver al menú principal/);

    const reply2 = buildReply(' 2 ');
    assert.match(reply2, /Soporte Técnico/);
    assert.match(reply2, /volver al menú principal/);

    const reply3 = buildReply('3');
    assert.match(reply3, /Hablar con un Asesor/);
    assert.match(reply3, /07:30 a 18:30 hs/);
    assert.match(reply3, /volver al menú principal/);
  });

  it('permite volver al menú principal con 0, menu o volver', () => {
    const expectedMenu = buildMainMenu('Mi Empresa');
    assert.equal(buildReply('0', { companyName: 'Mi Empresa' }), expectedMenu);
    assert.equal(buildReply('Menú', { companyName: 'Mi Empresa' }), expectedMenu);
    assert.equal(buildReply('volver', { companyName: 'Mi Empresa' }), expectedMenu);
  });

  it('indica opción no reconocida y muestra el menú principal ante texto inesperado', () => {
    const reply = buildReply('99');
    assert.match(reply, /No reconocí esa opción/);
    assert.match(reply, /\*1\.\*/);
  });

  it('responde con contexto de KSM ante preguntas por palabras clave sin IA', () => {
    const radioReply = buildReply('Quiero consultar por streaming para radio');
    assert.match(radioReply, /KSM Streaming HD/);
    assert.match(radioReply, /stream\.ksmservicios\.com\.ar/);

    const erpReply = buildReply('Que incluye App Soberana?');
    assert.match(erpReply, /App Soberana/);
    assert.match(erpReply, /ksmservicios\.com\.ar/);

    const radioCelReply = buildReply('Cuanto sale RadioCelKSM?');
    assert.match(radioCelReply, /RadioCelKSM/);
    assert.match(radioCelReply, /25 USD/);
    assert.match(radioCelReply, /30\.000/);
    assert.match(radioCelReply, /\.apk/);
    assert.match(radioCelReply, /Streaming HD/);

    const streamReply = buildReply('Cuanto sale el streaming de radio?');
    assert.match(streamReply, /1er mes GRATIS/);
    assert.match(streamReply, /10\.000/);
    assert.match(streamReply, /15\.000/);
    assert.match(streamReply, /SonicPanel/);
    assert.match(streamReply, /170\.000/);

    const storeReply = buildReply('Que es KSM RadioBOSS Remote?');
    assert.match(storeReply, /store\.ksmservicios\.com\.ar/);
    assert.match(storeReply, /RadioBOSS/);

    const webReply = buildReply('Cuanto sale una pagina web?');
    assert.match(webReply, /70\.000/);
    assert.match(webReply, /120\.000/);
    assert.match(webReply, /200\.000/);

    const appReply = buildReply('Hacen apps android a medida?');
    assert.match(appReply, /100\.000/);
    assert.match(appReply, /\.aab/);
  });

  it('usa el respondedor de IA cuando hay GEMINI_API_KEY y cae al fallback si falla', async () => {
    const aiReply = await resolveReply('¿Hacen sistemas a medida?', {
      geminiApiKey: 'fake-key',
      aiResponder: async () => 'Sí, desarrollamos sistemas a medida en KSM Servicios.',
    });
    assert.equal(aiReply, 'Sí, desarrollamos sistemas a medida en KSM Servicios.');

    const fallbackReply = await resolveReply('¿Tienen streaming para radio?', {
      geminiApiKey: 'fake-key',
      aiResponder: async () => null,
    });
    assert.match(fallbackReply, /KSM Streaming HD/);
  });
});

