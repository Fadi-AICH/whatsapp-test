const qrcode = require("qrcode-terminal");
const { Client, LocalAuth } = require("whatsapp-web.js");

const chromePaths = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
];

const executablePath = chromePaths.find((path) => require("fs").existsSync(path));

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  }
});

client.on("qr", (qr) => {
  console.log("Scan this QR code with WhatsApp:");
  console.log("WhatsApp mobile app > Linked devices > Link a device");
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("WhatsApp Web bot is ready.");
});

client.on("authenticated", () => {
  console.log("WhatsApp Web authenticated.");
});

client.on("auth_failure", (message) => {
  console.error("WhatsApp Web authentication failed:", message);
});

client.on("disconnected", (reason) => {
  console.warn("WhatsApp Web disconnected:", reason);
});

client.on("message", async (message) => {
  try {
    if (message.fromMe) {
      return;
    }

    const text = message.body || "";
    console.log(`Incoming WhatsApp Web message from ${message.from}: ${text}`);

    if (!text.trim()) {
      return;
    }

    await message.reply(`I received your message: ${text}`);
    console.log(`Reply sent to ${message.from}.`);
  } catch (error) {
    console.error("Failed to handle WhatsApp Web message:", error.message);
  }
});

client.initialize();
