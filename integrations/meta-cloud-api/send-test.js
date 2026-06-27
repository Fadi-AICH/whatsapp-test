require("dotenv").config();

const axios = require("axios");

const { WHATSAPP_TOKEN, PHONE_NUMBER_ID, TEST_RECIPIENT_PHONE } = process.env;

async function main() {
  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID || !TEST_RECIPIENT_PHONE) {
    console.error("Missing WHATSAPP_TOKEN, PHONE_NUMBER_ID, or TEST_RECIPIENT_PHONE.");
    process.exit(1);
  }

  try {
    const response = await axios.post(
      `https://graph.facebook.com/v25.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: TEST_RECIPIENT_PHONE,
        type: "text",
        text: { body: "Backend test message. Reply to this with hello." }
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("Test message sent successfully.");
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error("Failed to send test message:", error.response?.data || error.message);
    process.exit(1);
  }
}

main();
