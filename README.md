# Bot de Atención al Cliente — WhatsApp Business API (Vercel)

Bot serverless en **Node.js (ESM)** conectado a la **API oficial de WhatsApp Business (Meta Cloud API)**, sin dependencias externas en producción y listo para desplegar en **Vercel**.

## Funcionalidades
- **Validación inicial de Webhook (`GET /api/webhook`):** Verifica `hub.mode` y `hub.verify_token` con Meta.
- **Menú interactivo numerado (`POST /api/webhook`):**
  - Responde automáticamente con un menú principal (`1` Servicios y planes, `2` Soporte técnico, `3` Hablar con un asesor).
  - Devuelve la información correspondiente a la opción elegida y ofrece volver al menú escribiendo **`0`** o **`menu`**.
- **Manejo seguro de eventos:** Ignora notificaciones de estado (`statuses`) para evitar reintentos o bucles.

## Estructura del Proyecto
- `api/webhook.js`: Función serverless de Vercel (`GET` y `POST`).
- `src/config.js`: Variables de entorno y textos configurables del menú.
- `src/botLogic.js`: Lógica de enrutamiento de opciones y respuestas.
- `src/whatsappClient.js`: Cliente `fetch` para enviar mensajes por la Graph API de Meta.
- `tests/`: Pruebas unitarias y del webhook con `node --test`.

## 1. Pruebas Locales
Requiere **Node.js 20 o superior**.

```bash
npm test
```

Para probar en entorno local simulando Vercel:
1. Copiá `.env.example` a `.env.local` y completá tus credenciales.
2. Ejecutá `npx vercel dev`.

## 2. Subir a GitHub
```bash
git init
git add .
git commit -m "feat: bot de WhatsApp Business listo para Vercel"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

## 3. Desplegar en Vercel
1. Ingresá a [vercel.com](https://vercel.com) e importá tu repositorio de GitHub.
2. En **Settings → Environment Variables**, agregá las siguientes variables:
   - `WHATSAPP_ACCESS_TOKEN`: Token de acceso generado en Meta for Developers.
   - `WHATSAPP_PHONE_NUMBER_ID`: ID del número de teléfono de WhatsApp Business.
   - `WHATSAPP_VERIFY_TOKEN`: Una clave secreta inventada por vos (la misma que vas a pegar en Meta).
   - `WHATSAPP_API_VERSION`: `v21.0` *(opcional)*.
   - `COMPANY_NAME`: Nombre de tu empresa *(opcional)*.
3. Hacé clic en **Deploy**. Vercel te dará una URL pública, por ejemplo: `https://tu-proyecto.vercel.app`.

## 4. Conectar con Meta for Developers
1. En tu app de [developers.facebook.com](https://developers.facebook.com/), andá a **WhatsApp → Configuration**.
2. En la sección **Webhook**, hacé clic en **Edit**:
   - **Callback URL:** `https://tu-proyecto.vercel.app/api/webhook`
   - **Verify Token:** El mismo valor que cargaste en `WHATSAPP_VERIFY_TOKEN`.
3. Hacé clic en **Verify and save**.
4. En **Webhook fields**, suscribite al campo **`messages`**.

