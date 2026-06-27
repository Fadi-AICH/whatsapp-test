require("dotenv").config();

const express = require("express");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get("/", (req, res) => {
  res.send("WhatsApp Cloud API webhook server is running.");
});

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    port: PORT,
    hasVerifyToken: Boolean(process.env.VERIFY_TOKEN),
    hasWhatsappToken: Boolean(process.env.WHATSAPP_TOKEN),
    hasPhoneNumberId: Boolean(process.env.PHONE_NUMBER_ID)
  });
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
    console.log("Webhook verified successfully.");
    return res.status(200).send(challenge);
  }

  console.warn("Webhook verification failed.");
  return res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  try {
    const value = req.body?.entry?.[0]?.changes?.[0]?.value;
    const message = value?.messages?.[0];
    const status = value?.statuses?.[0];

    console.log("Webhook POST received.", {
      object: req.body?.object,
      field: req.body?.entry?.[0]?.changes?.[0]?.field,
      phoneNumberId: value?.metadata?.phone_number_id,
      hasMessage: Boolean(message),
      hasStatus: Boolean(status)
    });

    if (!message) {
      if (status) {
        console.log("Webhook status update received.", {
          recipient: status.recipient_id,
          status: status.status,
          messageId: status.id
        });
      } else {
        console.log("Webhook received without a message payload.");
      }
      return res.sendStatus(200);
    }

    const from = message.from;
    const text = message.text?.body;

    if (!from || !text) {
      console.log("Webhook received, but it was not a valid text message.", {
        from,
        messageType: message.type
      });
      return res.sendStatus(200);
    }

    console.log(`Incoming WhatsApp message from ${from}: ${text}`);

    await sendWhatsAppReply(from, `I received your message: ${text}`);

    return res.sendStatus(200);
  } catch (error) {
    console.error("Error handling webhook payload:", error.message);
    return res.sendStatus(200);
  }
});

app.post("/twilio/webhook", (req, res) => {
  try {
    const from = req.body.From;
    const body = req.body.Body || "";

    console.log(`Incoming Twilio WhatsApp message from ${from}: ${body}`);

    const reply = `I received your message: ${body}`;
    const twiml = `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(reply)}</Message></Response>`;

    res.type("text/xml");
    return res.status(200).send(twiml);
  } catch (error) {
    console.error("Error handling Twilio webhook payload:", error.message);
    res.type("text/xml");
    return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><Response></Response>');
  }
});

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function sendWhatsAppReply(to, body) {
  const { WHATSAPP_TOKEN, PHONE_NUMBER_ID } = process.env;

  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID) {
    console.error("Missing WHATSAPP_TOKEN or PHONE_NUMBER_ID. Reply was not sent.");
    return;
  }

  const url = `https://graph.facebook.com/v25.0/${PHONE_NUMBER_ID}/messages`;

  try {
    await axios.post(
      url,
      {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: {
          body
        }
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    console.log(`Reply sent to ${to}.`);
  } catch (error) {
    const apiError = error.response?.data || error.message;
    console.error("Meta Graph API error while sending reply:", apiError);
  }
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});
