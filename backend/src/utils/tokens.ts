import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";

import { env } from "../config/env.js";

export const generateAccessToken = (
  userId: string
): string => {
  return jwt.sign(
    { sub: userId },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );
};

export const generateRefreshToken = (
  userId: string
): string => {
  return jwt.sign(
    { sub: userId },
    env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};

export const hashToken = (token: string): string => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};