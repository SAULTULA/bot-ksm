(function initKsmBotWidget() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById('ksm-bot-root')) return;

  const currentScript = document.currentScript;
  const scriptSrc = currentScript?.src || 'https://bot-ksm.vercel.app/widget.js';
  const baseOrigin = new URL(scriptSrc, window.location.href).origin;
  const positionMode = currentScript?.dataset?.position || 'default';
  const INACTIVITY_MS = 5 * 60 * 1000;
  const WA_DEFAULT_URL =
    'https://wa.me/5491166508379?text=' +
    encodeURIComponent('Hola KSM Servicios! Vengo del asistente web.');

  const host = document.createElement('div');
  host.id = 'ksm-bot-root';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  const varsLink = document.createElement('link');
  varsLink.rel = 'stylesheet';
  varsLink.href = `${baseOrigin}/variables.css`;

  const cssLink = document.createElement('link');
  cssLink.rel = 'stylesheet';
  cssLink.href = `${baseOrigin}/widget.css`;

  const wrapper = document.createElement('div');
  wrapper.className =
    positionMode === 'above-fab' ? 'ksm-bot ksm-bot--above-fab' : 'ksm-bot';

  wrapper.innerHTML = `
    <div class="ksm-bot__panel" id="ksmPanel" hidden role="dialog" aria-label="Asistente KSM Servicios">
      <div class="ksm-bot__header">
        <div class="ksm-bot__title-wrap">
          <h2 class="ksm-bot__title">Asistente KSM Servicios</h2>
          <p class="ksm-bot__subtitle">Consultas rápidas · Webs, Apps y Streaming HD</p>
        </div>
        <button type="button" class="ksm-bot__close" id="ksmClose" aria-label="Cerrar asistente">✕</button>
      </div>
      <div class="ksm-bot__messages" id="ksmMessages"></div>
      <div class="ksm-bot__quick" id="ksmQuick">
        <button type="button" class="ksm-bot__quick-btn" data-msg="1">📋 Servicios y Precios</button>
        <button type="button" class="ksm-bot__quick-btn" data-msg="Cuanto sale RadioCelKSM?">📱 RadioCelKSM</button>
        <button type="button" class="ksm-bot__quick-btn" data-msg="Cuanto sale el streaming de radio?">📻 Streaming HD</button>
        <button type="button" class="ksm-bot__quick-btn" data-msg="Cuanto sale una pagina web?">💻 Páginas Web</button>
        <button type="button" class="ksm-bot__quick-btn" data-msg="3">💬 Hablar por WhatsApp</button>
      </div>
      <form class="ksm-bot__form" id="ksmForm">
        <input
          type="text"
          class="ksm-bot__input"
          id="ksmInput"
          placeholder="Escribí tu consulta o número (1-4)..."
          autocomplete="off"
          maxlength="500"
        />
        <button type="submit" class="ksm-bot__send" id="ksmSend">Enviar</button>
      </form>
    </div>
    <button type="button" class="ksm-bot__toggle" id="ksmToggle" aria-expanded="false">
      <span class="ksm-bot__status-dot" aria-hidden="true"></span>
      <span class="ksm-bot__toggle-text">
        <span class="ksm-bot__toggle-title">Asistente KSM</span>
        <span class="ksm-bot__toggle-hint">Hacé tus consultas rápidas aquí</span>
      </span>
    </button>
  `;

  shadow.appendChild(varsLink);
  shadow.appendChild(cssLink);
  shadow.appendChild(wrapper);

  const panel = shadow.getElementById('ksmPanel');
  const toggleBtn = shadow.getElementById('ksmToggle');
  const closeBtn = shadow.getElementById('ksmClose');
  const messagesEl = shadow.getElementById('ksmMessages');
  const quickEl = shadow.getElementById('ksmQuick');
  const formEl = shadow.getElementById('ksmForm');
  const inputEl = shadow.getElementById('ksmInput');
  const sendBtn = shadow.getElementById('ksmSend');

  let initialized = false;
  let inactivityTimer = null;

  function resetInactivityTimer() {
    if (inactivityTimer) clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
      appendBotMessage(
        '⏱️ Se cierra la comunicación por inactividad (5 minutos). Si querés retomar, consultá nuevamente cuando necesites.',
        true,
        WA_DEFAULT_URL
      );
      inactivityTimer = null;
    }, INACTIVITY_MS);
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatBotText(text) {
    const escaped = escapeHtml(text);
    const withBold = escaped.replace(/\*([^*]+)\*/g, '<strong>$1</strong>');
    return withBold.replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
  }

  function appendUserMessage(text) {
    const bubble = document.createElement('div');
    bubble.className = 'ksm-bot__bubble ksm-bot__bubble--user';
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function appendBotMessage(text, showWa, waUrl) {
    const bubble = document.createElement('div');
    bubble.className = 'ksm-bot__bubble ksm-bot__bubble--bot';
    bubble.innerHTML = formatBotText(text);

    if (showWa && waUrl) {
      const link = document.createElement('a');
      link.className = 'ksm-bot__wa-cta';
      link.href = waUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '💬 Continuar por WhatsApp';
      bubble.appendChild(document.createElement('br'));
      bubble.appendChild(link);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function sendQuery(text) {
    const clean = (text || '').trim();
    if (!clean) return;

    appendUserMessage(clean);
    inputEl.value = '';
    sendBtn.disabled = true;
    resetInactivityTimer();

    try {
      const response = await fetch(`${baseOrigin}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean }),
      });

      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }

      const data = await response.json();
      appendBotMessage(data.reply, data.showWhatsAppCta, data.whatsappUrl);
    } catch {
      appendBotMessage(
        'No pude conectar con el asistente en este momento. Podés escribirnos directo por WhatsApp:',
        true,
        WA_DEFAULT_URL
      );
    } finally {
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  function openPanel() {
    panel.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    if (!initialized) {
      initialized = true;
      appendBotMessage(
        [
          '👋 ¡Hola! Bienvenido/a a *KSM Servicios*.',
          'Podés elegir una opción rápida abajo o escribir tu consulta:',
          '',
          '*1.* Información de servicios y planes',
          '*2.* Soporte técnico',
          '*3.* Hablar con un asesor (WhatsApp)',
        ].join('\n'),
        false,
        WA_DEFAULT_URL
      );
    }
    resetInactivityTimer();
    inputEl.focus();
  }

  function closePanel() {
    panel.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    if (inactivityTimer) {
      clearTimeout(inactivityTimer);
      inactivityTimer = null;
    }
  }

  toggleBtn.addEventListener('click', () => {
    if (panel.hidden) openPanel();
    else closePanel();
  });

  closeBtn.addEventListener('click', closePanel);

  quickEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-msg]');
    if (!btn) return;
    sendQuery(btn.getAttribute('data-msg'));
  });

  formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    sendQuery(inputEl.value);
  });
})();
