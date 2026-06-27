require("dotenv").config();

const express = require("express");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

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
    const message = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (!message) {
      console.log("Webhook received without a message payload.");
      return res.sendStatus(200);
    }

    const from = message.from;
    const text = message.text?.body;

    if (!from || !text) {
      console.log("Webhook received, but it was not a valid text message.");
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

async function sendWhatsAppReply(to, body) {
  const { WHATSAPP_TOKEN, PHONE_NUMBER_ID } = process.env;

  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID) {
    console.error("Missing WHATSAPP_TOKEN or PHONE_NUMBER_ID.");
    return;
  }

  try {
    await axios.post(
      `https://graph.facebook.com/v25.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body }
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
    console.error("Meta Graph API error:", error.response?.data || error.message);
  }
}

app.listen(PORT, () => {
  console.log(`Meta webhook server is running on port ${PORT}.`);
});
