import type { Response } from "express";

import { env } from "../config/env.js";

import {
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_MAX_AGE,
} from "./tokens.js";

const cookieOptions = {
  httpOnly: true,

  secure: env.COOKIE_SECURE,

  sameSite: "lax" as const,

  path: "/",
};

// Set authentication cookies
export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string
): void => {
  res.cookie(
    "accessToken",
    accessToken,
    {
      ...cookieOptions,

      maxAge: ACCESS_TOKEN_MAX_AGE,
    }
  );

  res.cookie(
    "refreshToken",
    refreshToken,
    {
      ...cookieOptions,

      maxAge: REFRESH_TOKEN_MAX_AGE,
    }
  );
};

// Clear authentication cookies
export const clearAuthCookies = (
  res: Response
): void => {
  res.clearCookie(
    "accessToken",
    cookieOptions
  );

  res.clearCookie(
    "refreshToken",
    cookieOptions
  );
};