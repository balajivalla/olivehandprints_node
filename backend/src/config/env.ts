import "dotenv/config";

const requiredEnvVariables = [
  "DATABASE_URL",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
] as const;

for (const variable of requiredEnvVariables) {
  if (!process.env[variable]?.trim()) {
    throw new Error(
      `Missing required environment variable: ${variable}`
    );
  }
}

const nodeEnv =
  process.env.NODE_ENV || "development";

if (
  !["development", "production", "test"].includes(
    nodeEnv
  )
) {
  throw new Error("Invalid NODE_ENV");
}

const port = Number(process.env.PORT || 5000);

if (
  !Number.isInteger(port) ||
  port < 1 ||
  port > 65535
) {
  throw new Error("Invalid PORT");
}

const cookieSecure =
  process.env.COOKIE_SECURE ??
  (nodeEnv === "production" ? "true" : "false");

if (
  cookieSecure !== "true" &&
  cookieSecure !== "false"
) {
  throw new Error(
    "COOKIE_SECURE must be true or false"
  );
}

export const env = {
  PORT: port,

  NODE_ENV: nodeEnv,

  FRONTEND_URL: new URL(
    process.env.FRONTEND_URL ||
    "http://localhost:3000"
  ).origin,

  DATABASE_URL: process.env.DATABASE_URL!,

  JWT_ACCESS_SECRET:
    process.env.JWT_ACCESS_SECRET!,

  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET!,

  COOKIE_SECURE: cookieSecure === "true",
};

if (
  env.JWT_ACCESS_SECRET ===
  env.JWT_REFRESH_SECRET
) {
  throw new Error(
    "Access and refresh token secrets must be different"
  );
}

if (
  env.NODE_ENV === "production" &&
  !env.COOKIE_SECURE
) {
  throw new Error(
    "COOKIE_SECURE must be true in production"
  );
}