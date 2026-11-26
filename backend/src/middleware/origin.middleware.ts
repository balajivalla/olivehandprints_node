import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { env } from "../config/env.js";

export const validateOrigin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const safeMethods = [
    "GET",
    "HEAD",
    "OPTIONS",
  ];

  // Allow read-only requests
  if (safeMethods.includes(req.method)) {
    next();

    return;
  }

  const origin = req.get("origin");

  // Reject untrusted origins
  if (
    origin &&
    origin !== env.FRONTEND_URL
  ) {
    res.status(403).json({
      success: false,

      message:
        "Request origin is not allowed",
    });

    return;
  }

  // Reject browser requests
  // without an origin header
  if (
    !origin &&
    req.get("sec-fetch-site")
  ) {
    res.status(403).json({
      success: false,

      message:
        "Request origin is required",
    });

    return;
  }

  // Allow trusted requests
  // and non-browser API clients
  next();
};