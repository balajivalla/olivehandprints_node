import "dotenv/config";

const requiredEnvVariables = ["DATABASE_URL"];

for (const variable of requiredEnvVariables) {
  if (!process.env[variable]) {
    throw new Error(
      `Missing required environment variable: ${variable}`
    );
  }
}

export const env = {
  PORT: Number(process.env.PORT) || 5000,

  NODE_ENV: process.env.NODE_ENV || "development",

  FRONTEND_URL:
    process.env.FRONTEND_URL || "http://localhost:3000",

  DATABASE_URL: process.env.DATABASE_URL!,
};