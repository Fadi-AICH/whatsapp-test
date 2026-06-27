# WhatsApp Cloud API Webhook Backend

Simple Node.js backend that verifies a Meta WhatsApp webhook and automatically replies to incoming text messages.

## Install Dependencies

```bash
npm install
```

## Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a template:

```env
PORT=3000
VERIFY_TOKEN=your_custom_verify_token
WHATSAPP_TOKEN=your_meta_whatsapp_access_token
PHONE_NUMBER_ID=your_meta_phone_number_id
```

Do not commit `.env`. It contains secrets and is ignored by `.gitignore`.

## Run The Server

```bash
npm start
```

For development with automatic restart on file changes:

```bash
npm run dev
```

The server uses `PORT` from `.env`, or `3000` by default.

## Expose Locally With ngrok

In another terminal, run:

```bash
ngrok http 3000
```

Use the HTTPS forwarding URL from ngrok.

## Meta Webhook Settings

Callback URL:

```text
https://YOUR_NGROK_URL/webhook
```

Verify token:

```text
same value as VERIFY_TOKEN in .env
```

When someone sends a text message to your Meta test number, the backend replies:

```text
I received your message: <original message>
```

## Alternative: WhatsApp Web Bot

This project also includes a local WhatsApp Web bot using `whatsapp-web.js`.

Run it with:

```bash
npm run webjs
```

Then scan the QR code in the terminal:

```text
WhatsApp mobile app > Linked devices > Link a device
```

After it says the bot is ready, any incoming WhatsApp message will receive:

```text
I received your message: <original message>
```

This approach is unofficial WhatsApp Web automation. It is useful for local testing, but the Meta Cloud API is the better path for production.
