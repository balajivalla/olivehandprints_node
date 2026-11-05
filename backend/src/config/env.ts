import "dotenv/config";

const requiredEnvVariables = ["DATABASE_URL","JWT_ACCESS_SECRET","JWT_REFRESH_SECRET",];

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

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET!,

  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET!,

  COOKIE_SECURE: process.env.COOKIE_SECURE === "true",
};