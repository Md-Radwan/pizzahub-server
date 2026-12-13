import "dotenv/config";

const port = Number(process.env.PORT || 4000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid PORT configuration.");
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: port,

  CLIENT_URL:
    process.env.CLIENT_URL || "http://localhost:3000",

  MONGODB_URI: process.env.MONGODB_URI || "",
  MONGODB_DB_NAME:
    process.env.MONGODB_DB_NAME || "pizzahub",

  BETTER_AUTH_SECRET:
    process.env.BETTER_AUTH_SECRET || "",

  BETTER_AUTH_URL:
    process.env.BETTER_AUTH_URL ||
    `http://localhost:${port}`,

  GOOGLE_CLIENT_ID:
    process.env.GOOGLE_CLIENT_ID || "",

  GOOGLE_CLIENT_SECRET:
    process.env.GOOGLE_CLIENT_SECRET || "",
};
