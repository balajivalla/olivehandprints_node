import jwt from "jsonwebtoken";

import {
  createHash,
  randomUUID,
} from "node:crypto";

import { env } from "../config/env.js";

// Access token lifetime: 15 minutes
export const ACCESS_TOKEN_MAX_AGE =
  15 * 60 * 1000;

// Refresh token lifetime: 7 days
export const REFRESH_TOKEN_MAX_AGE =
  7 * 24 * 60 * 60 * 1000;

// Generate access token
export const generateAccessToken = (
  userId: string
): string => {
  return jwt.sign(
    {
      sub: userId,
    },
    env.JWT_ACCESS_SECRET,
    {
      algorithm: "HS256",

      expiresIn:
        ACCESS_TOKEN_MAX_AGE / 1000,

      jwtid: randomUUID(),
    }
  );
};

// Generate refresh token
export const generateRefreshToken = (
  userId: string
): string => {
  return jwt.sign(
    {
      sub: userId,
    },
    env.JWT_REFRESH_SECRET,
    {
      algorithm: "HS256",

      expiresIn:
        REFRESH_TOKEN_MAX_AGE / 1000,

      jwtid: randomUUID(),
    }
  );
};

// Generate SHA-256 token hash
export const hashToken = (
  token: string
): string => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};

// Retrieve generated token expiration
export const getTokenExpiresAt = (
  token: string
): Date => {
  const decoded = jwt.decode(token);

  if (
    !decoded ||
    typeof decoded === "string" ||
    typeof decoded.exp !== "number"
  ) {
    throw new Error(
      "INVALID_TOKEN_EXPIRATION"
    );
  }

  return new Date(decoded.exp * 1000);
};