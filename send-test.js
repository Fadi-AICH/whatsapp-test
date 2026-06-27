require("dotenv").config();

const axios = require("axios");

const { WHATSAPP_TOKEN, PHONE_NUMBER_ID, TEST_RECIPIENT_PHONE } = process.env;

async function main() {
  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID || !TEST_RECIPIENT_PHONE) {
    console.error(
      "Missing WHATSAPP_TOKEN, PHONE_NUMBER_ID, or TEST_RECIPIENT_PHONE in .env"
    );
    process.exit(1);
  }

  const url = `https://graph.facebook.com/v25.0/${PHONE_NUMBER_ID}/messages`;

  try {
    const response = await axios.post(
      url,
      {
        messaging_product: "whatsapp",
        to: TEST_RECIPIENT_PHONE,
        type: "text",
        text: {
          body: "Backend test message. Reply to this with hello."
        }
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
    console.error(
      "Failed to send test message:",
      JSON.stringify(error.response?.data || error.message, null, 2)
    );
    process.exit(1);
  }
}

main();
